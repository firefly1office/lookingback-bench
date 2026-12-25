"""Turn every note and every question into a vector with bge-m3, for dense-ops and hybrid-ops. Runs on the CPU and never goes online.
    python tools/embed.py --data dev --model <directory> --out vectors.jsonl [--threads 4]
<directory> holds model.onnx, model.onnx_data and tokenizer.json from BAAI/bge-m3; docs/systems.md has the commands to fetch them.
Needs Python 3.11 or later and onnxruntime, tokenizers, numpy. If it is interrupted, the same command goes on where it stopped.
One line per different text: {"text": SHA-256 of the text, "vector": 1024 little-endian 32-bit floats in base64}. The first line says what made them."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import sys

import numpy as np
import onnxruntime
import tokenizers

FILES = {
    "model.onnx": "f84251230831afb359ab26d9fd37d5936d4d9bb5d1d5410e66442f630f24435b",
    "model.onnx_data": "1eebfb28493f67bba03ce0ef64bfdc7fc5a3bd9d7493f818bb1d78cd798416b4",
    "tokenizer.json": "6710678b12670bc442b99edc952c4d996ae309a7020c1fa0096dd245c2faf790",
}
LONGEST = 8192


def digest(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def rows(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").split("\n") if line.strip()]


def texts(data):
    """The same words bm25-ops indexes: who, if there is one, and the text. seal, unseal and erase are not indexed. Questions go in as they are, bge-m3 needs no prefix"""
    for life in sorted(d for d in Path(data).iterdir() if re.fullmatch(r"(zh|en)\d+", d.name)):
        for e in rows(life / "events.jsonl"):
            if e["kind"] not in ("seal", "unseal", "erase"):
                yield f"{e['who']} {e['text']}" if e.get("who") else e["text"]
        for q in rows(life / "questions.jsonl"):
            yield q["q"]


class Model:
    def __init__(self, folder, threads):
        folder = Path(folder)
        for name, expected in FILES.items():
            if digest(folder / name) != expected:
                sys.exit(f"{folder / name} is not the file this was made with (SHA-256 differs)")
        self.tokenizer = tokenizers.Tokenizer.from_file(str(folder / "tokenizer.json"))
        self.tokenizer.no_truncation()
        self.tokenizer.no_padding()
        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads = threads
        self.session = onnxruntime.InferenceSession(str(folder / "model.onnx"), options, providers=["CPUExecutionProvider"])

    def embed(self, text):
        """One text at a time, so that a vector depends on nothing but its own text. sentence_embedding is the first token, scaled to length 1, as the model card says"""
        ids = np.array([self.tokenizer.encode(text).ids], dtype=np.int64)
        if ids.size > LONGEST:
            sys.exit(f"{ids.size} tokens, more than the model reads: {text[:40]}")
        vector = self.session.run(["sentence_embedding"], {"input_ids": ids, "attention_mask": np.ones_like(ids)})[0][0]
        if not abs(np.linalg.norm(vector) - 1) < 1e-3:
            sys.exit(f"what came out does not have length 1: {text[:40]}")
        return vector


def main():
    parser = argparse.ArgumentParser()
    for name in ("data", "model", "out"):
        parser.add_argument(f"--{name}", required=True)
    parser.add_argument("--threads", type=int, default=4)
    args = parser.parse_args()

    todo = {hashlib.sha256(t.encode()).hexdigest(): t for t in texts(args.data)}
    if not todo:
        sys.exit(f"no zh.. or en.. directories in {args.data}")
    made_by = json.dumps({"model": "BAAI/bge-m3", "files": FILES, "onnxruntime": onnxruntime.__version__, "tokenizers": tokenizers.__version__})
    out = Path(args.out)
    kept = out.read_text(encoding="utf-8").split("\n")[:-1] if out.exists() else []  # whatever follows the last line break is half a line
    if kept and kept[0] != made_by:
        sys.exit(f"{out} was made by something else, move it away first")
    done = {json.loads(line)["text"] for line in kept[1:]}
    out.write_text("".join(line + "\n" for line in kept or [made_by]), encoding="utf-8", newline="\n")

    model = Model(args.model, args.threads)
    with out.open("a", encoding="utf-8", newline="\n") as f:
        for n, (key, text) in enumerate(todo.items(), 1):
            if key not in done:
                vector = model.embed(text).astype("<f4").tobytes()
                f.write(json.dumps({"text": key, "vector": base64.b64encode(vector).decode()}) + "\n")
                f.flush()
            if n % 200 == 0 or n == len(todo):
                print(f"{n} of {len(todo)}", flush=True)


if __name__ == "__main__":
    main()

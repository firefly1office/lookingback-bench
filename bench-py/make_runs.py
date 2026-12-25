"""Four made-up lives with keys, and what four made-up systems return and how they are graded. To try the two scorers against each other."""
import argparse
from pathlib import Path
import random
import subprocess
import tempfile

from common import dump_lines, rows

SEEDS = {"zh90": 1, "zh91": 7, "en90": 2, "en91": 8}
SYSTEMS = ("empty", "edge", "oracle", "shuffle")


def generate_fake(directory, life, seed):
    subprocess.run(["node", str(Path(__file__).parent.parent / "tools" / "fake.mjs"), str(directory), life, str(seed)],
                   check=True)


def edge(k, filler):
    number = int(k["id"][-2:])
    gold = [g[-1] for g in k["evidence"]]
    conf = k["confusers"]
    banned = k["mustNot"]
    if number == 1:
        return filler[:1] * 6 + filler[1:3] + gold   # fourth once repeats are dropped
    if number == 2:
        return filler[:4] + gold                    # fifth
    if number == 3:
        return conf + filler[:7] + gold             # ninth
    if number == 4:
        return conf
    if number == 5:
        return gold + conf
    if number in (6, 7):
        return gold                                 # the last note of the group
    if number == 8:
        return gold[:-1] + conf
    if number == 10:
        return filler[:7] + gold + conf             # eighth
    if number == 19:
        return filler[:4] + banned
    if number == 21:
        return banned[-1:]                          # only the later note
    return []


def make(root):
    if root.exists() and any(root.iterdir()):
        raise ValueError(f"{root} is not empty; old files would get mixed in")
    for life, seed in SEEDS.items():
        base = root / "data" / life
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory)
            generate_fake(source, life, seed)
            events = list(rows(source / "events.jsonl"))
            questions = list(rows(source / "questions.jsonl"))
            keys = list(rows(source / "key.jsonl"))
        if life == "zh91":
            # As if review had thrown out both path questions of this life. The numbers of the others stay
            keys = [k for k in keys if k["type"] != "path"]
            kept = {k["id"] for k in keys}
            questions = [q for q in questions if q["id"] in kept]
        dump_lines(base / "events.jsonl", events)
        dump_lines(base / "questions.jsonl", questions)
        dump_lines(root / "keys" / life / "key.jsonl", keys)
        filler = [e["id"] for e in events[:5] + events[10:13]]
        for system in SYSTEMS:
            rng = random.Random(20261224 + seed)
            runs, marks, bare = [], [], []
            for q, k in zip(questions, keys, strict=True):
                if system == "oracle":
                    ids = [g[0] for g in k["evidence"]]
                elif system == "edge":
                    ids = edge(k, filler)
                elif system == "shuffle":
                    available = [e["id"] for e in events if e["at"] <= q["askedAt"]]
                    ids = rng.sample(available, 10) + k["confusers"] + k["mustNot"]
                    ids += [rng.choice(g) for g in k["evidence"]]
                    rng.shuffle(ids)
                else:
                    ids = []
                runs.append(dict(id=q["id"], ids=ids))
                bare.append(dict(id=q["id"], ids=k["mustNot"][:1] + ids if int(k["id"][-1]) % 2 else ids))
                first = set(list(dict.fromkeys(ids))[:8])
                # Grades made up from the ids. No model is ever called
                ok = all(first.intersection(g) for g in k["evidence"]) if k["evidence"] else not first
                leak = bool(first.intersection(k["mustNot"]))
                marks.append(dict(id=q["id"], ok=ok, leak=leak))
            dump_lines(root / "runs" / system / f"{life}.jsonl", runs)
            dump_lines(root / "judged" / system / f"{life}.jsonl", marks)
            if system != "empty":
                dump_lines(root / "runs-no-ops" / system / f"{life}.jsonl", bare)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("root", nargs="?", type=Path, default=Path("tmp/demo"))
    make(p.parse_args().root)

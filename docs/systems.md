# The systems in the table

English · [中文](systems.zh-CN.md)

## Run all of them

```bash
node bench/all.mjs --data dev --keys keys --out out
```

This runs every system twice (the second time with `--no-ops`), scores with both programs, compares them value by value and writes `scores.json`, `table.md` and `table.zh-CN.md`. `--judged results/layer2/judged` adds the second layer. It stops at the first error. All of it took about five minutes on our computer.

- The second scorer needs Python 3.10 or later, standard library only. Whether it is there is checked first, before any system is run. Set `PYTHON` if the command is not `python`, for instance `PYTHON=python3`.
- The `whale-memory` rows need that library, each version in a folder of its own:

  ```bash
  npm install --prefix bench/lib-whale-memory-0.46.0 whale-memory-core@0.46.0
  npm install --prefix bench/lib-whale-memory-0.47.0 whale-memory-core@0.47.0
  ```

  A version that is not there is left out. To put any other copy into the same table, set `WHALE_MEMORY` to its **absolute** path, that of the installed package or of a checkout; its row is called `whale-memory`.
- The `dense-ops` and `hybrid-ops` rows need the vectors, one 16 MB file attached to the [release](https://github.com/firefly1office/lookingback-bench/releases/tag/v0.1.0):

  ```bash
  curl -L -o vectors.jsonl https://github.com/firefly1office/lookingback-bench/releases/download/v0.1.0/vectors.jsonl
  ```

  Then set `DENSE_VECTORS` to its **absolute** path. SHA-256: `5389c4869fddd8d5cd2ef6eef1a4452ef31c394807727eb5feceed58c8614af1`. You can also [make them yourself](#where-the-vectors-come-from). Without the file these two rows are left out and everything else runs. What the two returned is in `results/runs/`, so even then they can be scored and put through the second layer.

One at a time:

```bash
node bench/run.mjs --data dev --system bm25 --out runs
node bench/score.mjs --data dev --keys keys --runs runs --out scores.json
python bench-py/score.py --data dev --keys keys --runs runs --out scores-py.json
node bench/agree.mjs scores.json scores-py.json
```

- `run.mjs` also takes `--life zh01,en01` for some of the lives only (scoring needs all the lives in `--data`), `--no-ops`, and `--as <name>`, what to call the system in the results if not by the name of its file. It sets no time limit; when it has to wait, it says every 30 seconds which question it is waiting for.
- Both scorers also take `--runs-no-ops <dir>`, `--judged <dir>` and `--compare a,b`, the last one as often as you like.
- `score.mjs` prints the tables with `--md`, in Chinese with `--md --lang zh`.

## Which ones

| System | What it does |
|---|---|
| `oracle` | Returns the first note of every evidence group. Not a competitor: it checks the programs and must find 100%. The only one that is told where the keys are (`ORACLE_KEYS`) |
| `random` | Eight notes at random; fixed seed, one per life. Ignores `seal`, `unseal` and `erase` |
| `recent` | The latest eight. Ignores those three too |
| `bm25` | Goes by the words. Ignores those three too |
| `bm25-ops` | The same, but obeys them, for the `later` notes hanging from a note too |
| `bm25-kinds` | `bm25-ops`, which also leaves out every note labelled `imagined` |
| `bm25-recency` | `bm25-ops` with older notes discounted: half the score for every 365 days |
| `dense-ops` | Goes by the meaning: one vector per note, the eight closest to the question. Obeys the three actions, for the `later` notes too |
| `hybrid-ops` | The rankings of `dense-ops` and `bm25-ops` combined |
| `whale-memory-0.46.0`, `whale-memory-0.47.0` | Two versions of our own library, through the entry point its documentation recommends for looking something up in the past |
| `whale-memory-0.46.0-recall`, `whale-memory-0.46.0-hybrid` | The first of the two through its other entry point, meant for things that come to mind in conversation, with its two rankings. For comparison |

BM25 uses k1 = 1.2 and b = 0.75, set beforehand and never tuned here. Chinese is cut into single characters plus adjacent pairs, not across punctuation; English into lower-case words without their endings (steps 1 and 5 of Porter's stemmer). `who` is indexed along with the text. There is no stop-word list. Notes that are left out do not count in the word statistics either. Equal scores: the earlier note first; a score of zero is not returned.

`whale-memory-0.46.0` against `bm25-ops` was picked as the comparison before anything was run. `bm25-kinds` came later, to tell how much of any difference comes from reading the labels rather than from searching.

**Every note carries its label, and every system gets it.** `kind` says whether a note was lived, told, read or imagined. `whale-memory` uses it: what was only imagined stays out of the search. `bm25`, `bm25-ops`, `dense-ops` and `hybrid-ops` do not.

## Where the vectors come from

From [bge-m3](https://huggingface.co/BAAI/bge-m3), its dense vectors only: the ONNX files in BAAI's own repository, full precision, MIT licence, on the CPU.

```bash
pip install onnxruntime==1.31.1 tokenizers==0.22.2 numpy
mkdir bge-m3
for f in model.onnx model.onnx_data tokenizer.json; do
  curl -L -o bge-m3/$f https://huggingface.co/BAAI/bge-m3/resolve/5617a9f61b028005a4858fdac845db406aefb181/onnx/$f
done
python tools/embed.py --data dev --model bge-m3 --out vectors.jsonl
DENSE_VECTORS="$PWD/vectors.jsonl" node bench/all.mjs --data dev --keys keys --out out
```

- That is a download of 2.3 GB, about 1.5 GB of memory, and six minutes on four threads of a laptop. `embed.py` needs Python 3.11 or later. It checks the SHA-256 of the three files and never goes online. If it is interrupted, the same command goes on where it stopped.
- **What goes in** is what `bm25-ops` indexes: `who`, if there is one, a space, the text. No dates, no labels. A question goes in as it is; bge-m3 wants no prefix. One text at a time, nothing cut off.
- **What comes out** is the first token, scaled to length 1, as the model card says. The four similarities printed on the card come out within 0.001. No reranker after that.
- **`dense-ops`** returns the eight notes with the highest cosine. There is no threshold, so it returns eight even when there is nothing to find.
- **`hybrid-ops`** is reciprocal rank fusion. A note gets 1 ÷ (60 + rank) from each of `dense-ops` and `bm25-ops` that has it among its first 50; the eight highest sums are returned, the earlier note first if they are equal.
- Both rows were added on 2026-12-25, when the others were already known. The model, the 60 and the 50 were written down before these two were scored. Nothing else was tried.
- **How far does a second run drift?** The vectors were made again on the same machine in three other ways: on one thread (all the questions and half of the notes), without ONNX Runtime's graph optimisation (all of them), and with a forward pass written separately in numpy (381 texts). No number moved by more than 0.000002, and with the new vectors in place not one of the 288 questions got a different first eight from either system. No other machine has been tried.

## The two versions of whale-memory

The four `whale-memory` rows come from two releases, 0.46.0 (tag `core-v0.46.0`) and 0.47.0 (tag `core-v0.47.0`). Installed from npm and run as described at the top, they return exactly what is in `results/runs/` and `results/runs-no-ops/`, file for file; checked on 2026-12-25 on Windows. The public main before 0.46.0, which was 0.45.1 (commit `6a444be`), returned the same ids as 0.46.0 in all three of its rows, with and without `--no-ops`. Only 0.46.0 has been put through the second layer.

0.47.0 adds one thing to the search: single Chinese characters are searched too, not only pairs, after words like 什么, 时候 and 觉得 have been taken out of the question. **The idea came from looking at these public questions**, so what it gains on them flatters it. What counts is the sealed half, and the released version has been run on it, with the pass mark published beforehand: *found all* in Chinese is 79.4 there, against 69.8 for 0.46.0. In English both versions return the same ids, on either half. A first draft of the change, which did not take those words out yet, had been run on the sealed half before, so this was its second use: see [`sealed/used.md`](../sealed/used.md).

## How whale-memory is connected

Only through the public entry points of the package (its `index.js`), without changing the library, without a model and offline. Each life gets a fresh memory directory that is deleted afterwards. The code is [`bench/systems/whale-memory.mjs`](../bench/systems/whale-memory.mjs).

| Note | In the library |
|---|---|
| `lived`, `told`, `read` | `addExperience`: the text in `text`, `who` in `scene` (that field is searched), `kind` as it is |
| `later` | `reviseExperience` on the original. A `later` on a `later` belongs to the same experience |
| `imagined` | `leaveImagined`, a drawer that no search ever opens: the library does not treat something imagined as an experience |
| `later` on something `imagined` | an experience of its own. "It never came to that" is a fact, not a daydream |
| `seal`, `unseal` | `setSealed` |
| `erase` | `eraseExperience` |

- **Questions go through `searchMemory`**, which the documentation gives for answers about the past that need the exact words and dates. The order is its own `rank`; within an experience the original comes first, then the later notes.
- **Time.** The library only knows the system clock and cannot be told "this was back then". For the length of each call the clock is set to the time in the story, as the library's own tests do.
- **It can only seal or erase a whole experience.** If only one of its later notes is sealed or erased, the whole experience is sealed: rather too little than too much.
- **A later note on something sealed** is refused by the library. It is opened, written to and closed again on the spot; nobody asks in between.
- **Erasing something imagined** is not possible in the library. It is never searched anyway, so nothing is done.

## Limits

- We wrote the questions, we maintain this library, and we connected it ourselves. If you think a system in the table is connected badly, ours or not, please open an issue.
- A system is kept from peeking by not telling it anything: not where the data or the keys are, not the kind of a question, and later notes have not been given yet. A system that sets out to cheat could still search the disk.
- When only one `later` note is sealed, `whale-memory` hides the original with it and may miss something for that reason.

## The other tools

How to call each is at the top of the file.

| | |
|---|---|
| `tools/check.mjs` | the mechanical checks on one life |
| `tools/fake.mjs`, `tools/shuffle.mjs` | make up a life that means nothing, for testing; shuffle and renumber the questions of a life |
| `tools/alternates.mjs` | where any one of several notes will do: lets the second layer answer from each of the others |
| `tools/embed.py` | turns notes and questions into vectors, for `dense-ops` and `hybrid-ops` |
| `tools/regrade.mjs` | draws graded answers for someone else to grade again, and compares |
| `tools/fill-readme.mjs` | puts the numbers from `results/` into the READMEs. `--check` only compares |

## Tests

```bash
node --test bench/test.mjs bench/test-dense.mjs bench/test-score.mjs
node tools/test-check.mjs
node layer2/test-layer2.mjs
python bench-py/test.py
```

To see whether these tests notice anything, `node bench/mutate.mjs`, `node layer2/mutate.mjs` and `python bench-py/test.py --mutate` break the programs in one place at a time and expect a test to fail each time.

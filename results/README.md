# What is in here

[中文在下面](#这里有什么)

| | |
|---|---|
| `runs/<system>/<life>.jsonl` | what each system returned |
| `runs-no-ops/<system>/<life>.jsonl` | the same systems, never told about `seal`, `unseal` and `erase` |
| `scores.json` | all the rates, written by `bench/score.mjs`. `bench-py/score.py` gets the same values |
| `table.md`, `table.zh-CN.md` | the same as tables |
| `layer2/answers.jsonl` | the model's answers, one line per different prompt |
| `layer2/verdicts.jsonl`, `layer2/usage.jsonl` | every grade of both passes; the tokens of every request |
| `layer2/split.jsonl` | answers on which the passes differ and nobody has settled it. Empty: all of them are settled |
| `layer2/judged/`, `layer2/detail/` | the grades per system and life: for the scorers, and with question, reference and answer to read |
| `layer2/regrade/decided.jsonl` | the answers that were settled one by one and count as settled: 81 on which the passes differ, 99 *path* answers on which they agree, and 7 settled earlier, where the grade had been wrong. `by`: right or wrong, according to each of two agents; where they differ, the Claude in charge of this benchmark decided. Neither agent found that any of the 180 gives something away. The earlier 7 have no `by` |
| `layer2/regrade/settled.jsonl` | 190 answers settled the same way earlier, to check the grading against: `node tools/regrade.mjs check --judged results/layer2 --settled results/layer2/regrade/settled.jsonl`. One rule was changed after that, which turned 18 of them from right to wrong; those have a `was` |

`key` in `answers.jsonl` and `verdicts.jsonl` is a hash of the whole request, and `layer2/layer2.mjs` uses these files as a cache. So this needs no API key: it finds nothing left to ask, which shows that the published answers belong to the published runs, and writes the same `judged/` and `detail/` again.

```bash
cp -r results/layer2 out-check
node layer2/layer2.mjs --data dev --keys keys --runs results/runs --out out-check --extra none,evidence,all,all-ops --systems bm25,bm25-ops,bm25-recency,dense-ops,hybrid-ops,random,recent,whale-memory-0.46.0,whale-memory-0.46.0-hybrid,whale-memory-0.46.0-recall --fixed results/layer2/regrade/decided.jsonl
```

This scores the published runs again and writes the same `scores.json`, byte for byte:

```bash
node bench/score.mjs --data dev --keys keys --runs results/runs --runs-no-ops results/runs-no-ops --judged results/layer2/judged --compare whale-memory-0.46.0,bm25-ops --compare whale-memory-0.46.0,bm25-kinds --compare whale-memory-0.47.0,whale-memory-0.46.0 --compare dense-ops,bm25-ops --compare dense-ops,whale-memory-0.46.0 --compare hybrid-ops,bm25-ops --compare hybrid-ops,whale-memory-0.46.0 --out scores.json
```

`node tools/fill-readme.mjs --check` checks the READMEs and the tables against it.

Which versions were run is in [`docs/systems.md`](../docs/systems.md).

---

# 这里有什么

| | |
|---|---|
| `runs/<系统>/<人>.jsonl` | 每个系统交回了什么 |
| `runs-no-ops/<系统>/<人>.jsonl` | 同样的系统，从头到尾不告诉它有 `seal`、`unseal`、`erase` |
| `scores.json` | 全部的比率，`bench/score.mjs` 写的；`bench-py/score.py` 算出来一样 |
| `table.md`、`table.zh-CN.md` | 同样的数，排成表 |
| `layer2/answers.jsonl` | 模型的作答，一个不同的提示一行 |
| `layer2/verdicts.jsonl`、`layer2/usage.jsonl` | 两遍的每一条判语；每次请求用了多少 token |
| `layer2/split.jsonl` | 两遍判得不一样、还没定的。现在是空的，都定了 |
| `layer2/judged/`、`layer2/detail/` | 按系统、按人分开的成绩：一份给算分程序，一份连着题目、参考答案、回答给人看 |
| `layer2/regrade/decided.jsonl` | 逐条定过、成绩照它算的：两遍判得不一样的 81 条；两遍一样的「怎么变的」99 条；先前定过、机器判反了的 7 条。`by` 是两个代理各自判的对错，说法不一的由主持这份评测的 Claude 定；这 180 条里说漏的，两个代理都说一条也没有。先前那 7 条没有 `by` |
| `layer2/regrade/settled.jsonl` | 先前照同样办法定过的 190 条，拿来看机器判得准不准：`node tools/regrade.mjs check --judged results/layer2 --settled results/layer2/regrade/settled.jsonl`。定完以后规矩改过一条，其中 18 条因此从对改成了错，这些行里多一个 `was` |

`answers.jsonl`、`verdicts.jsonl` 里的 `key` 是整个请求的哈希，`layer2/layer2.mjs` 拿这两份当缓存。所以下面这条不要密钥：一题都不用再问，说明公布的作答就是照公布的检索结果答的；写出来的 `judged/`、`detail/` 也应该一样：

```bash
cp -r results/layer2 out-check
node layer2/layer2.mjs --data dev --keys keys --runs results/runs --out out-check --extra none,evidence,all,all-ops --systems bm25,bm25-ops,bm25-recency,dense-ops,hybrid-ops,random,recent,whale-memory-0.46.0,whale-memory-0.46.0-hybrid,whale-memory-0.46.0-recall --fixed results/layer2/regrade/decided.jsonl
```

拿公布的检索结果重新算分，写出来的 `scores.json` 应该逐字节一样：

```bash
node bench/score.mjs --data dev --keys keys --runs results/runs --runs-no-ops results/runs-no-ops --judged results/layer2/judged --compare whale-memory-0.46.0,bm25-ops --compare whale-memory-0.46.0,bm25-kinds --compare whale-memory-0.47.0,whale-memory-0.46.0 --compare dense-ops,bm25-ops --compare dense-ops,whale-memory-0.46.0 --compare hybrid-ops,bm25-ops --compare hybrid-ops,whale-memory-0.46.0 --out scores.json
```

`node tools/fill-readme.mjs --check` 查两份说明和两张表里的数跟它对不对得上。

跑的是哪个版本，写在 [`docs/systems.zh-CN.md`](../docs/systems.zh-CN.md)。

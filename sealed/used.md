# The sealed half: every time it was used

[中文在下面](#封存那一半谁跑过跑了几次)

Twelve more lives, six in Chinese and six in English with 24 questions each, are not published. [`SHA256SUMS`](SHA256SUMS) has the hash of every file, so that it can be shown later that nothing was swapped.

What is run, and what counts as a pass, is written down before each run. Afterwards the rules stay as they are, and nobody tries again with a slightly different version.

## 1. 2026-12-25: single Chinese characters in whale-memory

Written down at 05:25 (UTC+8), before the run:

- **What is run**: the first layer, no model, all twelve lives, scored by both programs. `bm25-ops`; `whale-memory` 0.46.0 (commit `85908a7`); the same with one change, indexing single Chinese characters as well as pairs.
- **What is looked at**: found all with the first eight notes, changed minus unchanged, paired by life.
- **Pass**: at least 5 points more in Chinese, with leaked still at 0, and in English exactly the same ids for every question. If Chinese gains less, the change is dropped and that is what gets written here.
- **Reported, but no condition**: misled, the eight kinds, the distance to `bm25-ops`.
- Whoever made the change had only seen the public half, and guessed 5 to 20 points more in Chinese.

The last corrections to the sealed files (reference answers only, no evidence) and the hashes were finished before the run. It ran once, at 07:00. The two scorers agree on all 3,244 values.

**This time the rules, the hashes and the result were published together**, so nobody outside can verify which came first. From the second run on, the rules are published before anything is run.

| Found all, first eight | Chinese | English | Together |
|---|---:|---:|---:|
| `bm25-ops` | 76.5 | 50.3 | 63.4 |
| `whale-memory` 0.46.0 | 69.8 | 55.1 | 62.4 |
| `whale-memory` with the change | 80.3 | 55.1 | 67.7 |

- With the change: +10.5 points in Chinese (95% interval 4.4 to 16.5), 0 in English, +5.2 together (1.0 to 9.5). The English ids are identical. Nothing leaked in any of the three.
- **Passed.** On the public half, where the idea came from, the gain is larger: +15.7.
- What ran here was a first draft. Since then the change also takes words like 什么 and 时候 out of the question before splitting it. That is the version in the public table (+13.7 in Chinese there). It has not been run on the sealed half.
- Misled, in Chinese: 14.2 before, 7.5 after.
- `path` is still almost never complete: in Chinese 0.0 before and 8.3 after, in English 0.0.
- In Chinese, `whale-memory` was 6.7 points behind `bm25-ops` and is now 3.8 ahead. No condition was set for this beforehand and no interval was computed: do not read anything into it.

The sealed half has now been used once. The next time is the second, and will be called that.

---

# 封存那一半，谁跑过、跑了几次

另有 12 个人，中文、英文各 6 个，每人 24 题，没有公开。[`SHA256SUMS`](SHA256SUMS) 里是每个文件的哈希，以后能证明没有换过。

每次跑之前，先写清楚跑什么、怎样算过。跑完规矩不改，也不换着法子再试。

## 第 1 次，2026-12-25：whale-memory 加中文单字

05:25（UTC+8）写下，那时还没跑：

- **跑什么**：第一层，不用模型，12 个人全跑，两份程序都算。`bm25-ops`；`whale-memory` 0.46.0（提交 `85908a7`）；同一版只加一处改动，中文除了相邻两字，单个字也建索引。
- **看什么**：前 8 条的找齐率，改过的减没改的，按人配对。
- **怎样算过**：中文多出 5 个点或更多，漏出率还是 0，而且英文每题交的完全一样。中文不到 5 点就不收，照实写在这里。
- **另外报、不当门槛**：带偏率，八类各自的数，跟 `bm25-ops` 的差。
- 做这处改动的只看过公开那一半，事先押的是中文多 5～20 点。

封存文件最后一次订正（只动参考答案，没动证据）和重算哈希，都在跑之前做完。07:00 跑，只跑了这一遍。两份算分 3,244 个数全一样。

**这一次的规矩、哈希和成绩是一起公布的**，外人没法验证先后。从第 2 次起，先把规矩公开，再跑。

| 前 8 条的找齐率 | 中文 | 英文 | 合起来 |
|---|---:|---:|---:|
| `bm25-ops` | 76.5 | 50.3 | 63.4 |
| `whale-memory` 0.46.0 | 69.8 | 55.1 | 62.4 |
| `whale-memory` 加这处改动 | 80.3 | 55.1 | 67.7 |

- 改过的减没改的：中文 +10.5 点（95% 区间 4.4～16.5），英文 0，合起来 +5.2（1.0～9.5）。英文交的完全一样。三个系统都没有漏出。
- **过了。**公开那一半是想出这个主意的地方，在那边多得更多：+15.7。
- 这里跑的是头一版写法。后来又改了一点：拆成单字以前，先把「什么」「时候」这类词从问句里拿掉。公开的表里放的是改过的这一版（在那边中文 +13.7），它没有拿封存那一半考过。
- 中文的带偏率：改之前 14.2，改之后 7.5。
- 「怎么变的」照旧几乎找不齐：中文改之前 0.0，改之后 8.3；英文 0.0。
- 中文跟 `bm25-ops` 比，改之前低 6.7 点，改之后高 3.8 点。这个没有事先定门槛，也没算区间，别拿去当结论。

封存那一半已经用过一次。下回再用就是第 2 次，也会照这样写在这里。

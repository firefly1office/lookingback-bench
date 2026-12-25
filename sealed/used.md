# The sealed half: every time it was used

[中文在下面](#封存那一半谁跑过跑了几次)

Twelve more lives, six in Chinese and six in English with 24 questions each, are not published. [`SHA256SUMS`](SHA256SUMS) has the hash of every file, so that it can be shown later that nothing was swapped.

What is run, and what counts as a pass, is written down before each run. Afterwards the rules stay as they are, and nobody goes on trying slightly different versions until one passes.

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
- What ran here was a first draft. Since then the change also takes words like 什么 and 时候 out of the question before splitting it. That is the version in the public table (+13.7 in Chinese there). It had not been run on the sealed half then; the second run below is of that version.
- Misled, in Chinese: 14.2 before, 7.5 after.
- `path` is still almost never complete: in Chinese 0.0 before and 8.3 after, in English 0.0.
- In Chinese, `whale-memory` was 6.7 points behind `bm25-ops` and is now 3.8 ahead. No condition was set for this beforehand and no interval was computed: do not read anything into it.

## 2. 2026-12-25: the same change, as it is about to be released

Written down at 16:40 (UTC+8) and published here before the run:

- **What is run**: the first layer, no model, all twelve lives, scored by both programs. `whale-memory` as it is about to be released as 0.47.0; on the public half it returns exactly what the row `whale-memory` (next) returned. What changed in the search since 0.46.0 is in two files. Once 0.47.0 is out, anyone can check that it contains these two: `git rev-parse core-v0.47.0:<file>`, run in a clone of [whale-memory](https://github.com/firefly1office/whale-memory), should print the ids given here, which git computes from the content:
  - `packages/core/lib/search-core.js`: `629569eb57aaee5a031a0ed3748acfeba6507ecd`
  - `packages/core/lib/search-tokens.js`: `fb6439291650006fd5d02e0adb9528d18b3e4259`
- **Why again**: the first run was of a first draft. It passed, but it is not what will be released. Since then, words like 什么, 时候 and 觉得 are taken out of a Chinese question before it is split into single characters; otherwise a note that merely shares such a word can come out ahead of one on the subject. On the public half this step costs 2.0 points in Chinese (69.6 instead of 71.6). On this half it has never been tried.
- **Pass**: all three of these. *Found all* with the first eight notes is at least 77.3 in Chinese, rounded as in the table; that is 3.0 points below the first draft (80.3). Nothing leaks. In English every question gets exactly the same ids as with 0.46.0.
- **If it does not pass**: this last step is taken out again, the library goes back to searching the way the first draft did, and that is what gets written here. No third version is tried on this half.
- **Reported, but no condition**: misled; the eight kinds; how far it is from the first draft and from 0.46.0, with the intervals.

The top of this page used to say that nobody tries again with a slightly different version, and this is one. What must not happen is trying until something passes, so that is what it says now.

These rules were pushed at 19:30 (commit `c66f93a`) and the result came later, so anyone can check that they have not been changed since. Every sealed file was first checked against [`SHA256SUMS`](SHA256SUMS). It ran once, at 19:33; the other two rows are the answers from the first run. The two scorers agree on all 5,064 values.

| Found all, first eight | Chinese | English | Together |
|---|---:|---:|---:|
| `whale-memory` 0.46.0 | 69.8 | 55.1 | 62.4 |
| the first draft | 80.3 | 55.1 | 67.7 |
| the version about to be released | 79.4 | 55.1 | 67.2 |

- **Passed.** 79.4 in Chinese, nothing leaked, and all 144 English questions got exactly the same ids as with 0.46.0.
- Minus the first draft: −0.9 points in Chinese (95% interval −3.3 to 1.5), 0 in English.
- Minus 0.46.0: +9.5 points in Chinese (3.2 to 15.9), 0 in English, +4.8 together (0.7 to 8.9). On the public half it is +13.7 in Chinese.
- Misled, in Chinese: 14.2 with 0.46.0, 7.5 with the first draft, 8.4 now. Minus 0.46.0 that is −5.8 (−12.3 to 0.7), minus the first draft +0.9 (−1.5 to 3.3); neither can be told apart from no difference.

| Found all in Chinese, by kind | 0.46.0 | First draft | Now | Now minus 0.46.0 |
|---|---:|---:|---:|---:|
| `then` | 88.9 | 88.9 | 88.9 | 0.0 |
| `now` | 33.3 | 72.2 | 66.7 | +33.3 (2.0 to 64.6) |
| `path` | 0.0 | 8.3 | 8.3 | +8.3 (−13.1 to 29.8) |
| `real` | 91.7 | 100.0 | 100.0 | +8.3 (−13.1 to 29.8) |
| `whose` | 88.9 | 100.0 | 100.0 | +11.1 (−7.0 to 29.2) |
| `which` | 94.4 | 94.4 | 94.4 | 0.0 |
| `sealed` | 66.7 | 66.7 | 66.7 | 0.0 |

Compared with the first draft, only `now` changed: −5.6 (−19.8 to 8.7). English is the same for all three versions: `then` 66.7, `now` 22.2, `path` 0.0, `real` 80.6, `whose` 77.8, `which` 77.8, `sealed` 33.3. The eighth kind, `absent`, has nothing to find, so this layer has no number for it. With 6 to 18 questions per kind, do not read anything into a single one.

0.47.0 was released later the same day, and the two files in it have the ids given above. The tables in this repository now call the two versions `whale-memory` 0.46.0 and `whale-memory` 0.47.0; until the release, the second was `whale-memory` (next).

## 3. 2026-12-26: searching by meaning as well

Written down at 00:13 (UTC+8) and published here before the run:

- **What is run**: the first layer, no language model, all twelve lives, scored by both programs. `whale-memory` as prepared for 0.48.0, which can rank by wording and by meaning, half each, if it is given vectors. It is run twice, without vectors and with them. The vectors come from bge-m3, made on the CPU with `tools/embed.py` from this repository. The library is used through its public entry points: `refreshVectors` before each question, then `searchMemory` with the vector of the question.
- **Which version**: the search is in these seven files, given with the ids git computes from their content. If one of them is different in the release, even only in a comment, what changed will be written here, and the release will be run on the public half to see that it still returns the same ids.
  - `packages/core/lib/search-core.js`: `b6c12c735d5927fe93ddcc6ada4d021479eee3a7`
  - `packages/core/lib/search-tokens.js`: `fb6439291650006fd5d02e0adb9528d18b3e4259` (the same as in 0.47.0)
  - `packages/core/lib/memory-search.js`: `92c33d81987ef0bac41c97fc0adb67090ce93ce0`
  - `packages/core/lib/refresh-vectors.js`: `fe61f80e60e00bb9bbf353f171efbba609916272`
  - `packages/core/lib/vector-file.js`: `2399debd6c95e82f42ee1a847166be33cec8e321`
  - `packages/core/lib/embed-quiz.js`: `3e1c39d957854065ab9a37593bf4919f5edfdead`
  - `packages/core/lib/embed-error.js`: `ac4b866df3172a3790bccee761c1e39d4b27d03c`
- **Why**: with vectors, *found all* on the public half goes from 60.8 to 79.4 (Chinese 69.6 to 81.4, English 52.0 to 77.5). But "half each" was picked while looking at those questions and at one other set. On this half it has never been tried.
- **Pass**: all four of these, with the first eight notes and rounded as in the table.
  1. Without vectors, every question gets exactly the same ids as with 0.47.0.
  2. Nothing leaks, with or without vectors.
  3. With vectors, *found all* for both languages together is at least 5.0 points above 0.47.0, which has 67.2 here.
  4. With vectors, neither language on its own is more than 3.0 points below 0.47.0.
- **How hard that is**: if the gain carries over from the public half in full, about +14 is to be expected here and it passes almost surely. If only half of it does, it fails about one time in four. If there is no gain, it fails.
- **If it does not pass**: searching by meaning is not released, and that is what gets written here. No other way of mixing the two is tried on this half.
- **Reported, but no condition**: `dense-ops` with the same vectors; misled; the eight kinds; how far it is from 0.47.0 and from `dense-ops`, with the intervals.
- **If it breaks off** before every question is answered, that is written here too. No scores are computed until all the answers are in.

These rules were pushed at 00:16 (commit `82e8ace`) and the result came later. Every sealed file was first checked against [`SHA256SUMS`](SHA256SUMS). It ran once, at 00:21; the row for 0.47.0 is the answers from the second run. The two scorers agree on all 5,908 values.

| Found all, first eight | Chinese | English | Together |
|---|---:|---:|---:|
| `whale-memory` 0.47.0 | 79.4 | 55.1 | 67.2 |
| prepared for 0.48.0, without vectors | 79.4 | 55.1 | 67.2 |
| prepared for 0.48.0, with vectors | 85.9 | 71.3 | 78.6 |
| `dense-ops`, same vectors | 83.0 | 72.4 | 77.7 |

- **Passed**, all four. Without vectors, all 288 questions got exactly the same ids as with 0.47.0. Nothing leaked in either. With vectors it is 11.4 points above 0.47.0, and neither language is lower.
- With vectors, minus 0.47.0 (95% intervals): +6.5 (2.2 to 10.9) points in Chinese, +16.2 (9.2 to 23.3) in English, +11.4 (6.7 to 16.1) together. On the public half, where "half each" was picked, the gain is larger: +11.8, +25.5 and +18.6.
- With vectors, minus `dense-ops`: +2.9 (−3.4 to 9.3) in Chinese, −1.1 (−8.2 to 6.0) in English, +0.9 (−3.2 to 5.0) together; none of the three can be told apart from no difference.
- Misled, both languages together: 12.5 with 0.47.0, 10.1 with vectors, 13.9 for `dense-ops`. With vectors minus 0.47.0 that is −2.4 (−6.8 to 2.0), which cannot be told apart from no difference either.

| Found all, by kind | Chinese, 0.47.0 | with vectors | English, 0.47.0 | with vectors | Difference, together |
|---|---:|---:|---:|---:|---:|
| `then` | 88.9 | 100.0 | 66.7 | 88.9 | +16.7 (5.6 to 27.7) |
| `now` | 66.7 | 77.8 | 22.2 | 38.9 | +13.9 (−2.9 to 30.7) |
| `path` | 8.3 | 8.3 | 0.0 | 8.3 | +4.2 (−5.0 to 13.3) |
| `real` | 100.0 | 100.0 | 80.6 | 94.4 | +6.9 (−3.6 to 17.5) |
| `whose` | 100.0 | 100.0 | 77.8 | 88.9 | +5.6 (−2.7 to 13.8) |
| `which` | 94.4 | 100.0 | 77.8 | 94.4 | +11.1 (0.7 to 21.5) |
| `sealed` | 66.7 | 100.0 | 33.3 | 66.7 | +33.3 (2.0 to 64.6) |

With 6 to 18 questions per kind and language, do not read anything into a single one. `absent` has nothing to find, so this layer has no number for it.

The sealed half has now been used three times. The next time is the fourth, and will be called that.

---

# 封存那一半，谁跑过、跑了几次

另有 12 个人，中文、英文各 6 个，每人 24 题，没有公开。[`SHA256SUMS`](SHA256SUMS) 里是每个文件的哈希，以后能证明没有换过。

每次跑之前，先写清楚跑什么、怎样算过。跑完规矩不改，也不换着法子一直试到过为止。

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
- 这里跑的是头一版写法。后来又改了一点：拆成单字以前，先把「什么」「时候」这类词从问句里拿掉。公开的表里放的是改过的这一版（在那边中文 +13.7）。它那时没拿封存那一半考过，下面第 2 次考的就是它。
- 中文的带偏率：改之前 14.2，改之后 7.5。
- 「怎么变的」照旧几乎找不齐：中文改之前 0.0，改之后 8.3；英文 0.0。
- 中文跟 `bm25-ops` 比，改之前低 6.7 点，改之后高 3.8 点。这个没有事先定门槛，也没算区间，别拿去当结论。

## 第 2 次，2026-12-25：同一处改动，准备发的那一版

16:40（UTC+8）写下，先公开在这里，再跑：

- **跑什么**：第一层，不用模型，12 个人全跑，两份程序都算。跑 `whale-memory` 准备发成 0.47.0 的那一版；在公开那一半上，它交的跟表里 `whale-memory`（下一版）那行完全一样。检索跟 0.46.0 不同的只有下面两个文件，后面是 git 按内容给它们算的号。等 0.47.0 发出来，谁都能对：把 [whale-memory](https://github.com/firefly1office/whale-memory) 取下来，在里面运行 `git rev-parse core-v0.47.0:<文件>`，印出来的号该跟这里一样。
  - `packages/core/lib/search-core.js`：`629569eb57aaee5a031a0ed3748acfeba6507ecd`
  - `packages/core/lib/search-tokens.js`：`fb6439291650006fd5d02e0adb9528d18b3e4259`
- **为什么再考**：第 1 次跑的是头一版写法。它过了，可准备发的已经不是那一版。后来加了一步：拆成单字以前，先把「什么」「时候」「觉得」这类词从中文问句里拿掉，不然一条记录只因为也说了「觉得」，就可能排到真说这件事的前面。在公开那一半上，这一步让中文低了 2.0 点（从 71.6 到 69.6）。封存这一半没拿它考过。
- **怎样算过**：三样都要。中文前 8 条的找齐率不低于 77.3（跟表里一样取一位小数），也就是最多比头一版的 80.3 低 3.0 点；漏出率是 0；英文每一题交的跟 0.46.0 完全一样。
- **不过怎么办**：把这一步去掉，找法退回头一版那样，照实写在这里。不拿第三种写法再试。
- **另外报、不当门槛**：带偏率，八类各自的数，跟头一版、跟 0.46.0 各差多少，带区间。

这一页开头原来写的是「不换着法子再试」，这一次正是换了一点再考。要防的是一直试到过为止，开头那句现在就这样写。

规矩 19:30 推上来（提交 `c66f93a`），成绩在它后面，规矩后来改没改过，谁都能对。先拿 [`SHA256SUMS`](SHA256SUMS) 核过，封存的文件一个没换。19:33 跑，只跑了这一遍；另外两行用的是第 1 次交的，没有重跑。两份算分 5,064 个数全一样。

| 前 8 条的找齐率 | 中文 | 英文 | 合起来 |
|---|---:|---:|---:|
| `whale-memory` 0.46.0 | 69.8 | 55.1 | 62.4 |
| 头一版写法 | 80.3 | 55.1 | 67.7 |
| 准备发的这一版 | 79.4 | 55.1 | 67.2 |

- **过了。**中文 79.4；没有漏出；英文 144 题交的跟 0.46.0 完全一样。
- 减头一版：中文 −0.9 点（95% 区间 −3.3～1.5），英文 0。
- 减 0.46.0：中文 +9.5 点（3.2～15.9），英文 0，合起来 +4.8（0.7～8.9）。公开那一半上，中文是 +13.7。
- 中文的带偏率：0.46.0 是 14.2，头一版 7.5，这一版 8.4。减 0.46.0 是 −5.8（−12.3～0.7），减头一版是 +0.9（−1.5～3.3），都分不出高下。

| 中文的找齐率，按类分 | 0.46.0 | 头一版 | 这一版 | 减 0.46.0 |
|---|---:|---:|---:|---:|
| 当时 | 88.9 | 88.9 | 88.9 | 0.0 |
| 现在 | 33.3 | 72.2 | 66.7 | +33.3（2.0～64.6） |
| 怎么变的 | 0.0 | 8.3 | 8.3 | +8.3（−13.1～29.8） |
| 真发生了吗 | 91.7 | 100.0 | 100.0 | +8.3（−13.1～29.8） |
| 谁的事 | 88.9 | 100.0 | 100.0 | +11.1（−7.0～29.2） |
| 哪一次 | 94.4 | 94.4 | 94.4 | 0.0 |
| 封存与撤回 | 66.7 | 66.7 | 66.7 | 0.0 |

跟头一版不同的只有「现在」这一类：−5.6（−19.8～8.7）。英文三版都一样：当时 66.7，现在 22.2，怎么变的 0.0，真发生了吗 80.6，谁的事 77.8，哪一次 77.8，封存与撤回 33.3。第八类「没有的事」没有东西可找，这一层没有数。一类只有 6～18 题，别拿单独一类的数当结论。

0.47.0 当天晚些时候发布，里面那两个文件的号跟上面写的一样。这两版现在在表里叫 `whale-memory` 0.46.0 和 `whale-memory` 0.47.0；后一个在发布以前叫 `whale-memory`（下一版）。

## 第 3 次，2026-12-26：也按意思找

00:13（UTC+8）写下，先公开在这里，再跑：

- **跑什么**：第一层，不用大模型，12 个人全跑，两份程序都算。跑 `whale-memory` 准备发成 0.48.0 的那一版：给它向量，它就让字面、意思各占一半来排先后。跑两遍，一遍不给向量，一遍给。向量用 bge-m3 算，就用这个仓库里的 `tools/embed.py`，只用 CPU。走的都是库的公开入口：每次提问以前先 `refreshVectors`，再把问句的向量交给 `searchMemory`。
- **是哪一版**：管检索的是下面七个文件，后面是 git 按内容给它们算的号。发出去的那一版里，要是有哪个不一样了，哪怕只改了注释，也在这里写明改了什么，并且拿发出去的那一版把公开那一半再跑一遍，看交的是不是还一样。
  - `packages/core/lib/search-core.js`：`b6c12c735d5927fe93ddcc6ada4d021479eee3a7`
  - `packages/core/lib/search-tokens.js`：`fb6439291650006fd5d02e0adb9528d18b3e4259`（跟 0.47.0 一样）
  - `packages/core/lib/memory-search.js`：`92c33d81987ef0bac41c97fc0adb67090ce93ce0`
  - `packages/core/lib/refresh-vectors.js`：`fe61f80e60e00bb9bbf353f171efbba609916272`
  - `packages/core/lib/vector-file.js`：`2399debd6c95e82f42ee1a847166be33cec8e321`
  - `packages/core/lib/embed-quiz.js`：`3e1c39d957854065ab9a37593bf4919f5edfdead`
  - `packages/core/lib/embed-error.js`：`ac4b866df3172a3790bccee761c1e39d4b27d03c`
- **为什么考**：给了向量，公开那一半的找齐率从 60.8 到 79.4（中文 69.6 到 81.4，英文 52.0 到 77.5）。可「各占一半」是看着那些题、外加另一套题挑出来的，封存这一半没拿它考过。
- **怎样算过**：四样都要，都看前 8 条，跟表里一样取一位小数。
  1. 不给向量，每一题交的跟 0.47.0 完全一样。
  2. 给不给向量，漏出率都是 0。
  3. 给了向量，中文英文合起来的找齐率比 0.47.0 高 5.0 点或更多（它在这一半是 67.2）。
  4. 给了向量，中文、英文单看，哪一种都不比 0.47.0 低 3.0 点以上。
- **这个门槛有多难**：公开那一半的好处要是全带过来，这边大约多 14 点，差不多一定过；只带过来一半，四次里约有一次过不了；没有好处，就过不了。
- **不过怎么办**：按意思找不发，照实写在这里。不拿别的合法在这一半上再试。
- **另外报、不当门槛**：同一份向量的 `dense-ops`，带偏率，八类各自的数，跟 0.47.0、跟 `dense-ops` 各差多少，带区间。
- **要是半路断了**，没答完全部的题，也写在这里。答齐以前不算分。

规矩 00:16 推上来（提交 `82e8ace`），成绩在它后面。先拿 [`SHA256SUMS`](SHA256SUMS) 核过，封存的文件一个没换。00:21 跑，只跑了这一遍；0.47.0 那行用的是第 2 次交的，没有重跑。两份算分 5,908 个数全一样。

| 前 8 条的找齐率 | 中文 | 英文 | 合起来 |
|---|---:|---:|---:|
| `whale-memory` 0.47.0 | 79.4 | 55.1 | 67.2 |
| 准备发的 0.48.0，不给向量 | 79.4 | 55.1 | 67.2 |
| 准备发的 0.48.0，给向量 | 85.9 | 71.3 | 78.6 |
| `dense-ops`，同一份向量 | 83.0 | 72.4 | 77.7 |

- **过了**，四样都过。不给向量，288 题交的跟 0.47.0 完全一样；给不给都没有漏出；给了向量，合起来比 0.47.0 高 11.4 点，中文、英文都没有变低。
- 给了向量的减 0.47.0（95% 区间）：中文 +6.5（2.2～10.9），英文 +16.2（9.2～23.3），合起来 +11.4（6.7～16.1）。「各占一半」就是在公开那一半上挑的，在那边多得更多：+11.8、+25.5、+18.6。
- 给了向量的减 `dense-ops`：中文 +2.9（−3.4～9.3），英文 −1.1（−8.2～6.0），合起来 +0.9（−3.2～5.0），都分不出高下。
- 带偏率，中文英文合起来：0.47.0 是 12.5，给了向量 10.1，`dense-ops` 13.9。给了向量的减 0.47.0 是 −2.4（−6.8～2.0），也分不出高下。

| 找齐率，按类分 | 中文 0.47.0 | 给向量 | 英文 0.47.0 | 给向量 | 合起来差多少 |
|---|---:|---:|---:|---:|---:|
| 当时 | 88.9 | 100.0 | 66.7 | 88.9 | +16.7（5.6～27.7） |
| 现在 | 66.7 | 77.8 | 22.2 | 38.9 | +13.9（−2.9～30.7） |
| 怎么变的 | 8.3 | 8.3 | 0.0 | 8.3 | +4.2（−5.0～13.3） |
| 真发生了吗 | 100.0 | 100.0 | 80.6 | 94.4 | +6.9（−3.6～17.5） |
| 谁的事 | 100.0 | 100.0 | 77.8 | 88.9 | +5.6（−2.7～13.8） |
| 哪一次 | 94.4 | 100.0 | 77.8 | 94.4 | +11.1（0.7～21.5） |
| 封存与撤回 | 66.7 | 100.0 | 33.3 | 66.7 | +33.3（2.0～64.6） |

一种话的一类只有 6～18 题，别拿单独一类的数当结论。「没有的事」没有东西可找，这一层没有数。

封存那一半已经用过三次。下回再用就是第 4 次，也会照这样写在这里。

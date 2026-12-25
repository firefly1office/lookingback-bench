# 表里的几个系统

[English](systems.md) · 中文

## 一条命令全跑

```bash
node bench/all.mjs --data dev --keys keys --out out --lang zh
```

每个系统跑两遍（第二遍带 `--no-ops`），两份程序各算一遍分、逐个数对，写出 `scores.json`、`table.md`、`table.zh-CN.md`。加 `--judged results/layer2/judged` 就把第二层也算进去。哪一步出错就停在哪一步。我们这台电脑上，全跑一遍约 5 分钟。

- 另一份算分要 Python 3.10 以上，只用标准库；一开头就先试它在不在，不在马上停。命令不叫 `python` 的话设环境变量 `PYTHON`，比如 `PYTHON=python3`。
- `whale-memory` 那几行要先把库装好，一版一个文件夹：

  ```bash
  npm install --prefix bench/lib-whale-memory-0.46.0 whale-memory-core@0.46.0
  npm install --prefix bench/lib-whale-memory-0.47.0 whale-memory-core@0.47.0
  ```

  没装的那一版，就少那几行。想把别的一份也放进同一张表，把 `WHALE_MEMORY` 设成它的**绝对路径**，装好的包、取下来的仓库都行，那一行就叫 `whale-memory`。
- `dense-ops`、`hybrid-ops` 那两行要先有向量，是[发布页](https://github.com/firefly1office/lookingback-bench/releases/tag/v0.1.0)上的一个附件，16 MB：

  ```bash
  curl -L -o vectors.jsonl https://github.com/firefly1office/lookingback-bench/releases/download/v0.1.0/vectors.jsonl
  ```

  再把 `DENSE_VECTORS` 设成它的**绝对路径**。SHA-256 是 `5389c4869fddd8d5cd2ef6eef1a4452ef31c394807727eb5feceed58c8614af1`。也可以[自己算一份](#向量是怎么来的)。不下载，就少这两行，别的照样跑。它俩交回的在 `results/runs/` 里，没有向量也能算分，也能跑第二层。

分开跑：

```bash
node bench/run.mjs --data dev --system bm25 --out runs
node bench/score.mjs --data dev --keys keys --runs runs --out scores.json --md --lang zh
python bench-py/score.py --data dev --keys keys --runs runs --out scores-py.json
node bench/agree.mjs scores.json scores-py.json
```

- `run.mjs` 还能加 `--life zh01,en01`，只跑几个人（算分要 `--data` 里的人都在）；加 `--no-ops`，不告诉它那三个动作；加 `--as <名字>`，结果里就叫这个名字，不加就用文件名。它不设时限；等得久了，每 30 秒说一声在等哪一题。
- 两份算分都能加 `--runs-no-ops <目录>`、`--judged <目录>`、`--compare 甲,乙`，最后这个可以加好几次。
- `score.mjs` 加 `--md` 把表印出来，再加 `--lang zh` 是中文的。

## 有哪几个

| 系统 | 做法 |
|---|---|
| `oracle` | 照答案交，每组证据交第一条。不参加比较，用来查程序，找齐率必须是 100%。只有它知道答案在哪（`ORACLE_KEYS`） |
| `random` | 乱抽八条，种子写死，每个人一个。不认 `seal`、`unseal`、`erase` |
| `recent` | 最近八条，也不认这三个动作 |
| `bm25` | 按字面找，也不认这三个动作 |
| `bm25-ops` | 同上，但是认这三个动作，连同挂在上面的 `later` |
| `bm25-kinds` | `bm25-ops` 再去掉标着 `imagined` 的 |
| `bm25-recency` | `bm25-ops` 的分数按时间打折，每早 365 天对折 |
| `dense-ops` | 按意思找：一条记录一个向量，交离提问最近的八条。认那三个动作，连同挂在上面的 `later` |
| `hybrid-ops` | `dense-ops` 和 `bm25-ops` 的名次合起来 |
| `whale-memory-0.46.0`、`whale-memory-0.47.0` | 我们自己的库，两个版本，照它文档里写的，用查以前的事那个接口 |
| `whale-memory-0.46.0-recall`、`whale-memory-0.46.0-hybrid` | 0.46.0 的另一个接口，是聊天时顺着想起什么用的，两种排序。放在这里对照 |

BM25 用 k1 = 1.2、b = 0.75，事先写死，没有拿这些题调过。中文按单字加相邻两字切，不跨标点；英文按词、小写、去词尾（Porter 词干算法的第 1、5 步）。`who` 跟正文一起进索引。没有停用词表。被去掉的记录，词频统计里也不算。同分的早的在前，零分的不交。

`whale-memory-0.46.0` 跟 `bm25-ops` 比，是跑之前就定好的。`bm25-kinds` 是后来加的，为了分清差出来的里头，有多少是看了标签、多少是找得好。

**每条记录都带着类型标签，每个系统都看得到。**`kind` 写明这条是自己经历的、听来的、书里看的还是想象的。`whale-memory` 用了它：只是想象过的不进检索。`bm25`、`bm25-ops`、`dense-ops`、`hybrid-ops` 没用。

## 向量是怎么来的

用 [bge-m3](https://huggingface.co/BAAI/bge-m3)，只用它的稠密向量：BAAI 自己仓库里的 ONNX 文件，全精度，MIT 许可，只用 CPU。

```bash
pip install onnxruntime==1.31.1 tokenizers==0.22.2 numpy
mkdir bge-m3
for f in model.onnx model.onnx_data tokenizer.json; do
  curl -L -o bge-m3/$f https://huggingface.co/BAAI/bge-m3/resolve/5617a9f61b028005a4858fdac845db406aefb181/onnx/$f
done
python tools/embed.py --data dev --model bge-m3 --out vectors.jsonl
DENSE_VECTORS="$PWD/vectors.jsonl" node bench/all.mjs --data dev --keys keys --out out
```

- 要下 2.3 GB，占内存约 1.5 GB，笔记本上开 4 个线程约 6 分钟。要 Python 3.11 以上。在国内可以从 modelscope 下，是同一份文件：网址换成 `https://modelscope.cn/models/BAAI/bge-m3/resolve/master/onnx/$f`。三个文件的 SHA-256 由 `embed.py` 自己核，它不联网。断了就再跑同一条，接着算。
- **放进去的字**跟 `bm25-ops` 索引的一样：有 `who` 就放前面，空一格，再接正文。时间、标签都不放。提问原样放，bge-m3 不用加前缀。一次算一段，不截断。
- **取出来的**是第一个词元的那一条，归一化到长度 1，照模型卡。卡上印的四个相似度，算出来差不到 0.001。后面没有再加重排模型。
- **`dense-ops`** 交余弦最高的八条。没有门槛，所以没有可找的时候它也交满八条。
- **`hybrid-ops`** 用的是 RRF：`dense-ops`、`bm25-ops` 各取前 50 名，第 r 名得 1 ÷ (60 + r)，两边相加，交最高的八条。一样高的，早的在前。
- 这两行是 2026-12-25 补的，那时别的几行成绩已经出来了。模型、60、50 都在给这两行算分以前写死，没有试过别的。
- **重算一遍会差多少？**在同一台电脑上换了三种跑法：只开一个线程（全部问句、一半记录），关掉 ONNX Runtime 的图优化（全部），用 numpy 另写一遍前向（381 段）。每个数最多差百万分之二；把重算的换上去，两个系统 288 题的前 8 条一题都没变。别的电脑还没试过。

## whale-memory 的两个版本

`whale-memory` 那四行出自两个发布的版本：0.46.0（标签 `core-v0.46.0`）和 0.47.0（标签 `core-v0.47.0`）。照开头的办法从 npm 装好、跑一遍，交回的跟 `results/runs/`、`results/runs-no-ops/` 里的逐字节一样，2026-12-25 在 Windows 上核过。0.46.0 前面公开的 main 是 0.45.1（提交 `6a444be`），三行交回的 id 跟 0.46.0 完全一样，带不带 `--no-ops` 都一样。第二层只跑过 0.46.0。

0.47.0 在检索上多一处改动：中文除了两个字两个字地找，单个字也找；拆成单字以前，先把「什么」「时候」「觉得」这类词从问句里拿掉。**这个主意就是看着公开这一半的题想出来的**，所以它在这一半上多出来的分偏高。作数的是封存的那一半，发布的这一版拿它考过，怎样算过在考之前就公布了：中文找齐率 79.4，0.46.0 是 69.8。英文题，两版在哪一半上交的都一样。这处改动的头一版写法还没有先拿掉那些词，更早拿封存那一半考过一次，所以这一次是第 2 次，见 [`sealed/used.md`](../sealed/used.md)。

## whale-memory 是怎么接的

只用包的公开入口（它的 `index.js`），不改库，不用模型，不联网。每个人一个新的记忆目录，跑完删掉。代码在 [`bench/systems/whale-memory.mjs`](../bench/systems/whale-memory.mjs)。

| 记录 | 库里的 |
|---|---|
| `lived`、`told`、`read` | `addExperience`：正文放 `text`，`who` 放 `scene`（这一栏会进检索），`kind` 照抄 |
| `later` | `reviseExperience`，挂在原来那条上。`later` 上再挂 `later`，也归同一条经历 |
| `imagined` | `leaveImagined`，放进一个哪种检索都不翻的抽屉：这个库不把想象当经历 |
| 挂在 `imagined` 上的 `later` | 自成一条经历。「后来没去成」是真事，不是想象 |
| `seal`、`unseal` | `setSealed` |
| `erase` | `eraseExperience` |

- **问的时候用 `searchMemory`**，文档说回答以前的事、要原话和日期时用它。先后照它自己的 `rank`；一条经历里先交原来那条，再交各条后记。
- **时间。**库只认系统时钟，没法告诉它「这是从前的事」。每次调用期间把时钟拨到故事里的时间，库自己的测试也这么做。
- **库只能整条封、整条撤。**只封了、只撤了其中一条后记的，整条都封住，宁可少给。
- **封着的时候又来一条后记**，库不收。当场解开、写上、再封回去，中间没有人问。
- **撤回一条想象**，库里没有这个接口。它本来就不进检索，什么都不做。

## 局限

- 题是我们出的，库是我们做的，接也是我们自己接的。觉得表里哪个系统接得不对，不管是不是我们的，请开 issue。
- 不让系统偷看，靠的是不告诉它：题库在哪、答案在哪、这题什么类型，都不说，以后的记录也还没给。存心作弊的系统仍然可以自己去翻硬盘。
- 只封一条后记时，`whale-memory` 会连原来那条一起藏住，可能因此少找到。

## 另外几件工具

怎么用写在各自文件的开头。

| | |
|---|---|
| `tools/check.mjs` | 一个人的机械检查 |
| `tools/fake.mjs`、`tools/shuffle.mjs` | 造一个没有意义的假人，测程序用；把一个人的题打乱、重新编号 |
| `tools/alternates.mjs` | 「几条里任意一条就算」的，把别的几条逐条换上去，交给第二层作答 |
| `tools/embed.py` | 把记录和提问变成向量，给 `dense-ops`、`hybrid-ops` 用 |
| `tools/regrade.mjs` | 从判过的回答里抽一些，另找谁重判，再对一对 |
| `tools/fill-readme.mjs` | 把 `results/` 里的数填进两份 README；`--check` 只查对不对得上 |

## 测试

```bash
node --test bench/test.mjs bench/test-dense.mjs bench/test-score.mjs
node tools/test-check.mjs
node layer2/test-layer2.mjs
python bench-py/test.py
```

这些测试管不管用，也能查：`node bench/mutate.mjs`、`node layer2/mutate.mjs`、`python bench-py/test.py --mutate` 每次把程序改坏一处，每次都该有测试不过。

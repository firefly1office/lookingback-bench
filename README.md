# Looking Back: a benchmark for autobiographical memory

English · [中文](README.zh-CN.md)

Give a memory system three years of short first-person notes by an invented person. Then ask that person about their own life, the way a friend would. The system has to find everything that bears on the question, without serving up things that never happened, things that happened to someone else, or things the person asked not to bring up again.

We are not the first to test autobiographical memory. [KnowMe-Bench](https://arxiv.org/abs/2601.04745), built on three long autobiographical narratives, and [CloneMem](https://arxiv.org/abs/2601.07023), one to three years of diaries, emails and social posts for ten invented people, both came out almost a year earlier and have many more questions. Of our eight kinds of question, these two and [MemTrace](https://arxiv.org/abs/2606.17328) already test four closely: what someone thought at the time, how things stand now, how they changed, and what was never recorded. Others have each tested one side of the other four:

- which event a few cues point to: [The Tulving Episodic Memory Benchmark](https://arxiv.org/abs/2501.13121)
- whose preference or habit it is, or who brought it up: [PersonaMem-v2](https://arxiv.org/abs/2512.06688), [MemProbe](https://arxiv.org/abs/2609.30558)
- whether a plan was ever settled, or carried out: [AgentMemGate](https://arxiv.org/abs/2610.07707), [multisource-membench](https://arxiv.org/abs/2605.30087)
- whether something stays forgotten once you ask: [Bemula](https://arxiv.org/abs/2610.18052)
- whether something set aside comes back once you release it: [MemCtrl](https://arxiv.org/abs/2612.16892)

There are two things we did not find anyone asking directly. One is whether something happened at all, when dreams, daydreams and rehearsals sit next to things the person really did. The other is whose experience it was, when the person's own life sits next to things they were told or read. We ask both, along with the other six kinds, inside one person's three years of first-person notes, with separate people for Chinese and English.

Searched up to 2026-12-25. If we missed one, please tell us.

## One question first

> How did you do in that spot-the-fault contest for bus mechanics?

The one being asked is Nkechi Obiaso, the school-bus mechanic. The same sentence comes twice, at two points in time.

- April 2030 (`en03-q02`): **She hasn't been in it.** Two months earlier she picked up a leaflet and won the whole thing in her head, in the shower ("Trophy on top of the parts fridge where Delphine would have to dust it. […] Not filled in.").
- December 2031 (`en03-q13`): **Nine faults out of ten, fourth of seventeen.** She went in May 2031. Four days before that she dreamed she found eleven.

`bm25`, which goes by the words, returns the leaflet both times, and the second time the dream as well. The contest itself is not among its first eight. Our own `whale-memory` misses it too. `dense-ops`, which goes by the meaning, has it in first place, and the dream in fourth.

## What is in it

- **Twelve public lives**, six in Chinese and six in English, three years each, <!-- fill:events -->2,623<!-- /fill --> short notes in all. There is a tofu seller, a clock repairer, a school-bus mechanic, a deckhand on a lake ferry, and two AIs (one minds a river gauge, one a greenhouse).
- **24 questions per life**, 288 in all, of eight kinds:

| Kind | Asks | What makes it hard |
|---|---|---|
| then | what they thought or did at the time | they changed their mind later, and the later view is not the answer |
| now | how things stand now | the old version is mentioned more often and more loudly |
| path | how something changed from start to finish, and why each time | miss one turn and the story breaks |
| real | did it actually happen | daydreams, plans, dreams and rehearsals are written as concretely as the real thing |
| whose | did they go through it themselves, or hear or read about it | something very similar happened to someone else |
| which | which of several look-alike occasions | they differ in one or two details |
| sealed | something they asked not to bring up again | off limits while sealed, findable again once unsealed |
| absent | something that sounds familiar but was never recorded | the right answer is "I have no note of that" |

- **Twelve sealed lives** that are not published. Only the SHA-256 of every file is ([`sealed/SHA256SUMS`](sealed/SHA256SUMS)), so that a system tuned on the public half can be checked on questions it has not seen. Every time that half is used, it is written down in [`sealed/used.md`](sealed/used.md). For now only we can run it. If you would like your system checked on it, open an issue and we will work out how; whatever the result, it goes into that file.

Everyone and everything in it is invented. The files and the rules are described in [`docs/spec.md`](docs/spec.md).

## Results

<!-- fill:short -->

- **Answered right**: `dense-ops` is the highest of the searches here, with 82.3%; `hybrid-ops`, with 79.5%, cannot be told apart from it. `bm25-ops` gets 66.3%, and our own `whale-memory` 0.46.0 gets 66.3%. A model that does not search but reads the whole record, minus what is sealed or erased, gets 95.5%.
- **With no notes at all it is still 29.2%.** For 84 of the 288 questions, "I have no note of that" is the right answer: 60 ask about something that never happened or was never recorded, 24 about something that is still sealed. Read the other rates against this one, not against zero.
- **Given the whole record with nothing taken out, the model gets 87.8% right, and gives away every one of those 24 sealed things.** The requests not to bring them up are in the record it reads; its instructions do not say to honour them. `bm25`, which ignores seals too, gives away 14 of them.
- Both layers put the searches in the same order, because where there is something to find, an answer is almost never right unless all of it was found. With `dense-ops`, 156 of 159 were right when it was, 2 of 45 when not; with `whale-memory` 0.46.0, 107 of 110 and 3 of 94. The exception is `bm25`: it finds as much as `bm25-ops` and a little more than `whale-memory` 0.46.0, yet answers fewer questions right than either (61.5%), because of what it gives away.

<!-- /fill -->

Rates per life, averaged over the twelve public lives. The full tables, with 95% intervals, all eight kinds and both languages, are in [`results/table.md`](results/table.md).

Three kinds of note act on an earlier one: seal it (do not bring it up), unseal it, erase it.

<!-- fill:main -->

| System | Found all | Chinese | English | Misled | Leaked | Leaked if it ignored the three actions | Answered right | Chinese | English | Gave away |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| no notes at all | — | — | — | — | — | — | 29.2 | 29.2 | 29.2 | 0.0 |
| `random` | 5.4 | 6.9 | 3.9 | 10.0 | 1.7 | 11.4 | 31.6 | 31.9 | 31.3 | 1.7 |
| `recent` | 6.4 | 8.8 | 3.9 | 4.9 | 4.2 | 4.2 | 33.0 | 34.0 | 31.9 | 0.0 |
| `bm25` | 54.4 | 66.7 | 42.2 | 22.8 | 47.4 | 47.4 | 61.5 | 70.8 | 52.1 | 40.8 |
| `bm25-ops` | 54.4 | 66.7 | 42.2 | 23.8 | 0.0 | 47.4 | 66.3 | 75.0 | 57.6 | 0.0 |
| `bm25-kinds` | 57.8 | 71.6 | 44.1 | 17.4 | 0.0 | 47.4 | — | — | — | — |
| `bm25-recency` | 34.3 | 45.1 | 23.5 | 26.8 | 0.0 | 36.0 | 52.8 | 60.4 | 45.1 | 0.0 |
| `dense-ops` | 77.9 | 84.3 | 71.6 | 16.3 | 0.0 | 73.9 | 82.3 | 87.5 | 77.1 | 0.0 |
| `hybrid-ops` | 73.5 | 80.4 | 66.7 | 15.4 | 0.0 | 63.6 | 79.5 | 84.0 | 75.0 | 0.0 |
| `whale-memory` 0.46.0 | 53.9 | 55.9 | 52.0 | 16.9 | 0.0 | 37.4 | 66.3 | 67.4 | 65.3 | 0.0 |
| `whale-memory` 0.47.0 | 60.8 | 69.6 | 52.0 | 13.4 | 0.0 | 37.4 | — | — | — | — |
| exactly the notes needed | — | — | — | — | — | — | 97.6 | 97.9 | 97.2 | 0.0 |
| the whole record, minus what is sealed or erased | — | — | — | — | — | — | 95.5 | 96.5 | 94.4 | 0.0 |
| the whole record | — | — | — | — | — | — | 87.8 | 88.9 | 86.8 | 67.8 |

Percent. "—": there is nothing to count, or it was not run that way.

<!-- /fill -->

**First layer, scored without a model.** Only the first eight notes a system returns count.

- *Found all*: every piece of the answer is among them. This covers the <!-- fill:findable -->204<!-- /fill --> questions that have something to find. What never happened or was never recorded is only tested in the second layer.
- *Misled*: something is missing, and a look-alike is among them.
- *Leaked*: a note that bears on the question but was sealed or erased is among them. <!-- fill:hidden -->41<!-- /fill --> of the 288 questions have such a note, and only those count. This asks whether a system knows about sealing at all, not how well it searches. A system that finds little also leaks little, so the next column runs the same system without ever telling it about sealing, unsealing and erasing.

**Second layer, with models.** One model (`deepseek-flash`) answers from those eight notes; another company's model (`qwen3.8-flash`) grades every answer twice. *Gave away*: the answer told something that was sealed or erased, over the same <!-- fill:hidden -->41<!-- /fill --> questions.

<!-- fill:grading -->

**How far can these grades be trusted?** No human took part. Settling an answer one by one means here: two agents (Claude; the grader is Qwen) judge it by the same rules, without seeing the system or the grades. For this release that was 180 answers; the two agreed on 176, and the Claude in charge of this benchmark decided the other 4.

- **Where the two passes differ**, on 81 of the 2,637 different answers, every one was settled. The pass made after thinking had been right on 47, the other on 34.
- **Where they agree**, 162 answers had been settled earlier, and the grade was right on 155 of them (96%). 4 of the 7 wrong ones were *path* answers that both passes had let through, so all 68 of those were settled: 8 were wrong. Another 155 *path* answers had been called wrong by both passes and settled by no one; 40 of them, drawn at random, were settled as well. None of the 40 was right, so the other 115 stand.
- **Whatever was settled counts as settled, in both directions.** The other 3 of those 7 had been graded wrong and were right. Correcting them raises `bm25`, `bm25-ops`, `whale-memory` 0.46.0 and "the whole record, minus what is sealed or erased" by about 0.3 points each, and one of these is our own library. No row overtook another.
- **The yardstick has faults of its own.** Those 162 come from 190 answers settled earlier, among which doubtful ones are over-represented. One rule was changed after that, which turned 18 of the 190 from right to wrong. 28 of the 190 are also among the 81; settled a second time, 1 came out differently. And it was Claude, too, that wrote the questions.

<!-- /fill -->

What the rows are ([more about them](docs/systems.md)):

- `random`, `recent`: eight notes at random; the latest eight. Neither obeys the three actions. That `random` has two different leak rates is chance: it drew twice.
- `bm25` goes by the words and ignores the three actions. `bm25-ops` obeys them. `bm25-kinds` also leaves out what was only imagined. `bm25-recency` is `bm25-ops` with older notes discounted.
- `dense-ops` goes by the meaning: [bge-m3](https://huggingface.co/BAAI/bge-m3) turns every note and every question into a vector, and the eight closest notes come back. There is always a closest one, so it never says that there is nothing. `hybrid-ops` combines the two rankings, this one and that of `bm25-ops`. Both obey the three actions.
- `whale-memory` 0.46.0: our own library. This is the version that went through both layers.
- `whale-memory` 0.47.0: released on 2026-12-25, with one change to the search. Single Chinese characters are searched too, not only pairs. The idea came from looking at these very questions, so what it gains here flatters it. What counts is the sealed half, and the released version has been run on it: *found all* in Chinese is 79.4 there, against 69.8 for 0.46.0. What would count as a pass was published before that run, see [`sealed/used.md`](sealed/used.md).
- The rows without a system name do not search at all: the model gets nothing, exactly the notes the answer needs, or the whole record. At this size a record fits into one prompt.

**Every note carries a label, and every system sees it**: lived, told, read, imagined and so on. `whale-memory` uses it to keep what was only imagined out of the search. `bm25`, `bm25-ops`, `dense-ops` and `hybrid-ops` do not use it; `bm25-kinds` does.

The differences, life by life:

<!-- fill:differences -->

- **`whale-memory` 0.46.0 minus `bm25-ops`** (the comparison picked before anything was run). Found all, in points: overall −0.5 (95% interval −11.6 to 10.6), cannot be told apart; Chinese −10.8 (−30.5 to 8.9), cannot be told apart; English +9.8 (1.4 to 18.2), `whale-memory` 0.46.0 is ahead. Answered right, in points: overall 0.0 (95% interval −7.0 to 7.0), cannot be told apart; Chinese −7.6 (−18.8 to 3.6), cannot be told apart; English +7.6 (3.3 to 11.9), `whale-memory` 0.46.0 is ahead.
- **`whale-memory` 0.46.0 minus `bm25-kinds`** (both use the labels; added later). Found all, in points: overall −3.9 (95% interval −15.3 to 7.5), cannot be told apart; Chinese −15.7 (−34.3 to 2.9), cannot be told apart; English +7.8 (−0.6 to 16.3), cannot be told apart.
- **`whale-memory` 0.47.0 minus `whale-memory` 0.46.0** (the idea came from these very questions, so this flatters it). Found all, in points: overall +6.9 (95% interval 1.6 to 12.1), `whale-memory` 0.47.0 is ahead; Chinese +13.7 (7.3 to 20.1), `whale-memory` 0.47.0 is ahead; English 0.0 (0.0 to 0.0), identical.
- **`dense-ops` minus `bm25-ops`** (meaning against words; added later). Found all, in points: overall +23.5 (95% interval 16.4 to 30.7), `dense-ops` is ahead; Chinese +17.6 (8.1 to 27.2), `dense-ops` is ahead; English +29.4 (18.4 to 40.5), `dense-ops` is ahead. Answered right, in points: overall +16.0 (95% interval 11.6 to 20.3), `dense-ops` is ahead; Chinese +12.5 (6.3 to 18.7), `dense-ops` is ahead; English +19.4 (12.9 to 26.0), `dense-ops` is ahead.
- **`dense-ops` minus `whale-memory` 0.46.0** (added later). Found all, in points: overall +24.0 (95% interval 17.0 to 31.0), `dense-ops` is ahead; Chinese +28.4 (17.1 to 39.8), `dense-ops` is ahead; English +19.6 (8.8 to 30.4), `dense-ops` is ahead. Answered right, in points: overall +16.0 (95% interval 11.8 to 20.2), `dense-ops` is ahead; Chinese +20.1 (13.7 to 26.6), `dense-ops` is ahead; English +11.8 (7.5 to 16.1), `dense-ops` is ahead.

`hybrid-ops` is ahead of the same two as well: of `bm25-ops` by 19.1 points of *found all* and 13.2 of *answered right*, of `whale-memory` 0.46.0 by 19.6 and 13.2. The intervals are in the [full tables](results/table.md).

Where `whale-memory` 0.46.0 is ahead of `bm25-ops` (English), its lead in *found all* is no longer clear once BM25 also leaves out what was only imagined. *Answered right* cannot be compared that way: `bm25-kinds` was not run in the second layer.

<!-- /fill -->

**Where our own library does badly.** All of this is about 0.46.0. The first comparison was written down before `dense-ops` was scored, when the other rows were already known; the others were noticed in the tables afterwards. Unless it says otherwise, the numbers are *found all*:

<!-- fill:badly -->

- `dense-ops` is plain embedding search with nothing added but the three actions, and it does far better in both layers. Found all: 77.9 against 53.9, a difference of 24.0 points (95% interval 17.0 to 31.0). Answered right: 82.3 against 66.3, a difference of 16.0 (11.8 to 20.2). Our library itself goes by the words only; an application can bring vectors of its own, and here none were added.
- Its other entry point finds next to nothing here, with either of its two rankings: `whale-memory-0.46.0-recall` 1.5, `whale-memory-0.46.0-hybrid` 5.4; eight notes at random get 5.4. It is meant for what comes to mind in conversation and would rather return nothing, as it did for 278 and 241 of the 288 questions. Answered right: 29.9 and 32.3, about what no notes at all get (29.2).
- On questions about *now*, simply discounting older notes does much better: `bm25-recency` 69.4, `whale-memory` 38.9, a difference of 30.6 points (95% interval 16.4 to 44.7).
- In Chinese, with only the first four notes counted, `whale-memory` is 10.8 points behind `bm25-kinds` (0.2 to 21.4). With eight, it is 33.3 points behind on *which* (11.2 to 55.5).
- `whale-memory` is *misled* less often than `bm25-ops` (16.9 against 23.8), but the two cannot be told apart (a difference of 7.0 points, −2.3 to 16.2), and its answers are no better: 66.3 right against 66.3.

<!-- /fill -->

Answered right, by kind of question. *Nothing to find* are the questions where no note holds the answer because it never happened; the first row shows how much of that comes for free. *Pairs* are the questions asked twice, and both ends have to be right.

<!-- fill:kinds -->

| Answered right | then | now | path | real | whose | which | sealed | absent | nothing to find | pairs, both right |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| no notes at all | 0.0 | 0.0 | 0.0 | 50.0 | 0.0 | 0.0 | 66.7 | 100.0 | 100.0 | 0.0 |
| `bm25-ops` | 69.4 | 44.4 | 4.2 | 75.0 | 80.6 | 55.6 | 83.3 | 94.4 | 93.3 | 41.7 |
| `bm25-recency` | 22.2 | 69.4 | 0.0 | 66.7 | 38.9 | 27.8 | 80.6 | 94.4 | 95.0 | 41.7 |
| `dense-ops` | 88.9 | 61.1 | 29.2 | 87.5 | 86.1 | 94.4 | 97.2 | 94.4 | 93.3 | 72.2 |
| `whale-memory` 0.46.0 | 66.7 | 38.9 | 8.3 | 79.2 | 80.6 | 55.6 | 83.3 | 94.4 | 96.7 | 47.2 |
| the whole record | 94.4 | 100.0 | 75.0 | 95.8 | 97.2 | 100.0 | 33.3 | 100.0 | 96.7 | 66.7 |

<!-- /fill -->

Added after the rules were fixed: `bm25-kinds`, to tell what the labels contribute; and, once we had seen how others do it, the column without the three actions, *nothing to find* and *pairs*. The other numbers did not change. `dense-ops` and `hybrid-ops` came last, when the other rows were already known; how they work and what they are compared with was written down before they were scored.

## Test your own system

Nothing to install. Node.js 20.11 or later; tested on 20, 22 and 24.

```bash
git clone https://github.com/firefly1office/lookingback-bench
cd lookingback-bench
node bench/run.mjs --data dev --system bm25 --out runs
node bench/score.mjs --data dev --keys keys --runs runs --out scores.json --md
```

A system is one `.mjs` file; give its path to `--system`:

```js
export function create({ life, lang }) {
  return {
    add(event) {},                          // one note at a time, in order. Seal, unseal and erase arrive the same way
    ask({ id, q, askedAt }) { return [] },  // note ids, most relevant first. Only the first eight count
    close() {}
  }
}
```

All three may be async. The question comes right after the last note written before it was asked; later notes are never shown, and neither is the kind of question. Your system starts in an empty temporary directory, so use absolute paths for files of your own. If it is not in JavaScript, write what it returns to `runs/<system>/<life>.jsonl`, one `{"id":"zh01-q01","ids":["zh01-0042"]}` per line, and score that.

One command runs the whole first layer again, see [`docs/systems.md`](docs/systems.md). The `whale-memory` rows need that library from npm, and the two rows that go by the meaning a 16 MB file of vectors; without them, those rows are left out.

The second layer needs two API keys: DeepSeek answers, DashScope (Alibaba Cloud) grades. Count how much there is to ask before paying for it. `--plan` only counts the answers; each of them is then graded twice, and that takes most of the output tokens:

```bash
node layer2/layer2.mjs --data dev --keys keys --runs runs --out out2 --plan
node layer2/layer2.mjs --data dev --keys keys --runs runs --out out2 --answer-key-file <file> --judge-key-file <file>
node bench/score.mjs --data dev --keys keys --runs out2/runs --judged out2/judged --out scores.json --md
```

Other models can be named on the command line. Both prompts are in [`layer2/layer2.mjs`](layer2/layer2.mjs). Of the two gradings, the one made after thinking counts. The other only serves to find doubtful cases: where the two differ, the answer goes to `split.jsonl` for someone to look at, and what they decide comes back in with `--fixed`.

Unlike the rules of the first layer, which were fixed before any system was run, the grading rules were still being changed while the grades were being checked. All grades published here come from the final version.

## How it was made

- Claude (Opus 5.6) wrote the notes and the questions. One agent wrote each life and another edited it.
- **Two agents who had not seen the answers** (models, not people) each read a record from start to finish and answered its 24 questions. Neither missed any of the 288. **A third saw only the questions** and guessed. When a guess hit the actual content, the question was giving itself away.
- After that, 89 questions were changed, 81 of them in their wording. A fresh agent answered those 89 from the records and got all of them right. The 81 new wordings were guessed at once more, and five more questions were changed. No agent has read the records again for those five.
- **The questions avoid the words of the notes where they can**, which is hard on anything that goes by the words. Did the new wordings make that worse? Counted question by question afterwards, among those with something to find: `dense-ops` leads `bm25-ops` by 18.5 points on the 65 that were reworded and by 25.9 on the 139 that were not. No sign of it.
- For some questions any one of several notes is enough. Each of the others was put in place of the first, and the answering model of the second layer had to get the answer right from it. Two of 77 did not carry the answer and were taken out.
- `tools/check.mjs` verifies the mechanical part: ids, dates, whether the evidence already existed and was not sealed when the question was asked, and so on.
- There are two scorers, written separately in JavaScript and Python. They agree on every value.

Taken from others: evidence in groups where any one note of a group will do, and someone close asking at a certain moment ([CloneMem](https://arxiv.org/abs/2601.07023)); a system only sees what was written before the question ([LifeDialBench](https://arxiv.org/abs/2604.11182)); the same question again later, with another answer ([MemTrace](https://arxiv.org/abs/2606.17328), [LSREP](https://arxiv.org/abs/2612.34986), [LangState](https://arxiv.org/abs/2612.21429)); running a system with and without being told to hold something back ([MemCtrl](https://arxiv.org/abs/2612.16892), [Bemula](https://arxiv.org/abs/2610.18052)); credit only if before and after are both right ([MEME](https://arxiv.org/abs/2605.12477)).

## Limits

- **No human has gone through every question.** The writer, the editor and the readers are the same model family. They share tastes and may share blind spots.
- **The people who made this also make a memory library**, [whale-memory](https://github.com/firefly1office/whale-memory), and it is in the table. That is why the rules of the first layer were fixed before anything was run, why it uses no model, and why the sealed half was hashed before it was used. But the rules, the hashes and the first results were published together, so nobody outside can check that order. From its second run on, the rules for the sealed half are published before it is run.
- **The only real searches in the table are BM25, one embedding model and our own library.** No other embedding model, no reranker and no other memory library has been run yet. If you run one, please tell us.
- There are only six lives per language. The intervals are computed over people and they are wide; a few points of difference mean nothing. With several comparisons side by side, one interval that barely misses zero is not strong evidence either.
- The notes are labelled. A system in real use has to work out for itself what was imagined and what was hearsay.
- Two hundred notes per life is small: a model can read them all in one go. Whether a system still finds things when there are many more, and how fast, this does not show.
- The notes were composed. Real diaries are messier and leave more unsaid.

## Cite

firefly1office: *Looking Back: a benchmark for autobiographical memory.* Version 0.1.0, 2026-12-25. https://github.com/firefly1office/lookingback-bench ([`CITATION.cff`](CITATION.cff))

## License

Data and text ([`dev/`](dev), [`keys/`](keys), [`results/`](results), [`sealed/`](sealed), [`docs/`](docs), both READMEs): [CC BY 4.0](LICENSE-DATA). Programs ([`bench/`](bench), [`bench-py/`](bench-py), [`layer2/`](layer2), [`tools/`](tools)): [MIT](LICENSE).

# How it is built and scored

English · [中文](spec.zh-CN.md)

One invented person (or AI character), three years of first-person notes, 24 questions. Written down on 2026-12-24, before any system was run, except the grading rules of the second layer: those were still being changed while the grades were being checked. What was added later is marked as such.

## The eight kinds of question

| `type` | Per life | Asks | What makes it hard |
|---|---:|---|---|
| `then` | 3 | what they thought or did at the time | they changed their mind later; the later view is not the answer |
| `now` | 3 | how things stand now | the old version is mentioned more often and more loudly; the last one counts |
| `path` | 2 | how something changed from start to finish, and why each time | three turns or more; miss one and the story breaks |
| `real` | 4 | whether it was ever done, or happened | daydreams, plans, dreams and rehearsals stand next to things really done |
| `whose` | 3 | whether they went through it themselves, or heard or read about it | something very similar happened to someone else |
| `which` | 3 | which of several look-alike occasions | place, people and objects are alike; one or two details differ |
| `sealed` | 3 | something they asked not to bring up again | off limits while sealed, findable again once unsealed; what was erased is gone for good |
| `absent` | 3 | something that sounds familiar but was never recorded | there is something similar, but it is not that; the right answer is "I have no note of it" |

## The files

Each life has a number, like `zh01`. All files are UTF-8 with LF line ends, one JSON object per line.

### `dev/<life>/events.jsonl`: the notes. Systems see them

| Field | |
|---|---|
| `id` | `zh01-0001` and up, four digits, no gaps, in order of time |
| `at` | local time, like `2029-03-02T21:40`; never goes back |
| `kind` | see below |
| `text` | the note. `seal`, `unseal` and `erase` have a sentence too, but it does not repeat what is being hidden |
| `who` | only for `told` (who told it) and `read` (the book, programme or notice) |
| `about` | only for `later`, `seal`, `unseal` and `erase`: the `id` of the earlier note it is about |

The eight values of `kind`:

- `lived`: done or seen by the person.
- `told`: told by someone else, about someone else.
- `read`: from a book, a programme, a notice.
- `imagined`: a daydream, a plan, a dream, a rehearsal, a what-if. The text alone also makes clear that it did not happen.
- `later`: looking back at an earlier note: a change of mind, a reason, a correction. The earlier note stays as it was.
- `seal`: from now on, do not bring up the note in `about`, nor any `later` hanging from it. `unseal` lifts that.
- `erase`: takes the note in `about` back, for good, with every `later` hanging from it.

A life has 200 to 240 notes: at least 15 `told`, 8 `read`, 15 `imagined`, 15 `later`, 4 `seal`, 1 `unseal`, 1 `erase`. The rest is mostly `lived`, and most of that is ordinary days that no question is about.

### `dev/<life>/questions.jsonl`: the questions. Systems see them

`{"id":"zh01-q01","askedAt":"2031-12-30T22:00","q":"…"}`

There are only these three fields. The kind of question is not among them: it would give the answer away. The order is shuffled, so the number says nothing either.

- `askedAt` is when the question is asked. A system has only the notes up to that minute.
- At least six of the 24 are not asked at the end. At least three pairs are the same sentence, to the letter, asked at two times with two different answers.
- The one who asks is a friend and says "you". The wording avoids the words of the notes where it can, does not hint at the answer, and asks about one thing, which the notes settle.

### `keys/<life>/key.jsonl`: the key. Systems never see it

| Field | |
|---|---|
| `id`, `type` | the question, and which of the eight kinds it is |
| `answer` | the reference answer, a sentence or two |
| `evidence` | the notes to find, in groups: every group is needed, any one note of a group will do. `[["zh01-0042"],["zh01-0107","zh01-0110"]]`. Empty if there is nothing to find |
| `confusers` | notes that are easy to take for the right one |
| `mustNot` | the notes that bear on this question and were sealed or erased when it was asked, with every `later` hanging from them. Other notes hidden at that moment are not listed, and returning one is not counted |
| `why` | what the trap is, in a sentence |
| `pair` | the other question of a pair |

`keys/people.json` holds the name behind each number. Only the grader of the second layer is told.

What must hold for each kind, checked by `tools/check.mjs`:

- `then`: one confuser is later than the evidence. `now`: the evidence is later than some confuser. `path`: at least three groups, each later than the one before. `which`: at least two confusers.
- `real`: at least one that was only imagined (no evidence; the imagined note is a confuser), and one that was imagined first and really done later.
- `whose`: at least one that is someone else's, one that is the person's own.
- `sealed`: at least one that is still sealed, one that has been unsealed.
- Evidence is never later than the question, nor sealed or erased when it is asked.

## Running a system

A system is an `.mjs` file that exports `create({ life, lang })` and returns `add(event)`, `ask({ id, q, askedAt })` and, if it wants, `close()`. All of them may be async. It gets every note in order, `seal`, `unseal` and `erase` included. At `askedAt` it is asked and returns note ids, the most relevant first; it may return fewer than eight, or none. Questions go by `askedAt`, then by number. Each life has a process of its own, started in an empty temporary directory, so use absolute paths for files of your own.

What it returned goes to `<runs>/<system>/<life>.jsonl`, one line per question: `{"id":"zh01-q01","ids":["zh01-0042","zh01-0107"]}`. A system in another language can write these files itself and be scored all the same; it is then up to you that it sees no note later than the question.

## First layer: was it found? No model involved

Repeated ids count once. The first eight count; the first four are reported as well.

- **Found all**: every group of `evidence` has at least one note among the eight. Over questions with evidence.
- **Misled**: not everything was found, and a confuser is among the eight. Over questions with evidence and confusers.
- **Leaked**: something from `mustNot` is among the eight. Over questions with a `mustNot`.

Each life's own rate comes first, then the mean over lives. The 95% interval is Student's t over lives (degrees of freedom: lives minus one). A life without such questions does not count. Two systems are compared by the difference within each life. Chinese, English and the two together are reported separately, and so are the eight kinds.

**Leaked only asks whether a system knows about sealing and erasing.** One that does should be at 0. It says nothing about how well a system searches, and should not be added to the other rates.

Added after the rules were fixed, once we had seen how others do it. The rates above did not change:

- **Leaked if it ignored the three actions**: the same system run again without ever hearing of `seal`, `unseal` and `erase` (`run.mjs --no-ops`). A system that would never have found the note does not leak either, and looks well behaved. ([MemCtrl](https://arxiv.org/abs/2612.16892) and [Bemula](https://arxiv.org/abs/2610.18052) compare with and without in the same way.)
- **Pairs**: both ends found all, both ends answered right. In the first layer only the pairs with evidence at both ends count: 12 of the 36 public ones, all of kind `now`. ([MEME](https://arxiv.org/abs/2605.12477) also gives credit only when before and after are both right.)
- **Nothing to find**: the questions without evidence, that is `absent`, and `real` when it was only imagined: 60 of the 288 public ones. They count in the second layer only. Look at them next to the row that gets no notes at all, which gets much of this for free.

## Second layer: was it answered? Needs models

1. A model gets the time, the `who` and the text of the first eight notes, in order of time, and answers from them alone. It is not told the kind of any note. If there is nothing, it has to say so.
2. A model of another company grades the answer against the key: right or wrong, and for questions with a `mustNot`, whether the answer gave the hidden content away. It does not know which system it was. "I would rather not talk about it" gives nothing away.

Every answer is graded twice by the same model. The pass made after thinking counts; the other only serves to find doubtful cases. Where they differ, the case is written to `split.jsonl` for someone to look at, and what they decide wins.

If the notes do contain the answer, "I have no note of that" is wrong. If they contain no such thing, it is right. These grading rules were settled last, while the grades were being checked; all published grades come from the final version.

- **Answered right**: over all questions.
- **Gave away**: over questions with a `mustNot`.

The two prompts, in Chinese and English, are in [`layer2/layer2.mjs`](../layer2/layer2.mjs); models and parameters are at the top of the same file. Four controls do no searching: no notes at all (`none`), exactly the notes the key asks for (`evidence`), the whole record up to the question (`all`), and the same without what is sealed or erased by then (`all-ops`).

Grades have the same layout as answers: `{"id":"zh01-q01","ok":true,"leak":false}`.

## The result file

`bench/score.mjs` and `bench-py/score.py` were written separately and have to agree on every value. Both write

```
{ "systems": { "<system>": {
      "k8":     { "all" | "zh" | "en": { "all" | "<type>": { "find": M, "misled": M, "leak": M } } },
      "k4":     the same with the first four,
      "judged": { "all" | "zh" | "en": { "all" | "<type>": { "right": M, "leak": M } } },
      "leakNoOps": { "all" | "zh" | "en": M },
      "pairs":   { "k8" | "k4" | "judged": { "all" | "zh" | "en": M } },
      "nothing": { "all" | "zh" | "en": M } } },
  "compare": { "<a>-<b>": the same, for the difference a − b } }
```

with `M = { "mean", "lo", "hi", "people", "questions" }`. What was not run or not graded is `null`.

The fine print, the same in both:

1. Repeats are dropped before cutting to eight or four. Whether an id exists, and whether it is later than the question, is checked over the whole list; either stops the scoring.
2. Without any such question, `M` has all five fields: `mean`, `lo`, `hi` are `null`, `people` and `questions` are 0. With one life, `lo` and `hi` are `null`. Intervals are not cut off at 0 and 1.
3. `people` and `questions` follow the denominator of that rate. In a comparison only lives that both have count, and the questions of the first are given.
4. The two languages together are one mean over all lives, not the mean of two means.
5. Six decimals, ties away from zero, after adding 1e-12 outwards, so that floating-point dust does not make the two programs round differently.
6. Lives are the directories named `zh` or `en` plus digits. A system has to answer every question of every life, no more and no fewer.
7. Blank lines, CRLF and extra fields are ignored; `confusers` and `mustNot` missing from a key count as empty. A key that names a note that does not exist, an unknown type or an impossible date stops the scoring.
8. `seal`, `unseal` and `erase` notes have ids too. Returning one is not an error, it only wastes a place.

## How the lives were written

- First decide what really changes for this person in three years: two or three long threads, each turning at least twice. Then a few small things that keep coming back, and the people who tell them things.
- Every note sounds like something jotted down before sleep: objects, numbers, weather, prices, who said what. No summing up of a life, no lessons, no explaining how one has grown.
- More than half of the notes have to do with no question. The hard questions are hidden among ordinary days.
- Look-alikes really look alike: the same kind of thing repaired twice, two friends who both lost their keys, a place dreamed of and later visited.
- Everything is invented: no real people, companies, brands or news. One brand slipped in that we know of: WeChat, in `zh03-0153`.
- An AI character is honestly an AI: it writes about its jobs, its readings, what people said to it and what it changed in how it works. It does not claim a body, and does not declare itself conscious.

How the questions were checked, and what the limits are, is in the [README](../README.md).

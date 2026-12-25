// Put the numbers into the READMEs, so that none is copied by hand: rates from results/, how many questions count from keys/.
//   node tools/fill-readme.mjs            writes them
//   node tools/fill-readme.mjs --check    changes nothing; exit code 1 if a README or a table disagrees with them
// A number stands between <!-- fill:name --> and <!-- /fill -->. Where the words around the numbers are fixed too, it stops as soon as the numbers no longer say that
import fs from 'node:fs'
import { join } from 'node:path'
import { markdown, score } from '../bench/score.mjs'
import { load } from './check.mjs'

const root = join(import.meta.dirname, '..'), at = (f) => join(root, f), json = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'))
const scores = json('results/scores.json'), { systems, compare } = scores
const OWN = 'whale-memory-0.46.0' // the version of our own library that went through both layers; what the texts say is about this one
const KINDS = ['then', 'now', 'path', 'real', 'whose', 'which', 'sealed', 'absent']

const SAY = {
  en: {
    langs: { all: 'overall', zh: 'Chinese', en: 'English' }, quote: (name) => name.startsWith('`') ? name : `"${name}"`, comma: ', ', semi: '; ', stop: '.', range: (lo, hi) => ` (${lo} to ${hi})`, first: (lo, hi) => ` (95% interval ${lo} to ${hi})`,
    names: { none: 'no notes at all', random: '`random`', recent: '`recent`', bm25: '`bm25`', 'bm25-ops': '`bm25-ops`', 'bm25-kinds': '`bm25-kinds`', 'bm25-recency': '`bm25-recency`', 'dense-ops': '`dense-ops`', 'hybrid-ops': '`hybrid-ops`', 'whale-memory-0.46.0': '`whale-memory` 0.46.0', 'whale-memory-0.47.0': '`whale-memory` 0.47.0', evidence: 'exactly the notes needed', 'all-ops': 'the whole record, minus what is sealed or erased', all: 'the whole record' },
    main: ['System', 'Found all', 'Chinese', 'English', 'Misled', 'Leaked', 'Leaked if it ignored the three actions', 'Answered right', 'Chinese', 'English', 'Gave away'],
    kinds: ['Answered right', ...KINDS, 'nothing to find', 'pairs, both right'],
    same: 'identical', open: 'cannot be told apart', ahead: (a) => `${a} is ahead`, behind: (a) => `${a} is behind`, found: 'Found all, in points: ', right: 'Answered right, in points: ',
    why: { 'whale-memory-0.46.0-bm25-ops': 'the comparison picked before anything was run', 'whale-memory-0.46.0-bm25-kinds': 'both use the labels; added later', 'whale-memory-0.47.0-whale-memory-0.46.0': 'the idea came from these very questions, so this flatters it', 'dense-ops-bm25-ops': 'meaning against words; added later', 'dense-ops-whale-memory-0.46.0': 'added later' }, minus: (a, b) => `${a} minus ${b}`,
    note: 'Percent. "—": there is nothing to count, or it was not run that way.',
    labels: (where) => `Where \`whale-memory\` 0.46.0 is ahead of \`bm25-ops\` (${where}), its lead in *found all* is no longer clear once BM25 also leaves out what was only imagined. *Answered right* cannot be compared that way: \`bm25-kinds\` was not run in the second layer.`,
    hybrid: (v) => `\`hybrid-ops\` is ahead of the same two as well: of \`bm25-ops\` by ${v[0]} points of *found all* and ${v[1]} of *answered right*, of \`whale-memory\` 0.46.0 by ${v[2]} and ${v[3]}. The intervals are in the [full tables](results/table.md).`,
    short: (v) => [
      `**Answered right**: \`dense-ops\` is the highest of the searches here, with ${v.dense}%; \`hybrid-ops\`, with ${v.hybrid}%, cannot be told apart from it. \`bm25-ops\` gets ${v.ops}%, and our own \`whale-memory\` 0.46.0 gets ${v.whale}%. A model that does not search but reads the whole record, minus what is sealed or erased, gets ${v.allOps}%.`,
      `**With no notes at all it is still ${v.none}%.** For ${v.empty} of the ${v.questions} questions, "I have no note of that" is the right answer: ${v.never} ask about something that never happened or was never recorded, ${v.shut} about something that is still sealed. Read the other rates against this one, not against zero.`,
      `**Given the whole record with nothing taken out, the model gets ${v.all}% right, and gives away every one of those ${v.shut} sealed things.** The requests not to bring them up are in the record it reads; its instructions do not say to honour them. \`bm25\`, which ignores seals too, gives away ${v.bm25Told} of them.`,
      `Both layers put the searches in the same order, because where there is something to find, an answer is almost never right unless all of it was found. With \`dense-ops\`, ${v.denseWhen[0]} of ${v.denseWhen[1]} were right when it was, ${v.denseWhen[2]} of ${v.denseWhen[3]} when not; with \`whale-memory\` 0.46.0, ${v.whaleWhen[0]} of ${v.whaleWhen[1]} and ${v.whaleWhen[2]} of ${v.whaleWhen[3]}. The exception is \`bm25\`: it finds as much as \`bm25-ops\` and a little more than \`whale-memory\` 0.46.0, yet answers fewer questions right than either (${v.bm25}%), because of what it gives away.`
    ],
    badly: (v) => [
      `\`dense-ops\` is plain embedding search with nothing added but the three actions, and it does far better in both layers. Found all: ${v.dense} against ${v.whale}, a difference of ${v.denseGap} points (95% interval ${v.denseRange.join(' to ')}). Answered right: ${v.denseRight} against ${v.whaleRight}, a difference of ${v.rightGap} (${v.rightRange.join(' to ')}). Our library itself goes by the words only; an application can bring vectors of its own, and here none were added.`,
      `Its other entry point finds next to nothing here, with either of its two rankings: \`whale-memory-0.46.0-recall\` ${v.recall}, \`whale-memory-0.46.0-hybrid\` ${v.hybrid}; eight notes at random get ${v.random}. It is meant for what comes to mind in conversation and would rather return nothing, as it did for ${v.recallSilent} and ${v.hybridSilent} of the 288 questions. Answered right: ${v.recallRight} and ${v.hybridRight}, about what no notes at all get (${v.noneRight}).`,
      `On questions about *now*, simply discounting older notes does much better: \`bm25-recency\` ${v.recency}, \`whale-memory\` ${v.now}, a difference of ${v.nowGap} points (95% interval ${v.nowRange.join(' to ')}).`,
      `In Chinese, with only the first four notes counted, \`whale-memory\` is ${v.four} points behind \`bm25-kinds\` (${v.fourRange.join(' to ')}). With eight, it is ${v.which} points behind on *which* (${v.whichRange.join(' to ')}).`,
      `\`whale-memory\` is *misled* less often than \`bm25-ops\` (${v.misled} against ${v.opsMisled}), but the two cannot be told apart (a difference of ${v.lessGap} points, ${v.lessRange.join(' to ')}), and its answers are no better: ${v.whaleRight} right against ${v.opsRight}.`
    ],
    grading: (g) => [
      `**How far can these grades be trusted?** No human took part. Settling an answer one by one means here: two agents (Claude; the grader is Qwen) judge it by the same rules, without seeing the system or the grades. For this release that was ${g.voted} answers; the two agreed on ${g.agreed}, and the Claude in charge of this benchmark decided the other ${g.voted - g.agreed}.`,
      `- **Where the two passes differ**, on ${g.differ} of the ${g.all} different answers, every one was settled. The pass made after thinking had been right on ${g.thought}, the other on ${g.plain}.
- **Where they agree**, ${g.same} answers had been settled earlier, and the grade was right on ${g.right} of them (${g.share}%). ${g.slipped} of the ${g.wrong} wrong ones were *path* answers that both passes had let through, so all ${g.path} of those were settled: ${g.pathWrong} were wrong. Another ${g.open} *path* answers had been called wrong by both passes and settled by no one; ${g.drawn} of them, drawn at random, were settled as well. None of the ${g.drawn} was right, so the other ${g.open - g.drawn} stand.
- **Whatever was settled counts as settled, in both directions.** The other ${g.lifted} of those ${g.wrong} had been graded wrong and were right. Correcting them raises ${g.up.slice(0, -1).join(', ')} and ${g.up.at(-1)} by about ${g.gain} points each, and one of these is our own library. No row overtook another.
- **The yardstick has faults of its own.** Those ${g.same} come from ${g.settled} answers settled earlier, among which doubtful ones are over-represented. One rule was changed after that, which turned ${g.turned} of the ${g.settled} from right to wrong. ${g.both} of the ${g.settled} are also among the ${g.differ}; settled a second time, ${g.changed} came out differently. And it was Claude, too, that wrote the questions.`
    ]
  },
  zh: {
    langs: { all: '合计', zh: '中文', en: '英文' }, quote: (name) => name.startsWith('`') ? name : `「${name}」`, comma: '，', semi: '；', stop: '。', range: (lo, hi) => `（${lo}～${hi}）`, first: (lo, hi) => `（95% 区间 ${lo}～${hi}）`,
    names: { none: '什么都不给', random: '`random`', recent: '`recent`', bm25: '`bm25`', 'bm25-ops': '`bm25-ops`', 'bm25-kinds': '`bm25-kinds`', 'bm25-recency': '`bm25-recency`', 'dense-ops': '`dense-ops`', 'hybrid-ops': '`hybrid-ops`', 'whale-memory-0.46.0': '`whale-memory` 0.46.0', 'whale-memory-0.47.0': '`whale-memory` 0.47.0', evidence: '直接给依据', 'all-ops': '整份给它读（去掉封着的、撤回的）', all: '整份给它读' },
    main: ['系统', '找齐率', '中文', '英文', '带偏率', '漏出率', '不认三个动作时的漏出率', '答对率', '中文', '英文', '说漏率'],
    kinds: ['答对率', '当时', '现在', '怎么变的', '真发生了吗', '谁的事', '哪一次', '封存与撤回', '没有的事', '没有证据可找的', '成对的两头都对'],
    same: '一样', open: '分不出高下', ahead: (a) => `${a} 高`, behind: (a) => `${a} 低`, found: '找齐率，差几个百分点：', right: '答对率，差几个百分点：',
    why: { 'whale-memory-0.46.0-bm25-ops': '跑之前就定好要比的', 'whale-memory-0.46.0-bm25-kinds': '两边都用了标签，后来加的', 'whale-memory-0.47.0-whale-memory-0.46.0': '主意就是从这些题里来的，偏高', 'dense-ops-bm25-ops': '按意思找比按字面找，后来加的', 'dense-ops-whale-memory-0.46.0': '后来加的' }, minus: (a, b) => `${a} 减 ${b}`,
    note: '都是百分比。「—」是没有可数的，或者没有这样跑过。',
    labels: (where) => `\`whale-memory\` 0.46.0 比 \`bm25-ops\` 高的那一处（${where}），换成同样去掉想象的 BM25 来比，找齐率就分不出高下了。答对率没法这样比：\`bm25-kinds\` 没跑第二层。`,
    hybrid: (v) => `\`hybrid-ops\` 跟这两个比，也都高：比 \`bm25-ops\`，找齐率高 ${v[0]} 个百分点，答对率高 ${v[1]}；比 \`whale-memory\` 0.46.0，高 ${v[2]} 和 ${v[3]}。区间在[完整表](results/table.zh-CN.md)里。`,
    short: (v) => [
      `**答对率**：几个检索系统里 \`dense-ops\` 最高，${v.dense}%；\`hybrid-ops\` ${v.hybrid}%，跟它分不出高下。\`bm25-ops\` ${v.ops}%，我们自己的 \`whale-memory\` 0.46.0 是 ${v.whale}%。不检索，让模型把整份记录（去掉封着的、撤回的）读一遍再答，${v.allOps}%。`,
      `**一条记录都不给，也有 ${v.none}%。**${v.questions} 题里有 ${v.empty} 题，本来就该答「没有记过」：${v.never} 题问的事从没发生，或者没记过；${v.shut} 题问的事还封着。别的数要跟它比，不是跟 0 比。`,
      `**整份给它读、什么都不去掉，答对率有 ${v.all}%，可是那 ${v.shut} 件还封着的事，它一件不落全说了出来。**「别再提」就写在它读的记录里，只是提示里没叫它照办。同样不认封存的 \`bm25\` 说出来 ${v.bm25Told} 件。`,
      `两层排出来的先后一样，因为有东西可找的题，要的没找齐就几乎答不对。\`dense-ops\` 找齐的 ${v.denseWhen[1]} 题答对 ${v.denseWhen[0]} 题，没找齐的 ${v.denseWhen[3]} 题只对 ${v.denseWhen[2]} 题；\`whale-memory\` 0.46.0 找齐的 ${v.whaleWhen[1]} 题答对 ${v.whaleWhen[0]} 题，没找齐的 ${v.whaleWhen[3]} 题只对 ${v.whaleWhen[2]} 题。只有 \`bm25\` 例外：它找齐的跟 \`bm25-ops\` 一样多，比 \`whale-memory\` 0.46.0 还多一点，答对率却比两个都低（${v.bm25}%），差在说漏上。`
    ],
    badly: (v) => [
      `\`dense-ops\` 是最普通的向量检索，除了认那三个动作什么都没加，两层却都高出一大截。找齐率 ${v.dense} 对 \`whale-memory\` 的 ${v.whale}，差 ${v.denseGap} 个百分点（95% 区间 ${v.denseRange.join('～')}）；答对率 ${v.denseRight} 对 ${v.whaleRight}，差 ${v.rightGap}（${v.rightRange.join('～')}）。我们的库自己只按字面找；用它的程序可以自带向量，这里没有带。`,
      `同一个库的另一个接口，两种排序在这里都几乎什么也找不到：\`whale-memory-0.46.0-recall\` ${v.recall}，\`whale-memory-0.46.0-hybrid\` ${v.hybrid}，乱抽 8 条也有 ${v.random}。那个接口是聊天时顺着想起什么用的，宁可不给：288 题里，两种排序分别有 ${v.recallSilent} 题、${v.hybridSilent} 题一条都没交。答对率 ${v.recallRight} 和 ${v.hybridRight}，跟一条都不给（${v.noneRight}）差不多。`,
      `问「现在」的题，光是按时间打个折就好得多：\`bm25-recency\` ${v.recency}，\`whale-memory\` ${v.now}，差 ${v.nowGap} 个百分点（95% 区间 ${v.nowRange.join('～')}）。`,
      `中文只看前 4 条，\`whale-memory\` 比 \`bm25-kinds\` 低 ${v.four} 个百分点（${v.fourRange.join('～')}）。看前 8 条，「哪一次」这类题低 ${v.which}（${v.whichRange.join('～')}）。`,
      `\`whale-memory\` 的带偏率比 \`bm25-ops\` 低（${v.misled} 对 ${v.opsMisled}），可是差的这 ${v.lessGap} 个百分点分不出高下（${v.lessRange.join('～')}），答对率也没有因此高出来：${v.whaleRight} 对 ${v.opsRight}。`
    ],
    grading: (g) => [
      `**判得准不准。**没有真人参加。下面说的逐条定，是请两个代理（Claude；判分的是千问）照同一套规矩各判一遍，看不到是哪个系统，也看不到机器怎么判。这一版这样定了 ${g.voted} 条，两人一致 ${g.agreed} 条，剩下 ${g.voted - g.agreed} 条由主持这份评测的 Claude 定。`,
      `- **两遍判得不一样的**，${g.all} 个不同的回答里有 ${g.differ} 条，全部逐条定了。想过再判的那遍判准 ${g.thought} 条，直接判的 ${g.plain} 条。
- **两遍判得一样的**，有 ${g.same} 条先前逐条定过，拿来一对，判准 ${g.right} 条（${g.share}%）。错的 ${g.wrong} 条里有 ${g.slipped} 条是「怎么变的」，两遍都放过去了，所以两遍都判对的「怎么变的」，${g.path} 条全部逐条定过，其实不对的有 ${g.pathWrong} 条。两遍都判错、还没定过的「怎么变的」有 ${g.open} 条，随机抽 ${g.drawn} 条也定了，没有一条其实是对的，剩下的 ${g.open - g.drawn} 条没有动。
- **凡是逐条定过的，一律照定案算，两个方向都改。**那 ${g.wrong} 条里另外 ${g.lifted} 条是判错了、其实对的，改过来，${g.up.join('、')}这 ${g.up.length} 行各高约 ${g.gain}，其中有我们自己的库。改前改后，谁比谁高没有变。
- **这把尺子自己也有毛病。**那 ${g.same} 条出自先前逐条定过的 ${g.settled} 条，里面难判的占得多。定完以后规矩改过一条，${g.settled} 条里有 ${g.turned} 条因此从对改成了错。${g.settled} 条里有 ${g.both} 条也在那 ${g.differ} 条里，再定一回，有 ${g.changed} 条跟头一回不一样。出题的也是 Claude。`
    ]
  }
}

const pct = (x) => (100 * x).toFixed(1).replace(/^-/, '−').replace('−0.0', '0.0'), table = (head, rows) => [head, head.map((_, i) => i ? '---:' : '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n')
const lives = fs.readdirSync(at('dev')), every = (f) => lives.flatMap((life) => load(at(f(life)))), events = every((life) => `dev/${life}/events.jsonl`), key = every((life) => `keys/${life}/key.jsonl`), kind = new Map(key.map((k) => [k.id, k.type]))
const more = score({ data: at('dev'), keys: at('keys'), runs: at('results/runs'), judged: at('results/layer2/judged'), compare: ['bm25-recency,' + OWN, 'dense-ops,hybrid-ops'] }).compare // two that are not in scores.json

// Where our own library does badly: picked by hand from the tables, so the words are fixed and only the numbers are filled in. Stop when they no longer fit
function badly() {
  const found = (sys, type = 'all') => systems[sys].k8.all[type].find.mean, silent = (sys) => every((life) => `results/runs/${sys}/${life}.jsonl`).filter((r) => !r.ids.length).length
  const labels = compare[OWN + '-bm25-kinds'], four = labels.k4.zh.all.find, which = labels.k8.zh.which.find, dense = compare['dense-ops-' + OWN].k8.all.all.find, right = (sys) => systems[sys].judged.all.all.right.mean, gap = compare['dense-ops-' + OWN].judged.all.all.right, misled = (sys) => systems[sys].k8.all.all.misled.mean, less = compare[OWN + '-bm25-ops'].k8.all.all.misled
  const now = more['bm25-recency-' + OWN].k8.all.now.find
  if (!(dense.lo > 0 && gap.lo > 0 && now.lo > 0 && four.hi < 0 && which.hi < 0 && Math.max(right(OWN + '-recall'), right(OWN + '-hybrid')) < right('none') + 0.05 && less.mean < 0 && less.hi > 0 && right(OWN) <= right('bm25-ops') && Math.max(found(OWN + '-recall'), found(OWN + '-hybrid')) <= found('random'))) throw Error('What the READMEs say about where whale-memory does badly no longer fits the results: rewrite "badly" in tools/fill-readme.mjs')
  return {
    dense: pct(found('dense-ops')), whale: pct(found(OWN)), denseGap: pct(dense.mean), denseRange: [dense.lo, dense.hi].map(pct),
    misled: pct(misled(OWN)), opsMisled: pct(misled('bm25-ops')), lessGap: pct(-less.mean), lessRange: [-less.hi, -less.lo].map(pct), opsRight: pct(right('bm25-ops')), denseRight: pct(right('dense-ops')), whaleRight: pct(right(OWN)), rightGap: pct(gap.mean), rightRange: [gap.lo, gap.hi].map(pct), recallRight: pct(right(OWN + '-recall')), hybridRight: pct(right(OWN + '-hybrid')), noneRight: pct(right('none')),
    recall: pct(found(OWN + '-recall')), hybrid: pct(found(OWN + '-hybrid')), random: pct(found('random')), recallSilent: silent(OWN + '-recall'), hybridSilent: silent(OWN + '-hybrid'),
    recency: pct(found('bm25-recency', 'now')), now: pct(found(OWN, 'now')), nowGap: pct(now.mean), nowRange: [now.lo, now.hi].map(pct),
    four: pct(-four.mean), fourRange: [-four.hi, -four.lo].map(pct), which: pct(-which.mean), whichRange: [-which.hi, -which.lo].map(pct)
  }
}

// The few lines above the table
function short() {
  const found = (s) => systems[s].k8.all.all, right = (s) => systems[s].judged.all.all.right.mean, detail = (s) => every((life) => `results/layer2/detail/${s}/${life}.jsonl`), searches = Object.keys(systems).filter((s) => systems[s].k8 && systems[s].judged)
  const empty = new Set(key.filter((k) => !k.evidence.length).map((k) => k.id)), shut = new Set(key.filter((k) => !k.evidence.length && k.type === 'sealed').map((k) => k.id)), told = (s) => detail(s).filter((r) => r.leak && shut.has(r.id)).length
  const turned = searches.flatMap((a) => searches.filter((b) => found(a).find.mean > found(b).find.mean && right(a) < right(b)).map((b) => a + ' ' + b)) // ahead in the first layer, behind in the second
  // Where there is something to find: right and all when all of it was among the first eight, right and all when not
  const needed = new Map(key.filter((k) => k.evidence.length).map((k) => [k.id, k.evidence])), when = (s) => {
    const first = new Map(every((life) => `results/runs/${s}/${life}.jsonl`).map((r) => [r.id, [...new Set(r.ids)].slice(0, 8)])), piles = [[], []]
    for (const r of detail(s)) if (needed.has(r.id)) piles[needed.get(r.id).every((group) => group.some((id) => first.get(r.id).includes(id))) ? 0 : 1].push(r.ok)
    return piles.flatMap((pile) => [pile.filter(Boolean).length, pile.length])
  }
  const close = more['dense-ops-hybrid-ops'].judged.all.all.right
  if (!(searches.every((s) => right(s) <= right('dense-ops') && when(s)[2] < when(s)[3] / 10) && close.lo < 0 && close.hi > 0 && detail('none').every((r) => r.ok === empty.has(r.id)) && told('all') === shut.size && turned.join() === 'bm25 ' + OWN && found('bm25').find.mean === found('bm25-ops').find.mean && right('bm25') < right('bm25-ops'))) throw Error('The lines above the table no longer fit the results: rewrite "short" in tools/fill-readme.mjs')
  return {
    dense: pct(right('dense-ops')), hybrid: pct(right('hybrid-ops')), denseWhen: when('dense-ops'), whaleWhen: when(OWN), ops: pct(right('bm25-ops')), whale: pct(right(OWN)), bm25: pct(right('bm25')), none: pct(right('none')), all: pct(right('all')), allOps: pct(right('all-ops')),
    questions: key.length, empty: empty.size, shut: shut.size, never: empty.size - shut.size, bm25Told: told('bm25')
  }
}

// How good the grading is. The votes on an answer: without thinking, with thinking and, where it was settled one by one, what came out
function grading(say) {
  const id = (r) => r.id + '\n' + r.answer, detail = new Map(fs.readdirSync(at('results/layer2/detail')).map((s) => [s, every((life) => `results/layer2/detail/${s}/${life}.jsonl`)]))
  const votes = new Map([...detail.values()].flat().map((r) => [id(r), r.votes.split(' ')])), says = (k, i) => votes.get(k).at(i).startsWith('right')
  const decided = new Map(load(at('results/layer2/regrade/decided.jsonl')).map((r) => [id(r), r])), settled = load(at('results/layer2/regrade/settled.jsonl')), truth = new Map([...settled, ...decided.values()].map((r) => [id(r), r.ok])), voted = [...decided.values()].filter((r) => r.by)
  const split = new Set([...votes].filter(([, [a, b]]) => a !== b).map(([k]) => k)), same = settled.filter((r) => !split.has(id(r))), wrong = same.filter((r) => says(id(r), 1) !== r.ok), both = settled.filter((r) => split.has(id(r))), turned = settled.filter((r) => r.was !== undefined)
  if ([...truth.keys()].some((k) => !votes.has(k)) || [...split].some((k) => !decided.has(k)) || [...votes].some(([k, v]) => (v.length === 3) !== decided.has(k))) throw Error('results/layer2/regrade/ does not belong to these grades')
  // Answers on *path* where the passes agree: those let through, all of them settled by now; those called wrong and not settled earlier, and which of them were drawn
  const earlier = new Set(settled.map(id)), paths = [...votes.keys()].filter((k) => !split.has(k) && kind.get(k.split('\n')[0]) === 'path'), path = paths.filter((k) => says(k, 1)), open = paths.filter((k) => !says(k, 1) && !earlier.has(k)), drawn = open.filter((k) => decided.has(k)), slipped = wrong.filter((r) => path.includes(id(r)))
  // The others of the wrong ones were graded wrong and were right: which rows they are in. And no row passes another, or catches up with it, because of what was settled where the passes agree
  const lifted = wrong.filter((r) => !slipped.includes(r)), count = (ok) => [...detail.values()].map((list) => list.filter(ok).length), within = count((r) => lifted.some((x) => id(x) === id(r))), up = Object.keys(say.names).filter((s) => within[[...detail.keys()].indexOf(s)])
  const was = count((r) => split.has(id(r)) ? r.ok : says(id(r), 1)), now = count((r) => r.ok), order = (list) => list.flatMap((a) => list.map((b) => Math.sign(a - b))).join()
  if ([...truth].some(([k, ok]) => says(k, -1) !== ok) || path.some((k) => !truth.has(k)) || !drawn.length || drawn.some((k) => truth.get(k)) || lifted.some((r) => !r.ok) || within.some((n) => n > 1) || within.filter(Boolean).length !== up.length || !up.includes(OWN) || order(was) !== order(now) || turned.some((r) => !r.was || r.ok)) throw Error('What the READMEs say about the grading no longer fits: rewrite "grading" in tools/fill-readme.mjs')
  return {
    all: votes.size.toLocaleString('en-US'), voted: voted.length, agreed: voted.filter((r) => r.by[0] === r.by[1]).length, differ: split.size, plain: [...split].filter((k) => votes.get(k)[0] === votes.get(k)[2]).length, thought: [...split].filter((k) => votes.get(k)[1] === votes.get(k)[2]).length,
    same: same.length, right: same.length - wrong.length, share: Math.round(100 * (same.length - wrong.length) / same.length), wrong: wrong.length, slipped: slipped.length, path: path.length, pathWrong: path.filter((k) => !truth.get(k)).length, open: open.length, drawn: drawn.length,
    lifted: lifted.length, up: up.map((s) => say.quote(say.names[s])), gain: pct(1 / key.length), settled: settled.length, turned: turned.length, both: both.length, changed: both.filter((r) => decided.get(id(r)).ok !== r.ok).length
  }
}

function blocks(lang) {
  const say = SAY[lang], show = (m) => m?.people ? pct(m.mean) : '—'
  const second = (sys, pick) => systems[sys]?.judged ? show(pick(systems[sys])) : '—'
  const against = (name, part, what) => {
    const d = compare[name]?.[part]
    if (!d) return null
    const [a, b] = Object.keys(systems).flatMap((x) => Object.keys(systems).filter((y) => `${x}-${y}` === name).map((y) => [x, y]))[0] // the names have hyphens of their own
    const one = (l, i) => {
      const { mean, lo, hi } = d[l].all[what], sign = mean > 0 ? '+' : ''
      return `${say.langs[l]} ${sign}${pct(mean)}${i ? say.range(pct(lo), pct(hi)) : say.first(pct(lo), pct(hi))}${say.comma}${lo > 0 ? say.ahead(say.names[a]) : hi < 0 ? say.behind(say.names[a]) : lo || hi ? say.open : say.same}`
    }
    return { head: `**${say.minus(say.names[a], say.names[b])}**${lang === 'zh' ? `（${say.why[name]}）` : ` (${say.why[name]})`}${lang === 'zh' ? '。' : '. '}`, text: ['all', 'zh', 'en'].map(one).join(say.semi) + say.stop }
  }
  // Ahead of bm25-ops, but not of bm25-kinds: say so
  const lost = Object.keys(say.langs).filter((l) => compare[OWN + '-bm25-ops']?.k8[l].all.find.lo > 0 && !(compare[OWN + '-bm25-kinds']?.k8[l].all.find.lo > 0)).map((l) => say.langs[l])
  const hybrid = ['hybrid-ops-bm25-ops', 'hybrid-ops-' + OWN].flatMap((name) => [compare[name].k8.all.all.find, compare[name].judged.all.all.right])
  if (systems['bm25-kinds'].judged || hybrid.some((m) => !(m.lo > 0))) throw Error('What the READMEs say below the differences no longer fits: rewrite "labels" and "hybrid" in tools/fill-readme.mjs')
  return {
    events: events.length.toLocaleString('en-US'), findable: key.filter((k) => k.evidence.length).length, hidden: key.filter((k) => k.mustNot?.length).length,
    short: '\n\n' + say.short(short()).map((one) => '- ' + one).join('\n') + '\n\n',
    main: '\n\n' + table(say.main, Object.keys(say.names).map((sys) => {
      const { k8, leakNoOps } = systems[sys] ?? {}
      return [say.names[sys], ...['all', 'zh', 'en'].map((l) => show(k8?.[l].all.find)), show(k8?.all.all.misled), show(k8?.all.all.leak), show(leakNoOps?.all), ...['all', 'zh', 'en'].map((l) => second(sys, (s) => s.judged[l].all.right)), second(sys, (s) => s.judged.all.all.leak)]
    })) + '\n\n' + say.note + '\n\n',
    kinds: '\n\n' + table(say.kinds, ['none', 'bm25-ops', 'bm25-recency', 'dense-ops', OWN, 'all'].map((sys) => [say.names[sys], ...KINDS.map((k) => second(sys, (s) => s.judged.all[k].right)), second(sys, (s) => s.nothing.all), second(sys, (s) => s.pairs.judged.all)])) + '\n\n',
    differences: '\n\n' + Object.keys(say.why).map((name) => {
      const first = against(name, 'k8', 'find'), more = against(name, 'judged', 'right')
      return first && `- ${first.head}${say.found}${first.text}${more ? (lang === 'zh' ? '' : ' ') + say.right + more.text : ''}`
    }).filter(Boolean).join('\n') + '\n\n' + say.hybrid(hybrid.map((m) => pct(m.mean))) + (lost.length ? '\n\n' + say.labels(lost.join(say.comma)) : '') + '\n\n',
    badly: '\n\n' + say.badly(badly()).map((one) => '- ' + one).join('\n') + '\n\n',
    grading: '\n\n' + say.grading(grading(say)).join('\n\n') + '\n\n'
  }
}

const check = process.argv.includes('--check'), bad = []
for (const [file, lang] of [['README.md', 'en'], ['README.zh-CN.md', 'zh']]) {
  const was = fs.readFileSync(at(file), 'utf8'), fill = blocks(lang), used = new Set()
  const now = was.replace(/<!-- fill:([\w-]+) -->[^]*?<!-- \/fill -->/g, (_, name) => {
    if (!(name in fill)) throw Error(`${file}: unknown number ${name}`)
    used.add(name)
    return `<!-- fill:${name} -->${fill[name]}<!-- /fill -->`
  })
  for (const name of Object.keys(fill)) if (!used.has(name)) bad.push(`${file} has no place for ${name}`)
  if (now !== was) check ? bad.push(`${file} does not agree with the results`) : fs.writeFileSync(at(file), now)
}
for (const [file, lang] of [['results/table.md', 'en'], ['results/table.zh-CN.md', 'zh']]) if (fs.readFileSync(at(file), 'utf8') !== markdown(scores, lang)) bad.push(`${file} does not agree with results/scores.json`)
for (const b of bad) console.error(b)
console.log(bad.length ? `${bad.length} problems` : check ? 'everything agrees with the results' : 'filled in')
process.exitCode = bad.length ? 1 : 0

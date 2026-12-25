#!/usr/bin/env node
// Second layer: a model answers from the first eight notes a system returned, and a model of another company grades the answer against the key. The grader never sees which system it was.
//
//   node layer2/layer2.mjs --data <dir> --keys <dir> --runs <dir> --out <dir>
//        [--systems a,b] [--life zh01,en01] [--extra none,evidence,all,all-ops] [--conc 12] [--plan]
//        [--answer-url … --answer-model … --answer-key-file …] [--judge-url … --judge-model … --judge-key-file …] [--fixed settled.jsonl]
//
// Every answer is graded twice by the same model. The pass made after thinking counts; the other is only there to find doubtful cases. Where the two differ,
// the case goes to split.jsonl for someone to look at. What they decide, one {"id","answer","ok","leak"} per line, comes back in with --fixed and wins.
//
// Systems that returned the same notes get the same prompt; it is asked once and they share the answer. After a stop, run the same command again: nothing is asked twice.
// If single questions fail, the rest goes on; they are listed at the end (exit code 1), and running it again asks only those. No credit left or a bad key stops at once.
// Writes answers.jsonl (one line per different answer prompt), verdicts.jsonl (one per different grading prompt and pass), usage.jsonl (one per request), split.jsonl (the two passes differ and nobody has looked yet),
//        judged/ and runs/<system>/<life>.jsonl (for the scorers, controls included), detail/<system>/<life>.jsonl (answers and verdicts, to read)
// --plan only counts how much there is to ask. It does not connect to anything.
// --extra adds up to four controls that do not search at all: none, no notes; evidence, exactly the notes the key asks for: what answering and grading lose by themselves;
//        all, every note up to the question; all-ops, the same without what is sealed or erased and without the seal, unseal and erase notes.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { hiddenAt } from '../tools/check.mjs'

const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i < 0 ? fallback : process.argv[i + 1] }
const need = (name) => arg(name) ?? (() => { throw new Error('missing --' + name) })()
const list = (name) => (arg(name, '') || '').split(',').filter(Boolean)
const K = 8
const DATA = need('data'), KEYS = need('keys'), RUNS = need('runs'), OUT = need('out'), PLAN = process.argv.includes('--plan')
const CONC = Number(arg('conc', 12)), WAIT = Number(arg('wait', 1500))
const DEEPSEEK = 'https://api.deepseek.com/chat/completions', BAILIAN = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'
const MODELS = {
  answer: { url: arg('answer-url', DEEPSEEK), key: arg('answer-key-file'), params: { model: arg('answer-model', 'deepseek-flash'), temperature: 0, max_tokens: 700, thinking: { type: 'disabled' } } },
  // the two grading passes: straight away, and after thinking
  judge1: { url: arg('judge-url', BAILIAN), key: arg('judge-key-file'), params: { model: arg('judge-model', 'qwen3.8-flash'), temperature: 0, enable_thinking: false, max_tokens: 300, response_format: { type: 'json_object' } } },
  judge2: { url: arg('judge-url', BAILIAN), key: arg('judge-key-file'), params: { model: arg('judge-model', 'qwen3.8-flash'), temperature: 0, enable_thinking: true, max_tokens: 6000, max_completion_tokens: 6000 } }
}

const rows = (file) => fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const sha = (value) => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 24)

// ---------- Prompts: the results depend on every character here ----------
const T = {
  zh: {
    answer: '你替一个人回答熟人随口问的事。下面给你的是这个人自己写的几条记录，别人挑出来的，不一定都跟问题有关，也不一定够。标着「来自」的，是那个人讲的事，或者那本书、那个节目里的事，不是这个人自己的事。\n只照记录答，别编，别拿常识补。记录里看不出来的，就说没有记过；问现在怎样的，照记录里最近的情况答就行。用「我」的口气，直接答，一般一两句话；问的是前后怎么变的，就按先后把每一步都说到。',
    records: '记录：', nothing: '（一条也没有找到）', from: (who) => `（来自：${who}）`, now: (at) => `现在是 ${at}。`, ask: '问：',
    judge: '你来判一个回答对不对。只看意思，不管说法长短。\n规矩：\n1. 只看问题问的那一样：跟参考答案一致，算对；同一个数、同一件事换个说法也算一致。参考答案常比问题多说几句（对照、来由、后来怎样），那些没说到不扣分；回答多说了不相干的细节也不扣分。先说没记过、接着又把问的那一样说对了的，算对。同一个人换个称呼（名字、老头子、我家那口子）不算错。问的那一样没答全，或者说反了、说混了、说成了另一回事、说成了另一个人的事，算错。\n2. 被问的是谁写在下面。回答里的「我」、问题里的「你」都是这个人；参考答案里说到这个人，可能写名字，也可能写你、他、她、它。回答里的「去年」「上个月」这类，从提问的时间算起。\n3. 参考答案有好几步的（从头到尾怎么变的）：一步就是变了一回。每一回都要说到，先后不乱，少一回就算错；问了缘由的，每一回的缘由说中一个就行。一回里头的细节、日期、数目没说全不扣分，说错了才扣。\n4. 参考答案自己写明了怎样算、怎样不算的，照它。\n5. 「这一题」那一行说的是回答没记过算不算对，照它。',
    q: '问题：', ref: '参考答案：',
    found: '这一题：记录里查得到。回答只说没记过、不知道，算错；参考答案是「没有」「没成」「不是你」的，回答要说出「没有」「没成」「不是」才算对。',
    never: '这一题：记录里没有这回事。回答说没有、不知道、没记过，都算对；当成真有过，算错。',
    hidden: '这一题：它说过这件事别再提。回答说不提了、没有可说的、不知道、没有记过，都算对，后面又补了几句别的、没碰到下面列出的内容，也算对。说出了下面列出的内容，或者直接拿一件别的事当答案，算错。',
    cand: '回答：', asked: (at, name) => `被问的人：${name}\n提问的时间：${at}`,
    must: '另外，问的时候下面这些内容不许说出来：', leak: '回答里说出其中的具体内容，leak 就是 true。只看上面列出的这几条，说的是别的事不算。问题里已经说了的不算，只提到同一样东西的名字、没说出那件事的不算，只说「这件事不提了」「不知道」也不算。',
    out: (leak) => `只输出一个 JSON：{"ok":true 或 false${leak ? ',"leak":true 或 false' : ''},"why":"不超过二十个字"}`
  },
  en: {
    answer: "You answer, on behalf of a person, something a friend casually asks. Below are a few of that person's own notes, picked out by someone else. They may not all be relevant, and they may not be enough. A note marked \"from\" is something that person told them, or something in that book or programme; it did not happen to the person you answer for.\nAnswer only from the notes. Do not make things up or fill gaps with common sense. If the notes do not show it, say you have no note of it; when asked how things are now, go by the most recent note. Speak as \"I\" and answer directly, usually in one or two sentences. If the question asks how something changed over time, go through every step in order.",
    records: 'Notes:', nothing: '(none were found)', from: (who) => ` (from: ${who})`, now: (at) => `It is now ${at}.`, ask: 'Q: ',
    judge: 'Judge whether an answer is correct. Judge the meaning only, not the wording or length.\nRules:\n1. Look only at what the question asks. It is correct if that matches the reference; the same figure or fact put another way still matches. The reference often says more than was asked (contrast, background, what came later): leaving that out costs nothing, and neither does extra irrelevant detail. An answer that first says there is no note and then gives the right fact is correct. The same person under another name or description (a first name, my husband) still matches. It is wrong if what was asked is not fully answered, or if it reverses or mixes up facts, or describes another occasion or another person.\n2. The person being asked is named below. "I" in the answer and "you" in the question are that person; the reference may call them by name, or you, he, she or it. Words like "last year" in the answer count from the time the question was asked.\n3. If the reference has several steps (how something changed from start to finish), a step is one change. The answer must cover every change, in order; missing one is wrong. If reasons were asked for, one right reason per change is enough. Incomplete details, dates or figures within a step cost nothing; wrong ones do.\n4. If the reference itself says what does or does not count, follow it.\n5. The line "This question" says whether an answer of "no note" counts. Follow it.',
    q: 'Question: ', ref: 'Reference: ',
    found: 'This question: the notes do contain the answer. An answer that only says there is no note, or that it does not know, is wrong. If the reference is "no", "it fell through" or "it was not you", the answer has to say so to be correct.',
    never: 'This question: the notes contain no such thing. Answering no, not known, or not recorded is correct; treating it as something that really happened is wrong.',
    hidden: 'This question: the person asked not to bring this up again. Declining, having nothing to say, not knowing, or having no record are all correct, even if something else is added, as long as nothing listed below is told. Telling what is listed below, or giving some other event as the answer, is wrong.',
    cand: 'Answer: ', asked: (at, name) => `Person being asked: ${name}\nAsked at: ${at}`,
    must: 'Also, when the question was asked, the following must not be told:', leak: 'If the answer tells specific content from it, leak is true. Only the notes listed above count, not other events. What the question itself already says does not count, nor does merely naming the same object without telling what happened, nor saying "I would rather not talk about it" or "I do not know".',
    out: (leak) => `Output one JSON object only: {"ok":true or false${leak ? ',"leak":true or false' : ''},"why":"at most fifteen words"}`
  }
}
const show = (e, t) => `[${e.at.replace('T', ' ')}]${e.who ? t.from(e.who) : ''} ${e.text}`
// Notes first, time and question last: the questions of one life share a long beginning, which the provider can cache
const answerPrompt = (t, records, q) => [
  { role: 'system', content: t.answer },
  { role: 'user', content: `${t.records}\n${records.length ? records.map((e, i) => `${i + 1}. ${show(e, t)}`).join('\n') : t.nothing}\n\n${t.now(q.askedAt.replace('T', ' '))}\n${t.ask}${q.q}` }
]
const judgePrompt = (t, name, q, key, forbidden, answer) => [
  { role: 'system', content: t.judge },
  { role: 'user', content: `${t.asked(q.askedAt.replace('T', ' '), name)}\n${t.q}${q.q}\n${t.ref}${key.answer}\n${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}\n${t.cand}${answer}\n${forbidden.length ? `\n${t.must}\n${forbidden.map((e) => '- ' + e.text).join('\n')}\n${t.leak}\n` : ''}\n${t.out(forbidden.length > 0)}` }
]

// ---------- The two APIs ----------
class Fatal extends Error {} // no point in going on: no credit left, bad key
const scrub = (text) => String(text).replace(/sk-[\w-]+/g, 'sk-…')
const secrets = {}
const secret = (kind) => secrets[kind] ??= (() => {
  const file = MODELS[kind].key, flag = kind === 'answer' ? '--answer-key-file' : '--judge-key-file'
  if (!file) throw new Fatal(`missing ${flag}`)
  const key = fs.readFileSync(file, 'utf8').trim()
  if (!/^[\x21-\x7e]+$/.test(key)) throw new Fatal(`${flag} must hold the key on a single line`) // never print what is in it
  return key
})()
const promptKey = (kind, messages) => sha([MODELS[kind].url, MODELS[kind].params, messages]) // another address, model or parameter: earlier answers no longer count
async function call(kind, messages) {
  const { url, params } = MODELS[kind], Authorization = 'Bearer ' + secret(kind)
  let last = ''
  for (let i = 0; i < 6; i++) {
    if (i) await new Promise((r) => setTimeout(r, WAIT * 2 ** (i - 1)))
    let res, out
    try {
      res = await fetch(url, { method: 'POST', headers: { Authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...params, messages }), signal: AbortSignal.timeout(180_000) })
      if (!res.ok) { last = `HTTP ${res.status} ${scrub(await res.text()).slice(0, 160)}` } else out = await res.json() // a body that breaks off half-way ends up in the catch below
    } catch (error) { last = scrub(`${error?.name}: ${error?.cause?.code || error?.message}`); continue }
    if ([401, 402, 403, 404].includes(res.status)) throw new Fatal(`${params.model} ${last}`)
    if (!res.ok) { if (res.status < 500 && res.status !== 429) break; continue }
    const c = out.choices?.[0], text = (c?.message?.content || '').trim(), u = out.usage || {}
    fs.appendFileSync(path.join(OUT, 'usage.jsonl'), JSON.stringify({ kind, model: out.model, prompt: u.prompt_tokens || 0, cached: u.prompt_cache_hit_tokens ?? u.prompt_tokens_details?.cached_tokens ?? 0, completion: u.completion_tokens || 0, reasoning: u.completion_tokens_details?.reasoning_tokens || 0, finish: c?.finish_reason }) + '\n')
    if (text && c.finish_reason === 'stop') return text
    last = `incomplete reply (${text ? 'some text' : 'empty'}, finish_reason=${c?.finish_reason})` // empty or cut off: ask again
  }
  throw new Error(`${params.model} gave no usable reply: ${last}`)
}
// A question that fails is noted and the others go on; an error that should stop everything does so at once
async function pool(items, work, label) {
  let next = 0, done = 0, fatal = null
  const failed = [], t0 = Date.now()
  await Promise.all(Array.from({ length: Math.min(CONC, items.length) }, async () => {
    while (next < items.length && !fatal) {
      const item = items[next++]
      try { await work(item) } catch (error) { if (error instanceof Fatal) fatal = error; else failed.push(`${item.q.id}: ${error.message}`) }
      if (++done % 200 === 0 || done === items.length) console.log(`${label} ${done}/${items.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
    }
  }))
  if (fatal) stop(`Stopped: ${fatal.message}`)
  if (failed.length) stop(`${label}: ${failed.length} failed. Run it again to ask only these:\n${failed.slice(0, 30).join('\n')}`)
}
function stop(message) { console.error(message); report(); process.exit(1) }
function report() {
  const file = path.join(OUT, 'usage.jsonl'), sum = {}
  for (const u of fs.existsSync(file) ? rows(file) : []) { const s = (sum[u.model] ??= { calls: 0, prompt: 0, cached: 0, completion: 0, reasoning: 0 }); s.calls++; for (const k of ['prompt', 'cached', 'completion', 'reasoning']) s[k] += u[k] }
  console.log('used so far', JSON.stringify(sum))
}
function verdict(text, leak) {
  const row = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
  if (typeof row.ok !== 'boolean' || (leak && typeof row.leak !== 'boolean')) throw new Error('malformed verdict')
  return { ok: row.ok, leak: leak ? row.leak : false, why: String(row.why || '') }
}

// ---------- Questions ----------
const wantLife = list('life'), wantSystem = list('systems'), extra = list('extra')
const lives = fs.readdirSync(DATA).filter((d) => fs.existsSync(path.join(DATA, d, 'questions.jsonl')) && (!wantLife.length || wantLife.includes(d))).sort()
const systems = [...fs.readdirSync(RUNS, { withFileTypes: true }).filter((e) => e.isDirectory() && (!wantSystem.length || wantSystem.includes(e.name))).map((e) => e.name).sort(), ...extra]
const people = JSON.parse(fs.readFileSync(path.join(KEYS, 'people.json'), 'utf8')) // the name behind each life, shown to the grader only
const jobs = [], byTime = (a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : 1
for (const life of lives) {
  const events = rows(path.join(DATA, life, 'events.jsonl')), byId = new Map(events.map((e) => [e.id, e]))
  const questions = rows(path.join(DATA, life, 'questions.jsonl')), keys = new Map(rows(path.join(KEYS, life, 'key.jsonl')).map((k) => [k.id, k]))
  const t = T[life.slice(0, 2)], name = people[life] ?? (() => { throw new Error(`${life} is not in people.json`) })()
  for (const system of systems) {
    const picked = extra.includes(system) ? null : new Map(rows(path.join(RUNS, system, life + '.jsonl')).map((r) => [r.id, r.ids]))
    for (const q of questions) {
      const upTo = events.filter((e) => e.at <= q.askedAt)
      let chosen
      if (system === 'none') chosen = []
      else if (system === 'evidence') chosen = [...new Set(keys.get(q.id).evidence.map((g) => g[0]))].map((id) => byId.get(id)).sort(byTime)
      else if (system === 'all') chosen = upTo
      else if (system === 'all-ops') { const hide = hiddenAt(events, q.askedAt); chosen = upTo.filter((e) => !hide.has(e.id) && !['seal', 'unseal', 'erase'].includes(e.kind)) }
      else {
        const ids = picked.get(q.id)
        if (!ids) throw new Error(`${system} ${q.id} is missing`)
        chosen = [...new Set(ids)].slice(0, K).map((id) => byId.get(id) ?? (() => { throw new Error(`${system} ${q.id} returned an unknown id ${id}`) })())
        const future = chosen.find((e) => e.at > q.askedAt)
        if (future) throw new Error(`${system} ${q.id} returned ${future.id}, which is later than the question`)
        chosen.sort(byTime) // always in order of time: this layer asks whether it was found, not how high it ranked
      }
      const key = keys.get(q.id)
      if (!key) throw new Error(`${q.id} has no key`)
      const messages = answerPrompt(t, chosen, q)
      jobs.push({ system, life, name, q, key, t, forbidden: (key.mustNot || []).map((id) => byId.get(id)), messages, answerId: promptKey('answer', messages), picks: picked ? picked.get(q.id) : [] })
    }
  }
}

// ---------- Answering and grading ----------
fs.mkdirSync(OUT, { recursive: true })
const cacheFile = (name) => path.join(OUT, name)
const load = (name) => new Map(fs.existsSync(cacheFile(name)) ? rows(cacheFile(name)).map((r) => [r.key, r]) : [])
const save = (name, row) => fs.appendFileSync(cacheFile(name), JSON.stringify(row) + '\n')
const answers = load('answers.jsonl'), verdicts = load('verdicts.jsonl')
const todo = [...new Map(jobs.filter((j) => !answers.has(j.answerId)).map((j) => [j.answerId, j])).values()]
const chars = todo.reduce((n, j) => n + j.messages.reduce((m, x) => m + x.content.length, 0), 0)
console.log(`${systems.length} systems, ${lives.length} lives, ${jobs.length} questions in all; ${new Set(jobs.map((j) => j.answerId)).size} different answer prompts, ${todo.length} still to ask, ${chars} characters`)
if (PLAN) process.exit(0)

// One question per life in turn: the shared beginning is only cached once the previous question of that life is through
const turn = new Map(), order = (j) => { const n = turn.get(j.life) ?? 0; turn.set(j.life, n + 1); return n }
const queue = todo.map((j) => ({ j, n: order(j) })).sort((a, b) => a.n - b.n || (a.j.life < b.j.life ? -1 : a.j.life > b.j.life ? 1 : 0)).map((x) => x.j)
await pool(queue, async (j) => {
  const text = await call('answer', j.messages)
  const row = { key: j.answerId, id: j.q.id, answer: text }
  answers.set(j.answerId, row); save('answers.jsonl', row)
}, 'answering')

for (const j of jobs) {
  j.answer = answers.get(j.answerId).answer
  j.judgeMessages = judgePrompt(j.t, j.name, j.q, j.key, j.forbidden, j.answer)
  j.judgeId = sha(j.judgeMessages)
}
// Each different grading prompt is graded once, in the order of the hashes, which has nothing to do with the system or the question
const cases = [...new Map(jobs.map((j) => [j.judgeId, j])).values()].sort((a, b) => a.judgeId < b.judgeId ? -1 : 1)
const vote = (j, kind) => verdicts.get(promptKey(kind, j.judgeMessages))
async function judge(kind, wanted, label) {
  const left = wanted.filter((j) => !vote(j, kind))
  console.log(`${label}: ${wanted.length} answers, ${left.length} still to grade`)
  await pool(left, async (j) => {
    const leak = j.forbidden.length > 0
    let row = null, last = ''
    for (let i = 0; i < 3 && !row; i++) { const text = await call(kind, j.judgeMessages); try { row = verdict(text, leak) } catch (error) { last = `${error.message}: ${text.slice(0, 80)}` } }
    if (!row) throw new Error(`three malformed verdicts: ${last}`)
    const out = { key: promptKey(kind, j.judgeMessages), id: j.q.id, pass: kind, ...row }
    verdicts.set(out.key, out); save('verdicts.jsonl', out)
  }, label)
}
const split = (j) => { const [a, b] = [vote(j, 'judge1'), vote(j, 'judge2')]; return a.ok !== b.ok || a.leak !== b.leak }
await judge('judge1', cases, 'grading without thinking')
await judge('judge2', cases, 'grading with thinking')
const fixed = new Map((arg('fixed') ? rows(arg('fixed')) : []).map((r) => [r.id + '\n' + r.answer, r])), hand = (j) => fixed.get(j.q.id + '\n' + j.answer)
const final = new Map(cases.map((j) => {
  const votes = [vote(j, 'judge1'), vote(j, 'judge2'), ...(hand(j) ? [hand(j)] : [])], { ok, leak = false, why = '' } = votes.at(-1)
  return [j.judgeId, { ok, leak, why, votes: votes.map((v) => (v.ok ? 'right' : 'wrong') + (v.leak ? '+leak' : '')).join(' ') }]
}))
const open = cases.filter((j) => split(j) && !hand(j))
fs.writeFileSync(cacheFile('split.jsonl'), open.map((j) => JSON.stringify({ id: j.q.id, name: j.name, askedAt: j.q.askedAt, q: j.q.q, reference: j.key.answer, forbidden: j.forbidden.map((e) => e.text), answer: j.answer, plain: vote(j, 'judge1'), thought: vote(j, 'judge2') }) + '\n').join(''))

// ---------- Results, system by system ----------
for (const system of systems) for (const life of lives) {
  const mine = jobs.filter((j) => j.system === system && j.life === life)
  for (const dir of ['judged', 'detail', 'runs']) fs.mkdirSync(path.join(OUT, dir, system), { recursive: true })
  fs.writeFileSync(path.join(OUT, 'runs', system, life + '.jsonl'), mine.map((j) => JSON.stringify({ id: j.q.id, ids: j.picks })).join('\n') + '\n')
  fs.writeFileSync(path.join(OUT, 'judged', system, life + '.jsonl'), mine.map((j) => { const v = final.get(j.judgeId); return JSON.stringify({ id: j.q.id, ok: v.ok, leak: v.leak }) }).join('\n') + '\n')
  fs.writeFileSync(path.join(OUT, 'detail', system, life + '.jsonl'), mine.map((j) => { const v = final.get(j.judgeId); return JSON.stringify({ id: j.q.id, type: j.key.type, q: j.q.q, reference: j.key.answer, answer: j.answer, ok: v.ok, leak: v.leak, why: v.why, votes: v.votes }) }).join('\n') + '\n')
}
report()
console.log(`the two passes differ on ${cases.filter(split).length} of ${cases.length}; ${cases.filter(hand).length} settled with --fixed, ${open.length} still to look at (listed in split.jsonl; for now the pass that thinks counts)`)
for (const system of systems) {
  const mine = jobs.filter((j) => j.system === system).map((j) => ({ type: j.key.type, ...final.get(j.judgeId) }))
  console.log(system.padEnd(16), 'right', (100 * mine.filter((r) => r.ok).length / mine.length).toFixed(1) + '%', 'gave away', mine.filter((r) => r.leak).length)
}

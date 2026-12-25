// Score the answers. No model involved. The rules, and the cases they leave open, are in docs/spec.md
//   node bench/score.mjs --data <dir> --keys <dir> --runs <dir> --out <scores.json>
//        [--judged <dir>] [--runs-no-ops <dir>] [--compare a,b]… [--md [--lang zh]]
// --judged: grades from the second layer. --runs-no-ops: the same systems run with --no-ops. --compare may be given more than once.
// --md also prints the tables, in English unless --lang zh
import fs from 'node:fs'
import { parseArgs } from 'node:util'
import { load } from '../tools/check.mjs'

const TYPES = { then: '当时', now: '现在', path: '怎么变的', real: '真发生了吗', whose: '谁的事', which: '哪一次', sealed: '封存与撤回', absent: '没有的事' }
const LANGS = { all: '合计', zh: '中文', en: '英文' }
const PARTS = { k8: ['find', 'misled', 'leak'], k4: ['find', 'misled', 'leak'], judged: ['right', 'leak'] }
const sum = (a) => a.reduce((s, x) => s + x, 0), each = (keys, f) => Object.fromEntries(keys.map((k) => [k, f(k)]))

// 97.5% quantile of Student's t. For whole degrees of freedom P(|T| ≤ t) is a finite sum (Abramowitz & Stegun 26.7.3, 26.7.4); solve by bisection
export function t975(df) {
  const inside = (t) => {
    const a = Math.atan(t / Math.sqrt(df)), c = Math.cos(a), odd = df % 2
    let s = 0, term = odd ? c : 1
    for (let j = odd; j <= df - 2; j += 2) { s += term; term *= (j + 1) / (j + 2) * c * c }
    return odd ? 2 / Math.PI * (a + Math.sin(a) * s) : Math.sin(a) * s
  }
  let lo = 0, hi = 13
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (inside(mid) < 0.95) lo = mid; else hi = mid }
  return hi
}

// One cell. `people`: the lives that have such questions, each { rate: its own rate, n: how many it has }. Mean over lives, df = lives − 1
function cell(people) {
  const n = people.length, mean = sum(people.map((p) => p.rate)) / n
  const half = n > 1 ? t975(n - 1) * Math.sqrt(sum(people.map((p) => (p.rate - mean) ** 2)) / (n - 1) / n) : NaN
  // Six decimals, ties away from zero. The nudge of 1e-12 keeps floating-point dust from making the two scorers round differently
  const six = (x) => Number.isNaN(x) ? null : Number((x + Math.sign(x) * 1e-12).toFixed(6))
  return { mean: six(mean), lo: six(mean - half), hi: six(mean + half), people: n, questions: sum(people.map((p) => p.n)) }
}

// One question on the first k ids: 1, 0, or null (not in that denominator). Repeats are dropped before cutting
function mark({ type, evidence, confusers = [], mustNot = [] }, ids, k) {
  const top = [...new Set(ids)].slice(0, k), hit = (a) => a.some((id) => top.includes(id)), found = evidence.every(hit)
  return {
    type,
    find: evidence.length ? Number(found) : null,
    misled: evidence.length && confusers.length ? Number(!found && hit(confusers)) : null,
    leak: mustNot.length ? Number(hit(mustNot)) : null
  }
}

// Written like 2029-03-02T21:40, and a day that exists
const isTime = (t) => { const d = new Date(`${t}Z`); return !Number.isNaN(+d) && d.toISOString().slice(0, 16) === t }
const folders = (dir) => fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()

// What a system handed in (answers or grades), as life → rows in the order of the questions. Lives and questions must match the data exactly
function sheets(dir, sys, people) {
  for (const f of fs.readdirSync(`${dir}/${sys}`)) if (f.endsWith('.jsonl') && !people.some((p) => `${p.id}.jsonl` === f)) throw Error(`${sys}: extra file, no such life in the data: ${f}`)
  return new Map(people.map((p) => {
    const file = `${dir}/${sys}/${p.id}.jsonl`, rows = new Map()
    if (!fs.existsSync(file)) throw Error(`${sys}: missing questions, no file for ${p.id}`)
    for (const r of load(file)) {
      if (!p.qs.some((q) => q.id === r.id)) throw Error(`${sys}: extra question, not in the data: ${r.id}`)
      if (rows.has(r.id)) throw Error(`${sys}: duplicate question ${r.id}`)
      rows.set(r.id, r)
    }
    for (const q of p.qs) if (!rows.has(q.id)) throw Error(`${sys}: missing question ${q.id}`)
    return [p.id, p.qs.map((q) => rows.get(q.id))]
  }))
}

export function score({ data, keys, runs, runsNoOps, judged, compare }) {
  const people = folders(data).filter((id) => /^(zh|en)\d+$/.test(id)).map((id) => {
    const qs = load(`${data}/${id}/questions.jsonl`), key = new Map(load(`${keys}/${id}/key.jsonl`).map((k) => [k.id, k]))
    if (key.size !== qs.length || qs.some((q) => !key.has(q.id))) throw Error(`${id}: questions and keys do not match`)
    const at = new Map(load(`${data}/${id}/events.jsonl`).map((e) => [e.id, e.at])), missing = (ids = []) => ids.some((x) => !at.has(x))
    for (const { id: q, type, evidence, confusers, mustNot } of key.values()) {
      if (!TYPES[type] || !Array.isArray(evidence) || evidence.some((g) => !Array.isArray(g) || !g.length || missing(g)) || missing(confusers) || missing(mustNot)) throw Error(`${q}: malformed key, run tools/check.mjs on it first`)
    }
    for (const t of [...at.values(), ...qs.map((q) => q.askedAt)]) if (!isTime(t)) throw Error(`${id}: no such time, ${t}`)
    return { id, at, qs: qs.map((q) => ({ ...key.get(q.id), ...q })) }
  })
  if (!people.length) throw Error(`no zh.. or en.. directories in ${data}`)
  if (!folders(runs).length) throw Error(`no systems in ${runs}`)

  // life → its questions' marks, in the order of the data
  const graded = (rows, f) => new Map(people.map((p) => [p.id, p.qs.map((q, i) => f(q, rows.get(p.id)[i]))]))
  function answers(dir, sys) {
    const given = sheets(dir, sys, people)
    for (const { id: who, at, qs } of people) qs.forEach((q, i) => {
      const { ids } = given.get(who)[i], where = `${sys}: ${q.id}`
      if (!Array.isArray(ids)) throw Error(`${where}: ids is not an array`)
      for (const id of ids) { if (!at.has(id)) throw Error(`${where}: unknown id ${id}`); if (at.get(id) > q.askedAt) throw Error(`${where}: ${id} is later than the question`) }
    })
    return given
  }
  const has = (dir, sys) => dir && fs.existsSync(`${dir}/${sys}`)

  // system → k8, k4, judged → life → marks. A system that was only graded (the controls of the second layer) has no k8 and k4
  const marks = each([...new Set([...folders(runs), ...(judged ? folders(judged) : [])])].sort(), (sys) => {
    const given = has(runs, sys) ? answers(runs, sys) : null
    return {
      k8: given && graded(given, (q, { ids }) => mark(q, ids, 8)),
      k4: given && graded(given, (q, { ids }) => mark(q, ids, 4)),
      judged: has(judged, sys) ? graded(sheets(judged, sys, people), (q, { ok, leak }) => {
        if (typeof ok !== 'boolean' || typeof leak !== 'boolean') throw Error(`${sys}: ${q.id} grades must have ok and leak, each true or false`)
        return { type: q.type, right: Number(ok), leak: q.mustNot?.length ? Number(leak) : null }
      }) : null,
      noOps: has(runsNoOps, sys) ? graded(answers(runsNoOps, sys), (q, { ids }) => mark(q, ids, 8)) : null
    }
  })

  // One life's rate over its marks, null if none of them count; and one cell, over all lives or those of one language
  const share = (marks) => { const v = marks.filter((x) => x !== null); return v.length ? { rate: sum(v) / v.length, n: v.length } : null }
  const rate = (rows, type, what) => share(rows.filter((r) => type === 'all' || r.type === type).map((r) => r[what]))
  const over = (lang, f) => cell(people.filter((p) => lang === 'all' || p.id.startsWith(lang)).map(f).filter(Boolean))

  // The same sentence asked at two times, as [this question, the other]
  const pairs = new Map(people.map(({ id, qs }) => [id, qs.flatMap((q, i) => { const j = qs.findIndex((x) => x.id === q.pair && x.pair === q.id); return q.id < q.pair && j >= 0 ? [[i, j]] : [] })]))
  const both = (what) => (rows, { id }) => share(pairs.get(id).map(([i, j]) => rows[i][what] === null || rows[j][what] === null ? null : rows[i][what] * rows[j][what]))

  // of(part, f): a function that takes a life and applies f to its marks, for one system or as the difference of two. Null if that part was not run or graded
  function summary(of) {
    const byLang = (f) => f && each(Object.keys(LANGS), (lang) => over(lang, f))
    return {
      // k8, k4, judged × three languages × all plus eight kinds × the rates
      ...each(Object.keys(PARTS), (part) => {
        const life = (type, what) => of(part, (rows) => rate(rows, type, what))
        return life('all', PARTS[part][0]) && each(Object.keys(LANGS), (lang) => each(['all', ...Object.keys(TYPES)], (type) => each(PARTS[part], (what) => over(lang, life(type, what)))))
      }),
      // Added after the rules were fixed; nothing above depends on these.
      // Leak rate of the same system when it never hears of seal, unseal and erase
      leakNoOps: byLang(of('noOps', (rows) => rate(rows, 'all', 'leak'))),
      // Pairs: both ends found all (only where both ends have evidence), both ends answered right
      pairs: { k8: byLang(of('k8', both('find'))), k4: byLang(of('k4', both('find'))), judged: byLang(of('judged', both('right'))) },
      // Right answers where there is nothing to find: `absent`, and `real` when it was only imagined
      nothing: byLang(of('judged', (rows, { qs }) => share(rows.map((r, i) => !qs[i].evidence.length && r.type !== 'sealed' ? r.right : null))))
    }
  }

  const systems = each(Object.keys(marks), (sys) => summary((part, f) => marks[sys][part] && ((p) => f(marks[sys][part].get(p.id), p))))
  return { systems, compare: Object.fromEntries([compare ?? []].flat().map((names) => {
    const two = names.split(',')
    if (two.length !== 2 || two.some((s) => !marks[s])) throw Error(`--compare ${names}: name two of the systems, separated by a comma`)
    const [a, b] = two.map((s) => marks[s])
    return [two.join('-'), summary((part, f) => a[part] && b[part] && ((p) => {
      const x = f(a[part].get(p.id), p), y = f(b[part].get(p.id), p)
      return x && y && { rate: x.rate - y.rate, n: x.n }
    }))]
  })) }
}

const SAY = {
  en: {
    langs: { all: 'All', zh: 'Chinese', en: 'English' }, types: each(Object.keys(TYPES), (t) => t), range: (lo, hi) => ` (${lo} to ${hi})`, lives: (name, n) => `## ${name} (${n} ${n === 1 ? 'life' : 'lives'})`,
    title: '# Scores', note: 'Only the first eight ids count, unless it says otherwise. Each cell is "mean (95% interval)", in percent: each life\'s own rate first, then the mean over lives. The intervals are Student\'s t and are not cut off, so some go below 0 or above 100. "—" means there are no such questions, or the system was not run or graded that way.',
    main: ['System', 'Found all', 'Misled', 'Leaked', 'Found all (first 4)', 'Answered right', 'Gave away'], found: 'Found all, by kind of question:', right: 'Answered right, by kind of question:',
    more: 'Added after the rules were fixed:', extra: ['System', 'Leaked when never told about seal, unseal, erase', 'Pairs: both ends found', 'Pairs: both ends right', 'Nothing to find: right'],
    versus: (name) => `# Difference: ${name}`, minus: ' minus ', points: 'Difference between the two rates of the same life, in percentage points. An interval that includes 0 cannot tell the two apart.'
  },
  zh: {
    langs: LANGS, types: TYPES, range: (lo, hi) => `（${lo}～${hi}）`, lives: (name, n) => `## ${name}（${n} 人）`,
    title: '# 算分结果', note: '没写明的都只看前 8 条。每格是「平均（95% 区间）」，单位是百分之一：先算每个人自己的比率，再对人求平均。区间用 t 分布算，没有截断，所以有的低过 0，有的高过 100。「—」是没有这类题，或者没有判分。',
    main: ['系统', '找齐率', '带偏率', '漏出率', '找齐率（前 4 条）', '答对率', '说漏率'], found: '分八类看找齐率：', right: '分八类看答对率：',
    more: '规矩定死以后加的几样：', extra: ['系统', '漏出率（没人告诉它封存、解封、撤回）', '成对的题两头都找齐', '成对的题两头都答对', '没有证据可找的题答对'],
    versus: (name) => `# 两个系统的差：${name}`, minus: ' 减 ', points: '同一个人两边比率的差，单位是百分点。区间里有 0，就分不出高下。'
  }
}

// Tables for people to read
export function markdown({ systems, compare }, lang = 'en') {
  const say = SAY[lang], pct = (x) => (100 * x).toFixed(1), show = (m) => !m?.people ? '—' : pct(m.mean) + (m.lo === null ? '' : say.range(pct(m.lo), pct(m.hi)))
  const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n')
  const blocks = (reports) => Object.keys(LANGS).flatMap((l) => {
    const rows = Object.entries(reports), who = Math.max(...rows.flatMap(([, r]) => [r.k8?.[l].all.find, r.k8?.[l].all.leak, r.judged?.[l].all.right].map((m) => m?.people ?? 0)))
    if (!who) return []
    const byType = (part, what) => table([say.main[0], ...Object.values(say.types)], rows.map(([sys, r]) => [sys, ...Object.keys(TYPES).map((type) => show(r[part]?.[l][type][what]))]))
    return [say.lives(say.langs[l], who),
      table(say.main, rows.map(([sys, { k8, k4, judged }]) => [sys, ...[k8?.[l].all.find, k8?.[l].all.misled, k8?.[l].all.leak, k4?.[l].all.find, judged?.[l].all.right, judged?.[l].all.leak].map(show)])),
      say.more, table(say.extra, rows.map(([sys, r]) => [sys, ...[r.leakNoOps, r.pairs.k8, r.pairs.judged, r.nothing].map((x) => show(x?.[l]))])),
      say.found, byType('k8', 'find'), ...(rows.some(([, r]) => r.judged) ? [say.right, byType('judged', 'right')] : [])]
  })
  // In the JSON a difference is called "a-b", and the names have hyphens of their own: spell it out
  const names = Object.keys(systems), spell = (ab) => names.flatMap((a) => names.filter((b) => `${a}-${b}` === ab).map((b) => a + say.minus + b))[0]
  return [say.title, say.note, ...blocks(systems), ...Object.entries(compare).flatMap(([ab, r]) => [say.versus(spell(ab)), say.points, ...blocks({ [spell(ab)]: r })])].join('\n\n') + '\n'
}

if (import.meta.filename === fs.realpathSync(process.argv[1])) {
  try {
    const s = { type: 'string' }, { out, md, lang, 'runs-no-ops': runsNoOps, ...args } = parseArgs({ options: { data: s, keys: s, runs: s, 'runs-no-ops': s, judged: s, compare: { type: 'string', multiple: true }, out: s, md: { type: 'boolean' }, lang: { type: 'string', default: 'en' } } }).values
    for (const [k, v] of Object.entries({ data: args.data, keys: args.keys, runs: args.runs, out })) if (!v) throw Error(`missing --${k}`)
    if (!SAY[lang]) throw Error('--lang is en or zh')
    const result = score({ ...args, runsNoOps })
    fs.writeFileSync(out, JSON.stringify(result, null, 1) + '\n')
    if (md) process.stdout.write(markdown(result, lang))
  } catch (e) { console.error(`Not scored. ${e.message}`); process.exitCode = 1 }
}

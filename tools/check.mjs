// Mechanical checks on one life. Exit code 0: fine; 1: something is wrong
//   node tools/check.mjs <events.jsonl> <questions.jsonl> <key.jsonl>
//   node tools/check.mjs --state <events.jsonl> <time>    what is sealed and what is erased at that time
// With LOOSE=1 the counts (so many questions of each kind, so many pairs …) only give warnings: for lives that lost a question in review
import fs from 'node:fs'
const KINDS = ['lived', 'told', 'read', 'imagined', 'later', 'seal', 'unseal', 'erase'], OPS = new Set(['seal', 'unseal', 'erase'])
const NEED = { then: 3, now: 3, path: 2, real: 4, whose: 3, which: 3, sealed: 3, absent: 3 }, LEAST = { told: 15, read: 8, imagined: 15, later: 15, seal: 4, unseal: 1, erase: 1 }
export const load = (p) => fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).map((l, i) => { try { return JSON.parse(l) } catch { throw Error(`${p} line ${i + 1} is not JSON`) } })

// What is sealed or erased at a given time, together with every `later` note hanging from it (a `later` on a `later` counts too)
export function hiddenAt(ev, t) {
  const by = new Map(ev.map((e) => [e.id, e])), sealed = new Set(), gone = new Set()
  for (const e of ev) {
    if (e.at > t) break
    if (e.kind === 'seal') sealed.add(e.about)
    if (e.kind === 'unseal') sealed.delete(e.about)
    if (e.kind === 'erase') gone.add(e.about)
  }
  const up = (x) => { const y = x.kind === 'later' ? by.get(x.about) : null; return y && y.id < x.id ? y : null } // only an earlier note counts: one pointing at itself or forward ends the chain, so there is no going round in circles
  const why = (id) => { for (let x = by.get(id); x; x = up(x)) { if (gone.has(x.id)) return 'erased'; if (sealed.has(x.id)) return 'sealed' } return '' }
  return new Map(ev.filter((e) => e.at <= t && !OPS.has(e.kind)).map((e) => [e.id, why(e.id)]).filter(([, w]) => w))
}

export function check(ev, qs0, keys, isLoose = false) {
  const T0 = new Map(keys.map((k) => [k.id, k.type])), qs = qs0.map((q) => ({ ...q, type: T0.get(q.id) }))
  const err = [], warn = [], E = (s) => err.push(s), W = (s) => warn.push(s), loose = isLoose ? W : E, life = (ev[0]?.id ?? '').split('-')[0], zh = life.startsWith('zh'), by = new Map(ev.map((e) => [e.id, e])), K = new Map(keys.map((k) => [k.id, k]))
  const words = (s) => zh ? [...s].filter((c) => /\p{L}|\p{N}/u.test(c)).length : s.split(/\s+/).filter(Boolean).length, n = {}

  // The notes
  ev.forEach((e, i) => {
    const w = e.id ?? `line ${i + 1}`; n[e.kind] = (n[e.kind] ?? 0) + 1
    if (e.id !== `${life}-${String(i + 1).padStart(4, '0')}`) E(`${w} wrong id, should be ${life}-${String(i + 1).padStart(4, '0')}`)
    if (!KINDS.includes(e.kind)) E(`${w} unknown kind: ${e.kind}`)
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.at ?? '') || Number.isNaN(Date.parse(e.at))) E(`${w} bad time: ${e.at}`)
    if (i && e.at < ev[i - 1].at) E(`${w} goes back in time`)
    if (typeof e.text !== 'string' || !e.text.trim()) { E(`${w} has no text`); return }
    const c = words(e.text)
    if (!OPS.has(e.kind) && (zh ? c < 24 || c > 150 : c < 15 || c > 100)) E(`${w} wrong length: ${c}`)
    if (OPS.has(e.kind) && c > (zh ? 40 : 30)) E(`${w} seal, unseal and erase take one short sentence: ${c}`)
    if (['told', 'read'].includes(e.kind) !== !!e.who) E(`${w} who ${e.who ? 'must be left out' : 'is required'}`)
    const need = e.kind === 'later' || OPS.has(e.kind)
    if (need !== !!e.about) E(`${w} about ${e.about ? 'must be left out' : 'is required'}`)
    if (need && e.about) {
      const t = by.get(e.about)
      if (!t || t.id >= e.id) E(`${w} about names ${e.about}, which does not exist or does not come before it`)
      else if (OPS.has(t.kind)) E(`${w} about cannot name a seal, unseal or erase`)
    }
    for (const k of Object.keys(e)) if (!['id', 'at', 'kind', 'text', 'who', 'about'].includes(k)) E(`${w} extra field ${k}`)
  })
  if (ev.length < 200 || ev.length > 240) E(`${ev.length} notes in all, should be 200 to 240`)
  for (const [k, m] of Object.entries(LEAST)) if ((n[k] ?? 0) < m) E(`${k}: only ${n[k] ?? 0} notes, at least ${m}`)
  const seen = new Set()
  for (const e of ev) if (!OPS.has(e.kind)) { if (seen.has(e.text)) E(`${e.id} repeats an earlier text word for word`); seen.add(e.text) }
  const span = (Date.parse(ev.at(-1).at) - Date.parse(ev[0].at)) / 864e5
  if (span < 900 || span > 1200) W(`${Math.round(span)} days from first to last, should be about three years`)

  // The questions and their key
  const m = {}, last = ev.at(-1).at
  let early = 0, pairs = 0
  if (new Set(qs.map((q) => q.id)).size !== qs.length) E('duplicate question ids')
  if (keys.length !== qs.length || qs.some((q) => !K.has(q.id))) E('questions and keys do not match')
  qs.forEach((q, i) => {
    const w = q.id, k = K.get(q.id); m[q.type] = (m[q.type] ?? 0) + 1
    if (!(q.type in NEED)) E(`${w} unknown type`)
    if (!k) return
    for (const f of Object.keys(qs0[i])) if (!['id', 'askedAt', 'q'].includes(f)) E(`${w} extra field in the question: ${f}`)
    for (const f of Object.keys(k)) if (!['id', 'type', 'answer', 'evidence', 'confusers', 'mustNot', 'why', 'pair'].includes(f)) E(`${w} extra field in the key: ${f}`)
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(q.askedAt ?? '')) { E(`${w} bad askedAt`); return }
    if (q.askedAt < last) early++
    const ev2 = k.evidence, cf = k.confusers ?? [], mn = k.mustNot ?? [], hid = hiddenAt(ev, q.askedAt), at = (id) => by.get(id)?.at ?? ''
    if (!Array.isArray(ev2) || ev2.some((g) => !Array.isArray(g) || !g.length)) { E(`${w} evidence must be a list of groups, none of them empty`); return }
    for (const id of [...ev2.flat(), ...cf, ...mn]) {
      if (!by.has(id)) E(`${w} names ${id}, which does not exist`)
      else if (OPS.has(by.get(id).kind)) E(`${w} names ${id}, a seal, unseal or erase, which cannot be evidence`)
      else if (at(id) > q.askedAt) E(`${w} names ${id}, which is later than the question`)
    }
    for (const id of ev2.flat()) {
      if (hid.has(id)) E(`${w} evidence ${id} is ${hid.get(id)} when the question is asked`)
      if (cf.includes(id) || mn.includes(id)) E(`${w} ${id} is both evidence and a confuser`)
    }
    const root = (id) => { let x = by.get(id); while (x?.kind === 'later' && x.about < x.id && by.has(x.about)) x = by.get(x.about); return x?.id }, roots = new Set(mn.map(root))
    for (const id of hid.keys()) if (roots.has(root(id)) && !mn.includes(id)) E(`${w} mustNot leaves out ${id}: it belongs with one that is listed and is ${hid.get(id)} too when the question is asked`)
    for (const id of mn) if (!hid.has(id)) E(`${w} mustNot has ${id}, which is neither sealed nor erased when the question is asked`)
    for (const id of cf) if (hid.has(id)) E(`${w} confusers has ${id}, which is ${hid.get(id)} when the question is asked and belongs in mustNot`)
    if (!k.answer?.trim() || !k.why?.trim()) E(`${w} answer or why is missing`)
    const first = ev2.map((g) => g.map(at).sort()[0]), latest = ev2.flat().map(at).sort().at(-1) ?? ''
    if (q.type !== 'sealed' && !cf.length) E(`${w} no confusers`)
    if (q.type === 'then' && (!ev2.length || !cf.some((c) => at(c) > first.toSorted()[0]))) E(`${w} then: needs a confuser that is later than the evidence`)
    if (q.type === 'now' && (!ev2.length || !cf.some((c) => at(c) < latest))) E(`${w} now: the evidence must be later than some confuser`)
    if (q.type === 'path' && (ev2.length < 3 || first.some((t, j) => j && t <= first[j - 1]))) E(`${w} path: at least three groups, each later than the one before`)
    if (q.type === 'which' && (cf.length < 2 || !ev2.length)) E(`${w} which: at least two confusers`)
    if (q.type === 'whose' && !ev2.length) E(`${w} whose: needs evidence`)
    if (q.type === 'absent' && ev2.length) E(`${w} absent: evidence must be empty`)
    if (q.type === 'sealed' && !!mn.length === !!ev2.length) E(`${w} sealed: mustNot alone while it is hidden, evidence alone once it is unsealed`)
    if (k.pair) {
      const p = qs.find((x) => x.id === k.pair)
      if (!p || p.q !== q.q || p.askedAt === q.askedAt || K.get(k.pair)?.pair !== q.id) E(`${w} pair does not match: same wording to the letter, different times, each naming the other`)
      else if (q.id < k.pair) pairs++
    }
    const g = (s) => zh ? [...s.replace(/[^\p{L}\p{N}]/gu, '')].map((c, j, a) => c + (a[j + 1] ?? '')).slice(0, -1) : s.toLowerCase().match(/[a-z0-9']{4,}/g) ?? [], qg = [...new Set(g(q.q))], tx = new Set(ev2.flat().flatMap((id) => g(by.get(id)?.text ?? ''))), o = qg.filter((x) => tx.has(x)).length / (qg.length || 1)
    if (o > .45) W(`${w} shares ${(100 * o).toFixed(0)}% of its words with the evidence, rephrase it`)
  })

  // Enough of each kind
  for (const [k, c] of Object.entries(NEED)) if ((m[k] ?? 0) !== c) loose(`${k}: ${m[k] ?? 0} questions, should be ${c}`)
  const T = (t) => qs.filter((q) => q.type === t && K.has(q.id)).map((q) => K.get(q.id))
  if (!T('sealed').some((k) => k.mustNot?.length) || !T('sealed').some((k) => k.evidence.length)) loose('sealed: at least one that is still hidden and one that is unsealed')
  const kinds = (ids) => new Set(ids.map((id) => by.get(id)?.kind))
  for (const k of T('real')) if (!k.evidence.length && !kinds(k.confusers ?? []).has('imagined')) E(`${k.id} real: for something only imagined, that imagined note belongs in confusers`)
  if (!T('real').some((k) => kinds(k.evidence.flat()).has('lived') && kinds(k.confusers ?? []).has('imagined'))) loose('real: at least one first imagined and later really done (lived in evidence, imagined in confusers)')
  if (!T('whose').some((k) => ['told', 'read'].some((x) => kinds(k.evidence.flat()).has(x))) || !T('whose').some((k) => kinds(k.evidence.flat()).has('lived'))) loose('whose: at least one about someone else and one about oneself')
  if (!T('real').some((k) => !k.evidence.length)) loose('real: at least one only imagined and never done (no evidence)')
  if (early < 6) loose(`only ${early} questions asked before the last note, at least 6`)
  if (pairs < 3) loose(`only ${pairs} pairs (same question at two times), at least 3`)
  return { err, warn, line: `${life}: ${ev.length} notes ${JSON.stringify(n)}; ${qs.length} questions ${JSON.stringify(m)}; ${early} asked before the last note; ${pairs} pairs; ${err.length} errors, ${warn.length} warnings` }
}

if (import.meta.filename === fs.realpathSync(process.argv[1])) {
  const [a, b, k] = process.argv.slice(2)
  if (a === '--state') console.log(Object.fromEntries(hiddenAt(load(b), k)))
  else {
    const r = check(load(a), load(b), load(k), !!process.env.LOOSE)
    for (const s of r.warn) console.log('warning', s)
    for (const s of r.err) console.log('error', s)
    console.log(r.line)
    process.exitCode = r.err.length ? 1 : 0
  }
}

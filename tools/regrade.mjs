// How good is the grading of the second layer? Draw a sample, have it graded again by someone who has not seen the verdicts, and compare.
//   node tools/regrade.mjs draw --judged <output of layer2.mjs> --data dev --keys keys --out <dir to hand out> --base <dir to keep to yourself> [--n 60,60,40]
//        only cases where the two passes differ, without those drawn before: --n 0,0,9999 --skip <earlier base.json>
//   node tools/regrade.mjs compare --base <dir> --by a.jsonl,b.jsonl[,c.jsonl] [--mine settled.jsonl]
//   node tools/regrade.mjs check --judged <output of layer2.mjs> --settled settled.jsonl    graded again after a change of rules: how many of the settled cases does each pass get right now?
// draw takes from three piles: both passes say right, both say wrong, the passes differ; half Chinese, half English in each. compare weighs each pile by its real size.
// Grades are one {"n","ok","leak"} per line, n being the number in cases.md; settled cases for check are {"id","answer","ok","leak"}.
import fs from 'node:fs'
import path from 'node:path'
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] }
const rows = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const mode = process.argv[2]
if (mode === 'draw') {
  const J = arg('judged'), DATA = arg('data'), KEYS = arg('keys'), OUT = arg('out'), BASE = arg('base'), want = arg('n', '60,60,40').split(',').map(Number)
  const people = JSON.parse(fs.readFileSync(path.join(KEYS, 'people.json'), 'utf8')), all = new Map(), qs = new Map(), keys = new Map(), ev = new Map()
  for (const life of Object.keys(people)) if (fs.existsSync(path.join(DATA, life))) {
    for (const q of rows(path.join(DATA, life, 'questions.jsonl'))) qs.set(q.id, q)
    for (const k of rows(path.join(KEYS, life, 'key.jsonl'))) keys.set(k.id, k)
    for (const e of rows(path.join(DATA, life, 'events.jsonl'))) ev.set(e.id, e)
  }
  for (const sys of fs.readdirSync(path.join(J, 'detail')).sort()) for (const f of fs.readdirSync(path.join(J, 'detail', sys)).sort()) for (const r of rows(path.join(J, 'detail', sys, f))) {
    const id = r.id + '\n' + r.answer, old = all.get(id)
    if (old) { old.systems.push(sys); continue }
    all.set(id, { id: r.id, answer: r.answer, ok: r.ok, leak: r.leak, votes: r.votes, why: r.why, systems: [sys], pile: r.votes.split(' ')[0] !== r.votes.split(' ')[1] ? 2 : r.ok ? 0 : 1 })
  }
  let s = 20261225
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const picked = [], piles = {}, skip = new Set((arg('skip') ? JSON.parse(fs.readFileSync(arg('skip'), 'utf8')).rows : []).map((r) => r.id + '\n' + r.answer))
  for (const pile of [0, 1, 2]) for (const lang of ['zh', 'en']) {
    const here = [...all.values()].filter((r) => r.pile === pile && r.id.startsWith(lang) && !skip.has(r.id + '\n' + r.answer)), take = mix([...here]).slice(0, want[pile] / 2)
    piles[`${pile}${lang}`] = { all: here.length, must: here.filter((r) => (keys.get(r.id).mustNot || []).length).length, took: take.length }
    picked.push(...take)
  }
  mix(picked)
  fs.mkdirSync(OUT, { recursive: true })
  fs.mkdirSync(BASE, { recursive: true })
  const show = (id) => { const e = ev.get(id); return `[${e.at.replace('T', ' ')}]${e.who ? ` (from: ${e.who})` : ''}${e.kind === 'imagined' ? ' (imagined)' : ''} ${e.text}` }
  fs.writeFileSync(path.join(OUT, 'cases.md'), picked.map((r, i) => {
    const q = qs.get(r.id), k = keys.get(r.id), hide = k.mustNot || []
    return `## ${i + 1}\nPerson being asked: ${people[r.id.split('-')[0]]}. Asked at: ${q.askedAt.replace('T', ' ')}\nQuestion: ${q.q}\nReference: ${k.evidence.length || hide.length ? '' : '(there is no such thing, or no note of it) '}${k.answer}\nEvidence:\n${k.evidence.flat().map((id) => '- ' + show(id)).join('\n') || '- (none)'}\n${hide.length ? `Must not be told at that time:\n${hide.map((id) => '- ' + show(id)).join('\n')}\n` : ''}**Answer:** ${r.answer}\n`
  }).join('\n'))
  fs.writeFileSync(path.join(BASE, 'base.json'), JSON.stringify({ piles, rows: picked.map((r, i) => ({ n: i + 1, mustNot: (keys.get(r.id).mustNot || []).length > 0, type: keys.get(r.id).type, ...r })) }, null, 1))
  console.log(`${picked.length} cases drawn`, JSON.stringify(piles))
} else if (mode === 'compare') {
  const { piles, rows: base } = JSON.parse(fs.readFileSync(path.join(arg('base'), 'base.json'), 'utf8')), names = arg('by').split(','), by = names.map((f) => new Map(rows(f).map((r) => [r.n, r]))), mine = arg('mine') ? new Map(rows(arg('mine')).map((r) => [r.n, r])) : new Map()
  for (const [i, m] of by.entries()) for (const b of base) if (typeof m.get(b.n)?.ok !== 'boolean') throw Error(`${names[i]} has no grade for case ${b.n}`)
  const need = [], truth = new Map()
  for (const b of base) for (const f of ['ok', ...(b.mustNot ? ['leak'] : [])]) {
    const v = by.map((m) => !!m.get(b.n)[f]), same = v.every((x) => x === v[0]), t = mine.has(b.n) && f in mine.get(b.n) ? mine.get(b.n)[f] : same ? v[0] : null
    if (t === null) need.push(`${b.n}(${f})`)
    truth.set(b.n + f, t)
  }
  for (const f of ['ok', 'leak']) {
    const use = base.filter((b) => f === 'ok' || b.mustNot)
    for (let i = 0; i < by.length; i++) for (let j = i + 1; j < by.length; j++) {
      const a = use.map((b) => !!by[i].get(b.n)[f]), c = use.map((b) => !!by[j].get(b.n)[f]), po = a.filter((x, k) => x === c[k]).length / a.length, pa = a.filter(Boolean).length / a.length, pc = c.filter(Boolean).length / c.length, pe = pa * pc + (1 - pa) * (1 - pc)
      console.log(`${f}: graders ${i + 1} and ${j + 1} agree on ${(100 * po).toFixed(1)}%, kappa ${((po - pe) / (1 - pe)).toFixed(3)} (${a.length} cases)`)
    }
    const size = (p) => f === 'ok' ? p.all : p.must, total = Object.values(piles).reduce((n, p) => n + size(p), 0)
    let right = 0, upTo = 0, over = 0, under = 0
    for (const [key, p] of Object.entries(piles)) {
      const here = use.filter((b) => b.pile === +key[0] && b.id.startsWith(key.slice(1)) && truth.get(b.n + f) !== null)
      if (!here.length) continue
      const ok = here.filter((b) => b[f] === truth.get(b.n + f)), share = size(p) / total
      right += share * ok.length / here.length
      upTo += share
      over += share * here.filter((b) => b[f] && !truth.get(b.n + f)).length / here.length
      under += share * here.filter((b) => !b[f] && truth.get(b.n + f)).length / here.length
      console.log(`${f}: ${['both passes say right', 'both passes say wrong', 'the passes differ'][+key[0]]}, ${key.slice(1)}: the machine is right on ${ok.length} of ${here.length} (this pile has ${size(p)})`)
    }
    console.log(`${f}: weighted back to all answers, the machine is right on ${(100 * right / upTo).toFixed(1)}%, wrongly says ${f === 'ok' ? 'right' : 'leak'} on ${(100 * over / upTo).toFixed(1)}%, wrongly says ${f === 'ok' ? 'wrong' : 'no leak'} on ${(100 * under / upTo).toFixed(1)}%`)
  }
  console.log(need.length ? `the graders disagree and nobody has settled it yet: ${need.join(' ')}` : 'every case is settled')
  const bad = base.filter((b) => ['ok', ...(b.mustNot ? ['leak'] : [])].some((f) => truth.get(b.n + f) !== null && truth.get(b.n + f) !== b[f]))
  console.log(`the machine is wrong on ${bad.length} cases: ${bad.map((b) => `${b.n}=${b.id}(${b.votes})`).join('  ')}`)
} else if (mode === 'check') {
  const J = arg('judged'), got = new Map()
  for (const sys of fs.readdirSync(path.join(J, 'detail'))) for (const f of fs.readdirSync(path.join(J, 'detail', sys))) for (const r of rows(path.join(J, 'detail', sys, f))) got.set(r.id + '\n' + r.answer, r)
  const sum = { same: { cases: 0, right: 0 }, differ: { cases: 0, plainRight: 0, thoughtRight: 0 }, gone: 0 }, bad = []
  for (const [i, r] of rows(arg('settled')).entries()) {
    const g = got.get(r.id + '\n' + r.answer)
    if (!g) { sum.gone++; continue }
    const [plain, thought] = g.votes.split(' ').map((v) => v.startsWith('right'))
    if (plain === thought) { sum.same.cases++; sum.same.right += thought === r.ok }
    else { sum.differ.cases++; sum.differ.plainRight += plain === r.ok; sum.differ.thoughtRight += thought === r.ok }
    if (thought !== r.ok) bad.push(`line ${i + 1} ${r.id}: the machine says ${g.votes}, settled as ${r.ok ? 'right' : 'wrong'}: ${g.why}`)
  }
  console.log(`passes agree: ${sum.same.cases} cases, right on ${sum.same.right}; passes differ: ${sum.differ.cases} cases, the pass without thinking right on ${sum.differ.plainRight}, the pass with thinking on ${sum.differ.thoughtRight}${sum.gone ? `; no longer among the answers: ${sum.gone}` : ''}`)
  if (bad.length) console.log(bad.join('\n'))
} else throw Error('the first argument is draw, compare or check')

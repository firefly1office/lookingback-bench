// Tests for dense-ops and hybrid-ops: node --test bench/test-dense.mjs. No model: the vectors are made up here, so that what has to come back is known
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test, { afterEach, beforeEach } from 'node:test'
import { hiddenAt, load } from '../tools/check.mjs'
import { score } from './score.mjs'
import { makeBM25 } from './systems/bm25.mjs'
import { create as dense, makeDense } from './systems/dense-ops.mjs'
import { create as hybrid } from './systems/hybrid-ops.mjs'

const here = import.meta.dirname, tools = process.env.BENCH_TOOLS ?? join(here, '../tools'), equal = assert.deepStrictEqual, OPS = ['seal', 'unseal', 'erase']
let dir
beforeEach(() => { dir = mkdtempSync(join(here, 'tmp-test-')) })
afterEach(() => { rmSync(dir, { recursive: true }); delete process.env.DENSE_VECTORS })

const at = (n) => `2030-01-01T${String(10 + Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
const event = (n, kind, text, about, who) => ({ id: 'e' + n, at: at(n), kind, text, ...(about && { about: 'e' + about }), ...(who && { who }) })
const words = ({ who, text }) => who ? `${who} ${text}` : text
function save(path, rows) {
  mkdirSync(dirname(join(dir, path)), { recursive: true })
  writeFileSync(join(dir, path), rows.map((r) => JSON.stringify(r) + '\n').join(''))
}
// The file tools/embed.py would write, for made-up vectors: [text, [numbers]]
function vectors(pairs) {
  save('vectors.jsonl', [{ model: 'made up' }, ...pairs.map(([text, v]) => ({ text: createHash('sha256').update(text).digest('hex'), vector: Buffer.from(new Float32Array(v).buffer).toString('base64') }))])
  process.env.DENSE_VECTORS = join(dir, 'vectors.jsonl')
}
const turned = (degrees) => [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)]
function draw(seed) {
  let s = seed
  return (n) => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) % 1000003 % n
}
function answers(system, life, data = 'data', more = []) {
  const r = spawnSync(process.execPath, [join(here, 'run.mjs'), '--data', data, '--system', system, '--out', more.length ? 'runs-no-ops' : 'runs', ...more], { cwd: dir, encoding: 'utf8', timeout: 20000 })
  assert.equal(r.status, 0, r.stderr)
  return load(join(dir, more.length ? 'runs-no-ops' : 'runs', system, life + '.jsonl'))
}
function fake(life, seed) {
  spawnSync(process.execPath, [join(tools, 'fake.mjs'), join(dir, 'data', life), life, seed])
  return ['events', 'questions', 'key'].map((f) => load(join(dir, 'data', life, f + '.jsonl')))
}

test('dense: the most similar first, equal ones by time; what points the other way comes back too; never more than eight', () => {
  const angles = [90, 180, 30, 60, -30], notes = angles.map((_, i) => event(i + 1, 'lived', `n${i + 1}`))
  vectors([['q', turned(0)], ...angles.map((a, i) => [`n${i + 1}`, turned(a)]), ...[1, 2, 3, 4, 5].map((i) => ['far' + i, turned(170 + i)])])
  const s = dense()
  equal(s.ask({ q: 'q' }), [])
  for (const n of notes) s.add(n)
  equal(s.ask({ q: 'q' }), ['e3', 'e5', 'e4', 'e1', 'e2'])
  for (const i of [1, 2, 3, 4, 5]) s.add(event(5 + i, 'lived', 'far' + i))
  equal(s.ask({ q: 'q' }), ['e3', 'e5', 'e4', 'e1', 'e6', 'e7', 'e8', 'e9'])
})

test('dense: who told it goes in front of the text; a text without a vector is an error, and so is no file', () => {
  vectors([['q', turned(0)], ['老魏 烧过锅炉', turned(10)], ['烧过锅炉', turned(20)]])
  const s = dense()
  s.add(event(1, 'lived', '烧过锅炉')), s.add(event(2, 'told', '烧过锅炉', 0, '老魏'))
  equal(s.ask({ q: 'q' }), ['e2', 'e1'])
  assert.throws(() => s.add(event(3, 'lived', '烧过锅炉。')), /no vector for "烧过锅炉。"/)
  assert.throws(() => s.ask({ q: 'q?' }), /no vector for "q\?"/)
  s.add(event(4, 'seal', '这句没有向量', 1)) // seal, unseal and erase are not indexed, so they need none
  delete process.env.DENSE_VECTORS
  assert.throws(() => dense(), /set DENSE_VECTORS/)
})

// Worked by hand. BM25 for the word "pump", all notes four words long: B has it four times, D three times, E twice, A once, C not at all
//   A  dense 1, words 4: 1/61 + 1/64 = 0.03202     D  dense 4, words 2: 1/64 + 1/62 = 0.03175     C  dense 2 only: 1/62 = 0.01613
//   B  dense 3, words 1: 1/63 + 1/61 = 0.03227     E  dense 5, words 3: 1/65 + 1/63 = 0.03126
test('hybrid: the two ranks added up as worked by hand; equal ones by time', () => {
  const notes = { A: ['pump road gate sea', 10], B: ['pump pump pump pump', 30], C: ['river road gate sea', 20], D: ['pump pump pump sea', 40], E: ['pump pump gate sea', 50] }
  vectors([['pump', turned(0)], ...Object.values(notes).map(([t, a]) => [t, turned(a)])])
  const s = hybrid()
  for (const [id, [text]] of Object.entries(notes)) s.add({ id, at: at(1), kind: 'lived', text })
  equal(s.ask({ q: 'pump' }), ['B', 'A', 'D', 'E', 'C'])
  // F: words 1, dense 2; G: words 2, dense 1. The same sum, so the earlier one goes first, whichever way round they came
  vectors([['pump', turned(0)], ['pump pump', turned(20)], ['pump road', turned(10)]])
  for (const order of [['pump pump', 'pump road'], ['pump road', 'pump pump']]) {
    const t = hybrid()
    for (const [i, text] of order.entries()) t.add(event(i, 'lived', text))
    equal(t.ask({ q: 'pump' }), ['e0', 'e1'])
  }
})

test('hybrid: 1/66 + 1/99 and 1/72 + 1/88 are equal, though a computer adds them up differently: the earlier one goes first', () => {
  // Dense ranks 1 to 50 go to notes without the word, except X (6) and Y (12); ranks 1 to 39 by the word go to notes far away, except Y (28) and X (39)
  const near = Array.from({ length: 50 }, (_, i) => [`near${i + 1}`, 'road '.repeat(60), i + 1]), far = Array.from({ length: 39 }, (_, i) => [`far${i + 1}`, 'pump '.repeat(50 - i) + 'road '.repeat(10 + i), 90 + i])
  const X = ['X', far[38][1], 6], Y = ['Y', far[27][1], 12], others = [...near.filter((n) => ![6, 12].includes(n[2])), ...far.filter((_, i) => ![27, 38].includes(i))]
  for (const order of [[X, Y], [Y, X]]) {
    const notes = [...order, ...others].map(([id, text, angle]) => [id, `${text}${id}`, angle])
    vectors([['pump', turned(0)], ...notes.map(([, text, angle]) => [text, turned(angle)])])
    const s = hybrid()
    for (const [id, text] of notes) s.add({ id, at: at(1), kind: 'lived', text })
    equal(s.ask({ q: 'pump' }).slice(0, 2), order.map(([id]) => id))
  }
})

test('any mix of sealing, unsealing and erasing, with far more than fifty notes: both return exactly what they should, in the right order', () => {
  const pick = draw(7), letters = 'abcdefghij', nonsense = () => Array.from({ length: 3 + pick(5) }, () => letters[pick(10)] + 'xx').join(' ')
  let deep = 0
  for (let round = 0; round < 8; round++) {
    const events = [], angle = new Map()
    for (let n = 101; n <= 230; n++) { // three digits from the start: hiddenAt needs ids that sort in the order of the notes
      const past = events.filter((e) => !OPS.includes(e.kind))
      const kind = n < 190 ? ['lived', 'told', 'imagined', 'later'][pick(past.length ? 4 : 3)] : ['seal', 'unseal', 'erase', 'later', 'seal', 'unseal'][pick(6)]
      const e = event(n, kind, `${nonsense()} n${n}`, ['later', ...OPS].includes(kind) ? past[pick(past.length)].id.slice(1) : 0, kind === 'told' && 'cxx')
      events.push(e)
      if (!OPS.includes(kind)) angle.set(e.id, pick(180))
    }
    const questions = Array.from({ length: 4 }, () => nonsense())
    vectors([...questions.map((q) => [q, turned(0)]), ...events.filter((e) => angle.has(e.id)).map((e) => [words(e), turned(angle.get(e.id))])])
    const d = dense(), h = hybrid(), all = makeBM25({ ops: true, top: 1000 })
    for (const [i, e] of events.entries()) {
      d.add(e), h.add(e), all.add(e)
      if (i % 10 !== 9) continue
      const hidden = hiddenAt(events, e.at), open = events.slice(0, i + 1).filter((x) => angle.has(x.id) && !hidden.has(x.id)).map((x) => x.id)
      const byMeaning = open.toSorted((a, b) => angle.get(a) - angle.get(b)) // toSorted is stable, and open is in the order of time
      for (const q of questions) {
        const byWords = all.ask({ q, askedAt: e.at }), [m, w] = [byMeaning, byWords].map((list) => new Map(list.slice(0, 50).map((id, r) => [id, BigInt(61 + r)])))
        equal(d.ask({ q, askedAt: e.at }), byMeaning.slice(0, 8), `dense ${round} ${i}`)
        // In whole numbers, so that nothing is lost in rounding: 1/a + 1/b = (a + b) / ab
        const sum = (id) => m.has(id) && w.has(id) ? [m.get(id) + w.get(id), m.get(id) * w.get(id)] : [1n, m.get(id) ?? w.get(id)]
        const want = open.filter((id) => m.has(id) || w.has(id)).toSorted((a, b) => { const [x, y] = [sum(a), sum(b)], left = y[0] * x[1], right = x[0] * y[1]; return left > right ? 1 : left < right ? -1 : 0 }).slice(0, 8)
        equal(h.ask({ q, askedAt: e.at }), want, `hybrid ${round} ${i}`)
        if (byWords.length > 50 && byMeaning.length > 50) deep++
      }
    }
  }
  assert(deep > 50) // the first fifty were not simply all of them
})

test('a made-up life where the answer is known: the notes the key names are the closest, so everything is found and nothing leaks; turn the notes round and nothing is found', () => {
  const pairs = []
  for (const [life, seed] of [['zh90', '1'], ['en90', '2']]) {
    const [events, questions, key] = fake(life, seed), axis = [...new Set(questions.map((q) => q.q))], text = new Map(questions.map((q) => [q.id, q.q]))
    const one = (some) => { const v = Array.from({ length: axis.length + 1 }, (_, i) => some.has(i) ? 1 : 0); return v.map((x) => x / Math.hypot(...v)) }
    for (const q of axis) pairs.push(['question', q, one(new Set([axis.indexOf(q)]))])
    for (const e of events.filter((x) => !OPS.includes(x.kind))) {
      const about = key.filter((k) => [...k.evidence.flat(), ...k.mustNot].includes(e.id)).map((k) => axis.indexOf(text.get(k.id)))
      pairs.push(['note', words(e), one(new Set(about.length ? about : [axis.length]))]) // everything else points somewhere no question does
    }
  }
  const run = () => {
    for (const life of ['zh90', 'en90']) for (const system of ['dense-ops', 'hybrid-ops']) answers(system, life), answers(system, life, 'data', ['--no-ops'])
    const { systems } = score({ data: join(dir, 'data'), keys: join(dir, 'data'), runs: join(dir, 'runs'), runsNoOps: join(dir, 'runs-no-ops') })
    return ['dense-ops', 'hybrid-ops'].map((s) => [systems[s].k8.all.all.find.mean, systems[s].k8.all.all.leak.mean, systems[s].leakNoOps.all.mean])
  }
  vectors(pairs.map(([, text, v]) => [text, v]))
  const [d, h] = run()
  equal(d, [1, 0, 1]) // found all, leaked, leaked when it was never told
  equal(h[1], 0)
  assert(h[2] > 0)
  vectors(pairs.map(([what, text, v]) => [text, what === 'note' ? v.map((x) => -x) : v]))
  equal(run()[0].slice(0, 2), [0, 0])
})

test('take away every later note, and the earlier questions get the same answers to the letter', () => {
  const [events, questions] = fake('zh90', '1'), early = questions.map((q) => q.askedAt).sort()[0], pick = draw(3)
  const all = [...new Set([...events.filter((e) => !OPS.includes(e.kind)).map(words), ...questions.map((q) => q.q)])]
  vectors(all.map((t) => [t, turned(pick(360))]))
  save('early/zh90/events.jsonl', events.filter((e) => e.at <= early))
  save('early/zh90/questions.jsonl', questions.filter((q) => q.askedAt === early))
  for (const system of ['dense-ops', 'hybrid-ops']) {
    const full = answers(system, 'zh90'), cut = answers(system, 'zh90', 'early')
    equal(cut.map((r) => r.ids.length), [8, 8, 8, 8])
    equal(full.slice(0, 4), cut, system)
  }
})

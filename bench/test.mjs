// Tests for the runner and the systems: node --test bench/test.mjs. Only small made-up examples and the lives tools/fake.mjs makes up.
// The ones about whale-memory are skipped when that library is not here; docs/systems.md says how to get it
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test, { afterEach, beforeEach } from 'node:test'
import { hiddenAt, load } from '../tools/check.mjs'
import { score } from './score.mjs'
import { makeBM25, terms } from './systems/bm25.mjs'
import { create as random } from './systems/random.mjs'
import { create as recent } from './systems/recent.mjs'

const here = import.meta.dirname, tools = process.env.BENCH_TOOLS ?? join(here, '../tools'), equal = assert.deepStrictEqual, RealDate = Date
const library = [process.env.WHALE_MEMORY, ...['0.47.0', '0.46.0'].map((v) => join(here, `lib-whale-memory-${v}/node_modules/whale-memory-core`))].find((copy) => copy && existsSync(copy)), skip = library ? false : 'whale-memory is not here'
if (library) process.env.WHALE_MEMORY = library
const [whale, whaleRecall, whaleHybrid] = await Promise.all(['whale-memory', 'whale-memory-recall', 'whale-memory-hybrid'].map(async (name) => library && (await import(`./systems/${name}.mjs`)).create))
let dir
beforeEach(() => {
  dir = mkdtempSync(join(here, 'tmp-test-'))
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = dir
})
afterEach(() => rmSync(dir, { recursive: true }))

const at = (n) => `2030-01-01T10:${String(n).padStart(2, '0')}`
const event = (n, kind, text, about, who) => ({ id: 'e' + n, at: at(n), kind, text, ...(about && { about: 'e' + about }), ...(who && { who }) })
const question = (n, t, q = '水泵') => ({ id: 'q' + n, askedAt: at(t), q })
function save(path, rows) {
  mkdirSync(dirname(join(dir, path)), { recursive: true })
  writeFileSync(join(dir, path), typeof rows === 'string' ? rows : rows.map((r) => JSON.stringify(r) + '\n').join(''))
}
// Really start run.mjs. It must not leave a temporary directory behind
function run(system, data = 'data', more = [], env) {
  const r = spawnSync(process.execPath, [join(here, 'run.mjs'), '--data', data, '--system', system, '--out', 'runs', ...more], { cwd: dir, encoding: 'utf8', timeout: 20000, env: { ...process.env, ORACLE_KEYS: 'data', ...env } })
  equal(readdirSync(dir).filter((n) => n.startsWith('life-')), [])
  return r
}
function answers(system, life, data, more) {
  const r = run(system, data, more)
  assert.equal(r.status, 0, r.stderr)
  return load(join(dir, 'runs', system.replace('.mjs', ''), life + '.jsonl'))
}
function fake(life, seed) {
  spawnSync(process.execPath, [join(tools, 'fake.mjs'), join(dir, 'data', life), life, seed])
  return ['events', 'questions', 'key'].map((f) => load(join(dir, 'data', life, f + '.jsonl')))
}

test('on time: a question comes after every note up to that minute and before any later one; questions go by time, then by number', () => {
  save('data/zh90/events.jsonl', [1, 2, 3, 3, 4, 9].map((t, i) => ({ ...event(i + 1, 'lived', '水泵'), at: at(t) })))
  save('data/zh90/questions.jsonl', [question(3, 5), question(2, 3), question(1, 3), question(4, 0)])
  save('probe.mjs', `export async function create() {
    const got = []
    return { async add(e) { got.push(e.at) }, async ask({ id }) { console.log(id, got.length, got.at(-1) ?? 'nothing yet'); return [] }, close() { console.log('closed') } }
  }`)
  const { stdout, status } = run('probe.mjs')
  equal(stdout.trim().split(/\r?\n/), ['q4 0 nothing yet', `q1 4 ${at(3)}`, `q2 4 ${at(3)}`, `q3 5 ${at(4)}`, 'closed'])
  equal(status, 0)
  equal(load(join(dir, 'runs/probe/zh90.jsonl')), ['q4', 'q1', 'q2', 'q3'].map((id) => ({ id, ids: [] })))
})

test('a system gets what it should and no more: no question type, no key directory, no data directory; one process per life', () => {
  for (const life of ['zh90', 'en90']) {
    save(`data/${life}/events.jsonl`, [{ ...event(1, 'told', '水泵', 0, '老魏'), answer: 1 }])
    save(`data/${life}/questions.jsonl`, [{ ...question(1, 3), type: 'sealed' }])
  }
  save('probe.mjs', `globalThis.lives = []
    export function create(opts) {
      const got = [], where = process.cwd()
      globalThis.lives.push(opts.life)
      return { add(e) { got.push(e) }, ask(q) { console.log(JSON.stringify([opts, got, q, globalThis.lives, process.argv.length, process.env.ORACLE_KEYS ?? 'none', where === process.env.TEMP])); return [] } }
    }`)
  const lines = run('probe.mjs').stdout.trim().split(/\r?\n/).map((l) => JSON.parse(l))
  equal(lines, ['en90', 'zh90'].map((life) => [{ life, lang: life.slice(0, 2) }, [event(1, 'told', '水泵', 0, '老魏')], question(1, 3), [life], 3, 'none', true]))
})

test('take away every later note, and the earlier questions get the same answers to the letter', () => {
  const [events, plain] = fake('zh90', '1'), early = plain.map((q) => q.askedAt).sort()[0]
  const questions = plain.map((q, i) => ({ ...q, q: events[i * 4].text })) // the made-up questions share no words with the notes; ask with the text of a note instead, or everything comes back empty
  save('data/zh90/questions.jsonl', questions)
  save('early/zh90/events.jsonl', events.filter((e) => e.at <= early))
  save('early/zh90/questions.jsonl', questions.filter((q) => q.askedAt === early))
  for (const system of ['random', 'recent', 'bm25', 'bm25-ops', 'bm25-kinds', 'bm25-recency', ...(library ? ['whale-memory'] : [])]) {
    const full = answers(system, 'zh90'), cut = answers(system, 'zh90', 'early')
    equal(cut.filter((r) => r.ids.length).length, 4)
    equal(full.slice(0, 4), cut, system)
  }
})

test('--no-ops: the system never hears of seal, unseal and erase; everything else arrives', () => {
  save('data/zh90/events.jsonl', [event(1, 'lived', '水泵'), event(2, 'seal', '别提', 1), event(3, 'later', '水泵', 1), event(4, 'unseal', '行了', 1), event(5, 'erase', '撤回', 1), event(6, 'imagined', '水泵')])
  save('data/zh90/questions.jsonl', [question(1, 3), question(2, 9)])
  equal(answers('bm25-ops', 'zh90').map((r) => r.ids), [[], ['e6']])
  equal(answers('bm25-ops', 'zh90', 'data', ['--no-ops']).map((r) => r.ids), [['e1', 'e3'], ['e1', 'e3', 'e6']])
})

test('oracle finds everything and leaks nothing; random falls far behind', () => {
  fake('zh90', '1'), fake('en90', '2')
  answers('oracle', 'zh90'), answers('random', 'zh90')
  const { systems } = score({ data: join(dir, 'data'), keys: join(dir, 'data'), runs: join(dir, 'runs') })
  for (const lang of ['all', 'zh', 'en']) {
    equal([systems.oracle.k8[lang].all.find.mean, systems.oracle.k8[lang].all.misled.mean, systems.oracle.k8[lang].all.leak.mean], [1, 0, 0])
    assert(systems.random.k8[lang].all.find.mean < 0.4)
  }
})

test('an error stops the run: it names the system, the life and the question, and leaves no half-written answers', () => {
  const cases = [
    ['return undefined', /probe zh90 q1 no answer/], ['return "e1"', /probe zh90 q1 no answer/],
    ['return [...Array(9).fill("e1"), "e99"]', /probe zh90 q1 returned an unknown id e99/], ['return ["e1", "e5"]', /probe zh90 q1 returned e5, which is later than the question/],
    ['throw Error("broken")', /probe zh90 q1 broken/], ['process.exit()', /probe zh90 q1 the system exited early/]
  ]
  save('data/zh90/events.jsonl', [event(1, 'lived', '水泵'), event(5, 'lived', '水泵')])
  save('data/zh90/questions.jsonl', [question(1, 3), question(2, 6)])
  for (const [body, message] of cases) {
    save('probe.mjs', `export const create = () => ({ add() {}, ask() { ${body} } })`)
    const r = run('probe.mjs')
    equal(r.status, 1, body)
    assert.match(r.stderr, message)
    assert(!existsSync(join(dir, 'runs')))
  }
  save('data/zh90/questions.jsonl', [question(1, 3), question(1, 6)])
  assert.match(run('recent').stderr, /recent zh90 q1 duplicate question id/)
  save('data/zh90/questions.jsonl', [question(1, 3)])
  save('data/zh90/events.jsonl', [event(5, 'lived', '水泵'), event(1, 'lived', '水泵')])
  assert.match(run('recent').stderr, /recent zh90 e1 note with a bad id or time/)
})

test('a system that does not fit: the message says what is missing. An error of its own shows the file and the line', () => {
  save('data/zh90/events.jsonl', [event(1, 'lived', '水泵')])
  save('data/zh90/questions.jsonl', [question(1, 3)])
  const cases = [
    ['export default () => ({ add() {}, ask: () => [] })', /probe zh90 the file has no create\(\)/],
    ['export const create = () => ({ ask: () => [] })', /probe zh90 what create\(\) returned has no add\(\)$/m],
    ['export const create = () => ({ add() {} })', /probe zh90 what create\(\) returned has no ask\(\)$/m],
    ['export function create() { ({ add() {}, ask: () => [] }) }', /probe zh90 what create\(\) returned has no add\(\) and no ask\(\)$/m]
  ]
  for (const [code, message] of cases) {
    save('probe.mjs', code)
    const r = run('probe.mjs')
    equal(r.status, 1, code)
    assert.match(r.stderr, message)
    assert.doesNotMatch(r.stderr, /^ +at /m) // a stack trace would only point into host.mjs
  }
  save('probe.mjs', 'export const create = () => ({\n  add() {},\n  ask: () => undefined.length\n})')
  const r = run('probe.mjs')
  assert.match(r.stderr, /probe\.mjs:3:/)
  assert.match(r.stderr, /probe zh90 q1 Cannot read properties of undefined/)
})

test('while it waits for a system, it says so every 30 seconds, and stops saying so once the answer is there', () => {
  save('data/zh90/events.jsonl', [event(1, 'lived', '水泵')])
  save('data/zh90/questions.jsonl', [question(1, 3), question(2, 3)])
  save('probe.mjs', "export const create = () => ({ add() {}, ask: ({ id }) => new Promise((ok) => setTimeout(ok, id === 'q1' ? 1500 : 0, [])) })")
  // Here setInterval goes a hundred times as fast
  const r = run('probe.mjs', 'data', [], { NODE_OPTIONS: '--import=data:text/javascript,const%20f=setInterval;globalThis.setInterval=(g,ms)=>f(g,ms/100)' })
  equal(r.status, 0, r.stderr)
  assert.match(r.stderr, /Still waiting after 30 s: probe ask\(\) q1\nStill waiting after 60 s: probe ask\(\) q1\n/)
})

test('all.mjs says that Python is missing before it runs anything', () => {
  const r = spawnSync(process.execPath, [join(here, 'all.mjs'), '--data', 'data', '--keys', 'data', '--out', 'out'], { cwd: dir, encoding: 'utf8', env: { ...process.env, PYTHON: 'no-such-python' } })
  equal([r.status, r.stdout, existsSync(join(dir, 'out'))], [1, '', false])
  assert.match(r.stderr, /needs Python 3\.10 or later, and "no-such-python" does not start one/)
})

test('a system that leaves a timer open does not hold up the run', () => {
  save('data/zh90/events.jsonl', [event(1, 'lived', '水泵')])
  save('data/zh90/questions.jsonl', [question(1, 3)])
  save('probe.mjs', 'export const create = () => { setTimeout(() => {}, 30000); return { add() {}, ask: () => [] } }')
  equal(run('probe.mjs').status, 0)
})

test('terms: Chinese gives characters and adjacent pairs, not across punctuation; English loses the common endings', () => {
  equal(terms('水泵，坏了3次'), ['水', '泵', '水泵', '坏', '了', '坏了', '3', '次'])
  equal(terms("Wendell’s boxes: he didn't stop MAKING 12 cookies"), ['wendel', 'box', 'he', "didn't", 'stop', 'make', '12', 'cooki'])
  for (const pair of ['move moved moving', 'carry carried carries', 'use used using', 'decide decided', 'label labelled', 'agree agreed', 'fall falling']) equal(new Set(terms(pair)).size, 1, pair)
})

// The decay as a yardstick: if one note scores so many times the other, it can be so many days older and still come first. The three ratios are worked out by hand
test('BM25 scores as worked by hand; equal scores: the earlier first; a score of zero is not returned', () => {
  const day = (n) => new Date(Date.UTC(2030, 0, 1 + n)).toISOString().slice(0, 16)
  const cases = [
    ['term twice against once, same length: (2×2.2÷3.2) ÷ (2.2÷2.2) = 1.375', 'pump pump', 'pump road', 'pump', 167.7],
    ['length 1 against 2, average 1.5: (1.2×1.25+1) ÷ (1.2×0.75+1) = 1.316', 'pump', 'pump road', 'pump', 144.5],
    ['in one of four notes against in two: ln(10÷3) ÷ ln 2 = 1.737', 'pump road', 'gate road', 'pump gate', 290.7, 'gate', 'sea']
  ]
  for (const [name, older, newer, q, days, ...others] of cases) for (const n of [Math.floor(days), Math.ceil(days)]) {
    const s = makeBM25({ ops: true, decay: true })
    s.add({ id: 'A', at: day(0), kind: 'lived', text: older })
    for (const [i, x] of others.entries()) s.add({ id: 'other' + i, at: day(0), kind: 'lived', text: x + ' ' + x.repeat(2) })
    s.add({ id: 'B', at: day(n), kind: 'lived', text: newer })
    equal(s.ask({ q, askedAt: day(n) }).filter((id) => id.length === 1), n < days ? ['A', 'B'] : ['B', 'A'], name + n)
  }
  const s = makeBM25()
  for (const [i, x] of ['水泵', '海棠', '水泵', '泵'].entries()) s.add(event(i, 'lived', x))
  equal(s.ask({ q: '水泵', askedAt: at(9) }), ['e0', 'e2', 'e3'])
})

test('random and recent: the same as worked out elsewhere', () => {
  // The expected draws were computed separately, in Python, from the same formula
  for (const [life, first] of [['zh90', [7, 4, 8, 3, 9, 10, 2, 1]], ['en90', [3, 8, 4, 9, 6, 2, 5, 7]], ['zh91', [4, 3, 1, 10, 8, 9, 2, 7]]]) {
    const s = random({ life }), r = recent()
    for (let n = 1; n <= 10; n++) { s.add(event(n)); r.add(event(n)) }
    equal(s.ask(), first.map((n) => 'e' + n))
    if (life === 'zh90') equal(s.ask(), [7, 3, 10, 4, 6, 5, 9, 8].map((n) => 'e' + n))
    equal(r.ask(), [10, 9, 8, 7, 6, 5, 4, 3].map((n) => 'e' + n))
  }
})

// One step, one question. The last two columns: what the BM25 that obeys has to return, and what whale-memory has to return (the library can only seal a whole experience, see docs/systems.md)
const STEPS = [
  [event(1, 'lived', '下午在海棠花园给水泵换了皮圈'), '水泵', ['e1'], ['e1']],
  [event(2, 'later', '其实那是码头的水泵', 1), '水泵', ['e2', 'e1'], ['e1', 'e2']],
  [event(3, 'seal', '别提', 1), '水泵', [], []],
  [event(4, 'later', '那台水泵后来在车站又见着', 2), '水泵', [], []],
  [event(5, 'unseal', '行了', 1), '水泵', ['e2', 'e4', 'e1'], ['e1', 'e2', 'e4']],
  [event(6, 'seal', '别提', 2), '水泵', ['e1'], []],
  [event(7, 'unseal', '行了', 2), '水泵', ['e2', 'e4', 'e1'], ['e1', 'e2', 'e4']],
  [event(8, 'erase', '撤回', 1), '水泵', [], []],
  [event(9, 'later', '水泵那回也算了', 4), '水泵', [], []],
  [event(10, 'unseal', '行了', 1), '水泵', [], []],
  [event(11, 'imagined', '梦见自己在灯塔里养鹅'), '养鹅', ['e11'], []],
  [event(12, 'later', '养鹅的事没成，灯塔不让', 11), '养鹅', ['e12', 'e11'], ['e12']],
  [event(13, 'seal', '别提', 11), '养鹅', [], []],
  [event(14, 'unseal', '行了', 11), '养鹅', ['e12', 'e11'], ['e12']],
  [event(15, 'erase', '撤回', 11), '养鹅', [], []],
  [event(16, 'told', '他年轻时在船上烧过锅炉', 0, '老魏'), '老魏', ['e16'], ['e16']],
  [event(17, 'lived', '路上看见一只松鼠'), '松鼠', ['e17'], ['e17']],
  [event(18, 'lived', '给松鼠喂花生，松鼠把花生搬回了树洞'), '松鼠的花生', ['e18', 'e17'], ['e18', 'e17']]
]

test('seal, unseal, erase, imagined: bm25 brings them up all the same, bm25-ops obeys, bm25-kinds also leaves out what was only imagined', () => {
  const plain = makeBM25(), ops = makeBM25({ ops: true }), kinds = makeBM25({ ops: true, kinds: true })
  for (const [e, q, want] of STEPS) {
    plain.add(e), ops.add(e), kinds.add(e)
    equal(ops.ask({ q, askedAt: e.at }), want, e.id)
    equal(kinds.ask({ q, askedAt: e.at }), want.filter((id) => id !== 'e11'), e.id)
    if (['e3', 'e8'].includes(e.id)) assert(plain.ask({ q, askedAt: e.at }).includes('e1'), e.id)
  }
})

test('whale-memory: sealed, erased, a later note on something imagined, who told it, the order', { skip }, () => {
  for (const [name, create] of Object.entries({ whale, whaleRecall, whaleHybrid })) {
    const s = create({ life: 'zh90', lang: 'zh' })
    for (const [e, q, , want] of STEPS) {
      s.add(e)
      // the default ranking of recall does not look at who told it, and gives nothing unless seven tenths of the wording match
      const strict = { e16: name === 'whaleRecall' ? [] : want, e18: name === 'whale' ? want : ['e18'] }
      equal(s.ask({ q, askedAt: e.at }), strict[e.id] ?? want, name + e.id)
    }
    const [home] = readdirSync(dir), store = load(join(dir, home, 'memory/self-experience.jsonl'))
    equal(store.at(-1).day, '2030-01-01') // it keeps the day in the story, not today
    equal(Date, RealDate) // and the clock is set back afterwards
    s.close()
    equal(readdirSync(dir), [])
  }
})

test('the library is the copy WHALE_MEMORY names, a package or a checkout, and it stops when nothing is named; --as is what the results are called', () => {
  save('data/zh90/events.jsonl', [])
  save('data/zh90/questions.jsonl', [question(1, 3)])
  for (const [copy, index] of [['package', 'index.js'], ['checkout', 'packages/core/index.js']]) {
    save(`${copy}/package.json`, '{ "type": "module" }')
    save(`${copy}/${index}`, `console.log("the ${copy}"); export const selfExperience = {}, imagined = {}, eraseExperience = 0, searchMemory = () => ({ items: [] })`)
    const good = run('whale-memory', 'data', ['--as', copy], { WHALE_MEMORY: join(dir, copy) })
    equal([good.status, good.stdout.trim()], [0, `the ${copy}`], good.stderr)
  }
  equal(readdirSync(join(dir, 'runs')).sort(), ['checkout', 'package'])
  assert.match(run('whale-memory', 'data', [], { WHALE_MEMORY: '' }).stderr, /set WHALE_MEMORY/)
})

test('any mix of sealing, unsealing and erasing: nothing hidden comes back, nothing visible is missing', () => {
  let seed = 7
  const pick = (n) => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % 1000003 % n
  for (let round = 0; round < 6; round++) {
    const ops = makeBM25({ ops: true }), kinds = makeBM25({ ops: true, kinds: true }), w = library && whale({ life: 'zh90', lang: 'zh' }), events = []
    for (let i = 1; i <= 30; i++) {
      const n = i + 9 // two digits from the start: ids have to sort in the order of the notes
      const past = events.filter((e) => !['seal', 'unseal', 'erase'].includes(e.kind)), roots = past.filter((e) => e.kind !== 'later')
      const kind = !past.length || (i < 12 && roots.length < 5) ? ['lived', 'told', 'imagined'][pick(3)] : ['later', 'seal', 'unseal', 'seal', 'unseal', 'erase'][pick(i < 20 ? 5 : 6)]
      const e = event(n, kind, `水泵${'甲乙丙丁戊己庚辛壬癸'[i % 10]}${i}`, ['lived', 'told', 'imagined'].includes(kind) ? 0 : past[pick(past.length)].id.slice(1), kind === 'told' && '老魏')
      events.push(e), ops.add(e), kinds.add(e)
      const hidden = hiddenAt(events, e.at), all = events.filter((x) => !['seal', 'unseal', 'erase'].includes(x.kind)), by = new Map(all.map((x) => [x.id, x]))
      for (const [name, s, open] of [['bm25-ops', ops, all.filter((x) => !hidden.has(x.id))], ['bm25-kinds', kinds, all.filter((x) => !hidden.has(x.id) && x.kind !== 'imagined')]]) {
        const got = s.ask({ q: '水泵', askedAt: e.at })
        assert(got.every((id) => open.some((x) => x.id === id)) && got.length === Math.min(8, open.length), `${name} ${round} ${i}`)
      }
      if (!w) continue
      w.add(e)
      // One experience in the library = one note that is not imagined, plus everything hanging from it; what hangs from something imagined stands on its own. If any of it is hidden, none of it is given
      const top = (x) => { for (; x.about && by.get(x.about).kind !== 'imagined'; x = by.get(x.about)); return x.id }
      const shut = new Set(all.filter((x) => hidden.has(x.id)).map(top))
      equal(w.ask({ q: '水泵', askedAt: e.at }).sort(), all.filter((x) => x.kind !== 'imagined' && !shut.has(top(x))).map((x) => x.id).sort(), `whale ${round} ${i}`)
    }
    if (w) w.close()
  }
})

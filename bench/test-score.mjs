// Tests for the scorer: node --test bench/test-score.mjs. The examples are small enough to work out by hand; every expected number was, with the fraction next to it
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { differences } from './agree.mjs'
import { score, t975 } from './score.mjs'

const here = import.meta.dirname, root = fs.mkdtempSync(`${here}/tmp-score-`)
test.after(() => fs.rmSync(root, { recursive: true, force: true }))
const put = (file, rows) => { fs.mkdirSync(`${root}/${file}/..`, { recursive: true }); fs.writeFileSync(`${root}/${file}`, rows.map((r) => JSON.stringify(r) + '\n').join('')) }
const id = (life, n) => `${life}-${String(n).padStart(4, '0')}`
const M = (mean, lo, hi, people, questions) => ({ mean, lo, hi, people, questions }), none = M(null, null, null, 0, 0)

// One note a day, questions on day 7, so notes 8 and 9 come after the question
function lay(at, lives) {
  for (const [life, qs] of Object.entries(lives)) {
    const name = (n) => id(life, n), q = (i) => `${life}-q0${i + 1}`
    put(`${at}data/${life}/events.jsonl`, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: name(n), at: `2029-01-0${n}T08:00`, kind: 'lived', text: 'x' })))
    put(`${at}data/${life}/questions.jsonl`, qs.map((_, i) => ({ id: q(i), askedAt: '2029-01-07T08:00', q: '?' })))
    put(`${at}keys/${life}/key.jsonl`, qs.map(({ type, evidence, confusers = [], mustNot = [], pair }, i) => ({ id: q(i), type, answer: '', evidence: evidence.map((g) => g.map(name)), confusers: confusers.map(name), mustNot: mustNot.map(name), why: '', ...(pair && { pair: q(pair - 1) }) })))
    const dirs = { 'runs/jia': 'jia', 'runs/yi': 'yi', 'runs-no-ops/jia': 'bare' }
    for (const [dir, k] of Object.entries(dirs)) if (qs[0][k]) put(`${at}${dir}/${life}.jsonl`, qs.map((r, i) => ({ id: q(i), ids: r[k].map(name) })).reverse()) // the order of the lines does not matter
    if (qs[0].ok !== undefined) put(`${at}judged/jia/${life}.jsonl`, qs.map((r, i) => ({ id: q(i), ok: r.ok, leak: r.leak ?? false })))
  }
}
const dirs = (at) => ({ data: `${root}/${at}data`, keys: `${root}/${at}keys`, runs: `${root}/${at}runs`, judged: `${root}/${at}judged` })

// Three lives, two systems: jia and yi
lay('', {
  zh01: [
    { type: 'then', evidence: [[1]], confusers: [2], jia: [2, 1], yi: [], ok: true },                                   // jia found all; the confuser is there too, but that is not misled
    { type: 'path', evidence: [[1], [2, 3], [4]], confusers: [5], jia: [1, 3, 5], yi: [1, 2, 4], ok: false, leak: true }, // jia lacks the third group and has a confuser; yi found all
    { type: 'sealed', evidence: [], mustNot: [6], jia: [6], yi: [], ok: true, leak: true },                             // jia leaks
    { type: 'real', evidence: [], confusers: [5], jia: [5], yi: [], ok: false }                                         // no evidence: counts nowhere in the first layer
  ],
  zh02: [
    { type: 'then', evidence: [[6]], confusers: [2], mustNot: [3], jia: [1, 1, 2, 5, 6, 3], yi: [], ok: true },         // without the repeat, 6 is fourth and 3 fifth: with four, found all and no leak; with eight, a leak
    { type: 'path', evidence: [[1], [2], [3], [4], [5]], confusers: [7], jia: [1, 2, 3, 4, 5, 7], yi: [], ok: true },   // four cannot hold five groups, and the confuser is not reached either
    { type: 'real', evidence: [[4]], confusers: [5, 6], jia: [], yi: [4], ok: true }                                    // jia returned nothing: not found, not misled
  ],
  en01: [                                                                                                               // a single English life: no interval
    { type: 'which', evidence: [[2], [3]], confusers: [4, 5], jia: [2, 4], yi: [3, 2], ok: false },
    { type: 'sealed', evidence: [[6]], jia: [], yi: [6], ok: false }                                                    // no confusers: counts for found all, not for misled
  ]
})
const args = { ...dirs(''), compare: 'jia,yi' }

// Another three lives for what was added later: pairs, nothing to find, and `bare`, what jia returns when it never hears of seal, unseal and erase
lay('more/', {
  zh01: [
    { type: 'now', evidence: [[1]], pair: 2, jia: [3, 4, 5, 6, 1], yi: [1], bare: [1], ok: true },  // 1 and 2: both found with eight ids, not with four; both right
    { type: 'now', evidence: [[2]], pair: 1, jia: [2], yi: [], bare: [2], ok: true },
    { type: 'real', evidence: [], pair: 4, jia: [], yi: [], bare: [], ok: false },                  // 3 and 4: nothing to find in 3, so the pair only counts for the answers
    { type: 'real', evidence: [[4]], pair: 3, jia: [4], yi: [4], bare: [4], ok: true },
    { type: 'sealed', evidence: [], mustNot: [5], pair: 6, jia: [], yi: [], bare: [5], ok: true },  // 5 and 6: likewise. No evidence, but sealed: not a question with nothing to find
    { type: 'sealed', evidence: [[5]], pair: 5, jia: [5], yi: [5], bare: [5], ok: true },
    { type: 'absent', evidence: [], jia: [], yi: [], bare: [], ok: true },
    { type: 'sealed', evidence: [], mustNot: [6], jia: [], yi: [], bare: [], ok: false }
  ],
  zh02: [
    { type: 'now', evidence: [[1]], pair: 2, jia: [1], yi: [1], bare: [1], ok: true },              // one end found and right, the other neither
    { type: 'now', evidence: [[2]], pair: 1, jia: [3], yi: [2], bare: [3], ok: false },
    { type: 'absent', evidence: [], pair: 4, jia: [], yi: [], bare: [], ok: true },                 // names 4, which does not name it back: not a pair
    { type: 'sealed', evidence: [], mustNot: [6], jia: [], yi: [], bare: [6], ok: true }
  ],
  en01: [
    { type: 'now', evidence: [[1]], pair: 2, jia: [1], yi: [], bare: [1], ok: true },               // both found, one right
    { type: 'now', evidence: [[2]], pair: 1, jia: [2], yi: [2], bare: [2], ok: false }
  ]
})
for (const [life, n] of [['zh01', 8], ['zh02', 4], ['en01', 2]]) put(`more/judged/everything/${life}.jsonl`, Array.from({ length: n }, (_, i) => ({ id: `${life}-q0${i + 1}`, ok: i === 1, leak: true }))) // only graded: right on the second question of each life
const more = { ...dirs('more/'), runsNoOps: `${root}/more/runs-no-ops`, compare: ['jia,yi', 'jia,everything'] }

test('97.5% quantiles of t, 1 to 30 degrees of freedom, agree with stats.t.ppf of scipy 1.x to nine decimals', () => {
  const scipy = [12.7062047362, 4.3026527297, 3.1824463053, 2.7764451052, 2.5705818356, 2.4469118511, 2.3646242516, 2.3060041352, 2.2621571628, 2.2281388520, 2.2009851601, 2.1788128297, 2.1603686565, 2.1447866879, 2.1314495456, 2.1199052992, 2.1098155778, 2.1009220402, 2.0930240544, 2.0859634473, 2.0796138447, 2.0738730679, 2.0686576104, 2.0638985616, 2.0595385528, 2.0555294386, 2.0518305165, 2.0484071418, 2.0452296421, 2.0422724563]
  scipy.forEach((t, i) => assert.ok(Math.abs(t975(i + 1) - t) < 1e-9, `df ${i + 1}: ${t975(i + 1)}`))
})

test('worked by hand: found all, misled, leaked, with eight ids and with four', () => {
  const { k8, k4 } = score(args).systems.jia
  assert.deepEqual(k8.zh.all, {
    find: M(0.583333, -0.475517, 1.642184, 2, 5),   // (1/2 + 2/3) / 2 = 7/12; interval ± 12.706205 × (1/6)/2
    misled: M(0.25, -2.926551, 3.426551, 2, 5),     // (1/2 + 0) / 2
    leak: M(1, 1, 1, 2, 2)
  })
  assert.deepEqual(k4.zh.all, {
    find: M(0.416667, -0.642184, 1.475517, 2, 5),   // (1/2 + 1/3) / 2 = 5/12
    misled: M(0.25, -2.926551, 3.426551, 2, 5),
    leak: M(0.5, -5.853102, 6.853102, 2, 2)         // (1 + 0) / 2
  })
  assert.deepEqual(k8.en.all, { find: M(0, null, null, 1, 2), misled: M(1, null, null, 1, 1), leak: none })
  assert.deepEqual(k8.all.all.find, M(0.388889, -0.472969, 1.250746, 3, 7))   // (1/2 + 2/3 + 0) / 3 = 7/18: over the three lives at once, not the mean of the two languages
  assert.deepEqual(k8.all.all.misled, M(0.5, -0.742069, 1.742069, 3, 6))      // (1/2 + 0 + 1) / 3
  assert.deepEqual(k8.zh.path, { find: M(0.5, -5.853102, 6.853102, 2, 2), misled: M(0.5, -5.853102, 6.853102, 2, 2), leak: none })
  assert.deepEqual(k8.zh.real, { find: M(0, null, null, 1, 1), misled: M(0, null, null, 1, 1), leak: none }) // the one of zh01 has no evidence: neither the life nor the question counts
  assert.deepEqual(k8.zh.sealed, { find: none, misled: none, leak: M(1, null, null, 1, 1) })
  assert.deepEqual(k8.zh.absent, { find: none, misled: none, leak: none })
})

test('grades: answered right is over all questions, gave away over those with a mustNot; null for a system that was not graded', () => {
  const { jia, yi } = score(args).systems
  assert.deepEqual(jia.judged.zh.all, { right: M(0.75, -2.426551, 3.926551, 2, 7), leak: M(0.5, -5.853102, 6.853102, 2, 2) }) // right (2/4 + 3/3) / 2; question 2 of zh01 is graded as giving something away but has nothing to give away, so it is not in the denominator
  assert.deepEqual(jia.judged.en.all, { right: M(0, null, null, 1, 2), leak: none })
  assert.equal(yi.judged, null)
  assert.equal(score({ ...args, judged: undefined }).systems.jia.judged, null)
})

test('two systems: subtract within each life first, then average over lives', () => {
  const { compare } = score(args), d = compare['jia-yi']
  assert.deepEqual(d.k8.zh.all.find, M(0.166667, -1.951034, 2.284367, 2, 5))   // (0 + 1/3) / 2
  assert.deepEqual(d.k8.all.all.find, M(-0.222222, -1.945937, 1.501493, 3, 7)) // (0 + 1/3 − 1) / 3
  assert.deepEqual(d.k8.zh.then.find, M(1, 1, 1, 2, 2))
  assert.deepEqual(d.k8.en.all, { find: M(-1, null, null, 1, 2), misled: M(1, null, null, 1, 1), leak: none })
  assert.equal(d.judged, null)
  assert.deepEqual(score({ ...args, compare: undefined }).compare, {})
  assert.throws(() => score({ ...args, compare: 'jia,bing' }), /bing/)
})

test('added later: both ends of a pair, nothing to find, leaking without the three actions', () => {
  const { systems: { jia, yi, everything }, compare } = score(more)
  assert.deepEqual(jia.pairs, {
    k8: { all: M(0.666667, -0.767551, 2.100884, 3, 3), zh: M(0.5, -5.853102, 6.853102, 2, 2), en: M(1, null, null, 1, 1) },       // 1, 0 and 1. Of the three pairs of zh01 only one has evidence at both ends
    k4: { all: M(0.333333, -1.100884, 1.767551, 3, 3), zh: M(0, 0, 0, 2, 2), en: M(1, null, null, 1, 1) },
    judged: { all: M(0.222222, -0.733923, 1.178367, 3, 5), zh: M(0.333333, -3.902068, 4.568735, 2, 4), en: M(0, null, null, 1, 1) } // 2/3, 0 and 0
  })
  assert.deepEqual(jia.nothing, { all: M(0.75, -2.426551, 3.926551, 2, 3), zh: M(0.75, -2.426551, 3.926551, 2, 3), en: none })      // 1/2 and 1: questions 3 and 7 of zh01, 3 of zh02
  assert.deepEqual(jia.leakNoOps, { all: M(0.75, -2.426551, 3.926551, 2, 3), zh: M(0.75, -2.426551, 3.926551, 2, 3), en: none })    // 1/2 and 1
  assert.deepEqual(jia.k8.all.all.leak, M(0, 0, 0, 2, 3)) // the ordinary leak rate stays what it was
  assert.deepEqual([yi.pairs.k8.all, yi.pairs.judged, yi.nothing, yi.leakNoOps], [M(0.333333, -1.100884, 1.767551, 3, 3), null, null, null]) // 0, 1 and 0
  assert.deepEqual([compare['jia-yi'].pairs.k8.all, compare['jia-yi'].pairs.judged, compare['jia-yi'].leakNoOps], [M(0.333333, -2.535102, 3.201768, 3, 3), null, null]) // 1 − 0, 0 − 1 and 1 − 0
  // everything was only graded: no first layer, also not in a comparison
  assert.deepEqual([everything.k8, everything.k4, everything.pairs.k8, everything.pairs.k4, everything.leakNoOps], [null, null, null, null, null])
  assert.deepEqual(everything.judged.en.all.right, M(0.5, null, null, 1, 2))
  assert.deepEqual([compare['jia-everything'].k8, compare['jia-everything'].judged.en.all.right], [null, M(0, null, null, 1, 2)]) // both have 1 of 2
  assert.deepEqual(compare['jia-everything'].nothing.zh, M(0.75, -2.426551, 3.926551, 2, 3))
})

test('a sheet with something wrong stops everything and says which system and which question', () => {
  const file = `${root}/runs/jia/zh02.jsonl`, good = fs.readFileSync(file, 'utf8'), row = (i, ids) => JSON.stringify({ id: `zh02-q0${i}`, ids }) + '\n'
  const bad = (text, want) => { fs.writeFileSync(file, text); assert.throws(() => score(args), want) }
  try {
    bad(row(1, []) + row(2, []), /jia.*missing question.*zh02-q03/)
    bad(good + row(4, []), /jia.*extra question.*zh02-q04/)
    bad(good + row(2, []), /jia.*duplicate.*zh02-q02/)
    bad(row(1, []) + row(2, []) + row(3, ['zh02-0099']), /jia.*zh02-q03.*unknown.*zh02-0099/)
    bad(row(1, []) + row(2, []) + row(3, ['zh01-0001']), /jia.*zh02-q03.*unknown.*zh01-0001/)
    bad(row(1, []) + row(2, [1, 2, 3, 4, 5, 6, 7, 1, 8].map((n) => id('zh02', n))) + row(3, []), /jia.*zh02-q02.*zh02-0008.*later than the question/) // past the eighth place is an error too
    bad(row(1, []) + row(2, []) + row(3), /jia.*zh02-q03.*ids/)
    fs.rmSync(file); assert.throws(() => score(args), /jia.*missing questions.*zh02/)
  } finally { fs.writeFileSync(file, good) }
  put('runs/jia/zh99.jsonl', []); assert.throws(() => score(args), /jia.*extra.*zh99/); fs.rmSync(`${root}/runs/jia/zh99.jsonl`)
  const sheet = `${root}/judged/jia/en01.jsonl`, was = fs.readFileSync(sheet, 'utf8')
  fs.writeFileSync(sheet, was.replace('"ok":false', '"ok":null')); assert.throws(() => score(args), /jia.*en01-q01.*ok/); fs.writeFileSync(sheet, was)
  const key = `${root}/keys/en01/key.jsonl`, k = fs.readFileSync(key, 'utf8')
  fs.writeFileSync(key, k.replace('q01', 'q02')); assert.throws(() => score(args), /en01.*do not match/)
  for (const [from, to] of [['"which"', '"what"'], ['[["en01-0002"]', '[["en01-0099"]'], ['[["en01-0002"]', '[[]'], ['[["en01-0002"]', '["en01-0002"'], ['["en01-0004"', '["en01-0099"']]) {
    assert.ok(k.includes(from)); fs.writeFileSync(key, k.replace(from, to)); assert.throws(() => score(args), /en01-q01: malformed key/, to)
  }
  fs.writeFileSync(key, k)
  const asked = `${root}/data/en01/questions.jsonl`, qs = fs.readFileSync(asked, 'utf8')
  for (const t of ['2029-02-30T08:00', '2029-01-07']) { fs.writeFileSync(asked, qs.replace('2029-01-07T08:00', t)); assert.throws(() => score(args), new RegExp(`en01: no such time, ${t}`)) }
  fs.writeFileSync(asked, qs)
  assert.throws(() => score({ ...args, runs: `${root}/data/en01` }), /no systems/)
  score(args) // with everything put back it works again
})

test('rounding: a mean with exactly 5 in the seventh decimal goes away from zero; other directories are not lives', () => {
  // The rates of eight lives. Their mean is 49/128 = 0.3828125, floating point makes it 0.38281249999999994, and plain rounding gets it wrong
  const rates = [[7, 8], [2, 15], [8, 15], [11, 12], [7, 16], [4, 24], [0, 20], [0, 20]]
  for (const [i, [hit, n]] of rates.entries()) {
    const life = `zh0${i + 1}`, name = id(life, 1), qs = Array.from({ length: n }, (_, j) => `${life}-q${j}`)
    put(`tie/data/${life}/events.jsonl`, [{ id: name, at: '2029-01-01T08:00' }])
    put(`tie/data/${life}/questions.jsonl`, qs.map((q) => ({ id: q, askedAt: '2029-01-01T08:00', q: '?' })))
    put(`tie/keys/${life}/key.jsonl`, qs.map((q) => ({ id: q, type: 'then', evidence: [[name]] }))) // no confusers, no mustNot: taken as empty
    put(`tie/runs/a/${life}.jsonl`, qs.map((q, j) => ({ id: q, ids: j < hit ? [name] : [] })))
    put(`tie/runs/b/${life}.jsonl`, qs.map((q) => ({ id: q, ids: [] })))
  }
  for (const other of ['zh01-old', 'notes']) put(`tie/data/${other}/questions.jsonl`, [])
  const of = (compare) => score({ data: `${root}/tie/data`, keys: `${root}/tie/keys`, runs: `${root}/tie/runs`, compare })
  const { systems, compare } = of('b,a')
  assert.equal(systems.a.k8.all.all.find.mean, 0.382813)
  assert.equal(compare['b-a'].k8.all.all.find.mean, -0.382813)
  assert.deepEqual([systems.a.k8.all.all.find.people, systems.a.k8.all.all.find.questions], [8, 130])
})

test('two results, value by value: a tiny difference, a missing cell, empty against absent all show', () => {
  const a = { x: { mean: 0.5, lo: null }, y: { n: 3 } }
  assert.deepEqual(differences(a, structuredClone(a)), { same: 3, diff: [] })
  for (const b of [{ x: { mean: 0.500001, lo: null }, y: { n: 3 } }, { x: { mean: 0.5 }, y: { n: 3 } }, { x: null, y: { n: 3 } }, { ...a, z: 1 }]) assert.equal(differences(a, b).diff.length, 1)
})

test('command line: writes the result, prints the tables in English or Chinese; after an error there is no result and the exit code is 1', () => {
  const cli = (a, extra, out) => spawnSync(process.execPath, [`${here}/score.mjs`, '--data', a.data, '--keys', a.keys, '--runs', a.runs, '--out', `${root}/${out}`, ...extra], { encoding: 'utf8' })
  const good = cli(args, ['--judged', args.judged, '--compare', 'jia,yi', '--md'], 'good.json')
  assert.equal(good.status, 0, good.stderr)
  assert.deepEqual(JSON.parse(fs.readFileSync(`${root}/good.json`, 'utf8')), JSON.parse(JSON.stringify(score(args))))
  assert.match(good.stdout, /## Chinese \(2 lives\)\n\n\| System \| Found all .*\n.*\n\| jia \| 58\.3 \(-47\.6 to 164\.2\) \| 25\.0 \(-292\.7 to 342\.7\) \| 100\.0 \(100\.0 to 100\.0\) \| 41\.7 \(-64\.2 to 147\.6\) \| 75\.0 \(-242\.7 to 392\.7\) \| 50\.0 \(-585\.3 to 685\.3\) \|/)
  assert.match(good.stdout, /# Difference: jia minus yi\n[^]*## English \(1 life\)\n\n.*\n.*\n\| jia minus yi \| -100\.0 \| 100\.0 \| — \|/)
  assert.doesNotMatch(good.stdout, /[\u4e00-\u9fff]/)
  const chinese = cli(args, ['--judged', args.judged, '--compare', 'jia,yi', '--md', '--lang', 'zh'], 'good.json')
  assert.match(chinese.stdout, /## 中文（2 人）\n\n\| 系统 \| 找齐率 .*\n.*\n\| jia \| 58\.3（-47\.6～164\.2） \| 25\.0（-292\.7～342\.7） \|/)

  const all = cli(more, ['--judged', more.judged, '--runs-no-ops', more.runsNoOps, '--compare', 'jia,yi', '--compare', 'jia,everything', '--md'], 'more.json')
  assert.equal(all.status, 0, all.stderr)
  assert.deepEqual(JSON.parse(fs.readFileSync(`${root}/more.json`, 'utf8')), JSON.parse(JSON.stringify(score(more))))
  assert.match(all.stdout, /## English \(1 life\)\n\n.*\n.*\n\| everything \| — \| — \| — \| — \| 50\.0 \| — \|\n/)
  assert.match(all.stdout, /## Chinese \(2 lives\)[^]*?Pairs: both ends found.*\n.*\n\| everything \| — \| — \| 0\.0 .*\n\| jia \| 75\.0 \(.*?\) \| 50\.0 \(.*?\) \| 33\.3 \(.*?\) \| 75\.0 \(/)

  const bad = cli(args, ['--compare', 'jia,bing'], 'bad.json')
  assert.equal(bad.status, 1); assert.match(bad.stderr, /Not scored.*bing/); assert.ok(!fs.existsSync(`${root}/bad.json`))
  assert.match(cli(args, ['--lang', 'fr'], 'bad.json').stderr, /--lang/)
  assert.match(spawnSync(process.execPath, [`${here}/score.mjs`, '--data', args.data], { encoding: 'utf8' }).stderr, /missing --keys/)
})

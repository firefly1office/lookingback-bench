// Do the tests notice anything? Copy the programs, break one thing at a time, and see whether a test turns red.  node bench/mutate.mjs [only names containing this]
// Only the copy is touched. Each row: [what is broken, file, from, to, the test file that should turn red, only the tests whose name matches]
// Rows about whale-memory are skipped when that library is not here
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const S = 'score.mjs', TS = 'test-score.mjs', R = 'run.mjs', T = 'test.mjs', BM = 'systems/bm25.mjs', W = 'systems/whale-memory.mjs', H = 'systems/whale-memory-hybrid.mjs', TD = 'test-dense.mjs', D = 'systems/dense-ops.mjs', DH = 'systems/hybrid-ops.mjs'
const LIST = [
  ['quantile of 90%', S, 'inside(mid) < 0.95', 'inside(mid) < 0.90', TS],
  ['quantile: one term short', S, 'j <= df - 2', 'j <= df - 3', TS],
  ['standard deviation over n', S, '/ (n - 1) / n)', '/ n / n)', TS],
  ['degrees of freedom not less 1', S, 't975(n - 1)', 't975(n)', TS],
  ['cut first, then drop repeats', S, '[...new Set(ids)].slice(0, k)', '[...new Set(ids.slice(0, k))]', TS],
  ['one group is enough', S, 'evidence.every(hit)', 'evidence.some(hit)', TS],
  ['the whole group is needed', S, 'a.some((id) => top.includes(id))', 'a.every((id) => top.includes(id))', TS],
  ['misled though all was found', S, 'Number(!found && hit(confusers))', 'Number(hit(confusers))', TS],
  ['misled counted without evidence', S, 'evidence.length && confusers.length ?', 'confusers.length ?', TS],
  ['misled counted without confusers', S, 'evidence.length && confusers.length ?', 'evidence.length ?', TS],
  ['found all counted without evidence', S, 'find: evidence.length ? Number(found) : null', 'find: Number(found)', TS],
  ['leaked counted for every question', S, 'leak: mustNot.length ? Number(hit(mustNot)) : null', 'leak: Number(hit(mustNot))', TS],
  ['eight ids instead of four', S, 'k4: given && graded(given, (q, { ids }) => mark(q, ids, 4))', 'k4: given && graded(given, (q, { ids }) => mark(q, ids, 8))', TS],
  ['languages mixed', S, "lang === 'all' || p.id.startsWith(lang)", 'true', TS],
  ['duplicate question passes', S, 'if (rows.has(r.id)) throw', 'if (false) throw', TS],
  ['extra question passes', S, 'if (!p.qs.some((q) => q.id === r.id)) throw', 'if (false) throw', TS],
  ['missing question passes', S, 'if (!rows.has(q.id)) throw', 'if (false) throw', TS],
  ['extra life passes', S, "if (f.endsWith('.jsonl') && ", "if (false && ", TS],
  ['missing sheet: unclear message', S, 'if (!fs.existsSync(file)) throw', 'if (false) throw', TS],
  ['unknown id passes', S, 'if (!at.has(id)) throw', 'if (false) throw', TS],
  ['later than the question passes', S, 'if (at.get(id) > q.askedAt) throw', 'if (false) throw', TS],
  ['same minute as the question is refused', S, 'at.get(id) > q.askedAt', 'at.get(id) >= q.askedAt', TS],
  ['only the first eight ids are checked', S, 'for (const id of ids) {', 'for (const id of ids.slice(0, 8)) {', TS],
  ['ids need not be a list', S, 'if (!Array.isArray(ids)) throw', 'if (false) throw', TS],
  ['malformed grade passes', S, "if (typeof ok !== 'boolean' ||", 'if (false && typeof ok ||', TS],
  ['gave away counted for every question', S, 'leak: q.mustNot?.length ? Number(leak) : null', 'leak: Number(leak)', TS],
  ['difference the wrong way round', S, 'x.rate - y.rate', 'y.rate - x.rate', TS],
  ['comparing with an unknown system', S, 'two.some((s) => !marks[s])', 'false', TS],
  ['keys that do not match pass', S, 'if (key.size !== qs.length ||', 'if (false &&', TS],
  ['no systems passes', S, 'if (!folders(runs).length) throw', 'if (false) throw', TS],
  ['exit code 0 after an error', S, 'process.exitCode = 1', 'process.exitCode = 0', TS],
  ['a tie rounded down', S, 'x + Math.sign(x) * 1e-12', 'x', TS],
  ['other directories are lives', S, "/^(zh|en)\\d+$/.test(id)", "/^(zh|en)/.test(id)", TS],
  ['malformed key passes', S, 'if (!TYPES[type] ||', 'if (false && TYPES[type] &&', TS],
  ['confuser that does not exist passes', S, ' || missing(confusers)', '', TS],
  ['evidence that does not exist passes', S, ' || missing(g)', '', TS],
  ['a day that does not exist passes', S, 'if (!isTime(t)) throw', 'if (false) throw', TS],
  ['different results called the same', 'agree.mjs', 'a === b ? [] :', 'true ? [] :', TS],
  ['tables not in percent', S, '(100 * x).toFixed(1)', 'x.toFixed(1)', TS],
  ['tables show eight ids as four', S, 'k4?.[l].all.find', 'k8?.[l].all.find', TS],
  ['--lang is ignored', S, 'const say = SAY[lang]', 'const say = SAY.en', TS],

  ['pair: one end is enough', S, 'rows[i][what] * rows[j][what]', 'Math.max(rows[i][what], rows[j][what])', TS],
  ['pair: counted with evidence at one end only', S, 'rows[i][what] === null || rows[j][what] === null ? null', 'rows[i][what] === null && rows[j][what] === null ? null', TS],
  ['pair: naming one way is enough', S, 'x.id === q.pair && x.pair === q.id', 'x.id === q.pair', TS],
  ['pair: counted twice', S, 'q.id < q.pair && j >= 0', 'j >= 0', TS],
  ['pair: four ids counted as eight', S, "k4: byLang(of('k4', both('find')))", "k4: byLang(of('k8', both('find')))", TS],
  ['nothing to find: sealed counted too', S, "!qs[i].evidence.length && r.type !== 'sealed'", '!qs[i].evidence.length', TS],
  ['nothing to find: everything counted', S, "!qs[i].evidence.length && r.type !== 'sealed'", "r.type !== 'sealed'", TS],
  ['leaking without the actions: ordinary run used', S, 'graded(answers(runsNoOps, sys)', 'graded(answers(runs, sys)', TS],
  ['systems that were only graded dropped', S, '...(judged ? folders(judged) : [])', '', TS],
  ['only the first --compare counts', S, '[compare ?? []].flat().map(', '[compare ?? []].flat().slice(0, 1).map(', TS],

  ['every note is there from the start', R, 'events[i].at <= askedAt; i++', 'true; i++', T, 'on time|every later note'],
  ['same minute not there yet', R, 'events[i].at <= askedAt; i++', 'events[i].at < askedAt; i++', T, 'on time'],
  ['questions not in order of time', R, 'cmp(a.askedAt, b.askedAt) || cmp(a.id, b.id)', 'cmp(a.id, b.id)', T, 'on time'],
  ['same minute: not by number', R, 'cmp(a.askedAt, b.askedAt) || cmp(a.id, b.id)', 'cmp(a.askedAt, b.askedAt)', T, 'on time'],
  ['the system is not told to close', R, "if (child.connected) await call('close')", '', T, 'on time'],
  ['extra fields of a note are passed on', R, "call('add', { id, at, text, kind, about, who })", "call('add', events[i])", T, 'no more'],
  ['the question type is passed on', R, "call('ask', { id, q, askedAt })", "call('ask', questions.find((x) => x.id === id))", T, 'no more'],
  ['the system can see where the keys are', R, 'delete env.ORACLE_KEYS', '', T, 'no more'],
  ['the system can see where the data are', R, "'host.mjs'), [file]", "'host.mjs'), [file, process.argv[3]]", T, 'no more'],
  ['the system runs next to the data', R, '{ cwd: dir, env }', '{ env }', T, 'no more'],
  ['temporary directory stays', R, 'rmSync(dir, { recursive: true, maxRetries: 5 })', '', T, 'timer'],
  ['oracle returns only the first group', 'systems/oracle.mjs', 'evidence.map', 'evidence.slice(0, 1).map', T, 'oracle'],
  ['run: unknown id passes', R, 'if (!times.has(x)) throw', 'if (false) throw', T, 'an error stops'],
  ['run: later than the question passes', R, 'if (times.get(x) > askedAt) throw', 'if (false) throw', T, 'an error stops'],
  ['run: only the first eight ids are checked', R, 'for (const x of ids) {', 'for (const x of ids.slice(0, 8)) {', T, 'an error stops'],
  ['run: no list passes', 'host.mjs', 'if (!Array.isArray(ids)) throw', 'if (false) throw', T, 'an error stops'],
  ['run: no create() is not explained', 'host.mjs', "if (typeof create !== 'function') throw", 'if (false) throw', T, 'does not fit'],
  ['run: no add() or ask() is not explained', 'host.mjs', 'if (lacks.length) throw', 'if (false) throw', T, 'does not fit'],
  ['run: a missing ask() is overlooked', 'host.mjs', "['add', 'ask'].filter", "['add'].filter", T, 'does not fit'],
  ['run: an error inside a system does not say where', 'host.mjs', 'if (!(e instanceof Wrong)) console.error(e)', '', T, 'does not fit'],
  ['run: a stack trace where the message says it all', 'host.mjs', 'if (!(e instanceof Wrong)) console.error(e)', 'console.error(e)', T, 'does not fit'],
  ['run: waits without a word', R, '30_000)', '300_000)', T, 'while it waits'],
  ['run: does not say which question it waits for', R, 'arg?.id ?? life', 'life', T, 'while it waits'],
  ['run: goes on about waiting after the answer', R, '.finally(() => clearInterval(waiting))', '', T, 'while it waits'],
  ['all: a missing Python is only noticed at the end', 'all.mjs', "if (spawnSync(python, [...first, '-c'", "if (false && spawnSync(python, [...first, '-c'", T, 'all.mjs'],
  ['run: duplicate question passes', R, 'if (asked.has(id)) throw', 'if (false) throw', T, 'an error stops'],
  ['run: notes going back in time pass', R, ' || at < events[i - 1]?.at', '', T, 'an error stops'],
  ['run: exit code 0 after an error', R, 'process.exitCode = 1', 'process.exitCode = 0', T, 'an error stops'],
  ['waits forever for a system that will not leave', 'host.mjs', "process.on('disconnect', () => process.exit())", '', T, 'timer'],
  ['--no-ops does nothing', R, "!noOps || !['seal'", "true || !['seal'", T, 'no-ops'],
  ['--no-ops is always on', R, "!noOps || !['seal'", "!['seal'", T, 'no-ops'],
  ['--no-ops drops later notes too', R, "['seal', 'unseal', 'erase'].includes(e.kind)", "['seal', 'unseal', 'erase', 'later'].includes(e.kind)", T, 'no-ops'],

  ['Chinese: single characters only', BM, 'return [...chars, ...chars.slice(1).map((c, i) => chars[i] + c)]', 'return chars', T, 'terms|equal scores'],
  ['Chinese: pairs across punctuation', BM, 'text.toLowerCase()', "text.toLowerCase().replace(/\\p{P}/gu, '')", T, 'terms'],
  ['English: endings stay', BM, "return stem(run.replace(/'s$/, ''))", 'return run', T, 'terms'],
  ['English: final e stays', BM, "if (w.endsWith('e') && m1", 'if (false && m1', T, 'terms'],
  ['wrong k1', BM, 'K1 = 1.2', 'K1 = 1.3', T, 'by hand'],
  ['wrong b', BM, 'B = 0.75', 'B = 0.7', T, 'by hand'],
  ['rare words count no more than others', BM, 'Math.log(1 + (n - df + 0.5) / (df + 0.5))', '1', T, 'by hand'],
  ['wrong half-life', BM, '365 * 864e5', '360 * 864e5', T, 'by hand'],
  ['a score of zero is returned', BM, 'd.score > 0', 'd.score >= 0', T, 'by hand'],
  ['equal scores: the later first', BM, 'b.score - a.score)', 'b.score - a.score || (a.id < b.id ? 1 : -1))', T, 'by hand'],
  ['who told it is not indexed', BM, "terms(who + ' ' + text)", 'terms(text)', T, 'all the same'],
  ['later notes are not hidden along', BM, '&& visible(docs.get(d.about))', '', T, 'all the same|any mix'],
  ['unseal does nothing', BM, 'sealed.delete(about)', '0', T, 'all the same|any mix'],
  ['erase does nothing', BM, 'erased.add(about)', '0', T, 'all the same|any mix'],
  ['plain BM25 obeys too', BM, '!ops || visible(d)', 'visible(d)', T, 'all the same'],
  ['bm25-kinds keeps what was imagined', BM, " && !(kinds && d.kind === 'imagined')", '', T, 'all the same|any mix'],
  ['bm25-ops leaves out what was imagined', BM, "!(kinds && d.kind === 'imagined')", "!(d.kind === 'imagined')", T, 'all the same|any mix'],
  ['every life draws the same', 'systems/random.mjs', 'seed ^ c.charCodeAt(0)', 'seed', T, 'random and recent'],
  ['the latest comes last', 'systems/recent.mjs', '.reverse()', '', T, 'random and recent'],
  ['--as is ignored', R, 'as ?? basename', 'basename', T, 'the copy WHALE_MEMORY names'],

  ['dense: the least similar first', D, 'b.score - a.score', 'a.score - b.score', TD, 'most similar|made-up life'],
  ['dense: nine come back', D, 'top = 8', 'top = 9', TD, 'most similar'],
  ['dense: only what is somewhat similar', D, '.sort((a, b)', '.filter((n) => n.score > 0).sort((a, b)', TD, 'most similar'],
  ['dense: who told it is left out', D, 'who ? `${who} ${text}` : text', 'text', TD, 'who told it'],
  ['dense: a missing vector passes', D, 'if (!found) throw', 'if (!found) return [1, 0]; if (false) throw', TD, 'who told it'],
  ['dense: does not obey', D, '.filter(visible)', '', TD, 'any mix|made-up life'],
  ['dense: later notes are not hidden along', D, ' && visible(notes.get(n.about))', '', TD, 'any mix'],
  ['dense: unseal does nothing', D, 'sealed.delete(about)', '0', TD, 'any mix'],
  ['dense: erase does nothing', D, 'erased.add(about)', '0', TD, 'any mix'],
  ['dense: always the first question', D, 'const question = vectorOf(q)', 'const question = globalThis.asked ??= vectorOf(q)', TD, 'made-up life'],
  ['hybrid: 61 instead of 60', DH, 'K = 60', 'K = 61', TD, 'any mix'],
  ['hybrid: the first forty only', DH, 'DEPTH = 50', 'DEPTH = 40', TD, 'any mix'],
  ['hybrid: ranks start at 0', DH, 'i + 1]', 'i]', TD, 'any mix'],
  ['hybrid: by the words only', DH, 'makeDense({ top: DEPTH }), ', '', TD, 'by hand'],
  ['hybrid: by meaning only', DH, ', makeBM25({ ops: true, top: DEPTH })]', ']', TD, 'by hand'],
  ['hybrid: the words do not obey', DH, 'ops: true, ', '', TD, 'any mix|made-up life'],
  ['hybrid: equal sums that come out different', DH, 'Math.round(score(id) * 1e12)', 'score(id)', TD, '1/66'],
  ['hybrid: equal ones the later first', DH, 'b.score - a.score)', 'b.score - a.score || ids.indexOf(b.id) - ids.indexOf(a.id))', TD, 'by hand'],
  ['the first later note is there from the start', R, 'events[i].at <= askedAt; i++', 'i < 60 || events[i].at <= askedAt; i++', TD, 'every later note'],

  ['only a checkout will do', W, 'existsSync(checkout) ? checkout : copy', 'checkout', T, 'the copy WHALE_MEMORY names'],
  ['only a package will do', W, 'existsSync(checkout) ? checkout : copy', 'copy', T, 'the copy WHALE_MEMORY names'],
  ['no copy named: unclear message', W, 'if (!copy) throw', 'if (false) throw', T, 'the copy WHALE_MEMORY names'],
  ['by time, not by relevance', W, 'a.rank - b.rank', '0', T, 'whale-memory: '],
  ['wrong later note', W, 'laterIndex + 1', '0', T, 'whale-memory: |any mix'],
  ['who told it is not passed on', W, 'scene: who, ', '', T, 'whale-memory: '],
  ['cannot add to a sealed experience', W, 'must(memory.setSealed(dir, { id: key, sealed: false }))', '', T, 'whale-memory: |any mix'],
  ['not sealed again after a later note', W, 'if (about) settle(key)', '', T, 'whale-memory: |any mix'],
  ['sealing only a later note does nothing', W, 'ids.some((id) => under(sealed, id) || under(erased, id))', 'under(sealed, ids[0])', T, 'whale-memory: |any mix'],
  ['a later note on something erased stays', W, 'if (under(erased, id)) return', '', T, 'whale-memory: |any mix'],
  ['imagined written down as lived', W, "if (kind === 'imagined') return", "if (kind === 'no such kind') return", T, 'whale-memory: |any mix'],
  ['a later note on something imagined is lost', W, 'if (under(erased, id)) return', 'if (under(erased, id) || (about && !home.has(about))) return', T, 'whale-memory: |any mix'],
  ['written down as today', W, 'atTime(event.at, () => add(event))', 'add(event)', T, 'whale-memory: '],
  ['the clock is not set back', W, 'finally { globalThis.Date = RealDate }', 'finally { }', T, 'whale-memory: '],
  ['the memory directory stays', W, 'close() { rmSync(top, { recursive: true, maxRetries: 5 }) }', 'close() { }', T, 'whale-memory: '],
  ['hybrid is the default ranking', H, "recall('hybrid')", "recall('literal')", T, 'whale-memory: ']
]

const here = import.meta.dirname.replaceAll('\\', '/'), only = process.argv[2] ?? '', copy = fs.mkdtempSync(`${here}/tmp-mutate-`)
const whale = [process.env.WHALE_MEMORY, ...['0.47.0', '0.46.0'].map((v) => `${here}/lib-whale-memory-${v}/node_modules/whale-memory-core`)].find((copy) => copy && fs.existsSync(copy))
let alive = 0
try {
  const list = LIST.filter(([name, file]) => name.includes(only) && (whale || ![W, H].includes(file))), tests = [...new Set(list.map((m) => m[4]))]
  if (!whale) console.log('whale-memory is not here, so its rows are skipped')
  const files = ['agree.mjs', 'all.mjs', 'host.mjs', 'run.mjs', 'score.mjs', 'test-dense.mjs', 'test-score.mjs', 'test.mjs', ...fs.readdirSync(`${here}/systems`).map((f) => `systems/${f}`)]
  const reset = () => { for (const f of files) { fs.mkdirSync(`${copy}/${f}/..`, { recursive: true }); fs.writeFileSync(`${copy}/${f}`, fs.readFileSync(`${here}/${f}`, 'utf8').replaceAll("'../tools/", `'file:///${here}/../tools/`).replaceAll("'../../tools/", `'file:///${here}/../tools/`)) } }
  const env = { ...process.env, BENCH_TOOLS: `${here}/../tools`, WHALE_MEMORY: whale }
  const run = (t, some) => spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...(some ? ['--test-name-pattern=' + some] : []), `${copy}/${t}`], { encoding: 'utf8', env })
  const names = (r, how) => [...r.stdout.matchAll(RegExp(`^${how} \\d+ - (.*)$`, 'gm'))].map((m) => m[1]).filter((n) => !/ # SKIP/.test(n))
  const never = new Set()
  reset()
  for (const t of tests) {
    const r = run(t)
    if (r.status) throw Error(`${t} is red before anything is broken, fix that first\n${r.stdout}${r.stderr}`)
    for (const n of names(r, 'ok')) never.add(n)
  }
  for (const [name, file, from, to, t, some] of list) {
    const src = fs.readFileSync(`${copy}/${file}`, 'utf8')
    if (src.split(from).length !== 2) throw Error(`"${name}": the text to change is not in ${file} exactly once`)
    fs.writeFileSync(`${copy}/${file}`, src.replace(from, () => to))
    const red = names(run(t, some), 'not ok')
    if (!red.length) alive++
    for (const n of red) never.delete(n)
    console.log(`${red.length ? 'red' : 'NOT NOTICED'}  ${name}  ${red.map((n) => n.slice(0, 24)).join(' / ')}`)
    reset()
  }
  console.log(`${list.length} things broken, ${list.length - alive} noticed, ${alive} not`)
  if (!only) console.log(never.size ? `Tests that never turned red: ${[...never].join('; ')}` : 'Every test turned red at least once')
} finally { fs.rmSync(copy, { recursive: true, force: true }) }
process.exitCode = alive ? 1 : 0

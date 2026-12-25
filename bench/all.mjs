// The whole first layer in one go: run every system, with and without --no-ops; score with both programs and compare them value by value; write the tables
//   node bench/all.mjs --data dev --keys keys --out <dir> [--judged <dir>] [--lang zh]
// The other scorer is in Python (3.10 or later, standard library only): PYTHON is the command to start it, by default python.
// The whale-memory rows need that library, and the dense-ops and hybrid-ops rows need the vectors, see docs/systems.md; without them they are left out. --lang is only for the table that is printed
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { markdown } from './score.mjs'

const here = import.meta.dirname, next = !!process.env.WHALE_MEMORY_NEXT, dense = !!process.env.DENSE_VECTORS
const whale = existsSync(join(process.env.WHALE_MEMORY ?? join(here, 'lib-whale-memory'), 'packages/core/index.js'))
const SYSTEMS = [
  'oracle', 'random', 'recent', 'bm25', 'bm25-ops', 'bm25-kinds', 'bm25-recency', ...(dense ? ['dense-ops', 'hybrid-ops'] : []),
  ...(whale ? ['whale-memory', 'whale-memory-recall', 'whale-memory-hybrid'] : []), ...(next ? ['whale-memory-next'] : [])
]
const COMPARE = [
  ...(whale ? ['whale-memory,bm25-ops'] : []), // the main comparison, picked before anything was run
  ...(whale ? ['whale-memory,bm25-kinds'] : []), // added later: both of these use the labels
  ...(whale && next ? ['whale-memory-next,whale-memory'] : []),
  ...(dense ? ['dense-ops', 'hybrid-ops'].flatMap((a) => ['bm25-ops', ...(whale ? ['whale-memory'] : [])].map((b) => `${a},${b}`)) : []) // added later, with these two systems
]

const s = { type: 'string' }, { data, keys, out, judged, lang } = parseArgs({ options: { data: s, keys: s, out: s, judged: s, lang: { type: 'string', default: 'en' } } }).values
if (!data || !keys || !out || !['en', 'zh'].includes(lang)) { console.error('need --data, --keys and --out; --lang is en or zh'); process.exit(1) }
function must(command, more, env) {
  const r = spawnSync(command, more, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, ...env } })
  if (r.status !== 0) { console.error(`Stopped at: ${command} ${more[0]}${r.error ? `. ${r.error.message}` : ''}`); process.exit(1) }
  return r.stdout
}

// The second scorer comes last. Better to find out now than in five minutes that it does not start
const name = process.env.PYTHON ?? 'python', [python, ...first] = existsSync(name) ? [name] : name.split(' ')
if (spawnSync(python, [...first, '-c', 'import sys; sys.exit(sys.version_info < (3, 10))']).status !== 0) { console.error(`The second scorer needs Python 3.10 or later, and "${name}" does not start one. Set PYTHON to the command that does, see docs/systems.md`); process.exit(1) }

mkdirSync(out, { recursive: true })
if (!whale) console.log('whale-memory is not here, so its rows are left out')
if (!dense) console.log('DENSE_VECTORS is not set, so dense-ops and hybrid-ops are left out')
for (const system of SYSTEMS) {
  console.log('running', system)
  for (const [name, more] of [['runs', []], ['runs-no-ops', ['--no-ops']]]) must(process.execPath, [join(here, 'run.mjs'), '--data', data, '--system', system, '--out', join(out, name), ...more], { ORACLE_KEYS: resolve(keys) })
}
const args = ['--data', data, '--keys', keys, '--runs', join(out, 'runs'), '--runs-no-ops', join(out, 'runs-no-ops'), ...(judged ? ['--judged', judged] : []), ...COMPARE.flatMap((two) => ['--compare', two]), '--out']
must(process.execPath, [join(here, 'score.mjs'), ...args, join(out, 'scores.json')])
must(python, [...first, join(here, '../bench-py/score.py'), ...args, join(out, 'scores-py.json')])
const agreed = must(process.execPath, [join(here, 'agree.mjs'), join(out, 'scores.json'), join(out, 'scores-py.json')])
const result = JSON.parse(readFileSync(join(out, 'scores.json'), 'utf8')), table = { en: markdown(result), zh: markdown(result, 'zh') }
writeFileSync(join(out, 'table.md'), table.en)
writeFileSync(join(out, 'table.zh-CN.md'), table.zh)
console.log(`${table[lang]}\nThe two scorers: ${agreed}`)

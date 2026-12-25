// The whole first layer in one go: run every system, with and without --no-ops; score with both programs and compare them value by value; write the tables
//   node bench/all.mjs --data dev --keys keys --out <dir> [--judged <dir>] [--lang zh]
// The other scorer is in Python (3.10 or later, standard library only): PYTHON is the command to start it, by default python.
// The whale-memory rows need that library, and the dense-ops and hybrid-ops rows need the vectors, see docs/systems.md; without them they are left out. --lang is only for the table that is printed
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { markdown } from './score.mjs'

const here = import.meta.dirname, dense = !!process.env.DENSE_VECTORS, own = process.env.WHALE_MEMORY
const lib = (version) => join(here, `lib-whale-memory-${version}/node_modules/whale-memory-core`), VERSIONS = ['0.46.0', '0.47.0'], installed = VERSIONS.filter((v) => existsSync(lib(v)))
// Each row: what it is called, the file in systems/, and for whale-memory the copy of the library
const SYSTEMS = [
  ...['oracle', 'random', 'recent', 'bm25', 'bm25-ops', 'bm25-kinds', 'bm25-recency', ...(dense ? ['dense-ops', 'hybrid-ops'] : [])].map((name) => [name, name]),
  ...installed.flatMap((v) => ['', ...(v === '0.46.0' ? ['-recall', '-hybrid'] : [])].map((kind) => [`whale-memory-${v}${kind}`, 'whale-memory' + kind, lib(v)])),
  ...(own ? [['whale-memory', 'whale-memory', own]] : [])
]
const COMPARE = [
  'whale-memory-0.46.0,bm25-ops', // the main comparison, picked before anything was run
  'whale-memory-0.46.0,bm25-kinds', // added later: both of these use the labels
  'whale-memory-0.47.0,whale-memory-0.46.0', 'whale-memory,whale-memory-0.47.0',
  ...['dense-ops', 'hybrid-ops'].flatMap((a) => ['bm25-ops', 'whale-memory-0.46.0'].map((b) => `${a},${b}`)) // added later, with these two systems
].filter((two) => two.split(',').every((name) => SYSTEMS.some((s) => s[0] === name)))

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
for (const v of VERSIONS) if (!installed.includes(v)) console.log(`whale-memory ${v} is not here, so it is left out`)
if (!dense) console.log('DENSE_VECTORS is not set, so dense-ops and hybrid-ops are left out')
for (const [name, file, copy] of SYSTEMS) {
  console.log('running', name)
  for (const [dir, more] of [['runs', []], ['runs-no-ops', ['--no-ops']]]) must(process.execPath, [join(here, 'run.mjs'), '--data', data, '--system', file, '--as', name, '--out', join(out, dir), ...more], { ORACLE_KEYS: resolve(keys), ...(copy && { WHALE_MEMORY: copy }) })
}
const args = ['--data', data, '--keys', keys, '--runs', join(out, 'runs'), '--runs-no-ops', join(out, 'runs-no-ops'), ...(judged ? ['--judged', judged] : []), ...COMPARE.flatMap((two) => ['--compare', two]), '--out']
must(process.execPath, [join(here, 'score.mjs'), ...args, join(out, 'scores.json')])
must(python, [...first, join(here, '../bench-py/score.py'), ...args, join(out, 'scores-py.json')])
const agreed = must(process.execPath, [join(here, 'agree.mjs'), join(out, 'scores.json'), join(out, 'scores-py.json')])
const result = JSON.parse(readFileSync(join(out, 'scores.json'), 'utf8')), table = { en: markdown(result), zh: markdown(result, 'zh') }
writeFileSync(join(out, 'table.md'), table.en)
writeFileSync(join(out, 'table.zh-CN.md'), table.zh)
console.log(`${table[lang]}\nThe two scorers: ${agreed}`)

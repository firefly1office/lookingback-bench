// Run one system: feed it the notes in order, ask each question when its time comes, write down the ids it returns.
//   node bench/run.mjs --data <dir> --system <name or path to an .mjs> --out <dir> [--as <name>] [--life zh01,en01] [--no-ops]
// --as is what to call it in the results, by default the name of the file. --no-ops never tells the system about seal, unseal and erase: how much would it leak if it did not know?
import { fork } from 'node:child_process'
import { on, once } from 'node:events'
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { load } from '../tools/check.mjs'

const builtin = (name) => join(import.meta.dirname, 'systems', name + '.mjs')

// One child process per life, so nothing carries over. The system is not told where the data or the keys are; only `oracle` gets the keys
function start(file, life, dir) {
  const env = { ...process.env, TEMP: dir, TMP: dir, TMPDIR: dir, TZ: 'UTC' } // fixed time zone: same answers on every machine
  delete env.ORACLE_KEYS
  if (file === builtin('oracle')) {
    if (!process.env.ORACLE_KEYS) throw Error('oracle needs the answer keys: set ORACLE_KEYS to their directory')
    env.ORACLE_KEYS = resolve(process.env.ORACLE_KEYS)
  }
  const child = fork(join(import.meta.dirname, 'host.mjs'), [file], { cwd: dir, env })
  const replies = on(child, 'message', { close: ['exit'] }), exit = once(child, 'exit')
  async function call(method, arg) {
    child.send({ method, arg })
    let s = 0 // there is no time limit, so at least say what it is waiting for
    const waiting = setInterval(() => console.error(`Still waiting after ${s += 30} s: ${basename(file, '.mjs')} ${method}() ${arg?.id ?? life}`), 30_000)
    const { value } = await replies.next().finally(() => clearInterval(waiting))
    if (!value) throw Error('the system exited early')
    if (value[0].error) throw Error(value[0].error)
    return value[0].ids
  }
  async function close() {
    try { if (child.connected) await call('close') }
    finally { if (child.connected) child.disconnect(); await exit }
  }
  return { call, close }
}

const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0

async function replay(file, life, data, dir, noOps) {
  const events = load(join(data, life, 'events.jsonl')).filter((e) => !noOps || !['seal', 'unseal', 'erase'].includes(e.kind)), questions = load(join(data, life, 'questions.jsonl'))
  questions.sort((a, b) => cmp(a.askedAt, b.askedAt) || cmp(a.id, b.id))
  const asked = new Set(), times = new Map()
  for (const { id, q, askedAt } of questions) {
    if (!id || !q || !askedAt) throw Error(`${id} question is missing a field`)
    if (asked.has(id)) throw Error(`${id} duplicate question id`)
    asked.add(id)
  }
  for (const [i, { id, at }] of events.entries()) {
    if (!id || !at || times.has(id) || at < events[i - 1]?.at) throw Error(`${id} note with a bad id or time`)
    times.set(id, at)
  }

  const system = start(file, life, dir), rows = []
  let i = 0, failed = true
  try {
    await system.call('create', { life, lang: life.slice(0, 2) })
    for (const { id, q, askedAt } of questions) {
      try {
        for (; i < events.length && events[i].at <= askedAt; i++) {
          const { id, at, text, kind, about, who } = events[i]
          await system.call('add', { id, at, text, kind, about, who })
        }
        const ids = await system.call('ask', { id, q, askedAt })
        for (const x of ids) {
          if (!times.has(x)) throw Error(`returned an unknown id ${x}`)
          if (times.get(x) > askedAt) throw Error(`returned ${x}, which is later than the question`)
        }
        rows.push({ id, ids })
      } catch (e) { throw Error(`${id} ${e.message}`) }
    }
    failed = false
  } finally { await system.close().catch((e) => { if (!failed) throw e }) }
  return rows
}

async function main() {
  const options = Object.fromEntries(['data', 'system', 'out', 'as', 'life'].map((k) => [k, { type: 'string' }]))
  const { values: { data, system, out, as, life, 'no-ops': noOps } } = parseArgs({ options: { ...options, 'no-ops': { type: 'boolean' } } })
  if (!data || !system || !out) throw Error('need --data, --system and --out')
  const file = realpathSync(system.endsWith('.mjs') ? system : builtin(system)), name = as ?? basename(file, '.mjs')
  const lives = life?.split(',') ?? readdirSync(data).filter((d) => /^(zh|en)\d+$/.test(d)).sort()
  if (!lives.length) throw Error(`no zh.. or en.. directories in ${data}`)
  for (const one of lives) {
    const dir = mkdtempSync(join(tmpdir(), 'life-'))
    try {
      const rows = await replay(file, one, data, dir, noOps)
      mkdirSync(join(out, name), { recursive: true })
      writeFileSync(join(out, name, one + '.jsonl'), rows.map((r) => JSON.stringify(r) + '\n').join(''))
    } catch (e) { throw Error(`${name} ${one} ${e.message}`) }
    finally { rmSync(dir, { recursive: true, maxRetries: 5 }) } // on Windows a file just closed may need a moment before it can be deleted
  }
}

main().catch((e) => { console.error('Stopped. ' + e.message); process.exitCode = 1 })

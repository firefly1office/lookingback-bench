// The whale-memory library, connected through the public entry points its documentation recommends, with nothing in it changed.
// What maps to what, and where the two do not fit, is in docs/systems.md
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// WHALE_MEMORY is the absolute path of the copy to use: the package npm installed, or a checkout of the repository
const copy = process.env.WHALE_MEMORY
if (!copy) throw Error('set WHALE_MEMORY to a copy of the library, see docs/systems.md')
const checkout = join(copy, 'packages/core')
const { selfExperience: memory, searchMemory, eraseExperience, imagined } = await import(pathToFileURL(join(existsSync(checkout) ? checkout : copy, 'index.js')))

// The library only knows the system clock and cannot be told "this happened back then". Like its own tests, set the clock to the time in the story for the length of the call
const RealDate = Date
function atTime(at, call) {
  const now = RealDate.parse(at)
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now])) }
    static now() { return now }
  }
  try { return call() } finally { globalThis.Date = RealDate }
}

const must = (r) => { if (!r.ok) throw Error(r.error); return r }

// find(memory directory, question, language) returns [experience in the library, number of the later note], 0 being the original; most relevant first
export const using = (find) => ({ lang }) => {
  const top = mkdtempSync(join(tmpdir(), 'whale-')), dir = join(top, 'memory')
  const upper = new Map() // later note → the note it is about
  const home = new Map() // our note → the experience that holds it in the library
  const parts = new Map() // experience in the library → [the original, first later note, …], as our ids
  const sealed = new Set(), erased = new Set()
  const under = (set, id) => !!id && (set.has(id) || under(set, upper.get(id))) // the note itself or anything up its chain

  // The library seals and erases whole experiences, later notes included. If only one later note is sealed or erased, the whole experience is sealed
  function settle(key) {
    const ids = parts.get(key)
    if (under(erased, ids[0])) {
      must(eraseExperience(dir, { id: key, actor: 'self', reason: 'withdrawn' }))
      parts.delete(key)
    } else must(memory.setSealed(dir, { id: key, sealed: ids.some((id) => under(sealed, id) || under(erased, id)) }))
  }

  function add({ id, kind, text, who, about }) {
    if (kind === 'imagined') return must(imagined.leaveImagined(dir, { chatKey: 'local:owner', text }))
    if (kind === 'seal' || kind === 'unseal' || kind === 'erase') {
      if (kind === 'erase') erased.add(about)
      else sealed[kind === 'seal' ? 'add' : 'delete'](about)
      for (const [key, ids] of parts) if (ids.some((x) => under(new Set([about]), x))) settle(key)
      return
    }
    if (about) upper.set(id, about)
    if (under(erased, id)) return // attached to something erased: gone as well
    let key = home.get(about)
    if (key) {
      must(memory.setSealed(dir, { id: key, sealed: false })) // a sealed experience cannot be added to: open it, write, and settle() closes it again
      must(memory.reviseExperience(dir, { id: key, thought: text }))
      parts.get(key).push(id)
    } else {
      key = memory.addExperience(dir, { kind, scene: who, text }).id
      parts.set(key, [id])
    }
    home.set(id, key)
    if (about) settle(key)
  }

  return {
    add: (event) => { atTime(event.at, () => add(event)) },
    ask({ q, askedAt }) {
      const found = atTime(askedAt, () => find(dir, q, lang))
      return [...new Set(found.map(([key, i]) => parts.get(key)[i]))]
    },
    close() { rmSync(top, { recursive: true, maxRetries: 5 }) }
  }
}

// recall is for things that come to mind; see whale-memory-recall.mjs and whale-memory-hybrid.mjs
export const recall = (ranker) => (dir, q) => memory.recall(dir, q, { limit: 8, ranker })
  .flatMap(({ id, later }) => [id, ...later].map((_, i) => [id, i]))

// The documentation says to use searchMemory when answering about the past needs the exact words and dates. Its items come in time order; `rank` says how relevant each one is
export const create = using((dir, q, lang) => searchMemory(dir, q, { allows: () => true, limit: 8, lang }).items
  .sort((a, b) => a.rank - b.rank)
  .flatMap((item) => item.records)
  .flatMap(({ id, fields }) => fields.map(({ laterIndex = -1 }) => [id, laterIndex + 1])))

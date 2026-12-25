// Dense retrieval, the usual way to match meaning: one bge-m3 vector per note, cosine similarity with the question. Honours seal, unseal and erase the way bm25-ops does.
// There is always some similarity, so it always returns eight and never says that there is nothing.
// No model runs here. The vectors are in the file DENSE_VECTORS names (absolute path), made by tools/embed.py; docs/systems.md has the commands
import { createHash } from 'node:crypto'
import { load } from '../../tools/check.mjs'

export function makeDense({ top = 8 } = {}) {
  if (!process.env.DENSE_VECTORS) throw Error('set DENSE_VECTORS to the absolute path of the vectors, see docs/systems.md')
  const vectors = new Map(load(process.env.DENSE_VECTORS).map(({ text, vector }) => [text, vector]))
  // A vector is filed under the SHA-256 of its text: only what has been given can be looked up, and a text that was changed later is an error, not an old vector
  const vectorOf = (text) => {
    const found = vectors.get(createHash('sha256').update(text).digest('hex'))
    if (!found) throw Error(`no vector for "${text.slice(0, 40)}", run tools/embed.py on these data`)
    return new Float32Array(new Uint8Array(Buffer.from(found, 'base64')).buffer)
  }
  const notes = new Map(), sealed = new Set(), erased = new Set()
  // visible: neither the note nor anything up its chain is sealed or erased
  const visible = (n) => !n || (!sealed.has(n.id) && !erased.has(n.id) && visible(notes.get(n.about)))
  return {
    add({ id, kind, text, who, about }) {
      if (kind === 'seal') sealed.add(about)
      else if (kind === 'unseal') sealed.delete(about)
      else if (kind === 'erase') erased.add(about)
      else notes.set(id, { id, about, vector: vectorOf(who ? `${who} ${text}` : text) })
    },
    ask({ q }) {
      const question = vectorOf(q)
      return [...notes.values()].filter(visible)
        .map(({ id, vector }) => ({ id, score: vector.reduce((sum, x, i) => sum + x * question[i], 0) })) // both have length 1, so this is the cosine
        .sort((a, b) => b.score - a.score).slice(0, top).map((n) => n.id) // equal scores: the earlier note first
    }
  }
}

export const create = () => makeDense()

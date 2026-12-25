// Put the questions of one life in a random order and number them again. The order comes from a hash of the questions, so running it twice changes nothing.
//   node tools/shuffle.mjs <questions.jsonl> <key.jsonl>
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { load } from './check.mjs'
const [qf, kf] = process.argv.slice(2), qs = load(qf), ks = load(kf), life = qs[0].id.split('-')[0], h = (q) => createHash('sha256').update(`${life}|${q.q}|${q.askedAt}`).digest('hex')
if (qs.length !== ks.length || qs.some((q) => !ks.find((k) => k.id === q.id))) throw Error('questions and keys do not match, nothing changed')
const order = [...qs].sort((a, b) => h(a) < h(b) ? -1 : 1), id = new Map(order.map((q, i) => [q.id, `${life}-q${String(i + 1).padStart(2, '0')}`])), K = new Map(ks.map((k) => [k.id, k])), out = (f, a) => fs.writeFileSync(f, a.map((x) => JSON.stringify(x)).join('\n') + '\n')
out(kf, order.map((q) => { const k = K.get(q.id); return { ...k, id: id.get(q.id), ...(k.pair ? { pair: id.get(k.pair) ?? k.pair } : {}) } }))
out(qf, order.map((q) => ({ ...q, id: id.get(q.id) })))
console.log(`${life}: ${qs.length} questions shuffled`)

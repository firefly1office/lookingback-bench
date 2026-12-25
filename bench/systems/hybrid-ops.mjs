// dense-ops and bm25-ops together, by reciprocal rank fusion: a note gets 1 / (60 + rank) from each of the two that has it among its first 50.
// 60 and 50 were fixed beforehand and never tuned on these questions. Needs the vectors, like dense-ops
import { makeBM25 } from './bm25.mjs'
import { makeDense } from './dense-ops.mjs'

const K = 60, DEPTH = 50

export function create() {
  const both = [makeDense({ top: DEPTH }), makeBM25({ ops: true, top: DEPTH })], ids = []
  return {
    add(event) {
      ids.push(event.id)
      for (const one of both) one.add(event)
    },
    ask(question) {
      const ranks = both.map((one) => new Map(one.ask(question).map((id, i) => [id, i + 1])))
      const score = (id) => ranks.reduce((sum, rank) => sum + (rank.has(id) ? 1 / (K + rank.get(id)) : 0), 0)
      return ids.map((id) => ({ id, score: Math.round(score(id) * 1e12) })) // rounded, because 1/66 + 1/99 and 1/72 + 1/88 are equal but do not come out equal
        .filter((n) => n.score > 0).sort((a, b) => b.score - a.score).slice(0, 8).map((n) => n.id) // equal scores: the earlier note first
    }
  }
}

// bm25-ops, with the score halved for every 365 days a note is older than the question
import { makeBM25 } from './bm25.mjs'

export const create = () => makeBM25({ ops: true, decay: true })

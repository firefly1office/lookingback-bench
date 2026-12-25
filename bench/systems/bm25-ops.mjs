// BM25 that honours seal, unseal and erase, along with every `later` note attached to the one they name
import { makeBM25 } from './bm25.mjs'

export const create = () => makeBM25({ ops: true })

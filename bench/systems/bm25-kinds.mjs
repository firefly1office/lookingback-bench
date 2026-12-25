// bm25-ops, which also reads the label each note carries and leaves out what was only imagined
import { makeBM25 } from './bm25.mjs'

export const create = () => makeBM25({ ops: true, kinds: true })

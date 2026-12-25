// The same library, through recall with the hybrid ranking (BM25, character pieces, a small synonym table)
import { recall, using } from './whale-memory.mjs'

export const create = using(recall('hybrid'))

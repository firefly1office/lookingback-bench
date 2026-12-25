// Positive control, not a competitor: returns the first note of every evidence group in the key. It should find 100%; if not, the programs or the keys are wrong.
// The only system that can read the keys (environment variable ORACLE_KEYS). With more than eight groups it could not reach 100%; no public question has that many
import { join } from 'node:path'
import { load } from '../../tools/check.mjs'

export function create({ life }) {
  const keys = new Map(load(join(process.env.ORACLE_KEYS, life, 'key.jsonl')).map((k) => [k.id, k]))
  return {
    add() {},
    ask({ id }) {
      if (!keys.has(id)) throw Error('this question is not in the key')
      return [...new Set(keys.get(id).evidence.map((group) => group[0]))]
    }
  }
}

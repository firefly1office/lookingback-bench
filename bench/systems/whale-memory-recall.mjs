// The same library, through recall with its default ranking: meant for things that come to mind in conversation, and rather returns too little
import { recall, using } from './whale-memory.mjs'

export const create = using(recall('literal'))

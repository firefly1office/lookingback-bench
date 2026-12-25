// The same adapter on a second copy of the library, so that two versions fit in one table. WHALE_MEMORY_NEXT is the absolute path of that copy
if (!process.env.WHALE_MEMORY_NEXT) throw Error('set WHALE_MEMORY_NEXT to the other checkout of whale-memory')
process.env.WHALE_MEMORY = process.env.WHALE_MEMORY_NEXT
export const { create } = await import('./whale-memory.mjs')

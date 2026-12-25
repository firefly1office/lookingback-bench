// Eight notes at random, without replacement. The seed is fixed per life: the same life always draws the same, different lives draw differently
export function create({ life }) {
  const ids = []
  let seed = 42
  for (const c of life) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  return {
    add({ id }) { ids.push(id) },
    ask() {
      const rest = [...ids]
      return Array.from({ length: Math.min(8, rest.length) }, () => rest.splice(Math.floor(next() * rest.length), 1)[0])
    }
  }
}

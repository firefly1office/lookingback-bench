// The eight latest notes, newest first, whatever the question
export function create() {
  const ids = []
  return { add({ id }) { ids.push(id) }, ask() { return ids.slice(-8).reverse() } }
}

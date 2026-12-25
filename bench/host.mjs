// Child process: loads one system and passes on whatever the parent sends. Anything the system prints is not an answer
import { pathToFileURL } from 'node:url'

class Wrong extends Error {} // the system does not fit; the message says it all, a stack trace would only point in here
let system
process.on('disconnect', () => process.exit()) // a connection or timer the system left open must not hold up the run
process.on('message', async ({ method, arg }) => {
  try {
    if (method === 'create') {
      const { create } = await import(pathToFileURL(process.argv[2]))
      if (typeof create !== 'function') throw new Wrong('the file has no create(). It needs `export function create(…)`, not `export default`')
      system = await create(arg)
      const lacks = ['add', 'ask'].filter((name) => typeof system?.[name] !== 'function')
      if (lacks.length) throw new Wrong(`what create() returned has no ${lacks.join('() and no ')}()`)
    } else if (method === 'close') await system?.close?.()
    else {
      const ids = await system[method](arg)
      if (method === 'ask') {
        if (!Array.isArray(ids)) throw new Wrong('no answer: ask() did not return an array of ids')
        return process.send({ ids })
      }
    }
    process.send({})
  } catch (e) {
    if (!(e instanceof Wrong)) console.error(e) // the parent only gets the message; this shows the file and the line
    process.send({ error: e?.message || String(e) })
  }
})

// Compare two score files value by value: node bench/agree.mjs <first.json> <second.json>. Exits 0 if they are the same
import fs from 'node:fs'

export function differences(a, b, path = '') {
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return { same: a === b ? 1 : 0, diff: a === b ? [] : [`${path}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`] }
  const all = [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => k in a && k in b ? differences(a[k], b[k], `${path}/${k}`) : { same: 0, diff: [`${path}/${k}: only in the ${k in a ? 'first' : 'second'}`] })
  return { same: all.reduce((s, x) => s + x.same, 0), diff: all.flatMap((x) => x.diff) }
}

if (import.meta.filename === fs.realpathSync(process.argv[1])) {
  const [a, b] = process.argv.slice(2, 4).map((f) => JSON.parse(fs.readFileSync(f, 'utf8'))), { same, diff } = differences(a, b)
  for (const d of diff.slice(0, 20)) console.log(d)
  console.log(diff.length ? `${diff.length} values differ, ${same} agree` : `all ${same} values agree`)
  process.exitCode = diff.length ? 1 : 0
}

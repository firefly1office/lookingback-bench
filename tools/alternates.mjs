// "Any one note of the group will do": does every one of them really carry the answer? The n-th alternate of each group becomes the n-th made-up system,
// so the second layer can answer from it and a wrong answer points at an alternate that does not hold up.
//   node tools/alternates.mjs <data> <keys> <runs>    writes alt-1, alt-2 …; a group with fewer alternates uses its last one
import fs from 'node:fs'
const [data, keys, out] = process.argv.slice(2), rows = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const lives = fs.readdirSync(data).filter((d) => fs.existsSync(`${data}/${d}/questions.jsonl`)), K = new Map(lives.map((l) => [l, rows(`${keys}/${l}/key.jsonl`)])), most = Math.max(...[...K.values()].flat().flatMap((k) => k.evidence.map((g) => g.length)))
for (let n = 1; n < most; n++) for (const l of lives) {
  fs.mkdirSync(`${out}/alt-${n}`, { recursive: true })
  fs.writeFileSync(`${out}/alt-${n}/${l}.jsonl`, K.get(l).map((k) => JSON.stringify({ id: k.id, ids: k.evidence.map((g) => g[Math.min(n, g.length - 1)]) })).join('\n') + '\n')
}
console.log(`wrote alt-1 to alt-${most - 1}`)

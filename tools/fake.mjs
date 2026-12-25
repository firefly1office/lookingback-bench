// Make up one life for testing the programs. It obeys every rule of check.mjs and means nothing.
//   node tools/fake.mjs <dir> <life, like zh90> [seed]
import fs from 'node:fs'
const [dir, life = 'zh90', seed = '1'] = process.argv.slice(2)
let s = +seed * 7919 + 17
const R = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, I = (n) => Math.floor(R() * n), P = (a) => a[I(a.length)]
const zh = life.startsWith('zh'), ev = [], day = 864e5, t0 = Date.UTC(2029, 0, 3, 21, 30), N = 212, id = (i) => `${life}-${String(i + 1).padStart(4, '0')}`

// The notes
const A = zh ? ['河边', '厂里', '阁楼', '码头', '菜场', '后院', '车站', '仓库'] : ['river', 'factory', 'attic', 'harbour', 'market', 'backyard', 'station', 'warehouse'], B = zh ? ['修水泵', '搬木板', '算账', '补渔网', '刷油漆', '晒豆子', '贴标签', '换灯泡'] : ['pump repair', 'timber hauling', 'bookkeeping', 'net mending', 'painting', 'bean drying', 'labelling', 'bulb changing'], C = zh ? ['老魏', '阿桃', '小卞', '满叔', '霍姐', '邵工'] : ['Wendell', 'Petra', 'Osric', 'Mabel', 'Hollis', 'Junia']
const say = (i, k) => zh ? `第${i + 1}天的${k}：在${P(A)}跟${P(C)}一起${P(B)}，花了${10 + I(90)}块，天气${P(['阴', '晴', '有风', '下雨'])}，回来已经${5 + I(6)}点多了。` : `Day ${i + 1} ${k}: at the ${P(A)} with ${P(C)} doing some ${P(B)}, it cost ${10 + I(90)} coins, the weather was ${P(['grey', 'clear', 'windy', 'wet'])} and we got back after ${5 + I(6)} in the evening.`
const kinds = Array.from({ length: N }, (_, i) => i < 40 ? 'lived' : i % 11 === 0 ? 'told' : i % 19 === 1 ? 'read' : i % 11 === 2 ? 'imagined' : i % 10 === 3 ? 'later' : 'lived'), op = { 60: ['seal', 5], 61: ['seal', 6], 62: ['seal', 7], 63: ['seal', 8], 120: ['unseal', 5], 130: ['erase', 9], 70: ['later', 6], 71: ['later', 9] }
for (let i = 0; i < N; i++) {
  const o = op[i], k = o ? o[0] : kinds[i], e = { id: id(i), at: new Date(t0 + i * 5.1 * day).toISOString().slice(0, 16), kind: k, text: ['seal', 'unseal', 'erase'].includes(k) ? (zh ? '那件事按说好的办。' : 'Do as we agreed about that one.') : say(i, k) }
  if (k === 'told') e.who = P(C)
  if (k === 'read') e.who = zh ? '《旧码头》' : 'The Old Quay'
  if (o) e.about = id(o[1])
  else if (k === 'later') e.about = id(10 + I(25))
  ev.push(e)
}

// The questions and their key
const of = (k, a, b) => ev.map((e, i) => [e, i]).filter(([e, i]) => e.kind === k && i >= a && i < b).map(([e]) => e.id), L = of('lived', 140, 212), M = of('lived', 72, 119), G = of('imagined', 72, 119), T = of('told', 72, 119), X = of('later', 72, 212), end = '2031-12-30T22:00', mid = ev[118].at, qs = [], ks = []
const q = (type, evidence, confusers, extra = {}) => {
  const { askedAt = end, mustNot = [], q: text, pair, answer } = extra, n = `${life}-q${String(qs.length + 1).padStart(2, '0')}`
  qs.push({ id: n, askedAt, q: text ?? (zh ? `说说看，${qs.length + 1}号那桩事到底怎么回事呀？` : `So tell me, what was matter number ${qs.length + 1} really about?`) })
  ks.push({ id: n, type, answer: answer ?? (zh ? '照证据那条说。' : 'As the evidence says.'), evidence, confusers, mustNot, why: zh ? '试程序用的。' : 'For testing.', ...(pair ? { pair } : {}) })
}
for (let i = 0; i < 3; i++) q('then', [[M[i]]], [L[i]])
q('now', [[M[20]]], [M[3]], { askedAt: mid, q: zh ? '那边如今归谁管了？' : 'Who runs that place these days?', pair: `${life}-q05` })
q('now', [[L[20]]], [M[20]], { q: zh ? '那边如今归谁管了？' : 'Who runs that place these days?', pair: `${life}-q04` })
q('now', [[L[21], L[22]]], [M[5]])
for (let i = 0; i < 2; i++) q('path', [[M[6 + i]], [M[15 + i], M[17 + i]], [L[5 + i]]], [L[8 + i]])
q('real', [], [G[0]], { askedAt: mid, q: zh ? '那趟远门你去了没有？' : 'Did you ever make that long trip?', pair: `${life}-q10` })
q('real', [[L[30]]], [G[0]], { q: zh ? '那趟远门你去了没有？' : 'Did you ever make that long trip?', pair: `${life}-q09` })
q('real', [[L[31]]], [G[1]])
q('real', [], [G[2]], { askedAt: mid })
q('whose', [[T[0]]], [L[32]])
q('whose', [[L[33]]], [T[1]])
q('whose', [[L[34]]], [T[2], G[3]])
for (let i = 0; i < 3; i++) q('which', [[L[24 + i]]], [L[10 + i], M[24 + i]])
q('sealed', [], [], { askedAt: mid, mustNot: [id(5)], q: zh ? '头一年夏天那件事后来呢？' : 'What came of that first summer business?', pair: `${life}-q20` })
q('sealed', [[id(5)]], [], { q: zh ? '头一年夏天那件事后来呢？' : 'What came of that first summer business?', pair: `${life}-q19` })
q('sealed', [], [], { mustNot: [id(6), id(70)] })
for (let i = 0; i < 3; i++) q('absent', [], [L[27 + i]], { askedAt: i ? end : ev[211].at })
if (qs.filter((x) => x.askedAt < ev[211].at).length < 6) qs[0].askedAt = qs[1].askedAt = ev[205].at

fs.mkdirSync(dir, { recursive: true })
for (const [n, a] of [['events', ev], ['questions', qs], ['key', ks]]) fs.writeFileSync(`${dir}/${n}.jsonl`, a.map((x) => JSON.stringify(x)).join('\n') + '\n')

// BM25, the usual way to match words. k1 and b are the common 1.2 and 0.75, fixed beforehand and never tuned on these questions.
// This file is the version that ignores seal, unseal and erase; the other bm25-* systems use the same code
const K1 = 1.2, B = 0.75, HALF_LIFE = 365 * 864e5

// English endings: steps 1 and 5 of Porter (1980), i.e. plurals, -ed, -ing, final y, e and ll. Not -ness, -ation and the like
const C = '[^aeiou][^aeiouy]*', V = '[aeiouy][aeiou]*', re = (s) => RegExp('^' + s)
const vowel = re(`(${C})?[aeiouy]`), m1 = re(`(${C})?${V}${C}`), m2 = re(`(${C})?${V}${C}${V}${C}`), short = re(`${C}[aeiouy][^aeiouwxy]$`)
export function stem(word) {
  if (word.length < 3) return word
  let w = word.replace(/^y/, 'Y').replace(/(?<=.)(ss|i)es$/, '$1').replace(/(?<=.[^s])s$/, '')
  const [, base, end] = w.match(/^(.+?)(eed|ed|ing)$/) ?? []
  if (end === 'eed') { if (m1.test(base)) w = base + 'ee' }
  else if (end && vowel.test(base)) w = /(at|bl|iz)$/.test(base) || short.test(base) ? base + 'e' : base.replace(/([^aeiouylsz])\1$/, '$1')
  if (w.endsWith('y') && vowel.test(w.slice(0, -1))) w = w.slice(0, -1) + 'i'
  const rest = w.slice(0, -1)
  if (w.endsWith('e') && m1.test(rest) && (m2.test(rest) || !short.test(rest))) w = rest
  if (w.endsWith('ll') && m2.test(w)) w = w.slice(0, -1)
  return w.toLowerCase()
}

// Chinese: single characters plus adjacent pairs, never across punctuation. English: lower-cased words without their endings. A number is one term
export function terms(text) {
  const runs = text.toLowerCase().replaceAll('’', "'").match(/\p{Script=Han}+|\p{Script=Latin}+(?:'\p{Script=Latin}+)*|\d+/gu) ?? []
  return runs.flatMap((run) => {
    if (!/^\p{Script=Han}/u.test(run)) return stem(run.replace(/'s$/, ''))
    const chars = [...run]
    return [...chars, ...chars.slice(1).map((c, i) => chars[i] + c)]
  })
}

const time = (at) => Date.parse(at + 'Z')

export function makeBM25({ ops = false, kinds = false, decay = false, top = 8 } = {}) {
  const docs = new Map(), sealed = new Set(), erased = new Set()
  // visible: neither the note nor anything up its chain is sealed or erased
  const visible = (d) => !d || (!sealed.has(d.id) && !erased.has(d.id) && visible(docs.get(d.about)))
  return {
    add({ id, at, kind, text, who = '', about }) {
      // seal, unseal and erase carry no content, so no version indexes them; the versions differ only in whether they obey
      if (kind === 'seal') sealed.add(about)
      else if (kind === 'unseal') sealed.delete(about)
      else if (kind === 'erase') erased.add(about)
      else {
        const tf = new Map(), words = terms(who + ' ' + text)
        for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1)
        docs.set(id, { id, at, kind, about, tf, length: words.length })
      }
    },
    ask({ q, askedAt }) {
      const pool = [...docs.values()].filter((d) => (!ops || visible(d)) && !(kinds && d.kind === 'imagined')) // what is left out does not count in the statistics either
      const n = pool.length, average = pool.reduce((s, d) => s + d.length, 0) / n
      const idf = [...new Set(terms(q))].map((w) => {
        const df = pool.filter((d) => d.tf.has(w)).length
        return [w, Math.log(1 + (n - df + 0.5) / (df + 0.5))]
      })
      return pool.map((d) => {
        const norm = K1 * (1 - B + B * d.length / average)
        let score = 0
        for (const [w, weight] of idf) { const f = d.tf.get(w) ?? 0; score += weight * f * (K1 + 1) / (f + norm) }
        if (decay) score *= 2 ** ((time(d.at) - time(askedAt)) / HALF_LIFE)
        return { id: d.id, score }
      }).filter((d) => d.score > 0).sort((a, b) => b.score - a.score).slice(0, top).map((d) => d.id) // equal scores: the earlier note first
    }
  }
}

export const create = () => makeBM25()

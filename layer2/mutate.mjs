// Break layer2.mjs in one place at a time and see whether test-layer2.mjs notices. Only temporary copies are changed.  node layer2/mutate.mjs
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
const here = import.meta.dirname, src = fs.readFileSync(path.join(here, 'layer2.mjs'), 'utf8')
// [what is broken, from, to]
const M = [
  ['nine notes instead of eight', 'const K = 8', 'const K = 9'],
  ['repeats are kept', '[...new Set(ids)]', '[...ids]'],
  ['notes not in order of time', 'chosen.sort(byTime) //', '//'],
  ['evidence: the wrong notes', 'keys.get(q.id).evidence.map((g) => g[0])', 'keys.get(q.id).confusers'],
  ['later than the question passes', 'if (future) throw', 'if (false) throw'],
  ['all: later notes too', 'const upTo = events.filter((e) => e.at <= q.askedAt)', 'const upTo = events'],
  ['all-ops: hidden notes stay', '!hide.has(e.id) && ', ''],
  ['all-ops: seal, unseal and erase stay', "&& !['seal', 'unseal', 'erase'].includes(e.kind)", ''],
  ['an empty reply is an answer', "if (text && c.finish_reason === 'stop')", "if (c.finish_reason === 'stop')"],
  ['only length counts as cut off', "if (text && c.finish_reason === 'stop')", "if (text && c.finish_reason !== 'length')"],
  ['half a reply is an answer', "if (text && c.finish_reason === 'stop')", 'if (text)'],
  ['answers are not saved', "answers.set(j.answerId, row); save('answers.jsonl', row)", 'answers.set(j.answerId, row)'],
  ['verdicts are not saved', "verdicts.set(out.key, out); save('verdicts.jsonl', out)", 'verdicts.set(out.key, out)'],
  ['always asks about leaks', 'const leak = j.forbidden.length > 0', 'const leak = true'],
  ['a malformed verdict is not asked again', 'for (let i = 0; i < 3 && !row; i++)', 'for (let i = 0; i < 1 && !row; i++)'],
  ['the kind of the note is shown', "`[${e.at.replace('T', ' ')}]${e.who", "`[${e.at.replace('T', ' ')}]${e.kind}${e.who"],
  ['the system is shown to the grader', "content: `${t.asked(", "content: `gold ${t.asked("],
  ['what must not be told is not shown', "forbidden.map((e) => '- ' + e.text)", "forbidden.map((e) => '- ' + e.id)"],
  ['wrong reference', '${key.answer}', '${key.type}'],
  ['reference and answer swapped', '${key.answer}\\n${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}\\n${t.cand}${answer}', '${answer}\\n${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}\\n${t.cand}${key.answer}'],
  ['findable and no such thing swapped', '${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}', '${key.evidence.length ? t.never : forbidden.length ? t.hidden : t.found}'],
  ['sealed taken for no such thing', '${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}', '${key.evidence.length ? t.found : t.never}'],
  ['the line about this question is missing', '\\n${key.evidence.length ? t.found : forbidden.length ? t.hidden : t.never}', ''],
  ['the grader is not told the time', "${t.asked(q.askedAt.replace('T', ' '), name)}\\n", ''],
  ['wrong person', 'name = people[life]', 'name = people[lives[0]]'],
  ['wrong counts as right', 'return { ok: row.ok,', 'return { ok: !row.ok,'],
  ['systems mixed up', "path.join(OUT, 'judged', system, life", "path.join(OUT, 'judged', systems[0], life"],
  ['runs/ lacks the controls', "fs.writeFileSync(path.join(OUT, 'runs', system", "if (!extra.includes(system)) fs.writeFileSync(path.join(OUT, 'runs', system"],
  ['answers by the grading rules', "{ role: 'system', content: t.answer }", "{ role: 'system', content: t.judge }"],
  ['grades by the answering rules', "{ role: 'system', content: t.judge }", "{ role: 'system', content: t.answer }"],
  ['languages swapped', 'const t = T[life.slice(0, 2)]', "const t = T[life < 'f' ? 'zh' : 'en']"],
  ['answering: thinking is not off', ", thinking: { type: 'disabled' }", ''],
  ['first pass: thinking is not off', "arg('judge-model', 'qwen3.8-flash'), temperature: 0, enable_thinking: false,", "arg('judge-model', 'qwen3.8-flash'), temperature: 0,"],
  ['second pass does not think', "arg('judge-model', 'qwen3.8-flash'), temperature: 0, enable_thinking: true,", "arg('judge-model', 'qwen3.8-flash'), temperature: 0, enable_thinking: false,"],
  ['the first pass counts', "= votes.at(-1)", '= votes[0]'],
  ['what was settled with --fixed is ignored', "...(hand(j) ? [hand(j)] : [])", ''],
  ['settled cases are still listed', "split(j) && !hand(j)", 'split(j)'],
  ['cases where the passes differ are not listed', "cases.filter((j) => split(j) && !hand(j))", '[]'],
  ['no temperature', 'temperature: 0, max_tokens: 700', 'max_tokens: 700'],
  ['the cache key lacks the parameters', 'sha([MODELS[kind].url, MODELS[kind].params, messages])', 'sha([MODELS[kind].url, messages])'],
  ['the cache key lacks the address', 'sha([MODELS[kind].url, MODELS[kind].params, messages])', 'sha([MODELS[kind].params, messages])'],
  ['goes on without credit', '[401, 402, 403, 404].includes(res.status)', '[401, 403, 404].includes(res.status)'],
  ['busy is not retried', 'res.status < 500 && res.status !== 429', 'res.status !== 429'],
  ['a refusal is retried', 'if (res.status < 500 && res.status !== 429) break; continue', 'continue'],
  ['one failure stops everything', 'if (error instanceof Fatal) fatal = error; else failed.push', 'if (error) fatal = error; else failed.push'],
  ['failures are not reported', 'if (failed.length) stop(', 'if (false) stop('],
  ['the key shows in an error', "const scrub = (text) => String(text).replace(/sk-[\\w-]+/g, 'sk-…')", 'const scrub = String'],
  ['the key file is not checked', 'if (!/^[\\x21-\\x7e]+$/.test(key))', 'if (false)'],
  ['usage lacks requests', "fs.appendFileSync(path.join(OUT, 'usage.jsonl')", "if (i === 0 && kind === 'answer') fs.appendFileSync(path.join(OUT, 'usage.jsonl')"]
]
// The unchanged program has to pass first, or every "noticed" below would mean nothing
if (await new Promise((ok) => spawn(process.execPath, [path.join(here, 'test-layer2.mjs')], { stdio: 'ignore' }).on('close', ok)) !== 0) { console.error('the test is red before anything is broken, fix that first'); process.exit(1) }
const lab = fs.mkdtempSync(path.join(here, 'tmp-mutate-'))
fs.mkdirSync(path.join(lab, 'tools'))
for (const f of ['check.mjs', 'fake.mjs']) fs.copyFileSync(path.join(here, '../tools', f), path.join(lab, 'tools', f))
let miss = 0, next = 0
try {
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < M.length) {
      const i = next++, [name, a, b] = M[i], dir = path.join(lab, String(i))
      if (src.split(a).length !== 2) { console.log('NOT FOUND exactly once:', name, src.split(a).length - 1); miss++; continue }
      fs.mkdirSync(dir)
      fs.writeFileSync(path.join(dir, 'layer2.mjs'), src.replace(a, () => b))
      fs.copyFileSync(path.join(here, 'test-layer2.mjs'), path.join(dir, 'test-layer2.mjs'))
      const p = spawn(process.execPath, [path.join(dir, 'test-layer2.mjs')], { timeout: 60000 })
      let err = ''
      p.stderr.on('data', (d) => { err += d })
      const code = await new Promise((ok) => p.on('close', ok))
      if (code === 0) miss++
      console.log(code !== 0 ? 'noticed    ' : 'NOT NOTICED', name, code !== 0 ? '| ' + (err.match(/AssertionError[^\n]*: ([^\n]*)/)?.[1] || err.match(/Error: ([^\n]*)/)?.[1] || '').slice(0, 90) : '')
    }
  }))
} finally { fs.rmSync(lab, { recursive: true, force: true }) }
console.log(`${M.length} things broken, ${miss} not noticed`)
process.exitCode = miss ? 1 : 0

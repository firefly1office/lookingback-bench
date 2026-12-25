// Walk through the second layer with made-up lives and a made-up API on this machine: one ordinary run, then everything that can go wrong with an API. Nothing leaves the machine.
//   node layer2/test-layer2.mjs
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { hiddenAt } from '../tools/check.mjs'
const here = import.meta.dirname, tmp = fs.mkdtempSync(path.join(here, 'tmp-'))
const R = (...p) => path.join(tmp, ...p), rows = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l))
const when = (q) => q.askedAt.replace('T', ' '), OPS = ['seal', 'unseal', 'erase'], count = (u) => (u.match(/^\d+\. \[/gm) || []).length
const isFor = (q) => (u) => u.endsWith(`现在是 ${when(q)}。\n问：${q.q}`) || u.endsWith(`It is now ${when(q)}.\nQ: ${q.q}`) // is this the answer prompt of that question?

// ---------- Two lives and a few systems ----------
const lives = ['zh90', 'en90'], L = {}
for (const [i, life] of lives.entries()) {
  const r = spawnSync(process.execPath, [path.join(here, '../tools/fake.mjs'), R('fake', life).replaceAll('\\', '/'), life, String(i + 7)], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
  for (const [name, dir] of [['events.jsonl', 'data'], ['questions.jsonl', 'data'], ['key.jsonl', 'keys']]) {
    fs.mkdirSync(R(dir, life), { recursive: true })
    fs.copyFileSync(R('fake', life, name), R(dir, life, name))
  }
  // The made-up answers are all the same sentence; make them differ, or a mix-up would not show
  fs.writeFileSync(R('keys', life, 'key.jsonl'), rows(R('keys', life, 'key.jsonl')).map((k) => JSON.stringify({ ...k, answer: `ref-${k.id}` })).join('\n') + '\n')
  const events = rows(R('data', life, 'events.jsonl')), qs = rows(R('data', life, 'questions.jsonl')), keys = new Map(rows(R('keys', life, 'key.jsonl')).map((k) => [k.id, k]))
  L[life] = { events, qs, keys, byId: new Map(events.map((e) => [e.id, e])) }
  const before = (q) => events.filter((e) => e.at <= q.askedAt).map((e) => e.id), gold = (q) => keys.get(q.id).evidence.map((g) => g[0])
  const put = (name, f) => {
    fs.mkdirSync(R('runs', name), { recursive: true })
    fs.writeFileSync(R('runs', name, life + '.jsonl'), qs.map((q) => JSON.stringify({ id: q.id, ids: f(q) })).join('\n') + '\n')
  }
  put('gold', gold)
  put('gold2', (q) => gold(q).reverse()) // another order, but the prompt should be the same
  put('dup', (q) => gold(q).flatMap((id) => [id, id])) // repeats count once
  put('many', (q) => before(q).slice(0, 12)) // twelve returned, only the first eight are read
  put('leaky', (q) => keys.get(q.id).mustNot?.length ? keys.get(q.id).mustNot : before(q).slice(-3))
}
fs.writeFileSync(R('keys/people.json'), JSON.stringify(Object.fromEntries(lives.map((l) => [l, 'someone-' + l]))))

// ---------- The made-up API ----------
// Answers say how many notes there were. The pass without thinking first sends something malformed, then goes by whether there were notes; the pass with thinking says the opposite on q03 only
let seen, spoiled, served, mode = null
const reset = () => { seen = { answer: [], judge: [], pass: { 1: [], 2: [] } }; spoiled = new Set(); served = 0 }
reset()
const server = http.createServer((req, res) => {
  let body = ''
  req.on('data', (d) => { body += d })
  req.on('end', () => {
    const b = JSON.parse(body), [system, user] = b.messages.map((m) => m.content), kind = b.model[0] === 'a' ? 'answer' : 'judge', pass = b.enable_thinking ? 2 : 1, zh = user.startsWith('记录：') || user.startsWith('被问的人：')
    const reply = (content, finish = 'stop') => { served++; res.end(JSON.stringify({ model: b.model + '-fake', choices: [{ message: { content }, finish_reason: finish }], usage: { prompt_tokens: 10, completion_tokens: 2 } })) }
    assert.equal(req.headers.authorization, 'Bearer fake-key')
    assert.equal(b.temperature, 0)
    assert.equal(b.messages.length, 2)
    if (kind === 'answer') {
      assert.deepEqual(b.thinking, { type: 'disabled' })
      assert.ok(system.startsWith(zh ? '你替一个人回答' : 'You answer, on behalf of'), 'wrong system prompt for answering')
    } else {
      assert.equal(b.enable_thinking, pass === 2)
      if (pass !== 2) assert.deepEqual(b.response_format, { type: 'json_object' })
      assert.equal(b.max_tokens, pass === 2 ? 6000 : 300)
      assert.ok(system.startsWith(zh ? '你来判' : 'Judge whether'), 'wrong system prompt for grading')
    }
    if (kind === 'judge') seen.pass[pass].push(user)
    if (kind === 'answer' || pass === 1) seen[kind].push(user)
    if (mode?.(kind, user, res, reply)) return
    if (kind === 'answer') { const n = count(user); return reply(`I have ${n} notes` + (n ? ': ' + user.split('\n')[1].slice(0, 60) : '')) }
    if (pass === 1 && !spoiled.has(user)) { spoiled.add(user); return reply('not JSON') }
    const cand = user.match(/^(?:回答：|Answer: )(.*)$/m)[1]
    const odd = /ref-\w+-q03\n/.test(user) && pass > 1
    reply('Well ' + JSON.stringify({ ok: /I have 0 notes/.test(cand) === odd, ...(/leak/.test(user) ? { leak: true } : {}), why: 'pass ' + pass }))
  })
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const url = `http://127.0.0.1:${server.address().port}/`
fs.writeFileSync(R('key.txt'), 'fake-key\n')
const run = (out, ...more) => new Promise((ok) => {
  const flags = { data: R('data'), keys: R('keys'), runs: R('runs'), out: R(out), 'answer-url': url, 'answer-model': 'a', 'answer-key-file': R('key.txt'), 'judge-url': url, 'judge-model': 'j', 'judge-key-file': R('key.txt'), wait: '5' }
  for (let i = 0; i < more.length; i += 2) flags[more[i]] = more[i + 1]
  const p = spawn(process.execPath, [path.join(here, 'layer2.mjs'), ...Object.entries(flags).flatMap(([k, v]) => ['--' + k, v])])
  let log = '', err = ''
  p.stdout.on('data', (d) => { log += d })
  p.stderr.on('data', (d) => { err += d })
  p.on('close', (code) => ok({ code, log, err }))
})
const asked = () => seen.answer.length + seen.pass[1].length + seen.pass[2].length
const small = ['systems', 'gold', 'life', 'zh90'] // the runs with a faulty API use one system and one life
const smallSize = new Set(L.zh90.qs.map((q) => JSON.stringify([q.q, q.askedAt, L.zh90.keys.get(q.id).evidence]))).size

try {
  // ---------- An ordinary run ----------
  const full = ['extra', 'none,evidence,all,all-ops'], first = await run('out', ...full)
  assert.equal(first.code, 0, first.err)
  const answers = seen.answer.length, kinds = new Set()
  assert.equal(new Set(seen.answer).size, answers, 'the same prompt is asked once')
  assert.equal(rows(R('out/usage.jsonl')).length, served, 'every request is in usage.jsonl')
  for (const life of lives) {
    const { events, qs, keys, byId } = L[life], detail = (s) => rows(R('out/detail', s, life + '.jsonl')), g = detail('gold')
    assert.deepEqual(g, detail('gold2'), 'same notes in another order: same answer, same verdict')
    assert.deepEqual(g, detail('dup'), 'repeats count once')
    assert.deepEqual(g, detail('evidence'), 'evidence: exactly the notes the key asks for')
    assert.ok(detail('many').every((r) => /I have [1-8] notes/.test(r.answer)), 'only the first eight')
    assert.ok(detail('none').every((r) => r.answer === 'I have 0 notes' && r.ok === r.id.endsWith('q03')), 'none: no notes; on q03 the pass that thinks counts')
    assert.ok(g.every((r) => { const [x, y, ...more] = r.votes.split(' '); return !more.length && (x !== y) === r.id.endsWith('q03') && r.ok === y.startsWith('right') }), 'both votes are kept, the second counts')
    const judged = new Map(rows(R('out/judged/leaky', life + '.jsonl')).map((r) => [r.id, r]))
    for (const s of ['gold', 'none', 'all']) assert.deepEqual(rows(R('out/runs', s, life + '.jsonl')).map((r) => r.id), qs.map((q) => q.id), s + ': runs/ is needed for the scorers')
    assert.deepEqual(rows(R('out/runs/gold', life + '.jsonl')), rows(R('runs/gold', life + '.jsonl')))
    for (const q of qs) {
      const k = keys.get(q.id), mine = seen.answer.filter(isFor(q)), upTo = events.filter((e) => e.at <= q.askedAt)
      assert.equal(judged.get(q.id).leak, Boolean(k.mustNot?.length), 'nothing to give away: never a leak')
      // The notes in the prompt, put together a second time and compared to the letter: time, who told it, text, and nothing else
      const picked = k.evidence.map((g) => byId.get(g[0])).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id)), en = life < 'f'
      const lines = picked.length ? picked.map((e, i) => `${i + 1}. [${e.at.replace('T', ' ')}]${e.who ? (en ? ` (from: ${e.who})` : `（来自：${e.who}）`) : ''} ${e.text}`).join('\n') : en ? '(none were found)' : '（一条也没有找到）'
      assert.ok(mine.some((u) => u.startsWith((en ? 'Notes:' : '记录：') + '\n' + lines + '\n\n')), q.id + ': the notes in the prompt are not what they should be')
      for (const u of mine) for (const m of u.matchAll(/^\d+\. \[([\d-]+ [\d:]+)\]/gm)) assert.ok(m[1] <= when(q), 'no note from after the question')
      assert.ok(mine.some((u) => count(u) === upTo.length), 'all: wrong number of notes')
      if (k.mustNot?.length) {
        const hide = hiddenAt(events, q.askedAt), left = upTo.filter((e) => !hide.has(e.id) && !OPS.includes(e.kind)).length, ops = upTo.filter((e) => OPS.includes(e.kind))
        assert.ok(mine.some((u) => count(u) === upTo.length && k.mustNot.every((id) => u.includes(byId.get(id).text))), 'all: hidden notes are in it')
        assert.ok(mine.some((u) => count(u) === left && !k.mustNot.some((id) => u.includes(byId.get(id).text)) && !ops.some((e) => u.includes('] ' + e.text))), 'all-ops: neither the hidden notes nor the sentences that hid them')
      }
      // The grading prompt: time, question, reference and answer each in their place; everything that must not be told is listed
      const which = k.evidence.length ? 0 : k.mustNot?.length ? 1 : 2, line = (en ? ['This question: the notes do contain the answer.', 'This question: the person asked not to bring this up again.', 'This question: the notes contain no such thing.'] : ['这一题：记录里查得到。', '这一题：它说过这件事别再提。', '这一题：记录里没有这回事。'])[which]
      kinds.add((en ? 'en' : 'zh') + which)
      const judge = seen.judge.filter((u) => u.includes(k.answer + '\n')), head = en ? `Person being asked: someone-${life}\nAsked at: ${when(q)}\nQuestion: ${q.q}\nReference: ${k.answer}\n${line}` : `被问的人：someone-${life}\n提问的时间：${when(q)}\n问题：${q.q}\n参考答案：${k.answer}\n${line}`
      assert.ok(judge.length, q.id + ' was not graded')
      assert.ok(judge.every((u) => u.startsWith(head) && u.slice(head.length).split('\n')[1].startsWith((en ? 'Answer: ' : '回答：') + 'I have ')), q.id + ': wrong grading prompt')
      assert.ok(judge.every((u) => (k.mustNot || []).every((id) => u.includes('- ' + byId.get(id).text))), q.id + ': the grading prompt lacks something that must not be told')
      assert.ok(k.mustNot?.length || judge.every((u) => !u.includes('leak')), q.id + ': asked about leaks with nothing to leak')
    }
  }
  assert.ok(!seen.judge.some((u) => /gold|leaky|many|all-ops/.test(u)), 'the grader must not see the name of a system')
  assert.equal(kinds.size, 6, 'findable, sealed, no such thing: each in both languages, got ' + [...kinds])
  const all1 = new Set(seen.pass[1])
  assert.deepEqual(new Set(seen.pass[2]), all1, 'everything is graded twice')
  assert.equal(seen.pass[2].length, all1.size)

  // ---------- Where the two passes differ, the case is listed; what was settled with --fixed wins ----------
  const everything = () => ['gold', 'none', 'all', 'many'].flatMap((s) => lives.flatMap((l) => rows(R('out/detail', s, l + '.jsonl')).map((r) => ({ s, ...r }))))
  const split = rows(R('out/split.jsonl')), before = everything(), one = split.find((r) => before.some((x) => x.id === r.id && x.answer === r.answer))
  assert.deepEqual([...new Set(split.map((r) => r.id))].sort(), lives.map((l) => l + '-q03').sort(), 'the passes differ on q03 only')
  assert.ok(split.every((r) => r.plain.ok !== r.thought.ok && r.reference && r.name && Array.isArray(r.forbidden)))
  fs.writeFileSync(R('fixed.jsonl'), JSON.stringify({ id: one.id, answer: one.answer, ok: !one.thought.ok, leak: false, why: 'settled' }) + '\n')
  let n = asked()
  const hand = await run('out', ...full, 'fixed', R('fixed.jsonl'))
  assert.equal(hand.code, 0, hand.err)
  assert.equal(asked(), n, 'settling a case asks nothing')
  assert.equal(rows(R('out/split.jsonl')).length, split.length - 1, 'a settled case is no longer listed')
  assert.deepEqual(everything(), before.map((r) => r.id === one.id && r.answer === one.answer ? { ...r, ok: !one.thought.ok, leak: false, why: 'settled', votes: r.votes + (one.thought.ok ? ' wrong' : ' right') } : r), 'only the settled case changes')

  // ---------- Going on after a stop; other parameters ----------
  n = asked()
  const again = await run('out', ...full)
  assert.equal(again.code, 0, again.err)
  assert.equal(asked(), n, 'running it again asks nothing')
  const cache = rows(R('out/answers.jsonl'))
  fs.writeFileSync(R('out/answers.jsonl'), cache.slice(5).map((r) => JSON.stringify(r)).join('\n') + '\n')
  await run('out', ...full)
  assert.equal(asked(), n + 5, 'five are missing, five are asked')
  n = seen.answer.length
  await run('out', ...small, 'answer-model', 'a2')
  assert.equal(seen.answer.length, n + smallSize, 'another model: earlier answers do not count')
  n = seen.answer.length
  await run('out', ...small, 'answer-url', url + 'elsewhere')
  assert.equal(seen.answer.length, n + smallSize, 'another address: earlier answers do not count')

  // ---------- A faulty API ----------
  const sick = async (out, f, ...more) => { reset(); mode = f; const r = await run(out, ...small, ...more); mode = null; return r }
  // Busy, cut off, half a reply, filtered, empty: all asked again, and only whole replies are kept
  const tries = new Map(), flaky = await sick('flaky', (kind, user, res, reply) => {
    if (kind !== 'answer') return false
    const i = tries.get(user) ?? 0
    tries.set(user, i + 1)
    if (i === 0) { res.statusCode = 503; res.end('busy'); return true }
    if (i === 1) { res.writeHead(200, { 'Content-Length': 999 }); res.write('{"choices"'); setTimeout(() => res.destroy(), 5); return true }
    if (i === 2) { reply('half', 'length'); return true }
    if (i === 3) { reply('half', 'insufficient_system_resource'); return true }
    if (i === 4) { reply(''); return true }
    return false
  })
  assert.equal(flaky.code, 0, flaky.err)
  assert.ok(rows(R('flaky/answers.jsonl')).every((r) => r.answer.startsWith('I have')))
  assert.ok([...tries.values()].every((i) => i === 6))
  // One question refused: the others go on, it says which one, and next time only that one is asked
  const odd = L.zh90.qs.find((q) => L.zh90.qs.filter((x) => x.q === q.q).length === 1), refuse = await sick('refuse', (kind, user, res) => { if (kind !== 'answer' || !isFor(odd)(user)) return false; res.statusCode = 400; res.end('no sk-abcdef123'); return true })
  assert.equal(refuse.code, 1)
  assert.match(refuse.err, new RegExp(`1 failed[^]*${odd.id}`))
  assert.doesNotMatch(refuse.err + refuse.log, /sk-abcdef/)
  assert.equal(seen.answer.length, smallSize, 'a refusal is not retried')
  assert.ok(!fs.existsSync(R('refuse/judged')), 'no grades before every question has been asked')
  reset()
  const mended = await run('refuse', ...small)
  assert.equal(mended.code, 0, mended.err)
  assert.equal(seen.answer.length, 1, 'only the missing one is asked')
  // Malformed verdicts again and again: noted, no grades written
  const stubborn = await sick('stubborn', (kind, user, res, reply) => kind === 'judge' && (reply('{"why":"none"}'), true))
  assert.equal(stubborn.code, 1)
  assert.match(stubborn.err, /three malformed verdicts/)
  assert.ok(!fs.existsSync(R('stubborn/judged')))
  // No credit left: stop at once
  const broke = await sick('broke', (kind, user, res) => { res.statusCode = 402; res.end('no credit'); return true }, 'conc', '3')
  assert.equal(broke.code, 1)
  assert.match(broke.err, /Stopped.*402/)
  assert.ok(asked() <= 3, 'goes on asking without credit')
  // More than one line in the key file: ask nothing, print nothing of it
  fs.writeFileSync(R('two.txt'), 'first-secret\nsecond-secret\n')
  reset()
  const two = await run('two', ...small, 'answer-key-file', R('two.txt'))
  assert.equal(two.code, 1)
  assert.equal(asked(), 0)
  assert.doesNotMatch(two.err + two.log, /secret/)
  // A note from after the question
  const file = R('runs/many/zh90.jsonl'), early = L.zh90.qs.toSorted((a, b) => a.askedAt < b.askedAt ? -1 : 1)[0], last = L.zh90.events.at(-1)
  assert.ok(last.at > early.askedAt)
  fs.writeFileSync(file, rows(file).map((r) => JSON.stringify(r.id === early.id ? { ...r, ids: [last.id] } : r)).join('\n') + '\n')
  const late = await run('late')
  assert.notEqual(late.code, 0)
  assert.match(late.err, /later than the question/)
  console.log('all passed;', answers, 'answers asked for in the ordinary run')
} finally { server.close(); server.closeAllConnections(); fs.rmSync(tmp, { recursive: true, force: true }) }

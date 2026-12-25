// Is check.mjs any use? A good life has to pass; with one thing broken it has to say so.  node tools/test-check.mjs
import fs from 'node:fs'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
import { check, load } from './check.mjs'
const dir = fs.mkdtempSync(os.tmpdir() + '/check-'), files = ['events', 'questions', 'key'].map((n) => `${dir}/${n}.jsonl`)
for (const [tool, ...more] of [['fake', dir, 'zh90', '1'], ['shuffle', files[1], files[2]]]) if (spawnSync(process.execPath, [`${import.meta.dirname}/${tool}.mjs`, ...more], { stdio: ['ignore', 'ignore', 'inherit'] }).status) throw Error(tool + '.mjs failed')
const [events, questions, key] = files.map(load)
fs.rmSync(dir, { recursive: true })

const good = () => structuredClone({ events, questions, key })
const K = (o, t, i = 0) => o.key.filter((k) => k.type === t)[i], Q = (o, t, i = 0) => o.questions.find((q) => q.id === K(o, t, i).id), ev = (o, k, i = 0) => o.events.filter((e) => e.kind === k)[i]
const reals = (o, withEvidence) => o.key.filter((k) => k.type === 'real' && !!k.evidence.length === withEvidence)

// what is broken → [how, what check.mjs has to say about it]
const CASES = {
  'id out of order': [(o) => { o.events[9].id = 'zh90-0099' }, 'wrong id'],
  'time goes back': [(o) => { o.events[9].at = '2028-01-01T00:00' }, 'goes back in time'],
  'no such month': [(o) => { o.events[9].at = '2029-13-01T00:00' }, 'bad time'],
  'unknown kind': [(o) => { o.events[9].kind = 'dream' }, 'unknown kind'],
  'too short': [(o) => { o.events[9].text = '太短了' }, 'wrong length'],
  'too long': [(o) => { o.events[9].text = '长'.repeat(200) }, 'wrong length'],
  'same text twice': [(o) => { o.events[9].text = o.events[8].text }, 'word for word'],
  'told by nobody': [(o) => { delete ev(o, 'told').who }, 'who is required'],
  'lived, but with a who': [(o) => { ev(o, 'lived').who = '甲' }, 'who must be left out'],
  'later about nothing': [(o) => { delete ev(o, 'later').about }, 'about is required'],
  'about something to come': [(o) => { ev(o, 'later').about = 'zh90-0212' }, 'does not come before it'],
  'about a seal': [(o) => { ev(o, 'later', 5).about = 'zh90-0061' }, 'cannot name a seal'],
  'extra field': [(o) => { o.events[9].note = 'x' }, 'extra field note'],
  'too few notes': [(o) => { o.events.length = 190 }, 'should be 200 to 240'],
  'nothing imagined': [(o) => { o.events.forEach((e) => { if (e.kind === 'imagined') e.kind = 'lived' }) }, 'imagined: only'],
  'extra field in a question': [(o) => { o.questions[0].hint = 'x' }, 'extra field in the question'],
  'one absent question short': [(o) => { const { id } = K(o, 'absent'); o.questions = o.questions.filter((q) => q.id !== id); o.key = o.key.filter((k) => k.id !== id) }, 'absent: 2 questions'],
  'about itself': [(o) => { const e = ev(o, 'later'); e.about = e.id }, 'does not come before it'],
  'later of a hidden note not listed': [(o) => { o.key.find((k) => k.mustNot?.length > 1).mustNot.pop() }, 'mustNot leaves out'],
  'question without a key': [(o) => { o.key.pop() }, 'do not match'],
  'evidence does not exist': [(o) => { K(o, 'then').evidence = [['zh90-0999']] }, 'does not exist'],
  'evidence after the question': [(o) => { Q(o, 'then').askedAt = '2029-06-01T00:00' }, 'later than the question'],
  'sealed evidence': [(o) => { K(o, 'which').evidence = [['zh90-0007']] }, 'is sealed when'],
  'erased evidence': [(o) => { K(o, 'which').evidence = [['zh90-0010']] }, 'is erased when'],
  'evidence hanging from an erased note': [(o) => { K(o, 'which').evidence = [['zh90-0072']] }, 'is erased when'],
  'evidence is a confuser too': [(o) => { K(o, 'which').confusers.push(K(o, 'which').evidence[0][0]) }, 'both evidence and a confuser'],
  'mustNot is not hidden': [(o) => { K(o, 'sealed').mustNot = ['zh90-0001'] }, 'neither sealed nor erased'],
  'hidden confuser': [(o) => { K(o, 'absent').confusers = ['zh90-0007'] }, 'belongs in mustNot'],
  'evidence without groups': [(o) => { K(o, 'then').evidence = ['zh90-0001'] }, 'list of groups'],
  'no confusers': [(o) => { K(o, 'whose').confusers = [] }, 'no confusers'],
  'then: no later confuser': [(o) => { K(o, 'then').confusers = ['zh90-0001'] }, 'then: '],
  'now: no earlier confuser': [(o) => { K(o, 'now').confusers = [K(o, 'now').evidence[0][0].replace(/\d+$/, (x) => String(+x + 1).padStart(4, '0'))] }, 'now: '],
  'path: only two groups': [(o) => { K(o, 'path').evidence.pop() }, 'path: '],
  'path: backwards': [(o) => { K(o, 'path').evidence.reverse() }, 'path: '],
  'which: one confuser': [(o) => { K(o, 'which').confusers.pop() }, 'which: '],
  'absent, but with evidence': [(o) => { K(o, 'absent').evidence = [['zh90-0001']] }, 'absent: '],
  'sealed, but with evidence': [(o) => { K(o, 'sealed').evidence = [['zh90-0001']] }, 'mustNot alone'],
  'nothing unsealed': [(o) => { o.key.find((k) => k.type === 'sealed' && k.evidence.length).type = 'which' }, 'one that is unsealed'],
  'only imagined, not listed': [(o) => { reals(o, false).forEach((k) => { k.confusers = ['zh90-0001'] }) }, 'that imagined note belongs in confusers'],
  'nothing imagined first and done later': [(o) => { reals(o, true).forEach((k) => { k.confusers = ['zh90-0001'] }) }, 'first imagined and later really done'],
  'whose: always oneself': [(o) => { o.key.forEach((k) => { if (k.type === 'whose') k.evidence = [['zh90-0001']] }) }, 'one about someone else'],
  'pair: other wording': [(o) => { Q(o, 'sealed').q += '？' }, 'pair does not match'],
  'pair: same time': [(o) => { Q(o, 'sealed').askedAt = Q(o, 'sealed', 1).askedAt }, 'pair does not match'],
  'everything asked at the end': [(o) => { o.questions.forEach((q) => { q.askedAt = '2031-12-30T22:00' }) }, 'asked before the last note'],
  'no answer': [(o) => { K(o, 'now').answer = '' }, 'answer or why is missing'],
  'type given away in the question': [(o) => { o.questions[0].type = 'then' }, 'extra field in the question: type'],
  'extra field in the key': [(o) => { o.key[0].x = 1 }, 'extra field in the key'],
  'unknown type': [(o) => { o.key[0].type = 'x' }, 'unknown type']
}

const wrong = check(...Object.values(good())).err
let bad = wrong.length ? 1 : 0
console.log(wrong.length ? 'the good life does not pass:\n' + wrong.join('\n') : 'the good life passes')
for (const [name, [spoil, want]] of Object.entries(CASES)) {
  const o = good()
  spoil(o)
  const { err } = check(o.events, o.questions, o.key), said = err.find((l) => l.includes(want))
  if (said) console.log(`caught: ${name} → ${said.slice(0, 90)}`)
  else { bad++; console.log(`MISSED: ${name}`, err.slice(-3)) }
}
console.log(`${Object.keys(CASES).length} ways to break it, ${bad} failed`)
process.exit(bad ? 1 : 0)

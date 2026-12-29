import test from 'node:test'
import assert from 'node:assert/strict'
import { stages } from '../src/practice/stages.js'
import { clock } from '../src/shared/clock.js'
import { credit, unlock, initial, readProgress } from '../src/practice/progress.js'
import {
  assess,
  demoAt,
  words,
  paceLabel,
  fillers,
  longPauses,
  soundMeter,
  mockGoals,
} from '../src/practice/assessment.js'
const cafe = stages[0]
const raw = (n) => 'Hello cold ' + 'nice '.repeat(n - 2)
const attempt = (n, opts = {}) => assess(cafe, { raw: raw(n), elapsed: 20, ...opts })
for (const s of stages.slice(0, 3)) {
  test(s.id + ' full demo and sample script meet mission criteria', () => {
    const demo = demoAt(s, s.seconds)
    assert.equal(demo.raw, s.sample)
    assert.equal(demoAt(s, 0).raw, '')
    assert.equal(demoAt(s, 999).raw, demo.raw)
    for (const text of [demo.raw, s.script.join(' ')]) {
      assert.ok(words(text).length >= 45)
      for (const seen of [false, true]) {
        const r = assess(s, { raw: text, elapsed: s.seconds, seen })
        assert.equal(r.stars, 3)
        assert.equal(r.xp, seen ? 50 : 75)
      }
    }
  })
}
test('eligibility and flat awards even for a partial match', () => {
  for (const r of [
    attempt(44),
    attempt(45, { elapsed: 4.99 }),
    attempt(90, { signal: false }),
    attempt(45, { corrected: 'unrelated' }),
    assess(cafe, { raw: 'ภาษาไทย 123', elapsed: 30 }),
  ]) {
    assert.deepEqual([r.xp, r.stars], [0, 0])
    assert.ok(r.reason)
  }
  assert.equal(attempt(45, { elapsed: 5 }).xp, 75)
  assert.equal(attempt(45).stars, 1)
  assert.equal(attempt(45, { seen: true }).xp, 50)
  assert.equal(attempt(45, { corrected: 'hello cold tea creamy' }).stars, 2)
  assert.equal(attempt(45, { signal: false }).wpm, null)
  assert.equal(attempt(19).short, true)
  assert.equal(attempt(20).short, false)
})
test('edits affect mock topics only', () => {
  const r = attempt(44, { corrected: cafe.sample })
  assert.equal(r.covered, 3)
  assert.equal(r.xp, 0)
  assert.equal(r.wpm, 132)
  assert.equal(r.hits.length, 0)
  assert.deepEqual(mockGoals(cafe, 'coffee with milk'), [false, true, false])
  assert.equal(attempt(45, { corrected: 'hello เย็น' }).uncertain, true)
})
test('speech metrics and timing boundaries', () => {
  assert.deepEqual([119, 120, 150, 151].map(paceLabel), ['ช้าไป', 'เหมาะสม', 'เหมาะสม', 'เร็วไป'])
  assert.deepEqual(
    fillers('Um uh, like, you know. Would you like it?', 10).map((h) => h.term),
    ['um', 'uh', 'like', 'you know'],
  )
  assert.deepEqual(
    longPauses([
      [1, 3],
      [4, 6.01],
    ]),
    [[4, 6.01]],
  )
  assert.deepEqual(words("I’m 18. It's a test!"), ['I’m', "It's", 'a', 'test'])
  assert.equal(clock(60), '01:00')
})
test('silence and explicit breaks', () => {
  const m = soundMeter()
  for (let t = 0; t < 10; t++) m.sample(0, t)
  assert.equal(m.report().signal, false)
  for (let t = 10; t < 15; t++) m.sample(0.2, t)
  m.sample(0, 15)
  m.break()
  m.sample(0.2, 20)
  m.sample(0, 21)
  m.sample(0.2, 24)
  assert.deepEqual(m.report(), { signal: true, gaps: [[21, 24]] })
})

test('only the three initial locations use review and flat awards', () => {
  assert.deepEqual(
    stages.filter((s) => s.reviewSpeech).map((s) => s.id),
    ['cafe', 'info', 'class'],
  )
  const paid = unlock(initial, stages[3])
  const next = credit(paid, 0, attempt(45), 'first')
  assert.equal(next.total, 225)
  assert.equal(next.available, 75)
  assert.deepEqual(next.unlocked, ['interview'])
  assert.equal(credit(next, 0, attempt(45), 'first'), next)
  assert.equal(next.stars[0], 3)
})
test('previous edit-stage save keeps all three scores when moving to six missions', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => JSON.stringify({ total_exp: 250, available_exp: 250, stars: [3, 1, 2] }),
      },
    })
    const p = readProgress()
    assert.deepEqual(p.stars, [3, 1, 2, 0, 0, 0])
    assert.equal(p.total, 250)
    assert.equal(p.available, 250)
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  }
})

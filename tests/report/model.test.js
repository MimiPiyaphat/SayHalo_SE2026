import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate } from '../../src/presentation/report/model.js'

const sample = { wordCount: 420, seconds: 180, fillers: [], pauses: [] }
const run = overrides => evaluate({ ...sample, ...overrides })

test('US-06: 420 words over three minutes produces 140 WPM', () => {
  const report = run({})
  assert.equal(report.wpm, 140)
  assert.equal(report.pace, 'เหมาะสม')
})

for (const [rate, label] of [[119, 'ช้าไป'], [120, 'เหมาะสม'], [150, 'เหมาะสม'], [151, 'เร็วไป']]) {
  test('US-06: pace at ' + rate + ' WPM', () => {
    const result = run({ wordCount: rate, seconds: 60 })
    assert.equal(result.wpm, rate)
    assert.equal(result.pace, label)
  })
}

test('US-06: silence or invalid session length cannot produce a WPM score', () => {
  assert.equal(run({ wordCount: 0 }).wpm, null)
  for (const seconds of [0, -1, NaN, Infinity, null, undefined]) {
    assert.equal(run({ seconds }).wpm, null, 'duration ' + String(seconds))
  }
})

test('US-07: retain all three um and two like occurrences with exact timestamps', () => {
  const fillers = ['um', 'like', 'um', 'um', 'like'].map((term, i) => ({ term, at: i * 12.5 }))
  const result = run({ fillers })
  assert.deepEqual(result.fillers.map(({ term, at }) => ({ term, at })), fillers)
})

test('US-07: no fillers and no pauses produce empty event lists', () => {
  const result = run({ wordCount: 20 })
  assert.deepEqual(result.fillers, [])
  assert.deepEqual(result.pauses, [])
})

test('US-07: reject malformed or out-of-session filler events', () => {
  const fillers = [null, {}, { term: ' ', at: 1 }, { term: 'um', at: -1 },
    { term: 'um', at: NaN }, { term: 'like', at: 181 }, { term: 'um', at: 9 }]
  assert.deepEqual(run({ fillers }).fillers.map(event => event.at), [9])
})

test('US-08: 00:42–00:44.8 counts once, exactly 2.0s and less do not count', () => {
  const pauses = [{ start: 8, end: 9.9 }, { start: 10, end: 12 }, { start: 42, end: 44.8 }]
  assert.deepEqual(run({ pauses }).pauses.map(({ start, end }) => [start, end]), [[42, 44.8]])
})

test('US-08: ignore malformed, reversed, and out-of-session intervals', () => {
  const pauses = [null, {}, { start: -1, end: 4 }, { start: 10, end: 6 },
    { start: 10, end: NaN }, { start: 50, end: Infinity }, { start: 168, end: 181 }]
  assert.deepEqual(run({ pauses }).pauses, [])
})

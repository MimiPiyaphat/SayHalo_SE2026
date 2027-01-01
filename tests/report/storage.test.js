import test from 'node:test'
import assert from 'node:assert/strict'
import { summary } from '../../src/presentation/report/model.js'
import { historyRows, saveRound, removeRound } from '../../src/presentation/report/storage.js'

const session = {
  id: 'test-a', mock: true, date: '2027-01-01', title: 'First year',
  wordCount: 420, seconds: 180, fillers: [{ at: 10, term: 'um' }],
  pauses: [{ start: 0, end: 2 }, { start: 42, end: 44.8 }],
  camera: { gaze: 82, posture: 'private' }, transcript: 'private', audio: 'private',
  before: 'private', after: 'private', video: 'private', clarity: 'private',
}
const row = {
  id: 'test-a', mock: true, date: '2027-01-01', title: 'First year',
  seconds: 180, wpm: 140, fillers: 1, pauses: 1, gaze: 82,
}

function storage(t, initial) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  let value = initial
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => value, setItem: (_, data) => { value = data },
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  return () => value
}

test('S-16a summary contains only dashboard fields, without raw text, media or timed events', t => {
  const read = storage(t)
  assert.deepEqual(summary(session), row)
  assert.equal('gaze' in summary({ ...session, camera: null }), false)
  saveRound(summary(session))
  assert.deepEqual(JSON.parse(read()), [row])
})

test('repeat saves are idempotent; same-title sessions have independent IDs', t => {
  storage(t)
  const next = { ...row, id: 'test-b' }
  saveRound(row)
  saveRound(row)
  saveRound(next)
  removeRound('missing')
  assert.deepEqual(historyRows(), [row, next])
  removeRound(row.id)
  assert.deepEqual(historyRows(), [next])
  removeRound(next.id)
  assert.deepEqual(historyRows(), [])
})

test('malformed storage, invalid rows and non-demo writes do not enter history', t => {
  storage(t, '{bad')
  assert.deepEqual(historyRows(), [])
  for (const change of [{ mock: false }, { id: ' ' }, { wpm: null }, { seconds: 0 }, { gaze: 101 }, { fillers: -1 }]) {
    assert.throws(() => saveRound({ ...row, ...change }))
  }
  saveRound(row)
  assert.deepEqual(historyRows(), [row])
})

test('reading mixed history preserves only valid demo summaries', t => {
  storage(t, JSON.stringify([null, {}, row, { ...row, pauses: -1 }]))
  assert.deepEqual(historyRows(), [row])
})

test('storage denial does not crash history or silently claim success on writes', t => {
  storage(t)
  globalThis.localStorage.getItem = globalThis.localStorage.setItem = () => { throw Error('denied') }
  assert.deepEqual(historyRows(), [])
  assert.throws(() => saveRound(row), /denied/)
  assert.throws(() => removeRound(row.id), /denied/)
})

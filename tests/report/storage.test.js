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

function storage(t, initial = null) {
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

test('invalid rows and non-demo writes do not enter history', t => {
  storage(t)
  for (const change of [{ mock: false }, { id: ' ' }, { wpm: null }, { seconds: 0 }, { gaze: 101 }, { fillers: -1 }]) {
    assert.throws(() => saveRound({ ...row, ...change }))
  }
  saveRound(row)
  assert.deepEqual(historyRows(), [row])
})

for (const [name, raw] of [
  ['empty string', ''], ['malformed JSON', '{bad'], ['object', '{}'], ['null', 'null'],
  ['mixed rows', JSON.stringify([row, { ...row, wpm: -1 }])],
]) {
  test(`preserve ${name} without writing on save or remove`, t => {
    const read = storage(t, raw)
    const write = t.mock.method(globalThis.localStorage, 'setItem')
    assert.throws(() => saveRound({ ...row, id: 'test-b' }))
    assert.throws(() => removeRound(row.id))
    assert.equal(write.mock.callCount(), 0)
    assert.equal(read(), raw)
  })
}

test('read failure with writable storage cannot overwrite existing rounds', t => {
  const raw = JSON.stringify([row])
  const read = storage(t, raw)
  const write = t.mock.method(globalThis.localStorage, 'setItem')
  globalThis.localStorage.getItem = () => { throw Error('read blocked') }
  assert.deepEqual(historyRows(), [])
  assert.throws(() => saveRound({ ...row, id: 'test-b' }), /read blocked/)
  assert.throws(() => removeRound(row.id), /read blocked/)
  assert.equal(write.mock.callCount(), 0)
  assert.equal(read(), raw)
})

test('quota failure is reported, duplicate saves and missing deletes skip writes', t => {
  const raw = JSON.stringify([row])
  const read = storage(t, raw)
  globalThis.localStorage.setItem = () => { throw Error('quota exceeded') }
  saveRound(row)
  removeRound('missing')
  assert.throws(() => saveRound({ ...row, id: 'test-b' }), /quota exceeded/)
  assert.throws(() => removeRound(row.id), /quota exceeded/)
  assert.equal(read(), raw)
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

import test from 'node:test'
import assert from 'node:assert/strict'
import { access, unlock, stages, initial, credit, readProgress } from './stages.js'
import { startSession, recordingError, cueIndex } from './recordingSession.js'

function reload(t, data) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => JSON.stringify(data) },
  })
  t.after(() =>
    old ? Object.defineProperty(globalThis, 'localStorage', old) : delete globalThis.localStorage,
  )
  return readProgress()
}

for (const [index, cost] of [150, 300, 500].entries()) {
  const stage = stages[index + 3]
  test(stage.title + ' needs one more EXP, accepts exact balance only once', (t) => {
    const low = { ...initial, total: cost - 1, available: cost - 1 }
    assert.equal(access(low, stage).missing, 1)
    assert.equal(unlock(low, stage), low)
    const p = unlock({ ...initial, total: cost, available: cost }, stage)
    assert.equal(p.available, 0)
    assert.equal(p.total, cost)
    assert.equal(access(p, stage).locked, false)
    assert.equal(unlock(p, stage), p)
    assert.deepEqual(reload(t, p), p)
    const next = credit(p, index + 3, { stars: 3, xp: 75 }, 'new')
    assert.equal(next.available, 75)
    assert.equal(next.stars[index + 3], 3)
    assert.deepEqual(next.unlocked, p.unlocked)
  })
}
test('legacy progress retains rewards', (t) => {
  assert.deepEqual(reload(t, { total: 150, stars: [3, 2, 0], last: null }), initial)
})
for (const camera of [false, true]) {
  test('continuous recording with camera ' + camera, async () => {
    let now = 100,
      stops = 0,
      tracks = 0
    const audio = new Blob(['mock'])
    const stream = camera ? { getTracks: () => [{ stop: () => tracks++ }] } : null
    const session = await startSession(
      stream,
      async () => ({
        start() {},
        stop: async () => {
          stops++
          return audio
        },
      }),
      () => now,
    )
    now += 5000
    const result = await session.finish()
    assert.equal(await session.finish(), result)
    assert.deepEqual(result, { audio, durationSeconds: 5 })
    assert.equal(stops, 1)
    assert.equal(tracks, Number(camera))
    assert.equal(recordingError(result), undefined)
    assert.ok(recordingError({ ...result, durationSeconds: 4 }))
    assert.ok(recordingError({ ...result, audio: null }))
  })
}
test('mic failure releases camera', async () => {
  let closed = false
  await assert.rejects(
    startSession({ getTracks: () => [{ stop: () => (closed = true) }] }, async () => {
      throw Error('denied')
    }),
  )
  assert.ok(closed)
})
test('cue timing scales with presentation target', () => {
  for (const target of [60, 180, 300, 600])
    assert.deepEqual(
      [0, 0.15, 0.85, 1.1].map((x) => cueIndex(x * target, target)),
      [0, 1, 2, 2],
    )
})

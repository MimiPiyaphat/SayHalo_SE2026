import test from 'node:test'
import assert from 'node:assert/strict'
import { startSession, recordingError, cueIndex } from '../src/presentation/recordingSession.js'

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

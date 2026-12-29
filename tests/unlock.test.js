import test from 'node:test'
import assert from 'node:assert/strict'
import { access, unlock, initial, credit, readProgress } from '../src/practice/progress.js'
import { stages } from '../src/practice/stages.js'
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

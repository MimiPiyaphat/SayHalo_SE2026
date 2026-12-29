import test from 'node:test'
import assert from 'node:assert/strict'
import {
  award,
  credit,
  initial,
  level,
  readProgress,
  storageKey,
} from '../src/practice/progress.js'
import { stages } from '../src/practice/stages.js'

for (const [index, s] of stages.entries()) {
  test(s.title + ' has a line for every goal and both reward modes', () => {
    assert.equal(s.goals.length, 3)
    assert.equal(s.script.length, s.goals.length)
    for (let n = 0; n <= 3; n++) {
      const checked = s.goals.map((_, i) => i < n)
      assert.equal(award(checked, false, true).xp, 25 * n)
      assert.equal(award(checked, true, true).xp, [0, 17, 33, 50][n])
      assert.equal(award(checked, false, false).xp, 0)
      const earned = award(checked, true, true)
      const saved = credit(initial, index, earned, 'round-1')
      assert.equal(saved.stars[index], Math.max(initial.stars[index], n))
      assert.equal(credit(saved, index, earned, 'round-1').total, 150 + earned.xp)
    }
  })
}
test('progress persists across rounds, handles invalid data and levels up at 300', () => {
  const full = award([true, true, true], false, true)
  const p = credit(credit(initial, 0, full, 'a'), 1, full, 'b')
  assert.equal(level(p.total), 4)
  try {
    globalThis.localStorage = { getItem: (key) => (key === storageKey ? JSON.stringify(p) : null) }
    assert.deepEqual(readProgress(), p)
    globalThis.localStorage.getItem = () => '{'
    assert.deepEqual(readProgress(), initial)
  } finally {
    delete globalThis.localStorage
  }
})

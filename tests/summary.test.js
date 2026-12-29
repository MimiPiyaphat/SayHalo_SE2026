import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { award, credit, initial, unlock } from '../src/practice/progress.js'
import { stages } from '../src/practice/stages.js'

test('summary shows spendable EXP separately from level progress after unlocking', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { default: Summary } = await vite.ssrLoadModule('/src/practice/Summary.jsx')
  const stage = stages[3]
  const checked = [true, true, true]
  const reward = award(checked, false, true)
  const progress = credit(unlock(initial, stage), 3, reward, 'interview-round')
  const html = renderToStaticMarkup(createElement(Summary, {
    s: stage,
    progress,
    saved: true,
    result: { ...reward, checked, eligible: true, elapsed: 90 },
  }))
  const line = html.match(/Level [^<]+/)?.[0]
  assert.equal(line, 'Level 3 • 225 / 300 EXP (Available 75 EXP)')
})

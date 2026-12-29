import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { credit, initial, unlock } from '../src/practice/progress.js'
import { assess, demoAt } from '../src/practice/assessment.js'
import { stages } from '../src/practice/stages.js'

test('paid missions use speech review and show spendable EXP after unlocking', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const load = async (name) => (await vite.ssrLoadModule('/src/practice/' + name + '.jsx')).default
  const Practice = await load('Practice')
  const RecordingReady = await load('RecordingReady')
  const Speaking = await load('Speaking')
  const Review = await load('Review')
  const PracticeReport = await load('PracticeReport')

  for (const [index, s] of stages.entries()) {
    if (!s.cost) continue
    await t.test(s.id, () => {
      const render = (component, props) => renderToStaticMarkup(createElement(component, { s, ...props }))
      const paid = unlock({ ...initial, total: s.cost, available: s.cost }, s)
      assert.match(render(Practice, { index, progress: paid }), /คำช่วยจำ/)
      assert.match(render(RecordingReady, { ready: { mic: true } }), /เริ่มฝึกด้วยไมค์จำลอง/)
      const speaking = render(Speaking, { round: { keywords: ['checkpoint'] } })
      assert.match(speaking, /checkpoint/)
      assert.doesNotMatch(speaking, /class="panel checklist"/)
      const attempt = { ...demoAt(s, s.seconds), elapsed: s.seconds, signal: true }
      assert.match(render(Review, { attempt }), /ดูผลวิเคราะห์/)
      const result = assess(s, attempt)
      const progress = credit(paid, index, result, 'first')
      const html = render(PracticeReport, { progress, saved: true, result })
      assert.ok(html.includes(s.success))
      assert.ok(html.includes(s.topic))
      assert.ok(html.includes(s.hint))
      assert.ok(html.includes(s.revision))
      assert.ok(html.includes((s.cost + 75) % 300 + ' / 300 EXP (Available 75 EXP)'))
      if (s.id === 'interview') assert.ok(html.includes('Level 3 • 225 / 300 EXP'))
    })
  }
})

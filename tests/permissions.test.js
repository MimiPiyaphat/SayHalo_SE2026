import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('device consent starts unchecked and mock previews have no media elements', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { PermissionProvider, CameraPreview } = await vite.ssrLoadModule('/src/shared/Permissions.jsx')
  const { default: Checkpoint } = await vite.ssrLoadModule('/src/presentation/Checkpoint.jsx')
  const prompt = renderToStaticMarkup(createElement(PermissionProvider))
  assert.equal(prompt.match(/type="checkbox"/g)?.length, 2)
  assert.doesNotMatch(prompt, / checked/)
  assert.match(prompt, /ข้ามและฝึกโดยไม่ให้สิทธิ์/)
  const preview = renderToStaticMarkup(createElement(CameraPreview))
  const checkpoint = renderToStaticMarkup(createElement(Checkpoint, {
    result: { audio: null, mock: true, durationSeconds: 8 },
  }))
  assert.match(preview, /ภาพกล้องจำลอง/)
  assert.match(checkpoint, /00:08/)
  assert.doesNotMatch(preview + checkpoint, /<(audio|video)\b/)
})

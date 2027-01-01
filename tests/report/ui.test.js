import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { transformSync } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as clock from '../../src/shared/clock.js'
import * as model from '../../src/presentation/report/model.js'

// Compile the local JSX in memory. Event tests inject scoped dependencies,
// leaving the real browser globals, React hooks and storage untouched.
const file = new URL('../../src/presentation/report/Report.jsx', import.meta.url)
const { code } = transformSync(readFileSync(file, 'utf8'), { loader: 'jsx', format: 'cjs' })
const load = new Function('require', 'module', 'location', code)
const icons = createRequire(import.meta.url)('lucide-react')
function component({ react = React, saveRound, assign } = {}) {
  const modules = {
    react, 'lucide-react': icons, '../../shared/clock.js': clock,
    './model.js': model, './storage.js': { saveRound }, '../../styles/report.css': {},
  }
  const mod = {}
  load(id => {
    assert.ok(Object.hasOwn(modules, id), id)
    return modules[id]
  }, mod, { assign })
  return mod.exports.default
}

const Report = component()
const base = {
  mock: true, id: 'demo', date: '2027-01-01', title: 'My topic',
  wordCount: 405, seconds: 180, fillers: [], pauses: [],
}
const fillers = [{ at: 1.25, term: 'um' }, { at: 62, term: 'like' }, { at: 100.75, term: 'um' }]
const pauses = [{ start: 59.75, end: 62.5 }, { start: 103, end: 106.1 }]
const render = (changes = {}) => renderToStaticMarkup(
  React.createElement(Report, { input: { ...base, ...changes } })
)
function contains(html, ...parts) {
  for (const part of parts) assert.ok(html.includes(part), 'Missing ' + part)
}
function excludes(html, ...parts) {
  for (const part of parts) assert.ok(!html.includes(part), 'Unexpected ' + part)
}

test('summary, collapsed panels and exact timing of repeated words and pauses', () => {
  const html = render({ fillers, pauses, uncertain: true, camera: { gaze: 82, posture: 'balanced' },
    clarity: 'clear example', relevance: 'relevant example', sections: ['Intro', 'Body'],
    points: ['a'], missing: ['b', 'c'], before: 'original', after: 'improved' })
  contains(html, '<main class="s15">', 'aria-label="ย้อนกลับ"', '<h1>ผลการพรีเซนต์</h1>',
    'class="topic"', '<h2>My topic</h2>', 'ข้อมูลจำลอง • ไม่มีการวิเคราะห์เสียงหรือภาพจริง',
    'class="metrics"', '<b>135</b>WPM', '<b>3</b>คำฟุ่มเฟือย', '<b>2</b>หยุดนาน',
    'class="advice"', 'class="notice"', 'บางช่วงอาจถอดเสียงคลาดเคลื่อน',
    'พูดเฉลี่ย 135 คำต่อนาที (WPM) อยู่ในช่วงเป้าหมาย 120–150 คำต่อนาที',
    '“um” 2 ครั้ง<br/>พบที่ 00:01.25, 01:40.75', '“like” 1 ครั้ง<br/>พบที่ 01:02',
    'เริ่มที่ 00:59.75 หยุดนาน 2.75 วินาที', 'เริ่มที่ 01:43 หยุดนาน 3.1 วินาที',
    'ความชัดเจน (Clarity)', 'clear example', 'ความตรงประเด็น (Relevance)', 'relevant example',
    'โครงสร้าง &amp; Key Points', 'Intro</em>', 'Body</em>', 'ครบ 1/3 ประเด็น (ขาด b, c)',
    'สัดส่วนมองกล้อง 82% • balanced', 'ตัวอย่างปรับประโยค', 'lang="en">พูดเดิม “original”',
    'class="improved" lang="en">แนะนำ “improved”', 'แทนคำว่า “um”',
    'จดคำแรกของประเด็นถัดไป', 'ซ้อมอีกครั้ง', 'บันทึกผล')
  excludes(html, '× 60', '÷', 'ปัดเป็นจำนวนเต็ม')
  assert.equal(html.match(/00:01\.25/g).length, 1)
  assert.equal(html.match(/00:59\.75/g).length, 1)
  assert.deepEqual([...html.matchAll(/<details><summary>(.*?)<\/summary>/g)].map(m => m[1]),
    ['วิเคราะห์การพูด', 'กล้องและภาษากาย', 'คำแนะนำเพิ่มเติม'])
  excludes(html, 'role="alert"', 'ไม่มีคำแนะนำเพิ่มเติม', 'ไม่พบคำฟุ่มเฟือย', 'ไม่พบช่วงหยุดยาว')
})

for (const [wordCount, comparison, advice] of [
  [119, 'ช้ากว่า', 'ลองพูดวลีที่มีใจความเดียวกันให้ต่อเนื่องขึ้น'],
  [120, 'อยู่ใน', 'รักษาจังหวะเดิม แล้วลองเน้นคำสำคัญในแต่ละประโยค'],
  [150, 'อยู่ใน', 'รักษาจังหวะเดิม แล้วลองเน้นคำสำคัญในแต่ละประโยค'],
  [151, 'เร็วกว่า', 'ลองพูดช้าลง โดยแบ่งประโยคยาวเป็นวลีสั้น ๆ'],
]) {
  test('exact advice at ' + wordCount + ' WPM', () => {
    contains(render({ wordCount, seconds: 60 }), '</h2>' + advice + '</section>',
      'พูดเฉลี่ย ' + wordCount + ' คำต่อนาที (WPM) ' + comparison + 'ช่วงเป้าหมาย 120–150 คำต่อนาที')
  })
}

test('no speech hides metrics and saving, non-demo speech hides only demo actions', () => {
  const empty = render({ wordCount: 0 })
  contains(empty, 'role="alert">ไม่พบเสียงพูดภาษาอังกฤษชัดเจน', 'ซ้อมอีกครั้ง')
  excludes(empty, 'บันทึกผล', 'class="metrics"', '<details>')
  const real = render({ mock: false })
  contains(real, '<b>135</b>', 'ซ้อมอีกครั้ง')
  excludes(real, 'ข้อมูลจำลอง', 'บันทึกผล', 'role="alert"')
})

test('optional information and suggestions are independently conditional', () => {
  const none = 'ไม่มีคำแนะนำเพิ่มเติมในรอบนี้'
  for (const input of [{}, { before: 'old' }, { after: 'new' }]) {
    const html = render(input)
    contains(html, none, 'ไม่พบคำฟุ่มเฟือย', 'ไม่พบช่วงหยุดยาว')
    excludes(html, 'ตัวอย่างปรับประโยค', 'กล้องและภาษากาย', 'Clarity', 'Relevance', 'Key Points',
      'บางช่วงอาจถอดเสียง', 'จดคำแรก', 'แทนคำว่า', 'role="alert"')
  }
  contains(render({ fillers }), 'แทนคำว่า', 'ไม่พบช่วงหยุดยาว')
  excludes(render({ fillers }), none, 'จดคำแรก')
  contains(render({ pauses }), 'จดคำแรก', 'ไม่พบคำฟุ่มเฟือย')
  excludes(render({ pauses }), none, 'แทนคำว่า')
  excludes(render({ before: 'old', after: 'new' }), none)
  const sections = ['Intro']
  for (const extra of [{}, { points: ['a'] }, { missing: ['b'] }]) {
    excludes(render({ sections, ...extra }), 'ครบ ', '(ขาด ')
  }
  const complete = render({ sections, points: ['a'], missing: [] })
  contains(complete, 'ครบ 1/1 ประเด็น')
  excludes(complete, '(ขาด ')
})

// Native element callbacks can be exercised without mounting a DOM.
function events(fail) {
  const calls = []
  let error
  const View = component({
    react: { ...React, useState: initial => [error ?? initial, value => { error = value }] },
    saveRound(row) {
      calls.push(row)
      if (fail) throw new Error('quota')
    },
    assign(path) { calls.push(path) },
  })
  const view = () => View({ input: { ...base, transcript: 'private' },
    back: () => calls.push('back'), retry: () => calls.push('retry') })
  const buttons = []
  function collect(element) {
    if (!React.isValidElement(element)) return
    if (element.type === 'button') buttons.push(element.props.onClick)
    React.Children.forEach(element.props.children, collect)
  }
  collect(view())
  assert.equal(buttons.length, 3)
  return { calls, buttons, html: () => renderToStaticMarkup(view()) }
}

test('back and retry invoke callbacks, save passes summary before dashboard navigation', () => {
  const { calls, buttons: [back, retry, save], html } = events(false)
  back()
  retry()
  assert.deepEqual(calls, ['back', 'retry'])
  save()
  assert.deepEqual(calls, ['back', 'retry', model.summary(base), './s16a.html'])
  excludes(html(), 'role="alert"')
})

test('failed save reveals an alert and does not navigate', () => {
  const { calls, buttons, html } = events(true)
  excludes(html(), 'role="alert"')
  buttons[2]()
  assert.deepEqual(calls, [model.summary(base)])
  contains(html(), 'role="alert">บันทึกไม่ได้', 'ซ้อมอีกครั้ง', 'บันทึกผล')
})

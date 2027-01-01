// S-14 supplies original word count and timed events, independently of edited feedback.
export function evaluate(input = {}) {
  const { wordCount, seconds } = input
  const valid = Number.isSafeInteger(wordCount) && wordCount > 0 &&
    Number.isFinite(seconds) && seconds > 0 && Number.isFinite(wordCount * 60 / seconds)
  const wpm = valid ? Math.round(wordCount * 60 / seconds) : null
  const inside = t => Number.isFinite(t) && t >= 0 && t <= seconds
  const fillers = valid && Array.isArray(input.fillers) ? input.fillers.filter(f =>
    f && typeof f.term === 'string' && f.term.trim() && inside(f.at) && f.at < seconds) : []
  const pauses = valid && Array.isArray(input.pauses) ? input.pauses.filter(p =>
    p && inside(p.start) && inside(p.end) && p.end - p.start > 2 + 1e-8) : []
  return { wpm, pace: wpm === null ? '' : wpm < 120 ? 'ช้าไป' : wpm > 150 ? 'เร็วไป' : 'เหมาะสม', fillers, pauses }
}

export function summary(input) {
  const { wpm, fillers, pauses } = evaluate(input)
  return {
    id: input.id, title: input.title, date: input.date, mock: input.mock,
    seconds: input.seconds, wpm, fillers: fillers.length, pauses: pauses.length,
    ...(input.camera && { gaze: input.camera.gaze }),
  }
}

const key = 'sayhalo.presentation.reports.v1'
const valid = r => r && [r.id, r.title, r.date].every(v => typeof v === 'string' && v.trim()) &&
  r.mock === true && [r.seconds,r.wpm,r.fillers,r.pauses].every(v => Number.isSafeInteger(v) && v >= 0) &&
  r.seconds > 0 && (r.gaze == null || (Number.isFinite(r.gaze) && r.gaze >= 0 && r.gaze <= 100))

export function historyRows() {
  try {
    const rows = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(rows) ? rows.filter(valid) : []
  } catch { return [] }
}

export function removeRound(id) {
  localStorage.setItem(key, JSON.stringify(historyRows().filter(r => r.id !== id)))
}

export function saveRound(row) {
  if (!valid(row)) throw new Error('Invalid demo summary')
  const rows = historyRows()
  if (!rows.some(r => r.id === row.id)) localStorage.setItem(key, JSON.stringify([...rows, row]))
}

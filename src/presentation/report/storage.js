const key = 'sayhalo.presentation.reports.v1'
const valid = r => r && [r.id, r.title, r.date].every(v => typeof v === 'string' && v.trim()) &&
  r.mock === true && [r.seconds,r.wpm,r.fillers,r.pauses].every(v => Number.isSafeInteger(v) && v >= 0) &&
  r.seconds > 0 && (r.gaze == null || (Number.isFinite(r.gaze) && r.gaze >= 0 && r.gaze <= 100))

function readHistory() {
  const raw = localStorage.getItem(key)
  const rows = raw === null ? [] : JSON.parse(raw)
  if (!Array.isArray(rows)) throw new Error('Invalid report history')
  return rows
}

// Display can tolerate missing rows. Mutations must preserve the entire history.
export function historyRows() {
  try {
    return readHistory().filter(valid)
  } catch { return [] }
}

function historyForUpdate() {
  const rows = readHistory()
  if (!rows.every(valid)) throw new Error('Invalid report in history')
  return rows
}

export function removeRound(id) {
  const rows = historyForUpdate()
  const remaining = rows.filter(r => r.id !== id)
  if (remaining.length !== rows.length) localStorage.setItem(key, JSON.stringify(remaining))
}

export function saveRound(row) {
  if (!valid(row)) throw new Error('Invalid demo summary')
  const rows = historyForUpdate()
  if (!rows.some(r => r.id === row.id)) localStorage.setItem(key, JSON.stringify([...rows, row]))
}

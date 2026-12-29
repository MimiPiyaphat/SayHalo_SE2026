import { useState } from 'react'
// A peek counts until the attempt is submitted, including after navigating back.
export function useScriptFlag(stage) {
  const key = 'sayhalo.guided.' + stage.id
  const [usedScript, setUsed] = useState(() => {
    try {
      return !!stage.reviewSpeech && sessionStorage.getItem(key) === 'yes'
    } catch {
      return false
    }
  })
  function update(seen) {
    setUsed(seen)
    try {
      if (seen) sessionStorage.setItem(key, 'yes')
      else sessionStorage.removeItem(key)
    } catch {
      /* Retain in-memory state when storage is unavailable. */
    }
  }
  return { usedScript, markScript: () => update(true), clearScript: () => update(false) }
}

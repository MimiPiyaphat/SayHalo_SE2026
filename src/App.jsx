import React, { useState } from 'react'
import MapView from './map/MapView.jsx'
import Practice from './practice/Practice.jsx'
import Presentation from './presentation/Presentation.jsx'
import { readProgress, credit, storageKey } from './practice/progress.js'

export default function App() {
  const [index, enter] = useState(null),
    [labels, toggle] = useState(true)
  const [progress, setProgress] = useState(readProgress)
  const [saved, setSaved] = useState(true)
  const persist = (next) => {
    setProgress(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }
  const save = (reward, id) => persist(credit(progress, index, reward, id))
  if (index === 'presentation') return <Presentation onExit={() => enter(null)} />
  return index === null ? (
    <MapView {...{ progress, enter, labels, toggle, persist, saved }} />
  ) : (
    <Practice {...{ progress, index, save, saved }} onMap={() => enter(null)} />
  )
}

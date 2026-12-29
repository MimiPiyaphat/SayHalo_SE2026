import React, { useState } from 'react'
import MapView from './map/MapView.jsx'
import Practice from './practice/Practice.jsx'
import PrepSetup from './presentation/PrepSetup.jsx'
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
  if (index === 'presentation') return <PrepSetup onBack={() => enter('world')} />
  return index === null || index === 'world' ? (
    <MapView showWorld={index === 'world'} {...{ progress, enter, labels, toggle, persist, saved }} />
  ) : (
    <Practice {...{ progress, index, save, saved }} onMap={() => enter(null)} />
  )
}

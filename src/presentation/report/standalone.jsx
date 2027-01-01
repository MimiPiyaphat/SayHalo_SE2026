import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../styles/index.css'
import { PermissionProvider } from '../../shared/Permissions.jsx'
import Presentation from '../Presentation.jsx'
import Report from './Report.jsx'
import { example } from './fixture.js'

function Demo() {
  const [retry, setRetry] = useState(false)
  const [input] = useState(() => example())
  return retry ? <PermissionProvider><Presentation onExit={() => setRetry(false)} /></PermissionProvider> :
    <Report input={input} back={() => location.assign('./')} retry={() => setRetry(true)} />
}

createRoot(document.getElementById('root')).render(<Demo />)

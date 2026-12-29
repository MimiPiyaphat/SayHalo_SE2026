import React from 'react'
import { createRoot } from 'react-dom/client'
import { PermissionProvider } from './shared/Permissions.jsx'
import App from './App.jsx'
import './styles/index.css'

createRoot(document.getElementById('root')).render(<PermissionProvider><App /></PermissionProvider>)

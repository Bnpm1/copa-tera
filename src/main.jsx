import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import '../tv/public/broadcast.css'
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
const Session = React.lazy(() => import('../club/session.jsx'))
root.render(
  <React.Suspense fallback="Conectando…">
    <Session admin>{session => <App key={session.uid} createEngine={engine} official={session} />}</Session>
  </React.Suspense>,
)

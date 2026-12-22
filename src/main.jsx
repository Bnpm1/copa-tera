import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import '../tv/public/broadcast.css'
import '../tv/public/arcade.css'
import '../tv/public/neo.css'
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
const Session = React.lazy(() => import('../club/session.jsx'))
root.render(
  <React.Suspense fallback={<div className="skeleton-screen" role="status"><span>Conectando…</span><i /><i /><i /></div>}>
    <Session admin>{session => <App key={session.uid} createEngine={engine} official={session} />}</Session>
  </React.Suspense>,
)

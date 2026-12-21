import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
const officialMode = new URLSearchParams(location.search).has('oficial')
const Session = React.lazy(() => import('../club/session.jsx'))
const Private = React.lazy(() => import('./Private.jsx'))
root.render(
  <React.Suspense fallback="Conectando…">
    <Session admin career={!officialMode}>{session => officialMode
      ? <App createEngine={engine} official={session} />
      : <Private key={session.uid} session={session} engine={engine} />}</Session>
  </React.Suspense>,
)

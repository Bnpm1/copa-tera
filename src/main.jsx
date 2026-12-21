import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
const url = new URL(window.location.href)
if (url.searchParams.has('oficial')) {
  url.searchParams.delete('oficial')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}
const Session = React.lazy(() => import('../club/session.jsx'))
root.render(
  <React.Suspense fallback="Conectando…">
    <Session admin>{session => <App key={session.uid} createEngine={engine} official={session} />}</Session>
  </React.Suspense>,
)

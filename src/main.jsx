import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import '../tv/public/broadcast.css'
import '../tv/public/arcade.css'
import '../tv/public/neo.css'
import { liveCards } from '../tv/public/motion.js'
liveCards()
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
// Gestão da Copa, do TeraClub e das contas da Tera TV em um só lugar.
const Organization = React.lazy(() =>
  import('../club/Admin.jsx').catch(() => ({ default: () => <p role="alert">Confira a conexão e recarregue para abrir a organização.</p> })),
)
const url = new URL(window.location.href)
if (url.searchParams.has('oficial')) {
  url.searchParams.delete('oficial')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}
const Session = React.lazy(() => import('../club/session.jsx'))
const Private = React.lazy(() => import('./Private.jsx'))
root.render(
  <React.Suspense fallback={<div className="skeleton-screen" role="status"><span>Conectando…</span><i /><i /><i /></div>}>
    <Session admin>{session => <Private key={session.uid} session={session} engine={engine} official={session} Organization={Organization} />}</Session>
  </React.Suspense>,
)

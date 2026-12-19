import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
const engine = () => new Worker(new URL('./live-engine.js', import.meta.url), { type: 'module' })
const root = createRoot(document.getElementById('root'))
if (new URLSearchParams(location.search).has('oficial')) {
  const Session = React.lazy(() => import('../club/session.jsx'))
  root.render(
    <React.Suspense fallback="Conectando…">
      <Session admin>{(official) => <App createEngine={engine} official={official} />}</Session>
    </React.Suspense>,
  )
} else root.render(<App createEngine={engine} />)

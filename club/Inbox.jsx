import React, { useState } from 'react'
import { phaseName } from './session'

const labels = {
  pending: 'Pendente',
  counter: 'Contraproposta',
  accept: 'Aceita',
  reject: 'Recusada',
  expired: 'Expirada',
}
export default function Inbox({ session, offers, current, tab, pendingTrades }) {
  const { state, uid, offline } = session
  const key = 'tc:seen:' + uid + ':' + current.id
  const incoming = offers.filter(o => o.status === 'pending' && o.to === current.id)
  const stamp = JSON.stringify([
    current.version,
    current.confirmed,
    state.phase,
    state.frozen,
    state.allowAI ?? state.full,
    state.full,
    state.blocked?.includes(current.id),
    state.report?.games.filter((g) => g.score).length,
    offers.map((o) => [o.id, o.status]),
  ])
  const [read, set] = useState(() => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  })
  React.useEffect(() => {
    function sync(event) {
      if (event.key === key || event.key === null) set(event.newValue)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key])
  function mark() {
    set(stamp)
    try {
      localStorage.setItem(key, stamp)
    } catch {}
  }
  return (
    <details
      className="control inbox"
      onToggle={(e) => {
        if (e.currentTarget.open) mark()
      }}
    >
      <summary aria-live="polite">
        Avisos {incoming.length>0 && '· '+incoming.length+' para responder '} {read !== stamp ? '· Novidades' : ''} ·{' '}
        {offline ? 'Reconectando…' : 'Sincronizado · v' + state.version}
      </summary>
      <p>
        {phaseName[state.phase]} · {current.confirmed ? 'Escalação confirmada' : 'Confirmação pendente'}{' '}
        {state.frozen || state.blocked?.includes(current.id) ? '· Edição suspensa' : ''}
      </p>
      {state.phase === 'preparation' && <p>Permissões dos presidentes · IA {(state.allowAI ?? state.full) ? 'liberada' : 'bloqueada'} · Atributos {state.full ? 'editáveis' : 'protegidos'}</p>}
      {incoming.length > 0 && <button className="primary" onClick={pendingTrades}>
        Aguardando resposta · {incoming.length}
      </button>}
      {state.report && (
        <button onClick={() => tab(4)}>
          Ver {state.report.games.filter((g) => g.score).length} resultados
        </button>
      )}
      {[...incoming, ...offers.filter(o => !incoming.includes(o))].slice(0, 15).map((o) => (
        <p key={o.id}>
          {labels[o.status]} · {o.from} ⇄ {o.to} · {o.names.join(' / ')}
        </p>
      ))}
      <div className="actions">
        <button onClick={() => tab(3)}>Ver propostas</button>
        {read !== stamp && <button onClick={mark}>Marcar como lido</button>}
      </div>
    </details>
  )
}

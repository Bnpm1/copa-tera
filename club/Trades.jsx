import React, { useState } from 'react'
import { fields, options } from './editor'
import { POS } from '../tv/club/model'
const status = {
  pending: 'Pendente',
  counter: 'Contraproposta',
  accept: 'Aceita',
  reject: 'Recusada',
  expired: 'Desatualizada',
}
export default function Trades({ Card, badge, state, team, locked, act, admin, trades, run }) {
  const [history, showHistory] = useState(null),
    [more, setMore] = useState(false)
  const fetchOlder = () =>
    run(async () => {
      const rows = await trades(history?.at(-1)?.cursor)
      setMore(rows.length === 30)
      showHistory([...(history || []), ...rows])
    })
  const [position, filter] = useState(''),
    [minimum, min] = useState(0),
    [box, inbox] = useState('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const visible = state.offers
    .filter(o => box === 'all' ? admin || [o.to, o.from].includes(team.id) : o[box] === team.id)
    .filter(o => !pendingOnly || o.status === 'pending')
    .sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'))
  const others = state.clubs.filter((t) => t.id !== team.id)
  const [to, setTo] = useState(others[0].id),
    [out, setOut] = useState(team.players[1].id),
    [want, setWant] = useState(''),
    [counter, setCounter] = useState(null)
  const rival = others.find((t) => t.id === to)
  const left = team.players.find((p) => p.id === out)
  const right = rival.players.find((p) => p.id === want)
  const incompatible = left && right && (left.pos === 'GOL') !== (right.pos === 'GOL')
  const duplicate = state.offers.some(o => o.status === 'pending' && o.from === team.id &&
    o.out === out && o.want === want)
  const unavailable = state.blocked?.includes(to) || state.blocked?.includes(team.id)
  const stale = counter && !state.offers.some(o => o.id === counter && o.status === 'pending')
  const list = (t, value, select) =>
    t.players
      .filter((p) => (!position || position === p.pos) && p.ovr >= minimum)
      .map((p) => (
        <button key={p.id} aria-pressed={p.id === value} onClick={() => select(p.id)}>
          <small>{p.pos}</small>
          {p.name}
          <strong>{p.ovr}</strong>
        </button>
      ))
  return (
    <>
      <section>
        <h2>{counter ? 'Contraproposta' : 'Troca direta'}</h2>
        <p>Escolha um titular de cada clube. Goleiros só podem trocar entre si.</p>
        <div className="cols">
          <label>
            Filtrar posição
            <select value={position} onChange={(e) => filter(e.target.value)}>
              <option value="">Todas</option>
              {options(POS)}
            </select>
          </label>
          <label>
            OVR mínimo · {minimum}
            <input
              type="range"
              min="0"
              max="99"
              value={minimum}
              onChange={(e) => min(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="comparison">
          {[
            [team, left],
            [rival, right],
          ].map(([club, player]) => (
            <div key={club.id}>
              {player ? <Card team={club} player={player} /> : <img alt="" src={badge(club)} />}
              <b>{player?.name || 'Escolha um titular'}</b>
              <small>
                {club.id} · {player ? player.pos + ' · ' + player.ovr : 'Destino'}
              </small>
            </div>
          ))}
        </div>
        {left && right && <p className="trade-summary" role="status">
          Sai {left.name} · Entra {right.name} · Diferença de OVR {right.ovr > left.ovr ? '+' : ''}{right.ovr - left.ovr}
        </p>}
        {unavailable && <p className="warn">Trocas suspensas para um dos clubes.</p>}
        {duplicate && <p className="warn">Você já enviou esta proposta. Consulte as pendentes.</p>}
        {stale && <p className="warn">Esta proposta já foi encerrada. Cancele a contraproposta para continuar.</p>}
        {incompatible && <p className="warn">Escolha dois goleiros ou dois jogadores de linha.</p>}
        {left && right && (
          <details>
            <summary>Comparar os 31 atributos</summary>
            {fields.map(([key, label], i) => (
              <div className="compare-stat" key={key}>
                <b data-best={left.detail[i] > right.detail[i]}>{Math.round(left.detail[i])}</b>
                <span
                  className="duel"
                  style={{ '--l': left.detail[i] + '%', '--r': right.detail[i] + '%' }}
                  data-ahead={left.detail[i] >= right.detail[i]}
                >
                  {label}
                </span>
                <b data-best={right.detail[i] > left.detail[i]}>{Math.round(right.detail[i])}</b>
              </div>
            ))}
          </details>
        )}
        <div className="cols">
          <div>
            <b>{team.name}</b>
          </div>
          <select
            aria-label="Clube desejado"
            disabled={!!counter}
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setWant('')
            }}
          >
            {others.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <div className="list">{list(team, out, setOut)}</div>
          <div className="list">{list(rival, want, setWant)}</div>
        </div>
        <button
          className="primary"
          disabled={locked || !left || !right || incompatible || duplicate || unavailable || !!stale}
          onClick={() =>
            act(
              {
                action: counter ? 'counter' : 'offer',
                id: counter,
                from: team.id,
                to,
                out,
                want,
                a: team.version,
                b: rival.version,
              },
              () => {
                setCounter(null)
                setWant('')
              },
            )
          }
        >
          Enviar {counter ? 'contraproposta' : 'proposta'}
        </button>
        {counter && <button onClick={() => setCounter(null)}>Cancelar</button>}
      </section>
      <section>
        <h2>Propostas e histórico</h2>
        <div className="actions">
          {[
            ['all', 'Todas'],
            ['to', 'Recebidas'],
            ['from', 'Enviadas'],
          ].map(([key, name]) => (
            <button key={key} aria-pressed={box === key} onClick={() => inbox(key)}>
              {name} ·{' '}
              {
                state.offers.filter(
                  (o) =>
                    o.status === 'pending' &&
                    (key === 'all' ? admin || [o.to, o.from].includes(team.id) : o[key] === team.id),
                ).length
              }
            </button>
          ))}
        </div>
        <button aria-pressed={pendingOnly} onClick={() => setPendingOnly(!pendingOnly)}>Somente pendentes</button>
        {!visible.length && <p role="status">Nenhuma proposta neste filtro.</p>}
        {visible.map((o) => (
            <article key={o.id} className={o.status === 'pending' ? 'pending-trade' : ''}>
              {o.status === 'pending' && o.to === team.id && <small>Aguardando sua resposta</small>}
              <b>
                {o.from} · {o.names[0]} ⇄ {o.to} · {o.names[1]}
              </b>
              <p>
                {status[o.status]} {o.admin ? '· intervenção administrativa' : ''} ·{' '}
                {new Date(o.at).toLocaleString('pt-BR')}
              </p>
              {o.status === 'pending' && (admin || o.to === team.id) && (
                <div className="actions">
                  <button
                    disabled={locked}
                    onClick={() => {
                      if (
                        confirm(o.from + ' · ' + o.names[0] + ' ⇄ ' + o.to + ' · ' + o.names[1] + '?') &&
                        confirm('Concluir agora? As duas escalações precisarão de nova confirmação.')
                      )
                        act({ action: 'accept', id: o.id })
                    }}
                  >
                    Aceitar
                  </button>
                  <button disabled={locked} onClick={() => act({ action: 'reject', id: o.id })}>
                    Recusar
                  </button>
                  {o.to === team.id && (
                    <button
                      disabled={locked}
                      onClick={() => {
                        setCounter(o.id)
                        setTo(o.from)
                        setOut(o.want)
                        setWant(o.out)
                        window.scrollTo(0, 0)
                      }}
                    >
                      Contrapropor
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        <button
          disabled={locked && state.phase === 'preparation'}
          onClick={history ? () => showHistory(null) : fetchOlder}
        >
          {history ? 'Fechar histórico' : 'Histórico de trocas concluídas'}
        </button>
        {history && (
          <>
            <h3>Histórico de propostas encerradas</h3>
            {history.map((o) => (
              <article key={o.id}>
                #{o.version} · {status[o.status]} · {o.from} {o.names[0]} ⇄ {o.to} {o.names[1]} ·{' '}
                {new Date(o.resolved).toLocaleString('pt-BR')}
                {o.admin ? ' · Administração' : ''}
              </article>
            ))}
            {!history.length && <p>Ainda não houve trocas concluídas.</p>}
            {more && <button onClick={fetchOlder}>Carregar anteriores</button>}
          </>
        )}
      </section>
    </>
  )
}

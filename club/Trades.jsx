import React, { useState } from 'react'
import { fields, options } from './editor'
import { Shuffle } from '../src/Icons'
import { differences, filterHistory } from './exchange'
import { POS } from '../tv/club/model'
import { brighten, apart } from '../tv/public/pitch'
const status = {
  pending: 'Pendente',
  counter: 'Contraproposta',
  accept: 'Aceita',
  reject: 'Recusada',
  expired: 'Desatualizada',
}
const why = {
  phase: 'A janela de trocas fechou.',
  blocked: 'Um dos clubes foi bloqueado.',
  squad: 'Um dos elencos mudou depois do envio.',
}
export default function Trades({ Card, Face, badge, state, team, locked, canReject, pendingDraft, act, admin, trades, run, request }) {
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
  const [query,search]=useState('')
  const [decision,setDecision]=useState('')
  const [own,mine]=useState(false)
  // Proposta aceita agora: os rostos trocam de lado quando o servidor confirma.
  const [accepted,accept]=useState('')
  // Antes de aceitar, a cena do contrato mostra as duas cartas.
  const [closing,close]=useState(null)
  const scene=React.useRef(null)
  const signing=state.offers.find(o=>o.id===closing && o.status==='pending')
  React.useEffect(()=>{ if(signing && !scene.current.open) scene.current.showModal() },[signing])
  const dealt=state.offers.some(o=>o.id===accepted && o.status==='accept')
  const dealtRow=React.useRef(null)
  React.useEffect(()=>{ if(dealt) dealtRow.current?.scrollIntoView({block:'nearest'}) },[dealt])
  const matches=filterHistory(history || [],state.clubs,team.id,query,decision,own)
  const proposals=React.useRef(null)
  React.useEffect(()=>{
    if (!request) return
    inbox('to')
    setPendingOnly(true)
    proposals.current?.focus()
  },[request])
  const sent=state.offers.filter(o=>o.status==='pending' && o.from===team.id).length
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
  const changes=left && right ? differences(fields,left,right) : []
  const incompatible = left && right && (left.pos === 'GOL') !== (right.pos === 'GOL')
  const duplicate = state.offers.some(o => o.status === 'pending' && o.from === team.id &&
    o.out === out && o.want === want)
  const received = state.offers.some(o => o.status === 'pending' && o.to === team.id &&
    o.from === to && o.out === want && o.want === out)
  const unavailable = state.blocked?.includes(to) || state.blocked?.includes(team.id)
  const stale = counter && !state.offers.some(o => o.id === counter && o.status === 'pending')
  const gap = left && right ? right.ovr - left.ovr : null
  const [leftTone, rightTone] = apart([team, rival].map(t => brighten(t.color)))
  const list = (t, value, select) => {
    const rows = t.players.filter((p) => (!position || position === p.pos) && p.ovr >= minimum)
    return <section aria-label={'Titulares do ' + t.name}>
      <h3>{t.name}</h3>
      <div className="swap-grid">
        {rows.map((p) => (
          <button type="button" key={p.id} aria-pressed={p.id === value} aria-label={p.name + ', ' + p.pos + ', ' + p.ovr}
            onClick={() => select(p.id === value ? '' : p.id)}>
            <Card team={t} player={p} />
          </button>
        ))}
      </div>
      {!rows.length && <p>Nenhum titular neste filtro.</p>}
    </section>
  }
  // O jogador pode já ter mudado de clube quando a proposta aparece no histórico.
  const person = (id, name, club, moved) => {
    const home = state.clubs.find(t => t.id === club)
    const player = state.clubs.flatMap(t => t.players).find(p => p.id === id)
    return <div className="deal-side" key={club}>
      {home && <Face team={home} player={player || { id, name, pos: '' }} size={48} />}
      <div><b>{name}</b><small>{moved && 'agora no '}{home?.name || club}</small></div>
    </div>
  }
  const deal = (o) => o.status === 'accept'
    ? <div className="deal-pair" data-dealt={dealt && o.id === accepted}>
      {person(o.want, o.names[1], o.from, true)}<Shuffle size={26} />{person(o.out, o.names[0], o.to, true)}
    </div>
    : <div className="deal-pair">
      {person(o.out, o.names[0], o.from)}<Shuffle size={26} />{person(o.want, o.names[1], o.to)}
    </div>
  return (
    <>
      <section>
        <h2 id="trade-preview" tabIndex={-1}>{counter ? 'Contraproposta' : 'Troca direta'}</h2>
        <p>Escolha um titular de cada clube. Goleiros só podem trocar entre si.</p>
        <div className="swap-table" aria-label="Mesa de troca" style={{ '--home-tint': team.color, '--away-tint': rival.color }}>
          {[[team, left], [rival, right]].map(([club, player], i) => (
            <div className="swap-side" key={club.id}>
              <label>
                <img className="mini-crest" alt="" src={badge(club)} />
                {i ? <select aria-label="Clube desejado" disabled={!!counter} value={to}
                  onChange={(e) => {
                    setTo(e.target.value)
                    setWant('')
                  }}>
                  {others.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select> : <strong>{club.name}</strong>}
              </label>
              {player ? <div className="swap-card"><Card team={club} player={player} /></div>
                : <div className="swap-card" data-empty="true"><span>Escolha um titular abaixo</span></div>}
            </div>
          ))}
          <div className="swap-mid" data-ready={!!(left && right)}>
            <Shuffle size={56} />
            {gap !== null && <p className="swap-gap"><strong data-sign={Math.sign(gap)}>{gap > 0 ? '+' : gap < 0 ? '−' : ''}{Math.abs(gap)}</strong>de OVR para o seu time</p>}
            <button
              className="primary"
              disabled={locked || sent>=6 || !left || !right || incompatible || received || duplicate || unavailable || !!stale}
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
            <p role="status">{sent} de 6 propostas enviadas em aberto{sent>=6 && '. Aguarde uma resposta antes de enviar outra.'}</p>
            {unavailable && <p className="warn">Trocas suspensas para um dos clubes.</p>}
            {received && <p role="status">Você já recebeu esta oferta. Responda em Propostas e histórico ou escolha outros jogadores.</p>}
            {duplicate && <p className="warn">Você já enviou esta proposta. Consulte as pendentes.</p>}
            {stale && <p className="warn">Esta proposta já foi encerrada. Cancele a contraproposta para continuar.</p>}
            {incompatible && <p className="warn">Escolha dois goleiros ou dois jogadores de linha.</p>}
          </div>
        </div>
        {changes.length>0 && <div className="trade-deltas">
          <strong>Com a chegada de {right.name}</strong>
          <p>{changes.filter(x=>x.delta>0).length} atributos sobem · {changes.filter(x=>x.delta<0).length} caem · {changes.filter(x=>!x.delta).length} iguais</p>
          {changes.filter(x=>x.delta).slice(0,4).map(({name,delta})=>
            <span key={name} data-gain={delta>0}>{name} {delta>0?'+':''}{delta}</span>)}
        </div>}
        {left && right && (
          <details className="trade-compare" style={{ '--home-tint': leftTone, '--away-tint': rightTone }}>
            <summary>Comparar os 31 atributos</summary>
            {fields.map(([key, label], i) => (
              <div className="mirror compare-stat" key={key}>
                <b data-best={left.detail[i] > right.detail[i]}>{Math.round(left.detail[i])}</b>
                <i><span style={{ width: left.detail[i] + '%' }} /></i>
                <small>{label}</small>
                <i><span style={{ width: right.detail[i] + '%' }} /></i>
                <b data-best={right.detail[i] > left.detail[i]}>{Math.round(right.detail[i])}</b>
              </div>
            ))}
          </details>
        )}
        <div className="one-bar">
          <select aria-label="Filtrar posição" value={position} onChange={(e) => filter(e.target.value)}>
            <option value="">Todas as posições</option>
            {options(POS)}
          </select>
          <label className="ovr-range">
            OVR mínimo {minimum}
            <input type="range" min="0" max="99" value={minimum} onChange={(e) => min(Number(e.target.value))} />
          </label>
        </div>
        <div className="swap-rosters">
          {list(team, out, setOut)}
          {list(rival, want, setWant)}
        </div>
      </section>
      <section>
        <h2 tabIndex={-1} ref={proposals}>Propostas e histórico</h2>
        {pendingDraft && <p className="warn">Há alterações não salvas no seu clube. Salve ou descarte para aceitar ou propor trocas.</p>}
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
                    (!pendingOnly || o.status === 'pending') &&
                    (key === 'all' ? admin || [o.to, o.from].includes(team.id) : o[key] === team.id),
                ).length
              }
            </button>
          ))}
          <button aria-pressed={pendingOnly} onClick={() => setPendingOnly(!pendingOnly)}>Somente pendentes</button>
        </div>
        {!visible.length && <div className="empty-state" role="status">
          <Shuffle size={56} />
          <h3>Nenhuma proposta aqui</h3>
          <p>Escolha um titular de cada clube acima e envie a primeira.</p>
        </div>}
        {visible.map((o) => (
            <article key={o.id} ref={o.id === accepted ? dealtRow : undefined} className={'deal-row' + (o.status === 'pending' ? ' pending-trade' : '')}>
              {deal(o)}
              <div className="deal-state">
                {o.status === 'pending' && o.to === team.id ? <span className="tag">Aguardando sua resposta</span>
                  : <b data-status={o.status}>{status[o.status]}</b>}
                {o.status === 'expired' && <small>{why[o.why] || 'O elenco mudou ou a janela fechou.'}</small>}
                <small>{new Date(o.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}{o.admin ? ', pela administração' : ''}</small>
              </div>
              <div className="actions">
              {o.status==='pending' && [o.from,o.to].includes(team.id) && !counter &&
                <button onClick={()=>{
                  const sentByUs=o.from===team.id
                  setTo(sentByUs?o.to:o.from)
                  setOut(sentByUs?o.out:o.want)
                  setWant(sentByUs?o.want:o.out)
                  filter('')
                  min(0)
                  document.getElementById('trade-preview')?.focus()
                }}>Conferir jogadores</button>}
              {o.status === 'pending' && (admin || o.to === team.id) && (
                <>
                  <button
                    disabled={locked}
                    onClick={() => close(o.id)}
                  >
                    Aceitar
                  </button>
                  <button disabled={!canReject} onClick={() => act({ action: 'reject', id: o.id })}>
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
                </>
              )}
              </div>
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
            <label>Buscar por jogador ou clube
              <input type="search" value={query} onChange={e=>search(e.target.value)} />
            </label>
            <label>Resultado da negociação
              <select value={decision} onChange={e=>setDecision(e.target.value)}>
                <option value="">Todos os resultados</option>
                {Object.entries(status).filter(([k])=>k!=='pending').map(([k,v])=>
                  <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <button aria-pressed={own} onClick={()=>mine(!own)}>Só do {team.id}</button>
            <p role="status">{matches.length} de {history.length} registros carregados{more?' · Carregue mais para ampliar a busca.':''}</p>
            {matches.map((o) => (
              <article key={o.id} className="deal-row">
                <small>#{o.version}</small>
                {deal(o)}
                <div className="deal-state">
                  <b data-status={o.status}>{status[o.status]}</b>
                  <small>{new Date(o.resolved).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}{o.admin ? ', pela administração' : ''}</small>
                </div>
              </article>
            ))}
            {!history.length && <p>Ainda não houve trocas concluídas.</p>}
            {more && <button onClick={fetchOlder}>Carregar anteriores</button>}
          </>
        )}
      </section>
      {signing && <dialog ref={scene} className="deal-scene" aria-labelledby="deal-title" onClose={() => close(null)}>
        <h2 id="deal-title">Fechar negócio?</h2>
        <div className="deal-cards">
          {[[signing.from, signing.out, signing.to], [signing.to, signing.want, signing.from]].map(([from, id, to], i) => {
            const club = state.clubs.find(c => c.id === from), player = club?.players.find(p => p.id === id)
            const next = state.clubs.find(c => c.id === to)
            return <div key={from} style={{ '--i': i }}>
              {player ? <div className="swap-card"><Card team={club} player={player} /></div> : <b>{signing.names[i]}</b>}
              <p><b>{signing.names[i]}</b><small>{club?.name} → {next?.name}</small></p>
            </div>
          })}
          <Shuffle size={48} />
        </div>
        <p>As duas escalações precisarão de nova confirmação.</p>
        <div className="actions">
          <button type="button" onClick={() => scene.current.close()}>Voltar</button>
          <button type="button" className="primary" disabled={locked} onClick={() => {
            act({ action: 'accept', id: signing.id }, () => accept(signing.id))
            scene.current.close()
          }}>Fechar negócio</button>
        </div>
      </dialog>}
    </>
  )
}

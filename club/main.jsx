import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Shield, ArrowRightLeft, Trophy, ScanLine, LayoutGrid, LogOut, Check, ArrowRight } from 'lucide-react'
import Session, { phaseName } from './session'
import {
  ids, stadiumNames,
  TACTICS,
  POS,
  calculateOverall,
  tacticalLineup,
  lineupCoordinates,
  POSTERS,
  SHIRTS,
  squadNo,
  portraitNames,
  playerPrefix,
} from '../tv/club/model'
import crests from '../src/official-crests'
import { PlayerFoil } from '../src/PlayerFoil'
import { limBadge } from '../tv/public/limoeiro'
import '../tv/public/lineup.css'
import { fields, options, compress } from './editor'
import './style.css'
import './plus.css'
import Inbox from "./Inbox"
import {Scout,Review} from './Scout'

// A failed optional download must not interrupt an unsaved lineup.
const Import = React.lazy(() => import('./Import').catch(() => ({
  default: ({ tab }) => (
    <section>
      <p role="alert">Não foi possível carregar a importação. Confira a conexão e recarregue após salvar seu rascunho.</p>
      <button onClick={() => tab(1)}>Editar manualmente</button>
    </section>
  ),
})))

const tabs = ['Meu clube', 'Minha escalação', 'Importar por IA', 'Central de trocas', 'Competições']
const icons = [Shield, LayoutGrid, ScanLine, ArrowRightLeft, Trophy]
const overall = (t) => (t.players.reduce((n, p) => n + p.ovr, 0) / 11).toFixed(1).replace('.', ',')
const badge = (t) => t.crestData || (t.id === 'LIM' ? limBadge : crests[t.id])
function Card({ team, player: p, pos = p.pos, index }) {
  const origin = ids.find((id) => p.id.startsWith(playerPrefix(id)))
  const slot = Number(p.id.split('-').at(-1))
  const art = origin && {
    row: POSTERS[origin][0],
    column: POSTERS[origin][1].indexOf(SHIRTS[origin][slot]),
    name: portraitNames[origin][slot],
  }
  const number = squadNo(team, p, index ?? team.players.indexOf(p))
  return <PlayerFoil {...{ team, p, pos, art, number }} captain={POSTERS[team.id][2] === number} />
}
function Pitch({ team, selected, select, swap, locked, move: picking }) {
  const coords = lineupCoordinates(team)
  const pointer = useRef(null), dragged = useRef(false)
  const [drag, setDrag] = useState(null)
  function start(e, id) {
    dragged.current = false
    if (locked || !e.isPrimary || e.button !== 0 || id === team.manualXI.ids[0]) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current = { id, x: e.clientX, y: e.clientY, pointerId: e.pointerId }
  }
  function move(e) {
    const down = pointer.current
    if (!down || down.pointerId !== e.pointerId) return
    const dx = e.clientX - down.x, dy = e.clientY - down.y
    if (!down.moved && Math.hypot(dx, dy) < 7) return
    down.moved = dragged.current = true
    const hit = document.elementsFromPoint(e.clientX, e.clientY)
      .find(el => el.matches('button.card') && el.dataset.player !== down.id)
    setDrag({ id: down.id, dx, dy, target: hit?.dataset.player })
  }
  function end(e) {
    const down = pointer.current
    if (!down || down.pointerId !== e.pointerId) return
    if (down.moved && e.type === 'pointerup' && !locked) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY)
        .find(el => el.matches('button.card') && el.dataset.player !== down.id)
      if (hit) swap(down.id, hit.dataset.player)
    }
    pointer.current = null
    setDrag(null)
  }
  return (
    <div className="pitch" data-picking={picking} aria-label="Onze titulares">
      <div className="lines"><i /></div>
      {tacticalLineup(team).map(({ player: p, pos }, i) => {
        const [x, y] = coords[i]
        const moving = drag?.id === p.id
        return (
          <button
            type="button"
            className="card"
            style={{ left: x + '%', top: y + '%', translate: moving ? drag.dx + 'px ' + drag.dy + 'px' : undefined }}
            key={p.id}
            data-player={p.id}
            data-slot={pos} data-away={pos!==p.pos}
            data-drag={moving ? 'moving' : drag?.target === p.id && i ? 'target' : undefined}
            data-movable={!locked && i !== 0}
            aria-pressed={selected === p.id}
            onPointerDown={e => start(e, p.id)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onLostPointerCapture={end}
            onClick={e => { if (!e.detail || !dragged.current) select(p.id) }}
            title={p.name + ' · ' + pos + ' · Origem ' + p.pos}
          >
            <Card team={team} player={p} pos={pos} index={i} />
          </button>
        )
      })}
    </div>
  )
}
function Lineup({ team, patch, full, locked, initial, admin, session, history }) {
  const panel=useRef(null)
  const [wide,expand]=useState(false)
  const [selected, select] = useState(initial || team.manualXI.ids[0]),
    [move, setMove] = useState(false)
  useEffect(() => {
    if (!team.manualXI.ids.includes(selected)) {
      select(team.manualXI.ids[0])
      setMove(false)
    }
  }, [team, selected])
  const player = team.players.find((p) => p.id === selected) || team.players[0]
  const slots = tacticalLineup(team)
  const fieldPos = slots.find(z => z.player.id === player.id).pos
  const protectedPlayer = !admin && team.traded?.includes(player.id)
  function edit(delta) {
    const p = { ...player, ...delta }
    p.ovr = calculateOverall(p.pos, p.detail)
    patch({ players: team.players.map((row) => (row.id === p.id ? p : row)) })
  }
  function swap(from, to) {
    const order = team.manualXI.ids
    if (locked || ![from, to].every(id => order.indexOf(id) > 0)) return
    patch({ manualXI: { ...team.manualXI, ids: order.map(id => id === from ? to : id === to ? from : id) } })
    setMove(false)
    select(from)
  }
  function choose(id) {
    if (move && id !== selected && !locked && id !== team.manualXI.ids[0]) return swap(selected, id)
    setMove(!locked && id !== team.manualXI.ids[0] && !(move && selected === id))
    select(id)
  }
  return (
    <div className="two">
      <div ref={panel} className={'pitch-panel'+(wide?' wide':'')}>
        <div className="actions">
          <button disabled={locked||!history.back} onClick={history.undo}>Desfazer</button>
          <button disabled={locked||!history.next} onClick={history.redo}>Refazer</button>
          <button onClick={async()=>{
            if(document.fullscreenElement)return document.exitFullscreen()
            if(wide)return expand(false)
            try{await panel.current.requestFullscreen()}catch{expand(true)}
          }}>Tela cheia / sair</button>
        </div>
        <p role="status" className="move-hint">
          {locked ? 'Escalação bloqueada' : move
            ? player.name + ' · ' + fieldPos + ' — toque em outra carta para trocar ou na mesma para cancelar.'
            : 'Toque em duas cartas para trocar de posição ou arraste uma sobre a outra.'}
        </p>
        <Pitch {...{ team, selected, swap, locked, move }} select={choose} />
      </div>
      <section>
        <label>
          Formação
          <select
            disabled={locked}
            value={team.formation}
            onChange={(e) => {
              setMove(false)
              const formation = e.target.value
              patch({
                formation,
                manualXI: {
                  formation,
                  ids: tacticalLineup({ ...team, formation, manualXI: null }).map((z) => z.player.id),
                },
              })
            }}
          >
            {options(Object.keys(TACTICS))}
          </select>
        </label>
        <div className="player-focus">
          <Card team={team} player={player} pos={fieldPos} index={team.manualXI.ids.indexOf(player.id)} />
          <div><small>Titular · {team.id}</small><h2>{player.name}</h2>
        <p>
          {fieldPos} em campo · {player.ovr} OVR
        </p>
        </div></div>
        <label>
          Posição em campo
          <select disabled={locked || fieldPos === 'GOL'} value={player.id}
            onChange={e => swap(player.id, e.target.value)}>
            {slots.filter(z => (z.pos === 'GOL') === (fieldPos === 'GOL')).map(z =>
              <option key={z.player.id} value={z.player.id}>{z.pos} · {z.player.name}</option>)}
          </select>
        </label>
        <p>Faixa laranja indica improvisação. A posição natural define o cálculo do OVR.</p>
        <Scout {...{team,player}} archive={session.archive} state={session.state} run={history.run}/>
        {!full && <p>Nome e atributos protegidos pela organização.</p>}
        {protectedPlayer && <p>Atleta recebido em troca. Só a organização pode corrigir os dados.</p>}
        <fieldset disabled={locked || protectedPlayer}>
          <label>
            Nome do jogador
            <input disabled={!full} value={player.name} maxLength={56} onChange={(e) => edit({ name: e.target.value })} />
          </label>
          <div className="cols">
            <label>
              Posição natural
              <select disabled={player.pos === 'GOL'} value={player.pos} onChange={(e) => edit({ pos: e.target.value })}>
                {options(player.pos === 'GOL' ? ['GOL'] : POS.filter(pos => pos !== 'GOL'))}
              </select>
            </label>
            <label>
              Pé
              <select value={player.foot || ''} onChange={(e) => edit({ foot: e.target.value })}>
                <option value="">Automático</option>
                <option value="E">Esquerdo</option>
                <option value="D">Direito</option>
              </select>
            </label>
          </div>
        </fieldset>
        <fieldset disabled={locked || !full || protectedPlayer}>
          <details>
            <summary>Atributos · 10 a 99</summary>
            <div className="cols">
              {fields.map(([k, l], i) => (
                <label key={k}>
                  {l}
                  <input
                    type="number"
                    min={10}
                    max={99}
                    step=".001"
                    value={player.detail[i]}
                    onChange={(e) =>
                      edit({ detail: player.detail.map((v, j) => (i === j ? Number(e.target.value) : v)) })
                    }
                  />
                </label>
              ))}
            </div>
          </details>
        </fieldset>
      </section>
    </div>
  )
}
const status = {
  pending: 'Pendente',
  counter: 'Contraproposta',
  accept: 'Aceita',
  reject: 'Recusada',
  expired: 'Desatualizada',
}
function Trades({ state, team, locked, act, admin, trades, run }) {
  const [history, showHistory] = useState(null),
    [more, setMore] = useState(false)
  const fetchOlder = () =>
    run(async () => {
      const rows = await trades(history?.at(-1)?.cursor)
      setMore(rows.length === 30)
      showHistory([...(history || []), ...rows])
    })
  const [position,filter]=useState(''),[minimum,min]=useState(0),[box,inbox]=useState('all')
  const others = state.clubs.filter((t) => t.id !== team.id)
  const [to, setTo] = useState(others[0].id),
    [out, setOut] = useState(team.players[1].id),
    [want, setWant] = useState(''),
    [counter, setCounter] = useState(null)
  const rival = others.find((t) => t.id === to)
  const left = team.players.find(p => p.id === out)
  const right = rival.players.find(p => p.id === want)
  const incompatible = left && right && (left.pos === 'GOL') !== (right.pos === 'GOL')
  const list = (t, value, select) =>
    t.players.filter(p=>(!position||position===p.pos)&&p.ovr>=minimum).map((p) => (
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
          <label>Filtrar posição<select value={position} onChange={e=>filter(e.target.value)}><option value="">Todas</option>{options(POS)}</select></label>
          <label>OVR mínimo · {minimum}<input type="range" min="0" max="99" value={minimum} onChange={e=>min(Number(e.target.value))}/></label>
        </div>
        <div className="comparison">
          {[[team, left],[rival, right]].map(([club,player]) =>
            <div key={club.id}>
              {player ? <Card team={club} player={player} /> : <img alt="" src={badge(club)} />}
              <b>{player?.name || 'Escolha um titular'}</b>
              <small>{club.id} · {player ? player.pos + ' · ' + player.ovr : 'Destino'}</small>
            </div>)}
        </div>
        {incompatible && <p className="warn">Escolha dois goleiros ou dois jogadores de linha.</p>}
        {left && right && <details>
          <summary>Comparar os 31 atributos</summary>
          {fields.map(([key,label],i) =>
            <div className="compare-stat" key={key}>
              <b data-best={left.detail[i] > right.detail[i]}>{Math.round(left.detail[i])}</b>
              <span className="duel" style={{'--l':left.detail[i]+'%','--r':right.detail[i]+'%'}} data-ahead={left.detail[i]>=right.detail[i]}>{label}</span>
              <b data-best={right.detail[i] > left.detail[i]}>{Math.round(right.detail[i])}</b>
            </div>)}
        </details>}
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
          disabled={locked || !left || !right || incompatible}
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
        <div className="actions">{[['all','Todas'],['to','Recebidas'],['from','Enviadas']].map(([key,name])=><button key={key} aria-pressed={box===key} onClick={()=>inbox(key)}>{name} · {state.offers.filter(o=>o.status==='pending'&&(key==='all'?(admin||[o.to,o.from].includes(team.id)):o[key]===team.id)).length}</button>)}</div>
        {!state.offers.length && <p>Ainda não há propostas.</p>}
        {state.offers
          .filter(o=>box==='all'?(admin||[o.to,o.from].includes(team.id)):o[box]===team.id)
          .map((o) => (
            <article key={o.id}>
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
                      if (confirm(o.from+' · '+o.names[0]+' ⇄ '+o.to+' · '+o.names[1]+'?') && confirm('Concluir agora? As duas escalações precisarão de nova confirmação.'))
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
const Museum=React.lazy(()=>import('./Museum').catch(()=>({default:()=> <p>Recarregue para acessar a sala de troféus.</p>})))
const Admin=React.lazy(()=>import('./Admin').catch(()=>({default:()=> <p>Recarregue para abrir o painel.</p>})))
const Competitions = React.lazy(() => import('./Competitions').catch(() => ({
  default: () => <section role="alert">Não foi possível carregar as competições. Confira a conexão e recarregue.</section>,
})))
function Club({ session }) {
  const { state, member, logout, send, offline } = session,
    admin = member.role === 'admin'
  const [id, switchClub] = useState(member.club || ids[0]),
    [page, tab] = useState(0),
    [focus, setFocus] = useState(null),
    [draft, update] = useState(()=>{
      try{
        const value=JSON.parse(localStorage.getItem('tc:draft:'+session.uid+':'+id))
        if(value?.id===id&&value.version===state.clubs.find(t=>t.id===id).version&&value.players?.length===11&&tacticalLineup(value).every(x=>x.player))return value
      }catch{}
      return null
    }),
    [storageError,failed]=useState(false),
    [busy, wait] = useState(false),
    [message, notify] = useState('')
  const current = state.clubs.find((t) => t.id === id),
    team = draft || { ...current, groundName: current.groundName || stadiumNames[id] },
    stale = draft && draft.version !== current.version
  const locked = state.frozen || (!admin && state.blocked?.includes(id)) || busy || offline || state.phase !== 'preparation' || !!stale,
    full = state.full || admin
  const [back,remember]=useState([]),[next,forward]=useState([])
  function setDraft(value){
    update(value)
    const key='tc:draft:'+session.uid+':'+id
    try{
      if(value)localStorage.setItem(key,JSON.stringify(value))
      else localStorage.removeItem(key)
      failed(false)
    }catch{failed(true)}
  }
  function clear(){remember([]);forward([]);setDraft(null)}
  const history={run,back:back.length,next:next.length,
    undo(){forward([draft,...next]);setDraft(back.at(-1));remember(back.slice(0,-1))},
    redo(){remember([...back,draft]);setDraft(next[0]);forward(next.slice(1))}}
  const patch = (delta) => {
    remember([...back.slice(-29),draft]);forward([])
    notify('')
    setDraft({ ...team, ...delta })
  }
  useEffect(() => {
    if (offline) notify('Sem conexão. Aguarde para salvar.')
    else notify(msg=>msg.startsWith('Sem conexão.')?'Conexão restabelecida.':msg)
  }, [offline])
  const offers = state.offers.filter((o) => [o.from, o.to].includes(id)),
    pending = offers.filter((o) => o.status === 'pending' && o.to === id).length
  const recent = offers.find((o) => o.status === 'accept')
  const arrival=recent&&current.players.find(p=>p.id===(recent.from===id?recent.want:recent.out))
  async function run(fn) {
    if (busy) return
    wait(true)
    notify('')
    try {
      await fn()
    } catch (e) {
      notify(e.message || 'Confira sua conexão.')
    } finally {
      wait(false)
    }
  }
  function act(cmd, done) {
    run(async () => {
      await send(cmd)
      done?.()
      notify(
        cmd.action === 'edit'
          ? cmd.confirm
            ? 'Escalação confirmada.'
            : 'Clube atualizado.'
          : 'Operação registrada.',
      )
    })
  }
  const titles = state.titles.filter((x) => x.championId === id)
  return (
    <div className="club" style={{ '--kit': team.color, '--trim': team.bg }}>
      <header>
        <strong>
          TERA<span>CLUB</span>
        </strong>
        <div>
          {admin && (
            <>
              <a href="/?oficial">Abrir Copa</a>
              <select
                aria-label="Administrar clube"
                disabled={busy}
                value={id}
                onChange={(e) => {
                  if (draft && !confirm('Descartar alterações do clube atual?')) return
                  setFocus(null)
                  switchClub(e.target.value)
                  clear()
                }}
              >
                {options(ids)}
              </select>
            </>
          )}
          <button onClick={()=>{if(!draft||confirm('Sair e descartar o rascunho?')){clear();logout()}}}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>
      <main>
        {admin&&<React.Suspense fallback={<p>Carregando painel…</p>}><Admin {...{session,act,run}} busy={busy||!!draft} visit={key=>{switchClub(key);clear();setFocus(null);tab(0)}}/></React.Suspense>}
        {state.frozen&&<p className="warn">Preparação congelada pela organização.</p>}
        {!admin&&state.blocked?.includes(id)&&<p className="warn">Edições e propostas suspensas pela organização.</p>}
        <Inbox key={id} {...{session,offers,current,tab}}/>
        {storageError&&<p role="alert">O armazenamento local falhou. Salve antes de sair.</p>}
        <div className="hero">
          <img src={badge(team)} alt={'Escudo de ' + team.name} />
          <div>
            <small>
              {offline ? 'RECONECTANDO…' : phaseName[state.phase]}　/　{team.id}
            </small>
            <h1>{team.name}</h1>
            <p>Presidência · {team.creator}</p>
          </div>
          <div className="metrics">
            {[
              [overall(team), 'OVR médio'],
              [team.formation, 'Formação'],
              [titles.length, 'Títulos'],
            ].map(([n, l]) => (
              <div key={l}>
                <b>{n}</b>
                <small>{l}</small>
              </div>
            ))}
          </div>
        </div>
        <nav aria-label="TeraClub">
          {tabs.map((t, i) => {
            const Icon = icons[i]
            return (
              <button key={t} aria-current={page === i ? 'page' : undefined} onClick={() => tab(i)}>
                <Icon size={18} />
                {t}
                {i === 3 && pending > 0 ? ' (' + pending + ')' : ''}
              </button>
            )
          })}
        </nav>
        <div className="bar" aria-live="polite">
          <b>
            {current.confirmed && !draft
              ? '✓ Escalação confirmada'
              : draft
                ? 'Rascunho local'
                : 'Aguardando confirmação'}
          </b>
          {pending > 0 && <button onClick={() => tab(3)}>{pending} proposta(s) para revisar</button>}
          {recent && <small>Troca confirmada · {recent.names.join(' ⇄ ')}</small>}
        </div>
        <div role="status" className="notice">
          {busy ? 'Processando…' : message}
        </div>
        {stale && (
          <p className="warn">O clube foi atualizado. Descarte o rascunho para usar os dados atuais.</p>
        )}
        {page === 0 && (
          <div className="two">
            <section>
              <small>01　/　IDENTIDADE</small>
              <h2>Dados do clube</h2>
              <fieldset disabled={locked}>
                <div className="cols">
                  {[
                    ['name', 'Nome do clube'],
                    ['creator', 'Presidente'],
                    ['coach', 'Técnico'],
                    ['groundName', 'Estádio'],
                    ['color', 'Cor principal'],
                    ['bg', 'Segunda cor'],
                  ].map(([k, l], i) => (
                    <label key={k}>
                      {l}
                      <input
                        type={i >= 4 ? 'color' : 'text'}
                        value={team[k] || ''}
                        placeholder={k === 'groundName' ? stadiumNames[id] : undefined}
                        maxLength={55}
                        onChange={(e) => patch({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  Escudo personalizado
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      run(async () => patch({ crestData: await compress(e.target.files[0], true) }))
                    }
                  />
                </label>
                {team.crestData && (
                  <button onClick={() => patch({ crestData: null })}>Restaurar escudo</button>
                )}
              </fieldset>
              <details>
                <summary>Alterar senha</summary>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const form = e.target
                    run(async () => {
                      await session.password(form.elements.pass.value)
                      form.reset()
                      notify('Senha alterada.')
                    })
                  }}
                >
                  <label>
                    Nova senha
                    <input name="pass" type="password" autoComplete="new-password" minLength={12} required />
                  </label>
                  <button>Atualizar senha</button>
                </form>
                <p>Se sua sessão for antiga, saia e entre novamente.</p>
              </details>
            </section>
            <section>
              <small>02　/　TITULARES</small>
              <h2>Onze inicial</h2>
              <div className="squad-deck">
                {tacticalLineup(team).map(({ player, pos }, index) => (
                  <button key={player.id} title={player.name + ' · ' + pos} onClick={() => { setFocus(player.id); tab(1) }}>
                    <Card {...{ team, player, pos, index }} />
                  </button>
                ))}
              </div>
              <button onClick={() => tab(1)}>
                Ver os 11 titulares <ArrowRight size={17} />
              </button>
              {state.report && <p>{state.report.games.filter(g => g.score && g.names.includes(team.name)).length} jogos concluídos · Copa #{state.report.edition}</p>}
              <p>
                {titles.length
                  ? 'Títulos · ' + titles.map((x) => '#' + x.edition).join(', ')
                  : 'Em busca do primeiro título'}
              </p>
            </section>
          </div>
        )}
        {page===0&&<React.Suspense fallback={<p>Carregando campanha…</p>}>
          <Museum key={id} {...{team,state,titles,run}} archive={session.archive}/>
        </React.Suspense>}
        {page === 1 && <Lineup key={id} initial={focus} session={session} history={history} {...{ team, patch, locked, full, admin }} />}
        {page === 2 && (
          <React.Suspense fallback={<section role="status">Carregando importação…</section>}>
            <Import key={id} {...{ team, patch, send, run, tab, admin }} blocked={locked || !full} />
          </React.Suspense>
        )}
        {page===3&&arrival&&<div className="arrival" key={recent.id}><Card player={arrival} team={current}/><div><small>Chegou por troca</small><h2>{arrival.name}</h2>{arrival.pos} · {arrival.ovr} OVR</div></div>}
        {page === 3 && (
          <Trades
            key={id + current.version}
            {...{ state, admin, act, run }}
            trades={session.trades}
            team={current}
            locked={locked || !!draft}
          />
        )}
        {page === 4 && (
          <React.Suspense fallback={<section role="status">Carregando competições…</section>}>
            <Competitions {...{ state, run, admin, act, Card, busy }} archive={session.archive} />
          </React.Suspense>
        )}
        {(page < 2 || draft) && (
          <footer>
            {draft&&<Review {...{current,team}}/>}
            {draft && <button onClick={clear}>Descartar rascunho</button>}
            <button
              disabled={locked || !draft}
              onClick={() => act({ action: 'edit', team }, clear)}
            >
              Salvar alterações
            </button>
            <button
              className="primary"
              disabled={locked}
              onClick={() => act({ action: 'edit', team, confirm: true }, clear)}
            >
              <Check size={18} /> Confirmar escalação
            </button>
          </footer>
        )}
      </main>
    </div>
  )
}
createRoot(document.getElementById('root')).render(
  <Session>{(session) => <Club key={session.uid} session={session} />}</Session>,
)

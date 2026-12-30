import { recoverTactics } from './recover-tactics.js'
import { useDraft } from './useDraft'
import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Check } from 'lucide-react'
import { Shield, Shuffle, Trophy, Scan, Lineup as Board, Exit, Target } from '../src/Icons'
import Session, { phaseName } from './session'
import {
  ids,
  stadiumNames,
  stadiumLooks,
  tacticalLineup,
  lineupCoordinates,
  POSTERS,
  SHIRTS,
  squadNo,
  originalShirt,
  portraitNames,
  playerPrefix,
} from '../tv/club/model'
import crests from '../src/official-crests'
import { PlayerFoil, PlayerPortrait } from '../src/PlayerFoil'
import { artFinder } from '../src/card-art'
import { StadiumArt } from '../src/Stadium'
import { slideTab, enter, liveCards } from '../tv/public/motion'
liveCards()
import { limBadge } from '../tv/public/limoeiro'
import '../tv/public/lineup.css'
import { options, compress } from './editor'
import './style.css'
import './plus.css'
import '../tv/public/broadcast.css'
import '../tv/public/arcade.css'
import '../tv/public/neo.css'
import Inbox from './Inbox'
import { Review } from './Scout'

// A failed optional download must not interrupt an unsaved lineup.
const Import = React.lazy(() =>
  import('./Import').catch(() => ({
    default: ({ tab }) => (
      <section>
        <p role="alert">
          Falha na importação. Confira a conexão e recarregue após salvar.
        </p>
        <button onClick={() => tab(1)}>Editar manualmente</button>
      </section>
    ),
  })),
)

const tabs = ['Meu clube', 'Minha escalação', 'Importar por IA', 'Central de trocas', 'Competições', 'Tática']
const icons = [Shield, Board, Scan, Shuffle, Trophy, Target]
const tabOrder = [0, 1, 5, 2, 3, 4]
const overall = (t) => (t.players.reduce((n, p) => n + p.ovr, 0) / 11).toFixed(1).replace('.', ',')
const badge = (t) => t.crestData || (t.id === 'LIM' ? limBadge : crests[t.id])
const findArt = artFinder(
  ids.flatMap((id) =>
    portraitNames[id].map((name, i) => ({
      id: playerPrefix(id) + i,
      name,
      row: POSTERS[id][0],
      column: POSTERS[id][1].indexOf(SHIRTS[id][i]),
    })),
  ),
)
function Card({ team, player: p, pos = p.pos, index }) {
  const art = findArt(p)
  const number = squadNo(team, p, index ?? team.players.indexOf(p))
  return <PlayerFoil {...{ team, p, pos, art, number }} captain={POSTERS[team.id][2] === originalShirt(team,p,index)} />
}
function Face({ team, player, size = 40 }) {
  return <span className="face" style={{ '--size': size + 'px', '--club': team.color }}>
    <PlayerPortrait p={player} team={team} art={findArt(player)} />
  </span>
}
// Texto escuro ou claro, o que ler melhor sobre a cor do clube.
function inkOn(color) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(String(color).slice(i, i + 2), 16) / 255 || 0
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#0b0f1c' : '#ffffff'
}
function panel(load) {
  return React.lazy(() =>
    load().catch(() => ({
      default: () => <section role="alert">Confira a conexão e recarregue para abrir esta área.</section>,
    })),
  )
}
const Lineup = panel(() => import('./Lineup'))
const Tactics = panel(() => import('./Tactics'))
const HalfTime = panel(() => import('./Tactics').then(m => ({default:m.HalfTime})))
const Trades = panel(() => import('./Trades'))
const Museum = panel(() => import('./Museum'))
const Competitions = panel(() => import('./Competitions'))
function Club({ session }) {
  const { state, member, logout, send, offline } = session,
    admin = member.role === 'admin'
  const [id, switchClub] = useState(() => {
      if (admin)
        try {
          const last = localStorage.getItem('tc:adminClub:' + session.uid)
          if (ids.includes(last)) return last
        } catch {}
      return member.club || ids[0]
    }),
    [page, go] = useState(0),
    [request, openInbox] = useState(0),
    [focus, setFocus] = useState(null),
    [editing, edit] = useState(false),
    [busy, wait] = useState(false),
    [message, notify] = useState('')
  const nav = React.useRef(null)
  const screen = React.useRef(null)
  React.useLayoutEffect(() => enter(screen.current), [page])
  React.useLayoutEffect(() => slideTab(nav.current, nav.current?.querySelector('[aria-current]')), [page])
  function tab(index) {
    openInbox(0)
    go(index)
    // A tela chega depois (carregamento sob demanda): rola quando já houver altura.
    if ([1, 3, 5].includes(index)) setTimeout(() => nav.current?.scrollIntoView({ block: 'start' }), 450)
  }
  function pendingTrades() {
    go(3)
    openInbox(n=>n+1)
  }
  const current = state.clubs.find((t) => t.id === id),
    { draft, setDraft, conflict, storageError, load, verify } = useDraft(session.uid, current, admin),
    team = draft || { ...current, groundName: current.groundName || stadiumNames[id] },
    stale = draft && draft.version !== current.version
  const tacticsDraft = stale && recoverTactics(draft,current)
  const locked =
      state.frozen ||
      (!admin && state.blocked?.includes(id)) ||
      busy ||
      offline ||
      state.phase !== 'preparation' ||
      conflict ||
      !!stale,
    full = state.full || admin
  const [back, remember] = useState([]),
    [next, forward] = useState([])
  function clear() {
    remember([])
    forward([])
    setDraft(null)
  }
  const history = {
    run,
    back: back.length,
    next: next.length,
    undo() {
      forward([draft, ...next])
      setDraft(back.at(-1))
      remember(back.slice(0, -1))
    },
    redo() {
      remember([...back, draft])
      setDraft(next[0])
      forward(next.slice(1))
    },
  }
  const patch = (delta) => {
    remember([...back.slice(-29), draft])
    forward([])
    notify('')
    setDraft({ ...team, ...delta })
  }
  useEffect(() => {
    if (offline) notify('Sem conexão. Aguarde para salvar.')
    else notify((msg) => (msg.startsWith('Sem conexão.') ? 'Conexão restabelecida.' : msg))
  }, [offline])
  useEffect(() => {
    if (!['Escalação confirmada.', 'Clube atualizado.', 'Operação registrada.', 'Senha alterada.', 'Conexão restabelecida.'].includes(message)) return
    const timer = setTimeout(() => notify(''), 4000)
    return () => clearTimeout(timer)
  }, [message])
  const offers = state.offers.filter((o) => [o.from, o.to].includes(id)),
    pending = offers.filter((o) => o.status === 'pending' && o.to === id).length
  const recent = offers.find((o) => o.status === 'accept')
  const arrival =
    recent && current.players.find((p) => p.id === (recent.from === id ? recent.want : recent.out))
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
    if (cmd.action === 'edit' && !verify()) return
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
  const star = team.players.reduce((best, p) => (p.ovr > best.ovr ? p : best)),
    spots = lineupCoordinates(team),
    [stands, stripe, roof] = stadiumLooks[id]
  return (
    <div className="club" style={{ '--kit': team.color, '--trim': team.bg, '--on-kit': inkOn(team.color) }}>
      <header>
        <strong>
          <Shield size={30} /> <b>TERA<span>CLUB</span></b>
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
          <button
            onClick={() => {
              if (!draft || confirm('Sair e descartar o rascunho?')) {
                clear()
                logout()
              }
            }}
          >
            <Exit size={18} /> Sair
          </button>
        </div>
      </header>
      <main ref={screen}>
        {!admin && state.phase === 'running' && !state.blocked?.includes(id) &&
          state.halftime?.clubs.includes(id) && !state.halftime.closed && (
          <React.Suspense fallback={<p role="status">Abrindo intervalo…</p>}>
            <HalfTime key={state.halftime.id} team={current} half={state.halftime} run={state.run}
              rival={state.clubs.find(c => c.id !== id && state.halftime.clubs.includes(c.id))}
              act={act} busy={busy || offline} />
          </React.Suspense>
        )}
        {state.frozen && <p className="warn">Preparação congelada pela organização.</p>}
        {!admin && state.blocked?.includes(id) && (
          <p className="warn">Edições e propostas suspensas pela organização.</p>
        )}
        <Inbox key={'inbox-' + id} {...{ session, offers, current, tab, pendingTrades }} />
        {storageError && <p role="alert">O armazenamento local falhou. Salve antes de sair.</p>}
        <div className={page === 0 ? 'hero' : 'hero slim'}>
          {page === 0 && <StadiumArt color={stands} trim={stripe} style={roof} />}
          <span className="crest-stage" key={team.id}>
            <img src={badge(team)} alt={'Escudo de ' + team.name} />
          </span>
          <div>
            <small>
              {offline ? 'Reconectando…' : phaseName[state.phase]}, {team.id}
            </small>
            <h1>{team.name}</h1>
            <p className="home-ground">{team.groundName || stadiumNames[id]}</p>
            <p>Presidente {team.creator}, técnico {team.coach}</p>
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
          {page === 0 && <Card team={team} player={star} />}
        </div>
        <nav ref={nav} aria-label="TeraClub">
          {tabOrder.map((i) => {
            const t = tabs[i],
              Icon = icons[i]
            return (
              <button key={t} aria-current={page === i ? 'page' : undefined} onClick={() => tab(i)}>
                <Icon size={24} />
                {t}
                {i === 3 && pending > 0 ? ' (' + pending + ')' : ''}
              </button>
            )
          })}
        </nav>
        <div className="bar" aria-live="polite">
          <span className="tag" data-state={current.confirmed && !draft ? 'ok' : draft ? 'draft' : 'wait'}>
            {current.confirmed && !draft
              ? 'Escalação confirmada'
              : draft
                ? 'Rascunho neste dispositivo · falta confirmar'
                : 'Aguardando confirmação'}
          </span>
          {pending > 0 && <button onClick={pendingTrades}>{pending} {pending === 1 ? 'proposta' : 'propostas'} para revisar</button>}
          {recent && <small>Troca confirmada: {recent.names.join(' ⇄ ')}</small>}
          {page === 0 && <button aria-expanded={editing} onClick={() => edit(!editing)}>{editing ? 'Fechar edição' : 'Editar clube'}</button>}
        </div>
        <div role="status" className="notice">
          {busy ? 'Processando…' : message}
        </div>
        {conflict && (
          <section className="conflict" role="alert">
            <strong>Outra aba alterou ou descartou o rascunho de {id}.</strong>
            <p>Escolha o rascunho local. Salve depois para publicar.</p>
            <div className="actions">
              <button
                onClick={() => {
                  remember([])
                  forward([])
                  load()
                }}
              >
                Usar versão da outra aba
              </button>
              {draft && !stale && (
                <button
                  onClick={() => {
                    if (confirm('Substituir o rascunho da outra aba neste navegador?')) setDraft(draft, true)
                  }}
                >
                  Manter minha versão
                </button>
              )}
            </div>
          </section>
        )}
        {stale && (
          <section className="warn" role="alert">
            <p>O clube foi atualizado. O rascunho antigo está bloqueado para proteger o elenco e as notas atuais.</p>
            {tacticsDraft && !conflict && <button disabled={busy} onClick={()=>{
              if(!verify()||!confirm('Recuperar apenas formação, escalação e planos táticos? As outras alterações do rascunho serão descartadas. Confira antes de salvar.'))return
              remember([])
              forward([])
              setDraft(tacticsDraft)
              notify('Tática recuperada no rascunho. Confira e salve para publicar.')
            }}>Recuperar tática com o elenco atual</button>}
          </section>
        )}
        {page === 0 && editing && (
            <section className="club-form">
              <h2>Dados do clube</h2>
              <div className="club-preview" style={{ '--club': team.color, '--club-2': team.bg }} aria-hidden="true">
                <img src={badge(team)} alt="" />
                <b>{team.name}</b>
                <small>{team.creator}</small>
              </div>
              <button type="button" className="drawer-close" onClick={() => edit(false)}>
                Fechar
              </button>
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
                <label className="file-button">
                  Enviar escudo
                  <input
                    aria-label="Escudo personalizado"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      run(async () => patch({ crestData: await compress(e.target.files[0], true) }))
                    }
                  />
                </label>
                {team.crestData && (
                  <button onClick={() => patch({ crestData: null })}>Restaurar escudo original</button>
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
        )}
        {page === 0 && (
          <div className="home">
            <section>
              <h2>Onze inicial</h2>
              <div className="squad-deck home-pitch">
                <span className="pitch-lines" aria-hidden="true"><i /></span>
                {tacticalLineup(team).map(({ player, pos }, index) => (
                  <button
                    key={player.id}
                    title={player.name + ', ' + pos}
                    style={{ left: spots[index][0] + '%', top: spots[index][1] + '%' }}
                    onClick={() => {
                      setFocus(player.id)
                      tab(1)
                    }}
                  >
                    <Card {...{ team, player, pos, index }} />
                  </button>
                ))}
              </div>
            </section>
            <React.Suspense fallback={<p>Carregando campanha…</p>}>
              <Museum key={id} {...{ team, state, titles, run, badge }} archive={session.archive} />
            </React.Suspense>
          </div>
        )}
        {page === 1 && (
          <React.Suspense fallback={<section role="status">Carregando escalação…</section>}>
            <Lineup
              crest={badge(team)}
              Card={Card}
              key={id}
              initial={focus}
              session={session}
              history={history}
              {...{ team, patch, locked, full, admin }}
            />
          </React.Suspense>
        )}
        {page === 5 && (
          <React.Suspense fallback={<section role="status">Carregando tática…</section>}>
            <Tactics key={id} clubs={state.clubs} {...{ team, patch, locked, Face }} />
          </React.Suspense>
        )}
        {page === 2 && (
          <React.Suspense fallback={<section role="status">Carregando importação…</section>}>
            <Import key={id} {...{ team, patch, send, run, tab, admin, Card }} clubs={state.clubs} artOf={findArt.named} blocked={locked || (!admin && !(state.allowAI ?? state.full))} />
          </React.Suspense>
        )}
        {page === 3 && arrival && (
          <div className="arrival" key={recent.id}>
            <Card player={arrival} team={current} />
            <div>
              <small>Chegou por troca</small>
              <h2>{arrival.name}</h2>
              {arrival.pos} · {arrival.ovr} OVR
            </div>
          </div>
        )}
        {page === 3 && (
          <React.Suspense fallback={<section role="status">Carregando trocas…</section>}>
            <Trades
              Card={Card}
              Face={Face}
              badge={badge}
              key={id + current.version}
              {...{ state, admin, act, run }}
              request={request}
              trades={session.trades}
              team={current}
              locked={locked || !!draft}
              // Recusar não mexe em elenco: um rascunho aberto não pode travar.
              canReject={!busy && !offline && !state.frozen && !conflict}
              pendingDraft={!!draft}
            />
          </React.Suspense>
        )}
        {page === 4 && (
          <React.Suspense fallback={<section role="status">Carregando competições…</section>}>
            <Competitions {...{ state, team, badge, run, admin, act, Card, busy }} archive={session.archive} />
          </React.Suspense>
        )}
        {(draft || ((page < 2 || page === 5) && !current.confirmed)) && (
          <footer data-dirty={!!draft} data-stick>
            {draft && <Review {...{ current, team }} />}
            {draft && !conflict && <button disabled={busy} onClick={()=>{if(confirm("Descartar as alterações não salvas deste clube?"))clear()}}>Descartar rascunho</button>}
            {draft && <button disabled={locked} onClick={() => act({ action: 'edit', team }, clear)}>
              Salvar alterações
            </button>}
            <button
              className="primary"
              disabled={locked}
              onClick={() => act({ action: 'edit', team, confirm: true }, clear)}
            >
              <Check size={18} /> Confirmar escalação
            </button>
          </footer>
        )}
        <details>
          <summary>Instalar TeraClub</summary>
          <p>
            Chrome ou Edge → Instalar aplicativo. Safari → Compartilhar → Adicionar à Tela de Início. Requer internet.
          </p>
        </details>
      </main>
    </div>
  )
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/integra/sw.js').catch(() => {})
createRoot(document.getElementById('root')).render(
  <Session>{(session) => <Club key={session.uid} session={session} />}</Session>,
)

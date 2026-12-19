import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Shield, ArrowRightLeft, Trophy, ScanLine, LayoutGrid, LogOut, Check, ArrowRight } from 'lucide-react'
import Session, { phaseName } from './session'
import {
  ids,
  TACTICS,
  POS,
  DETAIL_GROUPS,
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
import './style.css'

const tabs = ['Meu clube', 'Minha escalação', 'Importar por IA', 'Central de trocas', 'Competições']
const icons = [Shield, LayoutGrid, ScanLine, ArrowRightLeft, Trophy]
const fields = DETAIL_GROUPS.flatMap(([, list]) => list)
const options = (values) => values.map((v) => <option key={v}>{v}</option>)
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
async function compress(file, crest) {
  if (!file || file.size > 10485760 || !['image/webp', 'image/jpeg', 'image/png'].includes(file.type))
    throw Error('Use JPG, PNG ou WebP de até 10 MB.')
  const img = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  try {
    for (const max of crest ? [200, 150, 110] : [1600, 1280, 900]) {
      const rate = Math.min(1, max / Math.max(img.width, img.height))
      canvas.width = Math.max(1, img.width * rate)
      canvas.height = Math.max(1, img.height * rate)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      const result = canvas.toDataURL(crest ? 'image/webp' : 'image/jpeg', 0.82)
      if (result.length < (crest ? 38000 : 700000)) return result
    }
    throw Error('Reduza a imagem antes de enviar.')
  } finally {
    img.close()
  }
}
function Pitch({ team, selected, select, swap, locked }) {
  const coords = lineupCoordinates(team)
  const pointer = useRef(null)
  const [drag, setDrag] = useState(null)
  function start(e, id) {
    if (locked || !e.isPrimary || e.button !== 0 || id === team.manualXI.ids[0]) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current = { id, x: e.clientX, y: e.clientY, pointerId: e.pointerId }
  }
  function move(e) {
    const down = pointer.current
    if (!down || down.pointerId !== e.pointerId) return
    const dx = e.clientX - down.x, dy = e.clientY - down.y
    if (!down.moved && Math.hypot(dx, dy) < 7) return
    down.moved = true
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
    <div className="pitch" aria-label="Onze titulares">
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
            data-slot={pos}
            data-drag={moving ? 'moving' : drag?.target === p.id && i ? 'target' : undefined}
            data-movable={!locked && i !== 0}
            aria-pressed={selected === p.id}
            onPointerDown={e => start(e, p.id)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onLostPointerCapture={end}
            onClick={() => select(p.id)}
            title={p.name + ' · ' + pos + ' · Origem ' + p.pos}
          >
            <Card team={team} player={p} pos={pos} index={i} />
          </button>
        )
      })}
    </div>
  )
}
function Lineup({ team, patch, full, locked, initial, admin }) {
  const [selected, select] = useState(initial || team.manualXI.ids[0]),
    [move, setMove] = useState(false)
  useEffect(() => {
    if (!team.manualXI.ids.includes(selected)) {
      select(team.manualXI.ids[0])
      setMove(false)
    }
  }, [team, selected])
  const player = team.players.find((p) => p.id === selected) || team.players[0]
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
    if (move && id !== selected && !locked) return swap(selected, id)
    setMove(false)
    select(id)
  }
  return (
    <div className="two">
      <Pitch {...{ team, selected, swap, locked }} select={choose} />
      <section>
        <label>
          Formação
          <select
            disabled={locked}
            value={team.formation}
            onChange={(e) => {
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
          <Card team={team} player={player} />
          <div><small>Titular · {team.id}</small><h2>{player.name}</h2>
        <p>
          {player.pos}　•　{player.ovr} OVR
        </p>
        </div></div>
        <button disabled={locked || player.pos === 'GOL'} onClick={() => setMove(!move)}>
          {move ? 'Cancelar movimento' : 'Mover no campo'}
        </button>
        <p>
          {move
            ? 'Escolha outra carta de linha para inverter as posições.'
            : 'Toque para consultar. Arraste uma carta de linha sobre outra ou use Mover no campo.'}
        </p>
        {!full && <p>Dados individuais protegidos pela organização.</p>}
        {protectedPlayer && <p>Atleta recebido em troca. Só a organização pode corrigir os dados.</p>}
        <fieldset disabled={locked || !full || protectedPlayer}>
          <label>
            Nome do jogador
            <input value={player.name} maxLength={56} onChange={(e) => edit({ name: e.target.value })} />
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
            {['heightCm', 'weightKg'].map((k, i) => (
              <label key={k}>
                {i ? 'Peso (kg)' : 'Altura (cm)'}
                <input
                  type="number"
                  value={player[k] ?? ''}
                  onChange={(e) => edit({ [k]: e.target.value ? Number(e.target.value) : null })}
                />
              </label>
            ))}
          </div>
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
function Import({ team, patch, send, run, tab, blocked, admin }) {
  const [image, setImage] = useState(''),
    [draft, setDraft] = useState(null)
  const update = (i, delta) =>
    setDraft({ ...draft, players: draft.players.map((p, j) => (i === j ? { ...p, ...delta } : p)) })
  async function scan() {
    const result = await send({ action: 'image', image: image.split(',')[1] })
    const used = new Set()
    const players = result.players.map((p) => {
      const match =
        team.players.find((x) => !p.uncertain && (admin || !team.traded?.includes(x.id)) && x.name.toLowerCase() === p.name.toLowerCase() && !used.has(x.id))
      if (match) used.add(match.id)
      return { ...p, id: match?.id || '' }
    })
    setDraft({ ...result, version: team.version, players })
  }
  const invalid = draft?.players.some(p => {
    const current = team.players.find(x => x.id === p.id)
    return !current || (!admin && team.traded?.includes(p.id)) || (current.pos === 'GOL') !== (p.pos === 'GOL')
  })
  const duplicates = draft && new Set(draft.players.map(p => p.name.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''))).size !== draft.players.length
  return (
    <section>
      <h2>Leitura do elenco</h2>
      <p>
        Recorte só os titulares. A imagem será enviada ao Gemini gratuito e poderá ser usada pelo Google para
        melhorar produtos. Evite dados pessoais.
      </p>
      <p>
        O OVR serve para conferência. Só nomes reconhecidos com segurança recebem um vínculo automático.
        Confira a identidade de cada atleta e marque os atributos visíveis que deseja aplicar.
      </p>
      {blocked && <p className="warn">A importação exige edição completa liberada na preparação.</p>}
      <input
        aria-label="Imagem do elenco"
        disabled={blocked}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) =>
          run(async () => {
            setDraft(null)
            setImage('')
            setImage(await compress(e.target.files[0]))
          })
        }
      />
      {image && <img className="preview" src={image} alt="Imagem escolhida" />}
      <button disabled={!image || blocked} onClick={() => run(scan)}>
        Ler imagem
      </button>{' '}
      <button onClick={() => tab(1)}>Editar manualmente</button>
      {draft && (
        <>
          <h3>Prévia · {draft.players.length} de 11</h3>
          <label>
            Formação identificada
            <select
              value={draft.formation}
              onChange={(e) => setDraft({ ...draft, formation: e.target.value })}
            >
              <option value="">Manter atual</option>
              {options(Object.keys(TACTICS))}
            </select>
          </label>
          {draft.players.map((p, i) => (
            <div key={i}><div className="row">
              <strong className={p.uncertain ? 'warn' : ''}>
                {p.uncertain ? 'Revisar' : 'OVR'} {p.ovr ?? '?'}
              </strong>
              <input
                aria-label={'Nome lido ' + (i + 1)}
                value={p.name}
                onChange={(e) => update(i, { name: e.target.value })}
              />
              <select
                aria-label={'Posição lida ' + (i + 1)}
                value={p.pos}
                onChange={(e) => update(i, { pos: e.target.value })}
              >
                <option value="">?</option>
                {options(POS)}
              </select>
              <select
                aria-label={'Vincular ao titular ' + (i + 1)}
                value={p.id}
                onChange={(e) => update(i, { id: e.target.value })}
              >
                <option value="">Vincular ao titular…</option>
                {team.players.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </div>
            {p.attributes && Object.keys(p.attributes).length > 0 && (
              <details>
                <summary>Revisar atributos visíveis · {p.name || i + 1}</summary>
                <div className="cols">
                  {fields.filter(([key]) => Object.hasOwn(p.attributes, key)).map(([key, label]) =>
                    <label key={key}>
                      <span><input type="checkbox" checked={!!p.apply?.[key]} onChange={e => update(i, { apply: { ...p.apply, [key]: e.target.checked } })} /> {label}</span>
                      <input type="number" min="10" max="99" value={p.attributes[key]}
                        onChange={e => update(i, { attributes: { ...p.attributes, [key]: e.target.value } })} />
                    </label>)}
                </div>
              </details>
            )}
            </div>
          ))}
          {draft.version !== team.version && <p className="warn">Elenco alterado. Leia a imagem novamente.</p>}
          {invalid && <p className="warn">Vincule cada linha a um titular. Mantenha o goleiro e não altere atletas recebidos em troca.</p>}
          {duplicates && <p className="warn">Corrija os nomes repetidos.</p>}
          <p>Somente as linhas vinculadas serão alteradas. Complete os demais dados no campo.</p>
          <button
            disabled={
              blocked ||
              invalid || duplicates || draft.version !== team.version ||
              draft.players.some(p => Object.entries(p.apply || {}).some(([key, enabled]) => enabled &&
                !(Number.isInteger(+p.attributes[key]) && +p.attributes[key] >= 10 && +p.attributes[key] <= 99))) ||
              !draft.players.length ||
              draft.players.some((p) => !p.name.trim() || !p.pos || !p.id) ||
              new Set(draft.players.map((p) => p.id)).size !== draft.players.length
            }
            onClick={() => {
              const players = team.players.map((p) => {
                const row = draft.players.find((x) => x.id === p.id)
                if (!row) return p
                const detail = p.detail.map((value, i) => row.apply?.[fields[i][0]] ? Number(row.attributes[fields[i][0]]) : value)
                return { ...p, name: row.name, pos: row.pos, detail, ovr: calculateOverall(row.pos, detail) }
              })
              const formation = draft.formation || team.formation
              const order = tacticalLineup({ ...team, formation, players }).map(
                (z) => z.player?.id,
              )
              patch({
                players,
                formation,
                manualXI: { formation, ids: order.every(Boolean) ? order : team.manualXI.ids },
              })
              tab(1)
            }}
          >
            Aplicar ao rascunho
          </button>
        </>
      )}
    </section>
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
    t.players.map((p) => (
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
              <span>{label}</span>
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
        {!state.offers.length && <p>Ainda não há propostas.</p>}
        {state.offers
          .filter((o) => admin || [o.to, o.from].includes(team.id))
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
                      if (confirm('Confirmar a troca dos dois titulares?'))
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
function Competitions({ state, archive, run }) {
  const [sort, setSort] = useState('g')
  const [past, setPast] = useState(null),
    report = past?.report || state.report
  return (
    <section>
      <h2>{past ? 'Arquivo #' + report.edition : phaseName[state.phase]}</h2>
      <div className="actions">
        <button onClick={() => setPast(null)}>Atual</button>
        {state.archives.map((x) => (
          <button key={x.id} onClick={() => run(async () => setPast(await archive(x.id)))}>
            Copa #{x.edition}
          </button>
        ))}
      </div>
      {!report && <p>Quando a organização iniciar a Copa, os jogos e os resultados aparecerão aqui.</p>}
      {report && (
        <>
          <h3>
            {report.format} · #{report.edition}
          </h3>
          {report.champion && <strong>Campeão · {report.champion}</strong>}
          {report.table.length > 0 && (
            <div className="standings">
              <table>
                <caption>Classificação</caption>
                <thead><tr>{['Clube','P','J','V','E','D','SG'].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{report.table.map(([name,...stats], i) =>
                  <tr key={name}><th>{i+1}. {name}</th>{stats.slice(0,6).map((v,j)=><td key={j}>{v}</td>)}</tr>
                )}</tbody>
              </table>
            </div>
          )}
          <h3>Jogos · {report.games.filter(g => g.score).length}/{report.games.length}</h3>
          {report.games.map((g, i) => (
            <article key={i}>
              <small>Jogo {i+1} · {g.stage}</small>
              <div className="score-row"><span>{g.names[0]}</span><b>{g.score?.join(' × ') || '×'}</b><span>{g.names[1]}</span></div>
              {g.pen && <strong>Pênaltis {g.pen.join(' × ')}</strong>}
              {g.from?.some(Boolean) && <small> Origem · {g.from.filter(Boolean).map(n => 'Jogo '+n).join(' / ')}</small>}
            </article>
          ))}
          <div className="actions">
            <button aria-pressed={sort === 'g'} onClick={() => setSort('g')}>Artilharia</button>
            <button aria-pressed={sort === 'a'} onClick={() => setSort('a')}>Assistências</button>
          </div>
          {report.ranking.slice().sort((a,b) => b[sort]-a[sort] || a.name.localeCompare(b.name)).map((p,i) =>
            <p key={i}>{i+1}. <b>{p.name}</b> · {p.team} · {p.g} gols · {p.a} assistências · {p.j} jogos</p>
          )}
        </>
      )}
      {past && (
        <details>
          <summary>Escalações congeladas</summary>
          {past.clubs.map((t) => (
            <article key={t.id}>
              <strong>
                {t.name} · {t.formation}
              </strong>
              <p>
                {tacticalLineup(t)
                  .map((s) => s.pos + ' ' + s.player.name + ' (' + s.player.ovr + ')')
                  .join(' • ')}
              </p>
            </article>
          ))}
        </details>
      )}
      <h3>Histórico de campeões</h3>
      {state.titles.map((x, i) => (
        <article key={i}>
          #{x.edition}　{x.champion}
        </article>
      ))}
    </section>
  )
}
function Club({ session }) {
  const { state, member, logout, send, offline } = session,
    admin = member.role === 'admin'
  const [id, switchClub] = useState(member.club || ids[0]),
    [page, tab] = useState(0),
    [focus, setFocus] = useState(null),
    [draft, setDraft] = useState(null),
    [busy, wait] = useState(false),
    [message, notify] = useState('')
  const current = state.clubs.find((t) => t.id === id),
    team = draft || current,
    stale = draft && draft.version !== current.version
  const locked = busy || offline || state.phase !== 'preparation' || !!stale,
    full = state.full || admin
  const patch = (delta) => {
    notify('')
    setDraft({ ...team, ...delta })
  }
  useEffect(() => {
    if (offline) notify('Sem conexão. O rascunho fica nesta aba até você reconectar.')
  }, [offline])
  const offers = state.offers.filter((o) => [o.from, o.to].includes(id)),
    pending = offers.filter((o) => o.status === 'pending' && o.to === id).length
  const recent = offers.find((o) => o.status === 'accept')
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
                  setDraft(null)
                }}
              >
                {options(ids)}
              </select>
            </>
          )}
          <button onClick={logout}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>
      <main>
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
        {page === 1 && <Lineup key={id} initial={focus} {...{ team, patch, locked, full, admin }} />}
        {page === 2 && <Import key={id} {...{ team, patch, send, run, tab, admin }} blocked={locked || !full} />}
        {page === 3 && (
          <Trades
            key={id + current.version}
            {...{ state, admin, act, run }}
            trades={session.trades}
            team={current}
            locked={locked || !!draft}
          />
        )}
        {page === 4 && <Competitions {...{ state, run }} archive={session.archive} />}
        {(page < 2 || draft) && (
          <footer>
            {draft && <button onClick={() => setDraft(null)}>Descartar rascunho</button>}
            <button
              disabled={locked || !draft}
              onClick={() => act({ action: 'edit', team }, () => setDraft(null))}
            >
              Salvar alterações
            </button>
            <button
              className="primary"
              disabled={locked}
              onClick={() => act({ action: 'edit', team, confirm: true }, () => setDraft(null))}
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
  <Session>{(session) => <Club session={session} />}</Session>,
)

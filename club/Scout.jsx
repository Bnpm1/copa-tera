import { evolution } from './retrospect'
import React, { useState } from 'react'
import { DETAIL_GROUPS, tacticalLineup, squadNo } from '../tv/club/model'

function grades(p) {
  let i = 0
  return DETAIL_GROUPS.map(([, group]) =>
    Math.round(group.reduce((sum) => sum + p.detail[i++], 0) / group.length),
  )
}
function point(i, r) {
  const a = (i * 2 * Math.PI) / DETAIL_GROUPS.length - Math.PI / 2
  return [150 + Math.cos(a) * r, 132 + Math.sin(a) * r]
}
const polygon = (values) => values.map((v, i) => point(i, v * 0.91).join(',')).join(' ')
export function Bars({ a, b }) {
  let i = 0
  return DETAIL_GROUPS.map(([name, group]) => (
    <div className="grades" key={name}>
      <small>{name}</small>
      {group.map(([key, label]) => {
        const x = Math.round(a.detail[i]),
          y = b && Math.round(b.detail[i])
        i++
        return (
          <div key={key}>
            <b>{x}</b>
            <span
              style={{ '--amount': x + '%', '--other': (y || 0) + '%' }}
              data-win={b ? Math.sign(x - y) : 0}
            >
              {label}
            </span>
            <b>{y}</b>
          </div>
        )
      })}
    </div>
  ))
}
export function Scout({ team, player, archive, state, run }) {
  const [id, set] = useState(''),
    [past, save] = useState(null)
  const [history, remember] = useState([])
  async function consult(key) {
    const entry = history.find(x=>x.run===key) || await archive(key)
    remember(prev=>[entry,...prev.filter(x=>x.run!==key)].slice(0,5))
    save(entry)
  }
  const series = evolution(history,player.id)
  const rated = series.filter(point=>Number.isFinite(point.ovr))
  const peak = Math.max(...rated.map(point=>point.ovr))
  const delta = rated.length && player.ovr-rated[0].ovr
  const rival = team.players.find((p) => p.id === id && p.id !== player.id)
  const values = grades(player)
  return (
    <details className="scout">
      <summary>Radar e comparação · 31 atributos</summary>
      <select aria-label="Comparar titular" value={rival?.id || ''} onChange={(e) => set(e.target.value)}>
        <option value="">Escolher outro titular</option>
        {team.players
          .filter((p) => p.id !== player.id)
          .map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {p.ovr}
            </option>
          ))}
      </select>
      <p>
        <b style={{ color: '#7fffd6' }}>{player.name}</b>{' '}
        {rival && <b style={{ color: '#ffbe82' }}>× {rival.name}</b>}
      </p>
      <svg viewBox="0 0 300 264" role="img" aria-label="Médias por categoria">
        {[25, 50, 75, 100].map((r) => (
          <polygon key={r} points={polygon(values.map(() => r))} stroke="#38576d" fill="none" />
        ))}
        <polygon points={polygon(values)} stroke="#77ffdb" fill="#36d5b444" strokeWidth="2" />
        {rival && (
          <polygon points={polygon(grades(rival))} stroke="#ffbe82" fill="#fca45922" strokeWidth="2" />
        )}
        {values.map((v, i) => {
          const [x, y] = point(i, 112)
          return (
            <text key={i} x={x} y={y} textAnchor="middle" fontSize="10" fill="white">
              {DETAIL_GROUPS[i][0]} {v}
            </text>
          )
        })}
      </svg>
      <h3>Evolução na Copa</h3>
      {state.archives.length ? (
        <select
          aria-label="Consultar edição"
          value={past?.run || ''}
          onChange={(e) => {
            const key = e.target.value
            key ? run(() => consult(key)) : save(null)
          }}
        >
          <option value="">Comparar com uma edição</option>
          {state.archives.map((a) => (
            <option key={a.id} value={a.id}>
              Copa #{a.edition}
            </option>
          ))}
        </select>
      ) : (
        <p>Aguardando a primeira escalação arquivada.</p>
      )}
      {past &&
        past.clubs
          .flatMap((c) => c.players)
          .filter((p) => p.id === player.id)
          .map((p) => (
            <p key={p.id}>
              OVR {p.ovr} → {player.ovr} · {p.pos} → {player.pos}
            </p>
          ))}
      {past && <section className="evolution" aria-label="Evolução individual">
        <h4>Histórico de {player.name}</h4>
        <p>Escolha até cinco edições para comparar. As barras mostram a nota geral de 0 a 100.</p>
        {rated.length>0 && <p className="rating-peak">Melhor OVR arquivado na seleção · {peak} ({rated.filter(point=>point.ovr===peak).map(point=>'#'+point.edition).join(', ')})<br/>
          Desde a Copa #{rated[0].edition} · {delta>0?'+':''}{delta} até a ficha atual</p>}
        {series.map(point=><div key={point.run}>
          <strong>#{point.edition} · {point.club || 'Sem vínculo'}</strong>
          {Number.isFinite(point.ovr) && <meter min="0" max="100" value={point.ovr} aria-label={'OVR na Copa '+point.edition}/>}
          <b>{point.ovr ?? '—'}</b>
          <small>{point.contributions == null ? 'Sem registro no ranking' :
            point.contributions+' em gols e assistências · '+point.games+' jogo(s)'}</small>
        </div>)}
        <div><strong>Agora · {team.id}</strong><meter min="0" max="100" value={player.ovr} aria-label="Nota atual"/><b>{player.ovr}</b></div>
        <button type="button" onClick={()=>{remember([]);save(null)}}>Limpar comparação</button>
      </section>}
      <Bars a={player} b={rival} />
    </details>
  )
}
export function Review({ current, team }) {
  const before = tacticalLineup(current)
  const changes = ['name', 'coach', 'creator', 'groundName', 'color', 'bg', 'crestData', 'formation'].flatMap(
    (k, i) =>
      current[k] !== team[k]
        ? [
            [
              'Clube',
              'Técnico',
              'Presidente',
              'Estádio',
              'Cor principal',
              'Segunda cor',
              'Escudo',
              'Formação',
            ][i] +
              ' · ' +
              (k === 'crestData' ? 'alterado' : team[k] || 'padrão'),
          ]
        : [],
  )
  const same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null)
  if (!same(current.strategy, team.strategy))
    changes.push('Personalidade tática · ' + (team.strategy ? 'personalizada' : 'automática'))
  const plans = new Set([...Object.keys(current.gamePlans || {}), ...Object.keys(team.gamePlans || {})])
  for (const id of plans)
    if (!same(current.gamePlans?.[id], team.gamePlans?.[id]))
      changes.push('Plano contra ' + id + ' · ' + (team.gamePlans?.[id] ? 'definido' : 'removido'))
  tacticalLineup(team).forEach(({ player: p, pos }, i) => {
    const old = before.find((x) => x.player.id === p.id)
    if (!old) return
    const previous = squadNo(current, old.player, i), number = squadNo(team, p, i)
    if (number !== previous) changes.push(p.name + ' · camisa ' + previous + ' → ' + number)
    if (before[i].player.id !== p.id || old.pos !== pos)
      changes.push(p.name + ' · ' + old.pos + ' → ' + pos + ' (vaga ' + (i + 1) + ')')
    if ((old.player.photo || null) !== (p.photo || null))
      changes.push(p.name + ' · foto ' + (p.photo ? 'nova' : 'removida'))
    if (!same({ ...old.player, photo: 0 }, { ...p, photo: 0 }))
      changes.push(p.name + ' · ficha alterada · OVR ' + old.player.ovr + ' → ' + p.ovr)
  })
  return (
    <details>
      <summary>Revisar alterações ({changes.length})</summary>
      {changes.map((x, i) => (
        <p key={i}>{x}</p>
      ))}
    </details>
  )
}

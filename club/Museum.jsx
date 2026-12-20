import { fixtureIds } from '../tv/club/fixtures'
import React, { useState } from 'react'
import { stadiumNames } from '../tv/club/model'
import { Trophy } from 'lucide-react'

export default function Museum({ team, state, titles, run, archive }) {
  const [past, open] = useState(null)
  const report = past?.report || state.report
  const clubs = past?.clubs || state.clubs
  const games = (report?.games || []).filter(g => g.score && fixtureIds(g, clubs).includes(team.id))
  const form = games.map(g => {
    const i = fixtureIds(g, clubs).indexOf(team.id)
    return Math.sign(g.score[i] - g.score[1-i])
  })
  const wins = form.filter((v) => v === 1).length,
    draws = form.filter((v) => v === 0).length
  const top = [...team.players].sort((a, b) => b.ovr - a.ovr).slice(0, 3)
  return (
    <section className="museum">
      <div className="arena">
        <small>CASA · {team.id}</small>
        <h2>{team.groundName || stadiumNames[team.id]}</h2>
        <svg viewBox="0 0 460 130" aria-hidden="true">
          <defs>
            <pattern id="seats" width="8" height="6" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="2" fill="var(--kit)" />
            </pattern>
          </defs>
          <ellipse
            cx="230"
            cy="70"
            rx="225"
            ry="59"
            fill="url(#seats)"
            stroke="var(--trim)"
            strokeWidth="5"
          />
          <path d="M82 118L140 40H320L378 118Z" fill="#167253" stroke="#acdfbe" strokeWidth="2" />
          <path d="M230 40V118M123 63H158L136 98H97M337 63H302L324 98H363" fill="none" stroke="white" />
          <ellipse cx="230" cy="78" rx="27" ry="12" fill="none" stroke="white" />
        </svg>
      </div>
      <h3>Sala de troféus</h3>
      <div className="actions">
        {titles.map((t) => (
          <strong key={t.edition}>
            <Trophy color="#ffdc87" /> Copa #{t.edition}
          </strong>
        ))}
        {!titles.length && 'Em busca do primeiro título'}
      </div>
      <h3>Destaques por OVR</h3>
      {top.map((p) => (
        <p key={p.id}>
          {p.name} · {p.pos} · <b>{p.ovr}</b>
        </p>
      ))}
      <h3>Campanha</h3>
      <select
        aria-label="Campanha da edição"
        value={past?.run || ''}
        onChange={(e) => {
          const id = e.target.value
          id ? run(async () => open(await archive(id))) : open(null)
        }}
      >
        <option value="">Atual</option>
        {state.archives.map((a) => (
          <option key={a.id} value={a.id}>
            Copa #{a.edition}
          </option>
        ))}
      </select>
      {games.length ? (
        <>
          <p>
            {wins} V · {draws} E · {games.length - wins - draws} D ·{' '}
            {Math.round(((3 * wins + draws) * 100) / (3 * games.length))}% de aproveitamento no tempo de jogo
          </p>
          {games
            .slice(-5)
            .reverse()
            .map((g, i) => (
              <article key={i}>
                {g.names[0]} {g.score.join(' × ')} {g.names[1]}
              </article>
            ))}
        </>
      ) : (
        <p>Sem resultados nesta edição.</p>
      )}
    </section>
  )
}

import React, { useState } from 'react'
import { phaseName } from './session'
import { tacticalLineup } from '../tv/club/model'

export default function Competitions({ state, archive, run }) {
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

import { fixtureIds, sameFixture } from '../tv/club/fixtures'
import { athlete, rankingById } from './retrospect'
import React, { useState } from 'react'
import { phaseName } from './session'
import { tacticalLineup } from '../tv/club/model'

const totals = ({g,a,j}) =>
  [g + (g === 1 ? ' gol' : ' gols'), a + (a === 1 ? ' assistência' : ' assistências'),
    j + (j === 1 ? ' jogo' : ' jogos')].join(' · ')

export default function Competitions({ state, archive, run, admin, act, Card, busy }) {
  const [sort, setSort] = useState('g')
  const [past, setPast] = useState(null),
    report = past?.report || state.report
  const [other, compare] = useState(null)
  const clubs = past?.clubs || state.clubs
  const tv = ['127.0.0.1', 'localhost'].includes(location.hostname)
    ? 'http://127.0.0.1:8899'
    : 'https://tera-tv.onrender.com'
  const stages = new Map()
  report?.games.forEach((g, i) => {
    if (!stages.has(g.stage)) stages.set(g.stage, [])
    stages.get(g.stage).push({ ...g, n: i + 1 })
  })
  const [search, setSearch] = useState('')
  const previous = other && rankingById(other.report,other.clubs)
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  const leaders = report?.ranking.slice().sort((a, b) => b[sort] - a[sort] || a.name.localeCompare(b.name))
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
                <thead>
                  <tr>
                    {['Clube', 'P', 'J', 'V', 'E', 'D', 'SG'].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.table.map(([name, ...stats], i) => (
                    <tr key={name}>
                      <th>
                        {i + 1}. {name}
                      </th>
                      {stats.slice(0, 6).map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h3>
            Jogos · {report.games.filter((g) => g.score).length}/{report.games.length}
          </h3>
          {!past && state.phase === 'running' && (
            <>
              {state.channel && (
                <a target="_blank" rel="noreferrer" href={tv + '/#' + state.channel}>
                  Assistir na TeraTV ↗
                </a>
              )}
              {admin && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const link = e.currentTarget.elements.viewer.value.trim()
                    if (!link.startsWith(tv + '/#') || !/^[a-f0-9]{64}$/.test(link.slice(tv.length + 2)))
                      return alert('Cole o link completo do espectador da TeraTV.')
                    act({ action: 'broadcast', version: state.version, channel: link.slice(tv.length + 2) })
                  }}
                >
                  <label>
                    Link do espectador para os presidentes
                    <input name="viewer" type="url" required />
                  </label>
                  <button disabled={busy}>Compartilhar transmissão</button>
                  {state.channel && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act({ action: 'broadcast', version: state.version, channel: null })}
                    >
                      Remover link
                    </button>
                  )}
                </form>
              )}
            </>
          )}
          <label>
            Comparar confrontos e titulares com
            <select
              disabled={busy}
              value={other?.run || ''}
              onChange={(e) => {
                const key = e.target.value
                key ? run(async () => compare(await archive(key))) : compare(null)
              }}
            >
              <option value="">Escolher edição</option>
              {state.archives.map((x) => (
                <option key={x.id} value={x.id}>
                  Copa #{x.edition}
                </option>
              ))}
            </select>
          </label>
          <div className="rounds">
            {[...stages].map(([stage, games]) => (
              <div key={stage}>
                <h4>{stage}</h4>
                {games.map((g) => (
                  <details key={g.n} id={'game-' + g.n}>
                    <summary>
                      Jogo {g.n}
                      <span className="score-row">
                        <span>{g.names[0]}</span>
                        <b>{g.score?.join(' × ') || '×'}</b>
                        <span>{g.names[1]}</span>
                      </span>
                      {g.pen && <strong>Pênaltis {g.pen.join(' × ')}</strong>}
                    </summary>
                    {g.from?.filter(Boolean).map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          const target = document.getElementById('game-' + n)
                          if (target) {
                            target.open = true
                            target.scrollIntoView({ block: 'center' })
                          }
                        }}
                      >
                        Origem · Jogo {n}
                      </button>
                    ))}
                    {g.names.map((name, i) => {
                      const t = clubs.find((c) => c.id === fixtureIds(g, clubs)[i])
                      if (!t) return null
                      const old = other?.clubs.find((c) => c.id === t.id)
                      return (
                        <div key={i}>
                          <h4>
                            {name} · {t.formation}
                          </h4>
                          {tacticalLineup(t).map(({ player, pos }) => (
                            <div key={player.id}>
                              {pos} · {player.name}{' '}
                              {old && !old.players.some((p) => p.id === player.id) && ' · novo'}
                            </div>
                          ))}
                          {old && (
                            <p>
                              #{other.report.edition} · {old.formation} ·{' '}
                              {tacticalLineup(old)
                                .map((s) => s.pos + ' ' + s.player.name)
                                .join(' / ')}
                            </p>
                          )}
                        </div>
                      )
                    })}
                    {other && (
                      <p>
                        Confrontos em #{other.report.edition} ·{' '}
                        {other.report.games
                          .filter((x) => x.score && sameFixture(g, clubs, x, other.clubs))
                          .map((x) => x.names[0] + ' ' + x.score.join(' × ') + ' ' + x.names[1])
                          .join(' / ') || 'Sem confronto identificado'}
                      </p>
                    )}
                  </details>
                ))}
              </div>
            ))}
          </div>
          <h3>Seleção por participações em gols</h3>
          <p>Até 11 destaques por gols e assistências, sem simular uma formação.</p>
          <div className="honors">
            {[...leaders]
              .sort((a, b) => b.g + b.a - a.g - a.a || a.name.localeCompare(b.name))
              .slice(0, 11)
              .map((p, i) => {
                const match = athlete(p, clubs)
                return (
                  <article key={i}>
                    {match ? <Card team={match.team} player={match.player} /> : p.name}
                    <div>
                      {p.team} · {p.g + p.a}
                    </div>
                  </article>
                )
              })}
          </div>
          <div className="actions">
            <button aria-pressed={sort === 'g'} onClick={() => setSort('g')}>
              Artilharia
            </button>
            <button aria-pressed={sort === 'a'} onClick={() => setSort('a')}>
              Assistências
            </button>
          </div>
          <label>Buscar atleta ou clube
            <input type="search" value={search} onChange={e=>setSearch(e.target.value)} />
          </label>
          {other && <p>Comparação com a Copa #{other.report.edition}. A lista inclui quem marcou ou deu assistência.</p>}
          {leaders.map((p, i) => {
            if (!normalize(p.name+' '+p.team).includes(normalize(search.trim()))) return null
            const prior = previous?.get(athlete(p,clubs)?.player.id)
            return <article key={i} className="player-record">
              <b>{i+1}. {p.name} · {p.team}</b>
              <p>{totals(p)}</p>
              <span>{p.g+p.a} {p.g+p.a===1 ? 'participação' : 'participações'} · {p.j ? ((p.g+p.a)/p.j).toFixed(2).replace('.',',') : '—'} por jogo</span>
              {other && (prior ? <p>Copa #{other.report.edition} · {totals(prior)} · Variação de participações {p.g+p.a>prior.g+prior.a ? '+' : ''}{p.g+p.a-prior.g-prior.a}</p>
                : <p>Sem registro comparável nessa edição.</p>)}
            </article>
          })}
          {!leaders.some(p=>normalize(p.name+' '+p.team).includes(normalize(search.trim()))) &&
            <p>Nenhum atleta encontrado neste ranking.</p>}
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

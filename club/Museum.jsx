import { campaign } from './retrospect'
import React, { useState } from 'react'
import { fixtureIds } from '../tv/club/fixtures.js'
import { Trophy } from '../src/Icons'

export default function Museum({ team, state, titles, run, archive, badge }) {
  const [past, open] = useState(null)
  const report = past?.report || state.report
  const clubs = past?.clubs || state.clubs
  const { matches, scored, conceded, clean } = campaign(report, clubs, team.id)
  const count = (r) => matches.filter((m) => m.result === r).length
  const wins = count('V'),
    draws = count('E')
  return (
    <aside className="museum">
      <h2>Sala de troféus</h2>
      {titles.length ? (
        <div className="trophy-wall">
          {[...titles].sort((a, b) => b.edition - a.edition).map((t) => {
            const entry = state.archives.find((a) => a.edition === t.edition)
            const cup = <><Trophy size={44} aria-hidden="true" /><strong>Copa #{t.edition}</strong></>
            return entry ? (
              <button
                key={t.edition}
                title="Ver campanha"
                aria-pressed={past?.run === entry.id}
                onClick={() => run(async () => open(await archive(entry.id)))}
              >
                {cup}
              </button>
            ) : (
              <div key={t.edition}>{cup}</div>
            )
          })}
        </div>
      ) : (
        <p>Em busca do primeiro título.</p>
      )}
      <div className="run-head">
        <h2>Campanha{report && !state.archives.length && ' na Copa #' + report.edition}</h2>
        {state.archives.length > 0 && (
          <select
            aria-label="Campanha da edição"
            value={past?.run || ''}
            onChange={(e) => {
              const id = e.target.value
              id ? run(async () => open(await archive(id))) : open(null)
            }}
          >
            <option value="">{state.report ? 'Copa #' + state.report.edition + ', atual' : 'Atual'}</option>
            {state.archives.map((a) => (
              <option key={a.id} value={a.id}>Copa #{a.edition}</option>
            ))}
          </select>
        )}
      </div>
      {matches.length ? (
        <>
          <div className="run-record">
            {[['Vitórias', wins], ['Empates', draws], ['Derrotas', matches.length - wins - draws]].map(([label, n]) => (
              <span key={label}><b>{n}</b>{label}</span>
            ))}
          </div>
          <p>
            {scored} gols a favor, {conceded} contra. {clean} sem sofrer gols.{' '}
            {Math.round(((3 * wins + draws) * 100) / (3 * matches.length))}% de aproveitamento no tempo de jogo.
          </p>
          <ol className="form-strip" aria-label="Últimos cinco jogos, do mais recente ao mais antigo">
            {matches.slice(-5).reverse().map(({ game, result }, i) => {
              const side = fixtureIds(game, clubs).indexOf(team.id)
              const rival = clubs.find((c) => c.id === fixtureIds(game, clubs)[1 - side])
              return (
                <li key={i}>
                  <b data-result={result} title={{ V: 'Vitória', E: 'Empate', D: 'Derrota' }[result]}>{result}</b>
                  {rival && badge(rival) ? <img src={badge(rival)} alt="" /> : <i />}
                  <span>{game.names[1 - side]}</span>
                  <strong>
                    {game.pen && <small>({game.pen[side]} × {game.pen[1 - side]})</small>}
                    {game.score[side]} × {game.score[1 - side]}
                  </strong>
                </li>
              )
            })}
          </ol>
        </>
      ) : (
        <p>Os resultados aparecem depois do primeiro jogo.</p>
      )}
    </aside>
  )
}

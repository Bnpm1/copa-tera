import React, { useState } from 'react'
import { TACTICS, plans, mentality, tacticalLineup, lineupCoordinates, calculateOverall, ids } from '../tv/club/model'
import { options } from './editor'

const axes = [
  ['risk', 'Risco', 'Conservar', 'Arriscar'],
  ['width', 'Amplitude', 'Centro', 'Pontas'],
  ['press', 'Pressão', 'Recuar', 'Adiantar'],
]
const lines = [
  ['Ataque', ['PE', 'PD', 'CA', 'ATA']],
  ['Meio', ['VOL', 'MC', 'MEI', 'ME', 'MD']],
  ['Defesa', ['GOL', 'LD', 'LE', 'ZAG']],
]
// Nota do setor com cada atleta avaliado na vaga em que vai jogar.
function sectors(team) {
  const slots = tacticalLineup(team)
  return lines.map(([name, spots]) => {
    const notes = slots.filter((z) => spots.includes(z.pos)).map((z) => calculateOverall(z.pos, z.player.detail))
    return [name, notes.reduce((sum, n) => sum + n, 0) / (notes.length || 1)]
  })
}
const one = (n) => n.toFixed(1).replace('.', ',')

function Strategy({ value, change, legend }) {
  return (
    <div className="axes" role="group" aria-label={legend}>
      <label className="switch">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => change(e.target.checked ? { risk: 0, width: 0, press: 0 } : null)}
        />
        Personalizar estratégia
      </label>
      {value &&
        axes.map(([key, label, low, high]) => (
          <label key={key} className="axis">
            <span>
              <strong>{label}</strong>
              <output>{value[key] > 0 ? '+' : ''}{Math.round(value[key] * 100)}</output>
            </span>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              aria-label={label + ' · de ' + low + ' a ' + high}
              value={Math.round(value[key] * 100)}
              onChange={(e) => change({ ...value, [key]: Number(e.target.value) / 100 })}
            />
            <small><span>{low}</span><span>{high}</span></small>
          </label>
        ))}
    </div>
  )
}
function Board({ team }) {
  const spots = lineupCoordinates(team)
  return (
    <div className="mini-pitch" aria-hidden="true">
      {tacticalLineup(team).map(({ player, pos }, i) => (
        <i key={player.id} data-away={pos !== player.pos} style={{ left: spots[i][0] + '%', top: spots[i][1] + '%' }}>
          {pos}
        </i>
      ))}
    </div>
  )
}
function Plan({ team }) {
  const lean = mentality(team)
  const adapted = tacticalLineup(team).filter((z) => z.pos !== z.player.pos)
  return (
    <div className="plan-card">
      <p>
        <strong>{lean > 0 ? 'Ofensiva' : lean < 0 ? 'Defensiva' : 'Equilibrada'}</strong> {plans[team.formation]?.[1]}
      </p>
      {['Pressão', 'Apoio', 'Cobertura'].map((label, i) => {
        const level = 3 + (i === 2 ? -lean : lean)
        return (
          <div className="level" key={label}>
            <span>{label}</span>
            <b role="img" aria-label={level + ' de 5'}>
              {[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= level} />)}
            </b>
          </div>
        )
      })}
      {adapted.length > 0 && (
        <details>
          <summary>{adapted.length} fora da posição natural</summary>
          {adapted.map((z) => <p key={z.player.id}>{z.player.name} · {z.player.pos} → {z.pos}</p>)}
        </details>
      )}
    </div>
  )
}
export default function Tactics({ team, clubs, patch, locked }) {
  const shapes = Object.keys(TACTICS)
  const [other, compare] = useState(() => shapes.find((f) => f !== team.formation)),
    [rival, face] = useState(() => ids.find((id) => id !== team.id))
  const reshape = (formation) => ({
    ...team,
    formation,
    manualXI: { formation, ids: tacticalLineup({ ...team, formation, manualXI: null }).map((z) => z.player.id) },
  })
  const pick = (formation) => {
    if (formation === team.formation) return
    if (other === formation) compare(team.formation)
    const next = reshape(formation)
    patch({ formation, manualXI: next.manualXI })
  }
  const alt = other === team.formation ? shapes.find((f) => f !== team.formation) : other
  const option = reshape(alt),
    now = sectors(team),
    then = sectors(option)
  const plan = team.gamePlans || {}
  const setPlan = (id, value) => {
    const next = { ...plan }
    if (value) next[id] = value
    else delete next[id]
    patch({ gamePlans: next })
  }
  const name = (id) => clubs.find((c) => c.id === id)?.name || id
  const chosen = ids.filter((id) => id !== team.id && plan[id])
  return (
    <div className="tactics">
      <section>
        <h2>Personalidade tática</h2>
        <p>Define como o time joga em todas as partidas da Copa.</p>
        <fieldset disabled={locked}>
          <Strategy legend="Personalidade tática" value={team.strategy} change={(strategy) => patch({ strategy })} />
        </fieldset>
        {!team.strategy && <p>Automática: o jogo escolhe pelo técnico e pelo clube.</p>}
      </section>
      <section>
        <h2>Plano por adversário</h2>
        <p>Vale só contra o clube escolhido, no lugar da personalidade padrão.</p>
        <label>
          Adversário
          <select value={rival} onChange={(e) => face(e.target.value)}>
            {ids.filter((id) => id !== team.id).map((id) => (
              <option key={id} value={id}>{name(id)}{plan[id] ? ' · com plano' : ''}</option>
            ))}
          </select>
        </label>
        <fieldset disabled={locked}>
          <Strategy legend={'Plano contra ' + name(rival)} value={plan[rival]} change={(v) => setPlan(rival, v)} />
        </fieldset>
        {chosen.length > 0 && (
          <div className="plan-list">
            {chosen.map((id) => (
              <button key={id} type="button" aria-pressed={id === rival} onClick={() => face(id)}>{name(id)}</button>
            ))}
          </div>
        )}
      </section>
      <section className="wide">
        <h2>Formação tática</h2>
        <div className="shapes">
          <div>
            <label>
              Formação atual
              <select disabled={locked} value={team.formation} onChange={(e) => pick(e.target.value)}>
                {options(shapes)}
              </select>
            </label>
            <Board team={team} />
            <Plan team={team} />
          </div>
          <div>
            <label>
              Comparar com
              <select value={alt} onChange={(e) => compare(e.target.value)}>
                {options(shapes.filter((f) => f !== team.formation))}
              </select>
            </label>
            <Board team={option} />
            <Plan team={option} />
          </div>
          <div className="versus-shapes">
            <h3>Comparar formações</h3>
            <p>Nota de cada setor com os titulares na vaga em que jogariam.</p>
            <table>
              <thead><tr><th>Setor</th><th>{team.formation}</th><th>{alt}</th></tr></thead>
              <tbody>
                {now.map(([label, value], i) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td data-best={value >= then[i][1]}>{one(value)}</td>
                    <td data-best={then[i][1] >= value}>{one(then[i][1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" disabled={locked} onClick={() => pick(alt)}>Usar {alt}</button>
          </div>
        </div>
      </section>
    </div>
  )
}

import React, { useState } from 'react'
import { TACTICS, plans, mentality, tacticalLineup, lineupCoordinates, calculateOverall, ids } from '../tv/club/model'
import { options } from './editor'

const axes = [
  ['risk', 'Risco', 'Conservar', 'Arriscar', '#ff8f7d'],
  ['width', 'Amplitude', 'Centro', 'Pontas', '#35e4ff'],
  ['press', 'Pressão', 'Recuar', 'Adiantar', '#ffcf4a'],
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

// Sem valor, o jogo escolhe a estratégia. Mexer em um eixo passa para a personalizada.
function Strategy({ value, change, legend }) {
  return (
    <div className="axes" role="group" aria-label={legend} data-auto={!value}>
      <label className="switch">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => change(e.target.checked ? { risk: 0, width: 0, press: 0 } : null)}
        />
        Personalizar estratégia
      </label>
      {axes.map(([key, label, low, high, tint]) => {
        const at = Math.round((value?.[key] || 0) * 100)
        return (
          <label key={key} className="axis" style={{ '--tint': tint, '--from': Math.min(50, 50 + at / 2) + '%', '--to': Math.max(50, 50 + at / 2) + '%' }}>
            <span>
              <strong>{label}</strong>
              <output>{value ? (at > 0 ? '+' : '') + at : 'Auto'}</output>
            </span>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              aria-label={label + ', de ' + low + ' a ' + high}
              value={at}
              onChange={(e) => change({ risk: 0, width: 0, press: 0, ...value, [key]: Number(e.target.value) / 100 })}
            />
            <small><span>{low}</span><span>{high}</span></small>
          </label>
        )
      })}
    </div>
  )
}
// Desenho da estratégia no campo: só ilustra, não muda a escalação.
function lean([x, y], pos, plan) {
  if (!plan || pos === 'GOL') return [x, y]
  const back = ['ZAG', 'VOL'].includes(pos)
  const up = back ? plan.press * 6 + plan.risk * 2 : plan.risk * 6 + plan.press * 3
  return [Math.min(92, Math.max(8, 50 + (x - 50) * (1 + plan.width * 0.16))), Math.max(9, y - up)]
}
function Pitch({ team, plan, Face }) {
  const spots = lineupCoordinates(team)
  return (
    <div className="mini-pitch" aria-hidden="true">
      {tacticalLineup(team).map(({ player, pos }, i) => {
        const [x, y] = lean(spots[i], pos, plan),
          // Para onde a estratégia empurra o atleta: ele ensaia o passo em laço.
          dx = Math.round((x - spots[i][0]) * 2.5),
          dy = Math.round((y - spots[i][1]) * 3)
        return (
          <i key={player.id} title={player.name} data-away={pos !== player.pos} data-walk={!!(dx || dy)} style={{ left: x + '%', top: y + '%', '--dx': dx + 'px', '--dy': dy + 'px' }}>
            <Face {...{ team, player }} size={42} />
            <b>{pos}</b>
          </i>
        )
      })}
    </div>
  )
}
function Plan({ team }) {
  const tone = mentality(team)
  const adapted = tacticalLineup(team).filter((z) => z.pos !== z.player.pos)
  return (
    <div className="plan-card">
      <p>
        <strong>{tone > 0 ? 'Ofensiva' : tone < 0 ? 'Defensiva' : 'Equilibrada'}.</strong> {plans[team.formation]?.[1]}
      </p>
      {adapted.length > 0 && (
        <details>
          <summary>{adapted.length} fora da posição natural</summary>
          {adapted.map((z) => <p key={z.player.id}>{z.player.name}: {z.player.pos} → {z.pos}</p>)}
        </details>
      )}
    </div>
  )
}
export default function Tactics({ team, clubs, patch, locked, Face }) {
  const shapes = Object.keys(TACTICS)
  const [other, compare] = useState(() => shapes.find((f) => f !== team.formation)),
    [rival, face] = useState('')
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
  const value = rival ? plan[rival] : team.strategy
  const shown = value || team.strategy
  return (
    <div className="tactics">
      <section>
        <h2>Estratégia</h2>
        <label>
          Vale para
          <select value={rival} onChange={(e) => face(e.target.value)}>
            <option value="">Todas as partidas</option>
            {ids.filter((id) => id !== team.id).map((id) => (
              <option key={id} value={id}>Só contra {name(id)}{plan[id] ? ' (com plano)' : ''}</option>
            ))}
          </select>
        </label>
        <fieldset disabled={locked}>
          <Strategy
            legend={rival ? 'Plano contra ' + name(rival) : 'Personalidade tática'}
            value={value}
            change={(v) => (rival ? setPlan(rival, v) : patch({ strategy: v }))}
          />
        </fieldset>
        {!value && (
          <p>
            {rival
              ? 'Sem plano próprio: vale a estratégia de todas as partidas.'
              : 'Automática: o jogo escolhe pelo técnico e pelo clube.'}
          </p>
        )}
        {chosen.length > 0 && (
          <div className="plan-list" role="group" aria-label="Planos definidos">
            {chosen.map((id) => (
              <button key={id} type="button" aria-pressed={id === rival} onClick={() => face(id === rival ? '' : id)}>
                Contra {name(id)}
              </button>
            ))}
          </div>
        )}
      </section>
      <section>
        <div className="shapes">
          <div>
            <label>
              Formação atual
              <select disabled={locked} value={team.formation} onChange={(e) => pick(e.target.value)}>
                {options(shapes)}
              </select>
            </label>
            <Pitch team={team} plan={shown} Face={Face} />
            <Plan team={team} />
          </div>
          <div>
            <label>
              Comparar com
              <span className="pick-shape">
                <select value={alt} onChange={(e) => compare(e.target.value)}>
                  {options(shapes.filter((f) => f !== team.formation))}
                </select>
                <button type="button" disabled={locked} onClick={() => pick(alt)}>Usar</button>
              </span>
            </label>
            <Pitch team={option} plan={shown} Face={Face} />
            <Plan team={option} />
          </div>
        </div>
        <div className="shape-notes" role="group" aria-label="Nota de cada setor nas duas formações">
          <h3>Nota por setor</h3>
          {now.map(([label, mine], i) => {
            const theirs = then[i][1]
            return (
              <div className="mirror" key={label}>
                <b data-best={mine >= theirs}>{one(mine)}</b>
                <i><span style={{ width: mine + '%' }} /></i>
                <small>{label}</small>
                <i><span style={{ width: theirs + '%' }} /></i>
                <b data-best={theirs >= mine}>{one(theirs)}</b>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function HalfTime({ team, half, rival, run, act, busy }) {
  const panel = React.useRef(null)
  React.useEffect(() => { panel.current?.scrollIntoView({ block: 'start' }) }, [])
  const saved = half.plans[team.id]
  const [formation, setFormation] = useState(saved?.formation || team.formation)
  const [strategy, setStrategy] = useState(saved ? saved.strategy : team.gamePlans?.[rival.id] || team.strategy || null)
  const sent = saved?.formation === formation && ['risk','press','width'].every(k => saved.strategy?.[k] === strategy?.[k])
  return (
    <section ref={panel} className="tactics" aria-label="Intervalo">
      <h2>Intervalo contra {rival.name}</h2>
      <p>Os mesmos jogadores seguem em campo. O último plano enviado vale só para esta partida. Sem envio, o plano atual continua.</p>
      <fieldset disabled={busy}>
        <label>Formação do segundo tempo
          <select value={formation} onChange={e => setFormation(e.target.value)}>{options(Object.keys(TACTICS))}</select>
        </label>
        <p>{plans[formation][1]}</p>
        <Strategy value={strategy} change={setStrategy} legend="Estratégia para o segundo tempo" />
        <button type="button" disabled={sent} onClick={() => act({action:'halfPlan', run, windowId:half.id, formation, strategy})}>
          {sent ? 'Plano enviado' : 'Enviar plano para o 2º tempo'}
        </button>
        <p role="status">{sent ? 'Confirmado. Aguardando o organizador.' : saved ? 'Alterações pendentes. Reenvie antes da retomada.' : 'Envie antes de o organizador retomar o jogo.'}</p>
      </fieldset>
    </section>
  )
}

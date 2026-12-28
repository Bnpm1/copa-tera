import { assignShirt } from '../tv/club/shirts.js'
import { changePosition } from '../tv/club/position.js'
import React, { useState, useEffect, useRef } from 'react'
import { fields, options } from './editor'
import { TACTICS, POS, squadNo, calculateOverall, tacticalLineup, lineupCoordinates } from '../tv/club/model'
import { Scout } from './Scout'
import Photo from './Photo'
function Pitch({ crest, Card, team, selected, select, swap, locked, move: picking }) {
  const coords = lineupCoordinates(team)
  const pointer = useRef(null),
    dragged = useRef(false)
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
    const dx = e.clientX - down.x,
      dy = e.clientY - down.y
    if (!down.moved && Math.hypot(dx, dy) < 7) return
    down.moved = dragged.current = true
    const hit = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((el) => el.matches('button.card') && el.dataset.player !== down.id)
    setDrag({ id: down.id, dx, dy, target: hit?.dataset.player })
  }
  function end(e) {
    const down = pointer.current
    if (!down || down.pointerId !== e.pointerId) return
    if (down.moved && e.type === 'pointerup' && !locked) {
      const hit = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find((el) => el.matches('button.card') && el.dataset.player !== down.id)
      if (hit) swap(down.id, hit.dataset.player)
    }
    pointer.current = null
    setDrag(null)
  }
  return (
    <div className="pitch" role="group" data-picking={picking} aria-label="Onze titulares">
      <img className="pitch-crest" src={crest} alt="" draggable="false" />
      <div className="lines">
        <i />
      </div>
      {tacticalLineup(team).map(({ player: p, pos }, i) => {
        const [x, y] = coords[i]
        const moving = drag?.id === p.id
        return (
          <button
            type="button"
            className="card"
            style={{
              left: x + '%',
              top: y + '%',
              translate: moving ? drag.dx + 'px ' + drag.dy + 'px' : undefined,
            }}
            key={p.id}
            data-player={p.id}
            data-slot={pos}
            data-away={pos !== p.pos}
            data-drag={moving ? 'moving' : drag?.target === p.id && i ? 'target' : undefined}
            data-movable={!locked && i !== 0}
            aria-label={p.name + ' · ' + pos + ' · ' + p.ovr + ' OVR'}
            aria-pressed={selected === p.id}
            onPointerDown={(e) => start(e, p.id)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onLostPointerCapture={end}
            onClick={(e) => {
              if (!e.detail || !dragged.current) select(p.id)
            }}
            title={p.name + ' · ' + pos + ' · Origem ' + p.pos}
          >
            <Card team={team} player={p} pos={pos} index={i} />
          </button>
        )
      })}
    </div>
  )
}
export default function Lineup({ crest, Card, team, patch, full, locked, initial, admin, session, history }) {
  const panel = useRef(null)
  const [wide, expand] = useState(false)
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
  const fieldPos = slots.find((z) => z.player.id === player.id).pos
  const numbers = new Map(team.players.map((p,i) => [squadNo(team,p,i), p]))
  const protectedPlayer = !admin && team.traded?.includes(player.id)
  function edit(delta) {
    const p = { ...changePosition(player, delta.pos || player.pos), ...delta }
    if (delta.detail) delete p.positionBase
    p.ovr = calculateOverall(p.pos, p.detail)
    patch({ players: team.players.map((row) => (row.id === p.id ? p : row)) })
  }
  function swap(from, to) {
    const order = team.manualXI.ids
    if (locked || ![from, to].every((id) => order.indexOf(id) > 0)) return
    patch({
      manualXI: { ...team.manualXI, ids: order.map((id) => (id === from ? to : id === to ? from : id)) },
    })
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
      <div ref={panel} className={'pitch-panel' + (wide ? ' wide' : '')}>
        <div className="actions">
          <button disabled={locked || !history.back} onClick={history.undo}>
            Desfazer
          </button>
          <button disabled={locked || !history.next} onClick={history.redo}>
            Refazer
          </button>
          <button
            onClick={async () => {
              if (document.fullscreenElement) return document.exitFullscreen()
              if (wide) return expand(false)
              try {
                await panel.current.requestFullscreen()
              } catch {
                expand(true)
              }
            }}
          >
            Tela cheia / sair
          </button>
        </div>
        <p role="status" className="move-hint">
          {locked
            ? 'Escalação bloqueada'
            : move
              ? player.name +
                ' · ' +
                fieldPos +
                ' — toque em outra carta para trocar ou na mesma para cancelar.'
              : 'Toque em duas cartas para trocar de posição ou arraste uma sobre a outra.'}
        </p>
        <div className="readable-player" aria-live="polite" aria-atomic="true">
          <b key={player.id}>{player.name}</b>
          <span>{fieldPos} · {player.ovr} OVR</span>
        </div>
        <Pitch crest={crest} Card={Card} {...{ team, selected, swap, locked, move }} select={choose} />
        <details className="field-list">
          <summary>Ver os 11 em lista</summary>
          <p>{locked ? 'Selecione para consultar a ficha.' : 'Toque em dois jogadores de linha para trocar. Toque de novo no primeiro para cancelar.'}</p>
          {slots.map(({player:p,pos})=><button type="button" key={p.id}
            aria-pressed={p.id===selected} onClick={()=>choose(p.id)}>
            <strong>{pos}</strong><span>#{squadNo(team,p,team.players.indexOf(p))} · {p.name}</span><b>{p.ovr} OVR</b>
          </button>)}
        </details>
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
          <div>
            <small>Titular · {team.id}</small>
            <h2>{player.name}</h2>
            <p>
              {fieldPos} em campo · {player.ovr} OVR
            </p>
          </div>
        </div>
        <label>
          Número da camisa
          <select disabled={locked} value={squadNo(team,player,team.players.indexOf(player))}
            onChange={e => {
              setMove(false)
              patch({ shirtNumbers: assignShirt(team, player.id, Number(e.target.value)) })
            }}>
            {Array.from({length:99}, (_,i) => {
              const n = i+1, owner = numbers.get(n)
              return <option key={n} value={n}>{owner && owner.id !== player.id ? n+' · Trocar com '+owner.name : n}</option>
            })}
          </select>
        </label>
        <label>
          Posição em campo
          <select
            disabled={locked || fieldPos === 'GOL'}
            value={player.id}
            onChange={(e) => swap(player.id, e.target.value)}
          >
            {slots
              .filter((z) => (z.pos === 'GOL') === (fieldPos === 'GOL'))
              .map((z) => (
                <option key={z.player.id} value={z.player.id}>
                  {z.pos} · {z.player.name}
                </option>
              ))}
          </select>
        </label>
        <p>Faixa laranja indica improvisação. A posição natural define o cálculo do OVR.</p>
        <Scout {...{ team, player }} archive={session.archive} state={session.state} run={history.run} />
        {!full && <p>Nome protegido pela organização, muda só pela importação do elenco. Posição, pé e foto continuam livres.</p>}
        {protectedPlayer && <p>Atleta recebido em troca. A ficha dele só muda pela organização ou por uma nova importação do elenco.</p>}
        <fieldset disabled={locked || protectedPlayer}>
          <Photo
            key={player.id}
            {...{ player, edit, session }}
            club={team.id}
            run={history.run}
            disabled={locked || protectedPlayer}
          />
          <label>
            Nome do jogador
            <input
              disabled={!full}
              value={player.name}
              maxLength={56}
              onChange={(e) => edit({ name: e.target.value })}
            />
          </label>
          <div className="cols">
            <label>
              Posição natural
              <select
                disabled={player.pos === 'GOL'}
                value={player.pos}
                onChange={(e) => edit({ pos: e.target.value })}
              >
                {options(player.pos === 'GOL' ? ['GOL'] : POS.filter((pos) => pos !== 'GOL'))}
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
        <fieldset disabled={!admin || locked}>
          <details>
            <summary>{admin ? 'Atributos · 10 a 99' : 'Atributos · somente leitura'}</summary>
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

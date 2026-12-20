import React, { useState } from 'react'
import { TACTICS, POS, calculateOverall, tacticalLineup } from '../tv/club/model'
import { fields, options, compress } from './editor'

export default function Import({ team, patch, send, run, tab, blocked, admin }) {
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

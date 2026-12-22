import { queuedReading } from './reading-queue'
import React, { useState, useEffect, useRef } from 'react'
import { TACTICS, POS, calculateOverall, tacticalLineup } from '../tv/club/model'
import { fields, options, compress } from './editor'
import { cleanName } from '../src/card-art'

export default function Import({ team, patch, send, run, tab, blocked, admin, full }) {
  const [images, setImages] = useState([]),
    [usage, setUsage] = useState(null),
    [draft, setDraft] = useState(null)
  const [local, showText] = useState(null)
  const [issuesOnly, filterIssues] = useState(false)
  const [reading, step] = useState(null)
  const active = useRef(null)
  const [queue, setQueue] = useState(null)
  const [now, tick] = useState(Date.now)
  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => {
    if (!usage && !queue) return
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [usage, queue])
  const reset = usage?.resetAt
  const seconds = Math.max(0, Math.ceil((reset - now)/1000))
  const clock = [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60]
    .map(n=>String(n).padStart(2,'0')).join(':')
  async function localScan() {
    step(0)
    filterIssues(false)
    showText(null)
    try {
      const { transcribe } = await import('./local-ocr')
      showText(await transcribe(images, step))
    } catch {
      throw Error('Leitura local indisponível. Tente um recorte menor ou confira manualmente.')
    } finally {
      step(null)
    }
  }
  const update = (i, delta) =>
    setDraft({ ...draft, players: draft.players.map((p, j) => (i === j ? { ...p, ...delta } : p)) })
  async function scan() {
    const controller = new AbortController()
    active.current = controller
    let result
    try {
      const image = await combine(images)
      result = await queuedReading(send, image, controller.signal, entry => {
        if (entry) setUsage({ ...entry, enabled:true })
        tick(Date.now())
        setQueue(entry && { ...entry, next:Date.now()+entry.waitMs })
      })
    } catch (error) {
      if (controller.signal.aborted) return
      throw error
    } finally {
      active.current = null
      await send({action:'usage'}).then(setUsage).catch(()=>setUsage(null))
    }
    const used = new Set()
    const players = result.players.map((p) => {
      const match = team.players.find(
        (x) =>
          !p.uncertain && p.ovr != null &&
          (!full || admin || !team.traded?.includes(x.id)) &&
          cleanName(x.name) === cleanName(p.name) &&
          !used.has(x.id),
      )
      if (match) used.add(match.id)
      return { ...p, id: match?.id || '' }
    })
    setDraft({ ...result, version: team.version, players })
  }
  const invalid = draft?.players.some((p) => {
    const current = team.players.find((x) => x.id === p.id)
    return (
      !current || (full && !admin && team.traded?.includes(p.id)) || (current.pos === 'GOL') !== (p.pos === 'GOL')
    )
  })
  const duplicates =
    draft &&
    new Set(
      draft.players.map((p) =>
        p.name
          .normalize('NFKD')
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]/gu, ''),
      ),
    ).size !== draft.players.length
  return (
    <section>
      <h2>Leitura do elenco</h2>
      <p>
        Recorte só os titulares. O botão Ler imagem envia os recortes ao Gemini gratuito. O Google pode usar o conteúdo para
        melhorar produtos. Evite dados pessoais.
      </p>
      <p>
        O OVR serve para conferência. Só nomes reconhecidos com segurança recebem um vínculo automático.
        Confira a identidade de cada atleta.
        {admin ? ' Marque os atributos visíveis que deseja aplicar.' : full ? ' Nomes, posições e formação podem ser aplicados. As notas dos atletas não mudam.' :
          ' Apenas formação e vagas serão aplicadas. Nomes, posições naturais e notas ficam protegidos.'}
      </p>
      {blocked && !queue && !active.current && reading === null && <p className="warn">Leitura indisponível. Confira conexão, fase, bloqueios e permissão de IA com a organização.</p>}
      <input
        aria-label="Imagem do elenco"
        disabled={blocked}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) =>
          run(async () => {
            setDraft(null)
            showText(null)
            setImages([])
            const files = Array.from(e.target.files)
            if (files.length > 3) throw Error('Selecione até três imagens.')
            const batch = []
            for (const file of files) batch.push({ src: await compress(file), cuts: [0, 0, 0, 0] })
            setImages(batch)
          })
        }
      />
      <p>Até três prints em uma leitura. Selecione juntos e recorte antes de enviar.</p>
      {images.map(({ src, cuts }, i) => (
        <article key={i}>
          <img
            className="preview"
            src={src}
            style={{ clipPath: 'inset(' + cuts.join('% ') + '%)' }}
            alt={'Print ' + (i + 1)}
          />
          <details>
            <summary>Recortar print {i + 1}</summary>
            {['Topo', 'Direita', 'Base', 'Esquerda'].map((l, j) => (
              <label key={j}>
                {l} · {cuts[j]}%
                <input
                  disabled={blocked}
                  type="range"
                  min="0"
                  max={95 - cuts[(j + 2) % 4]}
                  value={cuts[j]}
                  onChange={(e) => {
                    setDraft(null)
                    showText(null)
                    setImages(
                      images.map((item, k) =>
                        i === k
                          ? { src, cuts: cuts.map((n, m) => (j === m ? Number(e.target.value) : n)) }
                          : item,
                      ),
                    )
                  }}
                />
              </label>
            ))}
          </details>
        </article>
      ))}
      <button onClick={() => run(async () => setUsage(await send({ action: 'usage' })))}>
        Consultar cota
      </button>
      <div className="reading-balance">
        <strong>1 leitura por clube + 5 extras por dia</strong>
        <p>Até 3 prints juntos contam como uma leitura. Renovação às 21h de Brasília.</p>
        {usage && (!reset || seconds > 0 ? <>
          <p>{usage.enabled ? 'Leituras de hoje' : 'IA desligada'} · {usage.used}/3 pessoais · {usage.total}/18 no grupo · UTC</p>
          {reset && <>
            <p>{admin ? 'Administração usa apenas extras' : usage.reserved ? 'Sua reserva está disponível' : 'Reserva utilizada'} · {usage.extras}/5 extras restantes</p>
            {usage.pendingExtras > 0 && <p>Extras em fila · {usage.pendingExtras}</p>}
            <p>Renova em <b>{clock}</b></p>
          </>}
        </> : <p>Dia renovado. Consulte a cota novamente.</p>)}
        {queue && <div>
          <p role="status">Fila do Gemini · posição {queue.position}</p>
          <p>{queue.position === 1 ? 'Envio em '+Math.max(0, Math.ceil((queue.next-now)/1000))+' s.' :
            'Há '+(queue.position-1)+' à frente. Intervalo mínimo de 15 s entre leituras.'} Mantenha esta aba aberta.</p>
          <button onClick={()=>active.current?.abort()}>Sair da fila</button>
        </div>}
      </div>
      <button disabled={!images.length || blocked} onClick={() => run(scan)}>
        Ler imagem
      </button>{' '}
      <button disabled={!images.length || blocked} onClick={() => run(localScan)}>Ler neste aparelho</button>
      <p>Leitura local experimental · baixa cerca de 9 MB na primeira vez. O print fica no aparelho e não consome cota. Confira números e acentos.</p>
      {reading !== null && <p role="status">{reading ? 'Conferindo texto · etapa ' + reading + ' de ' + images.length * 2 : 'Preparando leitura local…'}</p>}
      {local && <div className="local-reading">
        <h3>Conferência local</h3>
        <p>⚠ indica dúvida e ∅ indica uma célula sem leitura. Compare as alternativas entre colchetes com o print. Mesmo números sem aviso podem conter erros. Nada é aplicado ao elenco.</p>
        <button type="button" aria-pressed={issuesOnly} onClick={()=>filterIssues(!issuesOnly)}>Só linhas para conferir</button>
        {local.map((text,i) => {
          const lines = text.split('\n')
          const count = lines.filter(line=>line.startsWith('⚠')).length
          const visible = issuesOnly ? lines.filter(line=>line.startsWith('⚠') || line.startsWith('   ') || line.includes('OVR')) : lines
          return <section key={i}>
            <h4>Recorte {i+1} · {count} {count===1?'alerta':'alertas'}</h4>
            <pre>{visible.join('\n') || 'Nenhuma dúvida sinalizada.'}</pre>
          </section>
        })}
        <button onClick={() => showText(null)}>Limpar leitura</button>
      </div>}
      <button onClick={() => tab(1)}>Editar manualmente</button>
      {draft && (
        <>
          <h3>Prévia · {draft.players.length} de 11</h3>
          <p role="status">
            {draft.players.filter(p => p.ovr != null).length} OVR lidos ·{' '}
            {draft.players.reduce((n,p) => n + Object.keys(p.attributes || {}).length, 0)} atributos lidos ·{' '}
            {draft.players.filter(p => p.uncertain).length} para revisar
          </p>
          {!draft.players.some(p => Object.keys(p.attributes || {}).length) &&
            <p className="warn">Nenhuma nota individual lida. Os atributos cadastrados serão preservados.</p>}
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
            <div key={i}>
              <div className="row">
                <strong className={p.uncertain ? 'warn' : ''}>
                  {p.uncertain ? 'Revisar' : 'OVR'} {p.ovr ?? '?'}
                </strong>
                <input
                  aria-label={'Nome lido ' + (i + 1)}
                  readOnly={!full}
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
              {p.id && (
                <p>
                  Cadastro atual · {team.players.find((x) => x.id === p.id)?.name} ·{' '}
                  {team.players.find((x) => x.id === p.id)?.pos} · OVR{' '}
                  {team.players.find((x) => x.id === p.id)?.ovr}
                </p>
              )}
              {p.attributes && Object.keys(p.attributes).length > 0 && (
                <details>
                  <summary>Revisar atributos visíveis · {p.name || i + 1}</summary>
                  <fieldset disabled={!admin} className="cols">
                    {fields
                      .filter(([key]) => Object.hasOwn(p.attributes, key))
                      .map(([key, label]) => (
                        <label key={key}>
                          <span>
                            <input
                              type="checkbox"
                              checked={!!p.apply?.[key]}
                              onChange={(e) => update(i, { apply: { ...p.apply, [key]: e.target.checked } })}
                            />{' '}
                            {label}
                          </span>
                          <input
                            type="number"
                            min="10"
                            max="99"
                            value={p.attributes[key]}
                            onChange={(e) =>
                              update(i, { attributes: { ...p.attributes, [key]: e.target.value } })
                            }
                          />
                        </label>
                      ))}
                  </fieldset>
                </details>
              )}
            </div>
          ))}
          {draft.version !== team.version && (
            <p className="warn">Elenco alterado. Leia a imagem novamente.</p>
          )}
          {invalid && (
            <p className="warn">
              Vincule cada linha a um titular. Mantenha o goleiro. {full && 'Não altere atletas recebidos em troca.'}
            </p>
          )}
          {duplicates && <p className="warn">Corrija os nomes repetidos.</p>}
          <p>Somente as linhas vinculadas serão alteradas. Complete os demais dados no campo.</p>
          <button
            disabled={
              blocked ||
              invalid ||
              duplicates ||
              draft.version !== team.version ||
              draft.players.some((p) =>
                Object.entries(p.apply || {}).some(
                  ([key, enabled]) =>
                    enabled &&
                    !(
                      Number.isInteger(+p.attributes[key]) &&
                      +p.attributes[key] >= 10 &&
                      +p.attributes[key] <= 99
                    ),
                ),
              ) ||
              !draft.players.length ||
              draft.players.some((p) => (full && !p.name.trim()) || !p.pos || !p.id) ||
              new Set(draft.players.map((p) => p.id)).size !== draft.players.length
            }
            onClick={() => {
              const players = team.players.map((p) => {
                const row = draft.players.find((x) => x.id === p.id)
                if (!row) return p
                const detail = p.detail.map((value, i) =>
                  admin && row.apply?.[fields[i][0]] ? Number(row.attributes[fields[i][0]]) : value,
                )
                // A mesma pessoa lida em maiúsculas ou sem acento mantém o nome cadastrado.
                const name = cleanName(row.name) === cleanName(p.name) ? p.name : row.name
                // Se a vaga recebeu outro personagem, a foto antiga não vale mais. A dele, se
                // já existir no clube, acompanha o nome.
                const photo = name === p.name ? p.photo
                  : team.players.find((x) => x.photo && cleanName(x.name) === cleanName(name))?.photo || null
                return { ...p, name, pos: row.pos, detail, ovr: calculateOverall(row.pos, detail), photo }
              })
              const formation = draft.formation || team.formation
              const order = tacticalLineup({ ...team, manualXI: null, formation, players }).map((z) => z.player?.id)
              patch({
                ...(full && { players }),
                formation,
                manualXI: { formation, ids: order.every(Boolean) ? order : team.manualXI.ids },
              })
              tab(1)
            }}
          >
            {full ? 'Aplicar ao rascunho' : 'Aplicar apenas escalação'}
          </button>
        </>
      )}
    </section>
  )
}

async function combine(images) {
  const parts = await Promise.all(
    images.map(async ({ src, cuts: [top, right, bottom, left] }) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const x = (img.width * left) / 100,
        y = (img.height * top) / 100
      const w = (img.width * (100 - left - right)) / 100,
        h = (img.height * (100 - top - bottom)) / 100
      return { img, x, y, w, h }
    }),
  )
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(Math.max(...parts.map((p) => p.w)))
  canvas.height = Math.ceil(parts.reduce((a, p) => a + p.h, 0))
  let y = 0
  for (const p of parts) {
    canvas.getContext('2d').drawImage(p.img, p.x, p.y, p.w, p.h, 0, y, p.w, p.h)
    y += p.h
  }
  const file = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.93))
  return (await compress(file)).split(',')[1]
}

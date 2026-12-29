import { queuedReading } from './reading-queue'
import React, { useState, useEffect, useRef } from 'react'
import { TACTICS, POS, calculateOverall } from '../tv/club/model'
import { fields, options, compress } from './editor'
import { cleanName } from '../src/card-art'
import { Framer, encode, openImage, squareView, wholeView, viewCrop, fitView } from './Photo'
import { createUpscaler } from './upscale'
import { layout, linkRows, squareOnPrint, importPlayer, printOrder } from './print'
import { cameFromPrint } from '../tv/club/names'

export default function Import({ team, clubs, patch, send, run, tab, blocked, admin, Card, artOf }) {
  const [images, setImages] = useState([]),
    [usage, setUsage] = useState(null),
    [draft, setDraft] = useState(null)
  const [local, showText] = useState(null)
  const [issuesOnly, filterIssues] = useState(false)
  const [reading, step] = useState(null)
  const active = useRef(null)
  const picker = useRef(null)
  const [scanning, setScanning] = useState(false)
  const [over, hover] = useState(false)
  const [queue, setQueue] = useState(null)
  const [now, tick] = useState(Date.now)
  const originals = useRef([])
  const [framing, frame] = useState(null)
  const [enhancing, setEnhancing] = useState(null)
  const [plain, setPlain] = useState(false)
  const upscaler = useRef(null)
  const batch = useRef(0)
  // Para o que estiver em andamento; as fotos ficam como estão.
  function stopEnhance() {
    batch.current++
    upscaler.current?.close()
    upscaler.current = null
    setEnhancing(null)
  }
  // Melhora os recortes um a um. Cada foto pronta substitui a simples no rascunho.
  async function enhance(rows) {
    const list = rows.filter((row) => row.shot)
    if (!list.length) return
    const run = batch.current
    upscaler.current ||= createUpscaler()
    setPlain(false)
    let done = 0
    setEnhancing({ done, total: list.length })
    for (const { image, view } of list) {
      try {
        const square = await upscaler.current.enhance(originals.current[image], viewCrop(view))
        if (batch.current !== run) return
        if (square) {
          const shot = encode(square, fitView(square))
          setDraft((d) => d && { ...d, players: d.players.map((p) => (p.view === view ? { ...p, shot } : p)) })
        }
      } catch {
        if (batch.current !== run) return
        setPlain(true)
        break
      }
      setEnhancing({ done: ++done, total: list.length })
    }
    setEnhancing(null)
  }
  function release() {
    stopEnhance()
    originals.current.forEach((img) => img.close())
    originals.current = []
  }
  useEffect(() => () => {
    active.current?.abort()
    release()
  }, [])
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
    setScanning(true)
    let result, plan
    try {
      const print = await combine(images)
      const image = print.data
      plan = print.plan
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
      setScanning(false)
      await send({action:'usage'}).then(setUsage).catch(()=>setUsage(null))
    }
    release()
    for (const { file } of images) originals.current.push(await openImage(file))
    const links = linkRows(result.players, team.players)
    const players = result.players.map((p, i) => {
      const row = { ...p, read: p.name, id: links[i] }
      const spot = squareOnPrint(p.photo, plan, images.map((x) => x.cuts))
      if (!spot) return row
      const img = originals.current[spot.image]
      const view = squareView(img, { x: spot.x * img.width, y: spot.y * img.height, side: spot.side * img.width })
      try {
        return { ...row, image: spot.image, view, shot: encode(img, view) }
      } catch {
        return row
      }
    })
    setDraft({ ...result, version: team.version, players })
    enhance(players.filter((row) => photoOf(row).kind === 'print'))
  }
  const same = (a, b) => cleanName(a) === cleanName(b)
  // Foto já enviada do personagem, arte original dele e, por último, o recorte do print.
  function photoOf(row) {
    if (row.useShot && row.shot) return { kind: 'print', preview: row.shot }
    const holder = team.players.find((x) => same(x.name, row.name))
    if (holder?.photo) return { kind: 'sent', photo: holder.photo }
    if (artOf(row.name)) return { kind: 'art' }
    return row.shot ? { kind: 'print', preview: row.shot } : { kind: 'none' }
  }
  const locked = (row, p) => !admin && team.traded?.includes(p.id) && same(p.name, row.name)
  function fill(p, row, photo) {
    if (locked(row, p)) return p
    const profile = importPlayer(p, row)
    const detail = profile.detail.map((value, i) =>
      admin && row.apply?.[fields[i][0]] ? Number(row.attributes[fields[i][0]]) : value,
    )
    return { ...profile, detail, ovr: calculateOverall(profile.pos, detail), photo }
  }
  const rivals = new Map(
    clubs.filter((c) => c.id !== team.id).flatMap((c) => c.players.map((p) => [cleanName(p.name), c.name])),
  )
  function problem(row) {
    const p = team.players.find((x) => x.id === row.id)
    if (!row.name.trim()) return 'Escreva o nome.'
    if (!row.pos) return 'Escolha a posição.'
    if (!p) return 'Escolha a vaga no elenco.'
    if ((p.pos === 'GOL') !== (row.pos === 'GOL')) return 'Goleiro só entra na vaga do goleiro.'
    if (draft.players.some((x) => x !== row && x.id === row.id)) return 'Vaga repetida.'
    if (draft.players.some((x) => x !== row && same(x.name, row.name)) ||
      team.players.some((x) => x.id !== row.id && same(x.name, row.name) && !draft.players.some((y) => y.id === x.id)))
      return 'Nome repetido no elenco.'
    const owner = rivals.get(cleanName(row.name))
    if (owner) return 'Já joga no ' + owner + '.'
    if (!admin && !same(row.name, p.name) && !cameFromPrint(row.name, [row.read])) return 'Mantenha o nome lido no print. Só corrija letras.'
    return ''
  }
  const choose = (list) =>
    run(async () => {
      setDraft(null)
      showText(null)
      setImages([])
      const files = Array.from(list)
      if (files.length > 3) throw Error('Selecione até três imagens.')
      const batch = []
      for (const file of files) batch.push({ file, src: await compress(file), cuts: [0, 0, 0, 0] })
      setImages(batch)
    })
  function crop(i, j, value) {
    setDraft(null)
    showText(null)
    setImages(images.map((item, k) => (i === k ? { ...item, cuts: item.cuts.map((n, m) => (j === m ? value : n)) } : item)))
  }
  const light = scanning || reading !== null
  const state = (n) => (n < (draft ? 3 : images.length ? 2 : 1) ? 'done' : n === (draft ? 3 : images.length ? 2 : 1) ? 'now' : 'next')
  return (
    <section className="importer">
      <h2>Importar por IA</h2>
      <p>Mande o print do seu time e a IA preenche nomes, posições, formação e fotos.</p>
      {blocked && !queue && !scanning && reading === null && <p className="warn">Leitura indisponível. Confira conexão, fase, bloqueios e permissão de IA com a organização. Enquanto isso, monte o time em Minha escalação.</p>}
      <ol className="steps">
        {['Solte o print', 'Recorte e leia', 'Confira e aplique'].map((name, i) => (
          <li key={name} data-state={state(i + 1)} aria-current={state(i + 1) === 'now' ? 'step' : undefined}><b>{i + 1}</b>{name}</li>
        ))}
      </ol>
      <input
        ref={picker}
        className="drop-input"
        aria-label="Imagem do elenco"
        disabled={blocked}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => choose(e.target.files)}
      />
      {!images.length ? (!blocked && (
        <div
          className="drop-zone"
          data-over={over}
          onDragOver={(e) => { e.preventDefault(); hover(!blocked) }}
          onDragLeave={() => hover(false)}
          onDrop={(e) => {
            e.preventDefault()
            hover(false)
            const files = Array.from(e.dataTransfer.files).filter((x) => /^image\/(png|jpeg|webp)$/.test(x.type))
            if (!blocked && files.length) choose(files)
          }}
        >
          <strong>Solte o print aqui</strong>
          <p>Até três imagens, só com os titulares.</p>
          <button type="button" className="primary" disabled={blocked} onClick={() => picker.current.click()}>Escolher imagem</button>
        </div>
      )) : (
        <>
          {images.map(({ src, cuts }, i) => (
            <div className="print-stage" key={i} data-scanning={light}>
              <div className="print-view">
                <img className="preview" src={src} style={{ clipPath: 'inset(' + cuts.join('% ') + '%)' }} alt={'Print ' + (i + 1)} />
              </div>
              <details open>
                <summary>Recortar print {i + 1}</summary>
                {['Topo', 'Direita', 'Base', 'Esquerda'].map((l, j) => (
                  <label key={j}>
                    {l} · {cuts[j]}%
                    <input disabled={blocked || light} type="range" min="0" max={95 - cuts[(j + 2) % 4]} value={cuts[j]}
                      onChange={(e) => crop(i, j, Number(e.target.value))} />
                  </label>
                ))}
              </details>
            </div>
          ))}
          <div className="read-actions">
            <button className={draft ? undefined : 'primary'} disabled={blocked || light} onClick={() => run(scan)}>Ler imagem</button>
            <button disabled={blocked || light} onClick={() => { picker.current.value = ''; picker.current.click() }}>Trocar print</button>
            {scanning && !queue && <span role="status">Lendo o print…</span>}
          </div>
        </>
      )}
      <div className="reading-balance">
        <div>
          <strong>1 leitura por clube + 5 extras por dia</strong>
          <p>Até 3 prints juntos contam como uma leitura. Renovação às 21h de Brasília.</p>
        </div>
        {usage && (!reset || seconds > 0 ? <div>
          <p>{usage.enabled ? 'Leituras de hoje' : 'IA desligada'} · {usage.used}/3 pessoais · {usage.total}/18 solicitações no grupo</p>
          {usage.enabled && <p>Se a IA falhar, a vaga pessoal volta. O pedido ainda conta no limite diário do grupo.</p>}
          {reset && <>
            <p>{admin ? 'Administração usa apenas extras' : usage.reserved ? 'Sua reserva está disponível' : 'Reserva utilizada'} · {usage.extras}/5 extras restantes</p>
            {usage.pendingExtras > 0 && <p>Extras em fila · {usage.pendingExtras}</p>}
            <p>Renova em <b>{clock}</b></p>
          </>}
        </div> : <p>Dia renovado. Consulte a cota novamente.</p>)}
        <button onClick={() => run(async () => setUsage(await send({ action: 'usage' })))}>
          Consultar cota
        </button>
        {queue && <div className="queue-line">
          <p role="status">Fila do Gemini · posição {queue.position}</p>
          <p>{queue.position === 1 ? 'Envio em '+Math.max(0, Math.ceil((queue.next-now)/1000))+' s.' :
            'Há '+(queue.position-1)+' à frente. Intervalo mínimo de 15 s entre leituras.'} Mantenha esta aba aberta.</p>
          <button onClick={()=>active.current?.abort()}>Sair da fila</button>
        </div>}
      </div>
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
      {draft && (
        <div className="print-check">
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
          <div className="pack-burst" aria-hidden="true" />
          <div className="print-deck">
          {draft.players.map((p, i) => {
            const slot = team.players.find((x) => x.id === p.id),
              photo = photoOf(p),
              issue = problem(p),
              fixed = slot && locked(p, slot)
            return (
            <div key={i} data-issue={!!issue} style={{ '--i': i }}>
              <Card
                team={team}
                index={team.players.indexOf(slot)}
                pos={p.pos || slot?.pos}
                player={{ ...fill(slot || { ...team.players[0], id: 'print-' + i }, { ...p, pos: p.pos || 'MC' }, photo.photo || null), preview: fixed ? undefined : photo.preview }}
              />
              <div className="print-fields">
                <input
                  aria-label={'Nome lido ' + (i + 1)}
                  maxLength={56}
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
                      {'Vaga de ' + x.name}
                    </option>
                  ))}
                </select>
                <p>
                  {fixed ? 'Recebido em troca, continua como está.'
                    : { sent: 'Foto já enviada', art: 'Arte original', print: 'Foto do print', none: 'Sem foto: enquadre no print.' }[photo.kind]}
                  {p.ovr != null && ' · OVR lido ' + p.ovr}{p.uncertain && ' · leitura duvidosa'}
                </p>
                {!fixed && <div className="print-photo">
                  {p.shot && photo.kind !== 'print' && <button type="button" onClick={() => update(i, { useShot: true })}>Usar foto do print</button>}
                  {p.useShot && (artOf(p.name) || team.players.some((x) => x.photo && same(x.name, p.name))) &&
                    <button type="button" onClick={() => update(i, { useShot: false })}>Voltar à atual</button>}
                  <button type="button" onClick={() => frame(i)}>Enquadrar</button>
                </div>}
                {issue && <p className="warn" role="alert">{issue}</p>}
              </div>
              {admin && p.attributes && Object.keys(p.attributes).length > 0 && (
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
            )
          })}
          </div>
          {framing != null && originals.current.length > 0 && (() => {
            const row = draft.players[framing],
              image = row.image ?? 0,
              img = originals.current[image]
            return <Framer key={framing} img={img} start={row.view || wholeView(img)} close={() => frame(null)}
              done={(view) => run(async () => {
                update(framing, { image, view, shot: encode(img, view), useShot: true })
                stopEnhance()
                enhance(draft.players.map((p, j) => (j === framing ? { ...p, image, view, shot: true } : p))
                  .filter((p, j) => j === framing || enhancing))
              })} />
          })()}
          {draft.version !== team.version && (
            <p className="warn">Elenco alterado. Leia a imagem novamente.</p>
          )}
          <p>A posição lida define a escalação. Quem já está no time mantém sua posição natural. Um novo personagem herda o OVR da vaga.</p>
          <p>Quem não está no print continua no elenco. Nada muda até você salvar o clube.</p>
          {enhancing && (
            <p role="status">
              Melhorando as fotos com IA: {enhancing.done} de {enhancing.total}. A primeira vez baixa o modelo.{' '}
              <button type="button" onClick={stopEnhance}>Usar sem melhorar</button>
            </p>
          )}
          {plain && <p className="warn">Não deu para melhorar as fotos neste computador. Elas vão como no print.</p>}
          <button
            className="primary"
            disabled={
              !!enhancing ||
              blocked ||
              draft.players.some(problem) ||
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
              !draft.players.length
            }
            onClick={() => run(async () => {
              const rows = draft.players.map((row) => ({ row, p: team.players.find((x) => x.id === row.id), photo: photoOf(row) }))
              const shots = rows.filter((x) => x.photo.preview && !locked(x.row, x.p))
              const { photos } = shots.length
                ? await send({ action: 'photos', club: team.id, images: shots.map((x) => x.photo.preview) }) : { photos: [] }
              shots.forEach((x, i) => (x.photo = { photo: photos[i] }))
              const players = team.players.map((p) => {
                const found = rows.find((x) => x.p === p)
                return found ? fill(p, found.row, found.photo.photo || null) : p
              })
              const formation = draft.formation || team.formation
              const order = printOrder(team, draft.players, formation)
              patch({ players, formation, manualXI: { formation, ids: order.every(Boolean) ? order : team.manualXI.ids } })
              tab(1)
            })}
          >
            Aplicar ao rascunho
          </button>
        </div>
      )}
      <details className="other-ways">
        <summary>Outras opções</summary>
        <div className="actions">
          <button disabled={!images.length || blocked || light} onClick={() => run(localScan)}>Ler neste aparelho</button>
          <button onClick={() => tab(1)}>Editar manualmente</button>
        </div>
        <p>A leitura neste aparelho é experimental e só confere o texto. Baixa cerca de 9 MB na primeira vez, não gasta cota e o print não sai daqui.</p>
      </details>
      <p className="fine-print">
        Ler imagem envia os recortes ao Gemini gratuito, e o Google pode usar o conteúdo para melhorar produtos. Evite dados pessoais.
        {admin ? ' Marque os atributos visíveis que deseja aplicar.' : ' As notas não mudam: personagem novo fica com as da vaga que ocupar.'}
      </p>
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
  const plan = layout(parts)
  canvas.width = plan.width
  canvas.height = plan.height
  let y = 0
  for (const p of parts) {
    canvas.getContext('2d').drawImage(p.img, p.x, p.y, p.w, p.h, 0, y, p.w, p.h)
    y += p.h
  }
  const file = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.93))
  return { plan, data: (await compress(file)).split(',')[1] }
}

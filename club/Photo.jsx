import React, { useEffect, useRef, useState } from 'react'

const SIDE = 280,
  OUT = 224
const limit = (v, max) => Math.min(0, Math.max(max, v))

// O navegador recorta e compacta antes do envio. O arquivo original não sai do aparelho.
function encode(img, view) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = OUT
  const k = OUT / SIDE
  canvas.getContext('2d').drawImage(img, view.x * k, view.y * k, img.width * view.scale * k, img.height * view.scale * k)
  for (const quality of [0.86, 0.74, 0.6, 0.45]) {
    const data = canvas.toDataURL('image/webp', quality)
    if (!data.startsWith('data:image/webp')) throw Error('Este navegador não gera WebP. Use Chrome ou Edge.')
    if (data.length <= 40000) return data
  }
  throw Error('Imagem muito detalhada. Aproxime o rosto e tente de novo.')
}
export default function Photo({ player, club, edit, session, run, disabled }) {
  const [img, open] = useState(null),
    [view, look] = useState(null)
  const input = useRef(null),
    dialog = useRef(null),
    drag = useRef(null)
  useEffect(() => {
    if (img) dialog.current?.showModal()
    return () => img?.close()
  }, [img])
  const base = img && SIDE / Math.min(img.width, img.height)
  function place(scale, x, y) {
    look({ scale, x: limit(x, SIDE - img.width * scale), y: limit(y, SIDE - img.height * scale) })
  }
  function zoom(factor) {
    const scale = base * factor,
      k = scale / view.scale
    place(scale, SIDE / 2 - (SIDE / 2 - view.x) * k, SIDE / 2 - (SIDE / 2 - view.y) * k)
  }
  async function choose(file) {
    if (!file) return
    if (file.size > 10485760 || !['image/webp', 'image/jpeg', 'image/png'].includes(file.type))
      throw Error('Use JPG, PNG ou WebP de até 10 MB.')
    const next = await createImageBitmap(file).catch(() => null)
    if (!next) throw Error('Não foi possível abrir a imagem.')
    const scale = SIDE / Math.min(next.width, next.height)
    look({ scale, x: (SIDE - next.width * scale) / 2, y: Math.min(0, (SIDE - next.height * scale) * 0.2) })
    open(next)
  }
  const send = () =>
    run(async () => {
      const image = encode(img, view)
      dialog.current.close()
      const { photo } = await session.send({ action: 'photo', club, image })
      edit({ photo })
    })
  return (
    <div className="photo-tools">
      <input
        ref={input}
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp"
        aria-label={'Foto de ' + player.name}
        onChange={(e) => {
          const file = e.target.files[0]
          e.target.value = ''
          run(() => choose(file))
        }}
      />
      <button type="button" disabled={disabled} onClick={() => input.current.click()}>
        {player.photo ? 'Trocar foto' : 'Enviar foto'}
      </button>
      {player.photo && (
        <button type="button" disabled={disabled} onClick={() => edit({ photo: null })}>Remover foto</button>
      )}
      {img && view && (
        <dialog ref={dialog} className="photo-cut" aria-label="Enquadrar foto" onClose={() => open(null)}>
          <h2>Enquadrar foto</h2>
          <p>Arraste para posicionar o rosto. Pode ser um print com várias cartas: aproxime até a certa.</p>
          <div
            className="stage"
            style={{ width: SIDE, height: SIDE }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { x: e.clientX - view.x, y: e.clientY - view.y }
            }}
            onPointerMove={(e) => drag.current && place(view.scale, e.clientX - drag.current.x, e.clientY - drag.current.y)}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <Preview img={img} view={view} />
          </div>
          <label>
            Zoom
            <input type="range" min="1" max="10" step=".02" value={view.scale / base} onChange={(e) => zoom(Number(e.target.value))} />
          </label>
          <div className="actions">
            <button type="button" onClick={() => dialog.current.close()}>Cancelar</button>
            <button type="button" className="primary" onClick={send}>Usar esta foto</button>
          </div>
        </dialog>
      )}
    </div>
  )
}
function Preview({ img, view }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.clearRect(0, 0, SIDE * 2, SIDE * 2)
    ctx.drawImage(img, view.x * 2, view.y * 2, img.width * view.scale * 2, img.height * view.scale * 2)
  }, [img, view])
  return <canvas ref={ref} width={SIDE * 2} height={SIDE * 2} />
}

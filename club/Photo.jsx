import React, { useEffect, useRef, useState } from 'react'

const SIDE = 280,
  OUT = 720
const limit = (v, max) => Math.min(0, Math.max(max, v))

// O navegador recorta e compacta antes do envio. O arquivo original não sai do aparelho.
// view: posição e escala da imagem dentro do quadro de SIDE pixels.
export function encode(img, view) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = OUT
  const k = OUT / SIDE
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, view.x * k, view.y * k, img.width * view.scale * k, img.height * view.scale * k)
  for (const quality of [0.86, 0.74, 0.6, 0.45]) {
    const data = canvas.toDataURL('image/webp', quality)
    if (!data.startsWith('data:image/webp')) throw Error('Este navegador não gera WebP. Use Chrome ou Edge.')
    if (data.length <= 80000) return data
  }
  throw Error('Imagem muito detalhada. Aproxime o rosto e tente de novo.')
}
export async function openImage(file) {
  if (file.size > 10485760 || !['image/webp', 'image/jpeg', 'image/png'].includes(file.type))
    throw Error('Use JPG, PNG ou WebP de até 10 MB.')
  const img = await createImageBitmap(file).catch(() => null)
  if (!img) throw Error('Não foi possível abrir a imagem.')
  return img
}
function place(img, scale, x, y) {
  return { scale, x: limit(x, SIDE - img.width * scale), y: limit(y, SIDE - img.height * scale) }
}
// Quadrado inicial: o rosto fica no alto das ilustrações.
export function wholeView(img) {
  const scale = SIDE / Math.min(img.width, img.height)
  return place(img, scale, (SIDE - img.width * scale) / 2, (SIDE - img.height * scale) * 0.2)
}
// O quadrado da imagem original que a view mostra.
export const viewCrop = (view) => ({ x: -view.x / view.scale, y: -view.y / view.scale, side: SIDE / view.scale })
// Encaixa no quadro um quadrado que já foi recortado.
export const fitView = (square) => ({ x: 0, y: 0, scale: SIDE / square.width })
export function squareView(img, { x, y, side }) {
  const scale = Math.max(SIDE / side, SIDE / Math.min(img.width, img.height))
  return place(img, scale, -x * scale, -y * scale)
}
export function Framer({ img, start, done, close }) {
  const [view, look] = useState(start)
  const dialog = useRef(null),
    drag = useRef(null),
    canvas = useRef(null)
  useEffect(() => dialog.current.showModal(), [])
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    ctx.clearRect(0, 0, SIDE * 2, SIDE * 2)
    ctx.drawImage(img, view.x * 2, view.y * 2, img.width * view.scale * 2, img.height * view.scale * 2)
  }, [img, view])
  const base = SIDE / Math.min(img.width, img.height)
  function zoom(factor) {
    const scale = base * factor,
      k = scale / view.scale,
      half = SIDE / 2
    look(place(img, scale, half - (half - view.x) * k, half - (half - view.y) * k))
  }
  return (
    <dialog ref={dialog} className="photo-cut" aria-label="Enquadrar foto" onClose={close}>
      <h2>Enquadrar foto</h2>
      <p>Arraste para posicionar o rosto. Pode ser um print com várias cartas: aproxime até a certa.</p>
      <div
        className="stage"
        style={{ width: SIDE, height: SIDE }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX - view.x, y: e.clientY - view.y }
        }}
        onPointerMove={(e) =>
          drag.current && look(place(img, view.scale, e.clientX - drag.current.x, e.clientY - drag.current.y))
        }
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <canvas ref={canvas} width={SIDE * 2} height={SIDE * 2} />
      </div>
      <label>
        Zoom
        <input
          type="range"
          min="1"
          max={Math.max(20, view.scale / base)}
          step=".02"
          value={view.scale / base}
          onChange={(e) => zoom(Number(e.target.value))}
        />
      </label>
      <div className="actions">
        <button type="button" onClick={() => dialog.current.close()}>Cancelar</button>
        <button
          type="button"
          className="primary"
          onClick={() => {
            done(view)
            dialog.current.close()
          }}
        >
          Usar esta foto
        </button>
      </div>
    </dialog>
  )
}
export default function Photo({ player, club, edit, session, run, disabled }) {
  const [img, open] = useState(null)
  const input = useRef(null)
  useEffect(() => () => img?.close(), [img])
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
          if (file) run(async () => open(await openImage(file)))
        }}
      />
      <button type="button" disabled={disabled} onClick={() => input.current.click()}>
        {player.photo ? 'Trocar foto' : 'Enviar foto'}
      </button>
      {player.photo && (
        <button type="button" disabled={disabled} onClick={() => edit({ photo: null })}>Remover foto</button>
      )}
      {img && (
        <Framer
          img={img}
          start={wholeView(img)}
          close={() => open(null)}
          done={(view) => {
            // Recorta já: a imagem é liberada quando a janela fecha.
            let image
            try {
              image = encode(img, view)
            } catch (error) {
              return run(async () => { throw error })
            }
            run(async () => {
              const { photo } = await session.send({ action: 'photo', club, image })
              edit({ photo })
            })
          }}
        />
      )}
    </div>
  )
}

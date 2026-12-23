// Um rosto por vez, num Worker, para a página continuar respondendo.
const OUT = 720,
  MAX_IN = 160 // acima disso o tempo cresce muito e o ganho some

export function createUpscaler() {
  let worker,
    queue = Promise.resolve()
  function ask(pixels, size) {
    worker ||= new Worker(new URL('./upscale-worker.js', import.meta.url), { type: 'module' })
    return new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data))
      worker.onerror = () => reject(Error('Melhoria indisponível neste navegador.'))
      worker.postMessage({ pixels, size }, [pixels.buffer])
    })
  }
  function square(side) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = side
    return canvas
  }
  return {
    // crop: quadrado {x, y, side} em pixels da imagem original.
    // Devolve um quadro de 720 px, ou null quando o recorte já é grande o bastante.
    enhance(img, { x, y, side }) {
      if (side >= 480) return Promise.resolve(null)
      const task = queue.then(async () => {
        const size = Math.max(32, Math.round(Math.min(side, MAX_IN)))
        const small = square(size).getContext('2d')
        small.imageSmoothingQuality = 'high'
        small.drawImage(img, x, y, side, side, 0, 0, size, size)
        const result = await ask(small.getImageData(0, 0, size, size).data, size)
        const big = square(result.side)
        big.getContext('2d').putImageData(new ImageData(result.out, result.side, result.side), 0, 0)
        const canvas = square(OUT)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(big, 0, 0, OUT, OUT)
        return canvas
      })
      queue = task.catch(() => {})
      return task
    },
    close() {
      worker?.terminate()
      worker = null
    },
  }
}

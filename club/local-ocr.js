// Loaded only on demand. All three static assets are served by this build.
import { createWorker, PSM } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
const langPath = import.meta.env.DEV ? '/node_modules/@tesseract.js-data/eng/4.0.0_best_int' : '/club/ocr-v1'

export async function transcribe(images, progress) {
  const worker = await createWorker('eng', 1, {
    langPath, workerPath, corePath, cacheMethod: 'none', workerBlobURL: false,
    errorHandler: () => {},
  })
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    const text = []
    for (const { src, cuts: [top,right,bottom,left] } of images) {
      progress(text.length + 1)
      const img = new Image()
      img.src = src
      await img.decode()
      const w = img.width * (100-left-right)/100
      const h = img.height * (100-top-bottom)/100
      const scale = Math.min(2.5, 2000/Math.max(w,h))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(w*scale))
      canvas.height = Math.max(1, Math.round(h*scale))
      canvas.getContext('2d').drawImage(img,img.width*left/100,img.height*top/100,w,h,0,0,canvas.width,canvas.height)
      const result = await worker.recognize(canvas)
      text.push(result.data.text.trim() || 'Nenhum texto legível.')
    }
    return text
  } finally {
    await worker.terminate()
  }
}

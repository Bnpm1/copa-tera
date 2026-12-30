// Loaded only on demand. Language files and engine are served by this build.
import { createWorker, PSM } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import { simd } from 'wasm-feature-detect'
import accelerated from 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url'
import portable from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
import { review } from './ocr-review'

async function read(images, progress, lang, factor) {
  const langPath = import.meta.env.DEV ? '/node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int' : '/integra/ocr-v1'

  const worker = await createWorker(lang, 1, {
    langPath, workerPath, corePath: await simd().catch(()=>false) ? accelerated : portable, cacheMethod: 'none', workerBlobURL: false,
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
      const scale = Math.min(factor, 2000/Math.max(w,h))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(w*scale))
      canvas.height = Math.max(1, Math.round(h*scale))
      canvas.getContext('2d').drawImage(img,img.width*left/100,img.height*top/100,w,h,0,0,canvas.width,canvas.height)
      const result = await worker.recognize(canvas, {}, {tsv:true})
      text.push({tsv:result.data.tsv,scale:canvas.width/w})
    }
    return text
  } finally {
    await worker.terminate()
  }
}

export async function transcribe(images, progress) {
  const first = await read(images, progress, 'por', 1.25)
  const second = await read(images, i=>progress(i+images.length), 'eng', 2.5)
  return first.map(({tsv,scale},i)=>review(tsv,second[i].tsv,[scale,second[i].scale]))
}

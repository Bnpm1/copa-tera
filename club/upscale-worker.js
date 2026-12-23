// Amplia 4x um recorte de rosto no computador de quem importa (Real-ESRGAN anime 6B).
// Modelo: https://github.com/xinntao/Real-ESRGAN (BSD-3-Clause). Nada sai do aparelho.
import * as ort from 'onnxruntime-web/wasm'
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import model from './upscale/anime6b.onnx?url'

ort.env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href }
let session

self.onmessage = async ({ data: { pixels, size } }) => {
  try {
    session ||= ort.InferenceSession.create(model)
    const area = size * size
    const input = new Float32Array(area * 3)
    for (let i = 0; i < area; i++)
      for (let c = 0; c < 3; c++) input[c * area + i] = pixels[i * 4 + c] / 255
    const { y } = await (await session).run({ x: new ort.Tensor('float32', input, [1, 3, size, size]) })
    const side = size * 4,
      out = new Uint8ClampedArray(side * side * 4)
    for (let i = 0; i < side * side; i++) {
      for (let c = 0; c < 3; c++) out[i * 4 + c] = y.data[c * side * side + i] * 255
      out[i * 4 + 3] = 255
    }
    self.postMessage({ out, side }, [out.buffer])
  } catch (error) {
    session = null
    self.postMessage({ error: String(error?.message || error) })
  }
}

import React from 'react'
import { DETAIL_GROUPS } from '../tv/club/model'

export const fields = DETAIL_GROUPS.flatMap(([, list]) => list)
export const options = (values) => values.map((v) => <option key={v}>{v}</option>)
export async function compress(file, crest) {
  if (!file || file.size > 10485760 || !['image/webp', 'image/jpeg', 'image/png'].includes(file.type))
    throw Error('Use JPG, PNG ou WebP de até 10 MB.')
  const img = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  try {
    for (const max of crest ? [200, 150, 110] : [1600, 1280, 900]) {
      const rate = Math.min(1, max / Math.max(img.width, img.height))
      canvas.width = Math.max(1, img.width * rate)
      canvas.height = Math.max(1, img.height * rate)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      const result = canvas.toDataURL(crest ? 'image/webp' : 'image/jpeg', 0.82)
      if (result.length < (crest ? 38000 : 700000)) return result
    }
    throw Error('Reduza a imagem antes de enviar.')
  } finally {
    img.close()
  }
}

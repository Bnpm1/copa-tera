import { createHash } from 'node:crypto'
import { check } from './state.js'

export function decodePhoto(image) {
  check(
    typeof image === 'string' && image.length <= 80000 && /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(image),
    'Foto inválida. Use JPG, PNG ou WebP.',
  )
  const bytes = Buffer.from(image.slice(23), 'base64')
  check(bytes.subarray(8, 12).toString() === 'WEBP', 'Foto inválida. Use JPG, PNG ou WebP.')
  return { bytes, id: createHash('sha256').update(bytes).digest('hex').slice(0, 32) }
}

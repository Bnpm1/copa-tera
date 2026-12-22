import { ids } from './model.js'
import { check, photoKey } from './state.js'
import { db, member } from './service.js'
import { decodePhoto } from './photos-codec.js'

// Fotos ficam fora do documento do clube, que tem limite de tamanho. O nome é o
// resumo do conteúdo: a mesma imagem nunca é gravada duas vezes e nunca muda.
const PER_DAY = 60
const cache = new Map()
const misses = { minute: 0, count: 0 }

export async function savePhoto(token, cmd) {
  // Uma foto pela edição do jogador ou até onze pela importação.
  const images = cmd.images ?? [cmd.image]
  check(Array.isArray(images) && images.length > 0 && images.length <= 11, 'Envie até onze fotos.')
  const photos = images.map(decodePhoto)
  await db.runTransaction(async (tx) => {
    const user = await member(tx, token)
    const club = user.role === 'admin' ? cmd.club : user.club
    check(ids.includes(club) && (cmd.club === undefined || cmd.club === club), 'Acesso não autorizado.', 403)
    const state = JSON.parse((await tx.get(db.doc('teraClub/current'))).data()?.data || 'null')
    check(
      state?.phase === 'preparation' && !state.frozen && (user.role === 'admin' || !state.blocked?.includes(club)),
      'Edição de elenco bloqueada.',
      409,
    )
    const quota = db.doc('teraUsage/photos')
    const unique = new Map(photos.map((p) => [p.id, p.bytes]))
    const refs = [...unique.keys()].map((id) => db.doc('teraPhotos/' + id))
    const [usageDoc, ...found] = await tx.getAll(quota, ...refs)
    const fresh = refs.filter((ref, i) => !found[i].exists),
      usage = usageDoc.data()
    if (!fresh.length) return
    const day = Math.floor(Date.now() / 86400000)
    const used = usage?.day === day ? usage.used : {}
    check((used[club] || 0) + fresh.length <= PER_DAY, 'Limite de fotos do dia atingido. Tente amanhã.', 429)
    tx.set(quota, { day, used: { ...used, [club]: (used[club] || 0) + fresh.length } })
    for (const ref of fresh) tx.create(ref, { data: unique.get(ref.id), club, uid: token.uid, at: Date.now() })
  })
  return cmd.images ? { photos: photos.map((p) => p.id) } : { photo: photos[0].id }
}
// Leitura pública e imutável: as cartas também aparecem na Tera TV, sem login.
export async function sendPhoto(res, id) {
  let bytes = photoKey(id) && cache.get(id)
  if (!bytes && photoKey(id)) {
    const minute = Math.floor(Date.now() / 60000)
    if (misses.minute !== minute) Object.assign(misses, { minute, count: 0 })
    // Endereços inventados não podem consumir a cota de leituras do banco.
    if (++misses.count <= 400) bytes = (await db.doc('teraPhotos/' + id).get().catch(() => null))?.data()?.data
    if (bytes) {
      if (cache.size >= 300) cache.delete(cache.keys().next().value)
      cache.set(id, bytes)
    }
  }
  if (!bytes) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader('Content-Type', 'image/webp')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(bytes)
}

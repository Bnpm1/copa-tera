// One server revision per browser session. No local cache fallback or clock ordering.
const size = 700000
const conflict = 'Outro PC ou administrador alterou a carreira. Reabra a Copa Tera antes de continuar.'
export function validateCareer(data) {
  if (data?.version !== 4 || !Array.isArray(data.teams) || !data.teams.length ||
      !data.teams.every(t => t?.id && Array.isArray(t.players)) || !Array.isArray(data.history) ||
      !Number.isFinite(data.updatedAt) || data.legacyError) throw Error('Carreira incompleta ou incompatível.')
  return data
}

export function privateCareer(api, db) {
  const root = api.doc(db, 'futTeraPrivate', 'shared-admin')
  const part = (id, i) => api.doc(root, 'parts', id + '-' + i)
  let revision, queue = Promise.resolve()
  async function read() {
    const m = (await api.getDocFromServer(root)).data()
    if (!m) {
      revision = null
      return null
    }
    if (!Number.isInteger(m.parts) || m.parts < 1 || m.parts > 6 || !m.id)
      throw Error('Índice da carreira inválido.')
    const chunks = await Promise.all(Array.from({ length: m.parts }, async (_, i) =>
      (await api.getDocFromServer(part(m.id, i))).data().bytes.toUint8Array()))
    const stream = new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))
    const data = validateCareer(await new Response(stream).json())
    revision = m.id
    return data
  }
  async function commit(data) {
    if (revision === undefined) throw Error('Abra a carreira antes de gravar.')
    const stream = new Blob([JSON.stringify(validateCareer(data))]).stream().pipeThrough(new CompressionStream('gzip'))
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
    const parts = Math.ceil(bytes.length / size)
    if (parts > 6) throw Error('Carreira grande demais para gravar no Firebase. Não feche a página.')
    const id = crypto.randomUUID()
    await api.runTransaction(db, async tx => {
      const previous = (await tx.get(root)).data()
      if ((previous?.id ?? null) !== revision) throw Error(conflict)
      for (let i = 0; i < parts; i++) {
        tx.set(part(id, i), { bytes: api.Bytes.fromUint8Array(bytes.slice(i * size, (i + 1) * size)) })
      }
      tx.set(root, { id, parts, savedAt: api.serverTimestamp() })
      for (let i = 0; i < (previous?.parts || 0); i++) tx.delete(part(previous.id, i))
    })
    revision = id
  }
  function write(data) {
    const pending = queue.then(() => commit(data))
    queue = pending.catch(() => {})
    return pending
  }
  return { read, write }
}

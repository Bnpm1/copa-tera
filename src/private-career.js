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
  // A revisão v2 possui um índice pequeno e blocos imutáveis em /parts.
  // Cada transação de envio fica abaixo de 3 MB, inclusive em carreiras extensas.
  const group = 4
  const readPart = async (id,i) => (await api.getDocFromServer(part(id,i))).data().bytes.toUint8Array()
  async function batches(count, work) {
    for (let start=0; start<count; start+=group) {
      await api.runTransaction(db, async tx => {
        for (let i=start; i<Math.min(count,start+group); i++) work(tx,i)
      })
    }
  }
  let revision, storedCount=0, queue = Promise.resolve()
  async function read() {
    const m = (await api.getDocFromServer(root)).data()
    if (!m) {
      revision = null
      return null
    }
    if (!Number.isInteger(m.parts) || m.parts < 1 || m.parts > 6 || !m.id)
      throw Error('Índice da carreira inválido.')
    const offset = m.id.startsWith('v2-') ? 1 : 0
    let count=m.parts
    if (offset) {
      const manifest=JSON.parse(new TextDecoder().decode(await readPart(m.id,0)))
      count=manifest.chunks
      if (!Number.isSafeInteger(count) || count<1 || count>1024) throw Error('Índice da carreira inválido.')
    }
    const chunks=[]
    for(let i=0;i<count;i+=group) {
      chunks.push(...await Promise.all(Array.from({length:Math.min(group,count-i)},(_,j)=>readPart(m.id,i+j+offset))))
    }
    const stream = new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))
    const data = validateCareer(await new Response(stream).json())
    storedCount=count+offset
    revision = m.id
    return data
  }
  async function commit(data) {
    if (revision === undefined) throw Error('Abra a carreira antes de gravar.')
    const stream = new Blob([JSON.stringify(validateCareer(data))]).stream().pipeThrough(new CompressionStream('gzip'))
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
    const parts = Math.ceil(bytes.length / size)
    if (parts > 1024) throw Error('Carreira acima do limite de armazenamento. Mantenha a página aberta.')
    const staged=parts>6
    const id=(staged?'v2-':'')+crypto.randomUUID()
    const put=(tx,i)=>tx.set(part(id,i+Number(staged)), {
      bytes: api.Bytes.fromUint8Array(bytes.slice(i*size,(i+1)*size))
    })
    const oldId=revision, oldCount=storedCount
    const remove=(key,count)=>batches(count,(tx,i)=>tx.delete(part(key,i)))
    if (staged) {
      try { await batches(parts,put) }
      catch (error) {
        await remove(id,parts+1).catch(()=>{})
        throw error
      }
    }
    // Se a confirmação final se perder, não remover blocos potencialmente ativos.
    try {
      await api.runTransaction(db, async tx => {
        const previous = (await tx.get(root)).data()
        if ((previous?.id ?? null) !== oldId) throw Error(conflict)
        if (staged) {
          const index=new TextEncoder().encode(JSON.stringify({chunks:parts}))
          tx.set(part(id,0),{bytes:api.Bytes.fromUint8Array(index)})
        } else {
          for(let i=0;i<parts;i++) put(tx,i)
        }
        tx.set(root,{id,parts:staged?1:parts,savedAt:api.serverTimestamp()})
      })
    } catch (error) {
      if (staged && error.message===conflict) await remove(id,parts+1).catch(()=>{})
      throw error
    }
    revision=id
    storedCount=parts+Number(staged)
    // A limpeza de uma revisão inativa não invalida um salvamento confirmado.
    if (oldId) await remove(oldId,oldCount).catch(()=>{})
  }
  function write(data) {
    const pending = queue.then(() => commit(data))
    queue = pending.catch(() => {})
    return pending
  }
  return { read, write }
}

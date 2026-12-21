import React, { useEffect, useState } from 'react'
import { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp } from 'firebase/firestore'
import App, { initialCareer, prepareCareer } from './App.jsx'
import { privateCareer } from './private-career.js'

const api = { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp }
const button = 'rounded-xl border border-zinc-600 px-4 py-3 font-semibold hover:border-amber-400 disabled:opacity-50'

export default function Private({ session, engine, official }) {
  const [store] = useState(() => privateCareer(api, session.db))
  const [data, open] = useState(null)
  const [empty, setEmpty] = useState(false)
  const [waiting, wait] = useState(true)
  const [error, fail] = useState('')
  useEffect(() => {
    let alive = true
    store.read().then(value => {
      if (!alive) return
      if (value) open(prepareCareer(value))
      else setEmpty(true)
    }).catch(() => {
      if (alive) fail('Não foi possível abrir a carreira no Firebase. Confira a conexão e a permissão da conta. Nenhum dado foi substituído.')
    }).finally(() => { if (alive) wait(false) })
    return () => { alive = false }
  }, [store])

  async function start(source) {
    wait(true)
    fail('')
    try {
      const value = prepareCareer(await source())
      if (!window.confirm('Publicar no Firebase o progresso já incluído nesta atualização: edições 1–5, próxima edição 6 e ' + value.teams.length + ' clubes? A carreira será compartilhada entre os administradores.')) return
      const first = { ...value, updatedAt: Date.now() }
      await store.write(first)
      open(first)
    } catch (e) {
      fail(e.message || 'Não foi possível criar a carreira.')
    } finally { wait(false) }
  }

  if (data) return <App createEngine={engine} official={official} career={{ store, initial: data, logout: session.logout }} />
  return <main className="min-h-screen bg-zinc-950 px-6 py-24 text-zinc-100">
    <section className="mx-auto max-w-xl space-y-5 rounded-2xl border border-zinc-700 bg-zinc-900 p-7">
      <p className="text-sm font-bold text-amber-400">FUTTERA · CARREIRA PRIVADA</p>
      <h1 className="text-2xl font-bold">{waiting ? 'Conectando ao Firebase…' : empty ? 'Carregar progresso publicado' : 'Carreira indisponível'}</h1>
      {empty && <>
        <p>O Firebase ainda está vazio. Vou usar como base o progresso publicado com a atualização das edições: títulos 1–5, próxima edição 6 e o estado de clubes sincronizado com o TeraClub. Depois de criado, qualquer administrador verá e continuará essa mesma carreira.</p>
        <div className="flex flex-wrap gap-3">
          <button disabled={waiting} className={button + ' bg-amber-400 text-zinc-950'} onClick={() => start(initialCareer)}>Usar progresso publicado · Edições 1–5</button>
        </div>
      </>}
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {!waiting && <div className="flex justify-between"><button onClick={() => location.reload()}>Consultar novamente</button><button onClick={session.logout}>Sair</button></div>}
    </section>
  </main>
}

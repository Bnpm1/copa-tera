import React, { useEffect, useState } from 'react'
import { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp } from 'firebase/firestore'
import App, { initialCareer, prepareCareer } from './App.jsx'
import { privateCareer } from './private-career.js'
import { Shield } from './Icons'

const api = { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp }

export default function Private({ session, engine, official, Organization }) {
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

  if (data) return <App createEngine={engine} official={official} Organization={Organization} career={{ store, initial: data, logout: session.logout }} />
  return <main className="tc-access career-gate">
    <section>
      <Shield size={64} />
      <small>COPA TERA　/　CARREIRA COMPARTILHADA</small>
      <h1>{waiting ? 'Conectando ao Firebase…' : empty ? 'Começar a carreira' : 'Carreira indisponível'}</h1>
      {empty && <>
        <p>Ainda não há carreira salva no Firebase. Ela começa com os títulos das edições 1–5, a próxima edição 6 e os 13 clubes. Depois, qualquer administrador continua a mesma carreira.</p>
        <button className="start" disabled={waiting} onClick={() => start(initialCareer)}>Usar progresso publicado · Edições 1–5</button>
      </>}
      {error && <p role="alert">{error}</p>}
      {!waiting && <div><button onClick={() => location.reload()}>Consultar novamente</button><button onClick={session.logout}>Sair</button></div>}
    </section>
  </main>
}

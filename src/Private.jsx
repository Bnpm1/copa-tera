import ConnectionCheck from './ConnectionCheck'
import React, { useEffect, useState } from 'react'
import { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp } from 'firebase/firestore'
import App, { initialCareer, prepareCareer } from './App.jsx'
import { privateCareer } from './private-career.js'
import { Shield } from './Icons'

const api = { doc, getDocFromServer, runTransaction, Bytes, serverTimestamp }

export default function Private({ session, engine, official, Organization }) {
  const [store] = useState(() => privateCareer(api, session.db))
  const [data, open] = useState(null)
  const [error, fail] = useState('')
  useEffect(() => {
    let alive = true
    // Só chega vazio quando o servidor confirma que não há carreira. Falha de leitura cai no catch e não grava nada.
    async function load() {
      const saved = await store.read()
      if (saved) return saved
      const first = { ...prepareCareer(initialCareer()), updatedAt: Date.now() }
      try {
        await store.write(first)
        return first
      } catch (e) {
        // Outro administrador pode ter criado a carreira no mesmo instante: vale a dele.
        const other = await store.read()
        if (!other) throw e
        return other
      }
    }
    load().then(value => { if (alive) open(prepareCareer(value)) }).catch(() => {
      if (alive) fail('Não foi possível abrir a carreira no Firebase. Confira a conexão e a permissão da conta. Nenhum dado foi substituído.')
    })
    return () => { alive = false }
  }, [store])

  if (data) return <App createEngine={engine} official={official} Organization={Organization} career={{ connection: <ConnectionCheck db={session.db} />, store, initial: data, logout: session.logout }} />
  return <main className="tc-access career-gate">
    <section>
      <Shield size={64} />
      <ConnectionCheck db={session.db} />
      <small>COPA TERA　/　CARREIRA COMPARTILHADA</small>
      <h1>{error ? 'Carreira indisponível' : 'Carregando a carreira…'}</h1>
      {error && <>
        <p role="alert">{error}</p>
        <div><button onClick={() => location.reload()}>Consultar novamente</button><button onClick={session.logout}>Sair</button></div>
      </>}
    </section>
  </main>
}

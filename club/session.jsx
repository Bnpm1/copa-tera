import React, { useEffect, useState } from 'react'
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth'
import {
  collection,
  query,
  orderBy,
  startAfter,
  limit,
  getDocs,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
} from 'firebase/firestore'
import { ShieldCheck, ArrowRight } from 'lucide-react'
import './access.css'

const localPreview = ['127.0.0.1', 'localhost'].includes(location.hostname)
const api =
  (import.meta.env.VITE_TERA_API ||
    (import.meta.env.DEV || localPreview ? 'http://127.0.0.1:8899' : 'https://tera-tv.onrender.com')) +
  '/club/'
async function call(path, options) {
  const res = await fetch(api + path, { ...options, signal: AbortSignal.timeout(45000) })
  const data = await res.json()
  if (!res.ok) throw Error(data.error || 'Serviço indisponível.')
  return data
}
let services
async function connect() {
  const config = await call('config')
  const app = initializeApp(config, 'teraclub')
  const auth = getAuth(app),
    db = getFirestore(app)
  if (config.demo && localPreview) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8787)
  }
  return { auth, db }
}
export const phaseName = { preparation: 'Preparação', running: 'Em andamento', closed: 'Encerrado' }
export default function Session({ children, admin = false }) {
  const [auth, setAuth] = useState(),
    [session, setSession] = useState(),
    [loading, wait] = useState(true),
    [error, alert] = useState('')
  useEffect(() => {
    let alive = true,
      stop,
      unsubscribe,
      seq = 0
    const fail = () => {
      if (alive) {
        setSession(null)
        wait(false)
        alert('Conta sem autorização ou conexão perdida. Entre novamente.')
      }
    }
    ;(services ??= connect())
      .then(({ auth, db }) => {
        if (!alive) return
        setAuth(auth)
        stop = onAuthStateChanged(auth, async (user) => {
          const id = ++seq
          unsubscribe?.()
          setSession(null)
          if (!user) {
            wait(false)
            return
          }
          try {
            const member = (await getDoc(doc(db, 'teraMembers', user.uid))).data()
            if (!alive || seq !== id) return
            if (!member || (admin && member.role !== 'admin')) return fail()
            const send = async (command) =>
              call('action', {
                method: 'POST',
                headers: {
                  Authorization: 'Bearer ' + (await user.getIdToken()),
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(command),
              })
            const archive = async (id) => JSON.parse((await getDoc(doc(db, 'teraArchives', id))).data().data)
            async function trades(cursor) {
              const constraints = [orderBy('version', 'desc')]
              if (cursor) constraints.push(startAfter(cursor))
              const result = await getDocs(query(collection(db, 'teraTrades'), ...constraints, limit(30)))
              return result.docs.map((d) => ({ ...d.data(), cursor: d }))
            }
            unsubscribe = onSnapshot(
              doc(db, 'teraClub', 'current'),
              { includeMetadataChanges: true },
              (snap) => {
                if (seq !== id) return
                wait(false)
                setSession({
                  member,
                  uid: user.uid,
                  async audit(cursor) {
                    const rows = await getDocs(
                      query(
                        collection(db, 'teraAudit'),
                        orderBy('at', 'desc'),
                        ...(cursor ? [startAfter(cursor)] : []),
                        limit(30),
                      ),
                    )
                    return rows.docs.map((d) => ({ ...d.data(), cursor: d }))
                  },
                  async backup(key) {
                    const snap = await getDoc(doc(db, 'teraAudit', 'backup-' + key))
                    return snap.exists() ? JSON.parse(snap.data().data) : archive(key)
                  },
                  send,
                  archive,
                  trades,
                  logout: () => signOut(auth),
                  password: (pass) => updatePassword(user, pass),
                  state: snap.exists() ? JSON.parse(snap.data().data) : null,
                  offline: snap.metadata.fromCache,
                })
              },
              fail,
            )
          } catch {
            fail()
          }
        })
      })
      .catch((e) => {
        alert(e.message)
        wait(false)
      })
    return () => {
      alive = false
      seq++
      stop?.()
      unsubscribe?.()
    }
  }, [])
  if (session && (admin || session.state)) return children(session)
  async function login(e) {
    e.preventDefault()
    const form = new FormData(e.target),
      nick = form.get('login').trim()
    wait(true)
    alert('')
    try {
      await signInWithEmailAndPassword(
        auth,
        nick.includes('@') ? nick : nick.toLowerCase() + '@presidentes.teraclub.invalid',
        form.get('password'),
      )
    } catch {
      wait(false)
      alert('Não foi possível entrar. Confira o acesso e a conexão.')
    }
  }
  return (
    <main className="tc-access">
      <section>
        <ShieldCheck size={46} />
        <small>COPA TERA　/　{admin ? 'ORGANIZAÇÃO' : 'PRESIDENTES'}</small>
        <h1>
          Tera<span>Club</span>
        </h1>
        {loading ? (
          <p role="status">Conectando…</p>
        ) : session ? (
          <>
            <p>A organização ainda não publicou os clubes.</p>
            <button onClick={session.logout}>Sair</button>
          </>
        ) : auth ? (
          <form onSubmit={login}>
            <label>
              {admin ? 'E-mail de administrador' : 'Sigla do clube ou e-mail'}
              <input name="login" autoComplete="username" required />
            </label>
            <label>
              Senha
              <input type="password" name="password" autoComplete="current-password" required />
            </label>
            <button>
              Entrar <ArrowRight size={18} />
            </button>
            <details>
              <summary>Recuperar acesso</summary>
              <p>
                Presidente, solicite uma nova senha ao organizador. Informe apenas a sigla por um canal
                conhecido.
              </p>
              <button
                type="button"
                onClick={async (e) => {
                  const email = e.target.form.elements.login.value.trim()
                  if (!email.includes('@')) return alert('Preencha o e-mail da administração acima.')
                  try {
                    await sendPasswordResetEmail(auth, email)
                    alert('Verifique a caixa de entrada do administrador.')
                  } catch {
                    alert('Confira o e-mail e tente novamente.')
                  }
                }}
              >
                Recuperar por e-mail de administrador
              </button>
            </details>
          </form>
        ) : (
          <button onClick={() => location.reload()}>Tentar novamente</button>
        )}
        <p role="alert">{error}</p>
      </section>
    </main>
  )
}

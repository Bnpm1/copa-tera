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
import { ArrowRight } from 'lucide-react'
import { Shield } from '../src/Icons'
import { inSession, validMembership } from './access'
import { apiBase, localPreview } from '../src/api-base'
import './access.css'

const api = apiBase + '/club/'
async function call(path, options) {
  const relay = path === 'action' && location.origin === 'https://copa-tera.pages.dev' &&
    apiBase === 'https://tera-tv-tfy4.onrender.com'
  let res, data
  try {
    res = await fetch(relay ? '/club/action' : api + path, { ...options, signal: AbortSignal.timeout(45000) })
    data = await res.json()
  } catch {
    throw Error(path === 'action'
      ? 'Sem confirmação do servidor. Confira os dados antes de repetir a ação.'
      : 'Não foi possível abrir o TeraClub. Confira a conexão e tente novamente.')
  }
  if (!res.ok) throw Error(data.error || 'Serviço indisponível.')
  return data
}
let services
async function connect() {
  // Pages can bootstrap Firebase even if this browser cannot reach Render.
  // Only Firebase Web client identifiers are supplied by the Pages build.
  const webConfig = import.meta.env.VITE_FIREBASE_WEB_CONFIG
  const config = webConfig && !localPreview ? JSON.parse(webConfig) : await call('config')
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
export default function Session({ children, admin = false, career = false }) {
  const [auth, setAuth] = useState(),
    [session, setSession] = useState(),
    [loading, wait] = useState(true),
    [error, alert] = useState(''),
    [recovering, recover] = useState(false)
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
          alert('')
          if (!user) {
            wait(false)
            return
          }
          try {
            const member = (await getDoc(doc(db, 'teraMembers', user.uid))).data()
            if (!alive || seq !== id) return
            const active=()=>alive && id===seq && auth.currentUser?.uid===user.uid
            const tokenInfo=await user.getIdTokenResult()
            if (!active()) return
            if (!validMembership(member,tokenInfo.claims.auth_time,admin,career)) return fail()
            const guarded=work=>(...args)=>inSession(active,()=>work(...args))
            if (career) {
              if (member.role !== 'admin') return fail()
              setSession({ uid: user.uid, db, logout: () => signOut(auth) })
              wait(false)
              return
            }
            const send = guarded(async (command) => {
              const token = await user.getIdToken()
              if (!alive || id !== seq || auth.currentUser?.uid !== user.uid)
                throw Error('A conta mudou. Reabra o clube antes de continuar.')
              return call('action', {
                method: 'POST',
                headers: {
                  Authorization: 'Bearer ' + token,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(command),
              })
            })
            const archive = guarded(async (id) => JSON.parse((await getDoc(doc(db, 'teraArchives', id))).data().data))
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
                  db,
                  audit: guarded(async (cursor) => {
                    const rows = await getDocs(
                      query(
                        collection(db, 'teraAudit'),
                        orderBy('at', 'desc'),
                        ...(cursor ? [startAfter(cursor)] : []),
                        limit(30),
                      ),
                    )
                    return rows.docs.map((d) => ({ ...d.data(), cursor: d }))
                  }),
                  backup: guarded(async (key) => {
                    const snap = await getDoc(doc(db, 'teraAudit', 'backup-' + key))
                    return snap.exists() ? JSON.parse(snap.data().data) : archive(key)
                  }),
                  send,
                  identify: guarded(() => user.getIdToken()),
                  archive,
                  trades: guarded(trades),
                  logout: () => signOut(auth),
                  password: guarded((pass) => updatePassword(user, pass)),
                  state: snap.exists() ? JSON.parse(snap.data().data) : null,
                  offline: snap.metadata.fromCache,
                })
              },
              () => { if (seq === id) fail() },
            )
          } catch {
            if (seq === id) fail()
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
      <div className="tunnel" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ '--i': i }} />)}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <b key={i} style={{ '--i': i }} />)}
      </div>
      <section>
        <Shield size={64} />
        <small>COPA TERA　/　{admin ? 'ORGANIZAÇÃO' : 'PRESIDENTES'}</small>
        <h1>
          {career ? <>Copa<span>Tera</span></> : <>Tera<span>Club</span></>}
        </h1>
        {loading ? (
          <p role="status" className="connecting">Conectando…</p>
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
                disabled={recovering}
                onClick={async (e) => {
                  const email = e.currentTarget.form.elements.login.value.trim().toLowerCase()
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.endsWith('.invalid')) return alert('Preencha o e-mail da administração acima.')
                  recover(true)
                  try {
                    await sendPasswordResetEmail(auth, email)
                    alert('Se o endereço estiver cadastrado, verifique a caixa de entrada e o spam. Não compartilhe o link.')
                  } catch {
                    alert('Não foi possível solicitar a recuperação. Confira a conexão e tente mais tarde.')
                  } finally {
                    recover(false)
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

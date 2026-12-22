import { db, auth, member } from './service.js'
import { WalletError } from '../wallet.js'
import { createAccounts } from '../accounts.js'

// Contas e carteiras da Tera TV no Firestore. O navegador nunca acessa estas coleções.
const need = (ok, message) => {
  if (!ok) throw new WalletError(message)
}
const account = (id) => db.doc('teraViewers/' + id),
  wallet = (id) => db.doc('teraWallets/' + id),
  roster = db.doc('teraUsage/viewers')

export const store = {
  // A lista de vagas entra na mesma transação: cadastros simultâneos não passam do limite.
  create: (id, data, purse, max) =>
    db.runTransaction(async (tx) => {
      const [list, found] = await tx.getAll(roster, account(id))
      need(!found.exists, 'Este nick já tem conta. Entre com a senha.')
      const ids = list.data()?.ids || []
      need(ids.length < max, 'As ' + max + ' contas da Tera TV já foram criadas. Fale com o organizador.')
      tx.set(roster, { ids: [...ids, id] })
      tx.create(account(id), data)
      tx.set(wallet(id), purse)
    }),
  account: async (id) => (await account(id).get()).data(),
  updateAccount: (id, fn) =>
    db.runTransaction(async (tx) => {
      const found = await tx.get(account(id))
      need(found.exists, 'Conta não encontrada.')
      tx.set(account(id), fn(found.data()))
    }),
  async accounts() {
    const [people, purses] = await Promise.all([db.collection('teraViewers').get(), db.collection('teraWallets').get()])
    const money = new Map(purses.docs.map((d) => [d.id, d.data()]))
    return people.docs.map((d) => ({ id: d.id, ...d.data(), wallet: money.get(d.id) }))
  },
  remove: (id) =>
    db.runTransaction(async (tx) => {
      const ids = (await tx.get(roster)).data()?.ids || []
      tx.set(roster, { ids: ids.filter((x) => x !== id) })
      tx.delete(account(id))
      tx.delete(wallet(id))
    }),
  change: (id, fn) =>
    db.runTransaction(async (tx) => {
      const old = (await tx.get(wallet(id))).data()
      need(old, 'Conta não encontrada.')
      const next = fn(old)
      if (next !== old) tx.set(wallet(id), next)
      return next
    }),
  subscribe(receive, lost) {
    let stop, retry
    const start = () => {
      stop = db.collection('teraWallets').onSnapshot(
        (snap) => receive(new Map(snap.docs.map((d) => [d.id, d.data()]))),
        (error) => {
          console.error('Carteiras', error.code || error.message)
          lost?.()
          retry = setTimeout(start, 5000)
          retry.unref?.()
        },
      )
    }
    start()
    return () => {
      clearTimeout(retry)
      stop()
    }
  },
}
export const accounts = createAccounts(store)
// Só o administrador pode abrir apostas e pagar resultados.
export async function isAdmin(token) {
  if (typeof token !== 'string') return false
  try {
    const user = await auth.verifyIdToken(token, true)
    return (await db.runTransaction((tx) => member(tx, user))).role === 'admin'
  } catch {
    return false
  }
}
export const manage = {
  viewers: async () => ({ accounts: await accounts.list() }),
  viewerReset: async ({ id }) => ({ password: await accounts.reset(id), kick: id }),
  viewerRemove: async ({ id }) => (await accounts.remove(id), { ok: true, kick: id }),
}

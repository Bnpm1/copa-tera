// Run on a trusted machine. Never print or commit the generated passwords.
import { randomBytes } from 'node:crypto'
import { openSync, writeSync, closeSync } from 'node:fs'
import { auth, db } from './service.js'
import { ids } from './model.js'
const [file, reset] = process.argv.slice(2)
if (!file || !process.env.TERA_ADMIN_EMAIL || (reset && !['admin', ...ids].includes(reset)))
  throw Error('Informe TERA_ADMIN_EMAIL, arquivo novo de saída e opcionalmente a sigla para recuperar.')
const fd = openSync(file, 'wx', 0o600)
try {
  for (const club of reset ? [reset] : ['admin', ...ids]) {
    const admin = club === 'admin',
      role = admin ? 'admin' : 'president'
    const email = admin ? process.env.TERA_ADMIN_EMAIL : club.toLowerCase() + '@presidentes.teraclub.invalid'
    const password = randomBytes(18).toString('base64url')
    const link = db.doc('teraAccounts/' + club)
    const existing = (await link.get()).data()
    if (existing && !reset) continue
    // Never adopt an existing Firebase account by e-mail.
    const uid = existing?.uid || (await auth.createUser({ email, password })).uid
    const ref = db.doc('teraMembers/' + uid)
    if (existing) {
      await ref.delete()
      await auth.updateUser(uid, { email, password, disabled: false })
      await auth.revokeRefreshTokens(uid)
    }
    const batch = db.batch()
    if (!existing) batch.create(link, { uid })
    batch.set(ref, {
      role,
      club: admin ? null : club,
      since: existing ? Math.floor(Date.now() / 1000) + 1 : 0,
    })
    batch.create(db.collection('teraAudit').doc(), {
      action: existing ? 'reset' : 'create',
      uid,
      role,
      club,
      at: Date.now(),
    })
    await batch.commit()
    writeSync(fd, JSON.stringify({ login: admin ? email : club, password }) + '\n')
    console.log(club, existing ? 'recuperado' : 'criado')
  }
} finally {
  closeSync(fd)
}

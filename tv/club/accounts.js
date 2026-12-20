// Run on a trusted machine. Never print or commit the generated passwords.
import { randomBytes } from 'node:crypto'
import { openSync, writeFileSync, closeSync, realpathSync, fsyncSync } from 'node:fs'
import { dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auth, db, demo } from './service.js'
import { ids } from './model.js'
const [file, reset] = process.argv.slice(2)
if (!file || !process.env.TERA_ADMIN_EMAIL || (reset && !['admin', ...ids].includes(reset)))
  throw Error('Informe TERA_ADMIN_EMAIL, arquivo novo de saída e opcionalmente a sigla para recuperar.')
// Never write credentials in the repository, including through a symlink.
const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)))
const destination = relative(root, realpathSync(dirname(file)))
if (destination !== '..' && !destination.startsWith('..' + sep))
  throw Error('Use uma pasta privada fora do repositório.')
if (!demo && process.env.TERA_CONFIRM_PROJECT !== process.env.TERA_PROJECT)
  throw Error('Confirme o projeto de produção também em TERA_CONFIRM_PROJECT.')
const fd = openSync(file, 'wx', 0o600)
try {
  for (const club of reset ? [reset] : ['admin', ...ids]) {
    const admin = club === 'admin',
      role = admin ? 'admin' : 'president'
    const email = admin ? process.env.TERA_ADMIN_EMAIL : club.toLowerCase() + '@presidentes.teraclub.invalid'
    const password = randomBytes(18).toString('base64url')
    const link = db.doc('teraAccounts/' + club)
    const existing = (await link.get()).data()
    if (existing && !reset) {
      const member = (await db.doc('teraMembers/' + existing.uid).get()).data()
      if (member?.role !== role || member?.club !== (admin ? null : club))
        throw Error('Vínculo incompleto para ' + club + '. Confira o UID antes de recuperar.')
      continue
    }
    if (reset && !existing) throw Error('Não há conta vinculada para recuperar.')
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
    writeFileSync(fd, JSON.stringify({ login: admin ? email : club, password }) + '\n')
    fsyncSync(fd)
    console.log(club, existing ? 'recuperado' : 'criado')
  }
} finally {
  closeSync(fd)
}

// Run by the Firebase administrator. Dry-run is the default; no source is deleted.
import { writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { alignmentPlan } from './edition-alignment.mjs'
import { EDITION_ALIGNMENT } from '../tv/club/editions.js'

const args = process.argv.slice(2)
const option = name => args[args.indexOf(name) + 1]
if (!args.includes('--project') || !args.includes('--private-uid') || !args.includes('--backup') ||
    option('--project') !== process.env.TERA_PROJECT) {
  throw Error('Use --project (igual a TERA_PROJECT), --private-uid e --backup. --apply é opcional.')
}
const uid = option('--private-uid')
if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid)) throw Error('UID inválido.')
const { db } = await import('../tv/club/service.js')
const member = await db.doc('teraMembers/' + uid).get()
if (member.data()?.role !== 'admin') throw Error('O UID de origem deve ser o administrador que jogou as edições 7, 8 e 9.')
const currentRef = db.doc('teraClub/current'), privateRef = db.doc('futTeraPrivate/' + uid)
const [current, root] = await Promise.all([currentRef.get(), privateRef.get()])
const index = root.data()
if (!index?.id || !Number.isInteger(index.parts) || index.parts < 1 || index.parts > 6) throw Error('Carreira privada não encontrada ou incompleta.')
const parts = await Promise.all(Array.from({ length: index.parts }, (_, i) => privateRef.collection('parts').doc(index.id + '-' + i).get()))
const privateData = JSON.parse(gunzipSync(Buffer.concat(parts.map(p => Buffer.from(p.data().bytes)))))
const state = JSON.parse(current.data().data)
const sourceDocs = await Promise.all(state.archives.map(a => db.doc('teraArchives/' + a.id).get()))
const archives = Object.fromEntries(sourceDocs.map(d => [d.id, JSON.parse(d.data().data)]))
const plan = alignmentPlan({ state, privateData, archives })
for (const value of [plan.state, ...plan.archives]) if (Buffer.byteLength(JSON.stringify(value)) > 900000) throw Error('Arquivo excede o limite seguro do Firestore. Nada foi gravado.')
// Exclusive creation prevents accidentally overwriting a previous backup.
writeFileSync(option('--backup'), JSON.stringify({ project: option('--project'), uid,
  sourceRevision: index.id, state, privateData, archives, plan }), { flag: 'wx', mode: 0o600 })
console.log(JSON.stringify({ apply: args.includes('--apply'), nextEdition: 6,
  titles: plan.state.titles.map(({ edition, champion }) => ({ edition, champion })),
  archives: plan.archives.map(a => ({ edition: a.report.edition, games: a.report.games.length })) }, null, 2))
if (args.includes('--apply')) {
  await db.runTransaction(async tx => {
    const [now, source, ...oldArchives] = await Promise.all([
      tx.get(currentRef), tx.get(privateRef), ...sourceDocs.map(d => tx.get(d.ref)),
    ])
    if (now.data()?.data !== current.data().data || source.data()?.id !== index.id ||
        oldArchives.some((d, i) => d.data()?.data !== sourceDocs[i].data()?.data)) {
      throw Error('Os dados mudaram durante a conferência. Gere outro plano antes de migrar.')
    }
    tx.create(db.doc('teraAudit/backup-' + EDITION_ALIGNMENT), { data: current.data().data, at: Date.now(), sourceUid: uid, sourceRevision: index.id })
    for (const archive of plan.archives) tx.create(db.doc('teraArchives/' + archive.run), { data: JSON.stringify(archive) })
    tx.set(currentRef, { version: plan.state.version, data: JSON.stringify(plan.state) })
    tx.create(db.doc('teraAudit/' + EDITION_ALIGNMENT), { action: 'alignEditions', at: Date.now(), uid, version: plan.state.version, nextEdition: 6 })
  })
  console.log('Alinhamento concluído. Documentos e carreira de origem preservados.')
} else console.log('Somente conferência e backup local. Nenhum documento remoto foi alterado.')

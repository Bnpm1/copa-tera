// Integration tests require the disposable demo project and never touch production.
import { WebSocket } from 'ws'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator, doc, getDocFromServer, setDoc } from 'firebase/firestore'
import { assertFails } from '@firebase/rules-unit-testing'
import { demo, db } from '../tv/club/service.js'
import { preview, readImage } from '../tv/club/image.js'
import { tacticalLineup, TACTICS } from '../tv/club/model.js'
assert(demo)
assert.deepEqual(preview({players:[{name:'Exemplo',pos:'CA',ovr:'80',uncertain:false,
  attributes:{acc:' 71 ',spd:'?',fin:'83–85',ref:true}}]}).players[0],
  {name:'Exemplo',pos:'CA',ovr:80,photo:null,uncertain:false,attributes:{acc:71}})
assert(preview({players:[{name:'Exemplo',pos:'CA',ovr:null,uncertain:false}]}).players[0].uncertain)
const file = process.argv[2]
const credentials = readFileSync(file, 'utf8')
  .trim()
  .split('\n')
  .map((s) => JSON.parse(s))
const apps = []
async function sign({ login, password }) {
  const app = initializeApp({ projectId: 'demo-copa-tera', apiKey: 'demo-key' }, crypto.randomUUID())
  apps.push(app)
  const auth = getAuth(app),
    store = getFirestore(app)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(store, '127.0.0.1', 8787)
  const email = login.includes('@') ? login : login.toLowerCase() + '@presidentes.teraclub.invalid'
  const { user } = await signInWithEmailAndPassword(auth, email, password)
  const token = await user.getIdToken()
  const send = async (cmd) => {
    const r = await fetch('http://127.0.0.1:' + (process.env.TEST_API_PORT || 8899) + '/club/action', {
      method: 'POST',
      headers: {
        Origin: 'http://127.0.0.1:5173',
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmd),
    })
    const body = await r.json()
    if (!r.ok) throw Object.assign(Error(body.error), { status: r.status })
    return body
  }
  return { send, store, user }
}
const read = async () => JSON.parse((await db.doc('teraClub/current').get()).data().data)
const deny = (p, status) => assert.rejects(p, (e) => e.status === status)
try {
  const [admin, a, b, c] = await Promise.all(credentials.slice(0, 4).map(sign))
  const ref = doc(a.store, 'teraClub/current')
  const member = doc(a.store, 'teraMembers', a.user.uid)
  assert((await getDocFromServer(ref)).exists())
  await assertFails(setDoc(ref, { role: 'admin' }))
  await assertFails(setDoc(member, { role: 'admin' }))
  await assertFails(getDocFromServer(doc(a.store, 'teraMembers', b.user.uid)))
  await assertFails(getDocFromServer(doc(a.store, 'teraAudit', 'any')))
  await assertFails(getDocFromServer(doc(a.store, 'copaTeraUsers', b.user.uid)))
  const latest = await read()
  if (latest.full) await admin.send({ action: 'policy', version: latest.version, full: false })
  const toggle = async (action, id) => admin.send({ action, id, version: (await read()).version })
  const first = (await read()).clubs[0]
  await deny(a.send({ action: 'freeze', version: (await read()).version }), 403)
  await toggle('permission', first.id)
  await deny(a.send({ action: 'edit', team: first }), 403)
  await toggle('permission', first.id)
  await toggle('freeze')
  await deny(admin.send({ action: 'edit', team: first }), 409)
  await toggle('freeze')
  assert.equal((await a.send({ action: 'usage' })).enabled, false)
  console.log('Permissões, congelamento, cota e bloqueio de edição OK')
  const original = await read()
  assert.equal(original.phase, 'preparation')
  const [x, y, z] = original.clubs
  for (const t of original.clubs)
    for (const formation of Object.keys(TACTICS)) {
      const xi = tacticalLineup({ ...t, formation })
      assert.equal(xi.length, 11)
      assert.equal(xi[0].player.pos, 'GOL')
      assert.equal(new Set(xi.map((slot) => slot.player.id)).size, 11)
    }
  await deny(a.send({ action: 'policy', full: true, version: original.version }), 403)
  await deny(a.send({ action: 'edit', team: y }), 403)
  const edit = (team, actor = a) => actor.send({ action: 'edit', team })
  await deny(edit({ ...x, players: x.players.slice(1) }), 400)
  // Repeated demo runs may have exchanged the first outfielder.
  const editable = x.players.findIndex(p => p.pos !== 'GOL' && !x.traded?.includes(p.id))
  assert(editable >= 0)
  const fake = structuredClone(x)
  fake.players[editable].name = 'Outro'
  await deny(edit(fake), 403)
  const masked = structuredClone(x)
  masked.players[editable].pos = 'VOL'
  masked.players[editable].detail[0] = masked.players[editable].detail[0] === 90 ? 80 : 90
  await deny(edit(masked), 403)
  const keeper = structuredClone(x)
  keeper.players[0].pos = 'LD'
  keeper.players[1].pos = 'GOL'
  await deny(edit(keeper), 403)
  const policy = async (full) => admin.send({ action: 'policy', version: (await read()).version, full })
  await policy(true)
  fake.players[editable].name = y.players[1].name
  await deny(edit(fake), 400)
  fake.players[editable].name = x.players[editable].name
  fake.players[0].pos = 'CA'
  await deny(edit(fake), 400)
  await deny(a.send({ action: 'image', image: '/9j/AA==' }), 503)
  process.env.TERA_FREE_AI = '1'
  process.env.GEMINI_API_KEY = 'test'
  const identity = { uid: a.user.uid, auth_time: Math.floor(Date.now() / 1000) }
  const scan = () =>
    readImage(identity, { image: '/9j/AA==' }, async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    players: [
                      {
                        name: 'Sem posição',
                        pos: '?',
                        attributes: { fin: 80, short: 101, madeUp: 94, ref: null },
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    }))
  const ai = async (enabled, actor = admin) =>
    actor.send({ action: 'aiPolicy', enabled, version: (await read()).version })
  await deny(ai(true, a), 403)
  await ai(false)
  await deny(scan(), 403)
  assert.equal((await read()).full, true)
  await policy(false)
  await ai(true)
  assert.equal((await read()).full, false)
  await deny(edit(masked), 403)
  await toggle('permission', first.id)
  await deny(scan(), 403)
  await toggle('permission', first.id)
  await toggle('freeze')
  await deny(scan(), 403)
  await deny(ai(false), 409)
  await toggle('freeze')
  console.log('IA independente, bloqueio individual, congelamento, notas protegidas OK')
  await db.doc('teraUsage/images').delete()
  assert.deepEqual((await scan()).players, [
    { name: 'Sem posição', pos: '', ovr: null, photo: null, uncertain: true, attributes: { fin: 80 } },
  ])
  await deny(scan(), 429)
  for (const [result, expected] of [
    [{ ok: false, status: 403 }, 503],
    [{ ok: false, status: 429 }, 429],
    [{ ok: true, json: async () => ({ candidates: [{ finishReason: 'MAX_TOKENS' }] }) }, 422],
  ]) {
    await db.doc('teraUsage/images').delete()
    await deny(
      readImage(identity, { image: '/9j/AA==' }, async () => result),
      expected,
    )
  }
  console.log('Gemini simulado, acesso recusado, cota e resposta truncada OK')
  await policy(false)
  const offer = (a, b) => ({
    action: 'offer',
    from: a.id,
    to: b.id,
    a: a.version,
    b: b.version,
    out: a.players[1].id,
    want: b.players[1].id,
  })
  await a.send(offer(x, y))
  const stale = (await read()).offers[0]
  await edit(x)
  await deny(b.send({ action: 'accept', id: stale.id }), 409)
  assert.equal((await getDocFromServer(doc(a.store, 'teraTrades', stale.id))).data().status, 'expired')
  await deny(edit(x), 409)
  const next = (await read()).clubs[0]
  await a.send(offer(next, y))
  const id = (await read()).offers[0].id
  await deny(c.send({ action: 'accept', id }), 403)
  await b.send({ ...offer(y, next), action: 'counter', id })
  const counter = (await read()).offers[0].id
  await c.send(offer(z, y))
  const competing = (await read()).offers[0].id
  const results = await Promise.allSettled([
    a.send({ action: 'accept', id: counter }),
    b.send({ action: 'accept', id: competing }),
  ])
  assert.equal(results.filter((x) => x.status === 'fulfilled').length, 1)
  const after = await read(),
    accepted = after.offers.find((o) => o.status === 'accept')
  await deny(admin.send({ action: 'accept', id: accepted.id }), 409)
  assert.equal((await getDocFromServer(doc(a.store, 'teraTrades', id))).data().status, 'counter')
  assert.equal((await getDocFromServer(doc(a.store, 'teraTrades', accepted.id))).data().status, 'accept')
  const sorted = (s) => s.clubs.flatMap((t) => t.players).sort((p, q) => p.id.localeCompare(q.id))
  assert.deepEqual(sorted(after), sorted(original))
  assert(after.clubs.every((t) => new Set(t.manualXI.ids).size === 11 && t.players.length === 11))
  console.log(
    'OK • 13 × 17 formações, regras, edição, duplicidade, IA simulada/limite, contraproposta, corrida e reexecução',
  )
  await policy(true)
  const changed = structuredClone(after.clubs[1])
  const received = changed.players.find((p) => changed.traded.includes(p.id))
  const previousFoot = received.foot
  received.foot = previousFoot === 'E' ? 'D' : 'E'
  await deny(edit(changed, b), 403)
  received.foot = previousFoot
  received.detail[0] = received.detail[0] === 90 ? 80 : 90
  await deny(edit(changed, b), 403)
  await policy(false)
  const report = { edition: after.nextEdition || 99, table: [], ranking: [], games: [{ names: ['A', 'B'] }] }
  const clubs = after.clubs.slice(0, 2)
  const pair = clubs.map((c) => c.id)
  report.games[0].names = clubs.map((c) => c.name)
  await deny(
    admin.send({
      action: 'start',
      version: (await read()).version,
      report: { ...report, games: [{ ...report.games[0], clubIds: [...pair].reverse() }] },
    }),
    400,
  )
  const start = await admin.send({ action: 'start', version: (await read()).version, report })
  assert.deepEqual((await read()).report.games[0].clubIds, pair)
  report.games[0].clubIds = pair
  console.log('IDs incompatíveis rejeitados e par antigo resolvido OK')
  const backup = JSON.parse((await db.doc('teraAudit/backup-' + start.run).get()).data().data)
  assert.deepEqual(backup.clubs, after.clubs)
  await assertFails(getDocFromServer(doc(a.store, 'teraAudit', 'backup-' + start.run)))
  await deny(a.send({ action: 'broadcast', version: start.version, channel: null }), 403)
  await deny(admin.send({ action: 'broadcast', version: start.version, channel: 'inválido' }), 400)
  await deny(edit(after.clubs[0]), 409)
  await deny(a.send(offer(...after.clubs)), 409)
  const host = new WebSocket('ws://127.0.0.1:' + (process.env.TEST_API_PORT || 8899) + '/live', {
    origin: 'http://127.0.0.1:4173',
  })
  try {
    await once(host, 'open')
    host.send(JSON.stringify({ type: 'host', secret: randomBytes(32).toString('hex') }))
    const channel = JSON.parse((await once(host, 'message'))[0]).id
    assert.match(channel, /^[a-f0-9]{64}$/)
    const linked = await admin.send({ ...start, action: 'broadcast', channel })
    assert.equal((await read()).channel, channel)
    start.version = linked.version
  } finally {
    host.close()
  }
  report.games[0].score = [2, 0]
  const update = await admin.send({ ...start, action: 'report', report })
  await deny(admin.send({ ...update, action: 'report', report: { ...report, games: [] } }), 409)
  report.championId = pair[0]
  report.champion = clubs[0].name
  const end = await admin.send({ ...update, action: 'finish', report })
  assert.equal((await read()).channel, undefined)
  console.log('Convite de sala ativa, remoção no encerramento e backup privado OK')
  await admin.send({ ...end, action: 'reopen' })
  const archived = JSON.parse((await getDocFromServer(doc(a.store, 'teraArchives', start.run))).data().data)
  assert.deepEqual(archived.report, report)
  assert.deepEqual(archived.clubs, after.clubs)
  const temp = file + '.reset-' + Date.now()
  execFileSync(process.execPath, ['tv/club/accounts.js', temp, 'REU'])
  await deny(c.send({ action: 'edit', team: z }), 401)
  await assertFails(getDocFromServer(doc(c.store, 'teraClub/current')))
  await new Promise((r) => setTimeout(r, 1500))
  const restored = await sign(JSON.parse(readFileSync(temp, 'utf8')))
  assert((await getDocFromServer(doc(restored.store, 'teraClub/current'))).exists())
  console.log('OK • bloqueio, histórico imutável, recuperação com revogação e novo acesso')
} finally {
  await Promise.all(apps.map(deleteApp))
  await db.terminate()
}

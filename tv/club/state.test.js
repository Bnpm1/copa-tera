import test from 'node:test'
import assert from 'node:assert/strict'
import { change } from './state.js'
import { decodePhoto } from './photos-codec.js'
import { ids, portraitNames, playerPrefix, TACTICS, DETAIL_KEYS } from './model.js'

const admin = { role: 'admin' },
  president = { role: 'president', club: 'KMK' }
const spots = TACTICS['4-3-3'].map(([pos]) => pos)
const clubs = ids.map((id) => ({
  id, name: 'Clube ' + id, creator: 'P', coach: 'T', formation: '4-3-3', color: '#112233', bg: '#445566',
  players: spots.map((pos, i) => ({ id: playerPrefix(id) + i, name: portraitNames[id][i], pos, detail: DETAIL_KEYS.map(() => 60) })),
}))
const fresh = () => change(null, { action: 'seed', clubs }, admin).state
const edit = (state, actor, delta, read) => {
  const team = structuredClone(state.clubs.find((c) => c.id === 'KMK'))
  delta(team)
  const next = change(state, { action: 'edit', team }, actor, read).state
  return { state: next, team: next.clubs.find((c) => c.id === 'KMK') }
}
const refused = (fn, status = 403) => assert.throws(fn, (e) => e.status === status)
const photo = 'a'.repeat(32)

test('presidente salva personalidade, planos e foto', () => {
  const one = edit(fresh(), president, (t) => {
    t.strategy = { risk: 0.35, width: -1, press: 0 }
    t.gamePlans = { MBJ: { risk: -0.5, width: 0, press: 1 }, REU: null }
    t.players[3].photo = photo
  })
  assert.deepEqual(one.team.strategy, { risk: 0.35, width: -1, press: 0 })
  assert.deepEqual(one.team.gamePlans, { MBJ: { risk: -0.5, width: 0, press: 1 } })
  assert.equal(one.team.players[3].photo, photo)
  // Uma aba antiga, sem os campos novos, não apaga nada.
  const two = edit(one.state, president, (t) => {
    delete t.strategy
    delete t.gamePlans
    for (const p of t.players) delete p.photo
  })
  assert.deepEqual([two.team.strategy, two.team.gamePlans, two.team.players[3].photo], [one.team.strategy, one.team.gamePlans, photo])
  const three = edit(two.state, president, (t) => {
    t.strategy = null
    t.gamePlans = {}
    t.players[3].photo = null
  })
  assert.equal(three.team.strategy, null)
  assert.deepEqual(three.team.gamePlans, {})
  assert.equal(three.team.players[3].photo, undefined)
})

test('tática e foto inválidas são recusadas', () => {
  const s = fresh()
  for (const bad of [{ risk: 2, width: 0, press: 0 }, { risk: 0 }, 'x', { risk: '1', width: 0, press: 0 }])
    refused(() => edit(s, president, (t) => (t.strategy = bad)), 400)
  for (const bad of [{ KMK: { risk: 0, width: 0, press: 0 } }, { ZZZ: { risk: 0, width: 0, press: 0 } }, { MBJ: { risk: 9 } }])
    refused(() => edit(s, president, (t) => (t.gamePlans = bad)), 400)
  for (const bad of ['https://x.com/a.png', '../a', 'A'.repeat(32)])
    refused(() => edit(s, president, (t) => (t.players[2].photo = bad)), 400)
})

test('atributos e porte físico só mudam pelo admin, mesmo com cadastro liberado', () => {
  const s = fresh()
  const open = change(s, { action: 'policy', full: true, version: s.version }, admin).state
  for (const state of [s, open]) {
    refused(() => edit(state, president, (t) => (t.players[4].detail[0] = 99)))
    refused(() => edit(state, president, (t) => (t.players[4].heightCm = 210)))
    const saved = edit(state, admin, (t) => (t.players[4].detail[0] = 99))
    assert.equal(saved.team.players[4].detail[0], 99)
  }
  // Mandar só o OVR não muda a nota: ela é sempre recalculada.
  assert.equal(edit(open, president, (t) => (t.players[4].ovr = 99)).team.players[4].ovr, 60)
  assert.equal(edit(open, president, (t) => (t.players[4].name = 'Fulano Novo')).team.players[4].name, 'Fulano Novo')
  refused(() => edit(s, president, (t) => (t.players[4].name = 'Fulano Novo')))
})

test('a foto acompanha o atleta na troca', () => {
  let { state } = edit(fresh(), president, (t) => (t.players[5].photo = photo))
  const a = state.clubs.find((c) => c.id === 'KMK'),
    b = state.clubs.find((c) => c.id === 'MBJ')
  state = change(state, { action: 'offer', from: 'KMK', to: 'MBJ', a: a.version, b: b.version, out: a.players[5].id, want: b.players[5].id }, president).state
  state = change(state, { action: 'accept', id: state.offers[0].id }, { role: 'president', club: 'MBJ' }).state
  assert.equal(state.clubs.find((c) => c.id === 'MBJ').players.find((p) => p.id === a.players[5].id).photo, photo)
})

test('foto enviada precisa ser WebP pequeno', () => {
  const webp = (extra = 0) => 'data:image/webp;base64,' + Buffer.concat([Buffer.from('RIFF\x24\0\0\0WEBPVP8 '), Buffer.alloc(21 + extra)]).toString('base64')
  assert.match(decodePhoto(webp()).id, /^[a-f0-9]{32}$/)
  for (const bad of [undefined, 'data:image/png;base64,iVBORw0KGgo=', webp(60000), webp().replace('webp', 'svg+xml')])
    refused(() => decodePhoto(bad), 400)
})

test('a importação troca nomes lidos no print, sem liberar o resto', () => {
  const s = fresh(),
    read = ['SON GOKU', 'Vegeta']
  const one = edit(s, president, (t) => (t.players[9].name = 'Son Goku'), read)
  assert.equal(one.team.players[9].name, 'Son Goku')
  assert.equal(edit(s, president, (t) => (t.players[9].name = 'Vegetta'), read).team.players[9].name, 'Vegetta')
  refused(() => edit(s, president, (t) => (t.players[9].name = 'Naruto'), read))
  refused(() => edit(s, president, (t) => (t.players[9].name = 'Son Goku')))
  refused(() => edit(s, president, (t) => {
    t.players[9].name = 'Son Goku'
    t.players[9].detail[0] = 99
  }, read))
  // Depois de salvo, mudar para outro nome volta a exigir leitura ou liberação.
  refused(() => edit(one.state, president, (t) => (t.players[9].name = 'Picolo')))
})

test('nome fora de campo pode voltar e nome de outro clube não', () => {
  const s = fresh(),
    gone = portraitNames.KMK[9]
  const one = edit(s, president, (t) => (t.players[9].name = 'Son Goku'), ['Son Goku'])
  assert.equal(edit(one.state, president, (t) => (t.players[8].name = gone), [gone]).team.players[8].name, gone)
  refused(() => edit(s, president, (t) => (t.players[9].name = portraitNames.MBJ[9]), [portraitNames.MBJ[9]]), 400)
})

test('a importação substitui quem chegou por troca, a edição manual não', () => {
  let s = fresh()
  const a = s.clubs.find((c) => c.id === 'KMK'),
    b = s.clubs.find((c) => c.id === 'MBJ')
  b.players[5].detail = b.players[5].detail.map(() => 77)
  s = change(s, { action: 'offer', from: 'KMK', to: 'MBJ', a: 1, b: 1, out: a.players[5].id, want: b.players[5].id }, president).state
  s = change(s, { action: 'accept', id: s.offers[0].id }, { role: 'president', club: 'MBJ' }).state
  const mine = s.clubs.find((c) => c.id === 'KMK').players[5]
  assert.deepEqual([mine.id, mine.name, mine.detail], [b.players[5].id, b.players[5].name, b.players[5].detail])
  refused(() => edit(s, president, (t) => (t.players[5].name = 'Outro')))
  refused(() => edit(s, president, (t) => (t.players[5].photo = photo)))
  const { team } = edit(s, president, (t) => Object.assign(t.players[5], { name: 'Son Goku', photo }), ['Son Goku'])
  assert.equal(team.players[5].name, 'Son Goku')
  assert.equal(team.players[5].photo, photo)
  assert.equal(team.players[5].detail[0], 77)
  assert.deepEqual(team.traded, [])
})

import { changePosition } from './position.js'
import { repair, restoreTTS } from './restore-tts.js'

test('conversão de posição mantém OVR sem aceitar atributos do cliente', () => {
  const s = edit(fresh(),admin,t=>{t.players[2].detail=DETAIL_KEYS.map((_,i)=>30+i*2)}).state
  const prior=s.clubs[0].players[2]
  const next=edit(s,president,t=>{t.players[2]=changePosition(t.players[2],'CA')})
  const p=next.team.players[2]
  assert.equal(prior.ovr,p.ovr)
  assert.notDeepEqual(prior.detail,p.detail)
  assert.deepEqual(changePosition(changePosition(p,'ME'),prior.pos).detail,prior.detail)
  refused(()=>edit(s,president,t=>{
    t.players[2]=changePosition(t.players[2],'CA')
    t.players[2].detail[3]++
  }))
})

function fixture12(){
  const state=fresh()
  state.nextEdition=13
  const t=state.clubs.find(c=>c.id==='TTS')
  for(const [i,name,pos,ovr] of [[2,'Cachorro Caputtino','CA',52],[10,'Tralalero Tralala','MD',64],[8,'Elgato Sahur','ME',64],[6,'Pantera Cor-de-Rosa','VOL',55],[7,'Spike Spiegel','ZAG',61]])
    Object.assign(t.players[i],{name,pos,ovr,detail:DETAIL_KEYS.map(()=>ovr)})
  return state
}
test('restauração TTS exige correspondência completa e preserva os demais jogadores',()=>{
  const state=fixture12(),t=state.clubs.find(c=>c.id==='TTS')
  const old=structuredClone(t)
  t.players[7].ovr++
  const mismatch=structuredClone(state)
  assert.equal(repair(state).status,'mismatch')
  assert.deepEqual(state,mismatch)
  t.players[7].ovr--
  assert.deepEqual(repair(state).after,[67,67,67,64,66])
  for(const i of [0,1,3,4,5,9])assert.deepEqual(t.players[i],old.players[i])
  assert.deepEqual(t.manualXI,old.manualXI)
  assert.equal(repair(state).status,'mismatch')
})
test('backup, verificação e execução única',async()=>{
  const data=JSON.stringify(fixture12())
  const docs=new Map([['teraClub/current',{data}]])
  const db={doc:path=>({path,get:async()=>({data:()=>docs.get(path)})}),runTransaction:fn=>fn({
    get:async ref=>({exists:docs.has(ref.path),data:()=>docs.get(ref.path)}),
    create:(ref,value)=>docs.set(ref.path,value),update:(ref,value)=>docs.set(ref.path,value)
  })}
  assert.equal((await restoreTTS(db)).verified,true)
  assert.equal(docs.get('teraAudit/restore-tts-copa12-v1').data,data)
  assert.equal((await restoreTTS(db)).status,'already applied')
})

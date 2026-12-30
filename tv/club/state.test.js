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

import { squadNo, originalShirt } from './model.js'
import { assignShirt } from './shirts.js'

test('numeração individual, troca sem duplicar e compatibilidade com edições antigas',()=>{
  const state=fresh()
  for(const team of state.clubs)
    assert.equal(new Set(team.players.map((p,i)=>squadNo(team,p,i))).size,11)
  const before=state.clubs[0], [a,b]=before.players
  const first=edit(state,president,t=>{t.shirtNumbers=assignShirt(t,a.id,99)})
  const second=edit(first.state,president,t=>{t.shirtNumbers=assignShirt(t,b.id,99)})
  assert.equal(squadNo(second.team,b),99)
  assert.equal(squadNo(second.team,a),squadNo(before,b))
  assert.equal(originalShirt(before,b),originalShirt(second.team,b))
  assert.deepEqual(second.team.players,before.players)
  assert.deepEqual(second.team.manualXI,before.manualXI)
  const legacy=edit(second.state,president,t=>{delete t.shirtNumbers})
  assert.deepEqual(legacy.team.shirtNumbers,second.team.shirtNumbers)
  refused(()=>edit(state,{role:'president',club:'TTS'},t=>{t.shirtNumbers=assignShirt(t,a.id,90)}))
})

test('rejeita duplicatas, camisas fora da faixa, IDs desconhecidos e listas parciais',()=>{
  const s=fresh()
  for(const n of [0,-1,100,1.5,'7',null,99,undefined])refused(()=>edit(s,president,t=>{
    const [a,b]=t.players
    t.shirtNumbers=assignShirt(t,a.id,99)
    t.shirtNumbers[b.id]=n
  }),400)
  refused(()=>edit(s,president,t=>{t.shirtNumbers={outro:12}}),400)
})

test('na troca entre clubes cada atleta assume a camisa liberada no destino',()=>{
  let state=fresh()
  for(const t of state.clubs.slice(0,2)){
    const team={...t,shirtNumbers:assignShirt(t,t.players[4].id,t.id==='KMK'?74:76)}
    state=change(state,{action:'edit',team},admin).state
  }
  const [a,b]=state.clubs, out=a.players[4], want=b.players[4]
  state=change(state,{action:'offer',from:a.id,to:b.id,a:a.version,b:b.version,out:out.id,want:want.id},president).state
  state=change(state,{action:'accept',id:state.offers[0].id},admin).state
  assert.equal(squadNo(state.clubs[0],want),74)
  assert.equal(squadNo(state.clubs[1],out),76)
  assert.equal(state.clubs[0].shirtNumbers[out.id],undefined)
  const edited=edit(state,president,t=>{t.shirtNumbers=assignShirt(t,want.id,90)})
  assert.equal(squadNo(edited.team,want),90)
  assert.deepEqual(edited.team.players[4],want)
})

function openCup(format='Mata-mata') {
  const s = fresh()
  const names = s.clubs.slice(0,2).map(c => c.name)
  const report = { edition:99, format, ranking:[], table:[], games:[{matchId:'F', names}] }
  return change(s,{action:'start',version:s.version,report},admin).state
}
const sendCup = (s,action,fields={},actor=admin) =>
  change(s,{action,version:s.version,run:s.run,...fields},actor)

test('edição interrompida só arquiva o que já foi publicado, sem título',()=>{
  const s = openCup()
  refused(()=>sendCup(s,'finish',{report:s.report}),400)
  refused(()=>sendCup(s,'abandon',{},president))
  refused(()=>sendCup(s,'abandon',{evolution:[]}),400)
  const {state,archive} = sendCup(s,'abandon')
  assert.equal(state.phase,'closed')
  assert.deepEqual(state.titles,s.titles)
  assert.equal(archive.report.abandoned,true)
  assert.equal(archive.report.champion,null)
})
test('final valida placar, identidade, pênaltis, campeão e repetição',()=>{
  const s = openCup(), report = structuredClone(s.report)
  const [a,b] = s.clubs
  const game = report.games[0]
  for(const score of [[-1,0],[1.2,0],[1],['2',0],[1,1]]) {
    game.score = score
    refused(()=>sendCup(s,'report',{report}),400)
  }
  game.score=[1,1]
  game.pen=[4,5]
  game.matchId='B'
  refused(()=>sendCup(s,'report',{report}),409)
  game.matchId='F'
  report.championId=a.id
  report.champion=a.name
  refused(()=>sendCup(s,'finish',{report}),400)
  report.championId=b.id
  report.champion=b.name
  const {state} = sendCup(s,'finish',{report})
  assert.equal(state.titles.at(-1).championId,b.id)
  refused(()=>sendCup(state,'finish',{report}),409)
})
test('pontos corridos confere a classificação e aceita empate',()=>{
  const s=openCup('Pontos Corridos'), report=structuredClone(s.report)
  report.games[0].score=[0,0]
  const pair=s.clubs.slice(0,2).sort((a,b)=>a.id.localeCompare(b.id))
  report.championId=pair[0].id
  report.champion=pair[0].name
  refused(()=>sendCup(s,'finish',{report}),400)
  report.table=pair.map(c=>[c.name,1,1,0,1,0,0,c.id])
  assert.equal(sendCup(s,'finish',{report}).state.phase,'closed')
})

test('W.O. não pode alterar uma vantagem de três ou mais, nem premiar o infrator',()=>{
  const s=openCup(), report=structuredClone(s.report)
  const [a,b]=s.clubs
  const game=report.games[0]
  game.forfeit={playedScore:[1,5],minute:77,team:a.id}
  game.score=[0,3]
  refused(()=>sendCup(s,'report',{report}),400)
  game.score=[1,5]
  report.championId=b.id
  report.champion=b.name
  const {archive}=sendCup(s,'finish',{report})
  assert.deepEqual(archive.report.games[0].forfeit,game.forfeit)
  game.forfeit.team=b.id
  refused(()=>sendCup(s,'report',{report}),400)
})

test('descarta apenas sorteio vazio e mantém a mesma edição',async()=>{
  const {reopenDraw}=await import('./restart-draw.js')
  const s=openCup()
  const next=reopenDraw(s,99)
  assert.equal(next.phase,'preparation')
  assert.equal(next.nextEdition,99)
  assert.equal(next.report,null)
  assert.deepEqual(next.clubs,s.clubs)
  assert.deepEqual(next.archives,s.archives)
  assert.deepEqual(next.titles,s.titles)
  assert.notEqual(sendCup(next,'start',{report:s.report}).state.run,s.run)
  assert.equal(reopenDraw(s,14),null)
  assert.equal(reopenDraw({...s,halftime:{}},99),null)
  assert.equal(reopenDraw({...s,channel:'live'},99),null)
  assert.equal(reopenDraw(next,99),null)
  s.report.games[0].score=[0,0]
  assert.equal(reopenDraw(s,99),null)
})

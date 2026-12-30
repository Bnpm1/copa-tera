import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {fixture} from './fixtures.mjs'
import {fixtureOptions} from '../src/engine-random.js'
import {breakAfter} from '../src/extra-time.js'

test('Copa e Liga usam a V3 com relógio, súmula e replay por lance',async t=>{
 const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},plugins:[{
  name:'official-test',
  transform(code,id){
   if(id.endsWith('/src/api-base.js'))return 'export const apiBase=""'
   if(id.endsWith('/src/App.jsx'))return code+'\nexport {cupShirts,rememberField,studioReport,sampleRadar,compactResult,recordFriendly}'
  }
 }]})
 t.after(()=>server.close())
 const app=await server.ssrLoadModule('/src/App.jsx')
 const {teams}=fixture(0)
 const original=structuredClone(teams)
 await t.test('Foto oficial acompanha o ID sem alterar o elenco congelado',()=>{
  const frozen={id:'MLB',players:[{id:'a',name:'Luka Podríc',ovr:70},{id:'b',name:'Outro'}]}
  const source={id:'MLB',players:[{id:'b',name:'Outro'},{id:'a',name:'Luka Podric',ovr:99,photo:'a'.repeat(32)}]}
  const [updated]=app.cupShirts([frozen],[source])
  assert.deepEqual(updated.players[0],{...frozen.players[0],photo:'a'.repeat(32)})
  assert.equal(frozen.players[0].photo,undefined)
  assert.equal(app.cupShirts([updated],[source])[0],updated)
  source.players[1].name='Novo atleta'
  assert.equal(app.cupShirts([frozen],[source])[0],frozen)
 })
 const tactical=app.liveWindow(...teams,{...fixtureOptions({draw:true}),seed:'plan',interactiveHalf:true})
 let firstEnd=45
 for(let minute=1;minute<=firstEnd;minute++){
  const chunk=tactical()
  firstEnd=chunk.result.firstEnd
  assert.equal(chunk.halftime,minute===firstEnd)
  assert.equal(chunk.result.events.at(-1).endSecond,minute*60)
 }
 const changed=tactical(false,{A:{formation:'3-5-2',strategy:{risk:.6,press:.4,width:0}}})
 assert.equal(changed.result.events.at(-1).formations[0],'3-5-2')
 assert.equal(changed.result.events.at(-1).minute,firstEnd+1)
 assert.deepEqual(teams,original)
 for(const mode of ['cup','league']){
  await t.test('Amistoso preserva os elencos e as competições em '+mode,()=>{
   const data={teams,league:{clubs:structuredClone(teams),fixtures:{}},tournament:{games:[]},friendlyDraft:'draft',friendlies:[]}
   const before=structuredClone(data)
   const result=app.planLiveMatch(...teams,{...fixtureOptions({id:'amistoso',draw:true}),seed:'friendly'}).result
   const saved=app.recordFriendly(data,{result,mode})
   assert.deepEqual(data,before)
   assert.equal(saved.teams,data.teams)
   assert.equal(saved.league,data.league)
   assert.equal(saved.tournament,data.tournament)
   assert.equal(saved.friendlies[0].mode,mode)
   assert.deepEqual(saved.friendlies[0].score,result.score)
   assert.notEqual(saved.friendlyDraft,data.friendlyDraft)
  })
 }
 await t.test('Replay distingue o autor do gol contra e seu próprio goleiro',()=>{
  const [home,away]=fixture(1229).teams
  const {result,timeline}=app.planLiveMatch(home,away,{...fixtureOptions({draw:true}),seed:'copa-compare-v3-45'})
  app.rememberField({result,timeline,home,away})
  const e=app.compactResult(result).events.find(x=>x.ownGoal)
  assert.ok(e?.ownGoal)
  const clip=result.clips[e.clipKey]
  assert.equal(result.stats[clip.player].id,e.ownGoal)
  assert.equal(result.stats[clip.keeper].team,result.stats[clip.player].team)
 })
 const found=new Set()
 for(let i=0;i<50;i++){
  const opts={...fixtureOptions({id:'copa',draw:false,extraTime:true}),seed:'official-'+i}
  const league=app.simulateLeague(...teams,opts)
  assert.equal(league.engineVersion,'tera-v3')
  if(i>1&&!league.pen)continue
  const advance=app.liveWindow(...teams,{...opts,interactiveHalf:true})
  const half=advance(true)
  assert.equal(half.halftime,true)
  assert.equal(half.result.events.at(-1).endSecond,half.result.firstEnd*60)
  assert.throws(()=>advance(false),/intervalo/)
  const rest=advance(true,{})
  assert.ok(rest.complete)
  const r=rest.result,timeline=half.timeline.concat(rest.timeline)
  assert.deepEqual(r.score,league.score)
  assert.deepEqual(r.pen,league.pen)
  assert.deepEqual(app.compactResult(r).events,league.events)
  assert.equal(timeline.length,4*r.events.length+3*r.penalties.length)
  assert.equal(r.events.filter(breakAfter).length,r.extraTimePlayed?3:1)
  const motion=timeline.slice(0,4*r.events.length).reduce((sum,f)=>sum+f.displayMs,0)
  assert.ok(Math.abs(motion-r.end*2000)<.001)
  assert.equal(r.events.filter(e=>e.type==='aura').length,r.stats.reduce((sum,p)=>sum+p.aura,0))
  let seconds=0
  for(const e of r.events){
   assert.equal(e.startSecond,seconds)
   assert.ok(e.endSecond>=seconds)
   seconds=e.endSecond
   if(e.type==='save')found.add('save')
  }
  assert.equal(seconds,r.end*60)
  assert.deepEqual(r.score,teams.map(t=>r.stats.filter(p=>p.team===t.id).reduce((n,p)=>n+p.g,0)+r.events.filter(e=>e.ownGoal&&r.teams[e.side]===t.id).length))
  for(const f of timeline){
   const pose=app.sampleRadar(f,f.duration/2)
   assert.ok(Number.isFinite(pose.ball.x+pose.ball.y))
  }
  app.rememberField({result:r,timeline,home:teams[0],away:teams[1]})
  const report=app.studioReport(r,'copa',teams)
  assert.equal(Object.keys(r.clips).length,r.events.filter(e=>e.clipKey).length)
  for(const [,type,,,key] of report.marks)if(['goal','save','post'].includes(type))assert.ok(report.clips[key])
  if(r.pen){found.add('pen');assert.equal(r.end-r.added,120)}
  if(i>=1&&found.size===2)break
 }
 assert.equal(found.size,2)
})

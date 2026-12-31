import test from 'node:test'
import assert from 'node:assert/strict'
import {arrangeWall,closingPlan,setPiece,profile} from './choices.mjs'
import {fixture} from './fixtures.mjs'
import {v2Window} from '../src/v2-match.js'
import {periodClock} from './referee.mjs'
import {play,carryLane} from './continuous.mjs'

test('Batedor, plano e barreira são automáticos dos dois lados',()=>{
 for(const goal of [0,105]){
  const spot={x:goal?85:20,y:31}
  const side=Array.from({length:11},(_,i)=>({height:170+i,load:0,s:{curve:50+i,longShot:60,finish:65}}))
  const wall=arrangeWall(side,spot,goal)
  assert.equal(wall.length,4)
  assert.ok(wall.every(p=>Math.hypot(p.x-spot.x,p.y-spot.y)>=9.149))
  assert.ok(Math.abs(side[0].x-goal)<2)
  for(const [v,style] of [[.05,'ensaiada'],[.2,'rasteira'],[.5,'curva'],[.95,'colocada']]){
   const kick=setPiece(side,spot,20,()=>v)
   assert.equal(kick.taker,side[10])
   assert.equal(kick.style,style)
  }
 }
})
test('Só sobe perdendo por um e protege a vantagem mínima no fim',()=>{
 assert.ok(closingPlan(2,80,-1).keeper)
 assert.ok(closingPlan(4,-30,1).hold)
 assert.ok(!closingPlan(1,60,-1).keeper)
 assert.ok(!closingPlan(2,500,-1).keeper)
 assert.ok(!closingPlan(2,60,0).hold)
 const added=closing=>{
  const c=periodClock(0,45,closing)
  for(let t=1;t<=2700;t++)c.count(t,t<=85?'Falta':null,false)
  assert.equal(c.lost,85)
  return c.end-2700
 }
 assert.equal(added(false),60)
 assert.equal(added(true),120)
})
test('Perfis respondem aos fundamentos e à altura',()=>{
 const base={height:170,s:{physical:65,jump:65,pass:65,vision:65,dribble:65,pace:65,anticipation:65,finish:65,cross:65}}
 const better=profile({height:190,s:{...base.s,vision:90,pace:90,cross:90,finish:90,dribble:90}})
 for(const key in better)assert.ok(better[key]>profile(base)[key])
})
test('Gol contra conta no placar sem assistência nem artilheiro',()=>{
 const {teams}=fixture(1018)
 const r=v2Window(...teams,{draw:true,seed:'copa-compare-v3-2'},null,false)(true).result
 const own=r.events.filter(e=>e.ownGoal)
 assert.ok(own.length)
 for(const e of own){
  assert.equal(e.player,null)
  assert.ok(!e.assist)
  assert.ok(r.stats.find(p=>p.id===e.ownGoal&&p.team===r.teams[1-e.side]).ownGoals)
 }
 assert.equal(r.stats.reduce((n,p)=>n+p.g,0)+own.length,r.score[0]+r.score[1])
})
test('Lances V3 em partidas completas e expulsões sem retorno',()=>{
 const kinds=new Set()
 for(const i of [0,1,2,5,8,9,19,22]){
  const {teams}=fixture(1008+Math.floor(i/2)*10+i%2)
  const {events}=play(...teams,'copa-compare-v3-'+i)
  const gone=new Set()
  for(const e of events){
   assert.ok(!gone.has(e.player))
   if(e.type==='red')gone.add(e.player)
   if(e.secondYellow)kinds.add('segundo')
   kinds.add(e.type);kinds.add(e.style)
  }
 }
 for(const k of ['segundo','em movimento','advantage','keeperUp','hold','ensaiada','bicicleta','voleio','cobertura','review','decision'])assert.ok(kinds.has(k),k)
})

test('O campo preserva os efeitos de chute, goleiro, cruzamento e aura na V3',()=>{
 const {teams}=fixture(1788)
 const {timeline}=v2Window(...teams,{draw:true,seed:'copa-compare-v3-26'})(true)
 const cues=new Set()
 for(const {segments:[seg]} of timeline){
  if(seg.auras.some(Boolean))cues.add('aura')
  for(const f of seg.flights){
   if(f?.kicker)cues.add(f.kind)
   if(f?.keeper)cues.add('keeper')
  }
 }
 for(const kind of ['aura','keeper','shot','pass','cross'])assert.ok(cues.has(kind),kind)
})

test('Recuo aos 75 minutos somente com vantagem',()=>{
 assert.equal(closingPlan(1,20,1).push,0)
 assert.equal(closingPlan(2,901,1).push,0)
 assert.equal(closingPlan(2,900,1).push,-.32)
 assert.equal(closingPlan(2,899,-1).push,.32)
 assert.equal(closingPlan(2,500,0).push,0)
 assert.equal(closingPlan(4,900,2).push,-.32)
 assert.ok(closingPlan(2,90,1).push<0)
})

test('Domínio próximo em cruzamentos',()=>{
 let drops=0,rebounds=0
 for(let i=0;i<4;i++){
  const {teams}=fixture(1008+i)
  let previous
  play(...teams,'cross-audit-'+i,{onFrame:({ball,flight,owner,tick,periodStart})=>{
   if(tick!==periodStart&&previous?.drop){
    const jump=Math.hypot(ball.x-previous.x,ball.y-previous.y)
    if(owner){
     assert.ok(jump<4,'Domínio distante após cruzamento')
     rebounds++
    }else if(flight?.drop)assert.ok(jump<2)
   }
   if(flight?.drop&&flight.start===tick){
    assert.equal(ball.z,2)
    drops++
   }
   previous={drop:flight?.drop,x:ball.x,y:ball.y}
  }})
 }
 assert.ok(drops>0&&rebounds>0)
})

test('Saída, cobertura e corte para dentro acontecem sem alterar o resultado ao observar',()=>{
 const seen=new Set()
 for(let i=0;i<6;i++){
  const {teams}=fixture(1008+i)
  const seed='fase12-'+i
  const match=play(...teams,seed,{onFrame:({players})=>{
   for(const p of players)seen.add(p.action)
  }})
  assert.deepEqual(match.score,play(...teams,seed).score)
 }
 for(const action of ['apoia saída','abre saída','fecha passe','corta para dentro'])assert.ok(seen.has(action),action)
})

test('A transmissão distingue cinco defesas e seleciona só uma defesaça para replay automático',()=>{
 const {teams}=fixture(1008)
 const {result,timeline}=v2Window(...teams,{draw:true,seed:'recuo-0'})(true)
 const cues=timeline.flatMap(frame=>frame.segments[0].flights).filter(Boolean)
 assert.deepEqual(new Set(cues.filter(f=>f.save).map(f=>f.save.part)),new Set(['pés','alta','mergulho','corpo','ponta dos dedos']))
 assert.ok(cues.some(f=>f.contact&&f.contact.opponent!==f.contact.victim))
 assert.equal(result.events.filter(e=>e.saveReplay).length,1)
 for(const [i,e] of result.events.entries()){
  if(!e.spectacular)continue
  assert.equal(e.type,'save')
  assert.ok(timeline.slice(i*4,i*4+3).some(frame=>frame.segments[0].flights.some(f=>f?.save?.spectacular&&f.keeper===e.other)))
 }
})

test('Finalizações colocadas e acrobáticas chegam ao campo com a técnica original',()=>{
 for(const [i,technique] of [[1,'bicicleta'],[5,'colocada']]){
  const {teams}=fixture(1008+Math.floor(i/2)*10+i%2)
  const {timeline}=v2Window(...teams,{draw:true,seed:'recuo-'+i})(true)
  assert.ok(timeline.some(frame=>frame.segments[0].flights.some(f=>f?.technique===technique&&f.kicker)))
 }
})

test('Condução escolhe corredor livre nos dois sentidos e respeita o bloqueio',()=>{
 for(const side of [0,1]){
  const p={x:52,y:34,side},d=side?-1:1
  const marker=(x,y)=>({x:p.x+d*x,y,vx:0,vy:0})
  assert.deepEqual(carryLane(p,[marker(-1,34)]),{x:52+d*10,y:34})
  assert.equal(carryLane(p,[marker(3,34)]),null)
  assert.equal(carryLane(p,[marker(10,36)]).y,30)
  assert.equal(carryLane({...p,gk:true},[]),null)
 }
})

test('A bola sai além da rede no mapa e o relógio inclui as pausas',()=>{
 const kinds=new Set()
 for(let i=0;i<5;i++){
  const {teams}=fixture(1008+i)
  const {result,timeline}=v2Window(...teams,{draw:true,seed:'map-'+i})(true)
  let duration=0
  for(const [j,e] of result.events.entries()){
   const frames=timeline.slice(j*4,j*4+4)
   duration+=frames.reduce((n,f)=>n+f.motionMs,0)+Object.values(e.liveTiming).reduce((a,b)=>a+b,0)
   if(!e.exit)continue
   const [x,y,z]=frames[2].segments[0].xyz.slice(-3)
   assert.ok(x<25||x>975)
   assert.ok(e.exit.kind==='over'?y<200:y<210||y>340)
   assert.equal(z,0)
   kinds.add(e.exit.kind)
  }
  assert.ok(Math.abs(duration-2000*result.end)<.001)
 }
 assert.deepEqual(kinds,new Set(['wide','over']))
})

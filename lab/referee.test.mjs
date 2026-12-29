import test from 'node:test'
import assert from 'node:assert/strict'
import {challenge,periodClock} from './referee.mjs'
import {periodOf,minuteLabel,breakAfter} from '../src/extra-time.js'
import {v2Window} from '../src/v2-match.js'
import {fixture} from './fixtures.mjs'

test('Segundos são somados antes do arredondamento e não passam de um tempo ao outro',()=>{
 const first=periodClock(0,45)
 for(let i=1;i<=2700;i++)first.count(i,i<=21?'VAR':i<=62?'Falta':null)
 assert.equal(first.end,2760)
 assert.equal(first.lost,62)
 assert.equal(first.losses.VAR,21)
 for(let i=2701;i<=2760;i++)first.count(i,i<=2730?'Pênalti':null)
 assert.equal(first.end,2820)
 const next=periodClock(first.end,45)
 assert.equal(next.lost,0)
 assert.ok(next.count(5520,null,false))
})
test('Não encerra com pênalti ou chute em andamento',()=>{
 const extra=periodClock(5700,15)
 assert.equal(extra.count(6600,'Pênalti',true),false)
 assert.equal(extra.end,6660)
 assert.equal(extra.count(6660,null,true),false)
 assert.ok(extra.count(6720,null,false))
})
test('Cobre as duas direções, a linha da área e o defensor de cobertura',()=>{
 for(const side of [0,1]){
  const d=side?-1:1
  const p={x:side?19:86,y:34,side,vx:4*d,vy:0}
  const q={x:p.x-d,y:34,vx:3*d,vy:0,load:0,s:{defend:70}}
  assert.ok(challenge(p,q,[q]).red)
  assert.ok(!challenge(p,q,[q,{x:p.x+d*3,y:35}]).red)
  p.x=side?16.5:88.5
  const c=challenge(p,q,[q])
  assert.ok(c.box&&c.yellow&&!c.red)
 }
})
test('Relógio e súmula mantêm os períodos com os descontos reais',()=>{
 const {teams}=fixture(0)
 const {result:r}=v2Window(...teams,{seed:'tempo',draw:true},null,false)(true)
 assert.equal(r.firstEnd,45+r.stoppages[0].minutes)
 assert.equal(r.end,r.firstEnd+45+r.stoppages[1].minutes)
 assert.ok(r.added>0)
 assert.equal(r.events.filter(breakAfter).length,1)
 assert.equal(minuteLabel(r.events.find(e=>periodOf(e)===2)),"46'")
 for(const s of r.stoppages){
  assert.equal(Object.values(s.byReason).reduce((n,x)=>n+x,0),s.lost)
  assert.ok(s.minutes>=Math.round(s.lost/60))
 }
})

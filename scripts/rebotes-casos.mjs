import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const take=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+1))
const {readRebound,penaltyFlight,pressingCount,recoveryWinner,aggregate}=Function(
 source.split('\n').find(s=>s.startsWith('const clamp='))+'\n'+
 take('function readRebound(','function simulate(')+take('function penaltyFlight(','\n}')+'}\n'+
 take('function recoveryWinner(','function chanceValue(')+take('function aggregate(','// End-of-competition')+
 'return {readRebound,penaltyFlight,pressingCount,recoveryWinner,aggregate}')()
const decisions=[]
for(const angle of [0,.8,1])for(const room of [4,25,68]){
 const action=readRebound(170,170*Math.sin(angle),room,66,.1,.4,'CA')
 decisions.push({angle,room,action})
}
assert.equal(new Set(decisions.map(d=>d.action)).size,3)
const outcomes={}
for(const chance of [.52,.76,.91]){
 let goals=0
 for(const side of [.25,.75])for(const dive of [.25,.75])for(let j=0;j<10000;j++){
  const values=[side,dive,(j+.5)/10000,.5]
  const p=penaltyFlight(chance,()=>values.shift())
  assert.equal(p.matched,side===dive)
  if(p.outcome==='save')assert.equal(p.diveY,p.aimY)
  goals+=Number(p.success)
 }
 outcomes[chance]=goals/40000
 assert.ok(Math.abs(goals/40000-chance)<.0001)
}
for(const margin of [-2,0,2])for(const side of [0,1])for(let j=0;j<90;j++){
 const count=pressingCount(9,11,j/90,margin<0,Math.sign(margin))
 assert.equal(count,j<72?1:2)
}
const ties=[0,0]
for(let j=0;j<6;j++){
 const race=[0,1,2].map(i=>({id:i,side:(j+i)%2,time:.25}))
 ties[recoveryWinner(race,()=>0,()=>j%2?.75:.25).side]++
}
assert.deepEqual(ties,[3,3])
const games=[0,1].map(i=>({result:{stats:[{id:'zero',minutes:0},{id:'partial',minutes:i?undefined:45},{id:'missing'},{id:'ok',minutes:90}]}}))
const pool=aggregate({games})
const predicate=source.match(/\(!minutes\|\|!p.unknownMinutes&&p.minutes>=minutes\)/)[0]
const allowed=Function('p','minutes','return '+predicate)
assert.equal(pool.filter(p=>allowed(p,0)).length,4)
assert.deepEqual(pool.filter(p=>allowed(p,1)).map(p=>p.id),['ok'])
assert.equal(pool[0].unknownMinutes,undefined)
console.log({decisions,outcomes,ties})

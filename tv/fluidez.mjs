// Exercise the real viewer interpolation with a controlled requestAnimationFrame clock.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync(new URL('public/viewer.js',import.meta.url),'utf8')
const cut=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)))
const view=cut('function frame(d,fast=false)','function updateClock(now)')+cut('function tick(now){','\nrequestAnimationFrame(tick)\n')
for(const speed of [.5,1,2,4]){
 const output=[]
 const api=Function('drawRadar',`
 let now=0,sequence=0,received=0,delay=9,current,previous,view='live',pendingPaint=false,
  frames=0,missing=0,playhead=0,cadence=17,jitter=0,lastDirect=-Infinity,texture
 const specs=[{id:1},{id:2}],poses=[],info={match:'M',teams:[{},{}]},kits=[],performance={now:()=>now}
 const $=()=>({classList:{contains:()=>false,toggle(){}}}),document={hidden:false,body:$()},trackPlayer={value:0},pipVideo={},aura=null,watchAttack=()=>{},put=()=>{},sampleHeat=()=>{},updateClock=()=>{},cue=()=>{},requestAnimationFrame=()=>{}
 `+view+`
 return {receive(d,t){now=t;frame(d)},tick,info}
 `)((_,m)=>output.push(m))
 const packet=i=>({seq:i,step:0,match:'M',half:1,xy:[i*speed,24,5,6],ball:[i*speed,32],owner:-1,
   flight:[0,0,2*i,-1,0,0,i,-1,-1,'cross'],jump:{ids:[1,2],lift:i/10}})
 for(let i=1;i<=6;i++){
  const t=i*17
  api.receive(packet(i),t)
  api.receive(packet(i),t)
  assert.equal(output.length,i-1)
  api.tick(t)
  const m=output.at(-1)
  assert.equal(m.players[1].x,m.ball.x)
  assert.ok(Math.abs(m.flight.height-2*m.ball.x/speed)<.001)
  assert.ok(Math.abs(m.flight.jump.lift-m.ball.x/speed/10)<.001)
 }
 api.receive(packet(7),121);api.receive(packet(8),122);api.receive(packet(9),123)
 api.tick(125);assert.equal(output.length,7)
 api.tick(162);assert.equal(output.at(-1).ball.x,9*speed)
 api.info.paused=true
 api.receive({...packet(10),half:2,flight:null,jump:null},181);api.tick(182)
 assert.equal(output.at(-1).ball.x,10*speed)
 assert.equal(output.at(-1).flight,null)
 // Establish 20 Hz, drop one packet and inject a delayed duplicate.
 api.info.paused=false
 let lastX,lastChange=0,longest=0
 for(let j=0;j<=180;j++){
  const t=300+j*1000/60
  if(j%3===0&&j!==123)api.receive(packet(11+j/3),t)
  if(j===124)api.receive(packet(51),t)
  api.tick(t)
  const x=output.at(-1).ball.x
  if(j>90)assert.ok(x>=lastX,'Playback moved backwards')
  if(x!==lastX){
   if(j>90)longest=Math.max(longest,t-lastChange)
   lastChange=t
   lastX=x
  }
 }
 assert.ok(longest<25,'Single missed frame caused a stall')
 console.log(speed,'OK',longest.toFixed(1),'ms')
}

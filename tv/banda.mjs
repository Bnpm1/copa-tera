import {decoder,axes} from './public/wire.js'
import {createServer} from 'vite'
import {execFileSync} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import WebSocket from 'ws'
import {setTimeout as wait} from 'node:timers/promises'
globalThis.location=new URL('http://localhost/')
const old=execFileSync('git',['show','b04d9cb:src/App.jsx'],{maxBuffer:20000000}).toString()
const prior=old.slice(old.indexOf('function studioFrame('),old.indexOf('// The blurred sticky')).replace('function studioFrame','export function oldFrame')
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false},plugins:[{name:'bench',enforce:'pre',transform(src,id){
 if(id.endsWith('/src/App.jsx'))return src+'\n'+prior+'\nexport {EMPTY,matchStepBudget,extraBroadcast,broadcastRate,sampleRadarPlayback,studioFrame,studioInfo,studioCup,studioLive,periodOf,periodOffset,clockLabel,replaySample,goalHold,breakAfter}'
}}]})
const api=await vite.ssrLoadModule('/src/App.jsx')
let seed=471034
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const {teams}=api.EMPTY(),home=teams.at(-1),away=teams[0]
const s={...api.planLiveMatch(home,away,{id:'clock0',draw:true,drama:false}),home,away,mode:'cup',kind:'cup',matchId:'A1'}
const {result:r,timeline}=s
const budgets=timeline.map((_,i)=>api.matchStepBudget(s,i))
const rate=api.broadcastRate(1)
const cup=api.studioCup(null,teams,1,s)
console.log(home.name,away.name,r.score,r.events.length,timeline.length,budgets.reduce((a,b)=>a+b,0),JSON.stringify(api.studioInfo(s,0,false,1,null,0)).length)
await vite.close()
const sets=[[],[]],next=[0,0],seq=[0,0],stamp=[-1,-1]
let t=0,now=0,live='',rotation=0,prev
function both(packet){sets.forEach(arr=>arr.push([now,packet]))}
for(let i=0;i<timeline.length;i++){
 const e=r.events[i>>2],b=budgets[i],total=b+api.extraBroadcast(i,e),party=api.goalHold(i,e.type),start=party||b,period=api.periodOf(e)
 const stop=i%4===3?api.breakAfter(e)?.ms||0:0
 const minute=budgets.slice(i-i%4,i-i%4+4).reduce((x,y)=>x+y,0),prior=budgets.slice(i-i%4,i).reduce((x,y)=>x+y,0)
 const odds=api.studioLive(s,i,1)
 if(JSON.stringify(odds)!==live){both(odds);live=JSON.stringify(odds)}
 if(i===0||i%4===3)both(api.studioInfo(s,i,false,1,null,0))
 for(;now<(t+total)/rate;now+=17){
  const a=now*rate-t,interval=stop>0&&a>=total-stop,replay=total>party+stop+b&&a>=start&&a<start+4000
  const elapsed=Math.min(b,Math.max(0,a-(party?party+4000:0)))
  const m=replay?api.replaySample(timeline,i,a-start):api.sampleRadarPlayback(timeline[i],elapsed,b)
  const seconds=(e.minute-1-api.periodOffset(e))*60+60*(prior+elapsed)/minute
  if(prev)rotation=(rotation+4*Math.hypot(m.ball.x-prev.x,m.ball.y-prev.y))%360
  prev=m.ball
  const pose={...m,rotation,matchId:r.id,sync:{seconds,rate:replay||interval||a<party||elapsed>=b?0:60000*rate/minute},tv:{step:i,half:period%2?1:2,period,clock:api.clockLabel(seconds,period),replay,beat:a*.006+i*4,action:replay?'Replay do lance':interval?'Intervalo':a<party?'Gol confirmado':m.visualAction||'Bola em jogo',banner:interval?'INTERVALO':replay?'REPLAY':a<party?'GOL!':'',party:a<party?{level:'GOL',side:e.side,progress:a/party,scorer:e.name}:null}}
  for(let j=0;j<2;j++){
   if(j&&now<next[j]&&stamp[j]===i)continue
   const f=(j?api.studioFrame:api.oldFrame)(s,i,pose)
   assert.ok(f&&f.xy.length===44)
   sets[j].push([now,{...f,seq:++seq[j]}]);next[j]=now+49;stamp[j]=i
  }
 }
 t+=total
}
both(api.studioInfo({...s,done:true},timeline.length,false,1,null,0))
console.log({now,seq})
const port=9213
process.env.PORT=String(port);process.env.LOCAL_TEST='1';delete process.env.TERA_PROJECT
const real=Date.now,epoch=real()
let virtual=0
Date.now=()=>epoch+virtual
// Hold simulated time fixed until the relay has handled each pose.
const emit=WebSocket.prototype.emit
let processed
WebSocket.prototype.emit=function(event,...args){
 const result=emit.call(this,event,...args)
 if(this._isServer&&event==='message'&&processed&&args[0].toString().startsWith('{"type":"frame"')){
  processed();processed=null
 }
 return result
}
await import('./server.js')
function receive(ws,type){return new Promise(resolve=>{function cb(buf){const d=JSON.parse(buf);if(d.type===type){ws.off('message',cb);resolve(d)}}ws.on('message',cb)})}
const send=(ws,x)=>ws.send(JSON.stringify(x))
async function run(j,direct,wire){
 const expected=new Map(sets[j].filter(([,d])=>d.type==='frame').map(([,d])=>[d.seq,JSON.stringify(d.xy)]))
 const infos=sets[j].filter(([,d])=>d.type==='info').map(([,d])=>JSON.parse(JSON.stringify(d)))
 virtual=0
 const clients=[]
 async function open(){
  const ws=new WebSocket('ws://127.0.0.1:'+port+'/live',{origin:'https://copa-tera.pages.dev'})
  await once(ws,'open');clients.push(ws);ws.raw=ws._socket
  ws.frames=0;ws.motion=0;ws.phases=new Set()
  const decode=decoder()
  ws.count=0
  ws.on('message',buf=>{const d=decode(JSON.parse(buf))
   if(d.type==='info')assert.deepEqual(d,infos[ws.count++])
   if(d.type==='frame'){assert.equal(JSON.stringify(d.xy),expected.get(d.seq));ws.frames++;ws.motion+=buf.length+4;ws.phases.add(d.step);ws.seq=d.seq}if(d.type==='info')ws.score=d.score})
  return ws
 }
 const h=await open()
 send(h,{type:'host',secret:crypto.randomUUID().replaceAll('-','').repeat(2)})
 const {id}=await receive(h,'ready')
 send(h,cup)
 for(let k=0;k<10;k++){
  const w=await open()
  send(w,{type:'watch',id,nick:'Teste'+k,password:'segredo1',create:!wire&&!direct,wire,direct:k<direct})
  await receive(w,'cup')
 }
 let last,ack=-1000,ping=-5000
 for(const [time,msg] of sets[j]){
  virtual=time
  if(time-ack>=900&&direct){ack=time;for(const w of clients.slice(1,1+direct))send(w,{type:'direct',active:true});await wait(1)}
  if(time-ping>=5000){ping=time;for(const w of clients)send(w,{type:'ping',at:time,rtt:20,frames:10})}
  const handled=msg.type==='frame'?new Promise(resolve=>{processed=resolve}):null
  if(wire&&msg.type==='frame'&&last&&msg.seq%40)send(h,{...msg,xy:undefined,base:last.seq,axes:axes(last.xy,msg.xy)})
  else send(h,msg)
  if(msg.type==='frame')last=msg
  if(handled)await handled
 }
 const ended=clients.map(w=>once(w,'close'))
 send(h,{type:'end'});await Promise.all(ended)
 for(const w of clients.slice(1)){assert.deepEqual(w.score,r.score);assert.equal(w.count,infos.length)}
 for(const w of clients.slice(direct+1)){assert.equal(w.frames,seq[j]);assert.equal(w.phases.size,timeline.length)}
 const sum=fn=>clients.reduce((x,w)=>x+fn(w),0)
 const bytes=sum(w=>w.raw.bytesRead)
 console.log({j,direct,wire,bytes,frames:sum(w=>w.frames),motion:sum(w=>w.motion),matches:Math.floor(5e9/bytes)})
}
for(const wire of [0,1])for(const direct of wire?[0,8,10]:[0,8])await run(1,direct,wire)
process.exit()

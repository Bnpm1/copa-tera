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
import {createRequire} from 'node:module'
import {directLink} from './public/direct.js'
import {writeFileSync} from 'node:fs'
const {RTCPeerConnection}=createRequire(import.meta.url)('@roamhq/wrtc')
const hostPCs=[],links=new Map(),fans=[],src=sets[1],poses=new Map(src.filter(([,m])=>m.type==='frame').map(([,m])=>[m.seq,m]))
let isHost=false,rtcBytes=0
globalThis.RTCPeerConnection=class extends RTCPeerConnection{
 constructor(){super({iceServers:[]});if(isHost)hostPCs.push(this)}
 createDataChannel(...args){
  const c=super.createDataChannel(...args),send=c.send.bind(c)
  c.send=text=>{send(text);rtcBytes+=Buffer.byteLength(text)}
  return c
 }
}
await import('./server.js')
const send=(w,d)=>w.send(JSON.stringify(d))
async function open(){
 const w=new WebSocket('ws://127.0.0.1:'+port+'/live',{origin:'https://copa-tera.pages.dev'})
 await once(w,'open');w.io=w._socket
 return w
}
const host=await open()
let id
host.on('message',b=>{
 const d=JSON.parse(b)
 if(d.type==='ready')id=d.id
 if(d.type==='peer'){
  isHost=true
  links.set(d.peer,directLink(signal=>send(host,{type:'rtc',peer:d.peer,signal})))
  isHost=false
 }
 if(d.type==='rtc')links.get(d.peer).accept(d.signal)
})
async function until(fn){
 const limit=performance.now()+20000
 while(!fn()){if(performance.now()>limit)throw Error('timeout '+fn);await wait(20)}
}
send(host,{type:'host',secret:crypto.randomUUID().replaceAll('-','').repeat(2)})
await until(()=>id)
send(host,cup)
const clock=()=>performance.now()
let playing=false
for(let k=1;k<=15;k++){
 const w=await open(),decode=decoder()
 const a={k,w,gaps:[],seen:new Set(),steps:new Set(),backup:0,ack:-Infinity,last:0,stalls:0,infos:0,delays:[]}
 fans.push(a)
 function receive(f){
  const at=clock()
  if(!f.seq){a.ready=true;return}
  if(!playing)return
  if(a.last)a.gaps.push(at-a.last)
  a.last=at;a.seen.add(f.seq);a.steps.add(f.step)
  a.delays.push(at-sent.get(f.seq))
  assert.deepEqual(f.xy,poses.get(f.seq).xy)
  if(at-a.ack>900){send(w,{type:'direct',active:true});a.ack=at}
  clearTimeout(a.timer)
  a.timer=setTimeout(()=>{if(playing){send(w,{type:'direct',active:false});a.ack=-Infinity;a.stalls++}},160)
 }
 w.on('message',buf=>{
  const d=decode(JSON.parse(buf))
  if(d.type==='rtc'){
   a.link??=directLink(signal=>send(w,{type:'rtc',signal}),receive,ms=>a.rtt=ms)
   a.link.accept(d.signal)
  }
  if(d.type==='info'){a.score=d.score;a.infos++}
  if(d.type==='frame'){a.backup++;assert.deepEqual(d.xy,poses.get(d.seq).xy)}
  if(d.type==='cup')a.joined=true
  if(d.type==='loginError')throw Error(d.message)
 })
 send(w,{type:'watch',nick:'Fan'+k,password:'test12345',id,create:true,direct:true,wire:1})
 await until(()=>a.joined)
}
const warm=setInterval(()=>{for(const p of links.values())p.send('{"type":"frame","seq":0}')},100)
await until(()=>fans.every(a=>a.ready))
clearInterval(warm)
console.log('ready',hostPCs.length)
const sent=new Map(),start=clock(),windows=[]
let before=rtcBytes+host.io.bytesWritten,last,progress=0
playing=true
const timers=[setInterval(()=>send(host,{type:'ping',at:clock()}),5000),setInterval(()=>{
 for(const a of fans)send(a.w,{type:'ping',direct:true,at:clock(),rtt:a.rtt||0,frames:80})
},4000),setInterval(()=>{const n=rtcBytes+host.io.bytesWritten;windows.push(n-before);before=n},1000)]
for(const [time,msg] of src){
 const slack=start+time-clock()
 if(slack>0)await wait(slack)
 if(msg.type==='frame'){
  sent.set(msg.seq,clock())
  const text=JSON.stringify(msg)
  for(const p of links.values())p.send(text)
  if(last&&msg.seq%40)send(host,{...msg,xy:undefined,base:last.seq,axes:axes(last.xy,msg.xy)})
  else send(host,msg)
  last=msg
 }else send(host,msg)
 if(time>=progress+30000){
  progress=time;console.log(time,last.seq,Math.min(...fans.map(a=>a.seen.size)),rtcBytes,fans.reduce((n,a)=>n+a.stalls,0))
 }
}
const seconds=(clock()-start)/1000
timers.forEach(clearInterval)
await wait(70);playing=false
for(const a of fans)clearTimeout(a.timer)
const stats=await Promise.all(hostPCs.map(async pc=>{
 try{return [...(await pc.getStats()).values()].filter(v=>v.type==='transport').reduce((n,v)=>n+(v.bytesSent||0),0)}catch{return 0}
}))
const sockets=[host,...fans.map(a=>a.w)],ended=sockets.map(w=>once(w,'close'))
send(host,{type:'end'});await Promise.all(ended)
function quant(xs,q){const v=[...xs].sort((a,b)=>a-b);return +v[Math.ceil(q*v.length)-1].toFixed(3)}
const gaps=fans.flatMap(a=>a.gaps)
const result={seconds,poses:sent.size,renderBytes:sockets.reduce((n,w)=>n+w.io.bytesRead,0),rtcBytes,transportBytes:stats.reduce((a,b)=>a+b,0),wsUpload:host.io.bytesWritten,peakBytesSec:Math.max(...windows),p50:quant(gaps,.5),p95:quant(gaps,.95),p99:quant(gaps,.99),max:quant(gaps,1),over100:gaps.filter(x=>x>100).length,viewers:fans.map(a=>({id:a.k,received:a.seen.size,steps:a.steps.size,backup:a.backup,p95:quant(a.gaps,.95),max:quant(a.gaps,1),timeouts:a.stalls,score:a.score,info:a.infos}))}
writeFileSync('../partida15.json',JSON.stringify(result,null,2))
console.log(result)
for(const a of fans){assert.deepEqual(a.score,r.score);a.link.close()}
for(const p of links.values())p.close()
process.exit(0)

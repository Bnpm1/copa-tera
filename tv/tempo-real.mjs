// Four independent sessions; each sends all four speeds through the local TV relay.
import {createServer} from 'vite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import WebSocket from 'ws'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url)),index=Number(process.argv[2]||0)
const port=9100+index,origin='http://127.0.0.1:'+port
const server=spawn(process.execPath,['tv/server.js'],{cwd:root,env:{...process.env,PORT:port,LOCAL_TEST:'1'}})
await once(server.stdout,'data')
const vite=await createServer({root,configFile:false,cacheDir:'/tmp/tera-vite-'+port,server:{middlewareMode:true,hmr:false,ws:false},plugins:[{name:'test',enforce:'pre',transform(src,id){
 if(id.endsWith('/src/App.jsx'))return src+'\nexport {EMPTY,matchStepBudget,extraBroadcast,broadcastRate,phaseDuration,sampleRadarPlayback,studioFrame}'
}}]})
const token=()=>randomBytes(32).toString('hex')
const open=async()=>{const s=new WebSocket(origin.replace('http','ws')+'/live',{origin});await once(s,'open');return s}
function listen(socket,type){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error(type)),5000)
  function read(bytes){const d=JSON.parse(bytes);if(d.type===type){clearTimeout(timeout);socket.off('message',read);resolve(d)}}
  socket.on('message',read)
 })
}
try{
 const api=await vite.ssrLoadModule('/src/App.jsx')
 const {teams}=api.EMPTY(),home=teams.at(-1),away=teams[0],progressive=index>=2,drama=!!(index%2)
 let seed=471034+index
 const rnd=Math.random
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const opts={id:'clock'+index,draw:true,drama}
 const session=progressive?api.liveWindow(home,away,opts)(true):api.planLiveMatch(home,away,opts)
 Math.random=rnd
 Object.assign(session,{home,away})
 const {result:r,timeline}=session
 const budgets=timeline.map((f,i)=>api.matchStepBudget(session,i))
 const totals=budgets.map((b,i)=>b+api.extraBroadcast(i,r.events[i>>2]?.type,r.firstEnd))
 async function transmit(speed){
  const host=await open(),viewer=await open()
  const send=d=>host.send(JSON.stringify(d))
  send({type:'host',secret:token()})
  const {id}=await listen(host,'ready')
  send({type:'cup',games:[]});send({type:'info',match:r.id,score:[0,0]})
  await wait(200)
  viewer.send(JSON.stringify({type:'watch',id,nick:'Bancada',token:token()}))
  await listen(viewer,'info')
  const phases=new Set(),rate=api.broadcastRate(speed),clock={rate}
  let previous,seq=0,received=0,peak=0,boundary=0,gaps=0,flips=0
  viewer.on('message',bytes=>{
   const d=JSON.parse(bytes);if(d.type!=='frame')return
   received++;phases.add(d.step)
   if(previous){
    gaps+=d.seq-previous.seq-1
    if(d.half!==previous.half){flips++;previous=d;return}
    for(let i=0;i<d.xy.length;i+=2){
     if(d.xy[i]<0||previous.xy[i]<0)continue
     const x=pose=>pose.half===2?1000-pose.xy[i]:pose.xy[i]
     const move=Math.hypot(x(d)-x(previous),d.xy[i+1]-previous.xy[i+1])/speed
     peak=Math.max(peak,move)
     if(previous.step!==d.step)boundary=Math.max(boundary,move)
    }
   }
   previous=d
  })
  const started=performance.now()
  let frameTime=started
  for(let i=0;i<timeline.length;i++){
   const start=performance.now(),duration=api.phaseDuration(clock,i,totals[i],start)
   clock.nextKey=i+1;clock.due=start+duration/rate
   const half=i<r.firstEnd*4?1:2
   const durationMs=budgets[i]
   // Sample the entire movement including both endpoints. Reserve broadcast holds.
   const steps=Math.ceil(durationMs*60/(1000*rate))
   for(let k=0;k<=steps;k++){
    const pos=api.sampleRadarPlayback(timeline[i],durationMs*k/steps,durationMs)
    const msg=api.studioFrame(session,i,{...pos,matchId:r.id,tv:{step:i,half,beat:0},rotation:0})
    send({...msg,seq:++seq})
    frameTime=start+durationMs*k/steps/rate
    if(k<steps){const slack=frameTime+durationMs/steps/rate-performance.now();if(slack>0)await wait(slack)}
   }
   const pause=i===40?700:0
   if(pause){clock.due+=pause;await wait(pause)}
   if(i===80){const until=performance.now()+185;while(performance.now()<until){}}
   if(clock.due>performance.now())await wait(clock.due-performance.now())
  }
  const elapsed=performance.now()-started,expected=totals.reduce((a,b)=>a+b,0)/rate
  await wait(200)
  console.log(JSON.stringify({index,progressive,drama,speed,expected,elapsed,lag:elapsed-expected-885,seq,received,gaps,flips,phases:phases.size,total:timeline.length,peak,boundary}))
  host.close();viewer.close()
  assert.equal(phases.size,timeline.length)
 }
 await Promise.all([.5,1,2,4].map(transmit))
}finally{server.kill();await vite.close()}

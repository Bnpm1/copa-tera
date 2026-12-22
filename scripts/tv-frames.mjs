// LOCAL_TEST=1 node tv/server.js • in another shell: node scripts/tv-frames.mjs
import {createServer} from 'vite'
import {createRequire} from 'node:module'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const WS=createRequire(new URL('../tv/package.json',import.meta.url))('ws')
const vite=await createServer({server:{middlewareMode:true,hmr:false,ws:false},plugins:[{
 name:'tv-fixture',enforce:'pre',transform(code,id){
  if(id.endsWith('/src/App.jsx'))return code+'\nexport {EMPTY,studioFrame,sampleRadarPlayback}'
 }
}]})
const open=async()=>{
 const ws=new WS('ws://127.0.0.1:8899/live',{origin:'http://127.0.0.1:5173'})
 await once(ws,'open');return ws
}
const send=(ws,data)=>ws.send(JSON.stringify(data))
const wait=(ws,type)=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('Missing '+type)),4000)
 const read=bytes=>{const d=JSON.parse(bytes);if(d.type===type){clearTimeout(timer);ws.off('message',read);resolve(d)}}
 ws.on('message',read)
})
const key=()=>randomBytes(32).toString('hex')
let host,client
try{
 const {EMPTY,studioFrame,sampleRadarPlayback,liveWindow}=await vite.ssrLoadModule('/src/App.jsx')
 let seed=41122
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const teams=EMPTY().teams,home=teams.find(t=>t.id==="LIM"),away=teams[0]
 const next=liveWindow(home,away,{id:'local',drama:true,draw:true})
 const session={home,away,...next(true)}

 host=await open()
 send(host,{type:'host',secret:key()})
 const {id}=await wait(host,'ready')
 send(host,{type:'cup',games:[],edition:1})
 send(host,{type:'info',match:'local',paused:false})
 client=await open()
 send(client,{type:'watch',id,nick:'Teste',password:'segredo1',create:true})
 await wait(client,'cup')
 let returning=false
 let seq=0
 for(const speed of process.argv[2]?[Number(process.argv[2])]:[.5,1,2,4]){
  const result={speed,received:0,player:0,ball:0,roundedPlayer:0}
  const frames=session.timeline.map((f,i)=>[i,f])
  const start=performance.now()
  for(const [step,f] of frames){
   if(step===session.result.firstEnd*4){
    client.close()
    client=await open()
    const resumed=wait(client,'frame')
    send(client,{type:'watch',id,nick:'Retorno',password:'segredo1',create:!returning});returning=true
    const restored=await resumed
    assert.equal(restored.seq,seq)
    assert.deepEqual(restored.xy,result.last)
    result.resumed=seq
   }
   let prev
   for(let t=0;t<f.displayMs;t+=1000/60*(speed===1||speed===2?speed*1.06:speed)){
    const pose=sampleRadarPlayback(f,t,f.displayMs)
    const packet=studioFrame(session,step,{...pose,matchId:'local',tv:{step,half:step>=session.result.firstEnd*4?2:1,beat:0},rotation:0})
    send(host,{...packet,seq:++seq})
    const rx=await wait(client,'frame')
    assert.equal(rx.seq,seq)
    result.received++;result.last=rx.xy
    if(prev){
     for(const k of ['xy','ball'])for(let j=0;j<rx[k].length;j+=2){
      const delta=fn=>Math.hypot(...[j,j+1].map(i=>fn(rx[k][i])-fn(prev[k][i])))/speed
      const field=k==='xy'?'player':'ball'
      result[field]=Math.max(result[field],delta(x=>x))
      if(k==='xy')result.roundedPlayer=Math.max(result.roundedPlayer,delta(Math.round))
     }
    }
    prev=rx
    await sleep(5.5)
   }
  }
  delete result.last;result.durationMs=Math.round(performance.now()-start);result.phases=frames.length
  console.log(JSON.stringify(result));assert(result.player<3&&result.received>20)
 }
}finally{client?.close();host?.close();await vite.close()}

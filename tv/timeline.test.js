// Accelerated, sampled relay check. Not a wall-clock endurance or rendering test.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {setTimeout as sleep} from 'node:timers/promises'
import {WebSocket} from 'ws'
const port=Number(process.env.TV_TEST_PORT||8994),origin='http://127.0.0.1:'+port
const server=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:port,LOCAL_TEST:1}})
const clients=[]
async function connect(){
 const s=new WebSocket('ws://127.0.0.1:'+port+'/live',{origin})
 clients.push(s)
 await once(s,'open')
 return s
}
async function until(predicate){
 const end=performance.now()+10000
 while(!predicate()){
  if(performance.now()>end)throw Error('Tempo esgotado ao aguardar o relay')
  await sleep(10)
 }
}
const send=(s,d)=>s.send(JSON.stringify(d))
try{
 await once(server.stdout,'data')
 const host=await connect()
 let id,count=0,audience
 host.on('message',b=>{
  const d=JSON.parse(b)
  if(d.type==='ready')id=d.id
  if(d.type==='count')count=d.count
  if(d.type==='pong')audience=d.audience
 })
 send(host,{type:'host',secret:randomBytes(32).toString('hex')})
 await until(()=>id)
 send(host,{type:'cup',games:[]})
 const rows=await Promise.all(Array.from({length:10},async(_,i)=>{
  const s=await connect(),row={next:0,games:0,ended:false}
  s.on('message',b=>{
   const d=JSON.parse(b)
   // O servidor só lê mensagens depois de conferir a conta.
   if(d.type==='account')send(s,{type:'ping',at:0,rtt:10+i,frames:0,stall:i===0})
   if(d.type==='info')row.games++
   if(d.type==='frame'){
    assert.equal(d.sequence,row.next++)
    assert.equal(d.match,row.games)
   }
   if(d.type==='end')row.ended=true
  })
  send(s,{type:'watch',id,nick:'Teste'+i,password:'segredo1',create:true})
  return row
 }))
 await until(()=>count===10)
 await until(()=>{if(audience?.sampled===10)return true;send(host,{type:'ping',at:0});return false})
 assert.equal(audience.p95,19);assert.equal(audience.stalls,1)
 const realtime=process.env.TV_REALTIME==='1'
 const matches=Number(process.env.TV_TEST_MATCHES||24)
 assert.ok(Number.isSafeInteger(matches)&&matches>=1&&matches<=2000)
 const total=matches*300
 const start=performance.now()
 for(let sequence=0;sequence<total;sequence++){
  const match=1+Math.floor(sequence/300),second=sequence%300
  if(!second)send(host,{type:'info',match})
  send(host,{type:'frame',match,sequence,sync:{seconds:second*(realtime?.6:18),rate:18},xy:Array.from({length:44},(_,j)=>(j*17+second)%500),ball:[second,275]})
  await sleep(realtime?Math.max(0,start+(sequence+1)*1000/30-performance.now()):8)
 }
 await until(()=>rows.every(r=>r.next===total))
 send(host,{type:'end'})
 await until(()=>rows.every(r=>r.ended))
 assert.ok(rows.every(r=>r.games===matches))
 console.log({realSeconds:(performance.now()-start)/1000,simulatedSeconds:realtime?total/30:total,viewers:rows.length,frames:rows.reduce((n,r)=>n+r.next,0)})
}finally{
 for(const s of clients)s.terminate()
 server.kill()
}

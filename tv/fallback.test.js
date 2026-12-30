import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import test from 'node:test'
import assert from 'node:assert/strict'
import WebSocket from 'ws'
import {axes,decoder} from './public/wire.js'
test('Direct loss restores latest pose and allows a new peer and late join', {timeout:10000},async t=>{
 const server=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,TERA_PROJECT:'',PORT:9327}})
 t.after(()=>server.kill())
 await once(server.stdout,'data')
 async function open(){
  const ws=new WebSocket('ws://127.0.0.1:9327/live',{origin:'https://copa-tera.pages.dev'})
  t.after(()=>ws.terminate())
  const decode=decoder(),list=[]
  ws.on('message',buf=>list.push(decode(JSON.parse(buf))))
  await once(ws,'open')
  return {send:d=>ws.send(JSON.stringify(d)),close:()=>ws.terminate(),list,async get(type){
   for(let i=0;i<300;i++){
    const at=list.findIndex(d=>d.type===type)
    if(at>=0)return list.splice(at,1)[0]
    await sleep(5)
   }
   throw Error('Missing '+type)
  }}
 }
 const host=await open()
 host.send({type:'host',secret:'c'.repeat(64)})
 const {id}=await host.get('ready')
 host.send({type:'cup',games:[]})
 host.send({type:'info',match:'a',score:[0,0],lines:[]})
 const w=await open()
 const login={type:'watch',id,nick:'TesteRTC',password:'segredo1',direct:true,wire:1}
 w.send({...login,create:true})
 await w.get('info')
 const first=await host.get('peer')
 const xy=Array(44).fill(10)
 host.send({type:'frame',match:'a',seq:1,xy})
 await w.get('frame')
 w.send({type:'direct',active:true})
 w.send({type:'ping',at:1})
 await w.get('pong')
 const next=xy.slice();next[43]=-1
 host.send({type:'frame',match:'a',seq:2,base:1,axes:axes(xy,next)})
 host.send({type:'ping',at:2})
 await host.get('pong')
 assert.ok(!w.list.some(d=>d.type==='frame'))
 w.send({type:'direct',active:false,match:'a',seq:1})
 assert.deepEqual((await w.get('frame')).xy,next)
 host.send({type:'frame',match:'a',seq:3,xy})
 assert.equal((await w.get('frame')).seq,3)
 // The viewer already received pose 3 directly. Switching transports should
 // deliver the next update, not replay the same absolute pose.
 w.send({type:'direct',active:true})
 w.send({type:'direct',active:false,match:'a',seq:3})
 w.send({type:'ping',at:3})
 await w.get('pong')
 assert.ok(!w.list.some(d=>d.type==='frame'))
 host.send({type:'frame',match:'a',seq:4,xy})
 assert.equal((await w.get('frame')).seq,4)
 w.send({type:'retryPeer'})
 assert.equal((await host.get('leave')).peer,first.peer)
 assert.notEqual((await host.get('peer')).peer,first.peer)
 w.close()
 await host.get('leave')
 const again=await open()
 again.send(login)
 assert.deepEqual((await again.get('frame')).xy,xy)
})

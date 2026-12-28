import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import WebSocket from 'ws'
const port=8993,origin='http://127.0.0.1:'+port
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:port,LOCAL_TEST:1}})
const open=async()=>{const s=new WebSocket('ws://127.0.0.1:'+port+'/live',{origin:process.env.TV_TEST_ORIGIN||origin});await once(s,'open');return s}
const send=(s,d)=>s.send(JSON.stringify(d))
function get(s,type){return new Promise((resolve,reject)=>{
 const timeout=setTimeout(()=>reject(Error(type)),3000)
 function receive(msg){const d=JSON.parse(msg);if(d.type===type){clearTimeout(timeout);s.off('message',receive);resolve(d)}}
 s.on('message',receive)
})}
try{
 await once(server.stdout,'data')
 const host=await open();send(host,{type:'host',secret:'a'.repeat(64)})
 const {id}=await get(host,'ready');assert.notEqual(id,'a'.repeat(64))
 send(host,{type:'cup',games:[]})
 const anonymous=await open()
 send(anonymous,{type:'watch',id})
 assert.equal((await once(anonymous,'close'))[0],4003)
 send(host,{type:'info',match:'sample',score:[2,1]})
 send(host,{type:'frame',match:'sample',clock:'67:24'})
 const a=await open(),b=await open()
 const join=async s=>{
  send(s,{type:'watch',id,nick:s===a?'Ana':'Bia',password:'segredo1',create:true})
  const [info,f]=await Promise.all([get(s,'info'),get(s,'frame')])
  assert.deepEqual(info.score,[2,1]);assert.equal(f.clock,'67:24')
 }
 await join(a);await join(b)
 const first=get(b,'chatLine')
 send(a,{type:'chat',text:'Gol!',nick:'Bia'})
 assert.deepEqual((await first).line.nick,'Ana')
 const limit=get(a,'chatError')
 send(a,{type:'chat',text:'Outra mensagem'})
 assert.match((await limit).message,/Aguarde/)
 const reaction=get(a,'reaction')
 send(b,{type:'react',id:1,icon:'👏'})
 assert.deepEqual((await reaction).reactions,{'👏':1})
 const floating=get(a,'burst')
 send(b,{type:'burst',icon:'⚽'})
 send(b,{type:'burst',icon:'⚽'})
 send(a,{type:'burst',icon:'💩'})
 assert.deepEqual((await floating).counts,{'⚽':1})
 const reply=get(a,'chatLine')
 send(b,{type:'chat',reply:1,text:'Sim'})
 assert.deepEqual((await reply).line.reply,{nick:'Ana',text:'Gol!',host:false})
 const pong=get(b,'pong')
 send(b,{type:'ping',at:99,rtt:37,frames:4})
 await pong
 const sample=get(host,'pong')
 send(host,{type:'ping',at:14})
 const people=(await sample).audience.people
 assert.equal(people.find(p=>p.nick==='Bia').ms,37)
 assert.equal(people.find(p=>p.nick==='Ana').ms,null)
 const paused=get(a,'chatState')
 send(host,{type:'moderate',action:'pause'})
 assert.equal((await paused).paused,true)
 const muted=get(b,'chatError')
 send(b,{type:'chat',text:'Teste'})
 assert.match((await muted).message,/pausado/)
 const cleared=get(b,'chatState')
 send(host,{type:'moderate',action:'clear'})
 assert.deepEqual((await cleared).lines,[])
 // Reload the same identity and request the archived clip, then a report without one.
 const clips=process.env.TEST_CLIPS?JSON.parse(readFileSync(process.env.TEST_CLIPS,'utf8')):{15:{player:2,keeper:11,data:Buffer.alloc(26*46,42).toString('base64')}}
 send(host,{type:'report',key:'sample',clips})
 send(host,{type:'report',key:'empty',clips:{}})
 const synced=get(host,'pong');send(host,{type:'ping',at:456});await synced
 const replay={type:'frame',match:'sample',clock:'67:24',replay:true,banner:'REPLAY',action:'Melhores lances'}
 for(let pass=0;pass<2;pass++){
  // Advance the replay while the spectator is disconnected.
  const next={...replay,rotation:pass*45}
  const delivered=get(b,'frame')
  send(host,next)
  assert.deepEqual(await delivered,next)
  const viewer=await open()
  const connected=Promise.all([get(viewer,'info'),get(viewer,'frame')])
  send(viewer,{type:'watch',id,nick:'Leo',password:'segredo1',create:pass===0})
  const [info,restored]=await connected
  assert.equal(info.match,next.match)
  assert.deepEqual(restored,next)
  for(const key of ['sample','empty']){
   const pending=get(viewer,'report');send(viewer,{type:'report',key})
   const report=await pending
   assert.deepEqual(report.clips,key==='sample'?clips:{})
  }
  const closed=once(viewer,'close');if(pass===0)viewer.terminate();else viewer.close()
  await closed
 }
 const resumed=get(b,'frame')
 send(host,{...replay,replay:false,banner:'',action:'Jogo',clock:'67:25'})
 assert.equal((await resumed).replay,false)
 console.log('Replay OK',Object.keys(clips).length)
 send(a,{type:'end'});assert.equal((await once(a,'close'))[0],1008)
 send(host,{type:'info',match:'sample',paused:true});assert.ok((await get(b,'info')).paused)
 send(host,{type:'end'});await get(b,'end')
 assert.equal((await fetch(origin+'/src/App.jsx')).status,404)
 console.log('TV OK: late join, two viewers, write rejected, pause, end, isolation')
}finally{server.kill()}

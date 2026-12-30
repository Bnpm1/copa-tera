import {encoder,expand} from './public/wire.js'
import {createBank} from './book.js'
import {WalletError} from './wallet.js'
import {createHash} from 'node:crypto'

export function attachLive({io,store,accounts,isAdmin,studioOrigin,pages}){
let serial=0
const rooms=new Map(),valid=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)
function send(ws,msg){
 if(ws?.readyState!==1)return
 if(ws.bufferedAmount>2097152)return ws.terminate()
 ws.send(typeof msg==='string'?msg:JSON.stringify(msg))
}
const bank=createBank(store,send)
// Senha trocada ou conta excluída derruba as abas abertas.
function kick(id){for(const ws of bank.sockets(id)){send(ws,{type:'signedOut'});ws.close(4003)}}
const publish=(room,msg)=>room.viewers.forEach(ws=>send(ws,msg))
// Each profile can open several tabs. Never use network addresses as user IDs.
function profiles(room){
 const byAccount=new Map()
 for(const ws of room.viewers){
  const old=byAccount.get(ws.account)
  if(!old||(ws.sample?.at||0)>(old.sample?.at||0))byAccount.set(ws.account,ws)
 }
 return [...byAccount.values()]
}
// Keep account identifiers out of the wire format. Votes expire with the line.
const votes=new WeakMap()
const burstIcons=['⚽','🔥','👏','😱']
// Sum the clicks and publish them a few times per second.
function burst(room,key,icon){
 if(!burstIcons.includes(icon))return
 const now=Date.now()
 if(now-(room.lastPost.get('burst:'+key)||0)<400)return
 room.lastPost.set('burst:'+key,now)
 if(!room.burst){
  room.burst={}
  setTimeout(()=>{const counts=room.burst;room.burst=null;chatBroadcast(room,{type:'burst',counts})},250).unref?.()
 }
 room.burst[icon]=(room.burst[icon]||0)+1
}
const chatState=room=>({type:'chatState',lines:room.lines,paused:room.quiet})
function chatBroadcast(room,data){
 send(room.owner,data);publish(room,JSON.stringify(data))
}
function chat(room,ws,d){
 const host=room.owner===ws
 if(!host&&(!ws.account||!room.viewers.has(ws)))return
 if(host&&d.type==='moderate'){
  if(d.action==='clear')room.lines=[]
  if(d.action==='pause')room.quiet=true
  if(d.action==='resume')room.quiet=false
  chatBroadcast(room,chatState(room))
  return
 }
 if(d.type==='burst'){
  if(!room.quiet)burst(room,host?'owner':ws.account,d.icon)
  return
 }
 if(d.type==='react'&&!room.quiet){
  const line=room.lines.find(l=>l.id===d.id),key=host?'owner':ws.account
  if(!line||!['🔥','👏','😂'].includes(d.icon))return
  const now=Date.now()
  if(now-(room.lastPost.get('react:'+key)||0)<300)return
  room.lastPost.set('react:'+key,now)
  const byUser=votes.get(line)||new Map()
  if(byUser.get(key)===d.icon)byUser.delete(key)
  else byUser.set(key,d.icon)
  votes.set(line,byUser)
  line.reactions={}
  for(const icon of byUser.values())line.reactions[icon]=(line.reactions[icon]||0)+1
  chatBroadcast(room,{type:'reaction',id:line.id,reactions:line.reactions})
  return
 }
 if(d.type!=='chat'||typeof d.text!=='string')return
 const fail=message=>send(ws,{type:'chatError',message})
 if(!room.owner||room.quiet&&!host)return fail('Chat pausado pelo organizador.')
 const text=d.text.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
 if(!text||text.length>240)return fail('Escreva de 1 a 240 caracteres.')
 const key=host?'owner':ws.account,at=Date.now()
 if(at-(room.lastPost.get(key)||0)<900)return fail('Aguarde um instante antes de enviar outra mensagem.')
 room.lastPost.set(key,at)
 const line={id:++room.lineNumber,at,host,nick:host?'Organizador':ws.nick,text}
 const parent=room.lines.find(l=>l.id===d.reply)
 if(parent)line.reply={nick:parent.nick,host:parent.host,text:parent.text.slice(0,88)}
 room.lines.push(line)
 if(room.lines.length>50)room.lines.shift()
 chatBroadcast(room,{type:'chatLine',line})
}
function count(room){
 const msg={type:'count',count:profiles(room).length}
 send(room.owner,msg);publish(room,msg)
}
io.on('connection',(ws,req)=>{
 req.socket.setNoDelay(true)
 const origin=req.headers.origin
 const local=process.env.LOCAL_TEST==='1'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
 const viewerOrigin=(local||origin===pages||origin==='https://projeto-faculdade2.pages.dev'||origin==='https://'+req.headers.host)
 if(io.clients.size>500||(!viewerOrigin&&!studioOrigin(origin)))return ws.close(1008)
 let room,id,owner=false,entering=false,windowStart=Date.now(),messages=0
 ws.alive=true
 ws.on('pong',()=>{ws.alive=true})
 ws.on('error',()=>ws.terminate())
 const timer=setTimeout(()=>ws.close(1008),10000)
 ws.on('message',async bytes=>{
  if(entering)return
  if(Date.now()-windowStart>1000){messages=0;windowStart=Date.now()}
  if(++messages>(owner?210:40))return ws.close(1008)
  try{
   const data=JSON.parse(bytes.toString())
   if(!room){
    clearTimeout(timer)
    owner=data.type==='host'&&(studioOrigin(origin)||local)&&valid(data.secret)
    if(!owner&&!(viewerOrigin&&data.type==='watch'&&valid(data.id)))return ws.close(1008)
    // Public room identifiers cannot be used to publish. No keys in requests or logs.
    id=owner?createHash('sha256').update(data.secret).digest('hex'):data.id
    room=rooms.get(id)
    if(!room){
     if(!owner){send(ws,{type:'offline'});return ws.close(4004)}
     if(rooms.size>=50)return ws.close(1013)
     room={lines:[],lineNumber:0,quiet:false,lastPost:new Map(),viewers:new Set(),reports:new Map(),badges:new Map()};room.book=bank.createBook(room);rooms.set(id,room)
    }
    if(owner){
     clearTimeout(room.expiry);room.expiry=null
     const prior=room.owner;room.owner=ws;prior?.close(4001)
     room.official=false
     isAdmin(data.token).then(ok=>{
      if(room.owner!==ws)return
      room.official=ok
      if(room.cup)room.book.update(JSON.parse(room.cup))
      send(ws,{type:'betting',open:ok});publish(room,{type:'betting',open:ok})
     })
     send(ws,{type:'ready',id,rtc:true,wire:1});send(ws,chatState(room))
     for(const v of room.viewers)if(v.peer)send(ws,{type:'peer',peer:v.peer})
    }else{
     if(!room.owner||!room.cup){send(ws,{type:'offline'});return ws.close(4004)}
     // A sala só vale para esta conexão depois do login.
     const target=room;room=null;entering=true
     let person
     try{
      person=data.session?await accounts.resume(data.session)
       :data.create===true?await accounts.register(data.nick,data.password):await accounts.login(data.nick,data.password)
     }catch(error){
      if(!(error instanceof WalletError))console.error('Contas',error.code||error.message)
      send(ws,{type:'loginError',expired:!!data.session,message:error instanceof WalletError?error.message:'Não foi possível consultar sua conta. Tente de novo.'})
      return ws.close(4003)
     }
     if(ws.readyState!==1)return
     if(rooms.get(id)!==target)return ws.close(4004)
     room=target
     ws.account=person.id;ws.nick=person.nick
     if(data.wire===1)ws.encode=encoder()
     room.viewers.add(ws);entering=false
     bank.join(ws,person.session);send(ws,{type:'betting',open:room.official})
     send(ws,chatState(room))
     if(data.direct===true){
      ws.peer=++serial
      send(room.owner,{type:'peer',peer:ws.peer})
     }
     for(const badge of room.badges.values())send(ws,badge)
     if(room.cup)send(ws,room.cup)
     if(room.countdown)send(ws,{type:'countdown',ms:Math.max(0,room.countdown-Date.now())})
     if(room.info)send(ws,room.info)
     if(room.liveText)send(ws,room.liveText)
     if(room.frame)send(ws,room.frame)
    }
    count(room);return
   }
   if(['chat','moderate','react','burst'].includes(data.type))return chat(room,ws,data)
   if(data.type==='rtc'){
    if(bytes.length>8192)return
    if(owner&&room.owner===ws&&Number.isSafeInteger(data.peer)){
     const client=[...room.viewers].find(v=>v.peer===data.peer)
     if(client)send(client,{type:'rtc',signal:data.signal})
    }else if(!owner&&ws.peer&&room.viewers.has(ws)){
     send(room.owner,{type:'rtc',peer:ws.peer,signal:data.signal})
    }
    return
   }
   if(!owner&&ws.peer&&data.type==='retryPeer'&&Date.now()>=(ws.nextRetry||0)){
    ws.nextRetry=Date.now()+5000
    ws.directUntil=0
    send(room.owner,{type:'leave',peer:ws.peer})
    ws.peer=++serial
    send(room.owner,{type:'peer',peer:ws.peer})
    return
   }
   if(!owner&&ws.peer&&data.type==='direct'){
    const caughtUp=data.match===room.match&&Number.isSafeInteger(data.seq)&&data.seq>=room.frameSeq
    if(!data.active&&!caughtUp&&ws.directUntil>Date.now()&&room.frame){
     ws.encode=ws.encode?encoder():null
     send(ws,room.frame)
    }
    ws.directUntil=data.active?Date.now()+2000:0
    return
   }
   if(data.type==='ping'){
    // Keep only the latest anonymous sample per socket. Never persist profiles in telemetry.
    const now=Date.now()
    if(!owner&&room.viewers.has(ws)&&Number.isFinite(data.rtt)&&Number.isFinite(data.frames)){
     ws.sample={at:now,direct:data.direct===true,rtt:Math.min(60000,Math.max(0,data.rtt)),frames:Math.min(1000,Math.max(0,data.frames)),stall:data.stall===true}
    }
    const response={type:'pong',at:data.at,queue:ws.bufferedAmount}
    if(owner&&room.owner===ws){
     const viewers=profiles(room),recent=viewers.map(v=>v.sample).filter(s=>s&&now-s.at<12000)
     const delays=recent.map(s=>s.rtt).sort((a,b)=>a-b)
     const people=viewers.map(v=>{
      const sample=now-v.sample?.at<12000?v.sample:null
      return {nick:v.nick,ms:sample?Math.round(sample.rtt):null,direct:sample?.direct,stall:sample?.stall}
     })
     response.audience={people,total:viewers.length,sampled:recent.length,p95:Math.round(delays[Math.ceil(delays.length*.95)-1]||0),
      stalls:recent.filter(s=>s.stall).length,queued:viewers.reduce((sum,v)=>sum+v.bufferedAmount,0)}
    }
    return send(ws,response)
   }
   if(!owner&&room.viewers.has(ws)){
    if(['bet','cash','topup'].includes(data.type))return room.book.request(ws,data)
    if(data.type==='report')return send(ws,room.reports.get(data.key)||{type:'absent',key:data.key})
   }
   if(!owner||room.owner!==ws)return ws.close(1008)
   // Chances do jogo ao vivo, usadas no encerramento antecipado.
   if(data.type==='live'){room.live=data.key?data:null;room.liveText=JSON.stringify(data);publish(room,room.liveText);return}
   if(data.type==='report'){if(room.reports.size<160||room.reports.has(data.key))room.reports.set(data.key,JSON.stringify(data));return}
   if(data.type==='badge'){
    if(room.badges.size>=80&&!room.badges.has(data.club))return
    if(data.src)room.badges.set(data.club,JSON.stringify(data));else room.badges.delete(data.club)
    publish(room,data);return
   }
   if(data.type==='countdown'){room.countdown=Date.now()+data.ms;publish(room,data);return}
   if(data.type==='cup'){
    if(room.edition!==data.edition){room.reports.clear();room.edition=data.edition}
    room.book.update(data)
   }
   if(data.type==='end'){
    publish(room,{type:'end'});room.book.close();rooms.delete(id)
    for(const client of room.viewers)client.close(1000)
    return ws.close(1000)
   }
   if(!['cup','info','frame'].includes(data.type))return ws.close(1008)
   if(data.type==='frame'){
    if(data.axes){
     if(ws.baseMatch!==data.match||ws.baseSeq!==data.base)return ws.close(1008)
     data.xy=expand(ws.baseXY,data.axes)
     delete data.axes
     delete data.base
    }
    ws.baseXY=data.xy;ws.baseSeq=data.seq;ws.baseMatch=data.match
   }
   const msg=JSON.stringify(data)
   if(data.type==='info'&&room.match!==data.match){room.countdown=null;room.frame=null;room.match=data.match}
   if(data.type==='frame'&&room.match!==data.match)return
   if(data.type==='frame')room.frameSeq=data.seq
   if(data.type==='info')room.paused=data.paused
   room[data.type]=msg
   // Only advance a viewer's delta baseline for frames actually sent.
   for(const client of room.viewers){
    if(data.type==='frame'&&!room.paused){
     if(client.bufferedAmount>=4096)continue
     const now=Date.now()
     if(client.directUntil>now&&now-client.backup<(client.encode?2000:160))continue
     client.backup=now
    }
    send(client,client.encode?client.encode(data,msg):msg)
   }
  }catch{ws.close(1008)}
 })
 ws.on('close',()=>{
  clearTimeout(timer)
  if(!room||rooms.get(id)!==room)return
  if(!owner){bank.leave(ws);if(ws.peer)send(room.owner,{type:"leave",peer:ws.peer});room.viewers.delete(ws);count(room);return}
  if(room.owner!==ws)return
  room.owner=null;publish(room,{type:'offline'})
  clearTimeout(room.expiry)
  room.expiry=setTimeout(()=>{
   if(rooms.get(id)===room&&!room.owner){
    room.book.close();rooms.delete(id);publish(room,{type:'end'})
    for(const client of room.viewers)client.close(1000)
   }
  },180000)
  room.expiry.unref?.()
 })
})
return {rooms,kick}
}

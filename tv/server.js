import {encoder,expand} from './public/wire.js'
import {gzipSync} from 'node:zlib'
import {createBank} from './book.js'
import {createAccounts,memoryStore} from './accounts.js'
import {WalletError} from './wallet.js'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {WebSocketServer,WebSocket} from 'ws'

// The optional authenticated API never receives private saves or match frames.
const club=process.env.TERA_PROJECT?(await import('./club/http.js')).clubHTTP:null
if (club && process.env.RENDER_SERVICE_ID==='srv-dcmieim8bjmc738d00a0') {
 const {db}=await import('./club/service.js')
 db.collection('teraPhotos').where('club','==','TTS').select('at').limit(120).get().then(snapshot=>{
  const ids=snapshot.docs.sort((a,b)=>b.get('at')-a.get('at')).map(d=>d.id)
  console.log('CapPortrait',ids.length,ids.slice(0,22).join(','))
 }).catch(e=>console.error('CapPortrait error',e.code))
}
// Sem Firebase, contas e saldos existem só na memória. Serve para teste local.
const remote=process.env.TERA_PROJECT?await import('./club/viewers.js'):null
const store=remote?.store||memoryStore(),accounts=remote?.accounts||createAccounts(store)
const isAdmin=remote?.isAdmin||(async()=>true)
const photos=process.env.TERA_PROJECT?(await import('./club/photos.js')).sendPhoto:null
const admin=process.env.ADMIN_ORIGIN||'https://copa-tera.onrender.com'
const pages='https://copa-tera.pages.dev'
const studioOrigin=origin=>origin===admin||origin===pages
const assets=new Map(['index.html','limoeiro.js','lim-escudo.webp','cartoon.webp','limoeiro.webp','titulares.webp','lineup.css','style.css','viewer.js','wire.js','photos.js','cash.js','pitch.js','crests.js','atmosphere.js','desk.js','motion.js','direct.js','broadcast.css','arcade.css','neo.css','icons.js','teracoin.svg','favicon.svg','favicon.png','chakra-700.woff2','events-overlay.js','goal-phrases.js','portrait.js','stadium.js','art.js','barlow-600.woff2','barlow-700.woff2','barlow-800.woff2','barlow-OFL.txt',...readdirSync(new URL('./public/cartas/',import.meta.url)).map(n=>'cartas/'+n)].map(name=>['/'+name,readFileSync(new URL('./public/'+name,import.meta.url))]))
const compressed=new Map([...assets].map(([path,file])=>[path,gzipSync(file)]))
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0],file=path==='/'?'/index.html':path
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control',path.startsWith('/cartas/')?'public, max-age=86400':'no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; connect-src 'self' wss:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
 // <img> e background não enviam Origin. A foto é pública e não expõe o clube.
 if(path.startsWith('/club/photo/')){
  if(!photos||req.method!=='GET'){res.writeHead(404);return res.end()}
  return photos(res,path.slice(12))
 }
 if(path.startsWith('/club/')){
  const origin=req.headers.origin
  if(!studioOrigin(origin)&&!(process.env.LOCAL_TEST==='1'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))){
   res.writeHead(403);return res.end()
  }
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')
  res.setHeader('Access-Control-Allow-Methods','POST, GET, OPTIONS')
  res.setHeader('Vary','Origin')
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  if(!club){res.writeHead(503);return res.end(JSON.stringify({error:'A organização ainda não ativou o TeraClub.'}))}
  return club(req,res,path,key=>!!rooms.get(key)?.owner,kick)
 }
 if(path==='/healthz')return res.end('ok')
 if(!assets.has(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.woff2')?'font/woff2':(file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8')
 res.setHeader('Vary','Accept-Encoding')
 if(/\bgzip\b/.test(req.headers['accept-encoding']||'')){
  res.setHeader('Content-Encoding','gzip')
  return res.end(compressed.get(file))
 }
 res.end(assets.get(file))
})
const io=new WebSocketServer({server,path:'/live',maxPayload:180224,perMessageDeflate:false})
let serial=0
const rooms=new Map(),valid=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)
function send(ws,msg){
 if(ws?.readyState!==WebSocket.OPEN)return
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
  setTimeout(()=>{const counts=room.burst;room.burst=null;chatBroadcast(room,{type:'burst',counts})},250).unref()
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
 const viewerOrigin=(local||origin===pages||origin==='https://'+req.headers.host)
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
     if(ws.readyState!==WebSocket.OPEN)return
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
    if(!data.active&&ws.directUntil>Date.now()&&room.frame){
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
   if(data.type==='info')room.paused=data.paused
   room[data.type]=msg
   // Only advance a viewer's delta baseline for frames actually sent.
   for(const client of room.viewers){
    if(data.type==='frame'&&!room.paused){
     if(client.bufferedAmount>=4096)continue
     const now=Date.now()
     if(client.directUntil>now&&now-client.backup<(client.encode?600:160))continue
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
  setTimeout(()=>{
   if(rooms.get(id)===room&&!room.owner){
    room.book.close();rooms.delete(id);publish(room,{type:'end'})
    for(const client of room.viewers)client.close(1000)
   }
  },90000).unref()
 })
})
setInterval(()=>{for(const ws of io.clients){
 if(!ws.alive){ws.terminate();continue}
 ws.alive=false;ws.ping()
}},20000).unref()
server.listen(Number(process.env.PORT)||8899,'0.0.0.0',()=>console.log('TERA TV pronta'))

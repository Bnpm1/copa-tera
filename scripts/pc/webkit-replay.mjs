// Linux WebKitGTK with DISPLAY. Generate fixture packets via PC_PACKETS in review.mjs.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomBytes} from 'node:crypto'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const WS=createRequire(new URL('../../tv/package.json',import.meta.url))('ws')
const [cup,,,info,,report]=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const dir=fs.mkdtempSync('tv/.webkit-'),port=19000+Math.floor(Math.random()*5000)
const origin='http://127.0.0.1:'+port
const separate=process.env.WK_SPLIT==='1'
let server,browser,host,engine,page
try{
 fs.cpSync('tv/public',dir+'/public',{recursive:true})
 fs.copyFileSync('tv/wallet.js',dir+'/wallet.js')
 const src=fs.readFileSync('tv/server.js','utf8')
 fs.writeFileSync(dir+'/server.js',src.replace("'0.0.0.0'","'127.0.0.1'").replace(' const path=req.url',` if(req.url.startsWith('/probe/')){console.log(req.url);return res.end('ok')}
 const path=req.url`))
 fs.appendFileSync(dir+'/public/viewer.js',`
const probe=msg=>fetch('/probe/'+encodeURIComponent(msg))
window.onerror=msg=>probe('error '+msg)
window.onunhandledrejection=e=>probe('error '+e.reason)
let stage=0,first,painted=false
const check=()=>probe('error '+[stage,$('#notice').textContent,$('#status').textContent,current?.seq,painted])
if(!${separate})setTimeout(check,18000)
const ctx=$('#screen canvas').getContext('2d')
const fill=ctx.drawImage.bind(ctx)
ctx.drawImage=(...args)=>{painted=true;return fill(...args)}
setInterval(async()=>{
 if(!stage&&!join.disabled){stage=1;nick.value='Teste WK';join.click()}
 if(stage===1&&current?.seq===1&&painted&&$('#phase').textContent==='Replay'){
  stage=2;first=me;painted=false
  if(${separate})setTimeout(check,18000)
  socket.close();await probe('drop')
 }
 if(stage===2&&current?.seq===2&&me==='Teste WK'&&me===first&&painted&&$('#action').textContent==='Retomado'){
  stage=3;socket.addEventListener('message',event=>{
   const d=JSON.parse(event.data)
   if(d.type==='report'&&d.key===${JSON.stringify(report.key)}&&Object.keys(d.clips).length===0){
    stage=4;painted=false;probe('empty')
   }
  })
  socket.send(JSON.stringify({type:'report',key:${JSON.stringify(report.key)}}))
 }
 if(stage===4&&current?.seq===3&&painted&&$('#phase').textContent.includes('tempo')&&$('#message').hidden){
  stage=5;probe('pass')
 }
},100)

`)
 // Start the optional Playwright browser before the host sends the replay.
 // Cold launch is measured separately from the existing network deadline.
 if(process.env.PW_WEBKIT==='1'){
  const start=Date.now()
  engine=await createRequire(import.meta.url)('playwright').webkit.launch()
  page=await engine.newPage()
  page.on('pageerror',e=>console.error(e.message))
  console.log('WebKit',engine.version(),'abertura em ms',Date.now()-start)
 }
 server=spawn(process.execPath,['server.js'],{cwd:dir,env:{...process.env,PORT:port,LOCAL_TEST:1},stdio:['ignore','pipe','inherit']})
 await once(server.stdout,'data')
 host=new WS(origin.replace('http','ws')+'/live',{origin})
 await once(host,'open')
 const send=d=>host.send(JSON.stringify(d))
 send({type:'host',secret:randomBytes(32).toString('hex')})
 const {id}=JSON.parse((await once(host,'message'))[0])
 send(cup);send({...report,clips:{}});send({...info,paused:false})
 const frame=seq=>send({type:'frame',match:info.match,seq,half:2,rotation:0,clock:'67:2'+seq,replay:seq<3,banner:seq<3?'REPLAY':'',action:['','Início','Retomado','Jogo'][seq],owner:-1,xy:Array.from({length:44},(_,i)=>i%2?35+i*10:60+i*20),ball:[340+seq*50,250]})
 frame(1)
 if(!page)browser=spawn(process.env.MINIBROWSER||'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',[origin+'/#'+id],{stdio:'inherit',env:{...process.env,XDG_DATA_HOME:process.cwd()+'/'+dir,XDG_CACHE_HOME:process.cwd()+'/'+dir}})
 await new Promise((resolve,reject)=>{
  if(page)page.goto(origin+'/#'+id).catch(reject)
  const start=Date.now()
  let timeout=setTimeout(()=>reject(Error('Timeout WebKit')),separate?90000:30000)
  server.stdout.on('data',buf=>{
   const msg=decodeURIComponent(String(buf).trim().split('/probe/').at(-1))
   console.log(msg,Date.now()-start,'ms')
   if(separate&&msg==='drop'){
    clearTimeout(timeout)
    timeout=setTimeout(()=>reject(Error('Timeout reconexão')),30000)
   }
   if(msg==='drop')frame(2)
   if(msg==='empty')frame(3)
   if(msg==='pass'){clearTimeout(timeout);resolve()}
   if(msg.startsWith('error')){clearTimeout(timeout);reject(Error(msg))}
  })
 })
}finally{await engine?.close();browser?.kill();host?.terminate();server?.kill();fs.rmSync(dir,{recursive:true,force:true})}

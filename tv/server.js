import {portalNode} from './portal-node.js'
import {attachLive} from './live.js'
import {gzipSync} from 'node:zlib'
import {createAccounts,memoryStore} from './accounts.js'
import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {WebSocketServer} from 'ws'

// The optional authenticated API never receives private saves or match frames.
const club=process.env.TERA_PROJECT?(await import('./club/http.js')).clubHTTP:null
// Sem Firebase, contas e saldos existem só na memória. Serve para teste local.
const remote=process.env.TERA_PROJECT?await import('./club/viewers.js'):null
const store=remote?.store||memoryStore(),accounts=remote?.accounts||createAccounts(store)
const isAdmin=remote?.isAdmin||(async()=>true)
const photos=process.env.TERA_PROJECT?(await import('./club/photos.js')).sendPhoto:null
const admin=process.env.ADMIN_ORIGIN||'https://copa-tera.onrender.com'
const pages='https://projeto-faculdade.pages.dev'
const studioOrigin=origin=>origin===admin||origin===pages||(!proxyOnly&&origin==='https://copa-tera.pages.dev')
const assets=new Map(['index.html','limoeiro.js','lim-escudo.webp','cartoon.webp','limoeiro.webp','titulares.webp','lineup.css','style.css','viewer.js','wire.js','photos.js','cash.js','pitch.js','crests.js','atmosphere.js','desk.js','motion.js','direct.js','broadcast.css','arcade.css','neo.css','icons.js','teracoin.svg','favicon.svg','favicon.png','apple-touch-icon.png','chakra-700.woff2','events-overlay.js','goal-phrases.js','portrait.js','stadium.js','art.js','barlow-600.woff2','barlow-700.woff2','barlow-800.woff2','barlow-OFL.txt',...readdirSync(new URL('./public/cartas/',import.meta.url)).map(n=>'cartas/'+n)].map(name=>['/'+name,readFileSync(new URL('./public/'+name,import.meta.url))]))
const compressed=new Map([...assets].map(([path,file])=>[path,gzipSync(file)]))
const proxyOnly=Boolean(process.env.RENDER || process.env.PI_PROXY)
const fromPages=req=>!proxyOnly || Boolean(process.env.PI_PROXY && req.headers['x-pi-proxy']===process.env.PI_PROXY)
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(proxyOnly && path!=='/healthz' && (!path.startsWith('/club/') || !fromPages(req))){
  res.writeHead(404,{'Cache-Control':'no-store'});return res.end()
 }
 if((process.env.RENDER||process.env.PI_SECRET) && (path==='/'||path==='/__pi'||assets.has(path)))
  return portalNode(req,res,process.env,()=>serve(req,res))
 serve(req,res)
})
function serve(req,res){
 const path=req.url.split('?')[0],file=path==='/'?'/index.html':path
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control','no-store')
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
}
const io=new WebSocketServer({server,path:'/live',verifyClient:({req})=>fromPages(req),maxPayload:180224,perMessageDeflate:false})
const {rooms,kick}=attachLive({io,store,accounts,isAdmin,studioOrigin,pages})
setInterval(()=>{for(const ws of io.clients){
 if(!ws.alive){ws.terminate();continue}
 ws.alive=false;ws.ping()
}},20000).unref()
server.listen(Number(process.env.PORT)||8899,'0.0.0.0',()=>console.log('TERA TV pronta'))

// One-time repair restricted to the original draw and its pre-Cup snapshot.
if (process.env.RENDER && process.env.TERA_PROJECT==='copatera-845ef') {
 const {restart14}=await import('./club/restart-draw.js')
 const {db}=await import('./club/service.js')
 restart14(db).then(status=>console.log('DrawRepair14',status)).catch(e=>console.error('DrawRepair14 failed',e.code||e.name))
}

import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4189,strictPort:true}})
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const p=await b.newPage()
 p.setDefaultTimeout(7000)
 const paths=[]
 await p.route('**/*',async r=>{
  const url=new URL(r.request().url())
  if(url.hostname!=='copa-tera.pages.dev')return r.abort()
  await r.fulfill({response:await r.fetch({url:'http://127.0.0.1:4189'+url.pathname})})
 })
 await p.routeWebSocket('**/live',ws=>{
  paths.push(ws.url())
  ws.onMessage(raw=>{
   if(JSON.parse(raw).type!=='watch')return
   if(paths.length===1)ws.close()
   else ws.send(JSON.stringify({type:'count',count:19}))
  })
 })
 await p.goto('https://copa-tera.pages.dev/tv/#'+'a'.repeat(64))
 await p.fill('#nick','Teste')
 await p.fill('#password','teste123')
 await p.click('#join button[value=create]')
 await p.waitForFunction(()=>document.querySelector('#audience').textContent.includes('19'))
 assert.deepEqual(paths,['wss://tera-tv-tfy4.onrender.com/live','wss://copa-tera.pages.dev/live'])
 console.log('Automatic viewer recovery OK')
}finally{await b.close();server.httpServer.close()}

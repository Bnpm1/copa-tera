import {seconds,measureClocks,byScene} from './clock-difference.mjs'
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
// Run the same friendly on two revisions with: node scripts/tv-clock.mjs clock-1
// Set CLOCK_LOG to a file to retain both raw clock traces.
const seed=process.argv[2]||'clock-1'
const relay=spawn(process.execPath,['tv/server.js'],{env:{...process.env,PORT:9334,LOCAL_TEST:'1',TERA_PROJECT:''}})
const harness=`
 import React from 'react'
 import ReactDOM from 'react-dom/client'
 import App,{initialCareer} from '/src/App.jsx'
 import {withStream,randomStream} from '/src/engine-random.js'
 import '/src/index.css'
 import '/tv/public/broadcast.css'
 import '/tv/public/arcade.css'
 import '/tv/public/neo.css'
 import {liveCards} from '/tv/public/motion.js'
 liveCards()
 // Seed only the disposable match, leaving the production RNG untouched.
 function createEngine(){
  const worker=new Worker('/src/live-engine.js',{type:'module'})
  const send=worker.postMessage.bind(worker)
  worker.postMessage=message=>{
   if(message.options)message={...message,options:{...message.options,seed:${JSON.stringify(seed)}}}
   send(message)
  }
  return worker
 }
 const career={initial:withStream(randomStream('clock-roster'),initialCareer),store:{write:async data=>{window.result=data.friendlies[0]?.score}}}
 ReactDOM.createRoot(document.querySelector('#root')).render(React.createElement(App,{createEngine,career}))
`
let browser,vite
try{
 await once(relay.stdout,'data')
 vite=await createServer({configFile:false,cacheDir:'node_modules/.vite-clock',define:{'import.meta.env.VITE_TERA_API':JSON.stringify('http://127.0.0.1:9334')},server:{hmr:false,host:'127.0.0.1',port:5181},plugins:[{
 name:'friendly',
 resolveId(id){if(id==='/friendly.js')return id},
 load(id){if(id==='/friendly.js')return harness},
 configureServer(server){server.middlewares.use('/fixture',(_,res)=>{
 res.setHeader('Content-Type','text/html')
 res.end(`<!doctype html><div id="root"></div><script type="module" src="/friendly.js"> </script>`)
 })}}],optimizeDeps:{include:['react','react-dom/client']}})
 await vite.listen()
 browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
 const host=await browser.newPage(),tv=await browser.newPage()
 const errors=[]
 for(const p of [host,tv]){
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))})
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 }
 // Timestamp host messages inside the page, in the same time base as samples.
 await host.addInitScript(()=>{
  window.marks=[]
  const send=WebSocket.prototype.send
  WebSocket.prototype.send=function(payload){
   if(this.url.endsWith('/live')&&typeof payload==='string'&&payload.startsWith('{"type":"frame"')){
    const d=JSON.parse(payload)
    marks.push([Date.now(),d.seq,d.party?'Gol':d.replay?'Replay':
     d.banner?.includes('VAR')?'VAR':d.banner==='INTERVALO'?'Intervalo':'Normal'])
   }
   return send.call(this,payload)
  }
 })
 await host.goto(vite.resolvedUrls.local[0]+'fixture')
 const click=name=>host.getByRole('button',{name,exact:true}).first().click()
 await click('Transmitir na TERA TV')
 await click('Criar transmissão')
 const url=await host.getByLabel('Link do espectador').inputValue()
 assert.equal(new URL(url).origin,'http://127.0.0.1:9334')
 await host.keyboard.press('Escape')
 await tv.goto(url)
 await tv.fill('#nick','TVTeste')
 await tv.fill('#password','segredo1')
 await tv.click('#join button[value=create]')
 await tv.locator('#pre').waitFor()
 await host.bringToFront()
 await click('Amistoso')
 await click('Velocidade 4 vezes')
 await click('Rodar Jogo Ao Vivo')
 // Timestamp both DOM clocks in Chromium to avoid counting Playwright latency.
 for(const [page,selector] of [[host,'[aria-label="Relógio da partida"]'],[tv,'#clock']]){
  await page.evaluate(selector=>{
   window.samples=[]
   function sample(){
    const el=document.querySelector(selector),value=el?.textContent,period=Number(el?.dataset.period||0)
    if(value!==samples.at(-1)?.[1]||period!==samples.at(-1)?.[2])samples.push([Date.now(),value,period])
    requestAnimationFrame(sample)
   }
   sample()
  },selector)
 }
 await click('Pular')
 const progress=setInterval(async()=>console.log(await tv.locator("#clock").textContent().catch(()=>"")),30000);progress.unref()
 await tv.waitForFunction(()=>document.querySelector('#speed').textContent==='4×')
 if(process.env.CLOCK_CAPTURE){
  await tv.waitForFunction(()=>document.querySelector('#clock').textContent.startsWith('04:'))
  for(const [p,label] of [[host,'host'],[tv,'tv']]){
   await p.screenshot({path:process.env.CLOCK_CAPTURE+'-'+label+'.jpg',fullPage:true})
  }
 }
 await tv.waitForFunction(()=>document.querySelector('#speed').textContent==='Fim de jogo',null,{timeout:360000})
 await host.waitForFunction(()=>window.result)
 clearInterval(progress)
 const marks=await host.evaluate(()=>window.marks)
 const score=await host.evaluate(()=>window.result.join(' : '))
 const viewerScore=await tv.locator('#score').textContent()
 const [a,b]=await Promise.all([host,tv].map(p=>p.evaluate(()=>window.samples)))
 if(process.env.CLOCK_LOG)await writeFile(process.env.CLOCK_LOG,JSON.stringify({seed,score,a,b,marks}))
 const {diffs,metrics}=measureClocks(a,b)
 console.log({seed,score,viewerScore,...metrics,scenes:byScene(diffs,marks)})
 assert.ok(metrics.transitions.some(t=>t.period===2&&t.viewerDelayMs!=null))
 assert.deepEqual(errors,[])
 assert.equal(viewerScore,score)
 assert.ok(diffs.length>100 && diffs.some(d=>seconds(d.left)>=89*60))
} finally {await browser?.close();await vite?.close();relay.kill()}

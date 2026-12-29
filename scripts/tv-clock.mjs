import {createServer} from 'vite'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const relay=spawn(process.execPath,['tv/server.js'],{env:{...process.env,PORT:9334,LOCAL_TEST:'1',TERA_PROJECT:''}})
const harness=`
 import React from 'react'
 import ReactDOM from 'react-dom/client'
 import App,{initialCareer} from '/src/App.jsx'
 import '/src/index.css'
 ReactDOM.createRoot(document.querySelector('#root')).render(React.createElement(App,{createEngine:()=>new Worker('/src/live-engine.js',{type:'module'}),career:{initial:initialCareer(),store:{write:async data=>{window.result=data.friendlies[0]?.score}}}}))
`
let browser,vite
try{
 await once(relay.stdout,'data')
 vite=await createServer({configFile:false,cacheDir:'node_modules/.vite-clock',define:{'import.meta.env.VITE_TERA_API':JSON.stringify('http://127.0.0.1:9334')},server:{host:'127.0.0.1',port:5181},plugins:[{
 name:'friendly',
 resolveId(id){if(id==='/friendly.js')return id},
 load(id){if(id==='/friendly.js')return harness},
 configureServer(server){server.middlewares.use('/fixture',(_,res)=>{
 res.setHeader('Content-Type','text/html')
 res.end(`<div id="root"></div><script type="module" src="/friendly.js"> </script>`)
 })}}],optimizeDeps:{include:['react','react-dom/client']}})
 await vite.listen()
 browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
 const host=await browser.newPage(),tv=await browser.newPage()
 for(const p of [host,tv]){
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>console.error(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))})
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 }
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
    const value=document.querySelector(selector)?.textContent
    if(value!==samples.at(-1)?.[1])samples.push([Date.now(),value])
    requestAnimationFrame(sample)
   }
   sample()
  },selector)
 }
 await click('Pular')
 const progress=setInterval(async()=>console.log(await tv.locator("#clock").textContent().catch(()=>"")),30000);progress.unref()
 await tv.waitForFunction(()=>document.querySelector('#speed').textContent==='4×')
 await tv.waitForFunction(()=>document.querySelector('#speed').textContent==='Fim de jogo',null,{timeout:360000})
 await host.waitForFunction(()=>window.result)
 clearInterval(progress)
 const score=await host.evaluate(()=>window.result.join(' : '))
 assert.equal(await tv.locator('#score').textContent(),score)
 const [a,b]=await Promise.all([host,tv].map(p=>p.evaluate(()=>window.samples)))
 const seconds=s=>s.split(/[+:]/).map(Number).reduce((a,b,i,arr)=>a+b*(i===arr.length-1?1:60),0)
 const diffs=[]
 let x=0,y=0
 for(let t=Math.max(a[0][0],b[0][0]);t<Math.min(a.at(-1)[0],b.at(-1)[0]);t+=100){
  while(a[x+1]?.[0]<=t)x++
  while(b[y+1]?.[0]<=t)y++
  const left=a[x][1],right=b[y][1]
  if(left?.includes(':')&&right?.includes(':'))diffs.push({delta:Math.abs(seconds(left)-seconds(right)),left,right})
 }
 diffs.sort((a,b)=>a.delta-b.delta)
 console.log({score,samples:diffs.length,p95:diffs[Math.floor(diffs.length*.95)].delta,max:diffs.at(-1)})
 assert.ok(diffs.length>100 && diffs.some(d=>seconds(d.left)>=89*60))
} finally {await browser?.close();await vite?.close();relay.kill()}

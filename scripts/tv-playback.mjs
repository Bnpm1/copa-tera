// Real React highlights, local in-memory relay and Chromium viewer. No cloud credentials.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const relay=spawn(process.execPath,['tv/server.js'],{env:{...process.env,PORT:9328,LOCAL_TEST:'1',TERA_PROJECT:''}})
const origin='http://127.0.0.1:9328'
let browser,vite
try{
 await once(relay.stdout,'data')
 vite=await createServer({configFile:false,server:{host:'127.0.0.1',port:5179},plugins:[{
  name:'highlights-test',enforce:'pre',
  transform(code,id){if(id.endsWith('/src/App.jsx'))return code+'\nexport {Highlights,studioInfo,cupShirts}'},
  configureServer(server){server.middlewares.use('/fixture',(_,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end(`<div id="root"></div><script type="module" src="/harness.js"></script>`)
  })},
  resolveId(id){if(id==='/harness.js')return id},
  load(id){if(id==='/harness.js')return `
   import React from 'react'
   import {createRoot} from 'react-dom/client'
   import {Highlights,initialCareer,planLiveMatch,studioInfo,cupShirts} from '/src/App.jsx'
   import {assignShirt} from '/tv/club/shirts.js'
   const teams=initialCareer().teams
   const frozen=teams.find(t=>t.id==='TTS'),away=teams.find(t=>t.id!=='TTS')
   const official={...frozen,crestData:'new-crest',formation:'3-4-3',shirtNumbers:assignShirt(frozen,'TTS-2',99)}
   const [home]=cupShirts([frozen],[official])
   if(home.crestData!=='new-crest'||home.formation!==frozen.formation||home.players!==frozen.players)throw Error('Frozen roster identity')
   if(cupShirts([home],[{id:frozen.id,crestData:null}])[0].crestData!==null)throw Error('Crest reset')
   if(home.players!==frozen.players||home.shirtNumbers['TTS-2']!==99)throw Error('Frozen roster')
   if(cupShirts([frozen],[{...frozen,shirtNumbers:{other:44}}])[0]!==frozen)throw Error('Wrong roster')
   const {result:r,timeline}=planLiveMatch(home,away,{id:'match',draw:true,drama:false})
   const session={result:r,timeline,home,away,mode:'cup',kind:'cup'}
   window.live=studioInfo({...session,home:frozen},0,false,1)
   window.updated=studioInfo(session,0,false,1)
   window.end=studioInfo({...session,done:true},0,false,1)
   window.radarState={}
   createRoot(document.querySelector('#root')).render(React.createElement(Highlights,{r,home,away,timeline,radarState:window.radarState}))
  `}
 }]})
 await vite.listen()
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 const host=await browser.newPage(),page=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[]
 for(const p of [page,host]){
  await p.addInitScript(()=>{
   window.digits=[]
   const fill=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(value,...args){
    if(this.canvas.width===96&&this.canvas.height===96)window.digits.push(String(value))
    return fill.call(this,value,...args)
   }
  })
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
  await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 }
 await host.goto(vite.resolvedUrls.local[0]+'fixture',{timeout:60000})
 await host.locator('.film-strip button').first().waitFor()
 assert.equal(await host.evaluate(()=>!!window.radarState.review),false)
  // Inject an unordered feed to control packet loss. Keep the real WebSocket relay.
 await page.route('**/direct.js',route=>route.fulfill({contentType:'text/javascript',body:`
  export function directLink(signal,receive){
   window.receiveDirect=receive
   return {accept(){},close(){}}
  }`}))
 await page.addInitScript(()=>{
  window.acks=[]
  window.WebSocket=class extends WebSocket{
   send(msg){
    const d=JSON.parse(msg)
    if(d.type==='direct')window.acks.push(d.active)
    super.send(msg)
   }
  }
 })
 const id=await host.evaluate(url=>new Promise(resolve=>{
  const ws=new WebSocket(url.replace('http','ws')+'/live')
  window.send=d=>ws.send(JSON.stringify(d))
  ws.onopen=()=>send({type:'host',secret:'a'.repeat(64)})
  ws.onmessage=e=>{
   const d=JSON.parse(e.data)
   if(d.type==='peer')send({type:'rtc',peer:d.peer,signal:{}})
   if(d.type==='ready'){
    send({type:'cup',games:[],edition:1})
    send(live)
    resolve(d.id)
   }
  }
 }),origin)
 await page.goto(origin+'/#'+id)
 await page.fill('#nick','TVTeste')
 await page.fill('#password','segredo1')
 await page.click('#join button[value=create]')
 await page.locator('#screen').waitFor()
 // Heavy stats panels are built on demand. Switching back preserves the field.
 assert.equal(await page.locator('#stats .stat-top').count(),0)
 await page.click('nav [data-view="stats"]')
 await page.locator('#stats .stat-top').waitFor()
 await page.click('nav [data-view="live"]')
 await page.locator('#screen').waitFor()
 await host.evaluate(()=>{
  const clocks={
   1:{sync:{seconds:2699.95,rate:60,until:2700}},
   4:{period:2,sync:{seconds:2759,until:2760,rate:60,ahead:[100,300,500,900,1200,1500,1800,2100]}}
  }
  window.frame=(seq,replay=false,banner='',pose={})=>send({type:'frame',seq,banner,match:live.match,step:0,half:1,clock:'01:00',...clocks[seq],action:'Teste',replay,
   xy:Array.from({length:44},(_,i)=>50+i*10),ball:[500,250],owner:-1,...pose})
  frame(1,false,'VAR • EM ANÁLISE')
 })
 await page.getByText('1º tempo',{exact:true}).first().waitFor()
 await page.locator('#message.review-check').waitFor({timeout:5000})
 assert.equal(await page.locator('#message').textContent(),'VAR • EM ANÁLISE')
 await page.waitForTimeout(300)
 assert.equal(await page.locator('#clock').textContent(),'45:00')
 if(process.env.CAPTURE)await page.screenshot({path:'/tmp/tv390.png'})
 await page.waitForFunction(()=>window.digits.includes('3'))
 assert.equal(await page.evaluate(()=>window.digits.includes('99')),false)
 await host.evaluate(()=>send(updated))
 await page.locator('.squads p').filter({hasText:/^99 ·/}).waitFor({state:'attached'})
 await page.waitForFunction(()=>!!window.receiveDirect)
 const match=await host.evaluate(()=>live.match)
 await page.evaluate(match=>{
  const packet={type:'frame',seq:2,match,step:0,half:1,clock:'01:02',action:'Direto',xy:Array(44).fill(100),ball:[500,250],owner:-1}
  window.receiveDirect(packet)
  window.duplicates=setInterval(()=>window.receiveDirect(packet),20)
 },match)
 await page.waitForFunction(()=>window.acks.includes(true))
 await host.evaluate(()=>frame(3))
 await page.waitForFunction(()=>window.acks.includes(false))
 await page.evaluate(()=>clearInterval(window.duplicates))
 await host.evaluate(()=>frame(4))
 await page.waitForFunction(()=>document.querySelector('#action').textContent==='Teste')
 // Do not stop at 46:00 or advance more than five seconds without a fresh frame.
 await page.waitForFunction(()=>document.querySelector('#clock').textContent==='46:04',null,{timeout:3000})
 await page.waitForTimeout(400)
 assert.equal(await page.locator('#clock').textContent(),'46:04')
 await page.waitForFunction(()=>window.digits.includes('99'),null,{timeout:2000})
 // Simultaneous cues must survive the same displayed minute on the relay.
 for(const [id,type,title] of [[1001,'shot','PRA FORA!'],[1002,'aura','Aura ativada'],[1003,'spectacular','DEFESAÇA!']]){
  await host.evaluate(({id,type})=>{
   const name=updated.teams[0].players[1].name
   send({...updated,lines:[{id,type:type==='spectacular'?'save':type,spectacular:type==='spectacular',name,side:0,minute:'2′',text:type}]})
  },{id,type})
  await page.locator('.event-notice.'+type+' strong').filter({hasText:title}).waitFor()
  if(type==='aura'){
   await page.waitForTimeout(320)
   const box=await page.locator('.event-notice.aura').boundingBox()
   const field=await page.locator('.event-layer:visible').first().boundingBox()
   assert.ok(box.x>field.x+field.width*.55&&box.y<field.y+field.height*.1)
  }
 }
 console.log('Chute para fora, aura e defesaça na TV OK')
 // Render the added live poses on the spectator canvas through the real relay.
 const scenes=[
  {technique:'bicicleta',flight:[55,60,9,-1,null,0,31,1,-1,'shot']},
  {save:{part:'ponta dos dedos',spectacular:true},flight:[55,60,12,-1,null,0,85,1,11,'shot']},
  {reaction:{side:0,number:1,progress:.5},missed:true},
  ...['A','B','C'].map(scorer=>({party:{side:0,number:1,level:'GOL',scorer,progress:.6},ball:[983,275]}))
 ]
 for(const [index,scene] of scenes.entries()){
  const action='Cena '+index
  await host.evaluate(({index,action,scene})=>frame(5+index,index===1,'',{...scene,action}),{index,action,scene})
  await page.waitForFunction(a=>document.querySelector('#action').textContent===a,action,{timeout:4000})
  await page.waitForTimeout(90)
 }
 await host.evaluate(()=>frame(11))
 await page.waitForFunction(()=>document.querySelector('#action').textContent==='Teste')
 console.log('Viewer shirt 3 → 99 OK')
 console.log('Simulated direct loss to WebSocket OK')
 await page.click('#expand-field')
 await page.waitForSelector('#screen.expanded')
 for(const [width,height] of [[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(180)
  const box=await page.locator('#screen .field canvas').boundingBox()
  console.log(width,height,box)
  assert.ok(Math.abs(box.width/box.height-20/11)<.02&&box.width>Math.min(width,height*20/11)*.95&&box.y>=-1&&box.x>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1)
 }
 await page.click('#expand-field')
 await page.waitForSelector('#screen.expanded',{state:'detached'})
 await page.evaluate(()=>{
  const capture=HTMLCanvasElement.prototype.captureStream
  HTMLCanvasElement.prototype.captureStream=function(...args){window.miniCanvas=this;return capture.apply(this,args)}
 })
 await page.click("#pip")
 await page.waitForSelector("#pip[aria-pressed=true]")
 if(await page.evaluate(()=>!!document.pictureInPictureElement)){
  assert.ok(await page.evaluate(()=>{
   const mini=window.miniCanvas
   if(!mini||mini===document.querySelector('#screen canvas'))return false
   const pixel=mini.getContext('2d').getImageData(23*mini.width/1000,42*mini.width/1000,1,1).data
   return pixel[1]>210&&pixel[2]>230
  }))
 }
 console.log("Native PiP",await page.evaluate(()=>!!document.pictureInPictureElement))
 await page.click("#pip")
 await page.waitForSelector("#pip[aria-pressed=false]")
 await page.evaluate(()=>{document.querySelector('#screen').requestFullscreen=undefined})
 await page.click('#expand-field')
 await page.waitForSelector('body.field-only')
 await page.keyboard.press('Escape')
 await page.waitForSelector('body.field-only',{state:'detached'})
 await page.evaluate(()=>Object.defineProperty(document,'pictureInPictureEnabled',{value:false,configurable:true}))
 await page.click('#pip')
 await page.waitForSelector('body.mini-field')
 assert.equal(await page.locator('#bug').evaluate(el=>getComputedStyle(el).opacity),'1')
 await host.evaluate(()=>send(end))
 await page.waitForSelector('#message.full-time')
 assert.equal(await page.locator('body.mini-field').count(),0)
 await host.bringToFront()
 await host.getByLabel('Velocidade do replay').selectOption('2')
 await Promise.all([
  host.waitForFunction(()=>Boolean(window.radarState.review?.current?.tv),null,{polling:25}),
  host.locator('.film-strip button').first().click()
 ])
 await host.evaluate(()=>{send({...end,finished:false,review:true});frame(16,true)})
 await page.waitForSelector('#screen.on-replay')
 await host.waitForFunction(()=>window.digits.includes('99'))
 await host.waitForFunction(()=>!window.radarState.review)
 await page.bringToFront()
 await host.evaluate(()=>send(end))
 await page.waitForSelector('#message.full-time')
 assert.equal(await page.locator('#screen.on-replay').count(),0)
 assert.deepEqual(errors,[])
 console.log('Full screen, mini player and replay lifecycle OK')
}finally{relay.kill();await browser?.close();await vite?.close()}

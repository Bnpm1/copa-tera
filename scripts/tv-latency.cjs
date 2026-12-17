// Same-machine benchmark only. Timestamp the WebSocket send and the
// interpolated frame at canvas draw, excluding display scanout.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const host=await browser.newPage(),viewer=await browser.newPage({viewport:{width:390,height:844}})
  await host.addInitScript(()=>{
   const send=WebSocket.prototype.send
   WebSocket.prototype.send=function(text){
    if(typeof text==='string'&&text.startsWith('{"type":"frame"')){
     text=text.slice(0,-1)+',"bench":'+Date.now()+'}'
    }
    return send.call(this,text)
   }
  })
  await viewer.route('**/viewer.js',async route=>{
   const response=await route.fetch()
   const source=(await response.text()).replace(" texture=m.pitchTexture",`
    if(previous.bench&&pose.bench&&!info.paused){
     (window.samples??=[]).push(Date.now()-mix(previous.bench,pose.bench))
    }
    texture=m.pitchTexture`)
   await route.fulfill({response,body:source})
  })
  const click=name=>host.getByRole('button',{name,exact:true}).first().click()
  await host.goto('http://127.0.0.1:5173/')
  await click('Transmitir na TERA TV');await click('Criar transmissão')
  const url=await host.getByLabel('Link do espectador').inputValue()
  await host.keyboard.press('Escape')
  await viewer.goto(url);await viewer.locator('#nick').fill('Teste');await viewer.locator('#join button').click()
  await click('Criar campeonato')
  await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  await click('Rodar Jogo Ao Vivo');await viewer.getByText('Titulares em campo').waitFor();await click('Pular')
  await viewer.waitForFunction(()=>window.samples?.length>60)
  await viewer.evaluate(()=>window.samples=[])
  await viewer.waitForTimeout(8000)
  const times=await viewer.evaluate(()=>window.samples)
  times.sort((a,b)=>a-b)
  console.log({n:times.length,median:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]})
  assert.ok(times.length>60)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

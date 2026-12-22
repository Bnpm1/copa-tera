// Same-machine benchmark only. Timestamp the WebSocket send and the
// interpolated frame at canvas draw, excluding display scanout.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const host=await browser.newPage(),viewer=await browser.newPage({viewport:{width:1366,height:768}})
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
   // Drop application frames, reorder others and introduce one short blackout.
   const impaired=source.replace("if(d.type==='frame')frame(d)", `if(d.type==='frame'){
    const i=window.incoming=(window.incoming||0)+1
    if(i%10===0||i>=80&&i<95)window.drops=(window.drops||0)+1
    else setTimeout(()=>frame(d),[0,16,72,29,5][i%5])
   }`)
   if(process.env.IMPAIRED)assert.notEqual(source,impaired)
   await route.fulfill({response,body:process.env.IMPAIRED?impaired:source})
  })
  const click=name=>host.getByRole('button',{name,exact:true}).first().click()
  await host.goto('http://127.0.0.1:5173/')
  await click('Transmitir na TERA TV');await click('Criar transmissão')
  const url=await host.getByLabel('Link do espectador').inputValue()
  await host.keyboard.press('Escape')
  await viewer.goto(url);await viewer.locator('#nick').fill('Teste');await viewer.locator('#password').fill('segredo1');await viewer.locator('#join button[value=create]').click()
  await click('Criar campeonato')
  await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  await click('Rodar Jogo Ao Vivo');await viewer.getByText('Titulares em campo').waitFor();await click('Pular')
  await viewer.waitForFunction(()=>window.samples?.length>60)
  await viewer.evaluate(()=>window.samples=[])
  await viewer.waitForTimeout(8000)
  const times=await viewer.evaluate(()=>window.samples)
  if(process.env.IMPAIRED){
   const metrics=await viewer.evaluate(()=>({incoming:window.incoming,drops:window.drops,latest:window.samples.slice(-30)}))
   assert.ok(metrics.incoming>115&&metrics.drops>=20)
   assert.ok(metrics.latest.every(x=>Number.isFinite(x)&&x<500),'A imagem não se recuperou')
   console.log({incoming:metrics.incoming,drops:metrics.drops})
  }
  times.sort((a,b)=>a-b)
  console.log({n:times.length,median:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)]})
  assert.ok(times.length>60)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

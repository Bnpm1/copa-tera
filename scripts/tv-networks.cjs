// Poll through Playwright without evaluating strings in a CSP-protected viewer.
async function until(page,predicate,arg){
 const end=Date.now()+30000
 do{
  if(await page.evaluate(predicate,arg))return
  await page.waitForTimeout(90)
 }while(Date.now()<end)
 throw Error('Condição não atingida: '+predicate)
}
// Two isolated browser contexts on one server. Delay is simulated on WebSocket delivery.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const host=await browser.newPage({viewport:{width:1366,height:768}})
  const click=name=>host.getByRole('button',{name,exact:true}).first().click()
  await (await import('./pc/carreira-local.mjs')).abrirCarreira(host,process.env.COPA_URL||'http://127.0.0.1:5173/')
  await click('Transmitir na TERA TV')
  await click('Criar transmissão')
  const url=await host.getByLabel('Link do espectador').inputValue()
  await host.keyboard.press('Escape')
  const watchers=await Promise.all([15,185].map(async delay=>{
   const page=await browser.newPage()
   const stats={delay,frames:0,connections:0}
   await page.routeWebSocket('**/live',client=>{
    const server=client.connectToServer()
    stats.connections++
    server.onMessage(message=>{
     const frame=JSON.parse(message).type==='frame'
     if(frame)stats.frames++
     setTimeout(()=>{try{client.send(message)}catch{}},delay)
    })
    stats.disconnect=()=>{server.close();client.close()}
   })
   await page.goto(url)
   await page.locator('#nick').fill('Rede'+delay);await page.locator('#password').fill('segredo1')
   await page.locator('#join button[value=create]').click()
   return {stats,page}
  }))
  await click('Criar campeonato')
  await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  await click('Rodar Jogo Ao Vivo')
  await Promise.all(watchers.map(({page})=>page.getByText('Titulares em campo').waitFor()))
  await click('Pular')
  await Promise.all(watchers.map(({page})=>until(page,()=>document.querySelector('#phase').textContent==='1º tempo')))
  const slow=watchers[1].stats
  const before=slow.frames
  slow.disconnect()
  await host.waitForTimeout(5500)
  assert.ok(slow.connections>=2&&slow.frames>before+2,'No frames after reconnect')
  await click('Pausar')
  const times=await Promise.all(watchers.map(async ({page})=>{
   await page.getByText('PAUSADO',{exact:true}).waitFor()
   return page.locator('#clock').innerText()
  }))
  assert.equal(times[0],times[1])
  console.log(JSON.stringify({watchers:watchers.map(w=>w.stats),times}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

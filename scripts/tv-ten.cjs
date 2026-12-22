// Ten viewer pages on one temporary invitation. Run with the two dev servers.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[]
  const page=async width=>{
   const p=await browser.newPage({viewport:{width,height:920}})
   p.setDefaultTimeout(90000)
   p.on('pageerror',e=>errors.push(e.message))
   // Disconnect only the test socket, leaving the document in place.
   await p.addInitScript(()=>{
    const Native=window.WebSocket
    window.WebSocket=class extends Native{
     constructor(...args){super(...args);window.disconnectTest=()=>this.close()}
    }
   })
   return p
  }
  const host=await page(1366),click=name=>host.getByRole('button',{name,exact:true}).first().click()
  await (await import('./pc/carreira-local.mjs')).abrirCarreira(host,process.env.COPA_URL||'http://127.0.0.1:5173/')
  await click('Transmitir na TERA TV');await click('Criar transmissão')
  const url=await host.getByLabel('Link do espectador').inputValue()
  await host.keyboard.press('Escape')
  await click('Criar campeonato')
  await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  console.log('Canal aberto')
  const rows=Array.from({length:10},()=>({frames:0,bytes:0,connections:0,party:0,replay:0}))
  const pages=await Promise.all(rows.map(async(row,i)=>{
   const p=await page(i===1?390:1280)
   p.on('websocket',s=>{
    row.connections++
    s.on('framereceived',({payload})=>{
     row.bytes+=Buffer.byteLength(payload)
     const d=JSON.parse(payload)
     if(d.type==='frame'){
      row.frames++;if(d.party)row.party++;if(d.replay)row.replay++
     }
    })
   })
   await p.goto(url)
   await p.getByLabel('Nick',{exact:true}).fill('Torcedor'+i);await p.locator('#password').fill('segredo1')
   await p.locator('#join button[value=create]').click()
   await p.locator('#waiting img').first().waitFor()
   return p
  }))
  const all=fn=>Promise.all(pages.map(fn))
  const online=()=>all(p=>p.getByText('10 online',{exact:true}).waitFor())
  await online();console.log('10 online',new Date().toISOString())
  const a=pages[0],b=pages[1]
  await click('Rodar Jogo Ao Vivo')
  await all(p=>p.locator('#intro .wave-ticket').first().waitFor())
  await a.waitForTimeout(1000);await a.screenshot({path:'/tmp/abertura.png'})
  await a.getByRole('button',{name:'Torcida'}).click()
  assert.equal(await a.locator('#crowd').getAttribute('aria-pressed'),'true')
  await click('Pular')
  await all(p=>p.locator('#phase').filter({hasText:'1º tempo'}).waitFor())
  const start=Date.now()
  await a.waitForTimeout(6500)
  await click('Pausar')
  await all(p=>p.getByText('PAUSADO',{exact:true}).waitFor())
  const clock=await host.getByLabel('Relógio da partida').first().innerText()
  await all(p=>p.waitForFunction(t=>document.querySelector('#clock').textContent===t,clock))
  console.log('Pausa sincronizada',clock)
  const lostViewer=b.waitForEvent('websocket')
  await b.evaluate(()=>window.disconnectTest())
  await lostViewer
  await online()
  await b.getByText('PAUSADO',{exact:true}).waitFor()
  assert.equal(await b.locator('#clock').innerText(),clock)
  console.log('Espectador reconectado')
  const framesBefore=rows.map(r=>r.frames)
  const lostHost=host.waitForEvent('websocket')
  await host.evaluate(()=>window.disconnectTest())
  await lostHost
  for(let i=0;i<120&&rows.some((r,j)=>r.frames===framesBefore[j]);i++)await a.waitForTimeout(100)
  console.log('Após a queda',await all(p=>p.locator('#status').innerText()),rows.map(r=>r.frames))
  assert.ok(rows.every((r,j)=>r.frames>framesBefore[j]))
  await all(p=>p.getByText('PAUSADO',{exact:true}).waitFor())
  await online();console.log('Organizador reconectado')
  await click('Continuar')
  await a.waitForTimeout(2000)
  await a.screenshot({path:'/tmp/partida.png'})
  await b.screenshot({path:'/tmp/celular.png'})
  await click('Velocidade 4 vezes')
  void Promise.all(['celebrating','replay'].map(async name=>{
   try{await a.locator('#message.'+name+':visible').first().waitFor({timeout:145000})
    await a.waitForTimeout(350);await a.screenshot({path:'/tmp/'+name+'.png'})
   }catch{}
  }))
  await all(p=>p.locator('#next.break-card').waitFor({timeout:230000}))
  const seconds=(Date.now()-start)/1000
  console.log('Fim',seconds,'s',JSON.stringify(rows))
  await online()
  const result=await a.locator('#score').innerText()
  await all(async p=>{assert.equal(p.url(),url);assert.equal(await p.locator('#score').innerText(),result)})
  assert.ok(rows.every((r,i)=>r.frames>100&&r.connections===(i===1?2:1)))
  await a.screenshot({path:'/tmp/intervalo.png',fullPage:true})
  await a.getByText('Estatísticas',{exact:true}).click()
  await a.screenshot({path:'/tmp/dados.png'})
  await a.getByText('Transmissão',{exact:true}).click()
  await click('Iniciar próximo jogo')
  await all(p=>p.locator('#g2.live').waitFor({state:'attached'}))
  console.log('Segundo jogo',result,'erros',errors)
  assert.deepEqual(errors,[])
  await click('Transmitir na TERA TV');await click('Encerrar canal')
  await all(p=>p.getByText(/Transmissão encerrada pelo/).waitFor())
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

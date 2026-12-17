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
   return p
  }
  const host=await page(1366),click=name=>host.getByRole('button',{name,exact:true}).first().click()
  await host.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
  await click('Transmitir na TERA TV');await click('Criar transmissão')
  const url=await host.getByLabel('Link do espectador').inputValue()
  await host.keyboard.press('Escape')
  await host.locator('select').filter({has:host.locator('option[value=tenDouble]')}).selectOption('league')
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
      const now=Date.now();if(row.last)row.gap=Math.max(row.gap||0,now-row.last);row.last=now;row.frames++;if(d.party)row.party++;if(d.replay)row.replay++
     }
    })
   })
   await p.goto(url)
   await p.locator('#waiting img').first().waitFor()
   return p
  }))
  const all=fn=>Promise.all(pages.map(fn))
  const online=()=>all(p=>p.getByText('10 online',{exact:true}).waitFor())
  await online();console.log('10 online',new Date().toISOString())
  const start=Date.now(),limit=Number(process.env.DURATION||7200)*1000
  let match=0,last=0,previous=0
  await click('Rodar Jogo Ao Vivo')
  while(Date.now()-start<limit){
   const skip=host.getByRole('button',{name:'Pular',exact:true}).first()
   const next=host.getByRole('button',{name:'Iniciar próximo jogo',exact:true}).first()
   if(await skip.isVisible()){await skip.click();match++}
   else if(await next.isVisible())await next.click()
   const now=Date.now()
   if(now-last>=30000){
    const sample=await all(async p=>p.evaluate(()=>[document.querySelector('#audience').textContent,document.querySelector('#clock').textContent,document.querySelector('#status').textContent]))
    const frames=rows.map(x=>x.frames)
    const min=Math.min(...frames)
    console.log(JSON.stringify({at:new Date().toISOString(),elapsed:(now-start)/1000,match,min,max:Math.max(...frames),connections:rows.reduce((n,r)=>n+r.connections,0),screens:[...new Set(sample.map(x=>x.join('/')))],errors:errors.length}))
    if(previous&&min===previous)console.warn('Sem avanço em 30 segundos')
    previous=min;last=now
   }
   await host.waitForTimeout(1000)
  }
  console.log('Fim',JSON.stringify({seconds:(Date.now()-start)/1000,match,rows,errors}))
  await online()
  await click('Transmitir na TERA TV');await click('Encerrar canal')
  await all(p=>p.getByText(/Transmissão encerrada pelo/).waitFor())
  assert.ok(rows.every(r=>r.frames>0))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

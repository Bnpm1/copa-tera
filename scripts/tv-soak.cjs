// Ten viewer pages on one temporary invitation. Run with the two dev servers.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 // Default smoke test. Opt in to a real two-hour run with DURATION=7200.
 const duration=Number(process.env.DURATION||65)
 assert.ok(Number.isFinite(duration)&&duration>0,'Duração inválida em segundos')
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
  const matches=new Set()
  const rows=Array.from({length:10},()=>({frames:0,bytes:0,connections:0,gap:0,first:0,party:0,replay:0}))
  const pages=await Promise.all(rows.map(async(row,i)=>{
   const p=await page(i===1?390:1280)
   p.on('websocket',s=>{
    row.connections++
    s.on('framereceived',({payload})=>{
     row.bytes+=Buffer.byteLength(payload)
     const d=JSON.parse(payload)
     if(d.type==='frame'){
      if(d.match)matches.add(d.match)
      const now=Date.now();row.first||=now;if(row.last)row.gap=Math.max(row.gap||0,now-row.last);row.last=now;row.frames++;if(d.party)row.party++;if(d.replay)row.replay++
     }
    })
   })
   await p.goto(url)
   await p.getByLabel('Nick',{exact:true}).fill('Torcedor'+i)
   await p.locator('#join button').click()
   await p.locator('#waiting img').first().waitFor()
   return p
  }))
  const all=fn=>Promise.all(pages.map(fn))
  const online=()=>all(p=>p.getByText('10 online',{exact:true}).waitFor())
  await online();console.log('10 online',new Date().toISOString())
  const start=Date.now(),limit=duration*1000
  let match=0,last=0,offline=0,samples=0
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
    samples++
    if(sample.some(([count])=>count!=='10 online'))offline++
    console.log(JSON.stringify({at:new Date().toISOString(),elapsed:(now-start)/1000,match,min,max:Math.max(...frames),connections:rows.reduce((n,r)=>n+r.connections,0),screens:[...new Set(sample.map(x=>x.join('/')))],errors:errors.length}))
    last=now
   }
   await host.waitForTimeout(1000)
  }
  const end=Date.now()
  // Freeze metrics before closing the invitation. Include initial and final silence.
  const viewers=rows.map(({first,last,...row})=>({...row,
   gap:Math.max(row.gap,first?first-start:end-start,end-(last||start))
  }))
  const report={seconds:(end-start)/1000,requested:duration,match,distinct:matches.size,samples,offline,rows:viewers,errors:errors.length}
  await online()
  await click('Transmitir na TERA TV');await click('Encerrar canal')
  await all(p=>p.getByText(/Transmissão encerrada pelo/).waitFor())
  report.errors=errors.length
  console.log('Fim',JSON.stringify(report))
  assert.equal(offline,0,'Amostras com menos de dez espectadores')
  for(const [i,row] of viewers.entries()){
   assert.ok(row.frames>0,'Sem quadros na tela '+(i+1))
   assert.equal(row.connections,1,'Reconexão na tela '+(i+1))
   assert.ok(row.gap<30000,'Pausa de 30 s ou mais na tela '+(i+1))
  }
  if(duration>=7200)assert.ok(matches.size>=2,'A transmissão não avançou à segunda partida')
  assert.deepEqual(errors,[])
  console.log('TV OK · '+(duration>=7200?'teste prolongado':'teste curto')+' · canal encerrado nas dez telas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

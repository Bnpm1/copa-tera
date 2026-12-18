// On an isolated local championship, switch speeds without resetting play.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const drama of [false,true]){
   const page=await browser.newPage({viewport:{width:1366,height:768}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const click=name=>page.getByRole('button',{name,exact:true}).first().click()
   await page.goto('http://127.0.0.1:5173/')
   await click('Criar campeonato')
   await page.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
   const toggle=page.getByRole('button',{name:/Drama Imprevisível/}).first()
   if((await toggle.innerText()).includes('ON')!==drama)await toggle.click()
   await click('Rodar Jogo Ao Vivo')
   await click('Pular')
   const bar=page.locator('.ft-rates:visible').first()
   await bar.waitFor()
   assert.equal((await bar.locator('small').textContent()).trim(),drama?'Drama':'Normal')
   const clock=page.getByLabel('Relógio da partida').first()
   for(const rate of ['0,5×','1×','2×','4×']){
    const btn=bar.getByRole('button',{name:rate,exact:true})
    await btn.click()
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    const start=await clock.innerText()
    await page.waitForFunction(t=>document.querySelector('[aria-label="Relógio da partida"]').innerText!==t,start,{timeout:15000})
    console.log({drama,rate,start,end:await clock.innerText()})
    await click('Pausar')
    const stopped=await clock.innerText()
    await bar.getByRole('button',{name:rate==='1×'?'2×':'1×',exact:true}).click()
    await page.waitForTimeout(350)
    assert.equal(await clock.innerText(),stopped)
    await click('Continuar')
   }
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

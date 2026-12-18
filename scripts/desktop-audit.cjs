const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:820}})
  const click=name=>p.getByRole('button',{name,exact:true}).first().click()
  const shot=async name=>{
   for(const width of [1024,1366,1920]){
    await p.setViewportSize({width,height:820})
    await p.waitForTimeout(180)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'.png'})
   }
   console.log(name)
  }
  await p.goto('http://127.0.0.1:5173/')
  await click('Times')
  await p.locator('.ft-ticket').first().click()
  await p.locator('.athlete-view').waitFor()
  await shot('ficha')
  await p.keyboard.press('Escape')
  await click('Liga Tera')
  await click('Campeonato')
  await click('Simular rodada (4 séries)')
  await p.waitForTimeout(2500)
  await click('Notas do jogo')
  await p.getByLabel('Notas dos atletas').first().waitFor()
  await shot('avaliacoes')
  for(const tab of ['Histórico','Almanaque','Imprensa']){
   await click(tab)
   await shot(tab)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

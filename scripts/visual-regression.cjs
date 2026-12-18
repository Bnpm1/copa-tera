// With Vite running, CHROMIUM_PATH=/path/to/chromium node scripts/visual-regression.cjs
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  const failures=[]
  page.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
  page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,240))})
  page.setDefaultTimeout(7000)
  await page.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
  const click=name=>page.getByRole('button',{name,exact:true}).first().click()
  async function nav(name){
   const button=page.locator('nav').getByRole('button',{name,exact:true,includeHidden:true}).first()
   if(!await button.isVisible())await page.locator('.menu-more').click()
   await button.click()
  }
  await page.locator('nav').waitFor()
  let tests=0
  async function check(name){
   for(const width of [360,390,768,1024,1366,1920]){
    await page.setViewportSize({width,height:768})
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForTimeout(120)
    const bad=await page.evaluate(()=>{
     const issues=[]
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push('rolagem horizontal')
     for(const el of document.querySelectorAll('.tera-round select,.tera-duo input,.tera-choice button, .tera-settings select,nav button')){
      const r=el.getBoundingClientRect()
      if(!r.width||!r.height)continue
      if(r.width<16||r.height<14||r.left< -2||r.right>innerWidth+2)issues.push(el.outerHTML.slice(0,90))
     }
     return issues
    })
    if(bad.length)failures.push({name,width,bad})
    if(process.env.SHOTS&&width===1366)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
    tests++
   }
  }
  await check('inicio')
  await click('Configurações');await page.locator('.tera-settings').waitFor();await check('ajustes');await page.keyboard.press('Escape')
  await nav('Amistoso');await check('amistoso')
  await nav('Times');await check('identidade')
  await page.locator('.squad-pulse button').last().click()
  await page.locator('.edit-heading').waitFor();await check('setor')
  await click('Todos');await click('Tática');await page.locator('summary').filter({hasText:'Comparar formações'}).click();await check('planos')
  await click('Elenco');await page.getByText('Atributos',{exact:true}).first().click();await check('atributos');await page.keyboard.press('Escape')
  await nav('Mercado');await check('mercado')
  await nav('Jogadores');await check('jogadores')
  await click('Liga Tera');await nav('Campeonato');await click('Rodadas');await check('rodadas')
  await nav('Amistoso');await page.getByLabel('Buscar Mandante').fill('ka');await check('busca')
  assert.equal(await page.getByLabel('Mandante',{exact:true}).locator('option').count(),80)
  console.log(tests,'layout checks',JSON.stringify(failures));assert.deepEqual(failures,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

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
   if(!await button.isVisible())await button.evaluate(el=>{const menu=document.querySelector('.nav-menu');(menu.offsetWidth?menu:el.closest('.nav-group').querySelector('.nav-label')).click()})
   await button.click()
  }
  await page.locator('nav').waitFor()
  let tests=0
  async function check(name){
   console.log(name)
   for(const width of (process.env.PC_ONLY?[1024,1152,1280,1366,1536,1920]:[320,360,390,768,1024,1366,1920])){
    await page.setViewportSize({width,height:768})
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForTimeout(120)
    const bad=await page.evaluate(()=>{
     const issues=[]
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push('rolagem horizontal')
     for(const card of document.querySelectorAll(".data-leaders article")){
      if(card.scrollWidth>card.clientWidth+1)issues.push("Indicador cortado "+card.innerText)
     }
     for(const el of document.querySelectorAll('.tera-round select,.tera-duo input,.tera-choice button, .tera-settings select,nav button,.market-pick select,.skill-tabs button')){
      const r=el.getBoundingClientRect()
      if(!r.width||!r.height)continue
      if(r.width<16||r.height<14||r.left< -2||r.right>innerWidth+2)issues.push(el.outerHTML.slice(0,90))
     }
     return issues
    })
    if(bad.length)failures.push({name,width,bad})
    if(process.env.SHOTS&&[320,1366].includes(width))await page.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'.png'})
    tests++
   }
  }
  async function sections(prefix){
   for(const [tab,key] of [['Histórico','historico'],['Almanaque','almanaque'],['Impacto & Dados','impacto'],['Imprensa','imprensa'],['Hall da Fama','hall'],['Artilharia & Elencos','ranking']]){
    await nav(tab);await check(prefix+key)
   }
   await pick('Setor do ranking').selectOption('MEI')
   await click('Clubes & Campinho Tático (11)');await check(prefix+'clubes')
   await click('Inscrever Jogador / Clube');await check(prefix+'inscrever')
   await click('Artilharia & Garçons')
   assert.equal(await pick('Setor do ranking').inputValue(),'MEI')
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
  const pick=label=>page.getByLabel(label,{exact:true})
  const athlete=i=>page.getByRole('button',{name:new RegExp('^Atleta '+i+':')}).first()
  await pick('Setor').selectOption('GOL')
  for(const i of [1,2])await athlete(i).click()
  await page.locator('.trade-graph').waitFor()
  await check('comparacao')
  await nav('Times');await nav('Mercado')
  assert.equal(await pick('Setor').inputValue(),'GOL')
  assert.equal(await athlete(1).getAttribute('aria-pressed'),'false')
  await nav('Jogadores');await check('jogadores')
  await sections('copa-')
  await nav('Campeonato');await click('Criar campeonato');await check('criar')
  await page.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  await check('campeonato')
  await click('Chave')
  const path=page.locator('label.tera-round select').first()
  await path.selectOption({index:1})
  await page.locator('.club-route button').first().waitFor()
  await check('chave')
  await click('Liga Tera');await nav('Campeonato');await check('liga')
  await click('Tabela');await check('tabela')
  await click('Notas do jogo');await check('notas')
  await click('Rodadas');await check('rodadas')
  for(const tab of ['Times','Mercado','Jogadores']){await nav(tab);await check('liga-'+tab)}
  await sections('liga-')
  await nav('Amistoso');await page.getByLabel('Buscar Mandante').fill('ka');await check('busca')
  assert.equal(await page.getByLabel('Mandante',{exact:true}).locator('option').count(),80)
  console.log(tests,'layout checks',JSON.stringify(failures));assert.deepEqual(failures,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

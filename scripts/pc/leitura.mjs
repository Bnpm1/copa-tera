import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const width of [1366,360]){
  const p=await browser.newPage({viewport:{width,height:850}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const click=async name=>{
   const button=p.getByRole('button',{name,exact:true}).last()
   if(['Mercado','Almanaque'].includes(name)&&!await button.isVisible())await button.evaluate(el=>{const menu=document.querySelector('.nav-menu');(menu.offsetWidth?menu:el.closest('.nav-group').querySelector('.nav-label')).click()})
   await button.click()
  }
  const check=async label=>{
   assert.deepEqual(errors,[])
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label)
  }
  await p.goto(server.resolvedUrls.local[0])
  await click('Configurações')
  await p.getByLabel('Alto contraste').check()
  await p.getByLabel('Texto ampliado').check()
  await p.waitForSelector('[data-contrast=true][data-large=true]')
  await p.reload()
  await p.waitForSelector('[data-contrast=true][data-large=true]')
  await click('Mercado')
  for(const n of [1,2])await p.getByRole('button',{name:new RegExp('^Atleta '+n+':')}).first().click()
  await p.locator('.trade-graph').waitFor()
  assert.equal(await p.locator('.trade-graph .mirror').count(),7)
  await check('comparação')
  await click('Almanaque')
  await p.locator('.df-archive select').selectOption({index:1})
  await check('almanaque')
  await click('Configurações')
  await click('Restaurar aparência')
  await p.waitForSelector('[data-contrast=false][data-large=false]')
  console.log(width,'leitura persistente, comparação, campanhas e restauração OK')
  await p.close()
 }
}finally{await browser.close();await server.close()}

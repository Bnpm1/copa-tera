import {abrirCarreira} from './carreira-local.mjs'
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'

const server=await preview({build:{outDir:process.env.PC_DIST||'dist'},preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(60000)
 await abrirCarreira(page,server.resolvedUrls.local[0])
 const click=name=>page.getByRole('button',{name,exact:true}).last().click()
 await click('Mercado')
 await page.getByLabel('Prioridade de contratação').selectOption('pace')
 const offers=page.locator('.ft-shortlist button')
 await offers.first().waitFor()
 assert.equal(await offers.count(),6)
 for(const i of [0,3]){
  await offers.nth(i).click()
  assert.equal(await offers.nth(i).getAttribute('aria-pressed'),'true')
 }
 for(const i of [0,3]){
  await offers.nth(i).click()
  assert.equal(await offers.nth(i).getAttribute('aria-pressed'),'false')
 }
 console.log('Mercado · seis opções e seleção reversível')
 await click('Amistoso')
 await click('Resultado Rápido')
 await click('Abrir Liga Tera')
 await page.waitForSelector('[data-series=D]')
 await click('Amistoso')
 await click('Resultado Rápido')
 await page.getByRole('region',{name:'Depois do amistoso'}).waitFor()
 await click('Abrir Liga Tera')
 await page.waitForSelector('[data-series=D]')
 console.log('Retorno à Série D')
 await click('Histórico')
 const clubs=page.locator('.ft-duel select')
 await clubs.first().waitFor()
 await page.getByText('Filtrar partidas',{exact:true}).click()
 await page.locator('select[aria-label="Competição"]').selectOption('friendly')
 await clubs.first().selectOption({index:1})
 await clubs.last().selectOption({index:2})
 const result=page.locator('.ft-duel [data-result]').first()
 await result.waitFor()
 await page.setViewportSize({width:360,height:800})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await result.click()
 await page.getByRole('dialog').first().waitFor()
 await page.keyboard.press('Escape')
 await page.getByRole('dialog').waitFor({state:'hidden'})
 await page.locator('.ft-feature').first().click()
 await page.getByRole('dialog').first().waitFor()
 assert.deepEqual(errors,[])
 console.log('Confronto e súmula sem erros')
}finally{await browser.close();await server.close()}

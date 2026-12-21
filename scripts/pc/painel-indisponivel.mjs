import {abrirCarreira} from './carreira-local.mjs'
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({build:{outDir:process.env.PC_DIST||'dist'},preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await browser.newPage()
 let failures=0
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/virtual_tera-squads-.*\.js/,route=>{
  failures++
  return route.fulfill({status:404,contentType:'text/plain',body:'Versão indisponível'})
 })
 const button=name=>p.getByRole('button',{name,exact:true}).last()
 await abrirCarreira(p,server.resolvedUrls.local[0])
 await button('Mercado').click()
 await p.waitForFunction(()=>document.querySelector('[data-unavailable]')||!document.querySelector('main'))
 console.log({failures,errors,menu:await button('Liga Tera').count()})
 assert.ok(failures)
 assert.deepEqual(errors,[])
 await p.locator('[data-unavailable]').first().waitFor()
 await button('Liga Tera').click()
 await p.waitForSelector('[data-series=D]')
 await button('Copa tradicional').click()
 await button('Criar campeonato').click()
 await button('Sortear preliminar').waitFor()
 console.log('Menu, Liga e montagem de Copa disponíveis após falha de painel')
}finally{await browser.close();await server.close()}

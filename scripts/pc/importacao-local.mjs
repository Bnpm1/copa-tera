import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {abrirCarreira} from './carreira-local.mjs'
const server=await createServer({server:{host:'127.0.0.1',hmr:false}})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const page=await browser.newPage()
 await abrirCarreira(page,server.resolvedUrls.local[0],{importar:true})
 const local=()=>page.evaluate(()=>localStorage.getItem('copa-tera-v4'))
 const copy=await local()
 assert.equal(JSON.parse(copy).teams.length,13)
 assert.equal(JSON.parse(copy).teams[0].name,'Clube Teste Legado')
 await page.reload()
 await page.getByRole('button',{name:'Times',exact:true}).last().click()
 await page.getByText('Clube Teste Legado',{exact:false}).first().waitFor()
 assert.equal(await local(),copy)
 console.log('Importação e reabertura pelo Firebase local com 13 clubes. Original preservado.')
}finally{await browser.close();await server.close()}

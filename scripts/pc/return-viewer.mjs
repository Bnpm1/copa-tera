// Run alongside LOCAL_TEST=1 node tv/server.js on port 8899.
import {createRequire} from 'node:module'
import {once} from 'node:events'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const WS=createRequire(new URL('../../tv/package.json',import.meta.url))('ws')
const origin='http://127.0.0.1:8899'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const host=new WS('ws://127.0.0.1:8899/live',{origin})
try{
 await once(host,'open')
 host.send(JSON.stringify({type:'host',secret:randomBytes(32).toString('hex')}))
 const {id}=JSON.parse((await once(host,'message'))[0])
 host.send(JSON.stringify({type:'cup',games:[],edition:1,clubs:[]}))
 const url=origin+'/#'+id
 const context=await browser.newContext()
 const open=async ctx=>{
  const page=await ctx.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>console.error(e.message))
  await page.goto(url)
  return page
 }
 const first=await open(context)
 await first.locator('#nick').fill('Bruno PC');await first.locator('#password').fill('segredo1')
 await first.locator('#join button[value=create]').click()
 const entered=p=>p.waitForFunction(()=>document.querySelector('#chatIdentity').textContent.includes('Bruno PC'))
 await entered(first)
 // Atualizar mantém a sessão. Outro navegador pede nick e senha.
 await first.reload();await entered(first)
 const other=await open(await browser.newContext())
 assert.equal(await other.locator('#nick').inputValue(),'')
 await other.locator('#nick').fill('bruno pc');await other.locator('#password').fill('segredo1')
 await other.locator('#join button[value=login]').click();await entered(other)
 console.log('Cadastro, sessão da aba e entrada em outro navegador OK')
}finally{host.close();await browser.close()}

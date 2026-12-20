import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await browser.newPage()
 let calls=0,requests=0
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',req=>{if(req.url().includes('tera-host-'))requests++})
 // The isolated browser intercepts every socket. No public channel is created.
 await p.routeWebSocket('**/*',socket=>socket.onMessage(data=>{
  const packet=JSON.parse(data)
  if(packet.type==='host'&&packet.secret==='a'.repeat(64))calls++
 }))
 await p.goto(server.resolvedUrls.local[0])
 const trigger=p.getByRole('button',{name:'Transmitir na TERA TV'})
 await trigger.waitFor()
 assert.equal(requests,0)
 await trigger.click()
 await p.locator('dialog.studio-dialog').waitFor()
 assert.ok(requests>0)
 assert.equal(calls,0)
 await p.keyboard.press('Escape')
 await p.locator('dialog.studio-dialog').waitFor({state:'detached'})
 await p.evaluate(()=>sessionStorage.setItem('tera-studio','a'.repeat(64)))
 await p.reload()
 await p.locator('.studio-trigger[aria-pressed=true]').waitFor()
 await trigger.click()
 await p.locator('dialog.studio-dialog').waitFor()
 assert.equal(calls,1)
 assert.deepEqual(errors,[])
 console.log('Estúdio em produção, carga sob demanda, Escape e retomada automática em socket local OK')
}finally{await browser.close();await server.close()}

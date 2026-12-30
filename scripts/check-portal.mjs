import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
assert.ok(process.env.PI_USER && process.env.PI_PIN && process.env.PI_SECRET)
const server=await preview({preview:{host:'127.0.0.1',port:4188,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
for(const width of [1280,375]){
 const page=await browser.newPage({viewport:{width,height:width===375?810:720}})
 page.setDefaultTimeout(3000)
 page.on('pageerror',e=>console.log(e.message.slice(0,120)))
 const base='http://127.0.0.1:4188'
 await page.goto(base+'/tv/?sala=4#test')
 if(process.env.PORTAL_SCREENSHOTS) await page.screenshot({path:width+'.png',fullPage:true})
 assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
 await page.fill('#user',process.env.PI_USER)
 await page.fill('#pin',process.env.PI_PIN==='000000'?'000001':'000000')
 await page.click('#enter')
 await page.getByText('Usuário ou senha incorretos.').waitFor()
 await page.fill('#pin',process.env.PI_PIN)
 await Promise.all([page.waitForEvent('domcontentloaded'),page.click('#enter')])
 assert.equal(page.url(),base+'/tv/?sala=4#test')
 for(const path of ['/tv/','/integra/','/']){
 await page.goto(base+path,{waitUntil:'domcontentloaded'})
 console.log(width,path,await page.title())
 assert.equal(await page.locator('#pin').count(),0)
 }
}
}finally{await browser.close();server.httpServer.close()}

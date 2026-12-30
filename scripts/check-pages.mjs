import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4188,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try {
 for(const path of ['/','/integra/','/tv/']){
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1')&&r.status()>=400)errors.push(r.url())})
  await page.goto('http://127.0.0.1:4188'+path)
  await page.waitForTimeout(1200)
  console.log(path,await page.title(),errors)
  assert.deepEqual(errors,[])
  assert.ok((await page.locator('body').innerText()).trim().length)
  await page.close()
 }
}finally{await browser.close();server.httpServer.close()}

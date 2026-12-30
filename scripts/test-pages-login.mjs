import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const local=await preview({preview:{host:'127.0.0.1',port:4189,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try {
 for(const path of ['/','/integra/']){
  const page=await browser.newPage()
  let calls=0
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url())
   if(url.hostname.endsWith('.onrender.com')){calls++;return route.abort()}
   if(url.hostname!=='projeto-faculdade.pages.dev')return route.abort()
   await route.fulfill({response:await route.fetch({url:'http://127.0.0.1:4189'+url.pathname})})
  })
  await page.goto('https://projeto-faculdade.pages.dev'+path)
  await page.locator('input[name=login]').waitFor({timeout:6000})
  assert.equal(await page.getByRole('button',{name:'Testar conexão'}).count(),path==='/'?1:0)
  assert.equal(calls,0)
  console.log(path,'login ready without Render')
  await page.close()
 }
}finally{await browser.close();local.httpServer.close()}

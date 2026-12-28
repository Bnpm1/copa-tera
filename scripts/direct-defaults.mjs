import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

// Render the real studio without requiring an organizer's Firebase account.
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:4733,strictPort:true},plugins:[{
 name:'studio-test',enforce:'pre',transform(src,id){
  if(id.endsWith('/src/App.jsx'))return src+'\nexport {Studio}'
  if(id.endsWith('/src/main.jsx'))return `
   import React from 'react'
   import {createRoot} from 'react-dom/client'
   import {Studio} from './App.jsx'
   createRoot(document.getElementById('root')).render(<Studio initiallyOpen cupMode />)
  `
 }
}]})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:4733/')
 const studio=page.locator('.direct-toggle input')
 assert.ok(await studio.isChecked({timeout:10000}))
 await studio.uncheck()
 assert.ok(!await studio.isChecked())
 console.log('Studio default and opt-out OK')
 await page.route("http://127.0.0.1:4733/*",r=>r.fulfill({path:"tv/public/"+new URL(r.request().url()).pathname.slice(1)}))
 await page.route('http://127.0.0.1:4733/tv/public/',r=>r.fulfill({path:'tv/public/index.html'}))
 await page.goto('http://127.0.0.1:4733/tv/public/')
 const viewer=page.locator('#direct')
 assert.ok(await viewer.isChecked())
 await viewer.uncheck()
 await page.reload()
 assert.ok(!await viewer.isChecked())
 console.log('Viewer default and opt-out OK')
}finally{await browser.close();await server.close()}

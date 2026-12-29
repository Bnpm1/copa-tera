import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{hmr:false,host:'127.0.0.1',port:5187,strictPort:true},plugins:[{
 name:'friendly-test',
 configureServer(v){v.middlewares.use('/demo',(_,res)=>{
  res.setHeader('content-type','text/html')
  res.end('<div id="root"></div><script type="module" src="/mount-test.jsx"></script>')
 })},
 resolveId(id){if(id==='/mount-test.jsx')return id},
 load(id){if(id==='/mount-test.jsx')return `
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 import Site,{initialCareer} from '/src/App.jsx'
 import '/src/index.css'
 const career={initial:initialCareer(),store:{write:async()=>{}}}
 createRoot(document.getElementById('root')).render(<Site career={career} createEngine={()=>new Worker("/src/live-engine.js",{type:"module"})}/>)`}
}]})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(10000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})

 await page.goto('http://127.0.0.1:5187/demo')

 await page.getByText(/Amistoso[s]?$/).first().click()
 if(process.argv.includes('--live')){
 await page.getByText('Rodar Jogo Ao Vivo').first().click()
 await page.getByText('Pular',{exact:true}).first().click()
 await page.getByText('Pausar',{exact:true}).first().click()
 await page.getByText('Continuar',{exact:true}).first().click()
 await page.locator('.live-screen').getByText(/^(?!00:00)\d\d:\d\d$/).first().waitFor()
 await page.getByText('Pular p/ Fim').first().click()
 await page.locator('.full-time').waitFor({timeout:20000})
 console.log(await page.locator('.full-time').innerText())
 }else{
 await page.getByText('Testar motor V2').click()
 const dialog=page.getByRole('dialog')
 await dialog.getByText('8×').click()
 await dialog.getByText(/^(?!00:00)\d\d:\d\d$/).waitFor()
 await dialog.getByText('Pausar').click()
 await dialog.getByText('Continuar').click()
 await dialog.getByText('Intervalo',{exact:true}).waitFor({timeout:50000})
 await dialog.getByText('Continuar').click()
 await dialog.getByText('Fim',{exact:true}).waitFor({timeout:50000})
 console.log(await dialog.innerText())
 await page.keyboard.press('Escape')
 await dialog.waitFor({state:'hidden'})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}

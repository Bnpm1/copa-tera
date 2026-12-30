import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:5195,strictPort:true,hmr:false}})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 page.on('console',m=>console.log(m.text()));page.on('pageerror',console.error)
 await page.route('**/probe',r=>r.fulfill({contentType:'text/html',body:'<main></main>'}))
 await page.goto('http://127.0.0.1:5195/probe')
 const result=await page.evaluate(async()=>{
   const {checkRTC}=await import('/src/rtc-check.js')
   const signal=new AbortController().signal
   const real=await checkRTC(signal,undefined,5000)
   let closed=0
   function stub(send,receive,echo){
     if(receive)queueMicrotask(()=>{send({ice:{type:'srflx'}});echo(10)})
     return {accept(){},close(){closed++}}
   }
   const external=await checkRTC(signal,stub)
   const local=await checkRTC(signal,(_,receive,echo)=>{if(receive)queueMicrotask(()=>echo(2));return {close(){}}},20)
   const unavailable=await checkRTC(signal,()=>{throw Error('disabled')})
   return [real.label,local.label,external.label,unavailable.label,closed]
 })
 console.log(result)
 assert(['Provável','Inconclusivo','Indisponível'].includes(result[0]))
 assert.deepEqual(result.slice(1),['Inconclusivo','Provável','Indisponível',2])
}finally{await browser.close();await server.close()}

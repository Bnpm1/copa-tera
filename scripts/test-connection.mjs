// Browser contract for the organizer's preflight, with isolated Firebase responses.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,optimizeDeps:{include:['react','react-dom/client']},server:{host:'127.0.0.1',port:5194,strictPort:true,hmr:false},
  plugins:[{name:'test-only',enforce:'pre',resolveId(id){if(id==='/probe.jsx')return id},load(id){if(id==='/probe.jsx')return `      import React from 'react'
      import {createRoot} from 'react-dom/client'
      import Check from '/src/ConnectionCheck.jsx'
      window.auth={currentUser:location.search.includes('session')?{getIdToken:async()=> 'test'}:null}
      createRoot(document.querySelector('main')).render(React.createElement(Check,location.search.includes('session')?{db:{}}:{auth:window.auth}))
`},transform(code,id){
    if(id.endsWith('/src/rtc-check.js'))return "export const checkRTC=async()=>({label:'Inconclusivo',result:'STUN'})"
    if(id.endsWith('/src/ConnectionCheck.jsx'))return code
      .replace("import {getAuth} from 'firebase/auth'","const getAuth=()=>window.auth")
      .replace("import {doc, getDocFromServer, getFirestore} from 'firebase/firestore'",`
        const doc=()=>null,getFirestore=()=>null,getDocFromServer=async()=>{
          if(window.fail==='db')throw Error()
          if(!window.auth.currentUser)throw {code:'permission-denied'}
          return {metadata:{fromCache:window.fail==='cache'}}
        }`)
  }}]})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const origin='https://projeto-faculdade.pages.dev'
 for(const login of [false,true]){
  const page=await browser.newPage({viewport:{width:360,height:760}})
  page.on('pageerror',console.error);page.setDefaultTimeout(8000)
  let failure='',ended=0
  const requests=[],sockets=[]
  await page.route('**/*',async r=>{
    const req=r.request(),url=new URL(req.url())
    if(url.origin!==origin){requests.push(url.origin);return r.abort()}
    if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:`<main></main><script type="module">
      import '/probe.jsx'
    </script>`})
    if(url.pathname.startsWith('/club/')){
      requests.push(login?[req.method(),url.pathname,req.postDataJSON().action]:url.pathname)
      if(failure==='api')return r.abort()
      return r.fulfill({json:login?{enabled:false}:{projectId:'demo',apiKey:'test'}})
    }
    return r.fulfill({response:await r.fetch({url:'http://127.0.0.1:5194'+url.pathname+url.search})})
  })
  await page.routeWebSocket('**/live',ws=>{
    sockets.push(ws.url())
    ws.onMessage(raw=>{
      const msg=JSON.parse(raw)
      if(failure==='tv')return ws.close()
      if(msg.type==='host')ws.send('{"type":"ready"}')
      if(msg.type==='ping')ws.send(JSON.stringify({type:'pong',at:msg.at}))
      if(msg.type==='end')ended++
    })
  })
  await page.goto(origin+(login?'/?session':'/'))
  for(const f of ['tv','db','api',...(login?['cache']:[]),'']){
    failure=f
    await page.evaluate(f=>window.fail=f,f)
    await page.getByText(f==='tv'?'Testar conexão':'Testar de novo',{exact:true}).click()
    await page.waitForFunction(()=>document.querySelector('.net-check footer button')?.disabled===false)
    const states=await page.locator('.net-row b').allTextContents()
    assert.equal(states.pop(),'Inconclusivo')
    assert.deepEqual(states,['db','api','tv'].map(name=>(f==='cache'?'db':f)===name?'Falhou':'OK'))
    assert(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth))
  }
  assert.deepEqual(requests,Array(login?5:4).fill(login?['POST','/club/action','usage']:'/club/config'))
  assert.deepEqual(sockets,Array(requests.length).fill('wss://projeto-faculdade.pages.dev/live'))
  await page.getByText('Fechar',{exact:true}).click()
  assert.equal(ended,requests.length-1)
  console.log(login?'Organizer':'Login','OK')
  await page.close()
 }
}finally{await browser.close();await server.close()}

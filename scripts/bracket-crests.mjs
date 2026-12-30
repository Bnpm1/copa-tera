import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {chromium} from 'playwright'

const vite=await createServer({configFile:false,server:{host:'127.0.0.1',port:5186},plugins:[{
 name:'bracket-crests',
 configureServer(server){
  server.middlewares.use('/fixture',(_,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end('<div id="root"></div><script type="module" src="/bracket-test.js"></script>')
  })
 },
 resolveId(id){if(id==='/bracket-test.js')return id},
 load(id){if(id==='/bracket-test.js')return `
  import React from 'react'
  import {createRoot} from 'react-dom/client'
  import {initialCareer,TeamCrest} from '/src/App.jsx'
  import {createScreens} from '/src/screens/competition.jsx'
  import crests from '/src/official-crests.js'
  const teams=initialCareer().teams
  const {MatchCard}=createScreens({TeamCrest,sides:g=>g.ids,winner:()=>null,teamOf:(list,id)=>list.find(t=>t.id===id)})
  const root=createRoot(document.querySelector('#root'))
  window.draw=mode=>{
   const list=teams.map(t=>({...t,crestData:mode==='broken'?'data:image/webp;base64,UklGRg==':mode==='fixed'?crests.MBJ:null}))
   root.render(list.map((t,i)=>React.createElement(MatchCard,{key:i,teams:list,g:{id:i,stage:'Repescagem',ids:[t.id,list[(i+1)%list.length].id]}})))
  }
  draw('broken')
 `}
}]})
let browser
try{
 await vite.listen()
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 const url=vite.resolvedUrls.local[0]+'fixture'
 await page.goto(url)
 const loaded=()=>page.waitForFunction(()=>{
  const images=[...document.querySelectorAll('.game-card img')]
  return images.length===24&&images.every(i=>i.complete&&i.naturalWidth>0)
 },null,{timeout:8000})
 await loaded()
 assert.equal(await page.locator('.game-card [aria-label="Escudo Cartoon FC"]').count(),2)
 await page.evaluate(()=>draw('fixed'))
 await page.waitForFunction(()=>{
  const images=[...document.querySelectorAll('.game-card img')]
  return images.length===26&&images.every(i=>i.src===images[0].src&&i.naturalWidth>0)
 })
 await page.route('**/lim-escudo.webp*',r=>r.abort())
 await page.reload()
 await page.locator('.game-card svg[aria-label*="Limoeiro"]').first().waitFor({timeout:8000})
 assert.equal(await page.locator('.game-card svg[aria-label*="Limoeiro"]').count(),2)
 console.log('13 clubes em duas vagas, recuperação da imagem e fallback vetorial OK')
}finally{
 await browser?.close()
 await vite.close()
}

// Exercise the organizer, batch worker and season awards without writing a career.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-season',
 server:{host:'127.0.0.1',port:5194,strictPort:true},plugins:[{
  name:'season',enforce:'pre',transform(code,id){
   if(!id.endsWith('/src/App.jsx'))return
   return code.replace(' async function batchLeague(all=false)',`
    window.season={start:()=>switchMode('league'),play:()=>batchLeague(true),mode,batch,notice,
     count:league&&Object.values(league.fixtures).flatMap(t=>t.games).filter(g=>g.result).length}
    async function batchLeague(all=false)`)+ '\nimport * as renderer from "react-dom/client"; export {goalLog,cupShirts,React,renderer}'
  }
 }]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message); console.error(err.stack?.slice(0,500))})
 await page.route('**/fixture',r=>r.fulfill({contentType:'text/html',body:'<main id="root"></main>'}))
 await page.goto('http://127.0.0.1:5194/fixture')
 await page.evaluate(async()=>{
  const {default:App,initialCareer,...helpers}=await import('/src/App.jsx')
  window.helpers=helpers
  const React=helpers.React
  const renderer=helpers.renderer
  renderer.createRoot(document.querySelector('#root')).render(React.createElement(App,{
    career:{initial:initialCareer(),store:{write:async()=>{}}},
    createEngine:()=>new Worker('/src/live-engine.js',{type:'module'})
  }))
 })
 const legacy=await page.evaluate(()=>window.helpers.goalLog({games:[{result:{events:[0,1,1].map((side,i)=>({type:'goal',name:'P',side,minute:i+1}))}}]}))
 assert.ok(legacy.at(-1).endsWith('1 × 2'))
 await page.waitForFunction(()=>window.season)
 await page.evaluate(()=>window.season.start())
 await page.waitForFunction(()=>window.season.mode==='league')
 await page.evaluate(()=>window.season.play())
 await page.waitForTimeout(1500)
 console.log(await page.evaluate(()=>[window.season.count,window.season.notice]))
 assert.deepEqual(errors,[])
 assert.equal(await page.evaluate(()=>window.season.count),1520)
 await page.locator('.podium').waitFor({timeout:5000})
 await page.locator('.podium').getByText('Continuar').click()
 await page.getByText('Próxima temporada',{exact:true}).first().click()
 await page.waitForFunction(()=>window.season.count===0)
 assert.deepEqual(errors,[])
 console.log('Season, podium and promotion OK')
}finally{await browser?.close(); await server.close()}

import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const v=await createServer({configFile:false,server:{host:'127.0.0.1',hmr:false},plugins:[{
 name:'clock-test',enforce:'pre',
 transform(s,id){if(id.endsWith('/src/App.jsx'))return s.replace(' const setData=fn=>rawSet',`
 window.startClock=rate=>{
  const [home,away]=data.teams
  const match=planLiveMatch(home,away,{...fixtureOptions({id:'clock',draw:true}),seed:'clock-test'})
  const s={...match,home,away,kind:'demo',mode:'cup',opening:false,done:false}
  const duration=s.timeline.reduce((t,f,i)=>t+matchStepBudget(s,i)+extraBroadcast(i,s.result.events[Math.floor(i/4)]),0)/rate
  window.metrics={duration,count:s.timeline.length,rate,end:s.result.end,first:performance.now()}
  Session(s);SpeedSet(rate);Tab('live')
 }
 useEffect(()=>{if(window.metrics&&session?.done&&!metrics.wall)metrics.wall=performance.now()-metrics.first},[session])
 const setData=fn=>rawSet`)},
 configureServer(server){server.middlewares.use('/fixture',(_,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end('<div id="root"></div><script type="module" src="/clock-test.js"></script>')
 })},
 resolveId(id){if(id==='/clock-test.js')return id},
 load(id){if(id==='/clock-test.js')return `
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 import App,{initialCareer} from '/src/App.jsx'
 import {randomStream} from '/src/engine-random.js'
 const orig=Math.random
 Math.random=randomStream('clubs')
 const initial=initialCareer()
 Math.random=orig
 createRoot(document.querySelector('#root')).render(React.createElement(App,{career:{initial,store:{write:async()=>{}}}}))
 `}
}]})
await v.listen()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.on('pageerror',e=>console.error(e.message))
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 await page.goto(v.resolvedUrls.local[0]+'fixture')
 await page.waitForFunction(()=>window.startClock)
 await page.evaluate(speed=>startClock(speed),Number(process.argv[2]||2))
 console.log(await page.evaluate(()=>metrics))
 await page.waitForFunction(()=>metrics.wall>0,null,{timeout:320000})
 const {wall,end,rate}=await page.evaluate(()=>metrics)
 console.log({wall,end,rate,normal:wall-(end-90)*2000/rate})
 assert.ok(Math.abs(wall-end*2000/rate)<2500)
}finally{await browser.close();await v.close()}

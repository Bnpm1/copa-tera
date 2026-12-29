// Mount the real screens with a disposable local roster. No cloud access.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{hmr:false,host:'127.0.0.1',port:5198,strictPort:true},plugins:[{
 name:'screens-review',enforce:'pre',
 configureServer(vite){
  vite.middlewares.use('/fixture',(_,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end('<!doctype html><div id="root"></div><script type="module" src="/mount.js"></script>')
  })
 },
 transform(code,id){
  // Force the review draw on eligible open-play goals in this browser only.
  if(id.endsWith('/src/App.jsx'))return code.replace('depth>790&&Math.random()<clamp((depth-790)/2400,0,.065)','true')+'\nexport {LivePitch, studioFrame, studioInfo, MatchStats, Records, Standings, Roster}'
  if(id.endsWith('/club/main.jsx'))return code.slice(0,code.indexOf("if ('serviceWorker'"))+'\nexport {Club}'
 },
 resolveId(id){if(id==='/mount.js')return id},
 load(id){if(id==='/mount.js')return `
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 if(location.search!=='?club')await import('/src/index.css')
 import '/tv/public/broadcast.css'
 import '/tv/public/arcade.css'
 import '/tv/public/neo.css'
 import Site, * as app from '/src/App.jsx'
 const root=createRoot(document.querySelector('#root'))
 const data=app.initialCareer(), teams=data.teams,[home,away]=teams
 const career={initial:data,store:{write:async()=>{}}}
 const view=location.search.slice(1)
 if(view==='club'){
  const {Club}=await import('/club/main.jsx')
  root.render(React.createElement(Club,{session:{uid:'test',member:{club:home.id},state:{version:1,clubs:teams,offers:[],titles:[],phase:'preparation',blocked:[],archives:[],full:true}}}))
 }else if(view==='var'){
  let result,timeline,i=-1
  for(let attempt=0;attempt<6&&i<0;attempt++){
   ;({result,timeline}=app.planLiveMatch(home,away,{id:'test',seed:'var'+attempt,draw:true}))
   i=result.events.findIndex(e=>e.type==='var')
  }
  if(i<0)throw Error('No review in fixture')
  const event=result.events[i], step=i*4+2
  const radarState={current:null}, phaseClock={current:{key:'test:'+step,remaining:1500,running:false}}
  const session={result,home,away,timeline,mode:'cup',kind:'cup'}
  window.check=()=>({
   frame:app.studioFrame(session,step,radarState.current),
   before:app.studioInfo(session,step,false,1),
   after:app.studioInfo(session,step+1,false,1),
   labels:timeline[step+1].segments.map(s=>s.label)
  })
  root.render(React.createElement(app.LivePitch,{home,away,event,phase:2,phaseClock,liveStep:step,matchId:'test',radarState,timeline}))
 }else if(view==='groups'){
  const t={ids:teams.map(t=>t.id),games:[]}
  root.render(React.createElement('div',{className:'tera-shell'},...['MatchStats','Records','Standings','Roster'].map(n=>React.createElement('section',{id:n,key:n},React.createElement(app[n],{data,teams,t,clubs:teams})))))
 }else root.render(React.createElement(Site,{career}))
 `}
}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 await page.route('**/*',r=>{
  const url=new URL(r.request().url())
  if(url.hostname!=='127.0.0.1')return r.abort()
  return r.continue()
 })
 for(const [view,selector] of [['site','.site-nav'],['groups','#Standings'],['club','nav[aria-label=TeraClub]'],['var','.review-check']]){
  await page.goto('http://127.0.0.1:5198/fixture?'+view)
  await page.waitForSelector(selector,{timeout:12000})
  await page.waitForFunction(()=>!document.querySelector('.skeleton-screen'))
  assert.equal(await page.locator('[data-unavailable]').count(),0)
  if(view==='var'){
   const {frame,before,after,labels}=await page.evaluate(()=>window.check())
   assert.equal(frame.banner,'VAR • EM ANÁLISE')
   assert.equal(frame.replay,false)
   assert.deepEqual(before.score,after.score)
   assert.notEqual(before.lines[0]?.type,'var')
   assert.equal(after.lines[0].type,'var')
   assert.ok(labels.includes('Gol anulado pelo VAR'))
   assert.ok(!labels.includes('Gol confirmado'))
  }
  if(view!=='groups')for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:800})
   await page.evaluate(()=>document.fonts.ready)
   await page.waitForTimeout(300)
   if(process.env.CAPTURE)await page.screenshot({path:'/tmp/'+view+width+'.png'})
   const actual=await page.evaluate(()=>document.documentElement.scrollWidth)
   console.log(view,width,actual)
   assert.ok(actual<=width)
  }
  assert.deepEqual(errors,[])
 }
}finally{await browser?.close();await server.close()}

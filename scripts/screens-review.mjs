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
  if(id.endsWith('/src/App.jsx'))return code.replace(' async function launch(a,b,g,quick,max,kind=',`
 if(location.search==='?host'){
  window.startGame=()=>launch(teams[0],teams[1],t.games[0],false,false)
  window.game=()=>({step,sync,notice,cupBlocked,saved,synchronized,interval:session?.interval,firstEnd:session?.result?.events.filter(e=>e.minute<=session.result.firstEnd).length,paused,formation:session?.result?.events[Math.floor(step/4)]?.formations})
 }
 async function launch(a,b,g,quick,max,kind=`).replace('opening:!quick&&kind', "opening:location.search!=='?host'&&!quick&&kind")
 .replace('Math.max(10,clock.remaining/clock.rate)',"location.search==='?host'?5:Math.max(10,clock.remaining/clock.rate)")
 .replace('depth>790&&Math.random()<clamp((depth-790)/2400,0,.065)','true')+'\nexport {makeTournament, studioCup, TeamsEditor, tacticalLineup, LivePitch, studioFrame, studioInfo, MatchStats, Records, Standings, Roster}'
  if(id.endsWith('/club/main.jsx'))return code.slice(0,code.indexOf("if ('serviceWorker'"))+'\nexport {Club}'
 },
 resolveId(id){if(id==='/mount.js')return id},
 load(id){if(id==='/mount.js')return `
 import React from 'react'
 import {createRoot} from 'react-dom/client'
 if(!['?club','?half'].includes(location.search))await import('/src/index.css')
 import '/tv/public/broadcast.css'
 import '/tv/public/arcade.css'
 import '/tv/public/neo.css'
 import Site, * as app from '/src/App.jsx'
 const root=createRoot(document.querySelector('#root'))
 const data=app.initialCareer(), teams=data.teams,[home,away]=teams
 const career={initial:data,store:{write:async()=>{}}}
 const view=location.search.slice(1)
 if(view==='host'){
  const tournament=app.makeTournament('ten',teams.slice(0,10).map(t=>t.id),teams.slice(0,4).map(t=>t.id))
  Object.assign(data,{tournament,clubRun:'cup',clubRoster:teams.map(t=>t.version).join('/')})
  const report=app.studioCup(tournament,teams,data.edition)
  report.edition=data.edition
  const state={version:1,clubs:teams,offers:[],titles:[],phase:'running',run:'cup',report}
  window.calls=[]
  const send=async cmd=>{
   window.calls.push(cmd.action)
   if(cmd.action==='closeHalf')return {plans:{[home.id]:{formation:'5-4-1 defensivo',strategy:null}}}
   return {}
  }
  const createEngine=()=>new Worker('/src/live-engine.js',{type:'module'})
  root.render(React.createElement(Site,{career,createEngine,official:{state,send}}))
 }else if(view==='squads'){
  const clubs=['TTS','CFC','IJU'].map(id=>{
   const team=teams.find(t=>t.id===id)
   const formation=id==='IJU'?'4-2-3-1':'4-4-2 defensivo'
   const ids=app.tacticalLineup({...team,formation}).map(z=>z.player.id)
   const players=team.players.map(p=>({...p,pos:ids.indexOf(p.id)===2&&id==='TTS'?'CA':ids.indexOf(p.id)===8?'PD':p.pos}))
   return {...team,players,formation,manualXI:{formation,ids}}
  })
  root.render(React.createElement('div',{className:'tera-shell'},React.createElement(app.TeamsEditor,{teams:clubs})))
 }else if(view==='half'){
  const {Club}=await import('/club/main.jsx')
  const state={version:1,clubs:teams,offers:[],titles:[],phase:'running',blocked:[],archives:[],full:true,run:'abc',halftime:{clubs:[home.id,away.id],plans:{},id:'testhalf'}}
  const send=async cmd=>{window.plan=cmd;state.halftime.plans[home.id]=cmd}
  root.render(React.createElement(Club,{session:{uid:'test',member:{role:'president',club:home.id},state,send}}))
 }else if(view==='club'){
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
 for(const [view,selector] of [['host','.site-nav'],['squads','.club-bar'],['half','section[aria-label=Intervalo]'],['site','.site-nav'],['groups','#Standings'],['club','nav[aria-label=TeraClub]'],['var','.review-check']]){
  await page.goto('http://127.0.0.1:5198/fixture?'+view)
  await page.waitForSelector(selector,{timeout:12000})
  await page.waitForFunction(()=>!document.querySelector('.skeleton-screen'))
  assert.equal(await page.locator('[data-unavailable]').count(),0)
  if(view==='host'){
   await page.waitForFunction(()=>!window.game().cupBlocked,null,{timeout:10000})
   await page.evaluate(()=>window.startGame())
   const resume=page.getByRole('button',{name:'Iniciar 2º tempo'})
   await resume.waitFor({timeout:45000})
   const half=await page.evaluate(()=>window.game())
   assert.equal(half.step,half.firstEnd*4-1)
   assert.equal(half.paused,true)
   await page.waitForTimeout(1100)
   assert.deepEqual(await page.evaluate(()=>window.game()),half)
   assert.ok(await page.getByRole('button',{name:'Pular p/ Fim'}).isDisabled())
   await resume.click()
   await page.waitForFunction(()=>window.game().step>=window.game().firstEnd*4,null,{timeout:30000})
   assert.equal(await page.evaluate(()=>window.game().formation[0]),'5-4-1 defensivo')
   assert.deepEqual(await page.evaluate(()=>window.calls.slice(0,2)),['openHalf','closeHalf'])
   assert.deepEqual(errors,[])
   console.log('Host pause and resume OK',half.step)
   continue
  }
  if(view==='squads'){
   for(const id of ['TTS','CFC','IJU']){
    await page.locator('.crest-row [data-id='+id+']').click()
    assert.equal(await page.locator('.club-bar [data-short=true]').count(),0)
    for(const [sector,count] of Object.entries({GOL:1,ZAG:4,MEI:id==='IJU'?5:4,ATA:id==='IJU'?1:2})){
     await page.locator('.club-bar button[aria-label^='+sector+']').click()
     const shown=page.locator('.squad-list li:not(.ct-hide) .squad-who')
     assert.equal(await shown.count(),count,id+' '+sector)
     if(sector==='ZAG'&&id==='TTS')assert.match(await shown.allTextContents().then(a=>a.join()),/ZAG · origem CA/)
    }
   }
  }
  if(view==='half'){
   const panel=page.locator('section[aria-label=Intervalo]')
   await panel.locator('select').selectOption('3-5-2')
   await panel.getByRole('button',{name:/Enviar plano/}).click()
   await panel.getByText('Plano enviado',{exact:true}).waitFor({timeout:3000})
   const cmd=await page.evaluate(()=>window.plan)
   assert.equal(cmd.action,'halfPlan')
   assert.equal(cmd.formation,'3-5-2')
   assert.equal(cmd.windowId,'testhalf')
   assert.ok(!cmd.players)
  }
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
  if(!['groups','squads'].includes(view))for(const width of [1366,390,320]){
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

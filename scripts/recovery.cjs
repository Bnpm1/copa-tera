// Run against local Vite in a new isolated browser context.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage()
  await page.route('**/src/main.jsx*',r=>r.fulfill({contentType:'application/javascript',body:'window.testReady=true'}))
  await page.route('**/src/App.jsx*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\nexport {EMPTY,persist,readSave,newLeague,editRoster,mirrorClubs};'})
  })
  await page.goto('http://127.0.0.1:5173/')
  const result=await page.evaluate(async()=>{
   const {EMPTY,persist,readSave,newLeague,editRoster,mirrorClubs}=await import('/src/App.jsx')
   const d=EMPTY(),t=d.teams[0],players=t.players.map(p=>({...p,weightKg:87,heightCm:192}))
   d.teams=editRoster(d.teams,t.id,players,t.formation,t.coach)
   d.league=newLeague(d.teams)
   d.league.clubs=mirrorClubs(d.teams,d.league.clubs)
   const sample={result:{events:[{minute:77}],stats:[],clips:[]}}
   d.league.archive=[1,2,3,4].map(season=>({season,matches:[structuredClone(sample)]}))
   for(let i=1;i<=5;i++)await persist({...d,edition:10+i,updatedAt:1800000*i})
   const versions=await Promise.all(['current','backup','checkpoint0','checkpoint1','checkpoint2'].map(k=>readSave(k)))
   const next={...versions[4],updatedAt:1800000*6}
   await persist(next,{restoreFrom:versions[0]})
   const restored=await readSave(),previous=await readSave('backup')
   return {versions:versions.map(v=>v.edition),restored:restored.edition,previous:previous.edition,
    archive:restored.league.archive[0].matches[0].result.events[0].minute,
    weight:restored.league.clubs.find(c=>c.id===t.id).players[0].weightKg,height:restored.teams[0].players[0].heightCm}
  })
  console.log(result)
  assert.deepEqual(result,{versions:[15,14,13,14,12],restored:12,previous:15,archive:77,weight:87,height:192})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Run against local Vite in a new isolated browser context.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-precise-memory-info']})
 try{
  const page=await browser.newPage()
  await page.route('**/src/main.jsx*',r=>r.fulfill({contentType:'application/javascript',body:'window.testReady=true'}))
  await page.route('**/src/App.jsx*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\nexport {EMPTY,newLeague,leagueNext,simulate,develop,compactResult,DIVS};'})
  })
  await page.goto('http://127.0.0.1:5173/')
  const seasons=Number(process.argv[2]||4)
  const dev=await page.context().newCDPSession(page)
  await page.evaluate(async()=>{
   const api=await import('/src/App.jsx')
   window.league=api.newLeague(api.EMPTY().teams)
   let seed=41723
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  })
  for(let i=1;i<=seasons;i++){
   const row=await page.evaluate(async()=>{
    const {leagueNext,simulate,develop,compactResult,DIVS}=await import('/src/App.jsx')
    const l=window.league
    for(let rd=1;rd<=38;rd++)for(const d of DIVS)for(const g of l.fixtures[d].games){
     if(g.round!==rd)continue
     const [a,b]=g.slots.map(id=>l.clubs.find(t=>t.id===id))
     const result=simulate(a,b,{stage:g.stage,draw:true,drama:true,edition:l.season})
     l.clubs=develop(l.clubs,result,[],'Temporada '+l.season).clubs
     g.result=compactResult(result)
    }
    window.league=leagueNext(l)
    return {season:l.season,games:window.league.archive[0].matches.length,archive:window.league.archive.length}
   })
   assert.equal(row.games,1520);assert.equal(row.archive,i)
   await dev.send('HeapProfiler.collectGarbage')
   const heap=await dev.send('Runtime.getHeapUsage')
   console.log({...row,heapMiB:Math.round(heap.usedSize/1048576)})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

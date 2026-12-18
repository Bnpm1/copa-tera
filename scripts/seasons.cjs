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
   await route.fulfill({response,body:await response.text()+'\nexport {EMPTY,newLeague,leagueNext,simulate,develop,compactResult,DIVS,packSave,unpackSave,historyMatches,reportNames,MatchHistory,React};'})
  })
  await page.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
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
    const sample=l.fixtures[DIVS[0]].games[0].result
    window.league=leagueNext(l)
    const archived=window.league.archive[0].matches[0].result
    if(JSON.stringify(sample)!==JSON.stringify(archived))throw Error('Súmula alterada')
    return {season:l.season,games:window.league.archive[0].matches.length,archive:window.league.archive.length}
   })
   assert.equal(row.games,1520);assert.equal(row.archive,i)
   await dev.send('HeapProfiler.collectGarbage')
   const heap=await dev.send('Runtime.getHeapUsage')
   console.log({...row,heapMiB:Math.round(heap.usedSize/1048576)})
  }
  await page.evaluate(async()=>{
   const {packSave,unpackSave,EMPTY}=await import('/src/App.jsx')
   const saved=await packSave({...EMPTY(),league:window.league})
   const restored=await unpackSave(saved)
   window.restored=restored
   for(const [i,a] of restored.league.archive.entries()){
    for(const j of [0,9,10,761,1519]){
     const original=window.league.archive[i].matches[j]
     if(JSON.stringify(original)!==JSON.stringify(a.matches[j]))throw Error('Falha de restauração '+i+' '+j)
    }
   }
  })
  console.log('Restauração OK')
  const search=await page.evaluate(async()=>{
   const {historyMatches,reportNames,EMPTY}=await import('/src/App.jsx')
   const data={...EMPTY(),league:window.league}
   const start=performance.now(),rows=historyMatches(data),indexed=performance.now()
   const needle=reportNames(rows.at(-1).result)?.[0]||rows.at(-1).result.stage
   const cache=new WeakMap()
   const scan=()=>rows.filter(e=>{
    if(!cache.has(e))cache.set(e,[e.result.stage,...(reportNames(e.result)||[])].join(' ').toLowerCase())
    return cache.get(e).includes(needle.toLowerCase())
   }).length
   const hits=scan(),cold=performance.now(),repeat=scan(),warm=performance.now()
   if(!hits||hits!==repeat)throw Error('Busca inconsistente')
   const restored=historyMatches(window.restored)
   const check=performance.now()
   const restoredHits=restored.filter(e=>[e.result.stage,...(reportNames(e.result)||[])].join(' ').toLowerCase().includes(needle.toLowerCase())).length
   if(restoredHits!==hits)throw Error('Busca divergiu após restauração')
   console.log(restoredHits)
   return {size:rows.length,hits,restoredHits,restoredMs:performance.now()-check,indexMs:indexed-start,firstMs:cold-indexed,repeatMs:warm-cold}
  })
  console.log(search)
  const paint=await page.evaluate(async()=>{
   const {EMPTY,MatchHistory,React}=await import('/src/App.jsx')
   const {createRoot}=await import('/node_modules/.vite/deps/react-dom_client.js')
   const after=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()))))
   const root=createRoot(document.querySelector('#root'))
   root.render(React.createElement(MatchHistory,{data:{...EMPTY(),league:window.league},initial:'league'}))
   await after()
   document.querySelector('.filter-drawer').open=true
   const input=document.querySelector('.history-controls input')
   const times=[]
   for(const query of ['s','sé','sér','séri','série','série a','','s']){
    const start=performance.now()
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,query)
    input.dispatchEvent(new Event('input',{bubbles:true}))
    times.push([query,Math.round(await after()-start),document.querySelector('.history-numbers b')?.textContent])
   }
   const start=performance.now()
   document.querySelector('.history-game').click()
   const openMs=await after()-start
   if(!document.querySelector('.report-events'))throw Error('Súmula ausente')
   return {times,openMs,heapMiB:performance.memory.usedJSHeapSize/1048576}
  })
  console.log(JSON.stringify(paint))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Run the same fixtures as the screen matrix, but interact with the new panels.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {readFileSync,appendFileSync} from 'node:fs'
const exportsForTest='compactResult,EMPTY,makeTournament,newLeague,simulate,sides,studioCup,studioInfo,studioReport,TACTICS,openingSlots,LiveShape,Bracket,Setup,Arena,Live,MatchPreview,ResultDetails,ArchiveReplay,PlayerCatalog,PlayerCard,TeamsEditor,Market,MatchHistory,Records,Impact,Press,Hall,Roster,TacticalPitch,SavePanel,Studio,Podium,Campaign,Standings,RoundDesk,LeagueRatings'
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{
 name:'campo-vivo',enforce:'pre',transform(s,id){
  if(id.endsWith('/scripts/pc/screens.jsx'))return s+`
    const pending=Object.entries(league.fixtures).flatMap(([div,cup])=>cup.games.map(g=>({div,cup,g}))).sort((a,b)=>a.g.round-b.g.round)
    window.compactSeason=()=>{
     let chars=0
     for(const {g} of pending){
      g.result=A.compactResult(g.result)
      if(g.result.stats.length!==22)throw Error('Súmula compacta incompleta')
      chars+=JSON.stringify(g.result).length
     }
     return chars
    }
    window.releaseResults=()=>{for(const {g} of pending)delete g.result}
    let retainedChars=0
    window.roundBatch=i=>{
     const batch=pending.slice(i*10,i*10+10)
     for(const {cup,g} of batch){
      const pair=A.sides(g,cup).map(id=>league.clubs.find(c=>c.id===id))
      g.result=A.simulate(...pair,{id:g.id,draw:true,stage:'Rodada '+g.round})
      retainedChars+=JSON.stringify(g.result).length
      if(g.result.stats.length!==22)throw Error('Súmula incompleta')
     }
     extra[27].round=batch[0].g.round
     window.run(i%2?26:27)
     return {retainedChars,div:batch[0].div,round:batch[0].g.round,games:batch.length}
    }
  `
  if(id.endsWith('/src/App.jsx'))return s+'\nexport {'+exportsForTest+'};'
 }
}]})
let browser
try{
 await v.listen()
 const url=v.resolvedUrls.local[0]
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route(url,r=>r.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8').replace('/src/main.jsx','/scripts/pc/screens.jsx')}))
 page.setDefaultTimeout(240000)
 await page.goto(url)
 await page.waitForFunction(()=>window.ready,null,{timeout:240000})
 const session=await page.context().newCDPSession(page)
 const begin=performance.now(),duration=7200000
 // The client sees two virtual hours. Never pace the test against real time.
 await page.clock.install({time:new Date('2026-01-01T12:00:00Z')})
 await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'))
 let virtualMs=0
 let games=0
 for(let i=0;i<=152;i++){
  const next=Math.round(duration*i/152)
  if(next>virtualMs)await page.clock.fastForward(next-virtualMs)
  virtualMs=next
  const batch=i<152?await page.evaluate(i=>window.roundBatch(i),i):null
  games+=batch?.games||0
  const chars=await page.evaluate(()=>document.body.innerText.length)
  assert.ok(chars>50)
  assert.deepEqual(errors,[])
  if(i%8===0)await session.send('HeapProfiler.collectGarbage')
  const {usedSize}=await session.send('Runtime.getHeapUsage')
  const sample={i,virtualMs,realMs:Math.round(performance.now()-begin),games,chars,usedSize,batch}
  appendFileSync(process.env.TEMPORADA_LOG||'apoio/temporada.jsonl',JSON.stringify(sample)+'\n')
 }
 assert.equal(games,1520)
 // Measure retained scores separately on this disposable in-memory fixture.
 const checkpoint=async label=>{
  await session.send('HeapProfiler.collectGarbage')
  const {usedSize}=await session.send('Runtime.getHeapUsage')
  console.log(JSON.stringify({label,usedSize}))
 }
 await checkpoint('temporada')
 await page.evaluate(()=>window.run(1))
 await checkpoint('fora da tabela')
 console.log('Caracteres compactados',await page.evaluate(()=>window.compactSeason()))
 await checkpoint('arquivo da Liga')
 await page.evaluate(()=>window.releaseResults())
 await checkpoint('sem resultados sintéticos')
 console.log('38 rodadas concluídas',games)
}finally{await browser?.close();await v.close()}

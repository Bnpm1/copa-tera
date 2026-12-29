// Run the production Worker binary with no connection to the live championship.
import {preview} from 'vite'
import {chromium} from 'playwright'
import {readdirSync} from 'node:fs'
import {TACTICS,DETAIL_KEYS} from '../tv/club/model.js'
import assert from 'node:assert/strict'
const file=readdirSync('dist/assets').find(f=>/^live-engine-.*\.js$/.test(f))
assert.ok(file)
const server=await preview({preview:{port:4197,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage()
 await page.route('**/fixture',r=>r.fulfill({contentType:'text/html',body:'<main></main>'}))
 await page.goto('http://127.0.0.1:4197/fixture')
 const club=id=>({id,name:id,formation:'4-3-3',players:TACTICS['4-3-3'].map(([pos],i)=>({
  name:id+i,id:id+i,pos,ovr:65,detail:DETAIL_KEYS.map(()=>65),attrs:[65,65,65,65,65,65]}))})
 const report=await page.evaluate(async({file,a,b})=>{
  const worker=()=>new Worker('/assets/'+file,{type:'module'})
  const options={seed:'fixture',id:'test',engineVersion:'test',startedAt:'2026-01-01T00:00:00Z'}
  const message=(w,payload)=>new Promise((resolve,reject)=>{
   const watch=setTimeout(()=>reject(Error('Worker timeout')),90000)
   w.onerror=e=>{clearTimeout(watch);reject(Error(e.message))}
   w.onmessage=({data})=>{clearTimeout(watch);data.error?reject(Error(data.error)):resolve(data)}
   w.postMessage(payload)
  })
  const w=worker()
  const batch=await message(w,{batch:true,a,b,options:{...options,draw:true}})
  if(!batch.result.compact)throw Error('Uncompressed league result')
  const again=await message(w,{batch:true,a,b,options:{...options,draw:true}})
  if(JSON.stringify(batch.result)!==JSON.stringify(again.result))throw Error('Batch divergence')
  const instant=await message(w,{a,b,options})
  w.terminate()
  const live=worker()
  let update=await message(live,{a,b,options:{...options,earlyOpening:true},progressive:true}),count=0
  while(!update.complete){
   if(update.eventOffset!==count||update.result.events.length!==1)throw Error('Invalid event delta')
   count++
   update=await message(live,{drain:count>=8})
  }
  live.terminate()
  if(JSON.stringify(instant.result)!==JSON.stringify(update.result))throw Error('Worker divergence')
  for(const change of [false,true]){
   const match=worker()
   let half=await message(match,{a,b,options:{...options,interactiveHalf:true},progressive:true})
   while(!half.halftime&&!half.complete)half=await message(match,{})
   if(!half.halftime||half.eventOffset+1!==half.result.firstEnd)throw Error('No pause at injury time')
   const choices=change?{A:{formation:'5-4-1 defensivo',strategy:{press:-1,width:0,risk:-1}},B:{formation:'3-4-3 ofensivo',strategy:{risk:1,width:1,press:1}}}:{}
   const after=await message(match,{choices,drain:true})
   const events=after.result.events,start=half.result.firstEnd
   if(!after.complete||JSON.stringify(events.slice(0,start))!==JSON.stringify(instant.result.events.slice(0,start)))throw Error('First half changed')
   if(!change&&JSON.stringify(after.result)!==JSON.stringify(instant.result))throw Error('Empty choices changed match')
   if(change&&events.slice(start).some(e=>e.formations[0]!==choices.A.formation||e.formations[1]!==choices.B.formation))throw Error('Plans ignored')
   if(after.result.stats.map(p=>p.id).join()!==instant.result.stats.map(p=>p.id).join())throw Error('Players changed')
   match.terminate()
  }
  return {count,events:update.result.events.length,score:update.result.score}
 },{file,a:club('A'),b:club('B')})
 assert.equal(report.count,8)
 console.log('Worker OK',report)
}finally{await browser.close();server.httpServer.close()}

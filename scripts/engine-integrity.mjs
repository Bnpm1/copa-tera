import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:5196,strictPort:true},plugins:[{
 name:'integrity-test',enforce:'pre',transform(code,id){
  if(!id.endsWith('/src/App.jsx'))return
  return code.replace('}prev=side;',`}
// Replace just the event selection for the disciplinary scenarios.
if(opts.force && dismissed[1-opts.side]<5 && m>=6&&!restartInfo&&!offsidePlan&&last?.type!=='goal'){
 side=opts.side
 type=opts.force==='yellow'?'yellow':'red'
}
prev=side;`).replace(' if(type===\'tackle\'||type===\'dribble\'){\n  if(carrier)p=carrier;',`
 if(opts.force==='yellow'&&type==='yellow')other=defenders[0]
 if(type==='tackle'||type==='dribble'){
  if(carrier)p=carrier;`)+
  '\nexport {develop,extraBroadcast,fixtureOptions,simulate}'
 }
}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
 const page=await browser.newPage()
 await page.route('**/contract',r=>r.fulfill({contentType:'text/html',body:'<main/>'}))
 await page.goto('http://127.0.0.1:5196/contract')
 const result=await page.evaluate(async()=>{
  const m=await import('/src/App.jsx')
  const [a,b]=m.initialCareer().teams
  const opts={id:'fixed',seed:'cup-12',engineVersion:'test',startedAt:'2026-01-01T00:00:00Z',extraTime:true,drama:true}
  const original=JSON.stringify([a,b])
  const quick=m.planLiveMatch(a,b,opts).result
  const next=m.liveWindow(a,b,{...opts,earlyOpening:true})
  next(false);next(false)
  const full=next(true).result
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  if(!equal(quick,full))throw Error('Divergence at '+Object.keys(quick).filter(k=>!equal(quick[k],full[k])).join(','))
  if(!equal(m.develop([a,b],quick),m.develop([a,b],full)))throw Error('Evolution divergence')
  if(original!==JSON.stringify([a,b]))throw Error('Mutated roster')
  const fresh=m.fixtureOptions(opts)
  if('seed' in fresh||m.liveWindow(a,b,{...fresh,earlyOpening:true})(false).complete!==false)throw Error('Precomputed fixture')
  if(m.extraBroadcast(2,{type:'var'})!==2400||m.extraBroadcast(2,{type:'goal'})!==0)throw Error('VAR timing')
  const rows=[]
  for(const [force,side] of [['red',0],['red',1],['yellow',0]]){
   const r=m.planLiveMatch(a,b,{...opts,force,side}).result
   const expelled=r.stats.filter(p=>p.team===[b,a][side].id&&p.red)
   if(r.forfeit||r.end!==r.events.length||r.end<90||expelled.length<5)throw Error('Stopped after red '+JSON.stringify([r.end,expelled.length]))
   for(const p of expelled)if(r.events.slice(p.minutes).some(e=>e.player===p.id||e.other===p.id))throw Error('Dismissed participant '+p.id)
   if(force==='yellow'&&!r.events.some(e=>e.card==='secondYellow'))throw Error('Missing second yellow')
   rows.push(r.score)
  }
  return rows
 })
 assert.equal(result.length,3)
 console.log('Seed, progressive replay, training, unseeded fixture, VAR, second yellow and five dismissals OK')
}finally{await browser?.close();await server.close()}

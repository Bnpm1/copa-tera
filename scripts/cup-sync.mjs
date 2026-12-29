// Exercise the UI's fixture builder and report serializer against the real state machine.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { change } from '../tv/club/state.js'
import assert from 'node:assert/strict'

const server = await createServer({configFile:false,server:{host:'127.0.0.1',port:5186,strictPort:true},
  plugins:[{name:'cup-contract',enforce:'pre',transform(code,id){
    if (!id.endsWith('/src/App.jsx')) return
    const report=code.slice(code.indexOf(' function publicReport('),code.indexOf(' const finishedCount='))
    return code+'\nexport {makeTournament,sides,applyResult,cupSize,FORMATS,reconcileCup};\n'+
      'export function serialize(cupTeams,...args){'+report+';return publicReport(...args)}'
  }}]})
let browser
try {
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
  const page=await browser.newPage()
  await page.route('**/contract',r=>r.fulfill({contentType:'text/html',body:'<main></main>'}))
  await page.goto('http://127.0.0.1:5186/contract')
  const {clubs,formats}=await page.evaluate(async()=>{
    const m=await import('/src/App.jsx')
    const clubs=m.initialCareer().teams
    const formats={}
    for(const f of Object.keys(m.FORMATS)){
      const ids=clubs.slice(0,m.cupSize(f)||13).map(c=>c.id)
      let t=m.makeTournament(f,ids,ids.slice(0,Math.max(0,2*(ids.length-8))))
      const report=()=>m.serialize(clubs,t,99)
      const reports=[report()]
      for(const g of t.games){
        const teams=m.sides(g,t)
        const tied=reports.length%2===0
        t=m.applyResult(t,g.id,{teams,score:tied?[1,1]:[2,0],pen:tied&&!g.draw?[3,4]:null,events:[],stats:[]})
        if(m.reconcileCup(t,99,reports.at(-1),clubs,m.sides)!=='pending')throw Error(f+' '+g.id)
        reports.push(report())
      }
      formats[f]=reports
    }
    return JSON.parse(JSON.stringify({clubs,formats}))
  })
  const admin={role:'admin'}
  for(const [format,reports] of Object.entries(formats)){
    let s=change(null,{action:'seed',clubs},admin).state
    for(const [i,report] of reports.entries()){
      const action=i===0?'start':i===reports.length-1?'finish':'report'
      s=change(s,{action,version:s.version,run:s.run,report},admin).state
      if(i===0){
        const index=report.games.findIndex(g=>g.clubIds?.every(Boolean))
        const game=report.games[index]
        const windowId='window-123'
        const before=s.clubs
        const command=(action,extra={},actor=admin)=>change(s,{action,run:s.run,version:s.version,windowId,index,matchId:game.matchId,...extra},actor).state
        const [a,b]=game.clubIds.map(club=>({role:'president',club}))
        const outsider={role:'president',club:clubs.find(c=>!game.clubIds.includes(c.id)).id}
        const plan={formation:'4-4-2 defensivo',strategy:{press:1,risk:0,width:-1}}
        assert.throws(()=>command('openHalf',{},a))
        s=command('openHalf')
        assert.throws(()=>command('halfPlan',plan,outsider))
        assert.throws(()=>command('halfPlan',plan))
        assert.throws(()=>command('halfPlan',{...plan,formation:'invalid'},b))
        assert.throws(()=>command('halfPlan',{...plan,strategy:{...plan.strategy,risk:2}},b))
        assert.throws(()=>command('halfPlan',{...plan,windowId:'previous'},a))
        assert.throws(()=>command('closeHalf',{},a))
        const version=s.version
        s=command('halfPlan',{...plan,club:b.club,players:[]},a)
        assert.deepEqual(s.halftime.plans,{[a.club]:plan})
        s=command('halfPlan',{...plan,version},b)
        s=command('closeHalf')
        assert.deepEqual(s.halftime.plans,{[a.club]:plan,[b.club]:plan})
        assert.deepEqual(s.clubs,before)
        assert.throws(()=>command('halfPlan',plan,a))
        assert.deepEqual(command('closeHalf').halftime,s.halftime)
      }
    }
    assert.ok(!s.halftime)
    assert.equal(s.phase,'closed')
    assert.equal(s.titles.at(-1).championId,reports.at(-1).championId)
    console.log(format,reports.length-1,'OK')
  }
} finally {await browser?.close();await server.close()}

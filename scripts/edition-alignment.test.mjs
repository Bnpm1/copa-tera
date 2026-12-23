import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { alignmentPlan } from './edition-alignment.mjs'
import { EDITION_ALIGNMENT, FIRST_TITLES, alignOfficialSave, sharedHistory } from '../tv/club/editions.js'
import { change } from '../tv/club/state.js'

function fixture() {
  const clubs = [...new Map(FIRST_TITLES.map(t => [t.championId, { id:t.championId, name:t.champion, players:[] }])).values()]
  const privateData = { version:4, edition:9, teams:clubs, history:FIRST_TITLES.slice(0,3).map((t,i)=>({...t,edition:i+7})),
    cupArchive:FIRST_TITLES.slice(0,3).map((t,i)=>({edition:i+7,gameId:'F',result:{id:'game'+i,edition:i+7,stage:'Final',teams:[t.championId,'MBJ'],score:[2,1],stats:[]}})) }
  const officialTitles = [7,8].map((edition, i) => ({ ...FIRST_TITLES[i+3], edition }))
  const archives = Object.fromEntries(officialTitles.filter(t => t.edition === 8).map(t => ['run'+t.edition, {
    run:'run'+t.edition, clubs,
    report:{edition:t.edition,champion:t.champion,championId:t.championId,games:[{stage:'Final',names:['A','B'],score:[2,1]}],ranking:[],table:[]},
  }]))
  const state = {version:17,nextEdition:9,phase:'closed',clubs,offers:[{status:'pending'}],titles:officialTitles,
    archives:[{id:'run8',edition:8}],run:'run8',report:archives.run8.report}
  return {state,privateData,archives}
}
test('one exact historical list, next edition 6, all source data untouched',()=>{
  const input=fixture(), before=structuredClone(input), plan=alignmentPlan(input)
  assert.deepEqual(input,before)
  assert.deepEqual(plan.state.titles.map(t=>[t.edition,t.championId]),[[1,'KMK'],[2,'REU'],[3,'JRF'],[4,'KMK'],[5,'MBJ']])
  assert.equal(plan.state.nextEdition,6)
  assert.equal(plan.state.report.edition,5)
  assert.equal(plan.state.version,18)
  assert.deepEqual(plan.state.clubs,input.state.clubs)
  assert.deepEqual(plan.state.offers,input.state.offers)
  assert.deepEqual(plan.archives.map(a=>a.report.edition),[1,2,3,4,5])
  assert.deepEqual(plan.archives[3].source,{mode:'official-title',edition:7,run:null})
  assert.deepEqual(plan.archives[3].report.games,[])
  assert.deepEqual(plan.archives[4].source,{mode:'official',edition:8,run:'run8'})
  assert.deepEqual(plan.archives[4].report.games,input.archives.run8.report.games)
  assert.deepEqual(plan.archives.slice(0,3).map(a=>a.report.games),[[],[],[]])
  assert.deepEqual(plan.archives[0].source,{mode:'declared-title',edition:1,run:null})
})
test('abort instead of guessing when sources differ, are missing, running or already migrated',()=>{
  for(const mutate of [
    f=>f.state.phase='running',
    f=>f.state.archives.push({id:'run9',edition:9}),
    f=>delete f.archives.run8,
    f=>f.state.nextEdition=10,
    f=>f.state.titles.push({edition:9,championId:'KMK'}),
    f=>f.state.editionAlignment=EDITION_ALIGNMENT,
    f=>f.archives.run8.report.championId='KMK',
    f=>f.state.titles.find(t=>t.edition===8).championId='KMK',
  ]){const input=fixture();mutate(input);assert.throws(()=>alignmentPlan(input))}
})
test('missing or divergent private spreadsheet history does not change declared titles or invent games',()=>{
  const input=fixture();input.privateData.history[1].championId='MBJ';input.privateData.history=[]
  const plan=alignmentPlan(input)
  assert.deepEqual(plan.state.titles.map(t=>t.championId),['KMK','REU','JRF','KMK','MBJ'])
  assert.deepEqual(plan.archives.slice(0,3).map(a=>a.report.games),[[],[],[]])
})
test('an existing historical title without games does not invent a campaign',()=>{
  const input=fixture();input.privateData.cupArchive=[]
  const plan=alignmentPlan(input)
  assert.equal(plan.archives[0].report.games.length,0)
  assert.match(plan.archives[0].report.format,/sem partidas/)
  assert.equal(plan.state.titles[0].championId,'KMK')
})
test('official cache renumbers titles 7-8 to canonical 4-5 and preserves the source',()=>{
  const input=fixture(), shared=alignmentPlan(input).state
  const old={edition:8,clubRun:'run8',history:input.state.titles,cupArchive:[{edition:7,result:{edition:7,id:'original',score:[1,0]}}],
    tournament:{games:[{id:'F',result:{edition:8,id:'final',score:[2,0]}}]},teams:input.state.clubs,league:{season:8}}
  const copy=structuredClone(old), next=alignOfficialSave(old,shared)
  assert.deepEqual(old,copy)
  assert.equal(next.edition,5);assert.equal(next.clubRun,shared.run)
  assert.deepEqual(next.history.map(t=>t.edition),[4,5])
  assert.equal(next.cupArchive[0].edition,4)
  assert.deepEqual(next.tournament.games[0].result,{edition:5,id:'final',score:[2,0]})
  assert.strictEqual(next.teams,old.teams);assert.strictEqual(next.league,old.league)
  assert.strictEqual(alignOfficialSave(next,shared),next)
  assert.strictEqual(alignOfficialSave(old,input.state),old)
  assert.equal(alignOfficialSave({...old,tournament:null},shared).edition,6)
  const history=sharedHistory(next,shared)
  assert.deepEqual(history.map(t=>t.edition),[5,4,3,2,1])
  assert.equal(history.filter(t=>t.championId==='KMK').length,2)
})
test('future real title is not erased while publication is pending',()=>{
  const shared=alignmentPlan(fixture()).state
  shared.phase='running';shared.report={edition:6}
  const data={history:[{edition:6,championId:'LIM',champion:'Limoeiro'}]}
  assert.equal(sharedHistory(data,shared)[0].edition,6)
  shared.titles.push(data.history[0]);assert.equal(sharedHistory(data,shared).length,6)
})
test('query oficial canonicalizes to the shared root app and storage',()=>{
  const entry=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8')
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
  const career=readFileSync(new URL('../src/private-career.js',import.meta.url),'utf8')
  const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')
  assert(!entry.includes('officialMode'));assert(entry.includes('<Private'))
  assert(entry.includes("url.searchParams.delete('oficial')"))
  assert(entry.includes('<Session admin>'));assert(entry.includes('official={session}'))
  assert(career.includes("'futTeraPrivate', 'shared-admin'"))
  assert(rules.includes('match /futTeraPrivate/shared-admin')&&rules.includes('allow create, update: if admin() && validCareerIndex()'))
  assert(app.includes("Entre com qualquer conta de administrador"))
  const privateEntry=readFileSync(new URL('../src/Private.jsx',import.meta.url),'utf8')
  // Firebase vazio: a carreira publicada entra sozinha, sem botão nem confirmação.
  assert(privateEntry.includes('prepareCareer(initialCareer())')&&!privateEntry.includes('window.confirm'))
  assert(!privateEntry.includes('legacyCareer')&&!privateEntry.includes('Importar deste navegador'))
})
test('existing action authorization still rejects presidents starting a Cup',()=>{
  assert.throws(()=>change(fixture().state,{action:'start',version:17},{role:'president',club:'KMK'}),/Acesso não autorizado/)
})

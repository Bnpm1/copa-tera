import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'fflate'
import {FIRST_TITLES,EDITION_ALIGNMENT} from '../tv/club/editions.js'
const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const line=p=>s.split('\n').find(l=>l.startsWith(p))
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1))
const source=[cut('const RAW =','function restartCompetitions'),line('const FORMATS='),line('const EMPTY='),line('const emptyPool='),cut('const blocks=','async function savePair'),cut('const TACTICS=','function aggregate('),cut('function growthFactor(','function finishEdition'),cut('function balancedRoster','function ScoreLine('),line('function archiveMatches('),cut('const GROUNDS=','const Stadium=')].join('\n')
const {newLeague,EMPTY,leagueNext,simulate,develop,compactResult,DIVS,packSave,saveBytes,unpackSave}=Function('gunzipSync','FIRST_TITLES','EDITION_ALIGNMENT',source+';return {newLeague,EMPTY,leagueNext,simulate,develop,compactResult,DIVS,packSave,saveBytes,unpackSave}')(gunzipSync,FIRST_TITLES,EDITION_ALIGNMENT)
let d=EMPTY(),l=newLeague(d.teams),start=Date.now()
const n=Number(process.argv[2]||24)
for(let i=1;i<=n;i++){
 for(let round=1;round<=38;round++)for(const div of DIVS){
  for(const g of l.fixtures[div].games.filter(g=>g.round===round)){
   const [a,b]=g.slots.map(id=>l.clubs.find(c=>c.id===id))
   const r=simulate(a,b,{stage:g.stage,draw:true,edition:i,drama:true})
   Object.assign(l,develop(l.clubs,r,l.news,'Temporada '+i+' • Série '+div+' • R'+round))
   g.result=compactResult(r)
  }
 }
 l=leagueNext(l)
 assert.equal(l.season,i+1);assert.equal(l.archive[0].matches.length,1520)
 assert.equal(new Set(Object.values(l.groups).flat()).size,80)
 for(const k of DIVS)assert.equal(l.groups[k].length,20)
 const snapshot=await packSave({...d,league:l})
 console.log(JSON.stringify({season:i,games:1520*i,bytes:saveBytes(snapshot),elapsed:(Date.now()-start)/1000,heap:process.memoryUsage().heapUsed}))
 if(i===n){
  const restored=await unpackSave(snapshot)
  assert.equal(restored.league.archive.length,n)
  for(const a of restored.league.archive){assert.equal(a.matches.length,1520);assert.ok(a.matches[0].result.stats.length)}
  console.log('restore OK')
 }
}

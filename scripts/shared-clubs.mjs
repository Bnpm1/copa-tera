import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'fflate'
import {FIRST_TITLES,EDITION_ALIGNMENT} from '../tv/club/editions.js'
const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const line=p=>s.split('\n').find(l=>l.startsWith(p))
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1))
const source=[cut('const RAW =','function restartCompetitions'),line('const FORMATS='),line('const EMPTY='),line('const emptyPool='),cut('const blocks=','async function savePair'),cut('const TACTICS=','function aggregate('),cut('function growthFactor(','function finishEdition'),cut('function balancedRoster','function ScoreLine('),line('function archiveMatches('),cut('const GROUNDS=','const Stadium=')].join('\n')
const {EMPTY,newLeague,saveClubs,migrateClubs,tacticalLineup,packSave,unpackSave,athlete}=Function('gunzipSync','FIRST_TITLES','EDITION_ALIGNMENT',source+';return {EMPTY,newLeague,saveClubs,migrateClubs,tacticalLineup,packSave,unpackSave,athlete}')(gunzipSync,FIRST_TITLES,EDITION_ALIGNMENT)
let d=EMPTY()
d.league=newLeague(d.teams)
const c=d.teams[0],l=d.league.clubs[0]
c.players[0]=athlete(c.players[0].id,'Goleiro','GOL',92)
l.players[0]=athlete(l.players[0].id,'Outro','GOL',51)
const verify=()=>{
 const a=d.teams[0],b=d.league.clubs[0]
 for(const k of ['name','coach','formation','color','groundName','crestData'])assert.equal(a[k],b[k])
 const XI=t=>tacticalLineup(t).map(x=>[x.pos,x.player?.id,x.player?.name])
 assert.deepEqual(XI(a),XI(b))
 assert.equal(a.players[0].ovr,c.players[0].ovr)
 assert.equal(b.players[0].ovr,l.players[0].ovr)
 assert.notEqual(a.players[0].ovr,b.players[0].ovr)
 for(const clubs of [d.teams,d.league.clubs]){
  const ids=clubs.flatMap(t=>t.players.map(p=>p.id))
  assert.equal(new Set(ids).size,ids.length)
 }
}
d=saveClubs(d,false,[{...c,formation:'4-4-2',color:'#889911',coach:'ABC',groundName:'Arena',crestData:'teste',name:'Novo'},...d.teams.slice(1)])
verify()
const a=d.league.clubs[0]
d=saveClubs(d,true,[{...a,name:'Volta',crestData:null,players:a.players.map((p,i)=>i===1?{...p,name:'Novo lateral'}:p)},...d.league.clubs.slice(1)])
assert.equal(d.teams[0].players[1].name,'Novo lateral')
verify()
const swap=(clubs,i,j)=>clubs.map((t,n)=>n===i||n===j?{...t,players:t.players.map((p,k)=>k===2?clubs[n===i?j:i].players[k]:p)}:t)
d=saveClubs(d,true,swap(d.league.clubs,0,1))
verify()
const old=d.teams[0].players[2]
d=saveClubs(d,true,swap(d.league.clubs,0,20))
verify()
d=saveClubs(d,true,swap(d.league.clubs,0,20))
assert.deepEqual(old,d.teams[0].players[2])
verify()
d=await unpackSave(await packSave(d))
verify()
const legacy=EMPTY()
delete legacy.sharedClubs
legacy.league=newLeague(legacy.teams)
legacy.league.clubs[0].crestData='personalizado'
legacy.league.clubs[0].players[2].name='Edição da Liga'
const migrated=migrateClubs(legacy)
assert.equal(migrated.teams[0].crestData,'personalizado')
assert.equal(migrated.teams[0].players[2].name,'Edição da Liga')
console.log('Cadastro, titulares, OVR, trocas, restauração e migração OK')

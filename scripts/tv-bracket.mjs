import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
const line=p=>app.split('\n').find(s=>s.startsWith(p))
const cut=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)))
const source=[line('const teamOf='),line('const FORMATS='),cut('const winner=r=>','function standings('),line('function standings('),line('function nextReady('),cut('function editionAwards(','// Keep lightweight samples'),cut('function goalLog(','function studioFrame(')].join('\n')
const {makeTournament,studioCup,studioInfo,sides,winner}=Function('shuffle','validTeam','betMarkets',source+'\nreturn {makeTournament,studioCup,studioInfo,sides,winner}')(x=>x,Boolean,()=>[])
for(const format of ['double','ten','tenDouble','league']){
 const ids=Array.from({length:format==='double'?8:10},(_,i)=>'Clube '+i)
 const teams=ids.map(id=>({id,name:id,private:'never-send'}))
 const t=makeTournament(format,ids,ids.slice(0,4))
 for(const [i,g] of t.games.entries()){
  const feed=studioCup(t,teams,1,{matchId:g.id})
  assert.equal(feed.games[i].state,'live')
  assert.ok(!JSON.stringify(feed).includes('never-send'))
  const clubs=sides(g,t)
  assert.ok(clubs.every(Boolean));assert.deepEqual(feed.games[i].names,clubs)
  g.result={teams:clubs,score:[2,2],pen:[4,5]}
  if(format==='league')g.result={teams:clubs,score:[1,0]}
  const after=studioCup(t,teams,1,null)
  assert.equal(after.games[i].state,'done')
  assert.equal(after.games[i].win,format==='league'?0:1)
 }
 const final=studioCup(t,teams,1,null)
 assert.equal(final.champion,format==='league'?final.table[0][0]:winner(t.games.at(-1).result))
 console.log(format,t.games.length,'OK')
}
for(const [kind,mode] of [['cup','league'],['friendly','league'],['demo','cup']]){
 assert.deepEqual(studioInfo({kind,mode,result:{private:true}}),{type:'info',match:null})
}

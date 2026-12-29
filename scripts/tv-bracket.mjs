import assert from 'node:assert/strict'
import {createServer} from 'vite'
globalThis.location=new URL('http://localhost/')
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},plugins:[{
 name:'bracket-test',enforce:'pre',transform(code,id){
  if(id.endsWith('/src/App.jsx'))return code+'\nexport {makeTournament,studioCup,studioInfo,sides,winner}'
 }
}]})
try {
const {makeTournament,studioCup,studioInfo,sides,winner,initialCareer}=await server.ssrLoadModule('/src/App.jsx')
for(const format of ['double','ten','tenDouble','league']){
 const teams=initialCareer().teams.slice(0,format==='double'?8:10).map(t=>({...t,private:'never-send'}))
 const ids=teams.map(t=>t.id)
 const t=makeTournament(format,ids,ids.slice(0,4))
 for(const g of t.games)g.simulation={seed:'never-send'}
 for(const [i,g] of t.games.entries()){
  const feed=studioCup(t,teams,1,{matchId:g.id})
  assert.equal(feed.games[i].state,'live')
  assert.ok(!JSON.stringify(feed).includes('never-send'))
  const clubs=sides(g,t)
  assert.ok(clubs.every(Boolean));assert.deepEqual(feed.games[i].names,clubs.map(id=>teams.find(t=>t.id===id).name))
  g.result={teams:clubs,score:[2,2],pen:[4,5]}
  if(format==='league')g.result={teams:clubs,score:[1,0]}
  const after=studioCup(t,teams,1,null)
  assert.equal(after.games[i].state,'done')
  assert.equal(after.games[i].win,format==='league'?0:1)
 }
 const final=studioCup(t,teams,1,null)
 assert.equal(final.championId,format==='league'?final.table[0][7]:winner(t.games.at(-1).result))
 console.log(format,t.games.length,'OK')
}
for(const [kind,mode] of [['cup','league'],['friendly','league'],['demo','cup']]){
 assert.deepEqual(studioInfo({kind,mode,result:{private:true}}),{type:'info',match:null})
}
} finally { await server.close() }

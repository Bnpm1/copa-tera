// Exercise the actual app module without writing to browser storage.
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',plugins:[{
 name:'expose-test-only',enforce:'pre',transform(s,id){
  if(id.endsWith('/src/App.jsx'))return s+'\nexport {inPenaltyArea,stoppage,closeEdition,previousSeeds,finishEdition,EMPTY,openingSlots,squadNo,validTeam,makeTournament,sides,standings,simulate,newLeague,admitNew,leagueNext,migrateRatings,packSave,unpackSave,compactResult};'
 }
}]})
try{
 const api=await vite.ssrLoadModule('/src/App.jsx')
 const d=api.EMPTY(),ids=d.teams.map(t=>t.id),lim=d.teams.find(t=>t.id==='LIM')
 assert.equal(new Set(ids).size,13)
 assert.ok(d.teams.every(api.validTeam))
 for(const side of [0,1]){
  const inside=(x,y)=>api.inPenaltyArea({x:side?1000-x:x,y},side)
  assert.ok(inside(830,120)&&inside(975,430)&&!inside(829,275)&&!inside(880,119)&&!inside(880,431))
 }
 assert.equal(api.stoppage([]),0)
 assert.equal(api.stoppage([{type:'yellow'},{type:'injury'},{type:'goal'}]),2)
 const cartoon=d.teams.find(t=>t.id==='XPP')
 assert.ok(api.openingSlots(cartoon).every(z=>z.photo[1]===13))
 const stale={...d,cartoonV2:false,teams:d.teams.map(t=>t===cartoon?{...t,name:'Xupaypau'}:t),tournament:{games:[{result:{stats:[{id:'XPP-0',name:'Irmão do Giovanni',g:2}]}}]}}
 const updated=api.migrateRatings(stale)
 assert.equal(updated.teams.find(t=>t.id==='XPP').name,'Cartoon FC')
 assert.deepEqual(updated.tournament.games[0].result.stats[0],{id:'XPP-0',name:'Musculoso',g:2})
 const slots=api.openingSlots(lim)
 assert.deepEqual(slots.map(z=>api.squadNo(lim,z.player)),[1,2,3,4,6,5,8,11,10,7,9])
 assert.deepEqual(slots.filter(z=>z.captain).map(z=>z.player.name),['Cebolinha'])
 assert.equal(new Set(slots.map(z=>z.photo.join())).size,11)
 assert.deepEqual([...new Set(slots.map(z=>z.wave))].map(w=>slots.filter(z=>z.wave===w).length),[1,4,2,3,1])
 for(const [format,n,length] of [['double',8,14],['ten',10,10],['tenDouble',10,16],['twelve',12,12],['twelveDouble',12,18],['thirteen',13,13],['thirteenDouble',13,19]]){
  for(let start=0;start<n;start++){
   const teams=ids.slice(0,n),pre=[...teams.slice(start),...teams.slice(0,start)].slice(0,2*(n-8))
   const t=api.makeTournament(format,teams,pre)
   assert.equal(t.games.length,length)
   const reached=new Set()
   for(const g of t.games){
    const pair=api.sides(g,t)
    assert.ok(pair.every(id=>teams.includes(id))&&pair[0]!==pair[1])
    pair.forEach(id=>reached.add(id))
    g.result={teams:pair,events:[],stats:[],score:pair[1]==='LIM'?[0,1]:[1,0]}
   }
   assert.equal(reached.size,n)
   if(n===13){
    const next=api.closeEdition(api.finishEdition({...d,tournament:t}))
    assert.equal(next.history[0].championId,'LIM')
    assert.equal(next.tournament,null)
    assert.equal(next.cupArchive.length,length)
    assert.equal(api.closeEdition(next),next)
    const seeds=api.previousSeeds(next.history[0],next.teams,ids)
    assert.equal(seeds.length,3)
    const bracket=api.makeTournament(format,ids,ids.filter(id=>!seeds.includes(id)))
    assert.ok(seeds.every(id=>bracket.games.some(g=>['q','uq'].includes(g.col)&&g.slots.includes(id))))
   }
   if(n===13)assert.equal(t.games.filter(g=>['q','uq'].includes(g.col)).flatMap(g=>g.result.teams).filter(id=>id==='LIM').length,1)
  }
  console.log(format,length,'OK')
 }
 const table=api.makeTournament('league',ids)
 assert.equal(new Set(table.games.map(g=>g.slots.slice().sort().join())).size,78)
 assert.equal(table.games.length,78)
 for(const id of ids)assert.equal(new Set(table.games.filter(g=>g.slots.includes(id)).map(g=>g.round)).size,12)
 for(const id of ids)assert.equal(table.games.filter(g=>g.slots[0]===id).length,6)
 const old={...d,teams:d.teams.filter(t=>t!==lim)}
 old.tournament=api.makeTournament('twelveDouble',ids.slice(0,12),ids.slice(0,8))
 old.league=api.newLeague(old.teams)
 const verify=l=>{
  assert.equal(l.groups.D.length,20)
  assert.ok(l.groups.D.includes('LIM'))
  assert.equal(new Set(l.clubs.map(t=>t.id)).size,80)
  assert.equal(l.fixtures.D.games.filter(g=>g.slots.includes('LIM')).length,38)
  assert.ok(l.fixtures.D.games.every(g=>g.slots.every(id=>l.groups.D.includes(id))))
 }
 verify(api.newLeague(d.teams))
 const protectedClub=old.league.clubs.at(-1)
 protectedClub.crestData='custom'
 const migrated=api.migrateRatings(old)
 verify(migrated.league)
 assert.ok(migrated.league.clubs.includes(protectedClub))
 assert.equal(api.migrateRatings(migrated).teams.length,13)
 assert.deepEqual(migrated.tournament,old.tournament)
 const game=old.league.fixtures.D.games[0]
 game.result={teams:game.slots,score:[1,0],compact:true,stats:[],events:[]}
 const active=api.migrateRatings(old)
 assert.equal(active.league,old.league)
 for(const t of Object.values(active.league.fixtures))for(const g of t.games)
  g.result??={teams:g.slots,score:[0,0],compact:true,stats:[],events:[]}
 const next=api.admitNew(api.leagueNext(active.league),active.teams)
 verify(next)
 assert.equal(next.archive[0].matches.length,1520)
 const restored=await api.unpackSave(await api.packSave({...active,league:next}))
 verify(restored.league)
 assert.equal(restored.teams.length,13)
 const league=api.newLeague(d.teams)
 for(const g of league.fixtures.D.games){
  const teams=g.slots.map(id=>league.clubs.find(t=>t.id===id))
  g.result=api.compactResult(api.simulate(...teams,{draw:true}))
 }
 assert.equal(api.standings(league.fixtures.D).find(r=>r.id==='LIM').J,38)
 console.log('LIM • 13 clubes, 78 jogos, migração, arquivo, restauração e 380 partidas da Série D OK')
}finally{await vite.close()}

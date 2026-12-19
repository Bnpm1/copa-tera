// node scripts/expansion.cjs
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require.resolve('../src/App.jsx'),'utf8');
function section(from,to){
 const i=src.indexOf(from),j=src.indexOf(to,i+1);
 assert.ok(i>=0&&j>i,from);
 return src.slice(i,j);
}
const {INITIAL_TEAMS,validTeam,tacticalLineup,squadNo,captainSlot,makeTournament,sides,newLeague,expandClubs,admitNew,simulate,finishEdition,migrateRatings}=Function([
 section('const RAW =','const HISTORY='),
 section('const TACTICS=','function fieldPositions('),
 section('const GROUNDS=','const Stadium='),
 section('function fieldPositions(','function simulate('),
 section('function simulate(','// The same timeline'),
 section('function balancedRoster','// Keep batch results'),
 'return {INITIAL_TEAMS,validTeam,tacticalLineup,squadNo,captainSlot,makeTournament,sides,newLeague,expandClubs,admitNew,simulate,finishEdition,migrateRatings}'
].join('\n'))();
const teams=INITIAL_TEAMS(),ids=teams.map(t=>t.id);
assert.equal(new Set(ids).size,13);
assert.ok(teams.every(validTeam));
for(const [id,numbers] of Object.entries({MBJ:[1,2,3,4,6,5,8,10,11,7,9],IJU:[1,2,4,3,6,5,8,10,11,7,9],GDF:[1,2,3,4,6,5,8,10,7,9,11]})){
 const t=teams.find(c=>c.id===id),slots=tacticalLineup(t);
 assert.ok(slots.every(z=>z.pos===z.player.pos));
 assert.deepEqual(slots.map((z,i)=>squadNo(t,z.player,i)),numbers);
 if(id==='IJU')assert.equal(captainSlot(t,slots).player.name,'Palhaço do Caos');
}
for(const [format,n,count] of [['double',8,14],['ten',10,10],['tenDouble',10,16],['twelve',12,12],['twelveDouble',12,18],['league',12,66]]){
 const clubs=ids.slice(0,n),pre=clubs.slice(0,2*(n-8)),cup=makeTournament(format,clubs,pre);
 assert.equal(cup.games.length,count);
 if(n===12&&format!=='league')assert.throws(()=>makeTournament(format,clubs,Array(8).fill('IJU')));
 const played=new Set();
 for(const g of cup.games){
  const pair=sides(g,cup);
  assert.ok(pair.every(id=>clubs.includes(id))&&pair[0]!==pair[1]);
  pair.forEach(id=>played.add(id));
  g.result=simulate(...pair.map(id=>teams.find(c=>c.id===id)),{draw:!!g.draw,final:!!g.final});
  assert.deepEqual(g.result.teams,pair);
  assert.equal(g.result.stats.length,22);
  assert.ok(g.result.score.every(Number.isFinite));
 }
 assert.equal(played.size,n);
 if(format==='league')assert.equal(new Set(cup.games.map(g=>[...g.slots].sort().join('-'))).size,66);
 const done=finishEdition({edition:8,history:[],teams,tournament:cup});
 assert.ok(clubs.includes(done.history[0].championId));
 console.log(format,count);
}
function checkLeague(l,expected=ids){
 assert.equal(l.clubs.length,80);
 assert.equal(new Set(Object.values(l.groups).flat()).size,80);
 assert.ok(expected.every(id=>l.groups.D.includes(id)));
 for(const [div,f] of Object.entries(l.fixtures)){
  assert.equal(f.games.length,380);
  for(const id of l.groups[div])assert.equal(f.games.filter(g=>g.slots.includes(id)).length,38);
 }
}
checkLeague(newLeague(teams));
const old=teams.slice(0,10).map(t=>t.id==='XPP'?{...t,name:'Xupaypal FC'}:t);
const save={teams:old,history:[{championId:'XPP',champion:'Xupaypal FC'}],league:newLeague(old),tournament:makeTournament('ten',ids.slice(0,10),ids.slice(0,4))};
const updated=expandClubs(save);
checkLeague(updated.league,ids.slice(0,12));
assert.equal(updated.history[0].champion,'Zoios Azuis');
assert.equal(updated.teams.find(c=>c.id==='XPP').name,'Zoios Azuis');
assert.equal(updated.tournament,save.tournament);
assert.equal(expandClubs(updated),updated);
save.league.fixtures.A.games[0].result={score:[0,0]};
assert.equal(expandClubs(save).league.fixtures,save.league.fixtures);
save.league.fixtures.A.games[0].result=null;
checkLeague(admitNew(save.league,updated.teams),ids.slice(0,12));
console.log('Escalações, migração e Liga OK');

const legacy=t=>t.id!=='MBJ'?t:{...t,name:'Meia Boca Jr',formation:'5-2-1-2',crestData:'old',players:t.players.map((p,i)=>({...p,id:'MBJ-'+i}))};
const previous={...updated,teams:updated.teams.map(legacy),sharedClubs:true,rules38:true,ratingModel:1,
 league:{...updated.league,clubs:updated.league.clubs.map(legacy)},history:[{championId:'MBJ',champion:'Meia Boca Jr'}]};
// A season in progress must keep its calendar even when LIM is added.
previous.league.fixtures.D.games[0].result={score:[1,0]};
const migrated=migrateRatings(previous);
assert.equal(migrated.history[0].champion,'Banhaball Club');
assert.equal(migrated.tournament,previous.tournament);
assert.equal(migrated.league.fixtures,previous.league.fixtures);
assert.equal(migrateRatings(migrated),migrated);
for(const clubs of [migrated.teams,migrated.league.clubs]){
 const t=clubs.find(c=>c.id==='MBJ');
 assert.equal(t.name,'Banhaball Club');
 assert.equal(t.formation,'4-3-3');
 assert.equal(t.crestData,null);
 assert.equal(t.inactivePlayers.length,11);
 assert.equal(new Set([...t.players,...t.inactivePlayers].map(p=>p.id)).size,22);
 assert.deepEqual(t.players.map(p=>p.name),['Zeca Salgadinho','Peso Álvares Cabral','Charlie Brownie','Kong Fu Banha','Mano Brownie','Rock Balbanha','Tetanic','Zumbi dos Jantares','Cordilheira dos Grandes','Bola 8','Inchado de Assis']);
}
console.log('Banhaball OK');
const oldIdentity=t=>t.id==='XPP'?{...t,color:'#46dafa',bg:'#43218a',groundName:'Arena Pix na Conta'}:
 t.id==='IJU'?{...t,color:'#ff88aa',bg:'#111111',groundName:'Estádio da Vila'}:t;
const refreshed=migrateRatings({...migrated,identityV2:false,teams:migrated.teams.map(oldIdentity),league:{...migrated.league,clubs:migrated.league.clubs.map(oldIdentity)}});
for(const clubs of [refreshed.teams,refreshed.league.clubs]){
 const zoios=clubs.find(t=>t.id==='XPP'),custom=clubs.find(t=>t.id==='IJU');
 assert.equal(zoios.groundName,'');
 assert.equal(zoios.bg,teams.find(t=>t.id==='XPP').bg);
 assert.deepEqual([custom.groundName,custom.color,custom.bg],['Estádio da Vila','#ff88aa','#111111']);
}
assert.equal(migrateRatings(refreshed),refreshed);
console.log('Personalizações preservadas');

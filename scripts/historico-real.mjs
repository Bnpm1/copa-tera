// node --expose-gc scripts/historico-real.mjs <output directory> [shard 0..4]
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const [folder,index]=process.argv.slice(2)
const vite=await createServer({configFile:false,cacheDir:folder+'/cache'+index,server:{middlewareMode:true,hmr:false,ws:false},plugins:[{name:'test',enforce:'pre',transform(s,id){
 if(id.endsWith('/src/App.jsx'))return s+'\nexport {EMPTY,newLeague,leagueNext,compactResult,simulate,historyMatches,archiveSeason};'
}}]})
try{
 const api=await vite.ssrLoadModule('/src/App.jsx')
 const file=i=>folder+'/season-'+i+'.gz'
 const continuous=index==="continuous"
 if(index!=null){
  let seed=continuous?620359:549002+Number(index)
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let l=api.newLeague(api.EMPTY().teams)
  for(let i=0;i<(continuous?30:6);i++){
   const season=continuous?i+1:6*Number(index)+i+1
   if(continuous)assert.equal(l.season,season)
   l.season=season
   const map=new Map(l.clubs.map(t=>[t.id,t]))
   for(const [div,t] of Object.entries(l.fixtures))for(const g of t.games){
    const [a,b]=g.slots.map(id=>map.get(id))
    const result=api.simulate(a,b,{id:season+'-'+div+'-'+g.id,draw:true,drama:!!(season%2)})
    g.result=api.compactResult(result)
   }
   l=api.leagueNext(l)
   const rows=l.archive[0].matches
   assert.equal(rows.length,1520)
   writeFileSync(file(season),gzipSync(JSON.stringify(rows),{level:1}))
   if(continuous){
    assert.equal(l.season,season+1)
    assert.equal(l.archive.length,season)
    for(const [div,ids] of Object.entries(l.groups)){
     assert.equal(new Set(ids).size,20)
     for(const id of ids)assert.equal(l.archive[0].changes[id].to,div)
    }
    global.gc()
    console.log(season,rows.length,process.memoryUsage().heapUsed)
    if(season===30)assert.equal(api.historyMatches({...api.EMPTY(),league:l}).length,45600)
   }else{
    console.log(season,rows.length)
    l.archive=[]
   }
  }
 }else{
  const archive=Array.from({length:30},(_,i)=>({season:i+1,matches:api.archiveSeason(JSON.parse(gunzipSync(readFileSync(file(i+1)))))}))
  const d={...api.EMPTY(),league:{archive}}
  for(const mode of ['cold','warm','warm','cold','warm','cold','cold','warm']){
   const data={...d}
   if(mode==='warm')api.historyMatches(data)
   global.gc()
   const heap=process.memoryUsage().heapUsed,t=performance.now(),rows=api.historyMatches(data),ms=performance.now()-t
   assert.equal(rows.length,45600)
   global.gc()
   console.log(JSON.stringify({mode,ms,heap,after:process.memoryUsage().heapUsed}))
  }
 }
}finally{await vite.close()}

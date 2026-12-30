import {standings} from '../tv/club/fixtures.js'

// Compare the points available near the title, promotion and relegation lines.
// Ignore other games from this round so batch order never confers an advantage.
export function leagueIntent(t,round,division,ids){
 if(!round||round<29||!t?.ids?.length)return [0,0]
 const table=standings({...t,games:t.games.filter(g=>g.round<round)})
 const cuts=[1]
 if(division!=='A')cuts.push(4)
 if(division!=='D')cuts.push(16)
 const weight=(round-28)/10
 return ids.map(id=>{
  const i=table.findIndex(row=>row.id===id)
  if(i<0)return 0
  const points=table[i].P
  let protect=false
  for(const cut of cuts){
   if(!table[cut])continue
   if(i>=cut){
    const gap=table[cut-1].P-points
    if(gap<=3)return .38*weight
   }else if(points-table[cut].P<=2)protect=true
  }
  return protect?-.24*weight:0
 })
}

import {penaltyFlight} from '../src/match-rules.js'

export function book(p,direct=false){
 if(!direct)p.yellow=(p.yellow||0)+1
 p.out=direct||p.yellow===2
 return p.out?'red':'yellow'
}

export function penalty(p,gk,r){
 const chance=Math.max(.55,Math.min(.91,.76+((p.s.penalty??p.s.finish)*.65+p.s.finish*.35-gk.s.keeper)*.004))
 return penaltyFlight(chance,r)
}
export function shootout(teams,r){
 const pen=[0,0],penalties=[]
 const count=Math.min(...teams.map(t=>t.length))
 const order=teams.map(t=>[...t.slice(1).sort((a,b)=>b.s.finish-a.s.finish).slice(0,count-1),t[0]])
 for(let round=1;;round++){
  for(const side of [0,1]){
   const p=order[side][(round-1)%count],gk=teams[1-side][0]
   const kick=penalty(p,gk,r)
   if(kick.success)pen[side]++
   penalties.push({...kick,side,round,player:p.id,keeper:gk.id,score:pen.slice()})
   if(round<=5&&(pen[0]>pen[1]+5-round+1-side||pen[1]>pen[0]+5-round))return {pen,penalties}
  }
  if(round>=5&&pen[0]!==pen[1])return {pen,penalties}
 }
}

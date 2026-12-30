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

// Um tick equivale a um segundo no relógio da partida. A placa é um mínimo.
// Mantemos os segundos exatos para não somar minutos arredondados por ocorrência.
export function periodClock(start,minutes,closing=false){
 const normalEnd=start+minutes*60
 const losses={}
 let lost=0,end=normalEnd
 return {
  start,normalEnd,losses,
  get end(){return end},
  get lost(){return lost},
  count(second,reason,pending){
   if(reason){
    losses[reason]=(losses[reason]||0)+1
    lost++
   }
   if(second>=normalEnd){
    end=Math.max(end,normalEnd+60*Math.round((lost+(closing?Math.min(22,lost*.15):0))/60))
    if(second===end&&pending)end+=60
   }
   return second===end
  }
 }
}

export function challenge(p,q,defenders,rigor=1){
 const d=p.side?-1:1
 const speed=Math.hypot(p.vx-q.vx,p.vy-q.vy)
 const behind=(p.x-q.x)*d>.45&&p.vx*d>1
 const distance=p.side?p.x:105-p.x
 const box=distance<=16.5&&Math.abs(p.y-34)<=20.16
 const clear=distance<25&&Math.abs(p.y-34)<12&&p.vx*d>2&&
  !defenders.some(z=>z!==q&&!z.gk&&(z.x-p.x)*d>0&&Math.abs(z.y-p.y)<7)
 const risk= Math.max(0,speed-5)/9+(behind ? .35 : 0)+q.load*.18
 const foul=Math.max(.035,Math.min(.30,.099*rigor+risk*.075+(65-q.s.defend)*.00065))
 const red=clear&&!box&&distance<20.4&&Math.abs(p.y-34)<6.35&&p.vx*d>3.3||risk*rigor>1.65
 const yellow=red||clear||risk*rigor>(q.yellow ? .91 : .651)||(q.fouls||0)>=(q.yellow?4:2)
 return {box,foul,red,yellow,risk,clear}
}

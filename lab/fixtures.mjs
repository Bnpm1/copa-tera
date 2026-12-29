import {TACTICS,calculateOverall,derivedAttrs} from '../tv/club/model.js'
import {current} from './current.mjs'
export const groups=['CA','MC','ZAG','GOL','XI']
export function fixture(n){
 const pair=Math.floor(n/2),boost=n%2===1,role=groups[pair%groups.length],side=Math.floor(pair/5)%2
 const formation=['4-3-3','4-4-2','4-3-3 defensivo','4-4-2 losango'][Math.floor(pair/10)%4]
 const index=TACTICS[formation].findIndex(([p])=>p===role)
 if(index<0&&role!=='XI')throw Error(role+' '+formation)
 const teams=['A','B'].map((id,t)=>({id,name:id,formation,players:TACTICS[formation].map(([pos],i)=>{
  const base=current.athlete('j'+pair+'-'+i,'Player '+i,pos,62)
  const detail=base.detail.map(x=>Math.min(99,x+(boost&&t===side&&(role==='XI'||index===i)?15:0)))
  return {...base,id:id+i,detail,attrs:derivedAttrs(detail),ovr:calculateOverall(pos,detail)}
 })}))
 return {n,side,role,boost,teams,seed:'paired-'+pair,focus:teams[side].players[index]}
}

export const auraTicks=180, auraCooldown=240
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
const groups={
 GOL:['keeper','reflex','dive','handling','position'],
 ZAG:['physical','defend','jump','stamina'],
 MEI:['pass','vision','cross','dribble'],
 ATA:['pace','finish','power','penalty','longShot']
}
export function clearAura(p){
 if(p.aura)Object.assign(p.s,p.aura)
 p.aura=null
}
export function inspire(p,tick,until){
 // A tactical switch may reapply the remaining bonus, never extend it.
 if(until===undefined){
  if(p.aura||tick<(p.until??-Infinity)+auraCooldown)return
  until=tick+auraTicks
 }
 clearAura(p)
 p.aura={}
 const role=p.gk?'GOL':p.back?'ZAG':p.front?'ATA':'MEI'
 for(const key of groups[role]){
  p.aura[key]=p.s[key]
  p.s[key]*=1.25
 }
 p.until=until
}
export function updateAura(p,tick){
 if(p.aura&&tick>=p.until)clearAura(p)
}
// Vertical reach in metres and a small bonus for holding position under contact.
export function aerial(p,distance,noise){
 return p.height/100+.0048*p.s.jump*(1-.23*p.load)+.0017*p.s.physical+
  .0015*(p.back?p.s.defend:p.s.anticipation)-.135*distance+.22*noise
}
// Reach is constrained by reaction time and shot height. A dive is attempted
// only once, when the ball passes the keeper's plane.
export function saveReach(p,seconds,z){
 const s=p.s
 const delay=clamp(.31-.0022*s.reflex,.09,.33)
 const extension=clamp((seconds-delay)*4.7,0,1)
 const span=p.height/180
 const reach=.58*span+extension*(.47*span+.0085*s.dive+.002*s.position)
 const vertical=Math.max(0,z-p.height/100*.85)
 return Math.sqrt(Math.max(0,reach*reach-vertical*vertical))
}

// The ball can be hidden by a body between the shooter and the keeper.
export function screened(p,keeper,players){
 const dx=keeper.x-p.x,dy=keeper.y-p.y,len=dx*dx+dy*dy||1
 return players.some(q=>{
  if(q===keeper||q===p)return false
  const u=((q.x-p.x)*dx+(q.y-p.y)*dy)/len
  return u>.06&&u<.94&&Math.hypot(q.x-p.x-u*dx,q.y-p.y-u*dy)<1.15
 })
}

export function handlingRisk(keeper,speed,z,stretch,hidden){
 const difficulty=(speed-21)*.009+Math.max(0,z-1)*.05+stretch*.075+
  (hidden?.05:0)+keeper.load*.045
 return clamp(.10+(65-keeper.s.handling)*.004+difficulty,.035,.46)
}

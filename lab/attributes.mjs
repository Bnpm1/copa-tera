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
export function saveReach(p,seconds,z,shotSpeed=0){
 const s=p.s
 const delay=clamp(.31-.0022*s.reflex,.09,.33)
 const extension=clamp((seconds-delay)*4.7,0,1)
 const span=p.height/180
 const reach=.58*span+extension*(.47*span+.0085*s.dive+.002*s.position)
 const vertical=Math.max(0,z-p.height/100*.85)
 // A keeper in motion cannot add the full stationary dive to the run-up.
 const lateral=Math.sqrt(Math.max(0,reach*reach-vertical*vertical))
 const available=lateral*(1-Math.min(.16,Math.hypot(p.vx??0,p.vy??0)*.032))
 // Fast shots limit extension beyond the central 60 cm of coverage.
 return available-Math.max(0,available-.6)*clamp((shotSpeed-15)*.024,0,.24)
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

// Transfer momentum along the contact normal, leaving tangential motion intact.
export function duelImpact(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
 if(!len)return 0
 const nx=dx/len,ny=dy/len
 const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
 if(closing<=0)return 0
 const mass=p=>55+.35*p.s.physical+.15*(p.height-170)
 const ma=mass(a),mb=mass(b),impulse=closing*1.1/(ma+mb)
 a.vx-=impulse*mb*nx;a.vy-=impulse*mb*ny
 b.vx+=impulse*ma*nx;b.vy+=impulse*ma*ny
 return closing
}

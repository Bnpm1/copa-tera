// Isolated research engine. Metres, seconds, left to right for team 0.
// Decisions run on independent reaction clocks. The ball and all bodies advance
// on the same fixed step, regardless of playback speed or frame capture.
import { tacticalLineup, DETAIL_KEYS, mentality, TACTICS } from '../tv/club/model.js'
import { randomStream } from '../src/engine-random.js'

import {book,penalty,shootout,challenge,periodClock} from './referee.mjs'
import {aerial,inspire,updateAura,saveReach} from './attributes.mjs'
const middle=p=>!p.back&&!p.front&&!p.gk
// Compress differences in each ability without reading the score or picking a winner.
const fieldSkill=(v,k)=>{
 const slope={keeper:1,reflex:1,handling:1,dive:1,position:1,jump:1,physical:.9,defend:.94,finish:.76,pass:.73,pace:.34,reaction:.38}[k]??.46
 return 64+32*Math.tanh((v-64)*slope/32)
}
const dt=.1, half=2700, L=105, W=68, center=34, post=3.66
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
const dist=(a,b)=>Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2)
const depth=(side,x)=>side?L-x:x
const dir=side=>side?-1:1
const normal=r=>r()+r()+r()-1.5
const fields={
 physical:['str','agg'],jump:['jump'],stamina:['sta'],cross:['cross','curve'],power:['pow'],
 penalty:['pen','calm'],longShot:['lng'],reflex:['ref'],handling:['hand'],dive:['div'],position:['gpos'],
 pace:['acc','spd'],pass:['short','long','vis','cross','curve'],finish:['fin','att','pow','calm'],dribble:['dri','control','agi','bal','react'],defend:['mark','inter','tackle','slide','str'],keeper:['div','hand','ref','gpos'],reaction:['react','agi'],vision:['vis','short'],anticipation:['att','react']}
export function skills(p){
 const out={}
 for(const [key,attrs] of Object.entries(fields)){
  const value=attrs.reduce((sum,k)=>sum+(p.detail?.[DETAIL_KEYS.indexOf(k)]??p.ovr),0)/attrs.length
  out[key]=clamp(value+((p.fitness??90)-90)*.12+((p.morale??70)-70)*.06,10,99)
 }
 return out
}

function squad(t,side){
 const slots=tacticalLineup(t)
 if(slots.length!==11||slots.some(z=>!z.player)||slots[0].player.pos!=='GOL')throw Error('Escalação inválida')
 return slots.map(({player,pos,x,y},i)=>{
  const back=['ZAG','LD','LE'].includes(pos),front=['ATA','PE','PD','CA'].includes(pos)
  const skill=skills(player)
  for(const k in skill)skill[k]=fieldSkill(skill[k],k)
  return {id:player.id,name:player.name,side,i,pos,back,front,gk:i===0,
   height:clamp(Number(player.heightCm)||179,140,220),base:x*.98,lane:y*.68,s:skill,load:0,decisions:0,action:'posição',next:0}
 })
}
function aim(p,x,y,action){
 p.tx=clamp(x,.5,104.5)
 p.ty=clamp(y,.6,67.4)
 p.action=action
}
// Clearance to the finite segment, not the infinite line through it.
function gap(a,b,men){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1
 let min=1e6
 for(const p of men){
  const u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len,0,1)
  min=Math.min(min,(p.x-a.x-u*dx)**2+(p.y-a.y-u*dy)**2)
 }
 return Math.sqrt(min)
}
function nearest(list,b,skip){
 let best=null,d=Infinity
 for(const p of list)if(p!==skip){
  const r=dist(p,b)
  if(r<d){best=p;d=r}
 }
 return best
}
function line(team){
 let first=0,second=0
 for(const p of team){
  const x=depth(1-p.side,p.x)
  if(x>first){second=first;first=x}else if(x>second)second=x
 }
 return Math.max(52.5,second)
}
export function play(a,b,seed,options={}){
 const match=periods(a,b,seed,options,false)
 const first=match.next()
 return match.next(options.onHalf?.(first.value.score)||{}).value
}
export function* periods(a,b,seed,{onFrame,knockout=false,extraTime=false,dramaMax=false}={},stepwise=false){
 const r=randomStream(seed),teams=[squad(a,0),squad(b,1)],all=teams.flat()
 if(new Set(all.map(p=>p.id)).size!==22)throw Error('IDs duplicados')
 const strategy=[a,b].map((t,i)=>t.gamePlans?.[[b,a][i].id]||t.strategy||{risk:mentality(t)*.55,width:0,press:0})
 const roster=all.slice()
 const ball={x:52.5,y:34,z:0},score=[0,0],events=[]
 // Reduce only the shared advantage across eleven players. Each player
 // retains the full contrast to their teammates within each skill.
 for(const key of Object.keys(all[0].s)){
  const means=teams.map(t=>t.reduce((v,p)=>v+p.s[key],0)/t.length)
  const shift=(means[0]-means[1])*.30
  for(const p of all)p.s[key]=clamp(p.s[key]+(p.side?shift:-shift),10,99)
 }
 const stoppages=[]
 let period=1,clock=periodClock(0,45),finished=false,regular=null
 const marks={firstEnd:45,end:90}
 let owner,flight,tick=0,held=0,duelAt=0
 const emit=(type,player,other,passer)=>events.push({tick,minute:Math.floor(tick/60)+1,type,side:player.side,player:player.id,other:other?.id,passer:passer?.id,x:ball.x,y:ball.y,z:ball.z,score:score.slice()})
 let pause=null,margin=null
 function waitFor(action,duration,restart){
  pause={action,end:tick+duration,restart}
  owner=null;flight=null
 }
 function award(p){
  score[p.side]++
  emit('goal',p)
  inspire(p,tick)
  waitFor('Comemoração',20,()=>kickoff(1-p.side))
 }
 function foul(p,q,{box,red:direct,yellow}){
  q.fouls=(q.fouls||0)+1
  emit('foul',q,p)
  if(yellow){
   emit(book(q,direct),q,p)
   if(q.out&&!direct)events.at(-1).secondYellow=true
   if(q.out){
    teams[q.side]=teams[q.side].filter(z=>z!==q)
    all.splice(all.indexOf(q),1)
   }
  }
  margin=null
  if(!box){
   waitFor('Falta',yellow?20:8,()=>{
    take(p)
    emit('freeKick',p)
    const x=depth(p.side,p.x)
    if(x>79&&Math.abs(p.y-34)<12)send(p,{x:depth(p.side,L),y:34})
    else if(x>61)cross(p)
   })
   return
  }
  const gk=teams[q.side][0]
  ball.x=depth(p.side,94);ball.y=34
  Object.assign(p,{x:depth(p.side,92),y:34})
  Object.assign(gk,{x:depth(q.side,.3),y:34})
  for(const z of all)if(z!==p&&z!==gk){
   z.x=depth(p.side,Math.min(depth(p.side,z.x),82))
   z.y=z.lane
  }
  emit('penalty',p,gk)
  waitFor('Pênalti',yellow?36:24,()=>{
   const kick=penalty(p,gk,r)
   if(kick.success)award(p)
   else{if(kick.outcome==='save')inspire(gk,tick);emit(kick.outcome==='save'?'save':'penaltyMiss',p,gk);take(gk)}
  })
 }
 function take(p){
  if(margin&&margin.player!==p)margin=null
  ball.z=0;owner=p;flight=null;held=tick;duelAt=tick+4;p.next=tick+2;p.decision=tick+3
  ball.x=p.x;ball.y=p.y
  aim(p,p.x+dir(p.side)*2,p.y,'domínio')
 }
 function kickoff(side){
  for(const p of all){
   p.x=depth(p.side,p.base*.51+2);p.y=p.lane;p.vx=0;p.vy=0;p.next=tick
   aim(p,p.x,p.y,'saída')
  }
  margin=null
  const p=teams[side].at(-1)
  p.x=52.5;p.y=center;take(p)
 }
 function send(p,target,receiver,header=false){
  const shot=!receiver
  const s=shot?(dist(p,target)>18?p.s.finish*.65+p.s.longShot*.35:p.s.finish):p.s.pass
  const speed=shot?(header?12+p.s.physical*.07:18+p.s.power*.095):13+s*.065
  const angle=Math.atan2(target.y-p.y,target.x-p.x)
  const pressure=clamp((3-dist(nearest(teams[1-p.side],p),p))/3,0,1)
  const error=(shot ? .065 : .023)+(100-s)*(shot ? .0029 : .00083)+pressure*.055+p.load*.032
  const theta=angle+normal(r)*Math.max(.015,error)
  flight={p,receiver,shot,start:tick,vx:speed*Math.cos(theta),vy:speed*Math.sin(theta),target}
  if(shot){
   const endZ=clamp(1.1+normal(r)*(2.2-.014*s+pressure*.6),.08,4)
   flight.endZ=endZ
   flight.startZ=header?ball.z:.12
   const time=(depth(p.side,L)-p.x)/flight.vx
   flight.onTarget=time>0&&Math.abs(p.y+flight.vy*time-center)<post&&endZ<=2.44
  }
  owner=null
  aim(p,p.x+dir(p.side)*2,p.y,shot?'finaliza':'passa')
  if(receiver){aim(receiver,target.x,target.y,'recebe');receiver.next=tick+1}
 }
 function decide(p){
  const side=p.side,d=dir(side),friends=teams[side],men=teams[1-side]
  const closest=nearest(men,p),space=dist(closest,p),x=depth(side,p.x)
  const goal={x:depth(side,L),y:34},range=dist(p,goal)
  const opening=gap(p,goal,men.slice(1))
  const risk=strategy[side].risk+(dramaMax ? .5 : 0)
  const shoot=!p.gk&&range<24+2*risk&&Math.abs(p.y-34)<15&&
   (range<10||opening>1.1&&range<16+p.s.finish*.053||tick-held>13&&range<21)
  if(shoot){
   const corner=1.90+.010*p.s.finish
   goal.y+=men[0].y>34?-corner:men[0].y<34?corner:(r()-.5)*4
   send(p,goal)
   return
  }
  let best=null,value=-Infinity
  const limit=Math.max(x,line(men))
  for(const q of friends){
   if(p===q||q.gk||depth(side,q.x)>limit+.65)continue
   const length=dist(p,q)
   if(length<4||length>21+p.s.vision*.31)continue
   const target={x:clamp(q.x+q.vx*length/23,1,104),y:clamp(q.y+q.vy*length/23,1,67)}
   const gain=d*(target.x-p.x)
   const room=dist(nearest(men,target),target)
   const path=gap(p,target,men)
   const grade=(middle(q)&&x<77?3.1:0)+gain*.37+Math.min(8,room)*.72+Math.min(4,path)*1.65-length*.17-
    Math.abs(target.y-34)*.10-(path<1.4?6:0)+normal(r)*(100-p.s.vision)*.06
   if(grade>value){best={target,q};value=grade}
  }
  const urgency=(tick-held)*.32+Math.max(0,4-space)*1.45
  if(best&&(p.gk||value+urgency>13+risk*1.5)){
   const delta=depth(side,best.q.x)-limit
   send(p,best.target,best.q)
   if(limit>52.5&&Math.abs(delta)<.65)flight.margin=delta
   return
  }
  if(p.gk&&tick-held>15){
   const q=friends[6]||friends.at(-1);send(p,{x:q.x,y:q.y},q);return
  }
  const evade=space<5&&d*(closest.x-p.x)>0?Math.sign(p.y-closest.y||1)*4:0
  aim(p,p.x+d*6,p.y+clamp((34-p.y)*.42,-5,5)+evade,evade?'dribla':'conduz')
 }
 function think(p,side,chaser,cover,offside){
  if(flight?.loose&&p===nearest(teams[p.side],ball)){
   aim(p,ball.x+flight.vx*.28,ball.y+flight.vy*.28,'rebote')
   return
  }
  const d=dir(p.side),x=depth(p.side,ball.x),mine=side===p.side
  const {risk,press,width}=strategy[p.side]
  if(p.gk){
   if(flight?.high&&!mine&&depth(p.side,flight.target.x)<6+p.s.position*.03&&Math.abs(flight.target.y-center)<7){
    aim(p,flight.target.x,flight.target.y,'sai do gol')
    return
   }
   const intercept=flight?.shot&&!mine&&flight.vx*d<0&&tick-flight.start>=Math.round(4-p.s.keeper*.03)
   const lineY=intercept?ball.y+flight.vy*(p.x-ball.x)/flight.vx:34+(ball.y-34)*.19
   const exit=!mine&&x<16&&Math.abs(ball.y-34)<14&&!intercept
   aim(p,depth(p.side,exit?Math.max(2,x*.55):clamp(x*.08,1.7,10)),clamp(lineY,30.4,37.6),exit?'fecha ângulo':intercept?'defende':'protege')
   return
  }
  if(flight?.high&&(p===flight.marker||p===flight.receiver)){aim(p,flight.target.x,flight.target.y,'disputa aérea');return}
  if(flight?.receiver===p){aim(p,flight.target.x,flight.target.y,'recebe');return}
  if(!mine&&p.pos==='ZAG'&&p!==chaser){
   // Protect the inside channel while the nearest defender steps out.
   const lineX=clamp(x-6+press*2,5,43)
   const lane=34+(p.lane-34)*.78+clamp((ball.y-34)*.33,-9,9)
   const point={x:depth(p.side,lineX),y:lane}
   const threat=nearest(teams[side],point,owner)
   if(threat&&dist(threat,point)<6+p.s.defend*.06){
    aim(p,point.x+clamp(threat.x-point.x-d*1.5,-4,4),lane+clamp(threat.y-lane,-4,4),'marca')
   }else aim(p,point.x,lane,'guarda linha')
   return
  }
  if(!mine&&(p===chaser||p===cover&&x<38+press*12)){
   const lead=owner?.vx||flight?.vx||0
   aim(p,ball.x+lead*.20+(p===cover?-d*3:0),ball.y+(owner?.vy||flight?.vy||0)*.2,p===cover?'cobre':'pressiona')
   return
  }
  let tx=p.base*.65+x*.35+(mine?9:-10)+risk*4
  let ty=34+(p.lane-34)*(mine?1+width*.22:.76)+(ball.y-34)*.23
  let action='recompõe'
  if(mine){
   const marker=nearest(teams[1-side],p)
   const run=p.front&&x>40&&p.s.anticipation>40
   if(middle(p)&&x<74){
    tx=clamp(x+10+(p.base-48)*.64,28,84)
    ty=ty*.8+ball.y*.2
   }
   if(run)tx=Math.min(101,Math.max(tx,x+13))
   if(!p.front&&!p.back&&x>69&&Math.abs(p.lane-center)<16)tx=Math.max(tx,x-7)
   // Give the ball carrier a passing angle instead of following the same lane.
   if(dist(p,ball)<9)ty+=p.y>ball.y?5:-5
   if(!p.back&&x>75)ty=34+(ty-34)*.60
   if(dist(p,marker)<6)ty+=Math.sign(p.y-marker.y||1)*(3+p.s.vision*.045)
   tx=Math.min(tx,Math.max(x,offside)-1)
   action=run?'ataca espaço':'apoia'
  }else{
   tx+=press*5
   const marker=nearest(teams[side],{x:depth(p.side,tx),y:ty},owner)
   const close=marker&&dist(p,marker)<9+p.s.defend*.10
   if(close&&!p.front){
    tx=tx*.30+(depth(p.side,marker.x)-1.8)*.70
    ty=ty*.25+marker.y*.75
    action='marca'
   }
  }
  aim(p,depth(p.side,tx),ty,action)
 }
 function move(p){
  const dx=p.tx-p.x,dy=p.ty-p.y,len=Math.sqrt(dx*dx+dy*dy)||.001
  const max=(5.1+p.s.pace*.031)*(1-p.load*.22)*(owner===p ? .89 : 1)
  const scale=Math.min(max/len,3.4)
  const ax=dx*scale-p.vx,ay=dy*scale-p.vy
  const gain=Math.min(1,(.68+p.s.dribble*.004)/(Math.hypot(ax,ay)||1))
  p.vx+=ax*gain;p.vy+=ay*gain
  p.x=clamp(p.x+p.vx*dt,.25,104.75);p.y=clamp(p.y+p.vy*dt,.25,67.75)
  p.load=Math.min(1,p.load+Math.hypot(p.vx,p.vy)*dt/(1500+p.s.stamina*14))
 }
 function cross(p){
  const attackers=teams[p.side].filter(q=>q!==p&&!q.gk)
  if(!attackers.length){take(p);return}
  const goal={x:depth(p.side,95),y:34}
  const priority=q=>aerial(q,0,0)-dist(q,goal)*.013
  attackers.sort((a,b)=>priority(b)-priority(a))
  const target=attackers[0]
  const zone={x:depth(p.side,94+normal(r)*5),y:34+normal(r)*8}
  const marker=nearest(teams[1-p.side].slice(1),zone)
  // A dead ball allows a forward and a marker to take up positions before delivery.
  for(const q of [target,marker])if(q){
   q.x=zone.x+(q===target?-1.6:1.6)*dir(p.side)
   q.y=zone.y+(q===target?-1:1)
   q.vx=q.vy=0
   aim(q,zone.x,zone.y,'disputa aérea')
  }
  take(p)
  const error=(110-p.s.cross)*.048
  const end={x:zone.x+normal(r)*error,y:zone.y+normal(r)*error}
  const duration=Math.max(9,Math.ceil(dist(p,end)/1.85))
  flight={p,start:tick,high:true,duration,target:zone,receiver:target,marker,
   vx:(end.x-p.x)/duration/dt,vy:(end.y-p.y)/duration/dt}
  owner=null
  emit('cross',p,target)
 }
 function highBall(){
  const {p,duration,start,vx,vy,receiver}=flight
  const u=(tick-start)/duration
  ball.x+=vx*dt;ball.y+=vy*dt;ball.z=2*u+14*u*(1-u)
  if(u<1)return
  let winner,top=-Infinity
  for(const q of all){
   const range=dist(q,ball)
   if(q===p||range>2.6)continue
   const value=aerial(q,range,normal(r))+(q.gk ? .35 : 0)
   if(value>top){winner=q;top=value}
  }
  if(!winner){
   emit('passMiss',receiver,null,p)
   flight={p,loose:true,vx:vx*.35,vy:vy*.35,start:tick}
   ball.z=0
  }else if(winner.side!==p.side){
   emit('passMiss',receiver,winner,p)
   emit(winner.gk?'claim':'clear',winner,p)
   take(winner)
  }else{
   emit('pass',winner,winner,p)
   emit('header',winner,null,p)
   if(middle(p))inspire(p,tick)
   send(winner,{x:depth(p.side,L),y:34+normal(r)*4},null,true)
  }
 }
 function travel(){
  if(flight.high)return highBall()
  const {p,receiver,shot,vx,vy,start,loose}=flight
  const dx=vx*dt,dy=vy*dt
  let hit=null,first=2
  const fraction=(depth(p.side,L)-ball.x)/(dx||.001)
  for(const q of all){
   if(!loose&&(q===p||shot&&q.side===p.side))continue
   const u=clamp(((q.x-ball.x)*dx+(q.y-ball.y)*dy)/(dx*dx+dy*dy),0,1)
   if(u>=first||dx*dir(p.side)>0&&fraction>=0&&fraction<u)continue
   const range=Math.hypot(q.x-ball.x-u*dx,q.y-ball.y-u*dy)
   const inBox=depth(q.side,q.x)<16.5&&Math.abs(q.y-34)<20
   let reach=q.gk&&inBox ? .82+q.s.keeper*.0115:q.side===p.side?1.35:.47+q.s.defend*.007
   if(shot){
    const progress=clamp((tick-start-1+u)/(tick-start-1+fraction||1),0,1)
    const z=flight.startZ+(flight.endZ-flight.startZ)*progress
    if(q.gk&&inBox){
     if(!flight.onTarget||flight.attempted)continue
     if(u===1&&range>.55)continue
     flight.attempted=true
     reach=saveReach(q,(tick-start-1+u)*dt,z)
    }else if(z>q.height/100+.08)continue
   }
   if(range<reach){hit=q;first=u}
  }
  ball.x+=dx*Math.min(1,first);ball.y+=dy*Math.min(1,first)
  if(shot){
   const progress=clamp((tick-start-1+Math.min(first,1))/(tick-start-1+fraction||1),0,1)
   ball.z=flight.startZ+(flight.endZ-flight.startZ)*progress
  }
  if(hit){
   if(hit===receiver&&flight.margin>.25){
    emit('offside',hit)
    const taker=nearest(teams[1-hit.side],hit)
    waitFor('Impedimento',7,()=>take(taker))
    return
   }
   if(loose)emit('recovery',hit)
   else if(shot){
    emit(hit.gk?'save':'block',p,hit)
    if(hit.gk)inspire(hit,tick)
    if(depth(p.side,ball.x)>88&&r()<(hit.gk?clamp(.42-hit.s.handling*.004,.04,.35):.16)){
     const corner={x:depth(p.side,104.7),y:ball.y<34?.3:67.7}
     const taker=nearest(teams[p.side].slice(1),corner)
     if(taker){
      ball.z=0;Object.assign(ball,corner);Object.assign(taker,corner)
      emit('corner',taker)
      waitFor('Escanteio',10,()=>cross(taker))
      return
     }
    }
   }
   else emit(hit.side===p.side?'pass':'passMiss',hit.side===p.side?hit:receiver,hit,p)
   if(hit===receiver&&flight.margin!=null)margin={player:hit,delta:flight.margin}
   if(!loose&&!shot&&hit.side===p.side&&middle(p)&&dist(hit,p)>18)inspire(p,tick)
   take(hit);return
  }
  if(loose){
   flight.vx*=.91;flight.vy*=.91
   if(tick-start>18){take(nearest(all,ball));return}
  }
  if(ball.x<=0||ball.x>=L||ball.y<0||ball.y>W||tick-start>32){
   const goalLine=depth(p.side,ball.x)>=L
   const crossed=goalLine&&flight.endZ<=2.44&&Math.abs(ball.y-dy*(1-fraction)-34)<post
   if(shot&&goalLine&&flight.endZ<=2.44&&Math.abs(Math.abs(ball.y-dy*(1-fraction)-34)-post)<.13){
    emit('post',p)
    ball.x=depth(p.side,L-.1)
    ball.z=0;flight={p,loose:true,start:tick,vx:-vx*.43,vy:vy*.6}
    return
   }
   if(shot&&crossed){
    if(margin){
     const review=margin
     emit('review',p)
     waitFor('VAR · impedimento',22,()=>{
      if(review.delta>0){emit('var',p);take(teams[1-p.side][0])}
      else award(p)
     })
    }else award(p)
    return
   }
   if(!loose)emit(shot?'shot':'passMiss',shot?p:receiver,null,p)
   if(ball.y<0||ball.y>W){
    ball.y=clamp(ball.y,.3,W-.3);ball.x=clamp(ball.x,.5,L-.5)
    const thrower=nearest(teams[1-p.side].slice(1),ball)
    thrower.x=ball.x;thrower.y=ball.y
    emit('throw',thrower);waitFor('Lateral',5,()=>take(thrower))
   }else if(tick-start>32)take(nearest(all,ball))
   else waitFor('Tiro de meta',6,()=>take(teams[1-p.side][0]))
  }
 }
 kickoff(0)
 for(;!finished;tick++){
  if(tick===clock.start&&period>=3){pause=null;kickoff(period-3)}
  if(tick===clock.start&&period===2){
   const plans=yield {score:score.slice(),events:events.slice()}
   pause=null
   for(const [i,team] of [a,b].entries()){
    const choice=plans?.[team.id]
    if(!choice)continue
    if(!Object.hasOwn(TACTICS,choice.formation))throw Error('Formação inválida')
    const players=tacticalLineup(team).map(z=>z.player)
    const next=squad({...team,players,formation:choice.formation},i)
    for(const p of teams[i]){
     const {pos,back,front,lane,base}=next.find(q=>q.id===p.id)
     Object.assign(p,{pos,back,front,lane,base})
     if(p.aura)inspire(p,tick,p.until)
    }
    const plan=choice.strategy??{risk:mentality(choice)*.55,width:0,press:0}
    if(['risk','width','press'].some(k=>!Number.isFinite(plan[k])||Math.abs(plan[k])>1))throw Error('Estratégia inválida')
    strategy[i]=plan
   }
   kickoff(1)
  }
  for(const p of all)if(p.aura)updateAura(p,tick)
  if(pause){
   if(tick>=pause.end){
    const restart=pause.restart;pause=null;restart()
   }
   frame()
   if(stepwise)yield tick
   continue
  }
  const side=(owner||flight.p).side
  const defenders=teams[1-side].slice(1),chaser=nearest(defenders,ball),cover=nearest(defenders,ball,chaser)
  const offside=line(teams[1-side])
  // Everyone reads the same physical snapshot before the ball carrier commits.
  for(const p of all)if(tick>=p.next){
   p.decisions++
   p.next=tick+Math.max(2,Math.round(6-p.s.reaction*.04+p.load+normal(r)))
   if(p!==owner)think(p,side,chaser,cover,offside)
  }
  if(owner&&tick>=owner.decision){
   owner.decision=tick+Math.max(2,Math.round(6-owner.s.reaction*.045))
   decide(owner)
  }
  for(const p of all)move(p)
  // Symmetric separation after movement, with no priority for the home side.
  for(let i=0;i<all.length;i++)for(let j=0;j<i;j++){
   const p=all[i],q=all[j],dx=p.x-q.x,dy=p.y-q.y
   if(Math.abs(dx)>.84||Math.abs(dy)>.84)continue
   const distance=Math.sqrt(dx*dx+dy*dy)
   if(distance>=.84)continue
   const factor=(.84-distance)*.5/(distance||1)
   p.x=clamp(p.x+dx*factor,.25,L-.25);q.x=clamp(q.x-dx*factor,.25,L-.25)
   p.y=clamp(p.y+dy*factor,.25,W-.25);q.y=clamp(q.y-dy*factor,.25,W-.25)
  }
  if(owner){
   ball.x=owner.x;ball.y=owner.y
   const q=nearest(teams[1-owner.side],owner)
   if(!owner.gk&&tick>=duelAt&&dist(q,owner)<1.35+(q.s.defend-64)*.012){
    const win=clamp(.52+((q.gk?q.s.keeper:q.s.defend)-owner.s.dribble)*.0065+(q.s.physical-owner.s.physical)*.002+(owner.load-q.load)*.1,.12,.9)
    const call=challenge(owner,q,teams[q.side])
    if(!q.gk&&r()<call.foul)foul(owner,q,call)
    else if(r()<win){emit('tackle',owner,q);if(q.back)inspire(q,tick);take(q)}
    else{emit('dribble',owner,q);duelAt=tick+8;aim(q,q.x-q.vx*.45,q.y,'superado');q.next=duelAt}
   }
  }else travel()
  frame()
  if(stepwise)yield tick
 }
 function frame(){
  const second=tick+1
  const pending=pause&&pause.action!=='Comemoração'||flight?.shot||flight?.high
  const over=clock.count(second,pause?.action,pending)
  const end=clock.end/60
  if(period===1){marks.firstEnd=end;marks.end=end+45}
  if(period===2)marks.end=end
  if(period===3){marks.extraHalf=end;marks.end=end+15}
  if(period===4)marks.end=end
  if(over){
   stoppages.push({period,lost:clock.lost,byReason:clock.losses,minutes:(clock.end-clock.normalEnd)/60})
   if(period===2&&extraTime&&knockout&&score[0]===score[1]){
    regular=score.slice()
    Object.assign(marks,{secondEnd:end,extraHalf:end+15,end:end+30,regular,extraTimePlayed:true})
   }else if(period===2||period===4)finished=true
  }
  if(onFrame)onFrame({tick,ball,owner,players:roster,score,events,action:pause?.action,flight,period,marks,periodStart:clock.start})
  if(over&&!finished){
   period++
   clock=periodClock(second,period===2?45:15)
  }
 }
 const kicks=knockout&&score[0]===score[1]?shootout(teams,r):{pen:null,penalties:[]}
 return {score,...marks,stoppages,regular,events,decisions:roster.map(p=>p.decisions),...kicks}
}

// Incremental trajectory compiler: only a few upcoming phases are computed on demand.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const radarDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const radarFoot=(v,i)=>({x:clamp(v.x+(i===0?16:-16),8,992),y:clamp(v.y+4,8,542)});
const lerpRadar=(a,b,t)=>a+(b-a)*t;
function spreadRadar(players,ids,sides,anchors=[],distance=45,passes=8){
 const fixed=new Set(anchors.filter(Boolean));
 for(let k=0;k<passes;k++)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=players[ids[i]],b=players[ids[j]];if(!a||!b)continue;const same=sides[ids[i]]===sides[ids[j]],minimum=same?distance:25;
  if(Math.abs(b.x-a.x)>minimum||Math.abs(b.y-a.y)>minimum)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=minimum||fixed.has(ids[i])&&fixed.has(ids[j]))continue;
  if(d<.001){const angle=(i*2.399963+j*.71)%6.283;dx=Math.cos(angle)*.001;dy=Math.sin(angle)*.001;d=.001;}
  const push=(minimum-d)/Math.max(d,.001),fa=fixed.has(ids[i])?0:fixed.has(ids[j])?1:.5,fb=fixed.has(ids[j])?0:fixed.has(ids[i])?1:.5;
  a.x=clamp(a.x-dx*push*fa,32,968);a.y=clamp(a.y-dy*push*fa,25,525);b.x=clamp(b.x+dx*push*fb,32,968);b.y=clamp(b.y+dy*push*fb,25,525);
 }
 return players;
}
function radarHermite(a,b,va,vb,t,d){const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a+(t3-2*t2+t)*d*va+(-2*t3+3*t2)*b+(t3-t2)*d*vb;}
function baseRadarSample(seg,u){
 const ease=u*u*(3-2*u),players={};for(const id of seg.ids){const a=seg.start.players[id],b=seg.end.players[id],v0=seg.v0[id]||{x:0,y:0},v1=seg.v1[id]||{x:0,y:0};players[id]={x:radarHermite(a.x,b.x,v0.x,v1.x,u,seg.duration),y:radarHermite(a.y,b.y,v0.y,v1.y,u,seg.duration)};}
 const flying=['pass','shot','cross'].includes(seg.kind),v=flying?1-Math.pow(1-u,1.35):ease,owner=u>=.999999?seg.end.owner:seg.kind==='carry'?seg.end.owner:seg.kind==='contact'||seg.kind==='hold'?seg.start.owner:null;
 let ball={x:lerpRadar(seg.start.ball.x,seg.end.ball.x,v),y:lerpRadar(seg.start.ball.y,seg.end.ball.y,v)};
 if(seg.kind==='carry'&&owner&&players[owner]){const side=seg.sides[owner],foot=radarFoot(players[owner],side),a=radarFoot(seg.start.players[owner],side),b=radarFoot(seg.end.players[owner],side);ball={x:foot.x+lerpRadar(seg.start.ball.x-a.x,seg.end.ball.x-b.x,ease),y:foot.y+lerpRadar(seg.start.ball.y-a.y,seg.end.ball.y-b.y,ease)};}
 return {players,ball,owner,flight:flying&&u<.999999?{from:seg.start.ball,kind:seg.kind}:null,visualAction:seg.label};
}
// Collision-aware movement, not a render-time teleport: every candidate is checked against teammates.
// Pitch coordinates are in decimetres. Solve release velocity for the desired
// landing height. A lateral acceleration models the curl of a spinning kick.
function ballPath(seg){
 const a=seg.ballStart,b=seg.ballEnd,len=radarDistance(a,b),shot=seg.kind==='shot'
const loft=seg.kind==='pass'&&seg.intermediate&&len>260&&!seg.shortCorner
 const reception=loft?(len>460?17:len>340?13:7):0
 if(seg.kind==='pass')seg.control=reception>15?'cabeça':reception>10?'peito':reception?'coxa':'pé'
 const high=loft||seg.kind==='cross'||seg.kind==='clear'&&!seg.parry
 const resistance=seg.conditions?.grass==='pesado'?.17:seg.conditions?.grass==='molhado'?-.13:0
 const exponent=shot?(seg.header?.style==='potência'?1.06:seg.header?.style==='direcionado'?1.31:seg.finishStyle==='forte'?1.04:seg.finishStyle==='cavadinha'?1.48:1.14):seg.kind==='pass'?1.21+.28*clamp(len/320,0,1)+(loft?0:resistance):1.38
 const duration=high?clamp(len/210,.95,1.95):shot?clamp(len/290,.32,1.25):clamp(len/280,.2,1.35)
 const gravity=98.1,air=high?duration:seg.finishStyle==='cavadinha'?1.58:seg.finishStyle==='rasteira'?.28:shot?Math.min(duration,.72):.29
 const targetHeight=seg.finishStyle==='rasteira'?1.4:seg.finishStyle==='cavadinha'?19:seg.header?9:seg.finishStyle==='forte'?8:14
 const z0=seg.header?.height||0,z1=seg.aerial?.height||(seg.claim?18:shot&&(seg.aimHeight!=null||seg.shootout)?seg.aimHeight??seg.shootout?.aimHeight??targetHeight:shot&&(!seg.shootout||seg.testLine)?targetHeight:shot&&seg.keeperAction?targetHeight:reception)
 const vz=(z1-z0)/air+gravity*air/2
 const bend=seg.parry?0:(seg.header?.style==="direcionado"?(b.y>275?.4:-.4):seg.spin||0)*Math.min(1,len/230)*(high?18:seg.finishStyle==='colocada'?25:seg.finishStyle==='rasteira'?3:seg.finishStyle==='forte'?5:shot?7:2)
 const n=seg.samplesCount*2,out=new Float32Array((n+1)*3)
 for(let k=0;k<=n;k++){
  const u=k/n,t=1-(1-u)**exponent,time=air*u,curve=4*t*(1-t)*(bend*(shot?1.28-.66*t:1)+(high?(seg.conditions?.wind||0)*air*.82:0))
  out[3*k]=lerpRadar(a.x,b.x,t)-curve*(b.y-a.y)/(len||1)
  out[3*k+1]=lerpRadar(a.y,b.y,t)+curve*(b.x-a.x)/(len||1)
  out[3*k+2]=Math.max(0,z0+vz*time-gravity*time*time/2)
 }
 if(shot&&seg.diver&&(!seg.shootout||seg.testLine)){
  // Both sides use the same goal in a shootout.
  const defendsLeft=seg.shootout?seg.shootout.goalEnd===1:seg.sides[seg.diver]===0
  const action=seg.keeperAction||{},j=seg.ids.indexOf(seg.diver),width=seg.ids.length
  // Predict from the opening flight only. Both wrists have a fixed target
  // after commitment. Never use the current sample to set a wrist coordinate.
  const model=seg.bodies[seg.diver],first=Math.min(n,Math.max(1,Math.round(n*.16)))
  const readAt=seg.duration*first/n
  const startX=seg.samples[j*2],startY=seg.samples[j*2+1]
  const fraction=clamp((startX-a.x)/(out[first*3]-a.x||1)*first/n,.23,1)
  const predictedY=a.y+(out[first*3+1]-a.y)*fraction*n/first
  const initialVz=(out[first*3+2]-z0)/(air*first/n)+gravity*air*first/n/2
  const projected=clamp(z0+initialVz*air*fraction-gravity*(air*fraction)**2/2,1,24)
  // From the ground the lower arm can block before the opposite foot plants.
  const reverse=action.reversal||seg.reversed
  const rising=seg.recoveringMs||0
  const floor=projected<6
  const sameSide=rising&&seg.fallSide&&Math.sign(predictedY-startY)===seg.fallSide
  // From the ground a keeper can brace on the forearm and push
  // across before the feet have taken the full load.
  const support=clamp((model.balance+model.agility+model.react)/300,.15,.95)
  const crossed=reverse&&rising&&!sameSide
  // A planted forearm is available before the hips can rise.
  // A planted arm can move before the keeper has finished standing up.
  // Roll onto the loaded elbow first. A reversing reach uses the
  // unloaded arm while the hips are still on the original side.
  const elbow=crossed?clamp(support*(1-model.fatigue),0,.85):0
  const plantCost=(crossed?.34-.22*support:floor||sameSide?.065:.20)*(1-.48*support)*(1-elbow*.82)
  const begin=Math.max(readAt,(reverse?210:135)-model.react+model.fatigue*45+Math.min(rising,720)*plantCost)
  const hipAtContact=seg.openFlight?lerpRadar(startY,seg.end.players[seg.diver].y,fraction):startY
  // Em cobrança de pênalti, quem pulou para o lado errado não alcança mais o outro.
  const shift=clamp((predictedY-hipAtContact)*(seg.openFlight?.87:.45),-14,14)*(seg.committed?.2:1)
  // O braço que protege o corpo é o oposto à bola. Antes era sempre o mesmo.
  const guardArm=seg.kick&&shift>0?-1:1
  const reachMs=clamp(264-model.react+Math.abs(projected-12)*5+model.fatigue*60,150,370)
  const push=(defendsLeft?1:-1)*(15+model.height*.018)
  seg.wristPlan={begin,reachMs,shift,push,projected,duration:seg.duration}
  // For an intended reception, the goalkeeper moves to the interception
  // plane. Keep one arm guarding the body while the other covers the dive.
  // Estimate the height at arrival from launch velocity, before sampling contacts.
  const gathering=seg.openFlight||seg.end.owner===seg.diver&&!!seg.keeperAction
  const arrivalZ=clamp(z0+initialVz*air-gravity*air*air/2,1,24)
  // On a low reception the boot moves to the same support point used by
  // radarFoot. The keeper stays upright with hands above the kicking leg.
  const lowBlock=gathering&&arrivalZ<4&&seg.duration-begin>145&&!reverse
  // Keep the elbows in on a hard, central delivery. A short line
  // to the sternum and two hands outside it form a basket.
  const basket=gathering&&!reverse&&arrivalZ>=6&&arrivalZ<15&&Math.abs(predictedY-startY)<16&&seg.finishStyle==='forte'
  const hands=[-1,1].map(sign=>{
   const far=shift*sign<0
   const trailing=rising&&seg.fallSide&&sign!==seg.fallSide
   // The free hand starts extending while the loaded elbow still
   // carries the trunk. Neither the ball trajectory nor the hip clock changes.
   const extension=trailing&&crossed&&!far?elbow:0
   const delay=(far?24+(100-model.react)*.45:0)+(trailing?Math.min(100,rising*(crossed?.09*(1-elbow):.21)):0)
   if(basket)return {sign,begin:begin+delay,reachMs,push:push*.58,shift:sign*3,z:arrivalZ+1}
   if(lowBlock)return {sign,begin:begin+delay,reachMs,push:push*.55,shift:sign*2,z:9}
   if(gathering&&sign===guardArm){
    const brace=readAt+Math.max(0,begin-readAt)*.75
    return {sign,begin:brace,reachMs:reachMs*.91,push:push*.9,shift:-1.5*guardArm,z:arrivalZ}
   }
   return {sign,begin:begin+delay,reachMs:reachMs*(far?1.14:.94)*(trailing?1-elbow*.24:1)*(1-extension*.24),
    push:push*(far?.87:1),shift:clamp(shift-sign*2,-14,14),z:clamp(projected+(far?1.6:-.4),1,24)}
  })
  seg.wristPlan.hands=hands
  if(seg.keeperAction)action.wristPlan=seg.wristPlan
  // Retain the nearest legacy candidate until the WHOLE sweep has been
  // checked. A loose reach envelope can no longer mask a later wrist touch.
  let nearest=null
  // Corpo aberto: quanto o goleiro cobre a mais em bola rolando.
  const wide=seg.wide||0
  for(let k=1;j>=0&&k<=n;k++){
   // Ball samples run at twice the player frequency.
   const offset=(Math.floor(k/2)*width+j)*2
   const coord=i=>k%2?(seg.samples[i]+seg.samples[i+width*2])/2:seg.samples[i]
   const dx=out[k*3]-coord(offset),dy=out[k*3+1]-coord(offset+1),height=out[k*3+2]
   const body=seg.bodies[seg.diver]
   const extension=clamp((k/n*seg.duration-(action.reversal?210:135)+body.react-body.fatigue*45)/210,0,1)
   const upper=3.6*body.height/178,fore=4.1*body.height/178
   const reach=10+Math.sqrt(upper**2+fore**2-2*upper*fore*Math.cos(.65+extension*2.46))+body.react*.063*extension
   const left=Math.hypot(dx,dy+6,height-12),right=Math.hypot(dx,dy-6,height-12)
   const margin=Math.min(left,right)-reach-3
   // Closest approach is a diagnostic, not evidence that the keeper caught the ball.
   const x=out[k*3],y=out[k*3+1],elapsed=k/n*seg.duration
   const beforeLine=defendsLeft?x>=25:x<=975
   const reactionMs=Math.max(0,(action.reversal?210:135)-body.react+body.fatigue*45)+(seg.recoveringMs||0)*.5
   const ready=elapsed>=reactionMs
   const pitchSide=defendsLeft?dx>=-3:dx<=3
   let handMargin=Infinity,handZ=12,hand
   for(const h of hands){
    const phase=clamp((elapsed-h.begin)/h.reachMs,0,1)
    const t=phase*phase*(3-2*phase),z=lerpRadar(12,h.z,t)
    const margin=Math.hypot(dx-h.push*(.22+.78*t),dy-h.sign*6-h.shift*t,height-z)-6-wide
    if(margin<handMargin){handMargin=margin;handZ=z;hand=h}
   }
   // A glancing touch can still go in. Require a square interception before
   // the goal line and sufficient overlap to reverse the incoming velocity.
   const front=dx*Math.sign(push)
   // Split step towards a low shot. The planted foot stays under the hip.
   const plant=clamp((elapsed-begin)/175,0,1)
   const stride=floor&&!reverse?plant*clamp(Math.abs(shift),0,8):0
   const lead=Math.sign(shift||1)
   const sole=Math.min(lowBlock?Math.hypot(front-10-6*plant,dy-4,height-2):Infinity,
    Math.hypot(front-10,dy+lead*5,height-2),
    Math.hypot(front-10-stride*.38,dy-lead*(5+stride),height-2))-5
   // Lean toward the supporting leg before impact. The axis follows
   // the pre-planned stance, never the measured ball coordinate.
   const lean=basket?plant*3:0
   const chest=Math.hypot(front-(basket?3+7*plant:3),dy-lean,Math.max(0,Math.abs(height-11)-4))-(7+wide+plant*clamp(1-Math.abs(height-13)/6,0,1))
   // A low shot can hit the planted shin between ankle and knee.
   const shin=lowBlock?Math.min(...[-1,1].map(sign=>{
    const knee=sign*(sign===lead?5+stride*.6:5)
    return Math.hypot(front-6-plant*2,dy-knee,Math.max(0,Math.abs(height-5)-3))-4.8
   })):Infinity
   const overlap=Math.min(sole,shin,chest,handMargin)
   const part=overlap===sole||overlap===shin?'pés':overlap===chest?'corpo':'mãos'
   const contactReady=part==='mãos'?elapsed>=hand.begin:part==='corpo'||elapsed>=begin
   // Require greater penetration for fast, hard shots than slow rolling balls.
   const impactSpeed=k?Math.hypot(x-out[k*3-3],y-out[k*3-2])*n/seg.duration:0
   const blockDepth=clamp(impactSpeed*(part==='mãos'?6.2:7.5)+(reverse?.65:0)-(seg.readyBlock?.9:0),1.5,3.7)
   // An extended palm can turn a frontal shot even without full compression.
   // Project relative velocity onto the contact normal, ignoring grazes.
   let turned=false
   if(seg.testLine&&k&&part==='mãos'&&overlap<0&&contactReady){
    const phase=clamp((elapsed-hand.begin)/hand.reachMs,0,1)
    const t=phase*phase*(3-2*phase)
    const nx=dx-hand.push*(.22+.78*t),ny=dy-hand.sign*6-hand.shift*t,nz=height-handZ
    const len=Math.max(.001,Math.hypot(nx,ny,nz))
    const rate=6*phase*(1-phase)/hand.reachMs
    const vx=(x-out[k*3-3])*n/seg.duration,vy=(y-out[k*3-2])*n/seg.duration
    const vz=(height-out[k*3-1])*n/seg.duration
    // Include the keeper's translation. Reconstruct the sphere entry
    // rather than reflecting at the deepest sampled point of the glove.
    const step=2*width,dt=seg.duration/n
    const drift=i=>offset>=step?(seg.samples[i]-seg.samples[i-step])/(2*dt):0
    const ux=vx-drift(offset)-hand.push*.78*rate
    const uy=vy-drift(offset+1)-hand.shift*rate
    const uz=vz-(hand.z-12)*rate
    const dot=nx*ux+ny*uy+nz*uz,sq=ux*ux+uy*uy+uz*uz
    const entry=clamp((dot+Math.sqrt(Math.max(0,dot*dot+sq*(36-len*len))))/Math.max(.000001,sq),0,dt)
    const ax=nx-ux*entry,ay=ny-uy*entry,az=nz-uz*entry
    // The palm is flatter than the fingertips. As the ball loads the
    // glove, rotate the normal toward the forearm, retaining edge grazes.
    const load=clamp(-handMargin/2,0,1)*clamp(phase*2,0,1)
    // Compression flattens the glove. A set wrist resists sideways
    // rotation more strongly than a hand that has only just started to reach.
    const palmX=ax+Math.sign(push)*load*(2+phase*model.balance*.035)
    const impulse=1.35*Math.max(0,-palmX*ux-ay*uy-az*uz)/Math.max(.01,palmX*palmX+ay*ay+az*az)
    const reboundX=vx+impulse*palmX,exitY=vy+impulse*ay,exitZ=vz+impulse*az
    const flightToLine=(defendsLeft?25-x:975-x)/(reboundX||.00001)
    const overBar=height+exitZ*flightToLine-.00004905*flightToLine**2>24.4
    turned=vx*reboundX<0||flightToLine>0&&flightToLine<600&&(overBar||Math.abs(y+exitY*flightToLine-275)>45)
    if(!seg.gloveImpact)seg.gloveImpact={elapsed,entry,ux,uy,uz,reboundX,exitY,exitZ,turned}
   }
   if(seg.openFlight&&part!=='mãos'&&overlap<0&&front>0){
    const tangent=Math.abs(dy-(part==='corpo'?lean:lead*5))
    const rad=part==='corpo'?7:5
    turned=tangent<rad*.61&&impactSpeed<.55
   }
   if(seg.testLine&&beforeLine&&pitchSide&&contactReady&&(turned||overlap< -blockDepth)&&!seg.lineStop){
    const stride=width*2,dt=seg.duration/seg.samplesCount
    const speed=i=>offset>=stride?(seg.samples[i]-seg.samples[i-stride])*1000/dt:0
    const pose={x:coord(offset),y:coord(offset+1),vx:speed(offset),vy:speed(offset+1)}
    seg.lineStop={k,x,y,height,part,impactSpeed,pose,reversal:!!reverse,penetration:-overlap,hand:hand.sign<0?'E':'D',contact:k/n,reach:[left,right],wristPlan:seg.wristPlan,corner:true,style:'desvio para escanteio'}
   }
   if(beforeLine&&elapsed>=begin&&pitchSide&&(!seg.wristRead||handMargin<seg.wristRead.handMargin)){
    seg.wristRead={elapsed,handMargin,handZ,height}
   }
   if(beforeLine&&ready&&pitchSide&&height<=24&&Math.hypot(dx,dy)<=reach+3&&
      (!seg.windowRead||margin<seg.windowRead.margin)){
    seg.windowRead={x,y,height,left,right,margin,elapsed,reactionMs,handZ,handMargin,begin}
   }
   if(!seg.gloves||margin<seg.gloves.margin)seg.gloves={margin,left,right,height,reach,u:k/n}
   if(!seg.keeperAction||!beforeLine||!pitchSide)continue
   const surface=contactReady&&overlap<=0
   if(!surface&&(Math.hypot(dx,dy)>reach+3||height>20&&Math.min(left,right)>reach+3||nearest&&nearest.distance<=overlap))continue
   const step=2*width,dt=seg.duration/seg.samplesCount/1000
   const velocity=index=>offset>=step?(seg.samples[index]-seg.samples[index-step])/dt:0
   nearest={distance:overlap,height:+height.toFixed(2),hand:hand.sign<0?'E':'D',
    pose:{x:coord(offset),y:coord(offset+1),vx:velocity(offset),vy:velocity(offset+1)},
    contact:k/n,reach:[left,right],part,surfaceContact:surface}
   if(surface)break
  }
  if(nearest){
   Object.assign(action,nearest)
   const reach=10+7.7+model.react*.063
   const [left,right]=action.reach
   if(!action.corner&&action.part==='mãos'&&action.style!=='encaixe')action.style=Math.min(left,right)>.9*reach?'ponta dos dedos':'espalmada'
   if(action.part!=='mãos'&&!action.corner)action.style=action.style==='encaixe'?'bloqueio e domínio':'desvio'
  }
 }
 seg.xyz=out
}
// Scan both moving paths, including between physics ticks, before committing possession.
function intercept(seg,endpoint){
 const a=seg.ballStart,b=seg.ballEnd,length=radarDistance(a,b)
 if(length<.001)return
 const shot=seg.kind==='shot'
 const exponent=shot?(seg.finishStyle==='forte'?1.04:seg.finishStyle==='cavadinha'?1.48:1.14):seg.kind==='pass'?1.21+.28*clamp(length/320,0,1):1.38
 const n=seg.ids.length,steps=seg.samplesCount
 for(let k=1;k<=steps*2;k++){
  const u=k/(steps*2),x=seg.xyz[k*3],y=seg.xyz[k*3+1],height=seg.xyz[k*3+2]
  if(shot&&seg.lineStop&&u>=seg.lineStop.contact)break
  if(shot&&(u>.94||u<.045))continue
  const row=Math.floor(k/2)*2*n,next=Math.ceil(k/2)*2*n
  for(let j=0;j<n;j++){
   const id=seg.ids[j],radius=seg.reach[id]
   const leap=seg.wall?.standing.includes(id)?Math.sin(Math.PI*clamp((u-.06)/.53,0,1))*6:0
   if(!radius||height>(seg.wall?.low===id?5:(seg.jump?.[id]??10)+leap)||height<leap*.7)continue
   const i=j*2,px=(seg.samples[row+i]+seg.samples[next+i])/2,py=(seg.samples[row+i+1]+seg.samples[next+i+1])/2
   const gap=Math.hypot(px-x,py-y)
   const reaction=clamp((u*seg.duration-110-55*(seg.bodies?.[id]?.fatigue||0))/210,0,1)
   const fatigue=clamp(seg.bodies?.[id]?.fatigue||0,0,1)
   const extension=reaction*(seg.bodies?.[id]?.agility||55)*.082*(1-.32*fatigue)*(seg.extend??1)
   const reach=height<7?Math.min(22,radius+extension*(shot?.37:1)):radius
   if(gap>reach)continue
   const deflected=shot||gap>radius*.74
   seg.cut={extension:Math.max(0,gap-radius),shot,id,u,x,y,exponent,original:b,deflected}
   seg.kind='intercept'
   seg.end.owner=deflected?null:id
   seg.ballEnd=u===1?{x,y}:deflected?{x:clamp(x+(b.x-a.x)*.08,32,968),y:clamp(y+(py>y?-24:24),25,525)}:endpoint(id,1)
   return
  }
 }
}
function reserveRadarSpace(previous,wanted,ids,sides,dt,anchors,forwardCarrier=null,duel=null,spacing=34,momentum=null,bodies=null,burst=null){
 // Index each position once. The ordered resolver updates the same
 // scratch points, so later players still see the accepted earlier moves.
 const current={},positions=[]
 for(const id of ids){
  const p=previous[id]||wanted[id]
  current[id]={x:p.x,y:p.y}
  positions.push(current[id])
 }
 const order=[],free=[]
 for(const id of ids)(anchors.includes(id)?order:free).push(id)
 order.push(...free)
 const cap=(momentum ? .128 : .143)*dt,minGap=spacing;
 for(const id of order){const from=current[id],goal=wanted[id],dx=goal.x-from.x,dy=goal.y-from.y,len=Math.hypot(dx,dy);if(len<.0001)continue;let step=Math.min(len,cap),angle=Math.atan2(dy,dx);
  if(momentum&&anchors.includes(id)&&!duel&&spacing===34){
   const body=bodies?.[id]
   const drive=clamp(1+((body?.acc??65)-65)*.003-((body?.mass??76)-76)*.002-((body?.height??178)-178)*.0015-(body?.fatigue||0)*.09,.76,1.14)
   const brake=clamp(1+((body?.balance??65)-65)*.004-((body?.mass??76)-76)*.003,.72,1.15)
   const prior=momentum[id]
   const along=prior?Math.max(0,(prior.x*dx+prior.y*dy)/len):0
   step=Math.min(step,dt*(along+.00086*drive*dt),dt*Math.sqrt(.00172*brake*len))
  }
  // Smooth unmarked runs, without delaying the player who must make contact.
  if(!anchors.includes(id)&&spacing===34){
   const prior=momentum?.[id]||{x:0,y:0};
   // Brake before a reversal. Project velocity onto the new run to avoid
   // cutting sideways at full speed when a passing option changes.
   const incoming=Math.hypot(prior.x,prior.y)
   const alignment=(prior.x*dx+prior.y*dy)/(len*(incoming||1));
   const turn=clamp((1-alignment)*.5,0,1);
   const body=bodies?.[id],agility=clamp(1+((body?.agility??65)-65)*.005,.78,1.18)
   const accel=clamp(1+((body?.acc??65)-65)*.004-((body?.mass??76)-76)*.002,.78,1.18)
   const traction=clamp(1+((body?.balance??65)-65)*.004-((body?.mass??76)-76)*.003-(body?.fatigue||0)*.12,.70,1.17)
   // O goleiro que salta para a bola arranca mais forte do que quem corre livre.
   const spring=burst?.id===id?burst.gain:1
   const braking=momentum&&incoming**2>2*.00012*traction*len
   const runSpeed=clamp(.041+((body?.acc??65)-65)*.00024-(body?.fatigue||0)*.008,.027,.052)*spring
   const speed=Math.min((momentum ? runSpeed : .143)*(1-.62*turn),Math.sqrt((momentum ? .00011*traction*spring : .00094)*len),len/dt);
   const ax=dx/len*speed-prior.x,ay=dy/len*speed-prior.y;
   // Brake earlier on a tired outside leg, particularly in a sharp turn.
   const fatigue=clamp(body?.fatigue||0,0,1)
   const stability=(1-turn*.32*(1-(body?.balance??65)/120))*(1-fatigue*turn*.2)
   const mix=Math.min(1,dt*spring*stability*(momentum ? (braking?.00019*agility*traction:.000135*accel)+.000076*turn*agility : .00063+.00023*turn)/(Math.hypot(ax,ay)||1));
   const maxDelta=dt*spring*(braking?.00032*traction:.000225*accel)*(1-turn*.25)
   const turnMix=Math.min(mix,maxDelta/(Math.hypot(ax,ay)||1))
   const vx=prior.x+ax*turnMix,vy=prior.y+ay*turnMix;
   step=Math.min(len,dt*Math.hypot(vx,vy));angle=Math.atan2(vy,vx);
  }
  // Two teammates can enter this phase closer than the normal spacing.
  // Permit gradual separation, never a step further into the other player.
  // The same short list is valid for every alternative step. No
  // candidate can move by more than step from this starting point.
  const obstacles=[]
  const fixed=anchors.includes(id)
  for(let j=0;j<positions.length;j++){
   const q=positions[j]
   if(q===from)continue
   if(Math.abs(q.x-from.x)>minGap+step||Math.abs(q.y-from.y)>minGap+step)continue
   const p=q,same=sides[id]===sides[ids[j]]
   if(!same&&(!momentum||fixed))continue
   const gap=same?minGap:16,r=gap+step
   if(Math.abs(p.x-from.x)>r||Math.abs(p.y-from.y)>r)continue
   const old=radarDistance(from,p)
   if(old<=r)obstacles.push({p,old,same})
  }
  const allowed=p=>{
   if(id===forwardCarrier&&(sides[id]===0?p.x-from.x:from.x-p.x)<-.00001)return false
   if(duel&&id===duel.opponent&&current[duel.victim]&&radarDistance(p,current[duel.victim])<Math.min(21,radarDistance(from,current[duel.victim]))-.00001)return false
   for(const o of obstacles){
    const gap=radarDistance(p,o.p)
    if(o.same?gap<minGap-.00001&&!(o.old<minGap-.001&&gap>o.old):gap<Math.min(16,o.old)-.00001)return false
   }
   return true
  }
  const direct={x:clamp(from.x+Math.cos(angle)*step,32,968),y:clamp(from.y+Math.sin(angle)*step,25,525)};if(allowed(direct)){from.x=direct.x;from.y=direct.y;continue;}let best=null,score=-Infinity;
  for(const scale of [1,.65,.32])for(const turn of [0,.52,-.52,1.05,-1.05,1.57,-1.57]){const p={x:clamp(from.x+Math.cos(angle+turn)*step*scale,32,968),y:clamp(from.y+Math.sin(angle+turn)*step*scale,25,525)};if(!allowed(p))continue;const value=len-radarDistance(p,goal)-Math.abs(turn)*.07;if(value>score){score=value;best=p;}if(turn===0&&scale===1){best=p;score=Infinity;break;}}if(best){from.x=best.x;from.y=best.y;}
 }
 return current;
}
function radarRoute(from,target,obstacles,spacing=35.2){
 const gap=spacing,clear=(a,b)=>obstacles.every(p=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1):0;const required=Math.min(gap,radarDistance(a,p)-.00002);return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)>=required;});
 if(clear(from,target))return target;
 const step=24,nx=40,ny=22,key=(x,y)=>y*nx+x,point=i=>({x:32+(i%nx)*step,y:25+Math.floor(i/nx)*step}),safe=p=>p.x<=968&&p.y<=525&&obstacles.every(o=>radarDistance(p,o)>=gap),dist=p=>radarDistance(p,target);
 const open=[],cost=new Map(),parent=new Map(),done=new Set();let goal=null;
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=key(x,y),p=point(i),d=radarDistance(from,p);if(d<65&&safe(p)&&clear(from,p)){cost.set(i,d);parent.set(i,-1);open.push({i,f:d+dist(p)});}}
 while(open.length){open.sort((a,b)=>b.f-a.f);const {i}=open.pop();if(done.has(i))continue;done.add(i);const p=point(i);if(clear(p,target)){goal=i;break;}const x=i%nx,y=Math.floor(i/nx);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||xx>=nx||yy<0||yy>=ny)continue;const j=key(xx,yy),q=point(j),v=cost.get(i)+radarDistance(p,q);if(done.has(j)||!safe(q)||!clear(p,q)||v>=(cost.get(j)??Infinity))continue;cost.set(j,v);parent.set(j,i);open.push({i:j,f:v+dist(q)});}}
 if(goal===null)return target;const route=[];for(let i=goal;i!==-1;i=parent.get(i))route.push(point(i));route.reverse();route.push(target);let next=route[0];for(const p of route){if(clear(from,p))next=p;else break;}return next;
}
// Assign the waiting players to distinct central-circle slots with minimum total travel.
// Accelerate and brake around a tackle without changing its contact time.
function approachTouch(u){
 const ramp=.16;
 if(u<ramp)return u*u/(2*ramp*(1-ramp));
 if(u>1-ramp)return 1-(1-u)*(1-u)/(2*ramp*(1-ramp));
 return (u-ramp/2)/(1-ramp);
}
// Sample separate boots along the defender's approach. Stop the run at first contact.
function bootContact(seg,ps,carrier,elapsed,prior){
 const ball=radarFoot(ps[carrier],seg.sides[carrier])
 let best=null
 for(const id of seg.ids){
  if(seg.sides[id]===seg.sides[carrier]||seg.containOnly?.includes(id))continue
  const p=ps[id],dx=ball.x-p.x,dy=ball.y-p.y,d=Math.hypot(dx,dy)
  if(d<1||d>30)continue
  const body=seg.bodies[id],arrival=clamp((elapsed-145+body.react-body.fatigue*45)/180,0,1)
  // Only the part of the body between boot and ball screens the challenge.
  const hip=ps[carrier],along=((hip.x-p.x)*dx+(hip.y-p.y)*dy)/(d*d)
  const offset=Math.abs((hip.x-p.x)*dy-(hip.y-p.y)*dx)/d
  const shield=seg.shield&&along>0&&along<1?(4+seg.bodies[carrier].balance*.035)*clamp(1-offset/10,0,1):0
  for(const sign of [-1,1]){
   const swing=Math.sin(elapsed/(74+body.mass*.17)+sign*1.57)
   const reach=11+arrival*(4+body.tackle*.055)*(1-.18*(body.fatigue||0))+swing*2.3-shield-(body.left===(sign<0)?0:1.8)
   const lateral=sign*(4-arrival*2)
   const foot={x:p.x+(dx*reach-dy*lateral)/d,y:p.y+(dy*reach+dx*lateral)/d}
   // Sweep each boot relative to the moving ball, solving the entry into its radius.
   const key=id+'|'+sign,rx=foot.x-ball.x,ry=foot.y-ball.y
   const last=prior.get(key)
   prior.set(key,{rx,ry,elapsed,ball})
   let u=1,gap=Math.hypot(rx,ry)
   if(last&&elapsed-last.elapsed<=26){
    const dx=rx-last.rx,dy=ry-last.ry,a=dx*dx+dy*dy,b=last.rx*dx+last.ry*dy
    const c=last.rx**2+last.ry**2-4.39**2,disc=b*b-a*c
    if(c<=0)u=0
    else if(a>1e-8&&disc>=0)u=clamp((-b-Math.sqrt(disc))/a,0,1)
    gap=Math.hypot(last.rx+dx*u,last.ry+dy*u)
   }
   const time=last?lerpRadar(last.elapsed,elapsed,u):elapsed
   // Within one millisecond of simultaneous contact prefer the firmer foot.
   const score=gap+body.fatigue*.55-body.balance*.009
   if(gap<4.4&&d<=22.5&&(!best||time<best.elapsed-1||(Math.abs(time-best.elapsed)<=1&&score<best.score)))
    best={id,foot:sign<0?'E':'D',gap,elapsed:time,ball,score}
  }
 }
 return best
}
// All contacts use the same pose and pre-impact velocity snapshot.
// Keep pair order stable because a player may receive several impulses.
function accumulateImpulses(seg,ids,current,momentum,force,points){
 for(let i=0;i<ids.length;i++)points[i]=current[ids[i]]
 for(let i=0;i<ids.length;i++){
  const a=points[i],ai=ids[i]
  for(let j=i+1;j<ids.length;j++){
   const b=points[j]
   let dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy
   if(d>=2601)continue
   const bi=ids[j],same=seg.sides[ai]===seg.sides[bi],gap=same?51:28
   if(d>=gap*gap)continue
   d=Math.hypot(dx,dy);if(d<1){const ang=(i*2.399963+j*.71)%6.283;dx=Math.cos(ang);dy=Math.sin(ang);d=1;}const push=(gap-d)/gap*.15,pa=seg.end.owner===ai||seg.start.owner===ai,pb=seg.end.owner===bi||seg.start.owner===bi;const A=seg.bodies?.[ai],B=seg.bodies?.[bi]
     const va=momentum[ai],vb=momentum[bi]
     // Tangential friction uses the same pre-impact velocities for
     // every pair. No player gets an extra kick from the iteration order.
     const slip=((vb?.x||0)-(va?.x||0))*(-dy/d)+((vb?.y||0)-(va?.y||0))*(dx/d)
     const closing=Math.max(0,((va?.x||0)-(vb?.x||0))*dx/d+((va?.y||0)-(vb?.y||0))*dy/d)
     // Accumulate all normal impulses from the same velocity snapshot.
     const impulse=(self,other)=>{
      if(!self||!other||same)return push
      const ratio=other.mass/(other.mass+self.mass)
      const yielding=clamp(1+(65-self.balance)*.005+(self.fatigue||0)*.18,.75,1.4)
      return Math.min(.21,ratio*yielding*(push*1.7+closing*1.08))
     }
     if(!same&&A&&B&&d<23&&closing>.005){
      const drag=clamp(slip*.32,-closing*.22,closing*.22)*(1-d/23)
      const gain=drag/(A.mass+B.mass)
      if(!pa){force[ai].x-=gain*B.mass*dy/d;force[ai].y+=gain*B.mass*dx/d}
      if(!pb){force[bi].x+=gain*A.mass*dy/d;force[bi].y-=gain*A.mass*dx/d}
     }
     if(!pa){const f=impulse(A,B);force[ai].x-=dx/d*f;force[ai].y-=dy/d*f}
     if(!pb){const f=impulse(B,A);force[bi].x+=dx/d*f;force[bi].y+=dy/d*f}}
 }
}
function* bakeRadarPaths(frames){
 const points=[],force=Object.create(null)

 const recovery={},angles={}
 const rotate=(a,b,limit)=>a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-limit,limit)
 let momentum={};const offsets={};let previous=null,prevBall=null;
 for(let frameIndex=0;frameIndex<frames.length;frameIndex++){const frame=frames[frameIndex];for(const seg of frame.segments){
  // A new penalty is a separate broadcast scene after a dead-ball interval.
  // Arrange the players legally before the camera fades in, rather than show a crowd moving between kicks.
  if(seg.positionReady?.kind==='shootout'){
   momentum={};const ready=seg.positionReady;previous=Object.fromEntries(seg.ids.map(id=>[id,{...(ready.targets[id]||seg.end.players[id])}]));prevBall={...seg.end.ball};for(const id of seg.ids)delete offsets[id];
   seg.start={players:Object.fromEntries(seg.ids.map(id=>[id,{...previous[id]}])),ball:{...prevBall},owner:ready.taker};seg.end={players:Object.fromEntries(seg.ids.map(id=>[id,{...previous[id]}])),ball:{...prevBall},owner:ready.taker};seg.sceneCut=true;frame.sceneCut=true;
   seg.v0=Object.fromEntries(seg.ids.map(id=>[id,{x:0,y:0}]));seg.v1=Object.fromEntries(seg.ids.map(id=>[id,{x:0,y:0}]));
   const old=seg.duration;seg.duration=2250;frame.duration+=seg.duration-old;
  }
  // Keep the two jumpers at their confirmed takeoff spots during the cross.
  const ids=seg.ids,steps=Math.max(1,Math.ceil(seg.duration/25)),dt=seg.duration/steps,contactId=seg.kind==='contact'&&seg.start.owner!==seg.end.owner?seg.end.owner:null,contactBall=contactId?(prevBall||seg.start.ball):null,origin=previous?Object.fromEntries(ids.map(id=>[id,{...(previous[id]||seg.start.players[id])}])):seg.start.players,carrier=seg.kind==='carry'||seg.kind==='hold'?seg.end.owner:null,ready=seg.positionReady||null,locked=seg.aerial?new Set([seg.aerial.receiver,seg.aerial.marker]):seg.shortRestart?new Set([seg.end.owner]):seg.shootout?new Set(ids.filter(id=>id!==seg.shootout.keeper||seg.kind==='hold')):null,duel=seg.challenge||null,aftermath=seg.aftermath||null,stationary=duel?.victim||(seg.kind==='contact'&&seg.start.owner!==seg.end.owner?seg.start.owner:seg.kind==='hold'?carrier:null),duelCenter=duel?origin[duel.victim]:null,duelTarget=duel?(()=>{const v=origin[duel.opponent],dx=v.x-duelCenter.x,dy=v.y-duelCenter.y,angle=Math.hypot(dx,dy)>.01?Math.atan2(dy,dx):(seg.sides[duel.opponent]===0?0:Math.PI);return {x:clamp(duelCenter.x+Math.cos(angle)*24,32,968),y:clamp(duelCenter.y+Math.sin(angle)*24,25,525)};})():null;
  if(ready?.kind==='shootout')for(const id in recovery)delete recovery[id]
  for(const id in recovery)seg.rising={id,...recovery[id]}
  seg.samples=new Float32Array((steps+1)*ids.length*2);seg.samplesCount=steps;
  // At the start of a carry choose one covering defender from the actual
  // landing positions. Protect the inside shoulder and yield to the tackler.
  let shadow=null,screenDir=1
  if(carrier&&seg.kind==='carry'&&!seg.duelRun&&!duel&&!ready&&!seg.shootout){
   const side=seg.sides[carrier],start=origin[carrier]
   screenDir=side?-1:1
   let best=178
   for(const id of ids){
    if(seg.sides[id]===side||seg.bodies?.[id]?.keeper||!origin[id])continue
    const p=origin[id],front=(p.x-start.x)*screenDir
    if(front<12)continue
    const cost=Math.hypot(front-63,p.y-start.y)+Math.max(0,front-130)*.42
    if(cost<best){best=cost;shadow=id}
   }
  }
  const boots=new Map()
  for(let k=0;k<=steps;k++){
   const u=k/steps,base=baseRadarSample(seg,u).players;if(contactId&&base[contactId]){const a=origin[contactId],dir=seg.sides[contactId]===0?1:-1,target={x:clamp(contactBall.x-dir*16,32,968),y:clamp(contactBall.y-4,25,525)},t=approachTouch(u);base[contactId]={x:lerpRadar(a.x,target.x,t),y:lerpRadar(a.y,target.y,t)};}if(carrier&&base[carrier]&&seg.kind==='carry'){const a=seg.start.players[carrier],b=seg.end.players[carrier],p=origin[carrier],dir=seg.sides[carrier]===0?1:-1;const dx=seg.allowRetreat?b.x-p.x:dir*Math.max(0,dir*(b.x-a.x)),dy=seg.allowRetreat?b.y-p.y:b.y-a.y,t=u*.52+.48*u*u*(3-2*u);base[carrier]={x:clamp(p.x+dx*t,32,968),y:clamp(p.y+dy*t,25,525)};}if(stationary&&base[stationary])base[stationary]={...origin[stationary]};if(duel&&base[duel.opponent]){const p=origin[duel.opponent],t=approachTouch(u);base[duel.opponent]={x:lerpRadar(p.x,duelTarget.x,t),y:lerpRadar(p.y,duelTarget.y,t)};}if(aftermath&&base[aftermath.opponent])base[aftermath.opponent]={...origin[aftermath.opponent]};if(ready){const t=u*u*(3-2*u);for(const [id,target] of Object.entries(ready.targets)){const p=origin[id];base[id]={x:lerpRadar(p.x,target.x,t),y:lerpRadar(p.y,target.y,t)};}}if(locked)for(const id of locked)if(id!==seg.aerial?.missed?.id)base[id]={...origin[id]};
   for(const id of ids)if(!offsets[id])offsets[id]={x:0,y:0,vx:0,vy:0};
   if(k===0&&previous){for(const id of ids)if(previous[id]){offsets[id].x=previous[id].x-base[id].x;offsets[id].y=previous[id].y-base[id].y;}}
   let current={};for(const id of ids)current[id]={x:base[id].x+offsets[id].x,y:base[id].y+offsets[id].y};
   if(k>0){
    for(const id of ids){
     const f=force[id]??={x:0,y:0}
     f.x=-offsets[id].x*.025
     f.y=-offsets[id].y*.025
    }
    accumulateImpulses(seg,ids,current,momentum,force,points)
    for(const id of ids){const o=offsets[id],anchor=id===seg.end.owner||id===seg.start.owner&&['carry','contact','hold'].includes(seg.kind);let vx=anchor?-o.x*.008:force[id].x,vy=anchor?-o.y*.008:force[id].y;if(id===contactId||id===stationary||id===carrier&&seg.kind==='carry'||id===duel?.opponent||id===aftermath?.opponent||ready?.targets[id]||locked?.has(id)){o.x=0;o.y=0;o.vx=0;o.vy=0;vx=0;vy=0;}const cap=anchor?.055:.085,mag=Math.hypot(vx,vy);if(mag>cap){vx*=cap/mag;vy*=cap/mag;}const blend=1-Math.exp(-dt/130);o.vx+=(vx-o.vx)*blend;o.vy+=(vy-o.vy)*blend;o.x=clamp(o.x+o.vx*dt,-55,55);o.y=clamp(o.y+o.vy*dt,-55,55);current[id]={x:clamp(base[id].x+o.x,32,968),y:clamp(base[id].y+o.y,25,525)};o.x=current[id].x-base[id].x;o.y=current[id].y-base[id].y;}
   }
   if(previous&&k)for(const id in recovery){
    if(!current[id]||!previous[id]||ready||seg.kind==='reset')continue
    const reflex=seg.bodies?.[id]?.react||60
    const rising=recovery[id]
    const sameSide=rising.side&&Math.sign(seg.end.ball.y-previous[id].y)===rising.side
    const brace=seg.parry&&sameSide?.16:.49-reflex*.002
    const plant=clamp((k*dt-rising.ms*brace)/(440-reflex*1.65),0,1)
    const gain=plant*plant*(3-2*plant)
    if(seg.kind==='roll'&&seg.chasers?.includes(id)){
     current[id].x=lerpRadar(current[id].x,seg.end.ball.x,gain*.28)
     current[id].y=lerpRadar(current[id].y,seg.end.ball.y,gain*.28)
    }
    for(const key of ['x','y'])current[id][key]=lerpRadar(previous[id][key],current[id][key],gain)
   }
   if(shadow&&previous&&k){
    const runner=previous[carrier],v=momentum[carrier]||{x:0,y:0}
    const inside=clamp((275-runner.y)*.22,-23,23)
    const x=runner.x+screenDir*(60+clamp(v.x*screenDir*165,0,23))
    const y=runner.y+inside+clamp(v.y*110,-16,16)
    // Re-plan a target only. Acceleration and collision constraints still apply.
    current[shadow].x=lerpRadar(current[shadow].x,clamp(x,34,966),.86)
    current[shadow].y=lerpRadar(current[shadow].y,clamp(y,26,524),.82)
   }
   // Lido o chute, o goleiro vai direto ao ponto da defesa, em vez de acompanhar a fase inteira.
   if(seg.burst&&seg.diver&&previous&&k*dt>235-(seg.bodies?.[seg.diver]?.react||60)*1.5+(recovery[seg.diver]?.ms||0)*.5)current[seg.diver]={...seg.end.players[seg.diver]}
   if(!previous){spreadRadar(current,ids,seg.sides,[seg.start.owner],47,30);}else if(k>0){current=reserveRadarSpace(previous,current,ids,seg.sides,dt,[stationary,duel?.opponent,aftermath?.opponent,seg.start.owner,seg.end.owner,...(seg.chasers||[]),...(seg.contest||[]),...Object.keys(ready?.targets||{})],seg.kind==='carry'&&!seg.allowRetreat?carrier:null,duel,ready?.kind==='shootout'||seg.shootout?20:34,momentum,seg.bodies,seg.burst&&seg.diver?{id:seg.diver,gain:seg.burst}:null);}else{current=Object.fromEntries(ids.map(id=>[id,{...(previous[id]||current[id])}]));}for(const id of ids){offsets[id].x=current[id].x-base[id].x;offsets[id].y=current[id].y-base[id].y;}for(let i=0;i<ids.length;i++){const p=current[ids[i]],idx=(k*ids.length+i)*2;seg.samples[idx]=p.x;seg.samples[idx+1]=p.y;}
   if(k&&previous)for(const id of ids)if(previous[id])momentum[id]={x:(current[id].x-previous[id].x)/dt,y:(current[id].y-previous[id].y)/dt};
   previous=current
   if(seg.duelRun&&carrier&&k>0){
    // Sweep the gap between poses during fast crossings.
    let hit=null
    if(dt>12){
     const mid={}
     for(let j=0;j<ids.length;j++){
      const i=((k-1)*ids.length+j)*2,p=current[ids[j]]
      mid[ids[j]]={x:(seg.samples[i]+p.x)/2,y:(seg.samples[i+1]+p.y)/2}
     }
     hit=bootContact(seg,mid,carrier,(k-.5)*dt,boots)
    }
    hit??=bootContact(seg,current,carrier,k*dt,boots)
    if(hit){
     seg.bootHit=hit
     frame.duration-=seg.duration-k*dt
     seg.duration=k*dt;seg.samplesCount=k
     seg.samples=seg.samples.slice(0,(k+1)*ids.length*2)
     seg.end.players=current
     break
    }
   }
   if(k%8===0)yield -1;
  }
  // Do not kick a set piece until the actual athletes have occupied their assigned zones.
  if(ready){const depth=p=>ready.side===0?p.x:1000-p.x,inside=p=>p&&depth(p)>=835&&depth(p)<=968.01&&p.y>=128&&p.y<=422;const isReady=()=>ready.kind==='wall'?Object.entries(ready.targets).every(([id,p])=>radarDistance(previous[id],p)<14):ready.kind==='support'?radarDistance(previous[ready.receiver],ready.targets[ready.receiver])<35:ready.kind==='shootout'?ready.waiting.every(id=>radarDistance(previous[id],ready.targets[id])<=14)&&Object.entries(ready.targets).filter(([id])=>!ready.waiting.includes(id)).every(([id,p])=>radarDistance(previous[id],p)<=4):ready.kind==='offside'?depth(previous[ready.receiver])>Math.max(500,depth(prevBall||seg.start.ball),ids.filter(id=>seg.sides[id]!==ready.side).map(id=>depth(previous[id])).sort((a,b)=>b-a)[1])+1:ready.runners.every(id=>inside(previous[id]))&&ready.markers.every(id=>inside(previous[id]))&&depth(previous[ready.receiver])>=850&&depth(previous[ready.marker])>=850&&radarDistance(previous[ready.receiver],previous[ready.marker])<=43;const extra=[],waypoints={};for(let k=0;k<900&&!isReady();k++){const wanted=Object.fromEntries(ids.map(id=>[id,{...previous[id]}]));// When defenders crowd the line, continue the run instead of waiting at the same spot.
 // Give a trapped runner room to go around a team-mate along the touchline.
 if(k>=96&&ready.runners&&ready.kind!=='cross'){
  for(const runner of ready.runners){
   const v=previous[runner]
   if(v.y>=65&&v.y<=485)continue
   const sign=v.y<65?1:-1
   for(const id of ids){
    if(id===stationary||id===runner||ready.targets[id]||seg.sides[id]!==ready.side)continue
    const other=previous[id]
    if(radarDistance(v,other)<95)wanted[id]={x:other.x,y:other.y+sign*55}
   }
   waypoints[runner]={x:v.x+(ready.side?-16:16),y:v.y+sign*72}
  }
 }
 // If a scripted route is sealed, move the duel to a free neighbouring lane.
 if(ready.marker&&ready.runners&&[60,120,210].includes(k)){
  const a=ready.receiver,b=ready.marker,options=[];
  for(const x of [865,885,904])for(let y=155;y<=395;y+=20){
   const u={x:ready.side?1000-x:x,y},v={x:u.x+(ready.side?-26:26),y:y+8};
   const free=(p,id)=>ids.every(j=>j===id||seg.sides[j]!==seg.sides[id]||
    (radarDistance(p,previous[j])>41&&(!ready.targets[j]||radarDistance(p,ready.targets[j])>41)));
   if(free(u,a)&&free(v,b))options.push({u,v,cost:radarDistance(previous[a],u)+radarDistance(previous[b],v)});
  }
  const best=options.sort((a,b)=>a.cost-b.cost)[0];
  if(best){ready.targets[a]=best.u;ready.targets[b]=best.v;delete waypoints[a];delete waypoints[b]}
 }
 // Re-route the pair towards the stranded marker if the box is packed.
 // Place targets, never bodies. All travel still goes through reserveRadarSpace.
 if(ready.marker&&ready.runners&&k>=270&&k%60===30){
  const a=ready.receiver,b=ready.marker,dir=ready.side?-1:1
  const options=[]
  for(const lead of [b,a]){
   const pos=previous[lead]
   for(const dy of [0,38,-38,76,-76]){
    const x=clamp(depth(pos)-(lead===b?23:0),853,935)
    const u={x:ready.side?1000-x:x,y:clamp(pos.y+dy,139,410)}
    const v={x:u.x+dir*23,y:u.y+5}
    const cost=[a,b].reduce((n,id)=>{
     const goal=id===a?u:v
     return n+radarDistance(previous[id],goal)+ids.filter(q=>q!==id&&seg.sides[q]===seg.sides[id]&&radarDistance(previous[q],goal)<38).length*200
    },0)
    options.push({u,v,cost})
   }
  }
  const best=options.sort((u,v)=>u.cost-v.cost)[0]
  ready.targets[a]=best.u;ready.targets[b]=best.v
  delete waypoints[a];delete waypoints[b]
 }
 // A blocked receiver can offer a passing lane a few metres to either side.
 if((k===16||k===40||k===72)&&ready.kind==='support'){
  const id=ready.receiver,p=previous[id],t=ready.targets[id];
  const options=(k===16?[-60,-40,-20,0,20,40,60]:[-95,-65,65,95]).map(d=>({x:t.x,y:clamp(t.y+d,35,515)}));
  const open=options.filter(v=>ids.every(j=>j===id||seg.sides[j]!==ready.side||radarDistance(v,previous[j])>39));
  if(open.length)ready.targets[id]=open.sort((a,b)=>radarDistance(a,p)-radarDistance(b,p))[0];
  delete waypoints[id];
 }
 if(k===32&&ready.kind==='offside'){
  const r=ready.receiver,p=previous[r],line=ids.filter(id=>seg.sides[id]!==ready.side).map(id=>depth(previous[id])).sort((a,b)=>b-a)[1];
  const ahead=clamp(Math.max(depth(p),depth(prevBall||seg.start.ball),line)+12,512,968);
  ready.targets[r]={x:ready.side===0?ahead:1000-ahead,y:p.y};delete waypoints[r];
 }
 for(const [id,target] of Object.entries(ready.targets)){const from=previous[id],waiting=ready.kind==='shootout'&&ready.waiting.includes(id);if(waiting&&radarDistance(from,target)<=8){wanted[id]={...from};continue;}if(!waiting&&radarDistance(from,target)<4){wanted[id]={...target};continue;}if(k%12===0||!waypoints[id]||radarDistance(from,waypoints[id])<6){const obstacles=ids.filter(j=>j!==id&&seg.sides[j]===seg.sides[id]).map(j=>previous[j]);let dest=target;if(waiting){const options=[];for(let dx=-60;dx<=60;dx+=6)for(let dy=-60;dy<=60;dy+=6){const p={x:500+dx,y:275+dy};if(Math.hypot(dx,dy)<=61&&obstacles.every(o=>radarDistance(p,o)>=22))options.push(p);}options.sort((a,b)=>radarDistance(from,a)-radarDistance(from,b));dest=options[0]||target;}waypoints[id]=radarRoute(from,dest,obstacles,ready.kind==='shootout'?20.05:ready.kind==='wall'?29:35.2);}wanted[id]=waypoints[id];}const fixed=Object.keys(ready.targets);for(const id of ids){if(fixed.includes(id)||id===stationary)continue;for(const tid of fixed){if(seg.sides[id]!==seg.sides[tid])continue;const p=previous[id],t=ready.targets[tid],dx=p.x-t.x,dy=p.y-t.y,d=Math.hypot(dx,dy);if(d<45){const angle=d>.01?Math.atan2(dy,dx):ids.indexOf(id)*2.4;wanted[id]={x:clamp(t.x+Math.cos(angle)*51,32,968),y:clamp(t.y+Math.sin(angle)*51,25,525)};continue;}const from=previous[tid],vx=t.x-from.x,vy=t.y-from.y,len=Math.hypot(vx,vy);if(len<45)continue;const ux=vx/len,uy=vy/len,along=(p.x-from.x)*ux+(p.y-from.y)*uy,lateral=-(p.x-from.x)*uy+(p.y-from.y)*ux;if(along>0&&along<Math.min(len,105)&&Math.abs(lateral)<42){const sign=lateral<0?-1:1,offset=52-Math.abs(lateral);wanted[id]={x:clamp(p.x-uy*sign*offset,32,968),y:clamp(p.y+ux*sign*offset,25,525)};}}}
 // A free-kick runner at minimum separation can be pinned by a teammate
 // already in position. Slide around that obstacle, keeping the original target.
 if(ready.kind==='freeKick'&&k>=96){
  for(const id of ready.runners){
   const p=previous[id],goal=ready.targets[id]
   if(inside(p)||id===stationary)continue
   const blocker=ids.find(j=>{
    if(j===id||seg.sides[j]!==ready.side)return false
    const q=previous[j],d=radarDistance(p,q)
    return d>0&&d<38&&(goal.x-p.x)*(q.x-p.x)+(goal.y-p.y)*(q.y-p.y)>0
   })
   if(!blocker)continue
   const q=previous[blocker],d=radarDistance(p,q),nx=(p.x-q.x)/d,ny=(p.y-q.y)/d
   const turn=(goal.y-p.y)*nx-(goal.x-p.x)*ny>=0?1:-1
   wanted[id]={x:p.x-ny*turn*32,y:p.y+nx*turn*32}
   delete waypoints[id]
  }
 }
 // A marker can be wedged between an assigned defender and a spare teammate
 // just behind the route. Let the spare step out before recomputing the path.
 if(k>=96&&ready.marker&&ready.kind!=='cross'){
  const marker=previous[ready.marker],target=ready.targets[ready.marker]
  if(radarDistance(marker,target)>35)for(const id of ids){
   if(id===stationary||ready.targets[id]||seg.sides[id]!==seg.sides[ready.marker])continue
   const p=previous[id],d=radarDistance(p,marker)
   if(d>0&&d<46){
    wanted[id]={x:p.x+(p.x-marker.x)*22/d,y:p.y+(p.y-marker.y)*22/d}
    delete waypoints[ready.marker]
   }
  }
 }
 previous=reserveRadarSpace(previous,wanted,ids,seg.sides,dt,[stationary,ready.receiver,ready.marker,...fixed],seg.kind==='carry'&&!seg.allowRetreat?carrier:null,null,ready.kind==='shootout'?20:ready.kind==='wall'?28:34);for(const id of ids)extra.push(previous[id].x,previous[id].y);if(k%8===0)yield -1;}if(extra.length){const n=extra.length/(ids.length*2),buf=new Float32Array(seg.samples.length+extra.length);buf.set(seg.samples);buf.set(extra,seg.samples.length);seg.samples=buf;seg.samplesCount+=n;seg.duration+=n*dt;frame.duration+=n*dt;}seg.positionConfirmed=isReady();}
  // When a receiver is blocked, extend only this phase until a real contact is possible.
  const arrivalId=duel?.opponent||contactId||(seg.kind==='reset'?seg.end.owner:null),arrivalBall=duelCenter||contactBall||(seg.kind==='reset'?seg.end.ball:null),arrivalRadius=duel?27:21,nearRadius=duel?24:18,needsArrival=()=>arrivalId&&previous[arrivalId]&&(radarDistance(previous[arrivalId],arrivalBall)>arrivalRadius||!!duel&&radarDistance(previous[arrivalId],arrivalBall)<20);if(needsArrival()){const extra=[],maxExtra=600,approachStart=previous;
 // Falta e reposição também tentam de novo, com os companheiros podendo ficar mais juntos.
 // Keep every successful original trajectory intact. If all 600 attempts
 // fail, discard only this unpublished extension and replan from its start.
 for(let attempt=0;attempt<(contactId?2:3)&&needsArrival();attempt++){
  previous=approachStart
  extra.length=0
  for(let k=0;k<maxExtra&&needsArrival();k++){
 const wanted=Object.fromEntries(ids.map(id=>[id,{...previous[id]}]));const a=previous[arrivalId],dir=seg.sides[arrivalId]===0?1:-1;const candidates=Array.from({length:16},(_,j)=>{const ang=j*Math.PI/8;return {x:clamp(arrivalBall.x+Math.cos(ang)*nearRadius,32,968),y:clamp(arrivalBall.y+Math.sin(ang)*nearRadius,25,525)};}).filter(p=>radarDistance(p,arrivalBall)<=arrivalRadius+.01&&(!duel||radarDistance(p,arrivalBall)>=21));candidates.sort((p,q)=>{const cost=t=>radarDistance(a,t)+ids.filter(id=>id!==arrivalId&&seg.sides[id]===seg.sides[arrivalId]).reduce((n,id)=>n+Math.max(0,39-radarDistance(t,previous[id]))*7,0);return cost(p)-cost(q);});const target=candidates[0]||{x:clamp(arrivalBall.x-dir*16,32,968),y:clamp(arrivalBall.y-4,25,525)};wanted[arrivalId]=target;const routeX=target.x-a.x,routeY=target.y-a.y,routeLength=Math.max(1,Math.hypot(routeX,routeY)),ux=routeX/routeLength,uy=routeY/routeLength,nx=-uy,ny=ux;for(const id of ids){if(id===arrivalId||id===stationary||seg.sides[id]!==seg.sides[arrivalId])continue;const p=previous[id],dx=p.x-target.x,dy=p.y-target.y,d=Math.hypot(dx,dy),rx=p.x-a.x,ry=p.y-a.y,along=rx*ux+ry*uy,lateral=rx*nx+ry*ny;if(along>-12&&along<Math.min(routeLength+18,110)&&Math.abs(lateral)<50){const side=lateral>=0?1:-1;const choices=[side,-side].map(sign=>({x:clamp(p.x+nx*sign*(62-Math.abs(lateral)),32,968),y:clamp(p.y+ny*sign*(62-Math.abs(lateral)),25,525)}));choices.sort((p,q)=>Math.abs((q.x-a.x)*nx+(q.y-a.y)*ny)-Math.abs((p.x-a.x)*nx+(p.y-a.y)*ny));wanted[id]=choices[0];}else if(d<43){const ang=d>.01?Math.atan2(dy,dx):ids.indexOf(id)*2.4;wanted[id]={x:clamp(target.x+Math.cos(ang)*47,32,968),y:clamp(target.y+Math.sin(ang)*47,25,525)};}}
 // When the challenger starts too close, a lateral target can be
 // unreachable without crossing the victim. Back off along the normal,
 // routing obstructing teammates out of the arc first.
 if(duel&&k>=8&&radarDistance(a,arrivalBall)<20){
  const theta=Math.atan2(a.y-arrivalBall.y,a.x-arrivalBall.x)
  const mates=ids.filter(id=>id!==arrivalId&&seg.sides[id]===seg.sides[arrivalId])
  const options=[0,.35,-.35,.72,-.72,1.25,-1.25,1.57,-1.57].map(turn=>{
   const p={x:clamp(arrivalBall.x+Math.cos(theta+turn)*23,32,968),y:clamp(arrivalBall.y+Math.sin(theta+turn)*23,25,525)}
   const room=Math.min(...mates.map(id=>radarDistance(previous[id],p)))
   return {p,score:Math.min(36,room)-Math.abs(turn)*4}
  }).filter(o=>radarDistance(o.p,arrivalBall)>=21)
  const dest=options.sort((u,v)=>v.score-u.score)[0]?.p||target
  wanted[arrivalId]=dest
  for(const id of mates){
   const p=previous[id],dist=radarDistance(p,dest)
   if(dist<42&&id!==stationary)wanted[id]={x:p.x+(p.x-dest.x)*.75,y:p.y+(p.y-dest.y)*.75}
  }
 }
 // Near the touchline two teammates can block each other's lateral escape.
 // Open the entire lane toward midfield, preserving speed and collision limits.
 if((contactId||seg.kind==='reset')&&k>=12){
  const xEdge=Math.min(target.x,1000-target.x),yEdge=Math.min(target.y,550-target.y);
  if(Math.min(xEdge,yEdge)<75){
   const axis=xEdge<yEdge?'x':'y',mid=axis==='x'?500:275;
   for(const id of ids){
    if(id===arrivalId||id===stationary||seg.sides[id]!==seg.sides[arrivalId])continue;
    const p=previous[id];
    if(radarDistance(p,target)<120)wanted[id]={...p,[axis]:p[axis]+Math.sign(mid-target[axis])*36};
   }
  }
 }
 // A thrower can be wedged *at the origin* between the boundary
 // and a pair of teammates. Open a corridor from the outside in.
 // Use the last 12 actual positions, not the nominal segment velocity.
 if(seg.kind==='reset'&&k>=96){
  const j=extra.length-24*ids.length+2*ids.indexOf(arrivalId)
  const stuck=Math.hypot(a.x-extra[j],a.y-extra[j+1])<6
  const edge=Math.min(a.x-32,968-a.x,a.y-25,525-a.y)
  if(stuck&&edge<24&&radarDistance(a,target)>50){
   const axis=Math.min(a.x-32,968-a.x)===edge?'x':'y'
   const sign=Math.sign((axis==='x'?500:275)-a[axis])
   for(const id of ids){
    if(id===arrivalId||id===stationary||seg.sides[id]!==seg.sides[arrivalId])continue
    const p=previous[id]
    if(radarDistance(p,a)<108&&(p[axis]-a[axis])*sign<84)
     wanted[id]={...p,[axis]:p[axis]+sign*38}
   }
  }
 }
 // In a crowded midfield, two teammates can repeatedly pick opposite
 // sides of a moving approach lane. Clear space around the stationary
 // ball instead. reserveRadarSpace still enforces speed and separation.
 if(attempt===1&&k>=120&&radarDistance(a,arrivalBall)<65){
  for(const id of ids){
   if(id===arrivalId||id===stationary||seg.sides[id]!==seg.sides[arrivalId])continue
   const p=previous[id],d=radarDistance(p,arrivalBall)
   if(d>=72)continue
   const angle=d>.01?Math.atan2(p.y-arrivalBall.y,p.x-arrivalBall.x):ids.indexOf(id)*2.4
   wanted[id]={x:clamp(arrivalBall.x+72*Math.cos(angle),32,968),y:clamp(arrivalBall.y+72*Math.sin(angle),25,525)}
  }
 }
 if(k>=96&&(contactId||seg.kind==='reset')){
  // A teammate pinned against the touchline cannot always yield. Walk around
  // that player, recomputing the path as the lane opens.
  const walls=ids.filter(id=>id!==arrivalId&&seg.sides[id]===seg.sides[arrivalId]).map(id=>previous[id])
  wanted[arrivalId]=radarRoute(a,target,walls,34.2)
 }
 previous=reserveRadarSpace(previous,wanted,ids,seg.sides,dt,[stationary,arrivalId,seg.start.owner],null,duel,ready?.kind==='shootout'?20:!contactId&&attempt?attempt>1?24:30:34);for(const id of ids)extra.push(previous[id].x,previous[id].y);if(k%8===0)yield -1;}
 }
 if(extra.length){const n=extra.length/(ids.length*2),old=seg.samples,buf=new Float32Array(old.length+extra.length);buf.set(old);buf.set(extra,old.length);seg.samples=buf;seg.samplesCount+=n;seg.duration+=n*dt;frame.duration+=n*dt;}}
  if(duel){const d=radarDistance(previous[duel.victim],previous[duel.opponent]);seg.challengeDistance=d;seg.challengeConfirmed=d>=19.9&&d<=27.01;const before=seg.duration,holdSteps=Math.max(4,Math.ceil(300/dt)),extra=new Float32Array(holdSteps*ids.length*2),last=seg.samples.slice(-ids.length*2);for(let k=0;k<holdSteps;k++){
   extra.set(last,k*last.length);
   // Cushion the tackle along the contact normal without changing the final pose.
   const j=ids.indexOf(duel.opponent)*2,v=ids.indexOf(duel.victim)*2;
   const recoil=Math.min(2,Math.max(0,27-d))*Math.sin(Math.PI*(k+1)/holdSteps);
   const x=last[j]+(last[j]-last[v])*recoil/(d||1),y=last[j+1]+(last[j+1]-last[v+1])*recoil/(d||1);
   if(ids.every((id,i)=>id===duel.opponent||seg.sides[id]!==seg.sides[duel.opponent]||Math.hypot(last[2*i]-x,last[2*i+1]-y)>=34)){
    extra[k*last.length+j]=clamp(x,32,968);extra[k*last.length+j+1]=clamp(y,25,525);
   }
  }const buf=new Float32Array(seg.samples.length+extra.length);buf.set(seg.samples);buf.set(extra,seg.samples.length);seg.samples=buf;seg.samplesCount+=holdSteps;seg.duration+=holdSteps*dt;frame.duration+=holdSteps*dt;seg.challengeAt=before/seg.duration;}
  if(seg.offside){const q=seg.offside,depth=p=>q.side===0?p.x:1000-p.x,ball=prevBall||seg.start.ball,line=ids.filter(id=>seg.sides[id]!==q.side).map(id=>depth(origin[id])).sort((a,b)=>b-a)[1];seg.offsideLine=line;seg.offsideConfirmed=depth(origin[q.receiver])>Math.max(500,depth(ball),line)+.01;seg.offsideLabel=seg.label.replace('Passe em profundidade de ','');}
  const endpoint=(id,k)=>{const j=seg.ids.indexOf(id);if(j<0)return null;const index=((k?seg.samplesCount:0)*seg.ids.length+j)*2;return radarFoot({x:seg.samples[index],y:seg.samples[index+1]},seg.sides[id]);};seg.ballStart=prevBall||{...seg.start.ball};const receive=endpoint(seg.end.owner,1);seg.ballEnd=seg.kind==='challenge'||seg.kind==='contact'&&seg.start.owner!==seg.end.owner||seg.kind==='hold'&&!seg.end.owner?{...seg.ballStart}:seg.kind==='reset'?{...seg.end.ball}:receive||{...seg.end.ball};if(seg.kind==='hold'&&seg.end.owner&&origin[seg.end.owner]&&previous[seg.end.owner]){const a=origin[seg.end.owner],b=previous[seg.end.owner];seg.ballEnd={x:seg.ballStart.x+b.x-a.x,y:seg.ballStart.y+b.y-a.y};}if(seg.diver&&seg.kind==='shot')seg.recoveringMs=recovery[seg.diver]?.ms||0
  if(seg.recoveringMs)seg.fallSide=recovery[seg.diver]?.side
  if(['cross','shot','pass','miss','clear'].includes(seg.kind))ballPath(seg)
  if(seg.reach)intercept(seg,endpoint)
  if(seg.lineStop&&!seg.cut){
   const {k,x,y,height}=seg.lineStop
   seg.lineStop.surfaceContact=true
   seg.keeperAction=seg.lineStop
   const remain=seg.samplesCount*2-k
   const incoming=seg.lineStop.impactSpeed
   const drift=seg.openFlight?0:Math.sign(y-275||1)*Math.min(48,remain*seg.duration/(2*seg.samplesCount)*incoming*.56)
   // A shootout catch moves with the diving keeper after first contact.
   // Gradually draw the ball to the chest, without changing the incoming flight.
   const keeper=seg.shootout&&seg.openFlight?seg.ids.indexOf(seg.diver):-1
   const pose=seg.lineStop.pose
   let endX=x,endY=y
   for(let j=1;j<=remain;j++){
    const t=j/remain
    if(keeper>=0){
     const step=(k+j)/2,index=(Math.floor(step)*seg.ids.length+keeper)*2
     const at=i=>step%1?(seg.samples[i]+seg.samples[i+seg.ids.length*2])/2:seg.samples[i]
     const tuck=t*t*(3-2*t)
     endX=at(index)+(x-pose.x)*(1-tuck)-8*tuck
     endY=at(index+1)+(y-pose.y)*(1-tuck)
    }else endY=y+drift*t
    seg.xyz.set([endX,endY,height*(1-t*t)],(k+j)*3)
   }
   seg.ballEnd={x:endX,y:endY}
  }
  const save=seg.kind==='shot'&&!seg.cut&&!seg.shootout&&seg.keeperAction?.contact!=null
  const tail=save?seg.duration*(1-seg.keeperAction.contact):0
  const residual=Math.max(0,(recovery[seg.diver]?.ms||0)-seg.duration+tail)
  const previousEffort=residual>0?recovery[seg.diver].chain:0
  for(const id in recovery)if((recovery[id].ms-=seg.duration)<=0)delete recovery[id]
  if(seg.diver&&!seg.cut&&!seg.shootout){
   const total=(seg.keeperAction?.reversal?125:0)+180*(seg.bodies?.[seg.diver]?.fatigue||0)+(seg.aerial?.missed?2150:seg.claim?1250:seg.keeperAction?.part==='pés'?970:seg.keeperAction?.part==='corpo'?1150:seg.keeperAction?.style==='ponta dos dedos'?2020:1740)-(seg.bodies?.[seg.diver]?.react||60)*5
   const chain=Math.min(3,previousEffort+1)
   const stretch=seg.keeperAction?.reach
   const effort=stretch?clamp((Math.min(...stretch)-13)/10,0,1):0
   const balance=clamp((seg.bodies?.[seg.diver]?.balance??65)-65,-30,30)
   const lateral=seg.keeperAction?.pose?.vy||0
   const landing=clamp(Math.abs(lateral)*1.75,0,220)
   const pushOff=seg.keeperAction?.part==='pés'&&effort<.5?120:0
   const support=clamp((seg.bodies?.[seg.diver]?.react??60)+balance,25,95)
   const rise=clamp(1-(effort*.45+landing/620),.18,1)*support*(seg.keeperAction?.reversal?.65:2.1)
   const brace=save&&effort<.72?clamp((support-30)*3.2,0,190)*(1-effort):0
   const time=Math.max(320,total+landing-pushOff-rise-brace-balance*2)+Math.min(residual,980)*(seg.keeperAction?.reversal?.8:.57)+(chain-1)*(140-(seg.bodies?.[seg.diver]?.react||60)*.8)+effort*145
   const side=Math.sign(lateral||seg.wristPlan?.shift||0)
   if(time>tail)recovery[seg.diver]={total:time,ms:time-tail,chain,side}
   else delete recovery[seg.diver]
   if(save)Object.assign(seg.keeperAction,{chain,residual,recoveryMs:time})
  }
  seg.remaining=Object.fromEntries(Object.entries(recovery).map(([id,r])=>[id,r.ms]))
  seg.angles={}
  for(const id of ids){
   const p=previous[id],v=momentum[id],ahead=seg.sides[id]?Math.PI:0
   const run=v&&Math.hypot(v.x,v.y)>.004?Math.atan2(v.y,v.x):angles[id]?.run??ahead
   const look=seg.end.owner===id&&seg.kind==='pass'?rotate(ahead,Math.atan2(seg.ballStart.y-p.y,seg.ballStart.x-p.x),.96):seg.end.owner===id?ahead:Math.atan2(seg.ballEnd.y-p.y,seg.ballEnd.x-p.x)
   const torso=rotate(angles[id]?.torso??run,rotate(run,look,.86),seg.duration*.003)
   const scan=seg.kind==='pass'&&seg.end.owner===id&&seg.duration>=380
   if(scan){
    const threat=ids.filter(q=>seg.sides[q]!==seg.sides[id]).sort((a,b)=>radarDistance(previous[a],p)-radarDistance(previous[b],p))[0]
    if(threat){const q=previous[threat];seg.scan={id,angle:Math.atan2(q.y-p.y,q.x-p.x)}}
   }
   angles[id]=seg.angles[id]={run,torso,head:rotate(torso,look,1.22)}
  }
  delete seg.bodies
  if(seg.cut&&seg.intermediate){
   const rest=frame.segments.splice(frame.segments.indexOf(seg)+1)
   for(const item of rest)frame.duration-=item.duration
  }
  seg.looseContact=false;prevBall=seg.ballEnd;}
  yield frameIndex;
 }
 return frames;
}

export async function bakeCooperatively(frames,isCancelled=()=>false){const job=bakeRadarPaths(frames);let last=performance.now();for(;;){if(isCancelled())throw new Error('Preparação cancelada');const r=job.next();if(r.done)return r.value;if(performance.now()-last>=8){await new Promise(resolve=>setTimeout(resolve,0));last=performance.now();}}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=e=>{try{const frames=e.data.frames||e.data,job=bakeRadarPaths(frames);let r;do{r=job.next();if(!r.done&&r.value>=0){const index=r.value,frame=frames[index];if(index>=(e.data.from??0))self.postMessage({index,frame},frame.segments.map(s=>s.samples.buffer));}}while(!r.done);self.postMessage({done:true});}catch(err){self.postMessage({error:String(err?.message||err)});}};
}

export function createRadarStream(frames){const job=bakeRadarPaths(frames);let ready=-1,done=false;const advance=()=>{const n=job.next();if(n.done){done=true;ready=frames.length-1;}else if(n.value>=0)ready=n.value;};return {get ready(){return ready;},ensure(index){while(!done&&ready<index)advance();},pump(index,budget=5){const until=performance.now()+budget;while(!done&&ready<index&&performance.now()<until)advance();return ready>=index;}};}

// Render the first phase immediately; use a dedicated thread for later phases.
export function createRadarPlayback(frames,createWorker){const plan=frames.map(f=>({...f,segments:f.segments.map(s=>({...s}))})),localFrames=plan.map(f=>({...f,segments:f.segments.map(s=>({...s}))}));const local=createRadarStream(localFrames);local.ensure(0);frames[0]=localFrames[0];let ready=0,w=null,disposed=false;const fallback=()=>{w?.terminate();w=null;};try{w=createWorker();w.onmessage=e=>{if(disposed)return;if(e.data.error){fallback();return;}if(e.data.done){w?.terminate();w=null;return;}if(e.data.index===ready+1){frames[e.data.index]=e.data.frame;ready=e.data.index;}else fallback();};w.onerror=fallback;w.onmessageerror=fallback;w.postMessage({frames:plan,from:1});}catch{fallback();}return {get ready(){return ready;},pump(index,budget=5){if(disposed)return true;if(ready>=index)return true;if(w)return false;const done=local.pump(index,budget);for(let i=ready+1;i<=local.ready;i++)frames[i]=localFrames[i];ready=Math.max(ready,local.ready);return done;},dispose(){disposed=true;w?.terminate();w=null;}};}

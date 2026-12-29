// Reproducible regression suite for the actual simulation and Canvas trajectory code.
import * as rules from '../src/match-rules.js';
import * as extraTime from '../src/extra-time.js';
export function runRadarRegression(appSource,workerSource,{start=0,end=32,seed=72291,renderSpeeds=[1],stress=false,progressive=false,auditOnly=false,pairs=false}={}){
 // Capture the intended partner in the in-memory engine only. The paired
 // fixture already injects this field. Never infer it from the eventual pass.
 if(auditOnly&&!appSource.includes('peer:pair[1]?.id')){
  const marker='guard,runner:runner.id,sameGuard:'
  if(appSource.split(marker).length!==2)throw Error('Missing or ambiguous decoy marker')
  appSource=appSource.replace(marker,'peer:pair[1]?.id,'+marker)
 }
 const s=appSource,cut=(a,b)=>{const x=s.indexOf(a),y=s.indexOf(b,x+1);if(x<0||y<0)throw Error(a);return s.slice(x,y);},line=p=>s.split("\n").find(l=>l.startsWith(p));
 const source=cut("const GROUNDS=","const Stadium=")+["const SECTOR=","const AURAS=","const clamp=","const uid=","const pick=","const shuffle=","const weighted="].map(line).join("\n")+"\n"+cut("const DETAIL_GROUPS=","function athlete(")+line("function athlete(")+"\n"+cut("const TACTICS=","const classic=")+line("function fieldPositions(")+"\n"+cut("function shootout(","function simulate(")+cut("function simulate(","\nfunction ")+"\n"+["const screenPos=","const LIVE_PHASE_MS=","const radarDistance=","const radarFoot=","const attackDepth="].map(line).join("\n")+"\n"+cut("const lerpRadar=","function LivePitch(")+"\n"+cut("function liveWindow(","export function planLiveMatch")+"\n"+cut("function studioFrame(","// The blurred sticky");
 const stream=Function("const performance={now:()=>Date.now()};\n"+workerSource.replaceAll("export ","")+"\nreturn createRadarStream;")();
 const original=Math.random;
 try{return Function("defensiveScale","inPenaltyArea",...Object.keys(rules),...Object.keys(extraTime),"createRadarStream","START","END","SEED","SPEEDS","STRESS","PROGRESSIVE","AUDIT","PAIRS",source+`
 let seed=SEED;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fs=Object.keys(TACTICS),mk=(i,f,o,n)=>({id:'t'+i,name:'Clube '+i,formation:f,players:TACTICS[f].map(([pos],j)=>{const p=athlete(i+'-'+j,'P'+i+'-'+j,pos,clamp(o+(j%5)-2,25,99));if(STRESS){p.fitness=35+(n*23+j*17)%66;p.morale=20+(n*11+j*13)%81;}return p;})});
 const types=['foul','yellow','red','injury'];const q={formations:{},intents:{},games:0,minutes:0,phases:0,segments:0,samples:0,renderSamples:0,possessedSamples:0,passes:0,misses:0,goals:0,penalties:0,reds:0,physical:0,penaltyFouls:0,confirmed:0,types:{},failures:{},examples:[],maxContactGap:0,minContactGap:Infinity,minContactMs:Infinity,maxPossessionGap:0,maxBoundary:0,maxPlayerStep1x:0,maxBallStep1x:0,regulationMin:Infinity,regulationMax:0,addedMin:Infinity,addedMax:0};
 const error=(kind,n,i,detail)=>{q.failures[kind]=(q.failures[kind]||0)+1;if(q.examples.length<25)q.examples.push({kind,n,i,detail});};
 const close=(a,b)=>radarDistance(a,b)<.001;
 for(let n=START;n<END;n++){const index=n%64,fa=fs[n%fs.length],fb=fs[(Math.floor(n/fs.length)+5*(n%fs.length))%fs.length],h=mk(0,fa,[55,55,90,35,99,70,50,80][index%8],n),v=mk(1,fb,[55,90,55,95,25,70,65,80][index%8],n);const options={id:'test'+n,draw:n%3===0,final:n%2===0,drama:n%2===1}
 if(PAIRS){
  const initial=seed
  const pair=[]
  for(const reverse of [false,true]){
   seed=initial
   const [a,b]=structuredClone(reverse?[v,h]:[h,v])
   const radar=radarPlanner(a,b,true,createRadarStream)
   const result=simulate(a,b,{...options,draw:true,radar})
   const mids=result.stats.filter(p=>SECTOR(p.pos)==='MEI'&&p.team===h.id)
   const isMid=id=>mids.some(p=>p.id===id)
   const sum=k=>mids.reduce((s,p)=>s+p[k],0)
   pair.push([sum('minutes'),sum('g'),sum('a'),result.events.filter(e=>isMid(e.creator)).length,
    result.events.filter(e=>e.type==='passMiss'&&isMid(e.passer)||e.type==='tackle'&&isMid(e.player)).length])
  }
  ;(q.pairs??=[]).push(pair)
  continue
 }
 const startSeed=seed
 let r,frames=[],budgets=[]
 if(PROGRESSIVE){
  const next=liveWindow(h,v,options)
  for(let turn=0;turn<120;turn++){
   const chunk=next(false)
   q.windows=(q.windows||0)+1
   r=chunk.result
   frames.push(...chunk.timeline)
   budgets.push(...chunk.playbackBudget)
   if(chunk.complete)break
   if(r.events.length!==(turn+1)||frames.length!==r.events.length*4)error('windowSize',n,turn,{})
  }
  if(r.events.length!==r.end||frames.length!==r.end*4+3*r.penalties.length)error('truncated',n,0,{})
 }else{
  const radar=radarPlanner(h,v,true,createRadarStream)
  r=simulate(h,v,{radar,...options})
  frames=radar.finish(r.penalties)
  budgets=makePlaybackBudget(frames,r.events)
 }
 for(const match of [r]){
  const first=45+stoppage(match.events.slice(0,45))
  const second=match.firstEnd+45+stoppage(match.events.slice(match.firstEnd,match.firstEnd+45))
  if(match.firstEnd!==first+Number(!!match.events[first-1].penaltyAwarded)||match.end!==second+Number(!!match.events[second-1].penaltyAwarded))error('halfTime',n,0,{first,second})
 }
 const addedCounts=q.addedCounts??={}
 const checks=q.scenarios??={}
 for(const times of [[.21,.23,.26],[.25,.22,.23],[.22,.23,.21]]){
  const players=times.map((time,i)=>({time,id:i,str:[40,60,95][i]}))
  const chosen=recoveryWinner(players,p=>p.str*.0014)
  ;(checks.three??=[]).push(chosen.id)
  if(chosen.id!==2)error('race',n,0,{})
 }
 checks.reach=[aerialReach(165,70,1),aerialReach(195,70,1),aerialReach(165,99,1),aerialReach(195,70,0)]
 if(checks.reach[0]>=checks.reach[1]||checks.reach[0]>=checks.reach[2]||checks.reach[3]>=checks.reach[1])error('header',n,0,{})
 checks.press=[[9,11],[9,10],[10,9]].map(([a,b])=>[.55,.73,.88].map(t=>pressingCount(a,b,t,true,1)))
 if(checks.press[0].join()!=='1,1,2')error('redPress',n,0,{})
 const audit=q.audit??=[]
 const saves=[[],[]],shots=[],rebounds=[],contests=[]
 const clock=[0]
 for(const f of frames)clock.push(clock.at(-1)+f.duration)
 const ownerAt=ms=>{
  const j=clock.findIndex(t=>t>ms)-1
  return j<0?'end':sampleRadar(frames[j],ms-clock[j]).owner??null
 }
 // Ownership can change during an interception, long before the end of a segment.
 const changes=[],touches=[]
 for(const [j,f] of frames.entries()){
  let t=clock[j]
  for(const seg of f.segments){
   const one={duration:seg.duration,segments:[seg]}
   const sample=k=>{
    const at=seg.duration*k/seg.samplesCount,id=sampleRadar(one,at).owner??null
    if(!changes.length||changes.at(-1).id!==id)changes.push({at:t+at,id})
   }
   sample(0)
   if(seg.cut)touches.push({at:t+seg.cut.u*seg.duration,id:seg.cut.id,deflected:!!seg.cut.deflected})
   if(seg.keeperAction?.contact!=null&&!seg.cut)touches.push({at:t+seg.keeperAction.contact*seg.duration,id:seg.diver,save:true})
   if(seg.start.owner||seg.end.owner||seg.cut)for(let k=1;k<seg.samplesCount;k++)sample(k)
   sample(seg.samplesCount)
   t+=seg.duration
  }
 }
 const path=(ms,until=ms+3000)=>{
  const trace=[],initial=changes.findLast(v=>v.at<=ms)
  if(initial)trace.push({dt:0,id:initial.id})
  for(const v of changes)if(v.at>ms&&v.at<=until)trace.push({dt:Math.round(v.at-ms),id:v.id})
  return trace
 }
 const possessionEnd=i=>clock[(i<r.firstEnd?r.firstEnd:r.end)*4]
 const dives=frames.flatMap(f=>f.segments).filter(s=>s.diver&&!s.cut&&!s.shootout)
 const midfield=r.stats.filter(p=>SECTOR(p.pos)==='MEI').reduce((a,p)=>[a[0]+p.minutes,a[1]+p.g,a[2]+p.a],[0,0,0])
 for(const [i,e] of r.events.entries()){
  if(e.xG){
   if(e.contactRead?.before==='goal'&&e.creationXG!=null)error('prematureGoal',n,i,{})
   const c=e.contactRead,dx=c?Math.max(1,e.side?c.x-25:975-c.x):null,dy=c?c.y-275:null
   const range=c?Math.round(Math.hypot(dx,dy)):null
   const flight=frames.slice(i*4,i*4+4).flatMap(f=>f.segments).findLast(s=>s.kind==='shot')
   shots.push({window:flight?.windowRead,wrist:flight?.wristRead,touch:e.delivery?.finishTouch,peaks:e.delivery?.jumpPeaks,gloves:flight?.gloves,matched:e.penaltyPlan?.matched,raw:e.rawXG,creation:e.creationXG,post:e.postShotXG,inFlight:e.blockedInFlight,duel:e.delivery?.duel?.margin,header:!!e.delivery,followUp:e.followUp,pos:r.stats.find(p=>p.id===e.player)?.pos,kind:e.penaltyKick?'pen':e.delivery?.control|| (e.directFreeKick?'free':e.finishStyle||'other'),range,arc:c?Math.round(Math.atan2(90*dx,dx*dx+dy*dy-2025)*180/Math.PI):null,gap:c?.gap,xg:e.xG,result:e.type,pre:c?.before})
   if(e.type==='save'){
    const seg=flight,a=seg?.keeperAction
    if(!seg||seg.cut||a?.contact==null){q.unconfirmed=(q.unconfirmed||0)+1;continue}
    const j=frames.findIndex(f=>f.segments.includes(seg)),f=frames[j]
    const ms=clock[j]+f.segments.slice(0,f.segments.indexOf(seg)).reduce((v,t)=>v+t.duration,0)+seg.duration*a.contact
    const list=saves[e.side],prior=list.at(-1)
    const same=prior&&prior.keeper===seg.diver&&prior.spill&&
     !r.events.slice(prior.index,i).some((v,k)=>v.side!==e.side||v.minute===r.firstEnd||v.loose&&v.loose.side!==e.side||k&&v.restartInfo)&&
     !path(prior.ms,ms).some(v=>v.id&&v.id!==seg.diver&&r.stats.find(p=>p.id===v.id)?.team!==r.teams[e.side])
    if(a.corner){
     const restart=r.events[i+1]?.restartInfo
     if(!Number.isFinite(a.crossY)||i+1!==r.firstEnd&&i+1<r.end&&
        (restart?.kind!=='corner'||restart.lastTouch!==seg.diver||(restart.exit.y<50)!==(a.crossY<275)))
      error('cornerExit',n,i,{cross:a.crossY,restart})
    }
    const chain=same?prior.chain+1:1
    if(chain>1)q.repeatDive=(q.repeatDive||0)+1
    list.push({...a,index:i,keeper:seg.diver,spill:!!e.loose,m:e.minute,range,ms,interval:same?ms-prior.ms:null,chain,trace:e.loose?path(ms,Math.min(ms+3000,possessionEnd(i))):undefined,touches:e.loose?touches.filter(v=>v.at>ms+.001&&v.at<=Math.min(ms+3000,possessionEnd(i))):undefined,control:e.loose?[500,1000,3000].map(dt=>ms+dt>=possessionEnd(i)?"end":ownerAt(ms+dt)):undefined})
   }
  }
  if(e.loose){
   const next=r.events[i+1]
   if(e.loose.contest?.length>=3){
    const end=possessionEnd(i),changes=path(clock[i*4+3],end)
    const stable=changes.find((v,j)=>v.id&&(changes[j+1]?.dt??end-clock[i*4+3])-v.dt>=200)
    contests.push({event:i,players:e.loose.contest,winner:e.loose.id,stable:stable?.id})
   }
   rebounds.push({choice:next?.reboundChoice,kind:e.type,m:e.minute,won:e.loose.id,attack:r.stats.find(p=>p.id===e.loose.id)?.team===r.teams[e.side],next:next?.side===e.side,shot:!!next?.xG&&next.side===e.side})
  }
 }
 audit.push({n,startSeed,openings:r.events.filter(e=>e.usedOpening).length,completedOpenings:r.events.filter(e=>e.usedOpening&&e.type==="pass").length,reviews:r.events.filter(e=>e.reviewedGoal).length,shootout:r.penalties.map(({matched,outcome})=>({matched,outcome})),dives:dives.length,claims:dives.filter(s=>s.claim).length,midfield,contests,drama:r.drama,extra:budgets.reduce((s,v,i)=>s+frames[i].displayMs-v,0),shots,saves,rebounds,decoys:r.events.flatMap((e,j)=>(e.lures||[]).map(l=>({...l,following:!!l.peer&&r.events.slice(j+1,j+3).some(next=>next.side===e.side&&next.type==='pass'&&next.player===l.peer),
  // A same-team pass after an intervening turnover is not a continuation.
  continuation:!!l.peer&&l.followed&&r.events.slice(j+1,j+3).some((next,i,seq)=>
   seq.slice(0,i+1).every(x=>x.side===e.side&&!x.restartInfo)&&next.type==='pass'&&next.player===l.peer)})))})
 if(Math.abs(q.audit.at(-1).extra)>.001)error('netClock',n,0,{})
 addedCounts[r.added]=(addedCounts[r.added]||0)+1
 if(budgets.length!==r.end*4||budgets.some(v=>!Number.isFinite(v)||v<=0))error('invalidBudget',n,0,{length:budgets.length})
 if(PROGRESSIVE&&r.added){
  // Rebuild from the very same trajectories, excluding penalties.
  const expected=makePlaybackBudget(frames.slice(360,r.end*4).map(f=>({...f})),r.events.slice(90))
  const mismatch=expected.findIndex((ms,j)=>ms!==budgets[360+j])
  if(mismatch>=0)error('splitStoppageTime',n,360+mismatch,{added:r.added})
 }
 if(AUDIT){q.games++;continue}
 const endSeed=seed
 seed=startSeed
 const fast=simulate(h,v,{...options,draw:true})
 seed=endSeed
 const sums=q.paired??={rapid:[0,0,0],radar:[0,0,0],goals:[0,0]}
 for(const [j,match] of [fast,r].entries()){
  const [a,b]=match.score
  sums[j?'radar':'rapid'][a>b?0:a===b?1:2]++
  sums.goals[j]+=a+b
 }
 const stream={ensure(i){if(!frames[i].segments.every(s=>s.samples))throw Error("Fase incompleta "+i)}};for(const f of [fa,fb])q.formations[f]=(q.formations[f]||0)+1;for(const ev of r.events){
  const counts=q.ai??={}
  if(ev.duelChoice==='recuo'){counts.recuos=(counts.recuos||0)+1;if(!['pass','passMiss'].includes(ev.type)||ev.xG||ev.assist||ev.player===ev.passer)error('recuo',n,ev.minute,{type:ev.type})}
  for(const k of ['bootHit','longTouch','lookAway','remembered','swap','improvises','progressive','pressUnit','rechecked','curved','cover','lineLeader','overload','trap','quickThrow','slowPlay','cornerHold','exitSteal','blindPass','scanned','keeperAction','changes']){
   if(k==='changes'?ev.changes?.length:ev[k])counts[k]=(counts[k]||0)+1
  }
  if(ev.keeperAction){const k=ev.keeperAction.part+' '+ev.keeperAction.style;counts[k]=(counts[k]||0)+1}
  if(['goal','shot','save','post','block','penaltyMiss'].includes(ev.type)){
   if(!(ev.xG>0&&ev.xG<1))error('invalidXG',n,ev.minute,{})
   counts.xG=(counts.xG||0)+ev.xG;counts.shots=(counts.shots||0)+1
  }
  if(ev.combo&&ev.type==='pass')q[ev.combo]=(q[ev.combo]||0)+1
  for(const [key,hit] of Object.entries({turnarounds:ev.loose?.favorite&&ev.loose.favorite!==ev.loose.id,poorTouches:ev.badTouch,readDribble:ev.reactions,returns:ev.keeperDelay>0,rematches:ev.familiarity>0}))if(hit)q[key]=(q[key]||0)+1
  for(const key of ['originalReceiver','missedTackle','drive','ricochets','wall'])if(ev[key])q[key]=(q[key]||0)+1
  if(ev.delivery?.flightReads)q.airSamples=(q.airSamples||0)+ev.delivery.flightReads
  if(ev.duelChoice)q['duel_'+ev.duelChoice]=(q['duel_'+ev.duelChoice]||0)+1
  for(const action of ev.responses||[]){
   q[action.mode]=(q[action.mode]||0)+1
   if(action.read)q.habitReads=(q.habitReads||0)+1
  }
  if(ev.delivery?.badTouch)q.aerialErrors=(q.aerialErrors||0)+1
  if(ev.skill)q[ev.skill]=(q[ev.skill]||0)+1
  if(ev.reading?.contain>.5)q.contain=(q.contain||0)+1
 }
 for(const ev of r.events)if(ev.cutRead){q.cutReads=(q.cutReads||0)+1;if(ev.cutRead.changed)q.changedCuts=(q.changedCuts||0)+1}
 for(const ev of r.events)if(ev.intent)q.intents[ev.intent]=(q.intents[ev.intent]||0)+1;q.games++;q.minutes+=r.events.length;q.phases+=frames.length;q.penalties+=r.penalties.length;const reg=budgets.slice(0,360).reduce((a,b)=>a+b,0),extra=budgets.slice(360).reduce((a,b)=>a+b,0);q.regulationMin=Math.min(q.regulationMin,reg);q.regulationMax=Math.max(q.regulationMax,reg);q.addedMin=Math.min(q.addedMin,extra);q.addedMax=Math.max(q.addedMax,extra);if(reg!==180000||extra!==Math.round(r.added*REAL_MINUTE_MS))error('clock',n,0,{reg,extra});let prior=null,score=[0,0],lastDisplay=null;
 for(let i=0;i<frames.length;i++){stream.ensure(i);if(i===r.firstEnd*4){
  const kickoff=sampleRadar(frames[i],0)
  if(!close(kickoff.ball,{x:500,y:275}))error('halfKickoff',n,i,kickoff.ball)
  prior=null;lastDisplay=null
 }
 const frame=frames[i],event=r.events[Math.floor(i/4)],isMain=i<r.events.length*4,budget=presentationMs(frame,budgets[i]??frame.duration),first=sampleRadarPlayback(frame,0,budget),last=sampleRadarPlayback(frame,budget,budget);if(!close(first.ball,sampleRadar(frame,0).ball)||!close(last.ball,sampleRadar(frame,frame.duration).ball))error('playbackEndpoint',n,i,{});if(lastDisplay&&!frame.sceneCut&&!close(lastDisplay.ball,first.ball))error('playbackBoundary',n,i,radarDistance(lastDisplay.ball,first.ball));lastDisplay=last;
 if(!isMain){
  const kick=r.penalties[Math.floor((i-4*r.events.length)/3)]
  const tv=studioFrame({home:h,away:v,result:r},i,{matchId:r.id,players:last.players,ball:last.ball,rotation:0,tv:{step:i,beat:0}})
  const roster=[...lineup(h),...lineup(v)]
  roster.forEach((p,j)=>{
   const visible=p.id===kick.player||p.pos==='GOL'
   if(visible!==(tv.xy[2*j]>=0))error('shootoutTV',n,i,{id:p.id})
  })
  const shot=frame.segments.find(s=>s.kind==='shot')
  if(shot&&kick.success&&goalCrossing(shot.xyz,0)!=='goal')error('invalidShootoutGoal',n,i,{})
 }
 if(isMain){
  if(i%4===2&&event.type==='goal'&&goalCrossing(frame.segments.findLast(s=>s.kind==='shot')?.xyz,event.side)!=='goal')error('invalidGoal',n,i,{})
  for(const sentOff of r.events[(i>>2)-1]?.dismissed||[]){
   if(frame.segments.some(seg=>seg.ids.includes(sentOff))||event.player===sentOff||event.other===sentOff)error('dismissedStillPlaying',n,i,{sentOff})
  }
  if(event.type==='red'&&i%4===3){
   const subject=noticePlayer(event,[h,v])
   const roster=[...lineup(h),...lineup(v)]
   const players=Object.fromEntries(roster.map(p=>[p.id,{x:500,y:275}]))
   for(const step of [i-1,i]){
    const tv=studioFrame({home:h,away:v,result:r},step,{matchId:r.id,players,ball:{x:500,y:275},rotation:0,tv:{step,beat:0}})
    const expected=r.events[Math.floor((step+1)/4)-1]?.dismissed||[]
    roster.forEach((p,j)=>{
     const xy=tv.xy.slice(2*j,2*j+2)
     if(String(xy)!==(expected.includes(p.id)?'-1,-1':'500,275'))error('wrongTVRemoval',n,step,{id:p.id,xy})
    })
   }
   const offender=[h,v][1-event.side].players.find(p=>p.id===event.other)
   if(!offender||subject.side!==1-event.side||subject.name!==offender.name||!event.dismissed.includes(event.other))error('wrongDismissal',n,i,subject)
  }
  const penalty=event.penaltyKick&&i%4===1
  if(penalty||event.type==='goal'&&i%4===3){
   const setup=frame.segments.find(seg=>seg.positionReady?.restart)
   if(!setup||budget<(penalty?3250:4050))error('shortRestart',n,i,{budget})
   const settled=sampleRadarPlayback(frame,budget-500,budget)
   for(const [id,p] of Object.entries(last.players)){
    if(!close(settled.players[id],p))error('noRestartPause',n,i,{id})
    if(id===last.owner)continue
    const side=frame.segments[0].sides[id]
    if(penalty){
     const keeper=r.stats.find(z=>z.id===id)?.pos==='GOL'&&side!==event.side
     if(!keeper&&(inPenaltyArea(p,event.side)||attackDepth(p.x,event.side)>=875||radarDistance(p,last.ball)<91.5))error('penaltyEncroachment',n,i,{id,p})
    }else if(attackDepth(p.x,side)>500||(side===event.side&&radarDistance(p,last.ball)<91.5))error('earlyKickoff',n,i,{id,p})
   }
  }
 }
 for(const seg of frame.segments){q.segments++;const f={segments:[seg],duration:seg.duration},a=sampleRadar(f,0),b=sampleRadar(f,seg.duration),id=seg.end.owner,carrying=['carry','hold','challenge'].includes(seg.kind)&&id,duel=seg.challenge,dir=seg.sides[id]===0?1:-1,stopped=seg.kind==='contact'&&seg.start.owner&&seg.start.owner!==id;
 if(isMain&&id!=null&&seg.kind==='carry'&&radarDistance(a.ball,b.ball)>8||isMain&&seg.positionReady?.kind==='support'||isMain&&seg.shortRestart){
  const group=seg.shortRestart?'release':seg.kind==='carry'?'open':'setup'
  const side=seg.sides[seg.start.owner]??event.side
  const ids=seg.ids.filter(x=>x!==seg.start.owner&&x!==seg.end.owner&&r.stats.find(z=>z.id===x)?.pos!=='GOL')
  const us=ids.filter(x=>seg.sides[x]===side),them=ids.filter(x=>seg.sides[x]!==side)
  const moves=x=>radarDistance(a.players[x],b.players[x])>=5
  const gap=Math.min(...them.map(x=>radarDistance(b.players[x],b.ball)))
  const depth=p=>side===0?p.x:1000-p.x
  const between=them.some(x=>depth(b.players[x])>depth(b.ball)&&radarDistance(b.players[x],b.ball)<105)
  const t=(q.offBall??={})[group]??={n:0,attack:0,defend:0,gap:0,closed:0,multiple:0}
  t.n++;t.attack+=us.filter(moves).length;t.defend+=them.filter(moves).length;t.gap+=gap;t.closed+=Number(between);t.multiple+=Number(us.filter(moves).length>=3)
 }
 if(seg.rising)q.rising=(q.rising||0)+1
 if(seg.wall)q.walls=(q.walls||0)+1
 if(seg.bootHit){
  const hit=seg.bootHit
  if(hit.elapsed<120)q.earlyTackles=(q.earlyTackles||0)+1
  const counter=event.type==='passMiss'&&event.interception==='control'&&event.counterTackle===hit.id
  if(counter){
   const touch=frame.segments[frame.segments.indexOf(seg)+1]
   if(event.other!==seg.start.owner||seg.sides[hit.id]!==event.side||
      touch?.kind!=='contact'||touch.end.owner!==hit.id)error('counterRecovery',n,i,hit)
   q.counterRecoveries=(q.counterRecoveries||0)+1
  }
  if(!['E','D'].includes(hit.foot)||hit.gap>4.4||radarDistance(b.players[hit.id],b.ball)>23.01||(!counter&&event.type!=='tackle'))error('bootContact',n,i,hit)
 }
 if(seg.keeperAction?.reversal)q.reversals=(q.reversals||0)+1

 if(seg.header?.style){const h=q.headerStyles??={};h[seg.header.style]=(h[seg.header.style]||0)+1}
 if(seg.keeperAction?.reach){
  if(!seg.keeperAction.reach.every(Number.isFinite)||seg.keeperAction.height<0)error('keeperHeight',n,i,{})
  q.handReads=(q.handReads||0)+1
 }
 if(seg.contest?.length>=3)q.threeWay=(q.threeWay||0)+1
 if(seg.cut?.extension>0)q.extensions=(q.extensions||0)+1
 if(seg.scan)q.scans=(q.scans||0)+1
 if(seg.control&&!seg.cut)q[seg.control]=(q[seg.control]||0)+1
 if(seg.shortCorner)q.shortCorners=(q.shortCorners||0)+1
 if(seg.redirect)q.redirects=(q.redirects||0)+1
 if(seg.supportSwitch){q.supportSwitches=(q.supportSwitches||0)+1;if(seg.start.owner!==seg.supportSwitch.from||seg.end.owner===seg.supportSwitch.intended&&!seg.cut)error("supportRoute",n,i,{})}
 if(seg.reviewed)q.reviews=(q.reviews||0)+1
 if(seg.kind==='roll'){
  const mid=sampleRadar(f,seg.duration/2)
  if(mid.owner||mid.ball.z<0||!Number.isFinite(mid.ball.z))error('rollingBall',n,i,{})
  if(radarDistance(a.ball,b.ball)>1)q.rolling=(q.rolling||0)+1
 }
 for(const angle of Object.values(seg.angles||{}))if(!Number.isFinite(angle.torso+angle.head+angle.run))error('angles',n,i,{})
 if(seg.contest){
  q.secondBalls=(q.secondBalls||0)+1
  if(event.side===seg.sides[id])q.attackWins=(q.attackWins||0)+1
  if(id!==event.loose?.id||b.owner!==id||seg.sides[seg.contest[0]]===seg.sides[seg.contest[1]])error('secondBall',n,i,id)
 }
 if(seg.cushion||seg.landing){
  const duration=seg.cushion?seg.duration:Math.min(240,seg.duration)
  let last=Infinity
  for(let k=0;k<=24;k++){
   const pose=sampleRadar(f,duration*k/24),jump=pose.flight?.jump
   const lift=jump?.lift??0
   if(!Number.isFinite(lift)||lift>last||lift<0||(!k&&lift!==1)||k===24&&lift>1e-6||
      k<24&&new Set(jump?.ids).size!==2)error('landing',n,i,{k,lift})
   last=lift
   if(seg.cushion&&(!Number.isFinite(pose.flight?.height)||pose.flight.height!==pose.ball.z||
      Math.abs(pose.ball.z-seg.cushion.height*(1-k/24)**2)>.001))error('cushion',n,i,k)
  }
  const label=seg.cushion?.control||'direct'
  const landings=q.landings??={}
  landings[label]=(landings[label]||0)+1
 }
 if(seg.aerial?.missed)q.missedClaims=(q.missedClaims||0)+1
 if(seg.xyz){
  q.flights=(q.flights||0)+1
  for(let j=2;j<seg.xyz.length;j+=3)if(!Number.isFinite(seg.xyz[j])||seg.xyz[j]<0)error('height',n,i,j)
 }
 if(seg.claim){
  q[seg.claim.action]=(q[seg.claim.action]||0)+1
  if(event.type!=='clearance'||b.owner!==seg.claim.id||frame.segments.some(x=>x.header))error('claim',n,i,{})
 }
 if(seg.cut&&seg.intermediate){q.buildCuts=(q.buildCuts||0)+1;if(event.type!=='passMiss')error('missedCut',n,i,{})}
 if(seg.cut&&seg.header)q.headerBlocks=(q.headerBlocks||0)+1
 if(seg.cut?.shot&&event.directFreeKick)q.wallBlocks=(q.wallBlocks||0)+1
 if(seg.shortRestart&&!seg.cut){
  q.shortRestarts=(q.shortRestarts||0)+1;
  const depth=p=>event.side===0?p.x:1000-p.x;
  if(depth(b.ball)<=depth(a.ball)||depth(b.ball)>=830)error('unsafeShortRestart',n,i,{from:depth(a.ball),to:depth(b.ball)});
 }
 if(seg.aerial?.kind==='freeKick'){
  const z=seg.aerial,after=frame.segments.slice(frame.segments.indexOf(seg)+1),next=after[0]?.cushion?after[1]:after[0];
  if(after[0]?.cushion&&(after[0].end.owner!==z.receiver||next?.header))error('aerialControl',n,i,{})
  if(z.winner===z.receiver){
   q.freeKickShots=(q.freeKickShots||0)+1;
   if((next?.kind!=='shot'&&!next?.cut?.shot)||next.start.owner!==z.receiver||next.start.owner===z.marker||(event.side===0?1:-1)*(next.ballEnd.x-b.ball.x)<=0)error('freeKickRetreat',n,i,{outcome:event.type,from:b.ball,to:next?.ballEnd});
  }else if(next?.kind!=='clear'||next.start.owner!==z.marker)error('wrongClearance',n,i,{});
 }
 if(seg.cut){const q0=seg.cut,hit=sampleRadar(f,seg.duration*q0.u);q.interceptions=(q.interceptions||0)+1;if(q0.shot){q.screenBlocks=(q.screenBlocks||0)+1;if(event.type!=='block'||event.other!==q0.id||event.contactRead?.block?.id!==q0.id)error('blockReport',n,i,q0)}
 if(q0.deflected)q.deflections=(q.deflections||0)+1;if(radarDistance(hit.players[q0.id],hit.ball)>23.01||seg.sides[q0.id]===seg.sides[seg.start.owner]||(!q0.deflected&&b.owner!==q0.id))error("wrongInterception",n,i,q0);}
 if(seg.positionReady){const z=seg.positionReady,depth=p=>z.side===0?p.x:1000-p.x,inside=p=>depth(p)>=830&&depth(p)<=975&&p.y>=120&&p.y<=430;if(!seg.positionConfirmed)error('positionNotReady',n,i,{kind:z.kind,targets:z.targets,positions:Object.fromEntries(Object.keys(z.targets).map(id=>[id,b.players[id]]))});if(z.kind==='shootout'){q.shootoutSetups=(q.shootoutSetups||0)+1;if(!seg.sceneCut)error('missingShootoutScene',n,i,{});if(z.waiting.some(id=>radarDistance(b.players[id],{x:500,y:275})>71.5))error('shootoutWaiting',n,i,z.waiting.map(id=>b.players[id]));}else if(z.kind==='wall'){if(Object.entries(z.targets).some(([id,p])=>radarDistance(b.players[id],p)>14))error('wall',n,i,{})}else if(z.kind==='cross'){if(seg.kind!=='carry'||z.runners.length!==1||z.markers.length!==1||Object.keys(z.targets).length!==2)error('stagedCross',n,i,{});}else if(z.kind!=='offside'&&z.kind!=='support'){q.boxReady=(q.boxReady||0)+1;if(z.runners.filter(id=>inside(b.players[id])).length<3||z.markers.filter(id=>inside(b.players[id])).length<3)error('emptyBox',n,i,{});}}
 if(seg.aerial){
 if(!event.delivery?.duel)error('missingJumpRead',n,i,{})
 else if(event.delivery.duel.before==='clearance'!== (event.type==='clearance'))q.jumpChanges=(q.jumpChanges||0)+1
 const z=seg.aerial,depth=p=>z.side===0?p.x:1000-p.x;q.aerial=(q.aerial||0)+1;q[z.kind]=(q[z.kind]||0)+1;if(depth(b.ball)<830||depth(b.ball)>975||b.ball.y<120||b.ball.y>430)error('crossOutside',n,i,{ball:b.ball,kind:z.kind});if(seg.start.owner!==z.taker)error('wrongTaker',n,i,seg.start.owner);if(b.owner!==z.winner)error('aerialReceiver',n,i,z);if(radarDistance(b.players[z.receiver],b.players[z.marker])>43.01)error('missingAerialContest',n,i,radarDistance(b.players[z.receiver],b.players[z.marker]));if(z.outcome==='goal')q.headerGoals=(q.headerGoals||0)+1;}
 if(seg.shootout){const z=seg.shootout,inside=p=>p&&(((z.goalEnd??z.side)===0?p.x:1000-p.x)>=830)&&p.y>=120&&p.y<=430;for(const pose of [a,b]){if(!inside(pose.players[z.taker])||!inside(pose.players[z.keeper])||Object.keys(pose.players).some(id=>id!==z.taker&&id!==z.keeper&&inside(pose.players[id])))error('shootoutBox',n,i,{});if(z.waiting.some(id=>radarDistance(pose.players[id],{x:500,y:275})>71.5))error('shootoutWaiting',n,i,{});}q.shootoutSegments=(q.shootoutSegments||0)+1;}
 if(seg.header){q.headers=(q.headers||0)+1;if(seg.start.owner!==seg.header.player)error('headerActor',n,i,seg.header);}
 if(seg.offside){const z=seg.offside,depth=p=>z.side===0?p.x:1000-p.x,line=Object.keys(a.players).filter(id=>seg.sides[id]!==z.side).map(id=>depth(a.players[id])).sort((a,b)=>b-a)[1];q.offsides=(q.offsides||0)+1;if(!seg.offsideConfirmed||depth(a.players[z.receiver])<=Math.max(500,depth(a.ball),line)+.01)error('illegalOffside',n,i,{receiver:depth(a.players[z.receiver]),ball:depth(a.ball),line});}
 if(seg.boundaryExit){const z=seg.boundaryExit;q.boundaryExits=(q.boundaryExits||0)+1;if(seg.start.owner!==z.lastTouch||seg.sides[z.lastTouch]!==z.lastTouchSide||z.awarded===z.lastTouchSide||b.owner)error('wrongLastTouch',n,i,z);if(z.kind==='corner'&&(z.goalSide!==z.lastTouchSide||(z.goalSide===0?b.ball.x>=25:b.ball.x<=975)||b.ball.y>=230&&b.ball.y<=320))error('wrongCornerBoundary',n,i,b.ball);if(z.kind==='throw'&&b.ball.y>=20&&b.ball.y<=530)error('wrongThrowBoundary',n,i,b.ball);}
 if(prior&&!seg.sceneCut){let gap=radarDistance(prior.ball,a.ball);for(const p of Object.keys(a.players))if(prior.players[p])gap=Math.max(gap,radarDistance(prior.players[p],a.players[p]));q.maxBoundary=Math.max(q.maxBoundary,gap);if(gap>.001)error('boundary',n,i,gap);}prior=b;
 if(duel){q.physical++;q.types[duel.type]=(q.types[duel.type]||0)+1;if(duel.type==='penalty')q.penaltyFouls++;const gap=radarDistance(b.players[duel.victim],b.players[duel.opponent]);q.maxContactGap=Math.max(q.maxContactGap,gap);q.minContactGap=Math.min(q.minContactGap,gap);if(b.contact&&gap>=19.9&&gap<=27.1&&seg.challengeConfirmed)q.confirmed++;else error('ghostContact',n,i,{gap,duel});if(!event||duel.victim!==event.player||duel.opponent!==(event.penaltyPlan?.offender??event.other)||seg.sides[duel.victim]===seg.sides[duel.opponent])error('wrongContactActors',n,i,duel);const map=radarPlaybackMap(frame,budget),hold=map.parts?.filter(p=>p.hold).reduce((n,p)=>n+p.play,0)||0;q.minContactMs=Math.min(q.minContactMs,hold);if(hold<179.99)error('shortContact',n,i,hold);}
 if(seg.kind==='reset'&&id&&b.owner!==id)error('reset',n,i,radarDistance(b.ball,b.players[id]));if(seg.kind==='contact'&&id&&b.owner!==id)error('recovery',n,i,radarDistance(b.ball,b.players[id]));if(seg.kind==='contact'&&seg.start.owner!==id&&!close(seg.ballStart,seg.ballEnd))error('ghostRecovery',n,i,{});
 if(['pass','cross','shot','miss','clear'].includes(seg.kind)&&seg.start.owner&&a.players[seg.start.owner]&&radarDistance(a.ball,a.players[seg.start.owner])>23.01)error('wrongRelease',n,i,{gap:radarDistance(a.ball,a.players[seg.start.owner]),kind:seg.kind,label:seg.label,prior:frames[i-1]?.segments.map(s=>s.label),followUp:event?.followUp});if(['pass','cross'].includes(seg.kind)){q.passes++;if(b.owner!==id||(!seg.aerial&&!seg.claim&&seg.sides[seg.start.owner]!==seg.sides[id]))error('wrongPass',n,i,{});}if(seg.kind==='miss'){q.misses++;if(id)error('missWithOwner',n,i,id);}
 let prev=a;for(let k=0;k<=seg.samplesCount;k++){const c=sampleRadar(f,seg.duration*k/seg.samplesCount);q.samples++;if(carrying){q.possessedSamples++;const gap=radarDistance(c.ball,c.players[id]);q.maxPossessionGap=Math.max(q.maxPossessionGap,gap);if(c.owner!==id||gap>23.01)error('detached',n,i,{kind:seg.kind,gap});if(seg.kind==='carry'&&!seg.allowRetreat&&dir*(c.players[id].x-prev.players[id].x)<-.01)error('backwardCarry',n,i,{label:seg.label,ready:seg.positionReady?.kind});}if(stopped&&radarDistance(c.players[seg.start.owner],a.players[seg.start.owner])>.01)error('carrierDrift',n,i,{});if(c.contact){const d=radarDistance(c.players[c.contact.victim],c.players[c.contact.opponent]);if(d>27.1||d<19.9)error('contactDistance',n,i,d);}if(duel&&radarDistance(c.players[duel.victim],a.players[duel.victim])>.01)error('victimDrift',n,i,{});if(!Number.isFinite(c.ball.x+c.ball.y))error('invalidBall',n,i,{});if(k%4===0){const ids=Object.keys(c.players);for(let j=0;j<ids.length;j++){if(!Number.isFinite(c.players[ids[j]].x+c.players[ids[j]].y))error('invalidPlayer',n,i,ids[j]);for(let l=j+1;l<ids.length;l++)if(seg.sides[ids[j]]===seg.sides[ids[l]]&&radarDistance(c.players[ids[j]],c.players[ids[l]])<(seg.positionReady?.kind==='shootout'||seg.shootout?19:24))error('overlap',n,i,[ids[j],ids[l]]);}}prev=c;}
 }
 if(isMain&&i%4===2){if(event.delivery?.keeperForward){const before=r.events[Math.floor(i/4)-1]?.score||[0,0];q.keeperAttacks=(q.keeperAttacks||0)+1;if(event.delivery.kind!=='corner'||event.minute<Math.max(88,r.end-2)||before[event.side]+1!==before[1-event.side])error('illegalKeeperAttack',n,i,event.delivery);}if(event.restartInfo?.kind==='indirect'){const before=r.events[Math.floor(i/4)-1];if(before?.type!=='offside'||before.side===event.side||event.restartInfo.awarded!==event.side)error('wrongIndirectKick',n,i,event.restartInfo);}if(['freeKick','shortFreeKick'].includes(event.restartInfo?.kind)){const before=r.events[Math.floor(i/4)-1];if(!before||!['foul','yellow','red'].includes(before.type)||before.side!==event.side||event.restartInfo.foulMinute!==before.minute)error('unearnedFreeKick',n,i,event.restartInfo);}if(event.type==='offside'){const p=event.offsidePlan;if(!p||!refereeOffside(event.side,p.ball,p.receiver,p.defenders))error('invalidRefereeOffside',n,i,p);}if(event.restartInfo){const z=event.restartInfo;if(z.exit){const decision=refereeBoundary(z.exit,z.lastTouchSide);if(!decision||decision.kind!==z.kind||decision.awarded!==event.side)error('invalidRefereeRestart',n,i,z);}q.restarts=(q.restarts||0)+1;if(z.lastTouchSide===event.side||z.kind==='corner'&&z.goalSide===event.side||z.kind==='goalkick'&&z.goalSide!==event.side)error('wrongRestartAward',n,i,z);if(z.kind==='goalkick'){q.goalKicks=(q.goalKicks||0)+1;const last=r.events[Math.floor(i/4)-1];if(!last||!['shot','penaltyMiss'].includes(last.type)||last.side!==z.lastTouchSide)error('unearnedGoalKick',n,i,z);}}const expected=types.includes(event.type)?1:0,actual=frame.segments.filter(s=>s.challenge).length;if(expected!==actual)error('missingPhysicalEvent',n,i,{expected,actual,type:event.type});if(event.type==='red')q.reds++;if(event.type==='goal'){q.goals++;const scorer=(event.side===0?h:v).players.find(x=>x.id===event.player),sector=SECTOR(scorer.pos);q.scorerPositions=q.scorerPositions||{};q.scorerPositions[sector]=(q.scorerPositions[sector]||0)+1;q.scorerKinds=q.scorerKinds||{};const origin=event.directFreeKick?'direct':event.delivery?.kind||(event.penaltyKick?'penalty':'openPlay');q.scorerKinds[origin]=(q.scorerKinds[origin]||0)+1;if(scorer.pos==='GOL'&&(event.delivery?.kind!=='corner'||event.minute<Math.max(88,r.end-2)||score[event.side]+1!==score[1-event.side]||event.delivery.keeperForward!==scorer.id))error('illegalKeeperGoal',n,i,{event,score});if(scorer.pos==='ZAG'&&!event.delivery&&!event.directFreeKick&&!event.penaltyKick)error('centreBackSoloGoal',n,i,scorer.id);score[event.side]++;if(event.side===0?last.ball.x<975:last.ball.x>25)error('goal',n,i,last.ball);const shot=frame.segments.findLast(s=>s.kind==='shot');if(shot?.start.owner!==event.player)error('wrongScorer',n,i,{});if(event.assist){const p=event.delivery?frame.segments.find(s=>s.aerial):frames[i-1].segments.findLast(s=>s.kind==='pass');if(p?.start.owner!==event.assist||p?.end.owner!==event.player)error('assist',n,i,{});}stream.ensure(i+1);const reset=sampleRadarPlayback(frames[i+1],budgets[i+1],budgets[i+1]);if(!close(reset.ball,{x:500,y:275})||reset.owner?.[0]!==String(1-event.side))error('goalRestart',n,i,{});}if(score.join()!==event.score.join())error('score',n,i,{});}
 if(isMain&&i%4===1){
 const j=Math.floor(i/4)
 if(event.penaltyKick){
  q.penaltyFouls++
  if(event.type!==(['wide','over'].includes(event.penaltyPlan.outcome)?'penaltyMiss':event.penaltyPlan.outcome)||event.xG!==event.penaltyPlan.probability)error('penaltyResult',n,i,{})
  const kicks=q.kicks??={}
  kicks[event.type]=(kicks[event.type]||0)+1
  if(!r.events[j-1]?.penaltyAwarded||event.side!==r.events[j-1].side)error('missingPenaltyFoul',n,i,{})
 }
 if(['yellow','red','foul'].includes(event.type)){
  const inside=inPenaltyArea({x:event.target.x*10,y:25+event.target.y*5},event.side)
  if(inside!==!!r.events[j+1]?.penaltyKick)error('wrongRestart',n,i,event.target)
 }
 if(event.type==='throw'&&[event.player,event.passer,event.restartInfo.lastTouch].some(id=>r.stats.find(p=>p.id===id)?.pos==='GOL'))error('keeperThrow',n,i,{})
 }
 if(!isMain&&(i-r.events.length*4)%3===1){const p=r.penalties[Math.floor((i-r.events.length*4)/3)],inside=last.ball.y>=230&&last.ball.y<=320;if(inside!==(p.outcome!=='wide')||(last.ball.x>=975)!==(p.outcome!=='save')||(p.outcome==='save'&&last.owner!==frame.segments[0].shootout.keeper)||frame.segments[0].start.owner!==p.player)error('penalty',n,i,{});}
 if(isMain){
  const extraMs=budget-budgets[i]
  if(!Number.isFinite(extraMs)||budget<=0)error('invalidPresentation',n,i,{extraMs})
  if(i>=360)q.padding=(q.padding||0)+extraMs
  else q.regPadding=(q.regPadding||0)+extraMs
  if(extraMs>0)q.extended=(q.extended||0)+1
 }
 for(const speed of SPEEDS){let prev=first;const velocity={};for(let t=0;t<budget;t+=1000/60*broadcastRate(speed)){const c=sampleRadarPlayback(frame,t,budget);q.renderSamples++;if(!Number.isFinite(c.ball.x+c.ball.y))error('renderBall',n,i,{});if(c.owner&&c.players[c.owner]&&radarDistance(c.ball,c.players[c.owner])>23.01)error('renderPossession',n,i,{});if(c.contact&&radarDistance(c.players[c.contact.victim],c.players[c.contact.opponent])>27.1)error('renderGhostContact',n,i,{});const mode=(options.drama?'drama':'normal')+'-'+speed
 const sample=((q.rates??={})[mode]??={frames:0,ballPeak:0,playerPeak:0})
 sample.frames++
 sample.ballPeak=Math.max(sample.ballPeak,radarDistance(c.ball,prev.ball)/speed)
 for(const [id,p] of Object.entries(c.players))if(prev.players[id]){
  const step=radarDistance(p,prev.players[id])/speed
  if(step>=3)error("peak",n,i,{mode,id,step});if(!Number.isFinite(step))error('invalidSpeedPose',n,i,{mode,id})
  sample.playerPeak=Math.max(sample.playerPeak,step)
  if(isMain&&i>=360){
   sample.addedPeak=Math.max(sample.addedPeak||0,step)
   if(step>3.01)error('stoppageSpeed',n,i,{mode,id,step})
   if(step>3)sample.aboveThree=(sample.aboveThree||0)+1
  }
 }
 if(speed===1){const ballStep=radarDistance(c.ball,prev.ball)
 if(ballStep>q.maxBallStep1x){
  q.maxBallStep1x=ballStep
  q.ballPeak={n,i,t,budget,from:prev.ball,to:c.ball,segments:frame.segments.map(s=>[s.kind,s.duration,s.cut?.u,s.ballStart,s.ballEnd])}
 }
 for(const p of Object.keys(c.players))if(prev.players[p]){const move=radarDistance(c.players[p],prev.players[p]);
 const vx=(c.players[p].x-prev.players[p].x)*60,vy=(c.players[p].y-prev.players[p].y)*60
 if(velocity[p]){
  const acc=Math.hypot(vx-velocity[p].vx,vy-velocity[p].vy)*60
  if(!Number.isFinite(acc))error('acceleration',n,i,{p})
  const stat=((q.acceleration??={})[p]??={peak:0,count:0,sum:0})
  stat.peak=Math.max(stat.peak,acc);stat.count++;stat.sum+=acc
 }
 if(t>0)velocity[p]={vx,vy}
 q.movement=(q.movement||0)+move;q.steps=(q.steps||0)+1;if(i>=360&&i<r.end*4){
  q.addedPeak=Math.max(q.addedPeak||0,move)
  if(move>3)q.addedFast=(q.addedFast||0)+1
 }
 if(move>=3)error('playerSpeed',n,i,{move,speed});if(move>=3)q.fastSteps=(q.fastSteps||0)+1;if(move>q.maxPlayerStep1x)q.peak={n,i,t,move,budget,p,kinds:frame.segments.map(s=>s.kind),duration:frame.duration};q.maxPlayerStep1x=Math.max(q.maxPlayerStep1x,move);}}prev=c;}}
 }}q.meanPlayerStep1x=q.movement/q.steps;return q;`)(rules.defensiveAI,rules.isPenaltyArea,...Object.values(rules),...Object.values(extraTime),stream,start,end,seed,renderSpeeds,stress,progressive,auditOnly,pairs);}finally{Math.random=original;}
}
// Run locally: node scripts/radar-regression.mjs [start] [end] [seed] [stress]
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('radar-regression.mjs')){
 const {readFileSync}=await import('node:fs');const [start='0',end='64',seed='72291',stress='false']=process.argv.slice(2);const result=runRadarRegression(readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),readFileSync(new URL('../src/radar-worker.js',import.meta.url),'utf8'),{start:Number(start),end:Number(end),seed:Number(seed),renderSpeeds:[.5,1,2,4],stress:stress==='true',pairs:process.argv.includes("--pairs"),auditOnly:process.argv.includes('--audit'),progressive:process.argv[6]==='live'});console.log(JSON.stringify(result,null,2));if(Object.keys(result.failures).length)process.exitCode=1;
}

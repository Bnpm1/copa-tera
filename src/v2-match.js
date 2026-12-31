import {breakAfter} from './extra-time.js'
import {periods} from '../lab/continuous.mjs'
import {tacticalLineup} from '../tv/club/model.js'

const extra={advantage:'Lei da vantagem',keeperUp:'Goleiro na área adversária',hold:'Protege na bandeirinha',decision:'Decisão do VAR',voleio:'Voleio',bicicleta:'Bicicleta',deflect:'Desvio'}
const labels={...extra,aura:'Aura ativada',offside:'Impedimento',goal:'Gol',shot:'Para fora',post:'Na trave',save:'Defesa',block:'Bloqueio',penaltyMiss:'Pênalti perdido',var:'Gol anulado pelo VAR',red:'Expulsão',yellow:'Cartão amarelo',foul:'Falta',corner:'Escanteio',cross:'Cruzamento',pass:'Passe completo',passMiss:'Passe interceptado',tackle:'Desarme',build:'Posse de bola',dribble:'Drible',claim:'Saída do goleiro',clear:'Corte',header:'Cabeçada',freeKick:'Cobrança de falta',review:'VAR em análise',penalty:'Pênalti marcado'}
const shots=new Set(['goal','shot','post','save','block','penaltyMiss','var'])
const highlights=new Set([...shots,...Object.keys(extra),'offside','red','yellow','foul','corner','claim','cross','freeKick','header','review','penalty'])
const point=e=>({x:e.x*100/105,y:e.y*100/68})
const sx=x=>25+x*950/105,sy=y=>25+y*500/68
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))

// Four presentation phases per commentary item. All positions come from the
// actual simulation. Discontinuous restarts are cuts, never long interpolations.
function phases(poses,event,ids,sides,tail){
 const count=poses.length
 const frames=[]
 const end=count-1
 const split=[0,Math.floor(end*.32),Math.floor(end*.62),end,end+tail.length]
 poses.push(...tail)
 for(let part=0;part<4;part++){
  const lo=split[part],hi=split[part+1],steps=Math.max(1,hi-lo)
  const samples=new Float32Array((steps+1)*ids.length*2)
  const xyz=new Float32Array((steps+1)*3),owners=[],auras=[],actions=[],flights=[]
  for(let j=0;j<=steps;j++){
   const q=poses[Math.min(hi,lo+j)]
   samples.set(q.xy,j*ids.length*2);xyz.set(q.ball,3*j)
   owners.push(q.owner);auras.push(q.aura);actions.push(q.action);flights.push(q.flight)
  }
  const duration=hi-lo // relative weight, normalized once all events for this minute are known
  const seg={duration,ids,sides,samples,xyz,samplesCount:steps,owners,auras,actions,flights,
   start:{owner:owners[0]},end:{owner:owners.at(-1)},kind:'continuous',label:part===3?labels[event.type]:'Bola em jogo'}
  frames.push({duration,displayMs:duration,segments:[seg],continuous:true})
 }
 return frames
}

export function continuousSample(frame,ms){
 const s=frame.segments[0],n=s.ids.length
 const pos=clamp(ms/frame.duration,0,1)*s.samplesCount
 const i=Math.min(s.samplesCount-1,Math.floor(pos)),mix=pos-i,j=Math.round(pos)
 const read=(a,k,stride)=>Math.abs(a[k+stride]-a[k])>60?a[k+(mix>=.5?stride:0)]:a[k]+mix*(a[k+stride]-a[k])
 const players={}
 for(let m=0;m<n;m++){
  const k=(i*n+m)*2
  if(s.samples[(j*n+m)*2]>=0)players[s.ids[m]]={x:read(s.samples,k,2*n),y:read(s.samples,k+1,2*n)}
 }
 // A restart is a camera cut on all axes, never a diagonal return through play.
 const k=i*3
 const cut=Math.hypot(s.xyz[k+3]-s.xyz[k],s.xyz[k+4]-s.xyz[k+1])>50
 const at=axis=>cut?s.xyz[j*3+axis]:read(s.xyz,k+axis,3)
 const ball={x:at(0),y:at(1),z:at(2)}
 const owner=s.owners[j]
 return {players,ball,owner,contact:s.flights[j]?.contact||null,activeAura:s.auras[j],visualAction:s.actions[j]||s.label,
  flight:!owner&&s.flights[j]?{...s.flights[j],height:ball.z}:null}
}

export function v2Window(home,away,opts={},penaltyFrames=null,render=true){
 const clubs=[home,away],seed=opts.seed??crypto.randomUUID()
 const ids=[],sides={},stats=[],byId=new Map(),formations=clubs.map(t=>t.formation)
 clubs.forEach((t,side)=>{
  for(const {player:p,pos} of tacticalLineup(t)){
   ids.push(p.id);sides[p.id]=side
   const row={id:p.id,name:p.name,pos,team:t.id,ovr:p.ovr,g:0,a:0,aura:0,shots:0,saves:0,key:0,yellow:0,red:0,fouls:0,knocks:0,minutes:0,rating:6,influence:0}
   stats.push(row);byId.set(p.id,row)
  }
 })
 const result={id:opts.id||crypto.randomUUID(),engineVersion:'tera-v3',stage:opts.stage||'Amistoso',edition:opts.edition,
  final:!!opts.final&&!/Superior|Repescagem/i.test(opts.stage||''),teams:clubs.map(t=>t.id),
  teamSnapshot:clubs.map(({id,name,formation,creator,color,bg})=>({id,name,formation,creator,color,bg})),
  score:[0,0],pen:null,penalties:[],events:[],firstEnd:45,added:0,end:90,stats,drama:!!opts.drama,
  dramaMax:!!opts.dramaMax,date:opts.startedAt||new Date().toISOString()}
 let seen=0,clock=0,waiting=false,done=false,lastPass,penalty=false,changes,prior=null
 const dismissed=[],auras=new Map()
 let poses=[],timeline=[],marks=[],fallback
 // Preserve the simulation's flight across presentation slices. Pass only
 // drawing hints, never live athlete objects, through the worker boundary.
 let priorFlight,origin
 function drawFlight({flight:q,tick,ball}){
  if(!q)return null
  if(q!==priorFlight){
   priorFlight=q
   origin={x:sx(ball.x),y:sy(ball.y)}
  }
  const duration=q.duration||Math.hypot((q.target?.x??ball.x)-q.p.x,(q.target?.y??ball.y)-q.p.y)/1.7
  const progress=clamp((tick-q.start)/Math.max(1,duration),0,1)
  const cue={from:origin,progress,kind:q.loose?'roll':q.high?'cross':q.shot?'shot':'pass'}
  if(!q.loose&&!q.deflector)cue.kicker=q.p.id
  if(q.shot&&q.onTarget&&progress>.32)cue.keeper=ids[q.p.side?0:11]
  if(q.duel&&tick-q.start<=2)cue.contact={victim:q.duel.id,opponent:q.p.id}
  if(q.shot)cue.technique=q.style
  if(q.wall)cue.wall=q.wall
  if(q.style==='cabeçada'&&progress<.36)cue.header={player:q.p.id,outcome:'shot'}
  if(q.high&&progress>.72)cue.jump={ids:[q.receiver,q.marker].filter(p=>p&&Math.hypot(p.x-ball.x,p.y-ball.y)<5).map(p=>p.id),lift:(progress-.72)/.28}
  return cue
 }
 let missExit=null
 function onFrame(f){
  const {tick,ball,players,owner,events}=f
  clock=tick+1
  if(tick===f.periodStart){prior=null;lastPass=null}
  Object.assign(result,f.marks)
  result.added=result.end-(result.extraTimePlayed?120:90)
  let aura=null
  const activations=[]
  for(const p of players)if(!p.out&&p.aura){
   if(auras.get(p.id)!==p.until){
    byId.get(p.id).aura++
    auras.set(p.id,p.until)
    activations.push({type:'aura',tick,minute:Math.floor(tick/60)+1,player:p.id,side:p.side,x:p.x,y:p.y,score:f.score.slice()})
   }
   if(!aura||p===owner)aura={id:p.id,sector:p.gk?'GOL':p.back?'ZAG':p.front?'ATA':'MEI'}
  }
  if(render){
   const xy=new Float32Array(ids.length*2)
   for(const [i,p] of players.entries()){
    xy[i*2]=p.out?-1:sx(p.x);xy[i*2+1]=p.out?-1:sy(p.y)
   }
   if((ball.x>=0&&ball.x<=105)||tick===f.periodStart)missExit=null
   poses.push({xy,flight:drawFlight(f),ball:missExit||[sx(ball.x),sy(ball.y),ball.z*8],owner:owner?.id||null,aura,action:f.action})
  }
  for(;seen<events.length;seen++){
   const e=events[seen],p=byId.get(e.player),other=byId.get(e.other)
   if(e.type==='pass'||e.type==='header')lastPass=e
   if(['passMiss','tackle','foul','recovery','corner','throw','claim','clear'].includes(e.type))lastPass=null
   if(e.type==='penalty')penalty=true
   if(e.type==='tackle')other.key++
   if(e.type==='save')other.saves++
   if(e.type==='foul')p.fouls++
   if(e.type==='yellow')p.yellow++
   if(e.type==='red'){p.red++;p.minutes=e.minute;dismissed.push(p.id);if(e.secondYellow)p.yellow++}
   if(e.type==='shot'&&(e.x<0||e.x>105)){
    // The painted mouth spans y=228..322. Exaggerate clearance only on screen.
    const over=Math.abs(e.y-34)<3.66&&e.z>2.44
    const y=over?194:e.y<34?Math.min(207,sy(e.y)):Math.max(343,sy(e.y))
    e.exit={kind:over?'over':'wide',x:e.x<0?10:990,y}
    if(render){
     missExit=[e.exit.x,y,0]
     const end=poses.length-1
     for(let j=end-1;j>=0&&end-j<5&&poses[j].flight?.kind==='shot';j--){
      const b=poses[j].ball,t=1-(end-j)/5
      b[1]+=t*(y-sy(e.y))
      b[2]*=1-t
     }
     poses[end].ball=missExit
    }
   }
   if(shots.has(e.type)){
    p.shots++
    if(e.type==='goal'&&e.ownGoal){
     const defender=byId.get(e.ownGoal)
     defender.ownGoals=(defender.ownGoals||0)+1
    }else if(e.type==='goal'){
     p.g++
     if(lastPass?.player===p.id&&lastPass.passer!==p.id&&tick-lastPass.tick<75){
      e.assist=lastPass.passer;byId.get(e.assist).a++
     }
    }
    e.penaltyKick=penalty;penalty=false;lastPass=null
   }
   if(highlights.has(e.type)){
    if(['yellow','red'].includes(e.type)&&marks.at(-1)?.type==='foul')marks.pop()
    marks.push(e)
   }else if(labels[e.type])fallback=e
  }
  marks.push(...activations)
  if(clock%60===0){
   const firstFrame=timeline.length
   const actor=owner||f.flight?.p||players[0]
   if(!marks.length)marks.push(fallback||{side:actor.side,type:'build',player:actor.id,x:ball.x,y:ball.y,score:f.score.slice(),minute:clock/60,tick})
   // Eventos simultâneos (defesa e escanteio) compartilham o instante.
   // O último trecho conserva também o movimento até o fim do minuto.
   let from=0
   for(const [k,e] of marks.entries()){
    const at=e.tick%60,last=k===marks.length-1
    const card=['yellow','red','foul'].includes(e.type)
    const side=card?1-e.side:e.side,player=card?e.other:e.player,other=card?e.player:e.other
    const name=e.ownGoal?byId.get(e.ownGoal).name+' (contra)':byId.get(player)?.name||clubs[side].name
    const subject=(card||e.type==='save')?byId.get(other)?.name:name
    const pos=point(e)
    const ev={minute:e.minute,side,player,other,name,type:e.type,score:e.score.slice(),dismissed:dismissed.filter(id=>byId.get(id).minutes<e.minute||marks.slice(0,k+1).some(z=>z.type==='red'&&z.player===id)),
     firstEnd:result.firstEnd,secondEnd:result.secondEnd,extraHalf:result.extraHalf,formations:formations.slice(),changes,
     from:result.events.at(-1)?.target||pos,to:pos,target:pos,passer:e.passer,assist:e.assist,assistName:byId.get(e.assist)?.name,
     startSecond:clock-60+from,endSecond:last?clock:clock-60+at+1,periodFinal:last,
     text:[labels[e.type],e.saveStyle||e.style,subject].filter(Boolean).join(' · ')+' ('+clubs[card||e.type==='save'?1-side:side].name+')'}
    if(['goal','save','post'].includes(e.type))ev.clipKey='v2-'+result.events.length
    if(e.type==='red'||e.type==='yellow')ev.card=e.secondYellow?'secondYellow':e.type
    if(e.penaltyKick)ev.penaltyKick=true
    if(e.direct||e.shotKind==='direct')ev.directFreeKick=true
    if(e.saveMotion){
     ev.saveMotion=e.saveMotion
     if(e.spectacular){
      ev.spectacular=true
      ev.saveReplay=!result.events.some(q=>q.saveReplay)
     }
    }
    if(e.exit)ev.exit=e.exit
    if(e.style)ev.style=e.style
    if(e.shotKind)ev.shotKind=e.shotKind
    if(e.ownGoal){ev.ownGoal=e.ownGoal;ev.player=null}
    if(render){
     const slice=poses.slice(from,at+1)
     if(!slice.length)slice.push(poses[Math.min(59,at)])
     if(prior)slice.unshift(prior)
     if(shots.has(e.type)){
      const lastPose=slice.at(-1)
      slice[slice.length-1]={...lastPose,xy:slice.at(-2)?.xy||lastPose.xy,owner:null,
       ball:e.exit?[e.exit.x,e.exit.y,0]:[e.type==='goal'?(side?17:983):sx(e.x),sy(e.y),(e.z||0)*8]}
     }
     if(e.saveMotion){
      const save={part:e.saveMotion,style:e.saveStyle||e.saveMotion,spectacular:e.spectacular}
      // Animate the actual shot up to contact, without changing recorded coordinates.
      const end=slice.length-1
      const shot=slice[end-1]?.flight
      if(shot?.kind==='shot'){
       slice[end]={...slice[end],flight:{...shot,progress:1,keeper:other,save}}
       for(let j=end-1;j>=0;j--){
        const f=slice[j].flight
        if(f?.kind!=='shot'||f.from!==shot.from)break
        if(f.progress>=.25)slice[j]={...slice[j],flight:{...f,keeper:other,save}}
       }
      }
     }
     const tail=last?poses.slice(at+1):[]
     timeline.push(...phases(slice,ev,ids,sides,tail))
     prior=tail.at(-1)||slice.at(-1)
    }
    changes=undefined
    result.events.push(ev)
    from=at+1
   }
   if(render){
    // Reserve a short reveal even for simultaneous events, then distribute
    // the remainder by actual travel time. Stoppage minutes use the same rate.
    const frames=timeline.slice(firstFrame)
    // Reserve highlights inside this minute, including simultaneous stoppages.
    const events=result.events.slice(-marks.length)
    const holds=events.map(e=>({
     party:e.type==='goal'?740:0,
     replay:e.type==='goal'?500:e.saveReplay||e.type==='post'||e.type==='penaltyMiss'?740:0,
     review:e.type==='var'?550:0,
     interval:breakAfter(e)?850:0
    }))
    const requested=holds.reduce((n,h)=>n+h.party+h.replay+h.review+h.interval,0)
    const scale=Math.min(1,1200/(requested||1))
    const motion=2000-requested*scale
    const floor=Math.min(32,motion*.5/frames.length)
    const extras=[]
    holds.forEach((h,i)=>{
     for(const key in h)h[key]*=scale
     events[i].liveTiming=h
     extras.push(0,0,h.review,h.party+h.replay+h.interval)
    })
    const weight=frames.reduce((n,f)=>n+f.duration,0)||1
    let left=motion
    for(const [index,frame] of frames.entries()){
     const ms=frame===frames.at(-1)?left:floor+frame.duration*(motion-floor*frames.length)/weight
     frame.duration=frame.motionMs=frame.segments[0].duration=ms
     frame.displayMs=ms+extras[index]
     left-=ms
    }
   }
   result.score=f.score.slice()
   for(const row of stats)if(!row.red)row.minutes=clock/60
   marks=[];fallback=null;poses=[]
  }
 }
 const game=periods(home,away,seed,{onFrame,drawRisk:opts.drawRisk,extraTime:opts.extraTime,knockout:!opts.draw,dramaMax:opts.dramaMax},true)
 function finish(r){
  done=true
  result.stoppages=r.stoppages;result.score=r.score;result.pen=r.pen
  result.penalties=r.penalties.map(k=>({...k,name:byId.get(k.player).name,keeper:byId.get(k.keeper).name}))
  if(render&&result.penalties.length)timeline.push(...penaltyFrames(result.penalties,dismissed))
  for(const p of stats){
   const i=sides[p.id],won=r.score[i]>r.score[1-i]||r.pen?.[i]>r.pen?.[1-i]
   const clean=!r.score[1-i]&&['LE','LD','ZAG','GOL'].includes(p.pos)
   const impact=p.g*1.12-(p.ownGoals||0)*.6+p.a*.72+p.saves*.11+p.key*.08+Math.min(3,p.aura)*.08-p.yellow*.18-p.red*1.1
   p.rating=+clamp(6.25+impact+(won?.4:0)+(clean?.45:0),3,10).toFixed(1)
   p.influence=Math.round(p.rating+p.g*8+p.a*5+p.saves+p.key+(won?3:0))
  }
  result.mvp=stats.slice().sort((a,b)=>b.influence-a.influence||b.rating-a.rating)[0]
 }
 return function advance(drain=false,choices){
  if(done)throw Error('Partida encerrada')
  if(waiting&&!choices)throw Error('Aguardando decisões do intervalo')
  timeline=[]
  if(waiting){
   changes=[]
   clubs.forEach((t,i)=>{
    if(choices[t.id]){
     formations[i]=choices[t.id].formation
     changes.push(t.name+' · '+formations[i])
    }
   })
   waiting=false
  }
  do{
   const step=game.next(choices)
   choices=undefined
   if(step.done){finish(step.value);break}
   if(clock===result.firstEnd*60&&typeof step.value==='number'){
    game.next()
    prior=null;lastPass=null
    if(opts.interactiveHalf){waiting=true;break}
   }
   if(!drain&&clock%60===0&&clock<result.end*60)break
  }while(true)
  return {result:done?result:{...result,events:result.events.slice(),stats:stats.map(p=>({...p}))},complete:done,halftime:waiting,timeline,playbackBudget:timeline.map(f=>f.displayMs||f.duration)}
 }
}

import {clockLabel,minuteLabel,periodOffset} from '../src/extra-time.js'
// Offline studio bridge. Pass the authenticated organizer's send function and
// a local packet sink. No connection or publication is opened by this module.
import {periods} from './continuous.mjs'
import {tacticalLineup,squadNo} from '../tv/club/model.js'
import {encoder} from '../tv/public/wire.js'

export async function broadcast(clubs,seed,{matchId,windowId,index,run,version,send,waitForOrganizer,packet,knockout=false,pace=()=>new Promise(resolve=>setTimeout(resolve,100))}){
 const encode=encoder()
 const push=data=>packet(encode(data,JSON.stringify(data)))
 const command=action=>send({action,matchId,windowId,index,run,version})
 let plans={},seen=0,seq=0,latest
 const shots=[0,0],held=[0,0],lines=[]
 const names=new Map(clubs.flatMap(t=>t.players.map(p=>[p.id,p.name])))
 const labels={freeKick:'Falta',advantage:'Vantagem',decision:'Decisão do VAR',deflect:'Desvio',hold:'Protege na bandeira',keeperUp:'Goleiro na área',bicicleta:'Bicicleta',voleio:'Voleio',header:'Cabeçada',claim:'Saída do goleiro',clear:'Corte',goal:'Gol',review:'VAR em análise',var:'Gol anulado',penalty:'Pênalti',save:'Defesa',red:'Expulsão',yellow:'Cartão amarelo',corner:'Escanteio',post:'Trave',penaltyMiss:'Pênalti perdido'}
 function info(halftime=false,result=null){
  const {players,score,tick}=latest
  const teams=clubs.map((t,i)=>({
   id:t.id,name:t.name,color:t.color||['#1986ca','#ce7222'][i],bg:t.bg,
   formation:plans[t.id]?.formation||t.formation,
   players:tacticalLineup(t).map(({player},j)=>({
    name:player.name,number:squadNo(t,player,j),pos:players[i*11+j].pos
   }))
  }))
  push({type:'info',match:matchId,stage:'Laboratório',speed:1,score:score.slice(),teams,
   lines:lines.slice(),shots:shots.slice(),halftime,paused:halftime,finished:!!result,pen:result?.pen??null,
   clock:result?'Fim':halftime?'Intervalo':minuteLabel({...latest.marks,minute:Math.floor(tick/60)+1}),
   possession:held[0]+held[1]?Math.round(100*held[0]/(held[0]+held[1])):50})
 }
 function onFrame(f){
  latest=f
  const {tick,players,ball,owner,action,events}=f
  if(owner)held[owner.side]++
  let update=tick%60===0
  while(seen<events.length){
   const e=events[seen++]
   if(['shot','block','save','goal','post','var','penaltyMiss'].includes(e.type))shots[e.side]++
   if(labels[e.type]){
    lines.unshift({type:e.type,minute:minuteLabel({...f.marks,minute:e.minute}),text:[labels[e.type],e.style,names.get(e.ownGoal||(e.type==='save'?e.other:e.player))].filter(Boolean).join(' · '),goal:e.type==='goal'})
    lines.length=Math.min(lines.length,12)
    update=true
   }
  }
  if(update)info()
  const half=f.period,seconds=tick-60*periodOffset({...f.marks,minute:Math.floor(tick/60)+1})
  const xy=p=>[Math.round(25+(half===1?p.x:105-p.x)*950/105),Math.round(25+p.y*500/68)]
  push({type:'frame',match:matchId,seq:++seq,half,period:half,step:tick,rotation:0,
   clock:clockLabel(seconds,half),sync:{seconds,rate:10},banner:action||'',owner:players.indexOf(owner),
   ball:xy(ball),xy:players.flatMap(p=>p.out?[-1,-1]:xy(p))})
 }
 const stream=periods(...clubs,seed,{onFrame,knockout},true)
 async function half(input){
  let step=stream.next(input)
  while(!step.done&&typeof step.value==='number'){
   await pace(step.value)
   step=stream.next()
  }
  return step.value
 }
 const first=await half()
 info(true)
 await command('openHalf')
 await waitForOrganizer(first.score)
 const closed=await command('closeHalf')
 if(!closed?.plans)throw Error('Intervalo sem confirmação')
 plans=closed.plans
 const result=await half(plans)
 info(false,result)
 return result
}

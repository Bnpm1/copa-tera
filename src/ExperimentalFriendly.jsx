import {clockLabel,minuteLabel,periodOffset} from './extra-time.js'
import React,{useEffect,useRef,useState} from 'react'
import {periods} from '../lab/continuous.mjs'

const labels={freeKick:'Falta',advantage:'Vantagem',decision:'Decisão do VAR',deflect:'Desvio',hold:'Protege na bandeira',keeperUp:'Goleiro na área',bicicleta:'Bicicleta',voleio:'Voleio',offside:'Impedimento',save:'Defesa',goal:'Gol',header:'Cabeçada',cross:'Cruzamento',clear:'Corte',claim:'Saiu do gol',post:'Na trave',review:'VAR',var:'Gol anulado',red:'Expulsão',yellow:'Amarelo',penalty:'Pênalti',corner:'Escanteio',penaltyMiss:'Pênalti perdido'}
function paint(canvas,{players,ball,owner},numbers){
 const c=canvas.getContext('2d')
 c.setTransform(10,0,0,10,0,0)
 const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
 for(let i=0;i<10;i++){
  c.fillStyle=i%2?'#156044':'#10563f'
  c.fillRect(i*10.5,0,10.5,68)
 }
 c.strokeStyle='#ffffffaa';c.lineWidth=.25
 c.strokeRect(.2,.2,104.6,67.6);c.strokeRect(0,0,52.5,68)
 circle(52.5,34,9.15);c.stroke()
 for(const side of [0,1]){
  c.strokeRect(105*side,13.84,side?-16.5:16.5,40.32)
  c.strokeRect(105*side,24.84,side?-5.5:5.5,18.32)
  c.fillStyle='white';c.fillRect(side?104.4:0,30.34,.6,7.32)
 }
 for(const p of players){
  if(p.out)continue
  circle(p.x,p.y,1.96)
  c.fillStyle=p.side?'#ffb766':'#55ecff';c.fill()
  c.strokeStyle='#042432';c.stroke()
  if(p.aura||owner===p){
   circle(p.x,p.y,2.45);c.strokeStyle=p.aura?'#ffe437':'white';c.lineWidth=.42;c.stroke();c.lineWidth=.25
  }
  c.fillStyle='#071521';c.font='bold 2.15px system-ui';c.textAlign='center'
  c.fillText(numbers[p.id],p.x,p.y+.75)
 }
 const x=ball.x+(owner?.side===1?-2:owner?2:0)
 circle(x,ball.y,.78);c.fillStyle='#05192199';c.fill()
 circle(x,ball.y-ball.z*.7,.78+ball.z*.09);c.fillStyle='white';c.fill();c.strokeStyle='#17323c';c.stroke()
}

export default function ExperimentalFriendly({home,away,numbers,Btn}){
 const canvas=useRef(),control=useRef({speed:1,paused:false})
 const [view,set]=useState({time:'00:00',score:[0,0],text:'Saída de bola'})
 const [paused,pause]=useState(false),[speed,rate]=useState(1)
 useEffect(()=>{
  const teams=[home,away]
  const names=new Map(teams.flatMap(t=>t.players.map(p=>[p.id,p.name])))
  let last=0,buffer=100,frame,current,index=0,text='',summary
  const stream=periods(home,away,crypto.randomUUID(),{onFrame:f=>{current=f}},true)
  function run(now){
   try{
    if(!control.current.paused){
     if(text==='Intervalo')text='Segundo tempo'
     buffer+=Math.min(100,now-(last||now))*control.current.speed
     while(buffer>=100){
      buffer-=100
      const next=stream.next()
      if(next.done){summary=next.value;break}
      if(typeof next.value!=='number'){
       control.current.paused=true;pause(true);text='Intervalo';buffer=0;break
      }
      while(index<current.events.length){
       const e=current.events[index++]
       if(labels[e.type])text=minuteLabel({...current.marks,minute:e.minute})+' · '+[labels[e.type],e.style,names.get(e.ownGoal||(e.type==='save'?e.other:e.player))].filter(Boolean).join(' · ')
      }
     }
     if(current){
      paint(canvas.current,current,numbers)
      const t=current.tick+1-60*periodOffset({...current.marks,minute:Math.floor(current.tick/60)+1})
      set({time:summary?'Fim':clockLabel(t,current.period),
       score:current.score.slice(),text:text==='Intervalo'&&control.current.paused?text:current.action||text||'Bola rolando',done:!!summary})
     }
    }
    last=now
    if(!summary)frame=requestAnimationFrame(run)
   }catch(e){set(v=>({...v,text:e.message,done:true}))}
  }
  frame=requestAnimationFrame(run)
  return ()=>cancelAnimationFrame(frame)
 },[])
 return <div>
  <div className="flex items-center justify-between gap-2 mb-3 font-bold">
   <span style={{color:'#55ecff'}}>{home.name}</span>
   <div className="text-center whitespace-nowrap"><b className="text-2xl">{view.score.join(' × ')}</b><div>{view.time}</div></div>
   <span className="text-right" style={{color:'#ffb766'}}>{away.name}</span>
  </div>
  <canvas width="1050" height="680" className="w-full rounded-lg" ref={canvas} aria-label="Campo do amistoso experimental"/>
  <p className="my-3">{view.text}</p>
  <div className="flex flex-wrap gap-2">
   <Btn disabled={view.done} onClick={()=>{control.current.paused=!paused;pause(!paused)}}>{paused?'Continuar':'Pausar'}</Btn>
   {[1,2,4,8].map(n=><Btn key={n} gold={speed===n} onClick={()=>{control.current.speed=n;rate(n)}}>{n}×</Btn>)}
  </div>
  <p className="mt-3 text-sm">O anel dourado indica aura ativa (+25%). Este teste local não altera o histórico, os atributos salvos ou a transmissão.</p>
 </div>
}

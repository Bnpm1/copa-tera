import {DETAIL_KEYS} from '../tv/club/model.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixtures.mjs'
import {play,skills} from './continuous.mjs'
import {playingStyle,temperament} from './personality.mjs'
import {screened,handlingRisk,duelImpact} from './attributes.mjs'

test('O perfil acompanha os atributos e a posição, mantendo o traço de carreira',()=>{
 const s=skills({ovr:60})
 const style=(extra,pos='MC',height)=>playingStyle('A',pos,{...s,...extra},height)
 assert.equal(temperament('A'),'Criativo')
 assert.equal(style({finish:90}),'Finalizador')
 assert.equal(style({longShot:90}),'Especialista de longe')
 assert.equal(style({vision:90}),'Armador')
 assert.equal(style({dribble:90}),'Driblador')
 assert.equal(style({physical:85},'CA',195),'Pivô')
 assert.equal(style({pace:90},'GOL'),'Goleiro líbero')
 assert.equal(style({handling:90},'GOL'),'Defensor de linha')
})

test('Visão encoberta, potência e extensão dificultam o encaixe',()=>{
 const p={x:15,y:34},g={x:1,y:34,load:0,s:{handling:65}}
 assert.equal(screened(p,g,[p,g,{x:16,y:34},{x:10,y:37}]),false)
 assert.equal(screened(p,g,[{x:10,y:34}]),true)
 const clean=handlingRisk(g,22,1,.3,false)
 assert.ok(handlingRisk(g,22,1,.3,true)>clean)
 assert.ok(handlingRisk(g,28,1,.3,false)>clean)
 assert.ok(handlingRisk(g,22,1,.9,false)>clean)
 g.s.handling=90
 assert.ok(handlingRisk(g,22,1,.3,false)<clean)
})

test('Perfis em campo e rebotes com tempo de reação do goleiro',()=>{
 let parries=0,other=0
 for(let i=0;i<8;i++){
  const {teams}=fixture(1008+Math.floor(i/2)*10+i%2)
  const {events}=play(...teams,'recuo-'+i,{onFrame:({tick,players,ball})=>{
   assert.ok(Number.isFinite(ball.x+ball.y+ball.z)&&ball.z>=0)
   if(tick>1)return
   for(const p of players){
    const raw=teams[p.side].players.find(q=>q.id===p.id)
    assert.equal(p.style,playingStyle(p.id,p.pos,skills(raw),raw.heightCm))
    assert.equal(p.trait,temperament(p.id))
   }
  }})
  events.forEach((e,j)=>{
   if(e.type==='cross')assert.ok(e.other&&e.other!==e.player)
   if(e.saveStyle!=='espalmada')return
   parries++
   const next=events[j+1]
   if(next?.type!=='recovery')return
   if(next.player===e.other)assert.ok(next.tick-e.tick>3)
   else other++
  })
 }
 assert.ok(parries>0&&other>0)
})

test('Dividida transfere impulso somente na aproximação e preserva a velocidade tangencial',()=>{
 const a={x:0,y:1,vx:5,vy:3,height:180,s:{physical:80}}
 const b={x:1,y:1,vx:-4,vy:1,height:180,s:{physical:50}}
 const momentum=()=>84.5*a.vx+74*b.vx
 const before=momentum()
 assert.equal(duelImpact(a,b),9)
 assert.ok(Math.abs(momentum()-before)<1e-8)
 assert.ok(b.vx>a.vx)
 assert.equal(a.vy,3)
 assert.equal(b.vy,1)
 assert.equal(duelImpact(a,b),0)
})

test('O estilo responde ao desenvolvimento dos fundamentos mantendo a identidade',()=>{
 const p={id:'A',pos:'MC',ovr:60}
 const style=()=>playingStyle(p.id,p.pos,skills(p))
 assert.equal(style(),'Armador')
 p.detail=fixture(1008).teams[0].players[0].detail.map(()=>60)
 p.detail[DETAIL_KEYS.indexOf('lng')]=90
 p.detail[DETAIL_KEYS.indexOf('pow')]=94
 assert.equal(style(),'Especialista de longe')
 assert.equal(temperament(p.id),'Criativo')
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aerial,inspire,saveReach,updateAura} from './attributes.mjs'
import {fixture} from './fixtures.mjs'
import {skills,play,gap} from './continuous.mjs'
const base=fixture(0).focus
const make=()=>({height:179,load:0,s:skills(base)})
test('Aura não se renova em cadeia, dura três minutos e respeita o descanso',()=>{
 for(const [role,keys] of [['front',['pace','finish']],['back',['defend','physical']],['gk',['reflex','dive']],['mid',['pass','vision']]]){
  const p={...make(),[role]:true}
  const original={...p.s}
  inspire(p,0);inspire(p,30)
  updateAura(p,179)
  for(const k of keys)assert.equal(p.s[k],original[k]*1.25)
  updateAura(p,180)
  inspire(p,419)
  assert.deepEqual(p.s,original)
  inspire(p,420)
  assert.ok(p.aura)
 }
})
test('Altura, impulsão e força ajudam em disputas de mesmo OVR',()=>{
 const p=make(),value=aerial(p,1,0)
 assert.ok(aerial({...p,height:195},1,0)>value)
 for(const key of ['jump','physical'])assert.ok(aerial({...p,s:{...p.s,[key]:95}},1,0)>value)
 assert.ok(aerial({...p,height:195},3,0)<value)
})
test('Tempo de reação, salto e posicionamento limitam o alcance',()=>{
 const p=make(),reach=saveReach(p,.32,1)
 assert.ok(saveReach(p,.1,1)<reach)
 for(const key of ['reflex','dive','position'])assert.ok(saveReach({...p,s:{...p.s,[key]:95}},.32,1)>reach)
 assert.ok(saveReach(p,.32,2.4)<reach)
})
test('Defesas em jogo e cabeçadas após cobranças reais',()=>{
 const found=new Set()
 for(let n=0;n<40;n++){
  const {teams,seed}=fixture(n)
  let delivery,penalty=false
  const r=play(...teams,seed,{onFrame:({ball})=>assert.ok(Number.isFinite(ball.z)&&ball.z>=0)})
  for(const e of r.events){
   if(e.type==='penalty')penalty=true
   if(e.type==='save'&&!penalty)found.add('save')
   if(['freeKick','corner'].includes(e.type))delivery=e.type
   if(e.type==='header'&&delivery)found.add(delivery)
   if(e.type==='passMiss')delivery=null
  }
  if(found.size===3)break
 }
 assert.deepEqual(found,new Set(['save','corner','freeKick']))
})

test('Chute forte limita a extensão sem tirar a cobertura central do goleiro',()=>{
 const p=make()
 const normal=saveReach(p,.5,1,15),fast=saveReach(p,.5,1,25)
 assert.ok(normal>fast&&fast>=.6)
 assert.equal(saveReach(p,.1,1,25),saveReach(p,.1,1,15))
 assert.ok(saveReach({...p,vy:4},.5,1,25)<fast)
 assert.equal(saveReach(p,.5,1,40),fast)
})

test('A saída antecipa o marcador que fecha a linha durante o passe',()=>{
 const a={x:5,y:34},b={x:23,y:34},marker={x:14,y:37,vx:0,vy:-6}
 assert.equal(gap(a,b,[marker]),3)
 assert.equal(gap(a,b,[marker],1),0)
 assert.equal(gap(b,a,[marker],1),0)
 assert.equal(gap(a,b,[{...marker,vy:6}],1),6)
})

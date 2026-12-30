import test from 'node:test'
import assert from 'node:assert/strict'
import {artFinder} from './card-art.js'
import {portraitNames,POSTERS,SHIRTS,playerPrefix} from '../tv/club/model.js'

const catalog=Object.entries(portraitNames).flatMap(([club,names])=>names.map((name,i)=>({
 id:playerPrefix(club)+i,name,row:POSTERS[club][0],column:POSTERS[club][1].indexOf(SHIRTS[club][i])})))
const find=artFinder(catalog)
const face=name=>catalog.find(a=>a.name===name)

test('todas as 143 cartas têm foto e cada uma encontra a própria',()=>{
 assert.equal(catalog.length,143)
 for(const a of catalog)assert.equal(find({id:'qualquer',name:a.name})?.id,a.id,a.name)
})
test('maiúsculas, acentos, espaços e uma letra trocada não perdem a foto',()=>{
 for(const [read,name] of [['MAGALI','Magali'],['monica','Mônica'],['Chico  Bento','Chico Bento'],['Sakuretsu Armour','Sakuretsu Armor'],['Zinédine Zidane','Zinedine Zidane'],['PICA SÔNICA','Pica-Sônica']])
  assert.equal(find({id:'x',name:read})?.id,face(name).id,read)
})
test('trocar o nome por outro personagem conhecido troca a foto',()=>{
 assert.equal(find({id:face('Magali').id,name:'Cebolinha'}).name,'Cebolinha')
})
test('nome desconhecido mantém a foto da vaga e só atleta sem carta fica sem foto',()=>{
 assert.equal(find({id:face('Magali').id,name:'Fulano de Tal'}).name,'Magali')
 assert.equal(find({id:'CUSTOM-1',name:'Fulano de Tal'}),null)
 assert.equal(find(null),null)
})

import {readFileSync} from 'node:fs'
import {faceStyle} from '../tv/public/limoeiro.js'
test('Luka e o catálogo inteiro têm uma imagem local mesmo com a foto remota fora do ar',()=>{
 for(const name of ['Luka Podric','Luka Podríc','Luka Podrić']){
  const {row,column}=find.named(name)
  assert.deepEqual([row,column],[10,4])
 }
 for(const {row,column} of catalog){
  const bytes=readFileSync(new URL(`../tv/public/cartas/${row}-${column}.webp`,import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  const style=faceStyle('/club/photo/test',[column,row])
  assert.ok(style.backgroundImage.endsWith('/'+row+'-'+column+'.webp")'))
 }
})

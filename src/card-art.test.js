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

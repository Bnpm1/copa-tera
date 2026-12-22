import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {goalPhrase,goalOrder} from './goal-phrases.js'

const app=readFileSync(new URL('../../src/App.jsx',import.meta.url),'utf8')
const raw=app.slice(app.indexOf('const RAW = ['),app.indexOf('\n];',app.indexOf('const RAW = [')))
const roster=raw.split('\n').slice(1).flatMap(line=>line.slice(line.lastIndexOf(", '")+3).replace(/'\],?$/,'').split(/^'|','/).at(-1).split('|')).map(x=>x.replace(/^.*'/,'').split(':'))

test('todo atleta do elenco oficial tem uma frase curta e estável',()=>{
 assert.equal(roster.length,143)
 for(const [name,pos] of roster){
  const phrase=goalPhrase(name,pos)
  assert.ok(phrase.length>5&&phrase.length<=52,name+': '+phrase)
  assert.ok(!phrase.includes('{'),phrase)
  assert.equal(phrase,goalPhrase(name,pos))
 }
})
test('acentos e maiúsculas não mudam a frase',()=>{
 assert.equal(goalPhrase('MÔNICA','CA'),goalPhrase('monica','CA'))
 assert.equal(goalPhrase('Chico Bento','VOL'),'Colheu o gol no pé, sô!')
})
test('nomes novos recebem frase pela palavra ou pela posição',()=>{
 assert.match(goalPhrase('Dragão Azul','ATA'),/fogo|fome/)
 assert.match(goalPhrase('Fulano de Tal Pereira','GOL'),/Fulano de/)
 assert.ok(goalPhrase('','CA'))
 assert.ok(goalPhrase('constructor','CA').includes('constructor'))
})
test('os gols seguintes comentam a sequência',()=>{
 assert.equal(goalPhrase('Goku','MC',2),'Goku de novo!')
 assert.equal(goalPhrase('Goku','MC',3),'Hat-trick de Goku!')
 assert.equal(goalOrder(1),'');assert.equal(goalOrder(2),'2º gol no jogo')
})

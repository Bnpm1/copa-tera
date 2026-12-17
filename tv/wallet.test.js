import assert from 'node:assert/strict'
import {createBook} from './wallet.js'
const a={},b={},owner={},room={owner,viewers:new Set([a,b])}
const book=createBook(room,(socket,msg)=>{socket.last=structuredClone(msg)})
const game={key:'game',state:'next',names:['A','B'],markets:[{market:'qualify',title:'Vencedor',choices:[{pick:'A',label:'B',odds:2}]}]}
book.update({games:[game]})
const login=(ws,nick,t)=>book.request(ws,{type:'profile',nick,token:t.repeat(64)})
login(a,'Bruno','a');login(b,'BRUNO','b')
assert.equal(b.last.type,'walletError')
login(b,'Alex','b')
const buy=(id,stake,odds=2,keys=['game'])=>book.request(a,{type:'bet',id:id.repeat(64),stake,legs:keys.map(game=>({game,market:'qualify',pick:'A',odds}))})
for(const v of [-1,0,201,1.2]){buy('1',v);assert.equal(a.last.type,'walletError')}
buy('1',5,99);assert.equal(a.last.type,'walletError')
buy('1',50);assert.equal(a.last.user.balance,150)
login(a,'Outra conta','d');assert.equal(a.last.type,'walletError')
login(a,'Novo apelido','a');assert.equal(a.last.user.nick,'Bruno');assert.equal(a.last.user.balance,150)
const reloaded={};room.viewers.add(reloaded)
login(reloaded,'Bruno','a');assert.equal(reloaded.last.user.balance,150)
buy('1',50);assert.equal(a.last.type,'walletError')
game.state='live';book.update({games:[game]});buy('2',10);assert.equal(a.last.type,'walletError')
Object.assign(game,{state:'done',score:[1,1],win:1})
book.update({games:[game]});book.update({games:[game]})
assert.equal(a.last.user.balance,250);assert.equal(b.last.user.balance,200)
const g={...game,key:'two',state:'next'},h={...g,key:'three'}
book.update({games:[g,h]});buy('3',25,2,['two','three'])
assert.equal(a.last.user.balance,225)
book.update({games:[{...g,state:'done'}]})
assert.equal(a.last.user.balance,275)
buy('4',5);assert.equal(a.last.type,'walletError')
console.log('OK · perfis isolados, saldo, odds, repetição, encerramento, classificação, múltipla e anulação')

import assert from 'node:assert/strict'
import { validMembership, inSession } from '../club/access.js'
import { differences,filterHistory } from '../club/exchange.js'
const admin={role:'admin',club:null,since:12}
const pres={role:'president',club:'TTS',since:12}
assert(validMembership(pres,12,false))
assert(validMembership(admin,12,true))
const legacy={role:"admin",since:12}
assert(validMembership(legacy,12,false,true))
assert(!validMembership(legacy,12,false))
assert(!validMembership(pres,12,false,true))
for(const row of [null,{}, {...pres,club:'XXX'}, {...admin,club:'TTS'}, {...pres,since:'11'}])
  assert(!validMembership(row,13,false))
assert(!validMembership(pres,11,false))
assert(!validMembership(pres,12,true))
assert(!validMembership(admin,null,true))
let active=true
const reply=inSession(()=>active,async()=>42)
active=false
await assert.rejects(reply,/conta mudou/)
let called=false
await assert.rejects(inSession(()=>active,async()=>{called=true}),/conta mudou/)
assert(!called)
const rows=[
 {from:'KMK',to:'TTS',names:['Íris','Sol'],status:'accept'},
 {from:'PAR',to:'LIM',names:['Lua','Íris'],status:'reject'},
]
const clubs=[{id:'PAR',name:'Paranauê'}]
assert.deepEqual(filterHistory(rows,clubs,'TTS','IRIS','',true),[rows[0]])
assert.deepEqual(filterHistory(rows,clubs,'TTS','paranaue','reject',false),[rows[1]])
assert.deepEqual(filterHistory(rows,clubs,'TTS','TTS','reject',false),[])
assert.deepEqual(differences([['a','A'],['b','B']],{detail:[51,62]},{detail:[52,59]}),[{name:'B',delta:-3},{name:'A',delta:1}])
console.log('Rejeição de vínculo inválido, revogação, conta trocada, consulta histórica por clube e diferenças OK')

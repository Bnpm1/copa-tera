import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync,scryptSync} from 'node:crypto'
import {pack,unpack} from './firebase.js'
import {derive} from './derive.js'
import {change} from '../club/state.js'
import {ids,portraitNames,playerPrefix,TACTICS,DETAIL_KEYS} from '../club/model.js'
import {Studio} from './worker.js'

test('Senhas existentes e tipos do Firestore',async()=>{
  assert.deepEqual(await derive('abc123','salt',32),scryptSync('abc123','salt',32))
  const data={photo:Buffer.from('abc'),list:[null,true,1.2,-3,'á',{}]}
  assert.deepEqual(unpack(pack(data)),data)
})

test('Placar autenticado, auditoria, conflito e revogação sem acessar produção',async t=>{
  const key=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({format:'pem',type:'pkcs8'})
  Object.assign(process.env,{TERA_ACCOUNT:JSON.stringify({project_id:'test',client_email:'test',private_key:key}),
    TERA_PROJECT:'test',TERA_WEB_KEY:'key',TERA_APP_ID:'test'})
  const admin={role:'admin',club:null,since:1}
  const clubs=ids.map(id=>({id,name:'Clube '+id,creator:'P',coach:'T',formation:'4-3-3',color:'#112233',bg:'#445566',
    players:TACTICS['4-3-3'].map(([pos],i)=>({id:playerPrefix(id)+i,name:portraitNames[id][i],pos,detail:DETAIL_KEYS.map(()=>60)}))}))
  const initial=change(null,{action:'seed',clubs},admin).state
  const report={edition:99,table:[],ranking:[],games:[{names:clubs.slice(0,2).map(c=>c.name)}]}
  const state=change(initial,{action:'start',version:initial.version,report},admin).state
  const cmd={action:'report',version:state.version,run:state.run,report:structuredClone(report)}
  cmd.report.games[0].score=[2,1]
  let current=pack({data:JSON.stringify(state)}).mapValue.fields,validSince=1,commits=0
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(url.startsWith('https://identitytoolkit.'))return Response.json({users:[{localId:'admin',validSince}]})
    if(url.startsWith('https://oauth2.'))return Response.json({access_token:'test',expires_in:3600})
    const input=JSON.parse(options.body)
    if(url.endsWith(':beginTransaction'))return Response.json({transaction:'txn'})
    if(url.endsWith(':batchGet'))return Response.json(input.documents.map(name=>({found:{
      name,fields:name.endsWith('teraMembers/admin')?pack(admin).mapValue.fields:current
    }})))
    if(url.endsWith(':commit')){
      assert.equal(input.transaction,'txn')
      assert.match(input.writes[1].update.name,/teraAudit/)
      current=input.writes[0].update.fields
      commits++
    }
    return Response.json({})
  })
  const studio=new Studio({},process.env)
  const token='x.'+Buffer.from(JSON.stringify({sub:'admin',auth_time:2,exp:4000000000,aud:'test',iss:'https://securetoken.google.com/test'})).toString('base64url')+'.x'
  const submit=()=>studio.fetch(new Request('https://copa-tera.pages.dev/api/club/action',{
    method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify(cmd)}))
  assert.equal((await submit()).status,200)
  assert.deepEqual(JSON.parse(current.data.stringValue).report.games[0].score,[2,1])
  assert.equal((await submit()).status,409)
  validSince=3
  assert.equal((await submit()).status,401)
  assert.equal(commits,1)
})

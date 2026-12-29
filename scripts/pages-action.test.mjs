import {test} from 'node:test'
import assert from 'node:assert/strict'
import {onRequest} from '../functions/club/action.js'
const origin='https://copa-tera.pages.dev'
const body=JSON.stringify({action:'usage'})
const post=(overrides={})=>onRequest({request:new Request(origin+'/club/action',{
 method:'POST',body,headers:{'Content-Type':'application/json',Authorization:'Bearer test',Origin:origin,...overrides}
})})
test('Pages rejeita origem, tipo, tamanho e sessão ausente antes do Render',async t=>{
 const fetch=t.mock.method(globalThis,'fetch',()=>assert.fail('não encaminhar'))
 for(const [headers,status] of [[{Origin:'https://example.org'},403],[{Authorization:''},401],[{'Content-Type':'text/html'},415],[{'Content-Length':'920001'},413]])
  assert.equal((await post(headers)).status,status)
 assert.equal(fetch.mock.callCount(),0)
})
test('POST único preserva resposta do Render e não repete falhas',async t=>{
 const fetch=t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'https://tera-tv-tfy4.onrender.com/club/action')
  assert.equal(options.headers.Authorization,'Bearer test')
  assert.equal(options.headers.Origin,origin)
  assert.equal(options.redirect,'manual')
  assert.equal(await new Response(options.body).text(),body)
  return Response.json({error:'versão'},{status:409})
 })
 const result=await post()
 assert.equal(result.status,409)
 assert.equal(result.headers.get('Cache-Control'),'no-store')
 assert.equal((await result.json()).error,'versão')
 fetch.mock.mockImplementation(async()=>{throw Error('offline')})
 assert.equal((await post()).status,502)
 assert.equal(fetch.mock.callCount(),2)
})

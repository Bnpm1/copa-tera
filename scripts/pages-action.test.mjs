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
test('Importação Gemini e consulta passam pelo Pages uma vez por ação',async t=>{
 const requests=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(url,'https://tera-tv-tfy4.onrender.com/club/action')
  assert.equal(init.headers.Authorization,'Bearer test')
  requests.push(await new Response(init.body).json())
  return Response.json({ok:true})
 })
 const cmds=[{action:'image',image:'teste'},{action:'imageWait'},{action:'imageCancel'}]
 for(const cmd of cmds){
  const res=await onRequest({request:new Request(origin+'/club/action',{method:'POST',body:JSON.stringify(cmd),
   headers:{'Content-Type':'application/json',Authorization:'Bearer test',Origin:origin}})})
  assert.equal(res.status,200)
 }
 assert.deepEqual(requests,cmds)
})
test('Fotos do Pages só encaminham identificadores válidos e não repassam cookies',async t=>{
 const {onRequest:photo}=await import('../functions/club/photo/[id].js')
 const id='a'.repeat(32)
 const request=new Request(origin+'/club/photo/'+id,{headers:{Cookie:'session=test'}})
 const upstream=t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(url,'https://tera-tv-tfy4.onrender.com/club/photo/'+id)
  assert.deepEqual(init,{redirect:'manual',headers:{'X-PI-Proxy':'test-proxy'}})
  return new Response('webp',{headers:{'Content-Type':'image/webp'}})
 })
 assert.equal((await photo({request,params:{id:'invalid'}})).status,404)
 assert.equal((await photo({env:{PI_PROXY:'test-proxy'},request,params:{id}})).status,200)
 assert.equal(upstream.mock.callCount(),1)
})

test('Nova origem da organização e TV separada', async t=>{
 const site='https://projeto-faculdade.pages.dev'
 const viewer='https://projeto-faculdade2.pages.dev'
 const relay=(url,Origin)=>onRequest({request:new Request(url+'/club/action',{
   method:'POST',body,headers:{'Content-Type':'application/json',Authorization:'Bearer test',Origin}
 })})
 const fetch=t.mock.method(globalThis,'fetch',async(_,options)=>{
   assert.equal(options.headers.Origin,site)
   return Response.json({enabled:true})
 })
 assert.equal((await relay(site,site)).status,200)
 assert.equal((await relay(site,viewer)).status,403)
 assert.equal((await relay(viewer,viewer)).status,403)
 assert.equal(fetch.mock.callCount(),1)
})

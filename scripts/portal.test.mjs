import {test} from 'node:test'
import assert from 'node:assert/strict'
import {onRequest} from '../functions/_middleware.js'
import edge from '../tv/cloud/pages.js'

const origin='https://site.test'
const env={PI_USER:'teste',PI_PIN:'012345',PI_SECRET:crypto.randomUUID()}
const next=()=>new Response('interno')
const req=(path,headers={})=>new Request(origin+path,{headers})
function login(pin,ip,source=origin) {
  const body=new URLSearchParams({user:'teste',pin}).toString()
  const request=new Request(origin+'/__pi',{method:'POST',body,
    headers:{Origin:source,'Content-Length':String(body.length),'Content-Type':'application/x-www-form-urlencoded','CF-Connecting-IP':ip}})
  return onRequest({env,request,next})
}

test('bloqueia rotas, arquivos e APIs nos dois modos de publicação',async()=>{
  for(const path of ['/','/integra/','/tv/?convite=1','/assets/app.js','/live','/api/live','/club/action']){
    const request=req(path)
    assert.equal((await onRequest({env,request,next})).status,401)
    assert.equal((await edge.fetch(request,env)).status,401)
  }
  const request=req('/integra/',{Accept:'text/html'})
  assert.match(await (await onRequest({env,request,next})).text(),/Projeto Integrador/)
  assert.equal((await edge.fetch(request,{})).status,503)
})

test('sessão assinada libera os três sites e deixa de valer após troca da senha',async()=>{
  const result=await login(env.PI_PIN,'a')
  assert.equal(result.status,204)
  const cookie=result.headers.get('Set-Cookie')
  assert.match(cookie,/HttpOnly; SameSite=Lax; Secure/)
  const Cookie=cookie.split(';')[0]
  for(const path of ['/','/tv/','/integra/']){
    const request=req(path,{Cookie})
    assert.equal(await (await onRequest({env,request,next})).text(),'interno')
    assert.equal(await (await edge.fetch(request,{...env,ASSETS:{fetch:next}})).text(),'interno')
    assert.equal((await edge.fetch(request,{...env,PI_PIN:'987654'})).status,401)
  }
  assert.equal((await edge.fetch(req('/',{Cookie:Cookie+'a'}),env)).status,401)
})

test('rejeita outra origem e limita tentativas por IP',async()=>{
  assert.equal((await login(env.PI_PIN,'b','https://outro.test')).status,403)
  for(let i=0;i<5;i++)assert.equal((await login('000000','b')).status,401)
  assert.equal((await login(env.PI_PIN,'b')).status,429)
  assert.equal((await login(env.PI_PIN,'c')).status,204)
})

test('atalho antigo leva ao portal neutro e mantém parâmetros',async()=>{
  for (const path of ['/club','/club/','/club/index.html']) {
    const redirect=await edge.fetch(req(path+'?x=1'),env)
    assert.equal(redirect.headers.get('Location'),origin+'/integra/?x=1')
  }
  for (const path of ['/','/integra/','/tv/']) {
    const html=await (await edge.fetch(req(path,{Accept:'text/html'}),env)).text()
    assert.doesNotMatch(html,/copa|tera|club|futebol/i)
    assert.match(html,/Projeto Integrador/)
  }
})

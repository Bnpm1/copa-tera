import assert from 'node:assert/strict'
import WebSocket from 'ws'
import {once} from 'node:events'
import {randomBytes,createHash} from 'node:crypto'
const origin=new URL(process.argv[2]).origin
const api=origin+'/api'
const timer=setTimeout(()=>{throw Error('Tempo esgotado')},20000)
assert.equal((await fetch(api+'/healthz')).status,401)
const login=await fetch(origin+'/__pi',{
  method:'POST',headers:{Origin:origin},redirect:'manual',
  body:new URLSearchParams({user:process.env.PI_USER,pin:process.env.PI_PIN})
})
assert.equal(login.status,204,'Confira os secrets do portal acadêmico')
const Cookie=login.headers.get('set-cookie').split(';')[0]
const authenticated=(path,init={})=>fetch(api+path,{...init,headers:{...init.headers,Cookie},redirect:'manual'})
assert.equal(await (await authenticated('/healthz')).text(),'ok')
const config=await (await authenticated('/club/config')).json()
assert.ok(config.projectId && config.apiKey && config.appId && !config.demo)
assert.equal((await authenticated('/club/action',{method:'POST',headers:{Origin:origin}})).status,401)
assert.equal((await authenticated('/club/action',{method:'POST',headers:{Origin:'https://example.invalid'}})).status,403)
const secret=randomBytes(32).toString('hex')
const ws=new WebSocket(api.replace(/^http/,'ws')+'/live',{origin,headers:{Cookie}})
await once(ws,'open')
ws.send(JSON.stringify({type:'host',secret}))
const [frame]=await Promise.race([once(ws,'message'),once(ws,'close').then(([code])=>{throw Error('Canal fechado '+code)})])
const ready=JSON.parse(frame)
assert.equal(ready.type,'ready')
assert.equal(ready.id,createHash('sha256').update(secret).digest('hex'))
ws.close()
await once(ws,'close')
clearTimeout(timer)
console.log('Configuração, controle de origem, autenticação obrigatória e abertura de canal OK')

// Local Chromium + Firebase emulators. All provider responses are synthetic.
import { createServer } from 'node:http'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { demo, db } from '../tv/club/service.js'
import { clubHTTP } from '../tv/club/http.js'
assert(demo && !process.env.TERA_ACCOUNT)
const base='http://127.0.0.1:4173'
const local='http://127.0.0.1:8899/club/'
assert((await fetch(local+'config',{headers:{Origin:base}}).then(r=>r.json())).demo)
const [admin,president]=readFileSync(process.argv[2],'utf8').trim().split('\n').map(line=>JSON.parse(line))
const usage=db.doc('teraUsage/images')
const saved=(await usage.get()).data()
const requests=[]
const original=globalThis.fetch
process.env.GEMINI_API_KEY='demo'
process.env.TERA_FREE_AI='1'
globalThis.fetch=async(url,options)=>{
  if(new URL(url).hostname==='127.0.0.1')return original(url,options)
  assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com')
  requests.push(Date.now())
  const text=JSON.stringify({players:[{name:'Teste',pos:'GOL',uncertain:true}]})
  return Response.json({candidates:[{content:{parts:[{text}]}}]})
}
const server=createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin',base)
  clubHTTP(req,res,'/club/action')
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const button=(p,name)=>p.getByRole('button',{name,exact:true})
async function open(user,width){
  const p=await browser.newPage({viewport:{width,height:800}})
  await p.route(local+'action',r=>r.continue({url:'http://127.0.0.1:'+server.address().port+'/club/action'}))
  await p.goto(base+'/club/')
  await p.fill('[name=login]',user.login)
  await p.fill('[name=password]',user.password)
  await p.press('[name=password]','Enter')
  await p.locator('nav button').nth(2).click()
  return p
}
try {
  const [a,b]=await Promise.all([open(admin,360),open(president,1280)])
  await usage.delete()
  await button(b,'Consultar cota').click()
  await b.getByText(/Sua reserva está disponível/).waitFor()
  await a.getByLabel('Imagem do elenco').setInputFiles([0,1,2].map(i=>'avaliacao-teraclub/permissoes/parte'+i+'.jpg'))
  const scan=()=>button(a,'Ler imagem').click()
  await scan()
  await a.getByText(/1\/3 pessoais/).waitFor()
  await a.getByText(/4\/5 extras/).waitFor()
  await a.getByText(/Renova em/).waitFor()
  await scan()
  await a.getByText(/Fila do Gemini/).waitFor()
  assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.SHOTS)await a.locator('.reading-balance').screenshot({path:process.env.SHOTS+'/fila.png'})
  await button(a,'Sair da fila').click()
  await button(a,'Sair da fila').waitFor({state:'hidden'})
  assert.equal((await usage.get()).data().total,1)
  assert.equal((await usage.get()).data().queue.length,0)
  await scan()
  await a.getByText(/Fila do Gemini/).waitFor()
  await a.getByText(/2\/3 pessoais/).waitFor()
  assert.equal(requests.length,2)
  assert(requests[1]-requests[0]>=15000,'Intervalo insuficiente')
  await button(b,'Consultar cota').click()
  await b.getByText(/0\/3 pessoais · 2\/18/).waitFor()
  await b.getByText(/Sua reserva está disponível · 3\/5 extras/).waitFor()
  assert.equal((await usage.get()).data().queue.length,0)
  console.log('Chromium 360 e 1280 px · 3 imagens por leitura, cancelamento, retomada, reserva preservada e intervalo (ms)',requests[1]-requests[0])
} finally {
  await browser.close()
  server.close()
  if(saved)await usage.set(saved)
  else await usage.delete()
}

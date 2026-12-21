import {abrirCarreira} from './pc/carreira-local.mjs'
import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({server:{host:'127.0.0.1',hmr:false}})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const mode of process.argv.length>2?process.argv.slice(2):['rápido','pular','natural']){
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(20000)
  const button=name=>p.getByRole('button',{name,exact:true}).last()
  const click=name=>button(name).click()
  await abrirCarreira(p,server.resolvedUrls.local[0])
  await click('Amistoso')
  if(mode==='rápido'){
   await click('Resultado Rápido')
   await p.getByText('Simulando',{exact:false}).first().waitFor({state:'hidden'})
  }else{
   await click('Rodar Jogo Ao Vivo')
   await click('Pular')
   await click('Velocidade 4 vezes')
   await click('Tela cheia')
   await p.waitForSelector('.stadium-view')
   if(mode==='pular')await click('Pular p/ Fim')
   await p.getByText(/TRANSMISSÃO ENCERRADA/).first().waitFor({state:'attached',timeout:360000})
   await p.waitForTimeout(500)
   assert.equal(await p.evaluate(()=>!!(document.fullscreenElement||document.querySelector('.stadium-view'))),false,'Tela cheia impede acesso ao menu')
  }
  await click('Liga Tera')
  await p.waitForSelector('[data-series=D]')
  await click('Copa tradicional')
  await click('Criar campeonato')
  await click('Sortear preliminar')
  await click('Criar campeonato')
  await button('Rodar Jogo Ao Vivo').waitFor()
  await click('Resultado Rápido')
  await p.waitForFunction(()=>!document.querySelector('.modes button').disabled)
  assert.deepEqual(errors,[])
  console.log(mode,'OK Liga, Copa, primeira partida')
  await p.close()
 }
}finally{await browser.close();await server.close()}

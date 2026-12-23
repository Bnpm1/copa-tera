import {abrirCarreira,observarMotor,pularEmTelaCheia} from './carreira-local.mjs'
import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await preview({build:{outDir:process.env.PC_DIST||'dist'},preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const mode of process.argv.length>2?process.argv.slice(2):['rápido','pular','natural']){
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(mode,e.message.slice(0,180))})
  await observarMotor(p,mode)
  p.setDefaultTimeout(60000)
  const button=name=>p.getByRole('button',{name,exact:true}).last()
  const click=async name=>{await button(name).click();console.log(mode,name)}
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
   if(mode==='pular')await pularEmTelaCheia(p,click)
   await p.getByText(/TRANSMISSÃO ENCERRADA/).first().waitFor({state:'attached',timeout:360000})
   await p.waitForTimeout(500)
   assert.equal(await p.evaluate(()=>!!(document.fullscreenElement||document.querySelector('.stadium-view'))),false,'Tela cheia impede acesso ao menu')
  }
  const panel=p.getByRole('region',{name:'Depois do amistoso'})
  await panel.waitFor({state:'visible'})
  for(const [width,height] of [[360,800],[390,844],[911,512],[1024,768],[1093,614],[1280,720],[1280,800],[1366,768],[1440,900],[1536,864],[1920,1080]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   assert.ok(await panel.evaluate(el=>Array.from(el.querySelectorAll('button')).every(b=>{
    const r=b.getBoundingClientRect()
    return !b.disabled&&r.left>=-1&&r.right<=innerWidth+1&&r.height>=43
   })),mode+' '+width)
  }
  await p.setViewportSize({width:1366,height:768})
  if(mode==='rápido'){
   await click('Montar Copa')
   await p.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).waitFor()
   await p.keyboard.press('Escape')
   await p.getByRole('dialog').waitFor({state:'detached'})
   await click('Amistoso')
   await click('Resultado Rápido')
   await panel.waitFor({state:'visible'})
  }
  await click('Abrir Liga Tera')
  await p.waitForSelector('[data-series=D]')
  await click('Copa tradicional')
  await p.locator('#format').selectOption('league')
  await click('Criar campeonato')
  await click('Criar campeonato')
  await button('Rodar Jogo Ao Vivo').waitFor()
  await click('Resultado Rápido')
  await p.waitForFunction(()=>!document.querySelector('.modes button').disabled)
  if(mode==='rápido'){
   await click('Amistoso')
   await click('Resultado Rápido')
   await click('Voltar à Copa')
   assert.equal(await p.getByRole('dialog').count(),0)
   await p.waitForSelector('.arena-duel')
  }
  assert.deepEqual(errors,[])
  console.log(mode,'OK Liga, Copa, primeira partida')
  await p.close()
 }
}finally{await browser.close();await server.close()}

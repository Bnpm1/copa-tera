import {abrirCarreira} from './carreira-local.mjs'
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({build:{outDir:process.env.PC_DIST||'dist'},preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.on('response',r=>{if(r.url().includes('assets/')&&r.status()>=400)errors.push(r.url())})
 const click=name=>p.getByRole('button',{name,exact:true}).last().click({timeout:15000})
 await abrirCarreira(p,server.resolvedUrls.local[0])
 const cdp=await p.context().newCDPSession(p)
 const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1024)}
 const nav=['Jogadores','Times','Mercado','Histórico','Almanaque','Impacto & Dados','Imprensa','Hall da Fama','Artilharia & Elencos','Campeonato']
 const memory=[]
 for(let j=0;j<4;j++){
  for(const name of nav){
   await click(name)
   await p.waitForFunction(()=>document.querySelector('main')?.innerText.trim().length>18,null,{timeout:8000})
   if(!j)console.log(name,await p.locator('main').innerText().then(s=>s.slice(0,25)))
  }
  memory.push(await heap())
 }
 console.log({memoryKiB:memory})
 await click('Configurações')
 await p.getByRole('dialog').getByText('Progresso e recuperação').waitFor()
 await p.keyboard.press('Escape')
 await click('Criar campeonato')
 await p.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
 await p.locator('.fixture-preview').first().click()
 await click('Pular')
 await p.waitForSelector('.pitch-wrap canvas')
 await click('Pular p/ Fim')
 await p.getByText(/TRANSMISSÃO ENCERRADA/).first().waitFor()
 assert.deepEqual(errors,[])
 console.log('worker, abertura, placar final OK')
}finally{await browser.close();await server.close()}

import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source=readFileSync('src/App.jsx','utf8')
const component=source.slice(source.indexOf('function ResultPages('),source.indexOf('\n}',source.indexOf('function GoalMix('))+2)
const {outputFiles}=await build({stdin:{loader:'jsx',resolveDir:process.cwd(),contents:`
 import React,{useState} from 'react'
 import {createRoot} from 'react-dom/client'
 ${component}
 const games=Array.from({length:15},(_,i)=>({round:i+1,result:{score:i===14?[2,0]:[1,1]}}))
 createRoot(document.querySelector('main')).render(<GoalMix games={games} title="Gols" names={g=>'Jogo '+g.round} open={g=>window.opened=g.round}/>)
`},write:false,bundle:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const width of [360,1366]){
  const page=await browser.newPage({viewport:{width,height:740}})
  await page.setContent('<body style="background:#080f1b;color:#fff"><main></main></body>')
  await page.addStyleTag({path:'src/index.css'})
  await page.addScriptTag({content:outputFiles[0].text})
  await page.locator('.imp-hist button:enabled').click()
  await page.locator('select').selectOption('1 × 1')
  for(let i=0;i<2;i++)await page.getByRole('button',{name:'Próxima'}).press('Enter')
  await page.getByText('13–14 de 14').waitFor()
  await page.getByText(/Jogo 14 /).click()
  assert.equal(await page.evaluate(()=>window.opened),14)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.screenshot({path:'retorno/placares-'+width+'.png'})
  await page.locator('select').selectOption('2 × 0')
  await page.getByText(/Jogo 15 /).click()
  assert.equal(await page.evaluate(()=>window.opened),15)
  console.log(width,'última página por teclado, seleção e troca de placar OK')
  await page.close()
 }
}finally{await browser.close()}

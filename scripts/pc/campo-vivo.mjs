// Run the same fixtures as the screen matrix, but interact with the new panels.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {readFileSync} from 'node:fs'
const exportsForTest='EMPTY,makeTournament,newLeague,simulate,sides,studioCup,studioInfo,studioReport,TACTICS,openingSlots,LiveShape,Bracket,Setup,Arena,Live,MatchPreview,ResultDetails,ArchiveReplay,PlayerCatalog,PlayerCard,TeamsEditor,Market,MatchHistory,Records,Impact,Press,Hall,Roster,TacticalPitch,SavePanel,Studio,Podium,Campaign,Standings,RoundDesk,LeagueRatings'
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{
 name:'campo-vivo',enforce:'pre',transform(s,id){
  if(id.endsWith('/src/App.jsx'))return s+'\nexport {'+exportsForTest+'};'
 }
}]})
let browser
try{
 await v.listen()
 const url=v.resolvedUrls.local[0]
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route(url,r=>r.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8').replace('/src/main.jsx','/scripts/pc/screens.jsx')}))
 await page.goto(url)
 await page.waitForFunction(()=>window.ready,null,{timeout:90000})
 const show=i=>page.evaluate(i=>run(i),i)
 const fit=async label=>{
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label)
  assert.deepEqual(errors,[])
 }
 for(const width of [1366,360]){
  await page.setViewportSize({width,height:800})
  await show(13)
  const offers=page.locator('.ft-shortlist button')
  await offers.first().click()
  await offers.nth(3).click()
  assert.equal(await page.locator('.cv-projection article').count(),2)
  await fit('projeção')
  await show(14)
  await page.locator('.cv-bins button').last().click()
  assert.equal(await page.locator('.cv-bins button').last().getAttribute('aria-pressed'),'true')
  await page.locator('.cv-bins button').first().click()
  await fit('histórico')
  await show(16)
  const choose=page.getByLabel('Comparar atleta 2')
  await choose.selectOption({index:2})
  assert.notEqual(await choose.inputValue(),await page.getByLabel('Comparar atleta 1').inputValue())
  await fit('comparação')
  await show(19)
  const input=page.getByLabel('Buscar no ranking')
  await input.fill('nenhum atleta com este nome')
  assert.equal(await page.locator('.face-rows>li,.stand>article').count(),0)
  await input.fill('')
  await fit('artilharia')
  await show(26)
  await page.locator('.ft-workbench select').first().selectOption({index:1})
  assert.equal(await page.locator('.cv-horizon b').count(),4)
  await fit('projeção da tabela')
  await show(27)
  assert.equal(await page.locator('.cv-calendar button').count(),38)
  await fit('rodadas')
  console.log(width,'projeção, histórico, comparação, busca, classificação e 38 rodadas OK')
 }
}finally{await browser?.close();await v.close()}

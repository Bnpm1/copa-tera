// Exercise the public controls on the same seeded fixtures as the 55-screen matrix.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>fs.readFileSync(name,'utf8')
const names=read('scripts/pc/temporada-cliente.mjs').match(/const exportsForTest='([^']+)'/)[1]
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{name:'impulso',enforce:'pre',transform(s,id){
 if(id.endsWith('/tv/public/viewer.js'))return s+read('scripts/pc/tv-fixture.txt')
 if(id.endsWith('/src/App.jsx'))return s+'\nexport {'+names+'};'
 if(id.endsWith('/scripts/pc/screens.jsx'))return s+'\nwindow.leagueScores=()=>JSON.stringify(lt.games.map(g=>g.result?.score))'
}}]})
let browser
try{
 await v.listen()
 const url=v.resolvedUrls.local[0]
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.route(url,r=>r.fulfill({contentType:'text/html',body:read('index.html').replace('/src/main.jsx','/scripts/pc/screens.jsx')}))
 await page.route(url+'tv/public/index.html',r=>r.fulfill({contentType:'text/html',body:read('tv/public/index.html').replaceAll('="/','="./')}))
 await page.goto(url)
 await page.waitForFunction(()=>window.ready)
 const packets=await page.evaluate(()=>window.packets)
 const screen=i=>page.evaluate(i=>window.run(i),i)
 const capture=async(name,width)=>{
  assert.deepEqual(errors,[])
  await page.screenshot({path:'impulso/'+name+'-'+width+'.png'})
  if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)){
   console.error(await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('body *')).filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>[e.tagName,e.id,e.className?.toString(),e.getBoundingClientRect().right])]))
   assert.fail(name)
  }
 }
 for(const width of [1366,360]){
  await page.setViewportSize({width,height:850})
  await screen(26)
  const before=await page.evaluate(()=>leagueScores())
  await page.getByLabel('Acompanhar clube').selectOption({index:1})
  await page.locator('.imp-league summary').click()
  await page.locator('.imp-league select').first().selectOption('5')
  await page.locator('.imp-league output').waitFor()
  assert.equal(await page.evaluate(()=>leagueScores()),before)
  await capture('projecao',width)
  await screen(15)
  await page.locator('.df-archive select').first().selectOption({index:0})
  if(await page.locator('.imp-archive').count())await page.locator('.imp-archive select').selectOption('against')
  await screen(16)
  await page.locator('.imp-box summary').first().click()
  await page.getByLabel('Indicador por setor').selectOption('a')
  await screen(14)
  await page.locator('.imp-hist button:enabled').first().click()
  await capture('placares',width)
  await page.locator('.imp-links button').first().click()
  await page.getByRole('dialog').first().waitFor()
  await page.keyboard.press('Escape')
  console.log(width,'projeção sem mutação, setores, placares e abertura da súmula OK')
 }
 await page.goto(url+'tv/public/index.html')
 await page.evaluate(async p=>{const tv=await import('/tv/public/viewer.js');await tv.prepare();tv.testView(43,p)},packets)
 if(await page.locator('#screen.compact').count())await page.locator('#fold').click()
 const player=page.getByLabel('Acompanhar em campo')
 assert.equal(await player.locator('option').count(),23)
 await player.selectOption('10')
 assert.equal(await page.getByLabel('Mapa do espectador').inputValue(),'11')
 assert.equal(await page.locator('#screen .tv-follow').evaluate(el=>getComputedStyle(el).display),'grid')
 await capture('tv',360)
 await player.selectOption('0')
 assert.deepEqual(errors,[])
 console.log('TV, 22 atletas, mapa combinado e retorno à bola OK')
}finally{await browser?.close();await v.close()}

import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent(readFileSync('comparacao.html','utf8'))
 console.log(await page.locator('tbody').first().innerText())
 await page.click('#toggle')
 await page.waitForFunction(()=>+document.querySelector('#seek').value>0)
 await page.click('#toggle')
 for(const i of [0,1,2]){
  await page.selectOption('#level',{index:i})
  await page.locator('#seek').press('End')
  const result=await page.locator('strong').allInnerTexts()
  console.log(result)
  assert.deepEqual(result,['v1','continuous'].map(name=>{
    const m=JSON.parse(readFileSync('lab/results/'+name+'.jsonl','utf8').split('\n')[[0,1,289][i]])
    return m.gf+' × '+m.ga
  }))
 }
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

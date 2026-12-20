const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage()
  await page.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
  await page.locator('nav').getByRole('button',{name:'Times',exact:true}).first().click()
  const select=page.getByLabel('Formação dos titulares')
  const choices=await select.locator('option').allTextContents()
  assert.equal(choices.length,17)
  for(const width of [1024,1366,1920,768,320]){
   await page.setViewportSize({width,height:850})
   for(const shape of choices){
    await select.selectOption(shape)
    await page.waitForTimeout(60)
    const bad=await page.locator('.ft-ticket').evaluateAll(cards=>{
     const rects=cards.map(c=>c.getBoundingClientRect())
     return [cards.length,cards.filter((c,i)=>{
      const r=rects[i]
      return c.scrollWidth>c.clientWidth+1||c.scrollHeight>c.clientHeight+1||r.left<0||r.right>innerWidth||rects.some((b,j)=>i!==j&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)
     }).map(c=>c.innerText)]
    })
    assert.deepEqual(bad,[11,[]],width+' '+shape+' '+JSON.stringify(bad))
   }
   if(width>=1024){
    await page.locator('.ft-field').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
    const points=await page.locator('.ft-ticket').evaluateAll(cards=>cards.map(c=>{
     const r=c.getBoundingClientRect()
     return [c.dataset.slot,r.top,r.bottom,document.querySelector('.tera-header').getBoundingClientRect().bottom]
    }))
    assert.ok(points.every(([,top,bottom,header])=>top>=header&&bottom<=850),JSON.stringify(points))
    const y=pos=>points.find(p=>p[0]===pos)[1]
    assert.ok(y('GOL')>y('ZAG')&&y('ZAG')>y('LD')&&y('LD')>y('VOL')&&y('VOL')>y('ME')&&y('ME')>y('CA'))
    if(width===1366&&process.env.SHOTS)await page.locator('.ft-field').screenshot({path:process.env.SHOTS+'/formation.png'})
   }
  }
  assert.equal(await page.locator('.ft-save').evaluate(el=>getComputedStyle(el).position),'static')
  const card=page.locator('.ft-ticket').first()
  const player=await card.locator('.player-foil > b').textContent()
  await card.click()
  await page.getByRole('dialog').getByText(player,{exact:true}).first().waitFor()
  console.log('85 formações e larguras, ficha OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

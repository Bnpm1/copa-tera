const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',d=>d.accept())
  await page.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
  await page.locator('nav').getByRole('button',{name:'Times',exact:true}).first().click()
  const cards=page.locator('.ft-ticket')
  const keys='IJU XPP CFC GDF TTS SLF MBJ KMK JRF PAR MLB REU'.split(' ')
  for(const width of [1366,1024,1920,768]){
   await page.setViewportSize({width,height:850})
   for(const [row,id] of keys.entries()){
    await page.locator('.crest-row [data-id="'+id+'"]').click()
    await page.locator('[data-club="'+id+'"] .ft-photo').first().waitFor()
    const data=await cards.evaluateAll(cs=>cs.map(c=>{
     const r=c.getBoundingClientRect(),img=c.querySelector('i')
     return {name:c.querySelector('.player-foil>b').textContent,photo:img?.dataset.portrait,
      bad:c.scrollWidth>c.clientWidth+1||c.scrollHeight>c.clientHeight+1||r.left<0||r.right>innerWidth||cs.some(q=>{
       const b=q.getBoundingClientRect()
       return q!==c&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top
      })}
    }))
    assert.deepEqual(data.map(x=>x.photo).sort(),Array.from({length:11},(_,i)=>(id==='XPP'?13:row)+'-'+i).sort(),id)
    assert.deepEqual(data.filter(x=>x.bad),[],width+' '+id)
    if(width===1366){
     if(process.env.SHOTS)await page.locator('.ft-field').screenshot({path:process.env.SHOTS+'/'+id+'.png'})
     await cards.first().click()
     const dialog=page.getByRole('dialog')
     await dialog.getByText(data[0].name,{exact:true}).first().waitFor()
     await dialog.locator('[data-portrait="'+data[0].photo+'"]').first().waitFor()
     await page.keyboard.press('Escape')
     await dialog.waitFor({state:'hidden'})
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log('132 retratos, 4 larguras e 12 fichas OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

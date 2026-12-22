// Run against Vite with Playwright browsers installed. Two RAF callbacks approximate the next paint.
const {chromium,firefox,webkit}=require('playwright')
;(async()=>{
 for(const engine of [chromium,firefox,webkit]){
  let browser
  try{
   browser=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM_PATH}:{})
   for(const width of [1024,1366,1920]){
    const page=await browser.newPage({viewport:{width,height:width===1920?1080:768}})
    await page.addInitScript(()=>{
     let last
     window.intervals=[]
     function tick(now){if(last)window.intervals.push(now-last);last=now;requestAnimationFrame(tick)}
     requestAnimationFrame(tick)
    })
    await page.goto(process.env.COPA_URL||'http://127.0.0.1:5173/')
    await page.locator('nav').first().waitFor()
    const metrics=await page.evaluate(async()=>{
     const start=performance.now(),times={}
     for(const item of ['Times','Mercado','Histórico','Campeonato']){
      const find=()=>[...document.querySelectorAll('nav button')].find(b=>b.textContent.trim()===item)
      if(!find()?.offsetWidth){const menu=document.querySelector('.nav-menu');(menu.offsetWidth?menu:find().closest('.nav-group').querySelector('.nav-label')).click();await new Promise(requestAnimationFrame)}
      const at=performance.now()
      find().click()
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      times[item]=[performance.now()-at,document.documentElement.scrollWidth-innerWidth]
     }
     return {start,times,intervals:intervals.length,missed60Hz:intervals.reduce((s,t)=>s+Math.max(0,Math.round(t*60/1000)-1),0)}
    })
    console.log(JSON.stringify({browser:engine.name(),width,...metrics}))
    await page.close()
   }
  }catch(error){console.error(engine.name(),error.message.split('\n')[0]);process.exitCode=1}
  finally{await browser?.close()}
 }
})()

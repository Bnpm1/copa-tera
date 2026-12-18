// Local-only test hooks are injected by Playwright into an isolated page.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const host=await browser.newPage(),viewer=await browser.newPage()
  const expose=(page,url,extra)=>page.route(url,async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:(await response.text())+'\n'+extra})
  })
  await expose(host,'**/src/App.jsx*',`
    const clubs=EMPTY().teams
    window.shapes=Object.keys(TACTICS)
    window.preview=(formation)=>{
     const home={...clubs[0],formation},away=clubs[1]
     window.mount.render(React.createElement(MatchPreview,{key:formation,home,away}))
     return {id:home.id,name:home.name,formation,players:openingSlots(home).map(z=>({...z,name:z.player.name,ovr:z.player.ovr}))}
    }`)
  await expose(viewer,'**/viewer.js*','window.testOpening=opening')
  await host.route('**/src/main.jsx*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+'\nconst fixture=document.createElement("section");document.body.prepend(fixture);window.mount=createRoot(fixture)'})
  })
  await host.goto('http://127.0.0.1:5173/')
  await viewer.goto('http://127.0.0.1:8899/')
  const shapes=await host.evaluate(()=>window.shapes)
  assert.equal(shapes.length,17)
  for(const shape of shapes){
   const team=await host.evaluate(f=>window.preview(f),shape)
   await host.getByText('Apresentar titulares',{exact:true}).first().click()
   const counts=[1,...shape.split(' ')[0].split('-').map(Number)]
   const expected=counts.map((_,i)=>counts.slice(0,i+1).reduce((n,v)=>n+v,0)).concat(11)
   const buttons=host.locator('.wave-rail button')
   assert.equal(await buttons.count(),expected.length)
   for(const [wave,total] of expected.entries()){
    await buttons.nth(wave).click()
    await viewer.evaluate(d=>window.testOpening(d),{teams:[team,team],intro:true,introWave:wave,match:shape})
    for(const p of [host,viewer]){
     const result=await p.evaluate(()=>[document.querySelectorAll('.wave-ticket[aria-hidden=false]').length,document.querySelector('.wave-links').parentNode.closest('[data-complete]').dataset.complete])
     assert.deepEqual(result,[total,String(wave===expected.length-1)],shape+' '+wave)
    }
   }
   console.log(shape,expected.join('/'))
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

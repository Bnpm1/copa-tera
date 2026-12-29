import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const host=await preview({preview:{host:'127.0.0.1',port:4196,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'})
try {
 for(const width of [320,390,844]){
  const p=await browser.newPage({viewport:{width,height:width===844?390:844}})
  await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4196/')?r.continue():r.abort())
  await p.goto('http://127.0.0.1:4196/tv/')
  const tv=await p.evaluate(async()=>{
   await document.fonts.ready
   document.querySelector('#status').textContent='CONECTANDO'
   document.querySelector('#audience').textContent='15 assistindo'
   const status=document.querySelector('#status')
   return {width:document.documentElement.scrollWidth,font:parseFloat(getComputedStyle(status).fontSize),
    score:document.querySelector('#score').getAttribute('aria-live')}
  })
  console.log(width,tv)
  assert.ok(tv.width<=width && tv.font>=12 && tv.score==='polite')
  await p.goto('http://127.0.0.1:4196/club/')
  const contrast=await p.evaluate(async()=>{
   await document.fonts.ready
   const probe=document.createElement('div')
   probe.className='club'
   probe.innerHTML='<main><details open class="field-list"><summary>Escalação</summary><button aria-pressed="true">#9<span>Atacante</span><b>75</b></button></details></main>'
   document.body.append(probe)
   const b=probe.querySelector('button')
   b.focus()
   function ratio(el){
    const channels=c=>c.match(/[\d.]+/g).map(Number)
    const lum=rgb=>rgb.slice(0,3).reduce((s,n,i)=>s+[.2126,.7152,.0722][i]*(n<10?n/3294.6:((n/255+.055)/1.055)**2.4),0)
    let bg=[0,0,0]
    const layers=[]
    for(let n=el;n;n=n.parentElement)layers.unshift(channels(getComputedStyle(n).backgroundColor))
    for(const [r,g,b,a=1] of layers)bg=bg.map((v,i)=>v*(1-a)+a*[r,g,b][i])
    const [lo,hi]=[lum(bg),lum(channels(getComputedStyle(el).color))].sort((x,y)=>x-y)
    return (hi+.05)/(lo+.05)
   }
   return {text:ratio(b),ovr:ratio(b.querySelector('b')),outline:getComputedStyle(b).outlineWidth}
  })
  console.log(width,contrast)
  assert.ok(contrast.text>=4.5&&contrast.ovr>=4.5&&parseFloat(contrast.outline)>=2)
  await p.close()
 }
}finally{await browser.close();host.httpServer.close()}

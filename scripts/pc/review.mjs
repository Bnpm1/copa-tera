import {createServer} from 'vite'
import {createRequire} from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
const native=Number(process.env.PC_WINDOWS_SCALE||0)
if(process.env.PC_WINDOWS_SCALE&&(process.platform!=='win32'||![125,150].includes(native)||process.env.PC_VIEW))
 throw Error('Use Windows com escala de 125 ou 150 e sem PC_VIEW')
const out=(process.env.PC_OUT||os.tmpdir())+'/'+(native?'windows-'+native+'/':'')
fs.mkdirSync(out,{recursive:true})
const [width,height]=process.env.PC_VIEW?.split('x').map(Number)||[]
const pw=createRequire(import.meta.url)('playwright')
// Local desktop component probes. Requires Playwright with browser binaries.
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{name:'test',enforce:'pre',transform(s,id){
 if(id.endsWith('/tv/public/viewer.js'))return s+fs.readFileSync(new URL('./tv-fixture.txt',import.meta.url),'utf8')
 if(id.endsWith('/src/App.jsx'))return s+'\nexport {EMPTY,makeTournament,newLeague,simulate,sides,studioCup,studioInfo,studioReport,TACTICS,openingSlots,LiveShape,Bracket,Setup,Arena,Live,MatchPreview,ResultDetails,ArchiveReplay,PlayerCatalog,PlayerCard,TeamsEditor,Market,MatchHistory,Records,Impact,Press,Hall,Roster,TacticalPitch,SavePanel,Studio,Podium,Campaign,Standings,RoundDesk,LeagueRatings};'}}]})
await v.listen()
const url=v.resolvedUrls.local[0]
for(const engine of (process.argv.length>2?process.argv.slice(2):['chromium','firefox','webkit'])){
let b
try{
b=await pw[engine].launch(native?{headless:false,args:['--start-maximized'],executablePath:process.env.CHROMIUM_PATH}:engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
const page=await b.newPage({viewport:native?null:width?{width,height}:process.env.SMALL_PC?{width:1280,height:720}:{width:1440,height:960}})
let idx=-1
page.on('pageerror',e=>{process.exitCode=1;console.error(idx,e.message)})
page.on('console',m=>{if(m.type()==='error')console.log(idx,m.text().slice(0,134))})
const initial=url+(process.env.CARTOON?"?cartoon":"")
await page.route(initial,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('/src/main.jsx','/scripts/pc/screens.jsx')}))
await page.goto(initial)
await page.waitForFunction(()=>window.ready,null,{timeout:40000})
if(native){
 const display=await page.evaluate(()=>({dpr:devicePixelRatio,width:innerWidth,height:innerHeight,platform:navigator.platform}))
 if(Math.abs(display.dpr*100-native)>1)throw Error('Escala divergente '+JSON.stringify(display))
 fs.writeFileSync(out+engine+'-display.json',JSON.stringify(display))
}
const packets=await page.evaluate(()=>packets)

if(process.env.PC_PACKETS)fs.writeFileSync(process.env.PC_PACKETS,JSON.stringify(packets))
const rows=[]
const measure=async (i,fn)=>{
 idx=i
 const result=await page.evaluate(async({i,src})=>{
 const start=performance.now(),raf=()=>new Promise(r=>requestAnimationFrame(r))
 await eval(src)(i)
 await raf();await raf()
 const paint=performance.now()-start,ts=[]
 for(let j=0;j<7;j++)ts.push(await raf())
 const buttons=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&b.offsetHeight)
 const clipped=buttons.filter(b=>b.clientWidth&&b.clientHeight&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2)).map(b=>[b.className.slice(0,30),b.innerText.slice(0,36),b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight])
 return {buttons:buttons.length,clipped,i,paint,frames:ts.slice(1).map((t,k)=>t-ts[k]),overflow:document.documentElement.scrollWidth-innerWidth,text:document.body.innerText.trim().slice(0,46)}
 },{i,src:'('+fn+')'})
 if(native||process.env.PC_SHOTS)await page.screenshot({path:out+String(i).padStart(2,"0")+".png"})
 rows.push(result);console.log(i,result.overflow,result.text.replaceAll('\n',' '))
}
for(let i=0;i<40;i++){
 await measure(i,async i=>{run(i);await new Promise(r=>requestAnimationFrame(r));if(i===11||i===12)document.querySelectorAll('.quick-path button')[i-10]?.click();if(i===14||i===34)document.querySelector('.ft-feature')?.click();if(i===7)document.querySelector('#root button')?.click();if(i===21)document.querySelectorAll('.roster-menu button')[2].click();if(i===23)document.querySelector('.studio-trigger').click()})
 if(!process.env.PC_VIEW&&[5,10].includes(i)){
 if(i===5)await page.locator('.wave-rail button').last().click({timeout:3000})
 await page.waitForTimeout(850)
 await page.screenshot({path:out+engine+i+'.png'})
 }
}
if(engine==='chromium'&&!process.env.PC_VIEW){
const results=await page.evaluate(async()=>{
 const raf=()=>new Promise(r=>requestAnimationFrame(r)),results=[]
 for(let i=0;i<forms.length;i++){
  form(i);await raf();await raf()
  for(const j of [0,1]){
   const target=forms[(i+j)%17],sizes=[1,...target.split(' ')[0].split('-').map(Number)]
   document.querySelectorAll('.squad-sides button')[j].click();await raf()
   const strips=[...document.querySelectorAll('.shape-news .tactical-strip')],lines=[...strips[j].children].map(c=>c.children.length)
   const counts=[]
   for(const button of document.querySelectorAll('.wave-rail button')){
    button.click();await raf()
    counts.push(document.querySelectorAll('.squad-stage>.wave-field>.wave-ticket[aria-hidden=false]').length)
   }
   const expected=sizes.map((v,i)=>sizes.slice(0,i+1).reduce((a,b)=>a+b,0)).concat(11)
   if(String(lines)!==String(sizes)||String(counts)!==String(expected))throw Error([target,counts,expected,lines])
   results.push({j,target,counts,lines})
  }
 }
 return results
})
fs.writeFileSync(out+'forms.json',JSON.stringify(results))
for(const zoom of (native?[]:[1.25,1.5])){
 await page.evaluate(z=>{document.documentElement.style.zoom=z;form(0)},zoom)
 await page.waitForTimeout(140)
 await page.locator('.wave-rail button').last().click()
 await page.waitForTimeout(550)
 console.log('zoom',zoom,await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('.squad-stage>.wave-field .player-foil>b')].filter(b=>b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1).map(b=>b.innerText)]))
 await page.screenshot({path:out+'zoom'+zoom+'.png'})
}
}

await page.route(url+'tv/public/index.html',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('tv/public/index.html','utf8').replaceAll('="/','="./')}))
await page.goto(url+'tv/public/index.html')
await page.evaluate(async p=>{
 window.p=p;window.tv=await import('/tv/public/viewer.js')
 await tv.prepare()
},packets)
for(let i=40;i<55;i++){await measure(i,i=>window.tv.testView(i,p));if(!process.env.PC_VIEW&&i===42){await page.waitForTimeout(950);await page.screenshot({path:out+engine+i+'.png'})}}
fs.writeFileSync(out+engine+'.json',JSON.stringify(rows))
if(rows.length!==55||rows.some(x=>x.overflow||!x.text||(native&&x.clipped.length)))throw Error('Empty or overflowing view')
}catch(e){process.exitCode=1;console.error(e)}finally{await b?.close()}
}
await v.close()

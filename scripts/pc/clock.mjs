import {abrirCarreira} from './carreira-local.mjs'
import {createServer} from 'vite'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{name:'clock',enforce:'pre',transform(s,id){if(id.endsWith('/src/App.jsx')){
 if(process.env.PC_FPS&&process.env.PC_FULL_DETAIL==='1'){
  const gate='if(frames>=60||stalls>=5)'
  if(!s.includes(gate))throw Error('Controle de qualidade não encontrado')
  s=s.replace(gate,'if(false)')
 }
 if(process.env.PC_FPS)s=s.replace('  drawBroadcast(canvasNode.current,m,c);',`  const tPaint=performance.now()
  drawBroadcast(canvasNode.current,m,c)
  window.drawCost?.push([performance.now()-tPaint,c.light,canvasNode.current.width,tPaint]);`)
 return s.replace(" const setData=fn=>rawSet",` window.startLocal=()=>{
 const teams=EMPTY().teams,home=teams.at(-1),away=teams[0]
 let seed=121299;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const match=planLiveMatch(home,away,{id:'clock',draw:true,drama:true})
 const s={...match,home,away,mode:'cup',kind:'demo',opening:false,done:false}
 recordClips(s.result,s.timeline,home)
 window.clips=s.result.clips
 const duration=s.timeline.reduce((t,f,i)=>t+matchStepBudget(s,i)+extraBroadcast(i,s.result.events[Math.floor(i/4)]?.type,s.result.firstEnd),0)/4
 window.metrics={duration,count:s.timeline.length,first:performance.now(),steps:[],times:[]}
 window.setPlayback=SpeedSet;Session(s);SpeedSet(4);Tab('live')
 }
 useEffect(()=>{if(!window.metrics||!session)return
 const m=window.metrics
 if(session.done){m.wall=performance.now()-m.first;return}
 m.steps.push(step);m.times.push(performance.now()-m.first)
 if(step===350){Paused(true);setTimeout(()=>Paused(false),700)}
 if(step===363){const t=performance.now();while(performance.now()-t<185){}}
 },[step,session])
 const setData=fn=>rawSet`)}}}]})
await v.listen()
 // Compile the dev-only JSX graph separately from the browser navigation.
 await Promise.all(['/src/main.jsx','/src/App.jsx','/src/Private.jsx','/src/index.css','/club/session.jsx'].map(id=>v.transformRequest(id)))
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',e=>console.log(e.message.slice(0,140)))
// Test-only CPU raster experiment, applied to the field and its textures.
if(process.env.PC_RASTER==='cpu')await p.addInitScript(()=>{
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(kind,opts){
  return get.call(this,kind,kind==='2d'?{...opts,willReadFrequently:true}:opts)
 }
})
await abrirCarreira(p,v.resolvedUrls.local[0]);await p.waitForFunction(()=>window.startLocal!=null)
await p.waitForTimeout(900);await p.evaluate(()=>startLocal())
if(process.env.PC_FPS){
 await p.waitForSelector('.pitch-wrap canvas',{timeout:60000})
 const samples=await p.evaluate(async reverse=>{
  // Record one completed field draw regardless of texture size or camera zoom.
  const series=[]
  for(const speed of (reverse?[4,2,1,.5]:[.5,1,2,4])){
   setPlayback(speed)
   await new Promise(r=>setTimeout(r,650))
   window.drawCost=[]
   const start=performance.now()
   await new Promise(r=>setTimeout(r,5000))
   const elapsed=performance.now()-start,times=window.drawCost.map(row=>row[3])
   const intervals=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
   if(intervals.length<2)throw Error('Canvas sem atualização')
   const costs=window.drawCost.map(row=>row[0]).sort((a,b)=>a-b)
   if(!costs.length)throw Error('Medição do desenho indisponível')
   series.push({speed,jsMedian:costs[Math.floor(costs.length*.5)],js95:costs[Math.floor(costs.length*.95)],light:window.drawCost.filter(row=>row[1]).length,width:window.drawCost.at(-1)[2],draws:times.length,fps:1000*times.length/elapsed,p95:intervals[Math.floor(intervals.length*.95)]})
  }
  return series
 },process.env.PC_REVERSE==='1')
 console.log(JSON.stringify(samples))
}else{
await p.waitForFunction(()=>metrics.wall>0,null,{timeout:140000})
console.log(await p.evaluate(async()=>{
 const {goalPath}=await import('/tv/public/pitch.js'),canvas=document.createElement('canvas')
 canvas.width=1000;canvas.height=550;document.body.append(canvas)
 const clip=Object.values(clips)[0]
 const raw=atob(clip.data)
 const legacy=Array.from({length:26},(_,k)=>Array.from({length:6},(_,j)=>(raw.charCodeAt(k*46+j)-1)*(j%2?2.25:4)))
 const hashes=c=>Array.from({length:26},(_,i)=>{goalPath(canvas,c,i);return canvas.toDataURL()})
 const check=c=>{const a=hashes(c),b=hashes(JSON.parse(JSON.stringify(c)));return [new Set(a).size,a.filter((x,i)=>x===b[i]).length]}
 return JSON.stringify({...metrics,modern:check(clip),legacy:check(legacy)})
}))
}}finally{await b.close();await v.close()}

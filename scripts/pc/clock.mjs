import {createServer} from 'vite'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const v=await createServer({server:{hmr:false,host:'127.0.0.1'},plugins:[{name:'clock',enforce:'pre',transform(s,id){if(id.endsWith('/src/App.jsx'))return s.replace(" const setData=fn=>rawSet",` window.startLocal=()=>{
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
 const setData=fn=>rawSet`)}}]})
await v.listen()
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',e=>console.log(e.message.slice(0,140)))
await p.goto(v.resolvedUrls.local[0]);await p.waitForFunction(()=>window.startLocal!=null)
await p.waitForTimeout(900);await p.evaluate(()=>startLocal())
if(process.env.PC_FPS){
 await p.waitForSelector('.pitch-wrap canvas',{timeout:60000})
 const samples=await p.evaluate(async()=>{
  const canvas=document.querySelector('.pitch-wrap canvas'),ctx=canvas.getContext('2d')
  const draw=ctx.drawImage.bind(ctx),series=[]
  let times=[]
  ctx.drawImage=(...args)=>{if(args[0].width===1000&&args[0].height===550)times.push(performance.now());return draw(...args)}
  for(const speed of [.5,1,2,4]){
   setPlayback(speed)
   await new Promise(r=>setTimeout(r,650))
   times=[]
   const start=performance.now()
   await new Promise(r=>setTimeout(r,5000))
   const intervals=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
   if(intervals.length<2)throw Error('Canvas sem atualização')
   series.push({speed,draws:times.length,fps:1000*times.length/(performance.now()-start),p95:intervals[Math.floor(intervals.length*.95)]})
  }
  return series
 })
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

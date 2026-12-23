// Mede e ajusta a partida Ao Vivo (bloco LIVE em src/match-rules.js). Só para desenvolvimento.
// node scripts/ajustar-motor.mjs medir 48 [semente] ['{"keeper":{"wide":2}}']   mede as metas
// node scripts/ajustar-motor.mjs ajustar 10 [semente] [jogos]                  testa combinações e confere em sementes novas
// node scripts/ajustar-motor.mjs partidas 100 [semente] > partidas.jsonl       jogos em vários níveis, para scripts/odds.mjs
// Nada é gravado no jogo: os valores escolhidos são copiados à mão para o LIVE.
import {readFileSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {fileURLToPath} from 'node:url'
import * as rules from '../src/match-rules.js'
import * as extra from '../src/extra-time.js'

// Faixa ideal de cada meta e o peso de ficar fora dela. `escala` é o tamanho de um erro grande.
const METAS={
 gols:{de:2.3,ate:2.8,escala:.4,peso:2},
 passe:{de:.65,ate:.75,escala:.05,peso:1},
 area:{de:.55,ate:.65,escala:.2,peso:.5},
 penaltis:{de:.25,ate:.35,escala:.12,peso:1},
 goleada:{de:0,ate:.03,escala:.04,peso:1.5},
 falta:{de:.07,ate:.15,escala:.08,peso:.5},
}
// Valores que o ajuste pode mexer e até onde.
const LIMITES={
 'keeper.wide':[1.2,2.9],'keeper.dive':[1.1,1.6],'shot.fade':[.0002,.0014],'shot.aim':[-.05,.05],
 'through.try':[.2,.5],'flow.miss':[.2,.5],'flow.reach':[.6,.8],'foul.beaten':[.1,.24],'foul.box':[.6,1.4],'freeKick.aim':[.34,.48],
}
const NIVEIS=[45,58,70,85]

const get=(o,path)=>path.split('.').reduce((v,k)=>v[k],o)
const set=(o,path,value)=>{const keys=path.split('.'),last=keys.pop();keys.reduce((v,k)=>v[k]??={},o)[last]=value;return o}
function merge(target,change){
 for(const key in change){
  if(!(key in target))throw Error('LIVE não tem '+key)
  if(change[key]&&typeof change[key]==='object')merge(target[key],change[key]);else target[key]=change[key]
 }
}
function engine(){
 const s=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),w=readFileSync(new URL('../src/radar-worker.js',import.meta.url),'utf8')
 const line=p=>s.split('\n').find(l=>l.startsWith(p))
 const cut=(a,b)=>{const x=s.indexOf(a),y=s.indexOf(b,x+1);if(x<0||y<0)throw Error('Trecho não encontrado: '+a);return s.slice(x,y)}
 const source=cut('const GROUNDS=','const Stadium=')+['const SECTOR=','const AURAS=','const clamp=','const uid=','const pick=','const shuffle=','const weighted='].map(line).join('\n')+'\n'+
  cut('const DETAIL_GROUPS=','function athlete(')+line('function athlete(')+'\n'+cut('const TACTICS=','const classic=')+line('function fieldPositions(')+'\n'+
  cut('function shootout(','function simulate(')+cut('function simulate(','\nfunction ')+'\n'+
  ['const screenPos=','const LIVE_PHASE_MS=','const radarDistance=','const radarFoot=','const attackDepth='].map(line).join('\n')+'\n'+cut('const lerpRadar=','function LivePitch(')
 const stream=Function('const performance={now:()=>Date.now()};\n'+w.replaceAll('export ','')+'\nreturn createRadarStream;')()
 const api=Function('defensiveScale','inPenaltyArea',...Object.keys(rules),...Object.keys(extra),'createRadarStream',source+'\nreturn {TACTICS,athlete,simulate,radarPlanner,strength}')(
  rules.defensiveAI,rules.isPenaltyArea,...Object.values(rules),...Object.values(extra),stream)
 return {...api,stream}
}
const FORMACOES=['4-3-3','4-4-2','4-2-3-1','3-5-2']
// Uma fatia de jogos, com sorteio repetível. Roda num processo separado.
function fatia(kind,from,to,seed0,change){
 merge(rules.LIVE,change)
 const api=engine(),out=[]
 let seed=1
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const club=(id,ovr,formation)=>({id,name:id,formation,players:api.TACTICS[formation].map(([pos],j)=>({...api.athlete(id+j,id+j,pos,ovr+(j%5)-2),fitness:90}))})
 for(let n=from;n<to;n++){
  seed=seed0*7919+n*104729
  const wide=kind==='partidas',base=wide?45+Math.floor(Math.random()*42):NIVEIS[n%NIVEIS.length]
  const gap=wide?Math.round((Math.random()+Math.random()-1)*30):0,pickShape=()=>wide?FORMACOES[Math.floor(Math.random()*FORMACOES.length)]:'4-3-3'
  const a=club('a',base,pickShape()),b=club('b',Math.min(95,Math.max(38,base+gap)),pickShape())
  const radar=api.radarPlanner(a,b,true,api.stream)
  const r=api.simulate(a,b,{draw:!wide,extraTime:wide,drama:wide?n%2===1:true,radar})
  const goals=r.events.filter(e=>e.type==='goal')
  if(wide)out.push({s:[api.strength(a).ovr],t:[api.strength(b).ovr],reg:r.regular||r.score,score:r.score,pen:r.pen,end:r.regular?r.secondEnd:r.end,fe:r.firstEnd,g:goals.map(e=>[e.side,e.minute]),
   x:r.events.filter(e=>e.xG!=null&&['goal','shot','save','post','block','penaltyMiss'].includes(e.type)).map(e=>[e.penaltyKick?'pen':e.delivery?.control||(e.directFreeKick?'free':e.finishStyle||'other'),e.xG,+(e.type==='goal')])})
  else{
   const play=goals.filter(e=>!e.penaltyKick&&!e.directFreeKick&&!e.delivery&&e.contactRead),free=r.events.filter(e=>e.directFreeKick)
   out.push({g:goals.length,inside:play.filter(e=>(e.side?1000-e.contactRead.x:e.contactRead.x)>=830).length,play:play.length,
    pass:r.events.filter(e=>e.type==='pass').length,miss:r.events.filter(e=>e.type==='passMiss').length,
    pen:r.events.filter(e=>e.penaltyKick).length,penGoal:goals.filter(e=>e.penaltyKick).length,free:free.length,freeGoal:free.filter(e=>e.type==='goal').length})
  }
 }
 return out
}
const FILE=fileURLToPath(import.meta.url)
async function rodar(kind,games,seed,change={}){
 const cores=Math.max(1,Math.min(availableParallelism(),games)),size=games/cores
 const parts=await Promise.all(Array.from({length:cores},(_,i)=>new Promise((done,fail)=>execFile(process.execPath,
  [FILE,'--fatia',kind,Math.round(i*size),Math.round((i+1)*size),seed,JSON.stringify(change)],{maxBuffer:1<<28},(err,out,log)=>err?fail(Error(log||err)):done(JSON.parse(out))))))
 return parts.flat()
}
function resumo(rows){
 const sum=k=>rows.reduce((n,r)=>n+r[k],0),n=rows.length
 return {gols:sum('g')/n,passe:sum('pass')/(sum('pass')+sum('miss')),area:sum('inside')/Math.max(1,sum('play')),penaltis:sum('pen')/n,
  goleada:rows.filter(r=>r.g>=7).length/n,falta:sum('freeGoal')/Math.max(1,sum('free')),conversaoPenalti:sum('penGoal')/Math.max(1,sum('pen'))}
}
function nota(m){
 let total=0
 for(const [k,{de,ate,escala,peso}] of Object.entries(METAS)){
  // O alvo é o meio da faixa. Fora dela o erro cresce bem mais rápido.
  const out=Math.max(0,de-m[k],m[k]-ate)/escala,centre=k==='goleada'?0:Math.abs(m[k]-(de+ate)/2)/escala
  total+=peso*(out**2+.08*centre**2)
 }
 return total
}
const texto=m=>Object.entries(m).map(([k,v])=>k+' '+v.toFixed(3)).join('  ')

const [mode='medir',count,seedArg,third]=process.argv.slice(2)
if(mode==='--fatia'){
 const [,,,kind,from,to,seed,change]=process.argv
 const rows=fatia(kind,+from,+to,+seed,JSON.parse(change))
 process.stdout.write(JSON.stringify(rows))
}else if(mode==='medir'){
 const m=resumo(await rodar('medir',+(count||48),+(seedArg||1),JSON.parse(third||'{}')))
 console.log(texto(m)+'  | nota '+nota(m).toFixed(3))
}else if(mode==='partidas'){
 for(const r of await rodar('partidas',+(count||100),+(seedArg||1)))console.log(JSON.stringify(r))
}else if(mode==='ajustar'){
 const rounds=+(count||10),seed=+(seedArg||1),games=+(third||48)
 let r=seed*48271%2147483647
 const random=()=>(r=r*48271%2147483647)/2147483647
 const start=Object.fromEntries(Object.keys(LIMITES).map(k=>[k,get(rules.LIVE,k)]))
 const build=v=>Object.entries(v).reduce((o,[k,x])=>set(o,k,x),{})
 const measure=async(v,s)=>resumo(await rodar('medir',games,s,build(v)))
 // Todos os candidatos jogam as mesmas partidas, para a comparação ser justa.
 let best={v:start,m:await measure(start,seed)};best.nota=nota(best.m)
 console.log('atual    '+best.nota.toFixed(3)+'  '+texto(best.m))
 for(let i=0;i<rounds;i++){
  const v={...best.v},step=.35*(1-i/rounds)+.08
  for(const [k,[lo,hi]] of Object.entries(LIMITES))if(random()<.4)v[k]=+Math.min(hi,Math.max(lo,v[k]+(random()*2-1)*step*(hi-lo))).toPrecision(3)
  const m=await measure(v,seed),n=nota(m)
  console.log((n<best.nota?'melhor   ':'         ')+n.toFixed(3)+'  '+texto(m))
  if(n<best.nota)best={v,m,nota:n}
 }
 // Conferência com partidas que o ajuste nunca viu. É este número que vale.
 const [before,after]=[await measure(start,seed+500),await measure(best.v,seed+500)]
 console.log('\nEm sementes novas\nantes    '+nota(before).toFixed(3)+'  '+texto(before)+'\ndepois   '+nota(after).toFixed(3)+'  '+texto(after))
 console.log('\n'+JSON.stringify(build(best.v),null,1))
}else throw Error('Use medir, ajustar ou partidas')

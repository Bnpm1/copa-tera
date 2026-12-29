import {readFileSync,writeFileSync} from 'node:fs'
import {fixture,groups} from './fixtures.mjs'
import {current} from './current.mjs'
import {createRadarStream} from '../src/radar-worker.js'
import {play} from './continuous.mjs'
import assert from 'node:assert/strict'

function replay(n){
 const {teams,seed}=fixture(n)
 const players=teams.flatMap(t=>t.players)
 const bytes=[],moves=[]
 const labels=['posição']
 function pack(dest,ps,b,s,label){
  for(const p of [...ps,b]){
   assert.ok(Number.isFinite(p.x+p.y))
   dest.push(Math.round(p.x*2),Math.round(p.y*3))
  }
  if(!labels.includes(label))labels.push(label)
  dest.push(...s,labels.indexOf(label))
 }
 const radar=current.radarPlanner(...teams,true,createRadarStream)
 const result=current.simulate(...teams,{id:seed,draw:true,seed,radar})
 const frames=radar.finish(result.penalties)
 const scale=p=>({x:Math.max(0,(p.x-25)*105/950),y:Math.max(0,(p.y-25)*68/500)})
 for(let i=0;i<frames.length;i++){
  const f=frames[i],at=Math.floor(i/4)
  const score=result.events[at-(i%4===3?0:1)]?.score||[0,0]
  for(let j=0;j<15;j++){
   const pose=current.sampleRadar(f,f.duration*j/15)
   pack(bytes,players.map(p=>scale(pose.players[p.id])),scale(pose.ball),score,pose.visualAction||'Em jogo')
  }
 }
 const exp=play(...teams,seed,{onFrame:({players,ball,score})=>pack(moves,players,ball,score,'CA · '+players[10].action)})
 const rows=read(n)
 for(const [i,r] of [result,exp].entries())assert.deepEqual(r.score,[rows[i].gf,rows[i].ga])
 return {labels,frames:[bytes,moves].map(v=>Buffer.from(v).toString('base64'))}
}
const read=n=>data.map(d=>d.rows[n])
const data=['current','continuous'].map(engine=>{
 const rows=readFileSync(new URL('./results/'+engine+'.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse).sort((a,b)=>a.n-b.n)
 assert.equal(rows.length,1000)
 rows.forEach((x,i)=>assert.equal(x.n,i))
 const stats={}
 for(const role of groups){
  const sample=rows.filter(x=>x.role===role)
  const totals=[false,true].map(b=>{
   const set=sample.filter(x=>x.boost===b)
   assert.equal(set.length,100)
   const sum=k=>set.reduce((n,x)=>n+x[k],0)
   const ratio=(k,l)=>100*sum(k)/(sum(k)+sum(l)||1)
   return {ovr:sum('ovr')/100,wins:set.filter(x=>x.gf>x.ga).length,gf:sum('gf'),ga:sum('ga'),goals:sum('goals'),shots:sum('shots'),on:sum('on'),passes:sum('passes'),accuracy:ratio('passes','misses'),tackles:sum('tackles'),blocks:sum('blocks'),saved:ratio('saves','ga')}
  })
  stats[role]=totals
 }
 const goals=rows.reduce((n,x)=>n+x.gf+x.ga,0)
 console.log(engine,goals,JSON.stringify(stats))
 return {engine,goals,stats,rows}
})
const header=Object.keys(data[0].rows[0])
writeFileSync('partidas.csv',['engine,'+header,...data.flatMap(d=>d.rows.map(row=>[d.engine,...header.map(k=>row[k])].join(',')))].join('\n'))
const bundle={summary:data.map(({rows,...s})=>s),games:[replay(0),replay(1)]}
writeFileSync('comparacao.html',readFileSync(new URL('./layout.html',import.meta.url),'utf8').replace('/*DATA*/',()=>JSON.stringify(bundle)))

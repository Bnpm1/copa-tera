import {readFileSync,writeFileSync} from 'node:fs'
import {fixture,groups} from './fixtures.mjs'
import {play as previous} from './v1.mjs'
import {play} from './continuous.mjs'
import assert from 'node:assert/strict'

function replay(n){
 const {teams,seed}=fixture(n)
 const bytes=[],moves=[]
 const labels=['posição']
 function pack(dest,ps,b,s,label){
  for(const p of [...ps,b]){
   assert.ok(Number.isFinite(p.x+p.y))
   dest.push(...(p.out?[255,255]:[Math.round(p.x*2),Math.round(p.y*3)]))
  }
  if(!labels.includes(label))labels.push(label)
  dest.push(...s,labels.indexOf(label))
 }
 const capture=dest=>({players,ball,score,action})=>pack(dest,players,ball,score,
  action||'ZAG · '+players[2].action+' / '+players[3].action+'   MC · '+players[6].action)
 const result=previous(...teams,seed,{onFrame:capture(bytes)})
 const exp=play(...teams,seed,{onFrame:capture(moves)})
 const rows=read(n)
 for(const [i,r] of [result,exp].entries())assert.deepEqual(r.score,[rows[i].gf,rows[i].ga])
 return {labels,firstEnd:exp.firstEnd,frames:[bytes,moves].map(v=>Buffer.from(v).toString('base64'))}
}
const read=n=>data.map(d=>d.rows[n])
const data=['v1','continuous'].map(engine=>{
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
 const total=k=>rows.reduce((n,x)=>n+x[k],0)
 const xi=rows.filter(x=>x.role==='XI'&&x.boost)
 const metrics=[100*total('mid')/total('controlled'),100*total('cluster')/total('defending'),100*total('doublePress')/total('defending'),
  xi.filter(x=>x.gf>x.ga).length,xi.filter(x=>x.gf===x.ga).length,xi.filter(x=>x.gf<x.ga).length]
 return {engine,goals,stats,rows,metrics}
})
const header=Object.keys(data[1].rows[0])
writeFileSync('partidas.csv',['engine,'+header,...data.flatMap(d=>d.rows.map(row=>[d.engine,...header.map(k=>row[k])].join(',')))].join('\n'))
const bundle={summary:data.map(({rows,...s})=>s),games:[replay(0),replay(1),replay(369)]}
writeFileSync('comparacao.html',readFileSync(new URL('./layout.html',import.meta.url),'utf8').replace('/*DATA*/',()=>JSON.stringify(bundle)))

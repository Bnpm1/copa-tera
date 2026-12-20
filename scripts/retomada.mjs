import fs from 'node:fs'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const read=file=>fs.readFileSync(file,'utf8')
const original=read('src/App.jsx')
const verify=process.env.VERIFICAR_XG==='1'
const app=verify?original:original.replace(/  \/\/ Regularised log odds[\s\S]*?\n  }\n/,'')
const worker=read('src/radar-worker.js')
const seeds=JSON.parse(read('retomada/sementes.json'))
const hook=' if(AUDIT){q.games++;continue}'
const code=runRadarRegression.toString()
assert.equal(code.split(hook).length,2)
const run=Function('return '+code.replace(hook,`
 if(AUDIT){
  const item=q.audit.at(-1)
  item.score=r.score
  item.formations=[fa,fb]
  item.penalties=r.penalties.map(p=>[p.outcome,p.contact?.part||null])
  if(item.penalties.some(([outcome,part])=>(outcome==='save')!==!!part))error('kickContact',n,0,{})
  if(item.shots.some(s=>!Number.isFinite(s.xg)||s.xg<0||s.xg>1))error('xG',n,0,{})
  globalThis.recordGame(item,q.failures)
  q.games++;continue
 }`))()
for(const index of process.argv.slice(2).map(Number)){
 const {seed,mode,stress}=seeds[index]
 const file='retomada/lotes/'+index+'.jsonl'
 const partial=fs.existsSync(file)?read(file).trim().split('\n').filter(Boolean).map(JSON.parse):[]
 if(verify){
  assert.equal(partial.length,25)
  let offset=0
  for(let j=index-index%(index<12?12:4);j<index;j++){
   for(const line of read("retomada/lotes/"+j+".jsonl").trim().split("\n"))offset+=JSON.parse(line).item.shots.length
  }
  const group=index<12?'treino':index<16?'independente':index<20?'extra':'inédita'
  const rows=read('retomada/xg.csv').split('\n').filter(r=>r.startsWith(group+','))
  globalThis.recordGame=(item,failures)=>{
   const prev=partial[item.n].item
   item.shots.forEach((s,j)=>{
    const cols=rows[offset+j].split(',')
    assert.equal(s.xg,+cols[5])
    assert.equal(prev.shots[j].xg,+cols[4])
    prev.shots[j].xg=s.xg
   })
   assert.deepEqual(JSON.parse(JSON.stringify(item)),prev)
   console.log(index,item.score,item.shots.length,'previsões e partida conferidas')
  }
  run(app,worker,{seed,progressive:mode==='live',stress,auditOnly:true,end:1})
  continue
 }
 if(partial.length===25)continue
 globalThis.recordGame=(item,failures)=>{
  if(item.n<partial.length){assert.deepEqual(JSON.parse(JSON.stringify(item)),partial[item.n].item);return}
  fs.appendFileSync(file,JSON.stringify({item,failures})+'\n')
 }
 const q=run(app,worker,{seed,progressive:mode==='live',stress,auditOnly:true,end:25})
 console.log(index,q.games,q.failures)
}

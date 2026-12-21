import fs from 'node:fs'
import assert from 'node:assert/strict'
import {runRadarRegression} from './radar-regression.mjs'
const read=file=>fs.readFileSync(file,'utf8')
const app=read('src/App.jsx')
const worker=read('src/radar-worker.js')
const root=process.env.SERIE==='retorno'?'retorno':process.env.SERIE==='impulso'?'impulso':process.env.SERIE==='apoio'?'apoio':'defesa'
const seeds=JSON.parse(read(root+'/sementes.json'))
const hook=' if(AUDIT){q.games++;continue}'
const code=runRadarRegression.toString().replace('wrist:flight?.wristRead','impact:flight?.gloveImpact,wrist:flight?.wristRead')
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
 const file=root+'/lotes/'+index+'.jsonl'
 const partial=fs.existsSync(file)?read(file).trim().split('\n').filter(Boolean).map(JSON.parse):[]
 if(partial.length===25&&!process.env.RECHECK)continue
 globalThis.recordGame=(item,failures)=>{
  if(item.n<partial.length){assert.deepEqual(JSON.parse(JSON.stringify(item)),partial[item.n].item);return}
  fs.appendFileSync(file,JSON.stringify({item,failures})+'\n')
 }
 const q=run(app,worker,{seed,progressive:mode==='live',stress,auditOnly:true,end:process.env.RECHECK?Math.min(2,partial.length):25})
 console.log(index,q.games,q.failures)
}

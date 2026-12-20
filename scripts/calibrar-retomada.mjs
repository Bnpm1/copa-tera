// Run once against the frozen 5daa200 batches. Validation never enters fitting.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const groups=(start,end)=>Array.from({length:end-start},(_,i)=>{
 const games=fs.readFileSync('retomada/lotes/'+(start+i)+'.jsonl','utf8').trim().split('\n').map(JSON.parse)
 assert.equal(games.length,25)
 return games.flatMap(({item})=>item.shots)
}).flat()
const training=groups(0,12)
const kinds=['pen','free','cabeça','rasteira','colocada','forte','peito','coxa']
function features({xg,kind,range,arc,gap,followUp}){
 const p=Math.min(.999,Math.max(.001,xg))
 return [1,Math.log(p/(1-p)),...kinds.map(k=>+(kind===k)),Math.min(4,(range??200)/100)-2,Math.min(60,arc??30)/30-1,Math.min(100,gap??50)/50-1,+!!followUp]
}
const logistic=x=>1/(1+Math.exp(-x))
const rows=training.map(s=>[features(s),+(s.result==='goal')])
const w=rows[0][0].map((_,i)=>+(i===1))
// Coordinate descent with a Gaussian prior centred on the old log odds.
const eta=rows.map(([x])=>x[1])
for(let it=0;it<160;it++)for(let j=0;j<w.length;j++){
 const penalty=j===0?.5:8
 let g=penalty*(w[j]-(j===1)),h=penalty
 for(let i=0;i<rows.length;i++){
  const [x,y]=rows[i],p=logistic(eta[i])
  g+=(p-y)*x[j];h+=p*(1-p)*x[j]**2
 }
 w[j]-=g/h
 rows.forEach(([x],i)=>eta[i]-=x[j]*g/h)
}
const [bias,slope,...rest]=w.map(x=>+x.toFixed(6))
const mapping=Object.fromEntries(kinds.map((k,i)=>[k,rest[i]]))
const [r,a,g,f]=rest.slice(kinds.length)
const block=`  // Regularised log odds fitted on the 300 reference fixtures only.
  if(opts.radar){
   const c=contactRead,dx=c?Math.max(1,side?c.x-25:975-c.x):0,dy=c?c.y-275:0
   const range=c?Math.round(Math.hypot(dx,dy)):200,arc=c?Math.round(Math.atan2(90*dx,dx*dx+dy*dy-2025)*180/Math.PI):30
   const kind=penaltyKick?'pen':delivery?.control||(directFreeKick?'free':finishStyle||'other')
   const p=clamp(action.xG,.001,.999)
   const logOdds=${bias}+${slope}*Math.log(p/(1-p))+(${JSON.stringify(mapping)}[kind]??0)
    +(${r})*(Math.min(4,range/100)-2)+(${a})*(Math.min(60,arc)/30-1)
    +(${g})*(Math.min(100,c?.gap??50)/50-1)+(${f})*Number(!!followUp)
   action.xG=+clamp(1/(1+Math.exp(-logOdds)),.001,.999).toFixed(4)
  }`
const predict=s=>+Math.max(.001,Math.min(.999,logistic(features(s).reduce((sum,x,i)=>sum+x*(+w[i].toFixed(6)),0)))).toFixed(4)
function score(sample){
 let before=0,after=0,oldXG=0,xG=0,goals=0
 for(const s of sample){
  const y=+(s.result==='goal'),p=predict(s)
  goals+=y;oldXG+=s.xg;xG+=p;before+=(s.xg-y)**2;after+=(p-y)**2
 }
 return {n:sample.length,goals,oldXG:+oldXG.toFixed(3),xG:+xG.toFixed(3),before:+(before/sample.length).toFixed(6),after:+(after/sample.length).toFixed(6)}
}
if(process.argv.includes('--install')){
 const path='src/App.jsx',source=fs.readFileSync(path,'utf8')
 const hook='  if(penaltyKick&&penaltyPlan?.probability)action.xG=penaltyPlan.probability'
 assert.equal(source.split(hook).length,2)
 assert(!source.includes(block))
 assert(score(training).after<score(training).before)
 fs.writeFileSync(path,source.replace(hook,hook+'\n'+block))
 console.log(score(training))
}else{
 assert(fs.readFileSync('src/App.jsx','utf8').includes(block))
 const output=['grupo,chute,técnica,resultado,xG_anterior,xG_atual']
 const result={}
 for(const [name,sample] of Object.entries({treino:training,independente:groups(12,16),extra:groups(16,20),inédita:groups(20,24)})){
  sample.forEach((s,i)=>output.push([name,i,s.kind,s.result,s.xg,predict(s)].join(',')))
  result[name]={total:score(sample),técnicas:Object.fromEntries([...new Set(sample.map(s=>s.kind))].sort().map(k=>[k,score(sample.filter(s=>s.kind===k))]))}
  console.log(name,result[name].total)
 }
 fs.writeFileSync('retomada/xg.csv',output.join('\n')+'\n')
 fs.writeFileSync('retomada/calibracao.json',JSON.stringify(result,null,2)+'\n')
}

export function seconds(text){
 const match=/^(?:(\d+)\+)?(\d+):(\d\d)$/.exec(text)
 return match?60*(Number(match[1]||0)+Number(match[2]))+Number(match[3]):NaN
}

// Compare only like periods. Keep boundary disagreement as its own real-time
// metric, including sub-sample transitions that are shorter than 100 ms.
export function measureClocks(a,b){
 const diffs=[],transitions=[]
 for(const period of [2,3,4]){
  const start=rows=>rows.find(([,label,p])=>p===period&&Number.isFinite(seconds(label)))?.[0]
  const host=start(a),viewer=start(b)
  if(host!=null||viewer!=null)transitions.push({period,viewerDelayMs:host!=null&&viewer!=null?viewer-host:null})
 }
 let x=0,y=0,boundary=0
 for(let t=Math.max(a[0][0],b[0][0]);t<Math.min(a.at(-1)[0],b.at(-1)[0]);t+=100){
  while(a[x+1]?.[0]<=t)x++
  while(b[y+1]?.[0]<=t)y++
  const [,left,period]=a[x],right=b[y][1]
  const offset=seconds(right)-seconds(left)
  if(!Number.isFinite(offset)||!period||!b[y][2])continue
  if(period!==b[y][2]){boundary++;continue}
  diffs.push({at:t,delta:Math.abs(offset),left,right,offset,period,hostAge:t-a[x][0],tvAge:t-b[y][0]})
 }
 diffs.sort((a,b)=>a.delta-b.delta)
 const percentile=q=>diffs[Math.floor(diffs.length*q)]?.delta
 const offsets=diffs.map(d=>d.offset)
 return {diffs,metrics:{samples:diffs.length,withinTwo:diffs.filter(d=>d.delta<=2).length,boundary,transitions,p50:percentile(.5),p95:percentile(.95),
  late:Math.min(...offsets),early:Math.max(...offsets),max:diffs.at(-1)}}
}

// Classify each comparison by the host frame on air, including transitions
// where the TV may still be displaying a previous phase.
export function byScene(diffs, marks){
 const groups=new Map()
 let i=0
 for(const {at,delta} of [...diffs].sort((a,b)=>a.at-b.at)){
  while(i+1<marks.length&&marks[i+1][0]<=at)i++
  if(!marks.length||marks[i][0]>at)continue
  const name=marks[i][2]
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(delta)
 }
 return Object.fromEntries([...groups].map(([name,values])=>{
  values.sort((a,b)=>a-b)
  return [name,{samples:values.length,withinTwo:values.filter(v=>v<=2).length,
   p95:values[Math.floor(values.length*.95)],max:values.at(-1)}]
 }))
}

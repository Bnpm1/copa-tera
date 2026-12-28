// Ordered WebSockets only. Each connection has an independent baseline.
// Two 22-bit masks index individual axes, including transitions to/from -1.
export function axes(before,after){
 const mask=[0,0],values=[]
 for(let i=0;i<44;i++)if(before[i]!==after[i]){
  mask[i%2]|=1<<(i>>1)
  values.push(after[i])
 }
 return [...mask,...values]
}
export function expand(before,delta){
 if(before?.length!==44||!Array.isArray(delta)||!delta.slice(0,2).every(Number.isInteger))throw Error('Invalid pose')
 const xy=before.slice()
 let n=2
 for(let i=0;i<44;i++)if(delta[i%2]&(1<<(i>>1))){
  if(!Number.isFinite(delta[n]))throw Error('Invalid axis')
  xy[i]=delta[n++]
 }
 if(n!==delta.length)throw Error('Invalid mask')
 return xy
}

// Encode changed stat rows and lineup entries. Keep only new lines of commentary.
function changes(a,b,path,out){
 if(a===b)return
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  if(Array.isArray(a)&&a.length!==b.length){out.push([path,b]);return}
  if(!Array.isArray(a))for(const k of Object.keys(a))if(!Object.hasOwn(b,k))out.push([[...path,k]])
  for(const k of Object.keys(b))changes(a[k],b[k],[...path,k],out)
 }else out.push([path,b])
}
function patch(a,b){
 const edits=[]
 let keep=0
 if(Array.isArray(a.lines)&&Array.isArray(b.lines)){
  keep=Math.min(a.lines.length,b.lines.length)
  while(keep&&JSON.stringify(a.lines.slice(0,keep))!==JSON.stringify(b.lines.slice(-keep)))keep--
 }
 const {lines,...rest}=b
 const {lines:old,...prior}=a
 changes(prior,rest,[],edits)
 return [edits,keep,lines?.slice(0,lines.length-keep)]
}
export function encoder(){
 let pose,info
 return (d,full)=>{
  if(d.type==='info'){
   const prev=info
   info=d
   if(!prev||prev.match!==d.match){pose=null;return full}
   if(!Array.isArray(d.lines)||!Array.isArray(prev.lines))return full
   const text=JSON.stringify({type:'i',p:patch(prev,d)})
   return text.length<full.length?text:full
  }
  if(d.type!=='frame')return full
  const prev=pose
  pose=d
  if(!prev||prev.match!==d.match||prev.xy?.length!==44||d.xy?.length!==44||d.seq<=prev.seq||d.seq%40===0)return full
  const diff={},drop=[]
  for(const k of Object.keys(d)){
   if(k==='xy'||k==='type'||k==='match')continue
   if(JSON.stringify(prev[k])!==JSON.stringify(d[k]))diff[k]=d[k]
  }
  for(const k of Object.keys(prev))if(!Object.hasOwn(d,k))drop.push(k)
  return JSON.stringify({type:'f',b:prev.seq,x:axes(prev.xy,d.xy),d:diff,r:drop})
 }
}
export function decoder(){
 let pose,info
 return d=>{
  if(d.type==='i'){
   const [edits,keep,lines]=d.p
   const next=structuredClone(info)
   next.lines=lines.concat(info.lines.slice(0,keep))
   for(const [path,value] of edits){
    const key=path.pop()
    let obj=next
    for(const part of path){
     if(!Object.hasOwn(obj,part))throw Error('Invalid path')
     obj=obj[part]
    }
    if(value===undefined)delete obj[key]
    else Object.defineProperty(obj,key,{value,writable:true,enumerable:true,configurable:true})
   }
   d=next
  }
  if(d.type==='info')info=structuredClone(d)
  if(d.type==='f'){
   if(!pose||pose.seq!==d.b)throw Error('Missing pose')
   const next={...pose,...d.d,xy:expand(pose.xy,d.x)}
   for(const k of d.r)delete next[k]
   d=next
  }
  if(d.type==='frame')pose=d
  return d
 }
}

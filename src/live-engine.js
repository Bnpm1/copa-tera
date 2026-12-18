import {liveWindow,planLiveMatch} from './App.jsx'
let advance
self.onmessage=({data})=>{
 try{
  const {a,b,options,progressive,drain}=data
  if(progressive)advance=liveWindow(a,b,options)
  const match=advance?advance(drain):planLiveMatch(a,b,options)
  const buffers=match.timeline.flatMap(f=>f.segments.map(s=>s.samples.buffer))
  // Keep the last sample readable across window boundaries (including half-time).
  self.postMessage(match,match.complete===false?[]:buffers)
 }catch(err){self.postMessage({error:String(err)})}
}

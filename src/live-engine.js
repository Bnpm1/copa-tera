import {liveWindow,planLiveMatch,simulateLeague} from './App.jsx'
let advance,prepared,sent=0
self.onmessage=({data})=>{
 try{
  const {a,b,options,progressive,drain}=data
  if(data.batch){
   self.postMessage({result:simulateLeague(a,b,options)})
   return
  }
  if(progressive){
   sent=0
   prepared=null
   advance=liveWindow(a,b,options)
  }
  // Prepare the next window on this thread while the current minute is on air.
  // Never send the new result until the viewer asks for the next minute.
  let match=prepared||(advance?advance(drain,data.choices):planLiveMatch(a,b,options))
  if(prepared&&drain&&!prepared.halftime&&!prepared.complete){
   const rest=advance(true)
   match={...rest,timeline:prepared.timeline.concat(rest.timeline),
    playbackBudget:prepared.playbackBudget.concat(rest.playbackBudget)}
  }
  prepared=null
  // Only release buffers when the generator no longer needs the previous pose.
  const buffers=match.complete===false?[]:match.timeline.flatMap(f=>f.segments.flatMap(s=>
   s.xyz?[s.samples.buffer,s.xyz.buffer]:[s.samples.buffer]))
  // Send each event once while streaming. Always return the authoritative
  // full list at the final whistle, including amendments to earlier events.
  if(match.complete===false){
   const offset=sent
   sent=match.result.events.length
   match={...match,eventOffset:offset,result:{...match.result,events:match.result.events.slice(offset)}}
  }
  self.postMessage(match,[...new Set(buffers)])
  if(match.complete===false&&!match.halftime)prepared=advance(false)
 }catch(err){self.postMessage({error:String(err)})}
}

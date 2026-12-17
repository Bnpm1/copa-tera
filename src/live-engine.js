import {planLiveMatch} from './App.jsx';
self.onmessage=({data:{a,b,options}})=>{
 try{
  const match=planLiveMatch(a,b,options);
  const buffers=match.timeline.flatMap(f=>f.segments.map(s=>s.samples.buffer));
  self.postMessage(match,buffers);
 }catch(err){self.postMessage({error:String(err)})}
};

// Incremental trajectory compiler: only a few upcoming phases are computed on demand.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const radarDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const radarFoot=(v,i)=>({x:clamp(v.x+(i===0?16:-16),8,992),y:clamp(v.y+4,8,542)});
const lerpRadar=(a,b,t)=>a+(b-a)*t;
function spreadRadar(players,ids,sides,anchors=[],distance=45,passes=8){
 const fixed=new Set(anchors.filter(Boolean));
 for(let k=0;k<passes;k++)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=players[ids[i]],b=players[ids[j]];if(!a||!b)continue;const same=sides[ids[i]]===sides[ids[j]],minimum=same?distance:25;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=minimum||fixed.has(ids[i])&&fixed.has(ids[j]))continue;
  if(d<.001){const angle=(i*2.399963+j*.71)%6.283;dx=Math.cos(angle)*.001;dy=Math.sin(angle)*.001;d=.001;}
  const push=(minimum-d)/Math.max(d,.001),fa=fixed.has(ids[i])?0:fixed.has(ids[j])?1:.5,fb=fixed.has(ids[j])?0:fixed.has(ids[i])?1:.5;
  a.x=clamp(a.x-dx*push*fa,32,968);a.y=clamp(a.y-dy*push*fa,25,525);b.x=clamp(b.x+dx*push*fb,32,968);b.y=clamp(b.y+dy*push*fb,25,525);
 }
 return players;
}
function radarHermite(a,b,va,vb,t,d){const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a+(t3-2*t2+t)*d*va+(-2*t3+3*t2)*b+(t3-t2)*d*vb;}
function baseRadarSample(seg,u){
 const ease=u*u*(3-2*u),players={};for(const id of seg.ids){const a=seg.start.players[id],b=seg.end.players[id],v0=seg.v0[id]||{x:0,y:0},v1=seg.v1[id]||{x:0,y:0};players[id]={x:radarHermite(a.x,b.x,v0.x,v1.x,u,seg.duration),y:radarHermite(a.y,b.y,v0.y,v1.y,u,seg.duration)};}
 const flying=['pass','shot','cross'].includes(seg.kind),v=flying?1-Math.pow(1-u,1.35):ease,owner=u>=.999999?seg.end.owner:seg.kind==='carry'?seg.end.owner:seg.kind==='contact'||seg.kind==='hold'?seg.start.owner:null;
 let ball={x:lerpRadar(seg.start.ball.x,seg.end.ball.x,v),y:lerpRadar(seg.start.ball.y,seg.end.ball.y,v)};
 if(seg.kind==='carry'&&owner&&players[owner]){const side=seg.sides[owner],foot=radarFoot(players[owner],side),a=radarFoot(seg.start.players[owner],side),b=radarFoot(seg.end.players[owner],side);ball={x:foot.x+lerpRadar(seg.start.ball.x-a.x,seg.end.ball.x-b.x,ease),y:foot.y+lerpRadar(seg.start.ball.y-a.y,seg.end.ball.y-b.y,ease)};}
 return {players,ball,owner,flight:flying&&u<.999999?{from:seg.start.ball,kind:seg.kind}:null,visualAction:seg.label};
}
// Collision-aware movement, not a render-time teleport: every candidate is checked against teammates.
function reserveRadarSpace(previous,wanted,ids,sides,dt,anchors,forwardCarrier=null){
 const current=Object.fromEntries(ids.map(id=>[id,{...(previous[id]||wanted[id])}]));
 const order=[...ids].sort((a,b)=>Number(anchors.includes(b))-Number(anchors.includes(a)));
 const cap=.175*dt,minGap=34;
 for(const id of order){const from=current[id],goal=wanted[id],dx=goal.x-from.x,dy=goal.y-from.y,len=Math.hypot(dx,dy);if(len<.0001)continue;const step=Math.min(len,cap),angle=Math.atan2(dy,dx);
  const allowed=p=>(id!==forwardCarrier||(sides[id]===0?p.x-from.x:from.x-p.x)>=-.00001)&&ids.every(other=>other===id||sides[other]!==sides[id]||radarDistance(p,current[other])>=minGap-.00001);
  const direct={x:clamp(from.x+dx/len*step,32,968),y:clamp(from.y+dy/len*step,25,525)};if(allowed(direct)){current[id]=direct;continue;}let best=null,score=-Infinity;
  for(const scale of [1,.65,.32])for(const turn of [0,.52,-.52,1.05,-1.05,1.57,-1.57]){const p={x:clamp(from.x+Math.cos(angle+turn)*step*scale,32,968),y:clamp(from.y+Math.sin(angle+turn)*step*scale,25,525)};if(!allowed(p))continue;const value=radarDistance(from,goal)-radarDistance(p,goal)-Math.abs(turn)*.07;if(value>score){score=value;best=p;}if(turn===0&&scale===1){best=p;score=Infinity;break;}}if(best)current[id]=best;
 }
 return current;
}
function* bakeRadarPaths(frames){
 const offsets={};let previous=null,prevBall=null;
 for(let frameIndex=0;frameIndex<frames.length;frameIndex++){const frame=frames[frameIndex];for(const seg of frame.segments){
  const ids=seg.ids,steps=Math.max(1,Math.ceil(seg.duration/25)),dt=seg.duration/steps,contactId=seg.kind==='contact'&&seg.start.owner!==seg.end.owner?seg.end.owner:null,contactBall=contactId?(prevBall||seg.start.ball):null,origin=previous?Object.fromEntries(ids.map(id=>[id,{...(previous[id]||seg.start.players[id])}])):seg.start.players,carrier=seg.kind==='carry'||seg.kind==='hold'?seg.end.owner:null,stationary=seg.kind==='contact'&&seg.start.owner!==seg.end.owner?seg.start.owner:seg.kind==='hold'?carrier:null;
  seg.samples=new Float32Array((steps+1)*ids.length*2);seg.samplesCount=steps;
  for(let k=0;k<=steps;k++){
   const u=k/steps,base=baseRadarSample(seg,u).players;if(contactId&&base[contactId]){const a=seg.start.players[contactId],dir=seg.sides[contactId]===0?1:-1,target={x:clamp(contactBall.x-dir*16,32,968),y:clamp(contactBall.y-4,25,525)},t=u*u*(3-2*u);base[contactId]={x:lerpRadar(a.x,target.x,t),y:lerpRadar(a.y,target.y,t)};}if(carrier&&base[carrier]&&seg.kind==='carry'){const a=seg.start.players[carrier],b=seg.end.players[carrier],p=origin[carrier],dir=seg.sides[carrier]===0?1:-1;const dx=dir*Math.max(0,dir*(b.x-a.x)),dy=b.y-a.y,t=u*u*(3-2*u);base[carrier]={x:clamp(p.x+dx*t,32,968),y:clamp(p.y+dy*t,25,525)};}if(stationary&&base[stationary])base[stationary]={...origin[stationary]};
   for(const id of ids)if(!offsets[id])offsets[id]={x:0,y:0,vx:0,vy:0};
   if(k===0&&previous){for(const id of ids)if(previous[id]){offsets[id].x=previous[id].x-base[id].x;offsets[id].y=previous[id].y-base[id].y;}}
   let current={};for(const id of ids)current[id]={x:base[id].x+offsets[id].x,y:base[id].y+offsets[id].y};
   if(k>0){const force={};for(const id of ids)force[id]={x:-offsets[id].x*.025,y:-offsets[id].y*.025};
    for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const ai=ids[i],bi=ids[j],a=current[ai],b=current[bi],same=seg.sides[ai]===seg.sides[bi],gap=same?51:28;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=gap)continue;if(d<1){const ang=(i*2.399963+j*.71)%6.283;dx=Math.cos(ang);dy=Math.sin(ang);d=1;}const push=(gap-d)/gap*.15,pa=seg.end.owner===ai||seg.start.owner===ai,pb=seg.end.owner===bi||seg.start.owner===bi;if(!pa){force[ai].x-=dx/d*push;force[ai].y-=dy/d*push;}if(!pb){force[bi].x+=dx/d*push;force[bi].y+=dy/d*push;}}
    for(const id of ids){const o=offsets[id],anchor=id===seg.end.owner||id===seg.start.owner&&['carry','contact','hold'].includes(seg.kind);let vx=anchor?-o.x*.008:force[id].x,vy=anchor?-o.y*.008:force[id].y;if(id===stationary||id===carrier&&seg.kind==='carry'){o.x=0;o.y=0;o.vx=0;o.vy=0;vx=0;vy=0;}const cap=anchor?.055:.085,mag=Math.hypot(vx,vy);if(mag>cap){vx*=cap/mag;vy*=cap/mag;}const blend=1-Math.exp(-dt/130);o.vx+=(vx-o.vx)*blend;o.vy+=(vy-o.vy)*blend;o.x=clamp(o.x+o.vx*dt,-55,55);o.y=clamp(o.y+o.vy*dt,-55,55);current[id]={x:clamp(base[id].x+o.x,32,968),y:clamp(base[id].y+o.y,25,525)};o.x=current[id].x-base[id].x;o.y=current[id].y-base[id].y;}
   }
   if(!previous){spreadRadar(current,ids,seg.sides,[seg.start.owner],47,30);}else if(k>0){current=reserveRadarSpace(previous,current,ids,seg.sides,dt,[stationary,seg.start.owner,seg.end.owner],seg.kind==='carry'?carrier:null);}else{current=Object.fromEntries(ids.map(id=>[id,{...(previous[id]||current[id])}]));}for(const id of ids){offsets[id].x=current[id].x-base[id].x;offsets[id].y=current[id].y-base[id].y;}for(let i=0;i<ids.length;i++){const p=current[ids[i]],idx=(k*ids.length+i)*2;seg.samples[idx]=p.x;seg.samples[idx+1]=p.y;}
   previous=current;if(k%8===0)yield -1;
  }
  // When a receiver is blocked, extend only this phase until a real contact is possible.
  const arrivalId=contactId||(seg.kind==='reset'?seg.end.owner:null),arrivalBall=contactBall||(seg.kind==='reset'?seg.end.ball:null);if(arrivalId&&previous[arrivalId]&&radarDistance(previous[arrivalId],arrivalBall)>21){const extra=[],maxExtra=420;for(let k=0;k<maxExtra&&radarDistance(previous[arrivalId],arrivalBall)>21;k++){const wanted=Object.fromEntries(ids.map(id=>[id,{...previous[id]}]));const a=previous[arrivalId],dir=seg.sides[arrivalId]===0?1:-1;const candidates=Array.from({length:16},(_,j)=>{const ang=j*Math.PI/8;return {x:clamp(arrivalBall.x+Math.cos(ang)*18,32,968),y:clamp(arrivalBall.y+Math.sin(ang)*18,25,525)};}).filter(p=>radarDistance(p,arrivalBall)<=22.01);candidates.sort((p,q)=>{const cost=t=>radarDistance(a,t)+ids.filter(id=>id!==arrivalId&&seg.sides[id]===seg.sides[arrivalId]).reduce((n,id)=>n+Math.max(0,39-radarDistance(t,previous[id]))*7,0);return cost(p)-cost(q);});const target=candidates[0]||{x:clamp(arrivalBall.x-dir*16,32,968),y:clamp(arrivalBall.y-4,25,525)};wanted[arrivalId]=target;const routeX=target.x-a.x,routeY=target.y-a.y,routeLength=Math.max(1,Math.hypot(routeX,routeY)),ux=routeX/routeLength,uy=routeY/routeLength,nx=-uy,ny=ux;for(const id of ids){if(id===arrivalId||seg.sides[id]!==seg.sides[arrivalId])continue;const p=previous[id],dx=p.x-target.x,dy=p.y-target.y,d=Math.hypot(dx,dy),rx=p.x-a.x,ry=p.y-a.y,along=rx*ux+ry*uy,lateral=rx*nx+ry*ny;if(along>-12&&along<Math.min(routeLength+18,110)&&Math.abs(lateral)<50){const side=lateral>=0?1:-1;const choices=[side,-side].map(sign=>({x:clamp(p.x+nx*sign*(62-Math.abs(lateral)),32,968),y:clamp(p.y+ny*sign*(62-Math.abs(lateral)),25,525)}));choices.sort((p,q)=>Math.abs((q.x-a.x)*nx+(q.y-a.y)*ny)-Math.abs((p.x-a.x)*nx+(p.y-a.y)*ny));wanted[id]=choices[0];}else if(d<43){const ang=d>.01?Math.atan2(dy,dx):ids.indexOf(id)*2.4;wanted[id]={x:clamp(target.x+Math.cos(ang)*47,32,968),y:clamp(target.y+Math.sin(ang)*47,25,525)};}}previous=reserveRadarSpace(previous,wanted,ids,seg.sides,dt,[arrivalId,seg.start.owner]);for(const id of ids)extra.push(previous[id].x,previous[id].y);if(k%8===0)yield -1;}if(extra.length){const n=extra.length/(ids.length*2),old=seg.samples,buf=new Float32Array(old.length+extra.length);buf.set(old);buf.set(extra,old.length);seg.samples=buf;seg.samplesCount+=n;seg.duration+=n*dt;frame.duration+=n*dt;}}
  const endpoint=(id,k)=>{const j=seg.ids.indexOf(id);if(j<0)return null;const index=((k?seg.samplesCount:0)*seg.ids.length+j)*2;return radarFoot({x:seg.samples[index],y:seg.samples[index+1]},seg.sides[id]);};seg.ballStart=prevBall||{...seg.start.ball};const receive=endpoint(seg.end.owner,1);seg.ballEnd=seg.kind==='contact'&&seg.start.owner!==seg.end.owner||seg.kind==='hold'&&!seg.end.owner?{...seg.ballStart}:seg.kind==='reset'?{...seg.end.ball}:receive||{...seg.end.ball};if(seg.kind==='hold'&&seg.end.owner&&origin[seg.end.owner]&&previous[seg.end.owner]){const a=origin[seg.end.owner],b=previous[seg.end.owner];seg.ballEnd={x:seg.ballStart.x+b.x-a.x,y:seg.ballStart.y+b.y-a.y};}seg.looseContact=false;prevBall=seg.ballEnd;}
  yield frameIndex;
 }
 return frames;
}

export async function bakeCooperatively(frames,isCancelled=()=>false){const job=bakeRadarPaths(frames);let last=performance.now();for(;;){if(isCancelled())throw new Error('Preparação cancelada');const r=job.next();if(r.done)return r.value;if(performance.now()-last>=8){await new Promise(resolve=>setTimeout(resolve,0));last=performance.now();}}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=e=>{try{const frames=e.data.frames||e.data,job=bakeRadarPaths(frames);let r;do{r=job.next();if(!r.done&&r.value>=0){const index=r.value,frame=frames[index];if(index>=(e.data.from??0))self.postMessage({index,frame},frame.segments.map(s=>s.samples.buffer));}}while(!r.done);self.postMessage({done:true});}catch(err){self.postMessage({error:String(err?.message||err)});}};
}

export function createRadarStream(frames){const job=bakeRadarPaths(frames);let ready=-1,done=false;const advance=()=>{const n=job.next();if(n.done){done=true;ready=frames.length-1;}else if(n.value>=0)ready=n.value;};return {get ready(){return ready;},ensure(index){while(!done&&ready<index)advance();},pump(index,budget=5){const until=performance.now()+budget;while(!done&&ready<index&&performance.now()<until)advance();return ready>=index;}};}

// Render the first phase immediately; use a dedicated thread for later phases.
export function createRadarPlayback(frames,createWorker){const plan=frames.map(f=>({...f,segments:f.segments.map(s=>({...s}))})),localFrames=plan.map(f=>({...f,segments:f.segments.map(s=>({...s}))}));const local=createRadarStream(localFrames);local.ensure(0);frames[0]=localFrames[0];let ready=0,w=null,disposed=false;const fallback=()=>{w?.terminate();w=null;};try{w=createWorker();w.onmessage=e=>{if(disposed)return;if(e.data.error){fallback();return;}if(e.data.done){w?.terminate();w=null;return;}if(e.data.index===ready+1){frames[e.data.index]=e.data.frame;ready=e.data.index;}else fallback();};w.onerror=fallback;w.onmessageerror=fallback;w.postMessage({frames:plan,from:1});}catch{fallback();}return {get ready(){return ready;},pump(index,budget=5){if(disposed)return true;if(ready>=index)return true;if(w)return false;const done=local.pump(index,budget);for(let i=ready+1;i<=local.ready;i++)frames[i]=localFrames[i];ready=Math.max(ready,local.ready);return done;},dispose(){disposed=true;w?.terminate();w=null;}};}

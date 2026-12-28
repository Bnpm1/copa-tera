// Only volatile pitch frames travel over this channel. Signalling and all
// authoritative match/profile updates remain on the room socket.
export function directLink(signal, receive, latency, lost){
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 let channel,timer,closed=false,pending=[]
 const send=text=>{
  if(channel?.readyState==='open'&&channel.bufferedAmount<4096)channel.send(text)
 }
 const close=()=>{
  closed=true
  clearInterval(timer)
  pc.close()
 }
 const attach=c=>{
  channel=c
  c.onclose=()=>{if(!closed)lost?.()}
  c.onmessage=e=>{
   if(closed||typeof e.data!=='string'||e.data.length>8192)return
   if(!receive){
    if(/^\?\d+(\.\d+)?$/.test(e.data))send(e.data)
   }else if(e.data.startsWith('?')){
    const ms=performance.now()-Number(e.data.slice(1))
    if(ms>=0&&ms<5000)latency(ms)
   }else{
    try{const frame=JSON.parse(e.data);if(frame.type==='frame')receive(frame)}catch{}
   }
  }
  if(receive){
   const start=()=>{
    if(closed||timer)return
    const probe=()=>send('?'+performance.now())
    probe();timer=setInterval(probe,2000)
   }
   c.onopen=start
   if(c.readyState==='open')start()
  }
 }
 pc.onicecandidate=e=>{if(!closed&&e.candidate)signal({ice:e.candidate})}
 pc.onconnectionstatechange=()=>{if(!closed&&pc.connectionState==='failed'){lost?.();close()}}
 async function describe(){
  await pc.setLocalDescription(receive?await pc.createAnswer():await pc.createOffer())
  if(!closed)signal({description:pc.localDescription})
 }
 if(receive)pc.ondatachannel=e=>attach(e.channel)
 else{
  attach(pc.createDataChannel('pitch',{ordered:false,maxRetransmits:0}))
  describe().catch(close)
 }
 return {close,send,async accept({ice,description}){
  if(closed)return
  try{
   if(ice){
    if(pc.remoteDescription)await pc.addIceCandidate(ice)
    else if(pending.length<32)pending.push(ice)
   }else if(description?.type===(receive?'offer':'answer')){
    await pc.setRemoteDescription(description)
    if(receive)await describe()
    for(const candidate of pending)await pc.addIceCandidate(candidate)
    pending=[]
   }
  }catch{close()}
 }}
}

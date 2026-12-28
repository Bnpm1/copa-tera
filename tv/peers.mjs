// Run from root with NODE_PATH pointing to a test install of @roamhq/wrtc.
import {createRequire} from 'node:module'
import {directLink} from './public/direct.js'
import assert from 'node:assert/strict'
const {RTCPeerConnection}=createRequire(import.meta.url)('@roamhq/wrtc')
globalThis.RTCPeerConnection=class extends RTCPeerConnection{constructor(){super({iceServers:[]})}}
async function test(){
  const sleep=ms=>new Promise(done=>setTimeout(done,ms))
  const peers=[],counts=Array(15).fill(0),gaps=[],last=[]
  let lost=0
  for(let i=0;i<15;i++){
   const viewer=directLink(s=>host.accept(JSON.parse(JSON.stringify(s))),d=>{
    if(d.seq===0){counts[i]=-1;return}
    const now=performance.now()
    if(last[i])gaps.push(now-last[i])
    last[i]=now;counts[i]++
   },()=>{},()=>lost++)
   const host=directLink(s=>viewer.accept(JSON.parse(JSON.stringify(s))))
   peers.push({host,viewer})
  }
  for(let k=0;k<100&&counts.includes(0);k++){
   for(const p of peers)p.host.send('{"type":"frame","seq":0}')
   await sleep(100)
  }
  if(counts.includes(0))throw Error('Negotiation timed out '+counts.join())
  counts.fill(0)
  for(let seq=1;seq<=150;seq++){
   const packet=JSON.stringify({type:'frame',seq,pad:'x'.repeat(600)})
   for(const p of peers)p.host.send(packet)
   await sleep(51)
  }
  await sleep(200)
  peers[0].host.close()
  await sleep(500)
  gaps.sort((a,b)=>a-b)
  for(const {host,viewer} of peers){viewer.close();host.close()}
  return {counts,lost,p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1)}
 }
 const result=await test()
 console.log(result)
 assert.ok(result.counts.every(n=>n>=148))
 assert.ok(result.lost>0)
process.exit(0)

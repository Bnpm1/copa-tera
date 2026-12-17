// Local, opt-in Web Audio. No audio or microphone data is sent through the relay.
let audio,stands,filter,master,level=.75
export function crowdVolume(v){level=v;if(master)master.gain.setTargetAtTime(v,audio.currentTime,.025)}
export function crowd(on){
 if(!on){audio?.suspend();return}
 if(audio){audio.resume();return}
 audio=new AudioContext()
 master=audio.createGain();master.gain.value=level;master.connect(audio.destination)
 const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.76+.16*Math.sin(8*Math.PI*i/samples.length))
 const noise=audio.createBufferSource();filter=audio.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=760;filter.Q.value=.7
 stands=audio.createGain();stands.gain.value=.065
 noise.buffer=buffer;noise.loop=true;noise.connect(filter).connect(stands).connect(master);noise.start()
}
const rhythms={
 MBJ:[128,.16,[0,1,3,4,6,7]],
 XPP:[160,.135,[0,2,3,5,6,7]],
 IJU:[92,.23,[0,1,4,5,6]],
 GDF:[111,.18,[0,1,2,4,5,6,8]]
}
export function supportBeat(ctx,out,club){
 const profile=rhythms[club]
 if(!profile)return
 const [pitch,step,beats]=profile,start=ctx.currentTime
 for(const beat of beats){
  const at=start+step*beat,drum=ctx.createOscillator(),gain=ctx.createGain()
  drum.frequency.setValueAtTime(pitch*(beat%2?1.26:1),at)
  drum.frequency.exponentialRampToValueAtTime(pitch*.5,at+.11)
  gain.gain.setValueAtTime(.001,at)
  gain.gain.linearRampToValueAtTime(beat%2?.045:.08,at+.01)
  gain.gain.exponentialRampToValueAtTime(.001,at+.15)
  drum.connect(gain).connect(out);drum.start(at);drum.stop(at+.16)
 }
}
export function cue(goal=false,club){
 if(audio?.state!=='running')return
 supportBeat(audio,master,club)
 const t=audio.currentTime
 if(goal){
  const finalPush=goal==='GOL DECISIVO'||goal==='EMPATE NO FIM'
  const peak=goal==='chance'?.15:finalPush?.52:.38,duration=goal==='chance'?.48:finalPush?2.6:1.55
  if(finalPush){
   // Short drum pulses beneath the stands, only on a late equaliser or lead.
   for(const beat of [0,.26,.52,1.04,1.3,1.56]){
    const drum=audio.createOscillator(),gain=audio.createGain(),at=t+beat
    drum.frequency.setValueAtTime(105,at);drum.frequency.exponentialRampToValueAtTime(50,at+.15)
    gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(.10,at+.015)
    gain.gain.exponentialRampToValueAtTime(.001,at+.19)
    drum.connect(gain).connect(master);drum.start(at);drum.stop(at+.2)
   }
  }
  filter.frequency.setTargetAtTime(850+Math.random()*480,t,.2)
  stands.gain.cancelScheduledValues(t);stands.gain.setTargetAtTime(peak,t,.13)
  for(let i=1;i<=4;i++)stands.gain.setTargetAtTime(peak*(i%2?.62:1),t+i*duration/5,.06)
  stands.gain.setTargetAtTime(.065,t+duration,.72);filter.frequency.setTargetAtTime(760,t+duration,.8);return
 }
 for(const freq of [1930,2010]){
  const o=audio.createOscillator(),v=audio.createGain()
  o.frequency.value=freq;o.frequency.linearRampToValueAtTime(freq+120,t+.16)
  v.gain.value=.001;v.gain.linearRampToValueAtTime(.025,t+.04);v.gain.exponentialRampToValueAtTime(.001,t+.46)
  o.connect(v).connect(master);o.start();o.stop(t+.47)
 }
}

// Local, opt-in Web Audio. No audio or microphone data is sent through the relay.
let audio,stands
export function crowd(on){
 if(!on){audio?.suspend();return}
 if(audio){audio.resume();return}
 audio=new AudioContext()
 const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.76+.16*Math.sin(8*Math.PI*i/samples.length))
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=760;filter.Q.value=.7
 stands=audio.createGain();stands.gain.value=.065
 noise.buffer=buffer;noise.loop=true;noise.connect(filter).connect(stands).connect(audio.destination);noise.start()
}
export function cue(goal=false){
 if(audio?.state!=='running')return
 const t=audio.currentTime
 if(goal){
  stands.gain.cancelScheduledValues(t);stands.gain.setTargetAtTime(.48,t,.13);stands.gain.setTargetAtTime(.065,t+1.3,.85);return
 }
 for(const freq of [1930,2010]){
  const o=audio.createOscillator(),v=audio.createGain()
  o.frequency.value=freq;o.frequency.linearRampToValueAtTime(freq+120,t+.16)
  v.gain.value=.001;v.gain.linearRampToValueAtTime(.025,t+.04);v.gain.exponentialRampToValueAtTime(.001,t+.46)
  o.connect(v).connect(audio.destination);o.start();o.stop(t+.47)
 }
}

import React,{useEffect,useRef,useState} from 'react'
import {Radio,Settings} from './Icons.jsx'
export function createNarration({GROUNDS,venue,classic,commentaryLine,cls,Btn}){
const voiceVariants={offside:3,pass:3,save:5,build:3,shot:4,cross:3,corner:3,post:2,foul:2,block:2,dribble:2,tackle:3,pen:3,miss:3,passMiss:3,clearance:3,yellow:2,goalkick:2};
function voiceClip(key,event,r,home,away,counters){
 if(key==='start'&&!r.final){
  if(/semi/i.test(r.stage||''))return 'semiStart';
  if(classic(home.id,away.id))return 'derbyStart';
 }
 if(event&&['save','post','corner','shot','clearance','pass','red'].includes(key)){
  const diff=event.score[event.side]-event.score[1-event.side];
  if(key==='save'&&event.delivery)return 'saveHeader';
  if(key==='save'&&event.minute>=80&&diff===-1)return 'saveLead';
  if(key==='corner'&&event.minute>=88)return 'cornerLate';
  if(key==='shot'&&event.minute>=85&&diff===-1)return 'shotLate';
  if(key==='post'&&!diff&&event.minute<85)return 'postLevel';
  if(key==='red'&&event.minute>=80)return 'lateRed';
  if(key==='clearance'&&event.delivery)return 'headerClear';
  if(key==='pass'&&event.counter&&event.minute%3!==0)return 'passCounter';
 }
 if(key==='pass'&&event.intent){
  const call={switch:'switchBall',reset:'resetBall',run:'runBall',escape:'exitBall'}[event.intent];
  if(call&&counters.lastPass!==call){counters.lastPass=call;return call}
  counters.lastPass=null;
 }
 if(key==='post'&&event.minute>=85)return 'postLate';
 if(key==='save'&&event.minute>=85&&event.score[0]===event.score[1])return 'lateStop';
 if(r.final&&key==='start')return 'finalStart';
 if(r.final&&key==='end')return 'finalEnd';
 if(r.final&&key==='miss')return 'finalMiss';
 if(key==='end'&&r.pen)return 'penWin';
 if(key==='end')return r.pen?'penEnd':r.score[0]===r.score[1]?'drawEnd':'end';
 if(key==='start'&&!GROUNDS[home.id]?.[4]&&Object.hasOwn(GROUNDS,home.id)&&!home.groundName)return 'start-'+home.id;
 if(key==='goal'){
  const club=[home,away][event.side],d=event.score[event.side]-event.score[1-event.side];
  if(event.penaltyKick)return r.final?'penGoalFinal':'penaltyGoal';
  if(!d&&event.minute>=85)return 'lateEqual';
  if(r.final&&!d)return 'finalEqual';
  if(r.final&&!counters.finalGoal){counters.finalGoal=1;return 'finalGoal'}
  
  if(d===0)return 'equal';
  if(d===1&&r.events.slice(0,event.minute-1).some(e=>e.score[event.side]<e.score[1-event.side]))return event.minute>=85?'turnLate':'turn';
  if(event.minute>90&&d===1)return 'goalStoppage';
  if(d===1&&event.minute>=85)return event.minute>=90?'leadLate':'late';
  if(event.minute<=5)return 'goalEarly';
  if(event.counter)return 'goalCounter';
  if(classic(home.id,away.id)&&!counters.derby){counters.derby=true;return 'goalDerby'}
  if(d>=2&&event.minute%2===0)return 'goalExtend';
  if(event.delivery)return 'header';
  if(!GROUNDS[club.id]?.[4]&&Object.hasOwn(GROUNDS,club.id)&&event.minute%2)return 'goal-'+club.id;
  if(event.score[0]+event.score[1]===1)return 'goalFirst';
  return d===1?'winner':event.minute%3===0?'goalBurst':event.minute%2?'goal':'goal2';
 }
 const n=voiceVariants[key]||1;
 // Vary the opening call on each fixture, then rotate without repeats.
 const index=(counters[key]??(Array.from(String(r.id)).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)+(event?.minute||0)))%n;
 counters[key]=index+1;
 return index?key+(index+1):key;
}
function VoicePanel({home,away,r,step,event,phase,penalty,pp,paused,done,speed}){
 const synth=typeof window!=='undefined'&&window.speechSynthesis,available=!!synth&&typeof SpeechSynthesisUtterance!=='undefined';
 const counts=useRef({}),pending=useRef(null);
 const [voices,Voices]=useState([]),[enabled,Enable]=useState(false),[warning,Warn]=useState(''),[volume,Volume]=useState(.8),[choice,Choice]=useState('builtin');
 const [sample,Sample]=useState('finalStart');
 const samples={derbyStart:['Clássico','É clássico! A rivalidade entra em campo.'],semiStart:['Semifinal','Começa a semifinal! Vale uma vaga na decisão.'],saveHeader:['Cabeceio defendido','Subiu de cabeça, e o goleiro segurou!'],goalStoppage:['Gol nos acréscimos','Gol nos acréscimos! Muda tudo no fim!'],turnLate:['Virada no fim','Virou o jogo no fim!'],lateStop:['Defesa no fim','Defendeu! Continua tudo igual!'],runBall:['Passe em profundidade','Olha o passe nas costas da defesa!'],goalFirst:['Primeiro gol','É gol! Tá aberto o placar!'],finalStart:['Final','Vai começar a grande final!'],goal2:['Gol','É gol! Balançou a rede!'],turn:['Virada','Virou o jogo!'],save2:['Defesa','Que defesa do goleiro!'],lateEqual:['Empate','Tudo igual nos minutos finais!'],penWin:['Pênaltis','Vitória nos pênaltis!']};
 const [duration,Duration]=useState(0);const [playing,Playing]=useState(false);
 const [highlights,Highlights]=useState(false),[expanded,Expand]=useState(false);const last=useRef(''),current=useRef(null),player=useRef(null);
 function stop(){pending.current=null;player.current?.pause();if(current.current){current.current=null;synth?.cancel();}}
 useEffect(()=>{
  if(!available)return ()=>stop();
  const refresh=()=>Voices(synth.getVoices().filter(v=>/^pt([-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(/br/i.test(b.lang))-Number(/br/i.test(a.lang))));
  refresh();synth.addEventListener('voiceschanged',refresh);return()=>{stop();synth.removeEventListener('voiceschanged',refresh);};
 },[]);
 function playClip(key){
  const el=player.current;if(!el)return;
  if(['end','second'].includes(key)&&!el.paused&&!el.ended){
   pending.current=()=>playClip(key);return;
  }
  pending.current=null;
  const file=voiceClip(key,event,r,home,away,counts.current);
  if(key===event?.type&&['pass','save','post','corner','shot','clearance','red'].includes(key)){
   if(counts.current.lastCall===file&&event.minute-counts.current.calledAt<5)return;
   counts.current.lastCall=file;counts.current.calledAt=event.minute;
  }
  el.preservesPitch=true;
  el.src=new URL('voz/'+file+'.mp3',document.baseURI).href;el.volume=volume;el.playbackRate=speed>1?1.08:key==='goal'?(r.final?1.06:event.minute>=85?1.04:1):key==='build'?.97:1;
  el.play().catch(err=>{if(err.name!=='AbortError'&&player.current===el){Enable(false);Warn('Áudio indisponível. Confira a permissão de som do site.');}});
 }
 function speak(text,priority=false,clip=event?.type){
  if(!text||!volume)return;
  if(!available||!selected){if(priority||player.current?.paused)playClip(clip);return;}
  if(current.current&&!priority&&synth.speaking)return;
  stop();
  const msg=new SpeechSynthesisUtterance(text),voice=selected;
  if(voice)msg.voice=voice;msg.lang=voice?.lang||'pt-BR';msg.rate=speed>1?1.12:clip==='goal'?1.08:clip==='build'?.96:event?.counter?1.09:event?.minute>=80?1.05:1.01;msg.pitch=clip==='goal'?(r.final?1.27:1.08+(event?.minute%4||0)*.035):clip==='end'?.93:['post','save'].includes(clip)?1.14:event?.counter?1.07:1;msg.volume=volume;
  msg.onerror=()=>{if(current.current===msg){current.current=null;Choice('builtin');playClip(clip);}};
  msg.onend=()=>{if(current.current===msg)current.current=null;};
  current.current=msg;try{synth.speak(msg);}catch{msg.onerror();}
 }
 useEffect(()=>{
  if(!enabled||paused){stop();return;}
  const key=r.id+'-'+step+'-'+done;if(last.current===key)return;
  last.current=key;
  if(done){speak('Fim de jogo! '+home.name+' '+r.score[0]+', '+away.name+' '+r.score[1]+(r.pen?'. Nos pênaltis, '+r.pen.join(' a '):''),true,'end');return;}
  if(penalty){if(pp===0&&speed<=1&&penalty.side===0&&[1,6].includes(penalty.round))speak(penalty.round===1?'Agora é nos pênaltis!':'Cobranças alternadas!',true,penalty.round===1?'penStart':'penSudden');if(pp===2)speak(penalty.success?'Gol de '+penalty.name:penalty.outcome==='save'?'Defendeu '+penalty.keeper:'Perdeu '+penalty.name,true,penalty.success?'pen':penalty.outcome==='save'?'save':'miss');return;}
  if(step===(event.firstEnd??45)*4&&speed<=1){speak('Começa o segundo tempo!',true,'second');return;}
  if(event.kickoff&&event.secondEnd&&phase===0&&speed<=1){speak(event.minute===event.secondEnd+1?'Começa a prorrogação!':'Bola rolando no segundo tempo da prorrogação!',true,'start');return;}
  if(step===(event.firstEnd??45)*4-1&&speed<=1&&!['goal','red','var','penaltyMiss'].includes(event.type)){speak('Apita o árbitro. Intervalo!',true,'half');return;}
  if(phase===0&&event?.counter&&speed<=1&&!highlights&&event.minute%3===0)speak('Olha o contra-ataque!',false,event.minute%2?'counter1':'counter2');
  if(phase!==3)return;
  let line=commentaryLine(event,[home,away],speed>1||highlights);
  if(selected&&event.type==='goal'){
   const i=event.side,turn=event.score[i]-event.score[1-i]===1&&r.events.slice(0,event.minute-1).some(e=>e.score[i]<e.score[1-i]);
   line=(turn?'Virou o jogo! ':r.final?'É gol na final! ':event.minute>=88?'No fim do jogo! ':'')+line;
  }
  if(selected&&speed===1&&!highlights&&!line&&event.minute>=75&&event.minute%7===0){
   const [a,b]=event.score;
   line=a===b?'Tudo em aberto. O próximo gol pode decidir.':Math.abs(a-b)===1?'Só um gol de diferença. '+[home,away][a<b?0:1].name+' precisa reagir.':'Vantagem de '+Math.abs(a-b)+' gols para '+[home,away][a>b?0:1].name+'.';
  }
  if(selected&&speed===1&&!highlights&&!line&&event.minute%6===0){
   line=event.score[0]===event.score[1]?'Tudo igual por aqui. Quem vai desempatar?':('Na frente, '+[home,away][event.score[0]>event.score[1]?0:1].name+'. '+event.score.join(' a '));
  }
  speak(line,['goal','red','var','post','penaltyMiss'].includes(event?.type));
 },[enabled,paused,step,done,r.id]);
 const selected=choice==='builtin'?null:voices.find(v=>v.voiceURI===choice);
 return <div className="voice-controls">
 <audio onLoadedMetadata={e=>Duration(e.currentTarget.duration)} ref={player} preload="none" onError={()=>{if(enabled){Enable(false);Warn('Áudio indisponível. Selecione outra voz ou confira os arquivos da transmissão.');}}} onPlaying={()=>Playing(true)} onPause={()=>Playing(false)} onEnded={()=>{Playing(false);const next=pending.current;pending.current=null;next?.();}} hidden/><Btn gold={enabled} aria-pressed={enabled} onClick={()=>{Warn('');stop();Enable(!enabled);last.current=r.id+'-'+step+'-'+done;if(!enabled&&done)speak("Fim de jogo!",true,"end");else if(!enabled&&!paused&&step<4)speak('Tera TV. '+venue(home).name+'. '+home.name+' contra '+away.name+'!',true,'start');}}><Radio size={15}/>{enabled?'Desligar narração':'Ativar narração'}</Btn>
 <button type="button" className="voice-options" aria-label="Ajustes da narração" aria-expanded={expanded} onClick={()=>Expand(!expanded)}><Settings size={16}/> Áudio</button>
 {expanded&&<><select aria-label="Voz da narração" className={cls.input} value={selected?.voiceURI||'builtin'} onChange={e=>{stop();Choice(e.target.value);Warn('');}}><option value="builtin">Tera TV • Brasil (neural)</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} • {v.localService?'Local':'Online'}</option>)}</select>
 {voices.some(v=>v.localService)&&<Btn onClick={()=>{stop();Choice(voices.find(v=>v.localService).voiceURI)}}>Narrar nomes • voz local</Btn>}{!paused&&!done&&<Btn disabled={!volume} onClick={()=>speak('Você está na Tera TV. Tudo pronto para a bola rolar!',true,'test')}>Ouvir amostra</Btn>}<small>{selected?selected.localService?'Voz instalada':'Voz online':playing&&duration?'Clipe · '+duration.toFixed(1)+' s':voices.length?'Voz do jogo e opções do navegador':'Voz do jogo · nenhuma voz pt-BR detectada'}</small>
 <label><input type="checkbox" checked={highlights||speed>1} disabled={speed>1} onChange={e=>Highlights(e.target.checked)}/>Só lances decisivos</label>
 {(paused||done)&&<><select className={cls.input} aria-label="Amostra da narração" value={sample} onChange={e=>{stop();Sample(e.target.value)}}>{Object.entries(samples).map(([id,[label]])=><option key={id} value={id}>{label}</option>)}</select>
 <Btn disabled={!volume} onClick={()=>{stop();Warn('');speak(samples[sample][1],true,sample)}}>Ouvir amostra</Btn></>}
 <label>Volume {Math.round(volume*100)}%<input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{Volume(+e.target.value);if(player.current)player.current.volume=+e.target.value;if(+e.target.value===0)stop();}}/></label></>}
 {(warning||expanded&&(!selected||speed>1||selected?.localService===false))&&<small>{warning||(!selected?(playing?'Reproduzindo • Tera TV':'Voz brasileira pré-gravada • reprodução local. '):'')+(selected?.localService===false?'Voz online do navegador. ':'')+(speed>1?'Em velocidade acelerada, apenas lances decisivos.':'')}</small>}
 </div>
}

return VoicePanel
}

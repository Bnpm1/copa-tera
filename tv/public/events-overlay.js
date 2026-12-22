// Avisos curtos sobre o campo, usados pela Copa Tera e pela Tera TV.
// Só apresentação: nada aqui altera a partida.
const kinds={
 goal:{title:'GOL!',icon:'⚽',ms:1700,rank:3},
 red:{title:'Cartão vermelho',icon:'🟥',ms:2400,rank:2},
 yellow:{title:'Cartão amarelo',icon:'🟨',ms:2000,rank:1},
 injury:{title:'Lesão',icon:'✚',ms:2000,rank:1},
 corner:{title:'Escanteio',icon:'⚑',ms:1600,rank:0},
 foul:{title:'Falta',icon:'✋',ms:1500,rank:0},
 danger:{title:'Ataque perigoso',icon:'»',ms:1500,rank:0}
}
// Which notice a revealed match event deserves, if any.
export function noticeFor({type,card,goal}){
 if(goal||type==='goal')return 'goal'
 if(type==='red')return 'red'
 if(card)return 'yellow'
 return ['corner','foul','injury'].includes(type)?type:null
}
export function createOverlay(host){
 const layer=document.createElement('div')
 layer.className='event-layer';layer.setAttribute('role','status');layer.setAttribute('aria-live','polite')
 host.append(layer)
 let timer,playing,queued
 function clear(){
  clearTimeout(timer);playing=queued=null;layer.replaceChildren()
 }
 function play(item){
  const kind=kinds[item.kind]
  playing=item
  const box=document.createElement('div'),icon=document.createElement('i'),text=document.createElement('div')
  const title=document.createElement('strong'),detail=document.createElement('span')
  box.className='event-notice '+item.kind
  box.style.setProperty('--team',item.color||'#67f4cd')
  box.style.setProperty('--life',kind.ms+'ms')
  icon.textContent=kind.icon;icon.setAttribute('aria-hidden','true')
  title.textContent=kind.title
  detail.textContent=item.detail||''
  text.append(title,detail);box.append(icon,text)
  layer.replaceChildren(box)
  timer=setTimeout(()=>{
   const next=queued
   clear()
   if(next)play(next)
  },kind.ms)
 }
 return {
  // A goal or a red card interrupts. Smaller notices wait their turn, one deep.
  show(kind,{detail,color}={}){
   if(!kinds[kind]||document.hidden)return
   const item={kind,detail,color}
   if(!playing)return play(item)
   if(kinds[kind].rank>kinds[playing.kind].rank){clearTimeout(timer);queued=null;return play(item)}
   if(kind!=='danger'&&(!queued||kinds[kind].rank>=kinds[queued.kind].rank))queued=item
  },
  clear,
  destroy(){clear();layer.remove()}
 }
}
// "Ataque perigoso": one side holds the final third for a moment. Depth runs
// from 0 (own goal line) to 1 (the rival goal line).
export function dangerWatch(){
 let side=null,since=0,held=0,fired=-Infinity
 return (now,owner,depth)=>{
  if(owner!=null){
   if(depth<.72){side=null;return null}
   if(owner!==side){side=owner;since=now}
   held=now
  }else if(side===null||now-held>700){side=null;return null}
  if(now-since<900||now-fired<12000)return null
  fired=now
  return side
 }
}

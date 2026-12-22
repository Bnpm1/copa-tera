// Avisos sobre o campo, usados pela Copa Tera e pela Tera TV.
// Só apresentação: nada aqui altera a partida.
const kinds={
 goal:{title:'GOOOL!',icon:'⚽',ms:2600,rank:4},
 aura:{title:'Aura ativada',icon:'✦',ms:1800,rank:3},
 red:{title:'Cartão vermelho',icon:'🟥',ms:2400,rank:2},
 yellow:{title:'Cartão amarelo',icon:'🟨',ms:2000,rank:1},
 injury:{title:'Lesão',icon:'✚',ms:2000,rank:1},
 corner:{title:'Escanteio',icon:'⚑',ms:1600,rank:0},
 foul:{title:'Falta',icon:'✋',ms:1500,rank:0},
 danger:{title:'Ataque perigoso',icon:'»',ms:1500,rank:0}
}
export const auraNames={GOL:'Muralha lendária',ZAG:'Corte salvador',MEI:'Visão de jogo',ATA:'Instinto de artilheiro'}
// Which notice a revealed match event deserves, if any.
export function noticeFor({type,card,goal}){
 if(goal||type==='goal')return 'goal'
 if(type==='red')return 'red'
 if(card)return 'yellow'
 return ['corner','foul','injury','aura'].includes(type)?type:null
}
const make=(tag,className,text)=>{
 const node=document.createElement(tag)
 if(className)node.className=className
 if(text)node.textContent=text
 return node
}
export function createOverlay(host){
 const layer=make('div','event-layer')
 layer.setAttribute('role','status');layer.setAttribute('aria-live','polite')
 host.append(layer)
 let timer,playing,queued
 function clear(){
  clearTimeout(timer);playing=queued=null;layer.replaceChildren();host.classList.remove('field-shake')
 }
 function play(item){
  const kind=kinds[item.kind]
  playing=item
  const box=make('div','event-notice '+item.kind),text=make('div','notice-text')
  box.style.setProperty('--team',item.color||'#2ef2c2')
  box.style.setProperty('--life',kind.ms+'ms')
  const icon=make('i','notice-icon',kind.icon);icon.setAttribute('aria-hidden','true')
  const title=make('strong','',kind.title),detail=make('span','',item.detail||'')
  host.classList.remove('field-shake')
  if(item.kind==='goal'){
   // Crest, then the shout, then the scorer.
   const crest=make('i','notice-crest');crest.setAttribute('aria-hidden','true')
   if(item.crest)crest.append(item.crest);else crest.textContent=kind.icon
   text.append(title,detail)
   box.append(make('b','speed-lines'),crest,text)
   void host.offsetWidth
   host.classList.add('field-shake')
  }else if(item.kind==='aura'){
   box.dataset.sector=item.sector||'MEI'
   const move=make('em','',auraNames[item.sector]||'')
   text.append(title,detail,move)
   box.append(make('b','speed-lines'),icon,text)
  }else{
   text.append(title,detail);box.append(icon,text)
  }
  layer.replaceChildren(box)
  timer=setTimeout(()=>{
   const next=queued
   clear()
   if(next)play(next)
  },kind.ms)
 }
 return {
  // A goal, an aura or a red card interrupts. Smaller notices wait, one deep.
  show(kind,options={}){
   if(!kinds[kind]||document.hidden)return
   const item={...options,kind}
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

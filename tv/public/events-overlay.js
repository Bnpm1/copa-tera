// Avisos sobre o campo, usados pela Copa Tera e pela Tera TV.
// Só apresentação: nada aqui altera a partida.
import {faceStyle} from './limoeiro.js'
import {genericFace} from './portrait.js'
import {photoURL} from './photos.js'
import {goalPhrase,goalOrder} from './goal-phrases.js'
const kinds={
 shot:{title:'PRA FORA!',icon:'↗',ms:1450,rank:2},
 post:{title:'Na trave!',icon:'Ⅱ',ms:1550,rank:2},
 spectacular:{title:'DEFESAÇA!',icon:'✋',ms:1750,rank:2},
 save:{title:'Defesa!',icon:'✋',ms:1050,rank:0},
 var:{title:'Gol anulado',icon:'×',ms:1900,rank:3},
 offside:{title:'Impedimento',icon:'⚑',ms:1350,rank:1},
 goal:{title:'GOL',icon:'⚽',ms:2900,rank:4},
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
export function noticeFor({type,card,goal,spectacular}){
 if(goal||type==='goal')return 'goal'
 if(type==='save'&&spectacular)return 'spectacular'
 if(type==='red')return 'red'
 if(card)return 'yellow'
 return Object.hasOwn(kinds,type)?type:null
}
const make=(tag,className,text)=>{
 const node=document.createElement(tag)
 if(className)node.className=className
 if(text)node.textContent=text
 return node
}
// A carta do autor do gol, igual à da escalação.
function scorerCard(p,color){
 const foil=make('span','player-foil');foil.dataset.club=p.club||'';foil.dataset.long=p.name.length>16
 let face
 const src=photoURL(p.pic)
 if(src||p.photo){
  face=make('i','wave-face')
  Object.assign(face.style,faceStyle(src,p.photo))
 }else{
  const box=document.createElement('template')
  box.innerHTML='<svg class="ft-face" viewBox="0 0 84 82">'+genericFace(p.id,p.pos,color)+'</svg>'
  face=box.content.firstChild
 }
 foil.append(face)
 if(p.number!=null)foil.append(make('em','foil-number','#'+p.number))
 foil.append(make('small','',p.ovr+' · '+p.pos),make('b','',p.name))
 return foil
}
// Gol: faixa na cor do clube, carta com impacto e a frase ligada ao nome.
function goalScene(item){
 const box=make('div','goal-cut'),p=item.scorer
 const hidden=node=>{node.setAttribute('aria-hidden','true');return node}
 const sparks=hidden(make('div','goal-sparks'))
 for(let i=0;i<26;i++){
  const bit=make('i'),angle=i*2.399,far=26+i*37%44
  bit.style.cssText='--x:'+(Math.cos(angle)*far).toFixed(1)+'cqw;--y:'+(Math.sin(angle)*far*.62).toFixed(1)+'cqw;--d:'+(i*29%160)+'ms;--s:'+(.6+i%4*.35)
  sparks.append(bit)
 }
 box.append(hidden(make('div','goal-slab')),hidden(make('div','goal-lines')),sparks)
 const card=make('div','goal-card')
 if(p){card.append(scorerCard(p,item.color),hidden(make('i','goal-shine')))}
 else if(item.crest)card.append(item.crest.cloneNode(true))
 const copy=make('div','goal-copy'),shout=make('strong')
 shout.setAttribute('aria-label','Gol!')
 for(const [i,letter] of ['G','O','L'].entries()){const s=hidden(make('span','',letter));s.style.setProperty('--i',i);shout.append(s)}
 const name=p?.name||item.detail||''
 copy.append(shout,make('p','goal-phrase',p?goalPhrase(p.name,p.pos,p.count):name))
 const meta=make('div','goal-meta')
 if(item.crest)meta.append(hidden(item.crest))
 meta.append(make('b','',item.team||''))
 if(item.score)meta.append(make('span','goal-score',item.score))
 if(p&&goalOrder(p.count))meta.append(make('span','goal-order',goalOrder(p.count)))
 copy.append(meta);box.append(card,copy)
 return box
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
  const box=item.kind==='goal'?goalScene(item):make('div','event-notice '+item.kind),text=make('div','notice-text')
  box.style.setProperty('--team',item.color||'#2ef2c2')
  box.style.setProperty('--life',kind.ms+'ms')
  const icon=make('i','notice-icon',kind.icon);icon.setAttribute('aria-hidden','true')
  const title=make('strong','',kind.title),detail=make('span','',item.detail||'')
  host.classList.remove('field-shake')
  if(item.kind==='goal'){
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

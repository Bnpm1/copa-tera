// Movimento comum à Copa, ao TeraClub e à Tera TV. Só enfeite: nada espera por ele.
export function calm(node){
 return document.documentElement.classList.contains('quiet-view')||!!node?.closest('.tera-shell[data-quiet=true]')||matchMedia('(prefers-reduced-motion: reduce)').matches
}
const spots=new WeakMap()
// Desliza a linha da aba ativa, desenhada em ::after, a partir da aba anterior.
export function slideTab(nav,active){
 if(!nav||!active?.offsetWidth)return
 const box=active.getBoundingClientRect(),now={node:active,x:box.left-nav.getBoundingClientRect().left+nav.scrollLeft,width:box.width-24}
 const old=spots.get(nav);spots.set(nav,now)
 if(!old||calm(nav)||old.node===active&&Math.abs(old.width-now.width)<1)return
 active.animate([{transform:'translateX('+(old.x-now.x)+'px) scaleX('+old.width/now.width+')'},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',pseudoElement:'::after'})
}
export function arrive(node){
 if(!node||calm(node))return
 node.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})
}

/* ───────── Noite de Final: os três movimentos do site ───────── */
const EASE='cubic-bezier(.2,.8,.2,1)'
const shown=el=>el.offsetWidth>0&&!el.matches('dialog,[role=dialog],.skeleton-screen')&&getComputedStyle(el).position!=='fixed'
// Desce até o primeiro nível com mais de um bloco, para a cascata ter o que escalonar.
function blocks(node){
 let list=[...node.children].filter(shown)
 while(list.length===1&&list[0].children.length)list=[...list[0].children].filter(shown)
 return list.slice(0,8)
}
function sweep(){
 const bar=document.createElement('i')
 bar.className='tv-sweep';bar.setAttribute('aria-hidden','true')
 document.body.append(bar)
 bar.animate([{transform:'translateX(-60vw) skewX(-18deg)'},{transform:'translateX(130vw) skewX(-18deg)'}],{duration:420,easing:'cubic-bezier(.5,0,.3,1)'}).finished.finally(()=>bar.remove())
}
// Barras são os elementos finos com largura no próprio estilo. Crescem da ponta em que estão presas.
function growBars(node){
 for(const bar of node.querySelectorAll('[style*="width"]')){
  if(bar.offsetHeight>14||bar.offsetWidth<8||bar.children.length)continue
  const own=bar.getBoundingClientRect(),track=bar.parentElement.getBoundingClientRect()
  const right=Math.abs(own.right-track.right)<1&&own.left-track.left>1
  bar.animate([{transform:'scaleX(0)',transformOrigin:right?'right':'left'},{transform:'none',transformOrigin:right?'right':'left'}],{duration:640,delay:180,easing:EASE,fill:'backwards'})
 }
}
// Conta até o valor escrito. Se a tela mudar o texto no meio, a contagem para e não sobrescreve.
function countUp(node){
 // Só os números grandes, de 5 para cima. Cartas, botões e campos ficam como estão.
 for(const el of node.querySelectorAll('b,strong,dd,h1')){
  if(el.closest('.player-foil,button,select,svg'))continue
  const text=[...el.childNodes].find(n=>n.nodeType===3&&/^\d+(,\d+)?$/.test(n.nodeValue.trim()))
  if(!text||parseFloat(getComputedStyle(el).fontSize)<22)continue
  const final=text.nodeValue,value=Number(final.trim().replace(',','.')),places=final.trim().split(',')[1]?.length||0
  if(value<5)continue
  const start=performance.now()
  let wrote=final
  const step=now=>{
   if(text.nodeValue!==wrote||!el.isConnected)return
   const t=Math.min(1,Math.max(0,(now-start)/700))
   text.nodeValue=wrote=t===1?final:(value*(1-(1-t)**3)).toFixed(places).replace('.',',')
   if(t<1)requestAnimationFrame(step)
  }
  step(start)
 }
}
function play(node){
 blocks(node).forEach((el,i)=>el.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:320,delay:i*45,easing:EASE,fill:'backwards'}))
 rows(node);growBars(node);countUp(node)
}
// Depois dos blocos, as linhas: tabela, lista e chave entram uma a uma.
function rows(node){
 [...node.querySelectorAll('tbody tr,ol>li,ul>li')].filter(el=>el.offsetWidth>0).slice(0,14)
  .forEach((el,i)=>el.animate([{opacity:0,translate:'-12px 0'},{opacity:1,translate:'0 0'}],{duration:260,delay:120+i*35,easing:EASE,fill:'backwards'}))
}
const waiting=new WeakMap()
// Corte de transmissão: varredura, blocos em cascata, barras e números.
export function enter(node){
 if(!node)return
 waiting.get(node)?.disconnect();waiting.delete(node)
 if(calm(node))return
 sweep()
 // Painel carregado sob demanda: a cascata espera ele chegar.
 if(!node.querySelector('.skeleton-screen'))return play(node)
 const watch=new MutationObserver(()=>{
  if(node.querySelector('.skeleton-screen'))return
  watch.disconnect();waiting.delete(node);play(node)
 })
 watch.observe(node,{childList:true,subtree:true});waiting.set(node,watch)
}
// Carta viva: inclina para o lado do ponteiro e um reflexo acompanha.
let live
export function liveCards(){
 if(live)return
 live=true
 let card,glare
 const drop=()=>{
  if(!card)return
  card.removeAttribute('data-live');glare.remove();card=null
 }
 document.addEventListener('pointermove',e=>{
  const next=e.pointerType==='mouse'&&!e.buttons&&e.target.closest?.('.player-foil')
  if(!next||calm(next)||next.offsetWidth<72)return drop()
  if(next!==card){
   drop();card=next
   glare=document.createElement('i');glare.className='foil-glare';glare.setAttribute('aria-hidden','true')
   card.append(glare);card.setAttribute('data-live','')
  }
  const box=card.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)),y=Math.min(1,Math.max(0,(e.clientY-box.top)/box.height))
  card.style.setProperty('--tilt-x',((.5-y)*16).toFixed(1)+'deg')
  card.style.setProperty('--tilt-y',((x-.5)*20).toFixed(1)+'deg')
  card.style.setProperty('--shine-x',(x*100).toFixed(0)+'%')
  card.style.setProperty('--shine-y',(y*100).toFixed(0)+'%')
 },{passive:true})
 document.addEventListener('pointerdown',drop,{passive:true})
 document.documentElement.addEventListener('pointerleave',drop)
}

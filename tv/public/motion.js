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

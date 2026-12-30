import {decoder} from './wire.js'
import {setPhotoBase as configurePhotos} from './photos.js'
const tvBase=new URL(document.querySelector('meta[name="tera-api"]')?.content||location.origin,location.origin).href.replace(/\/$/,'')
configurePhotos(tvBase)
import {iconNode,views} from './icons.js'
import {cartoonStyle,limBadge,portraitStyle} from './limoeiro.js'
import {photoURL} from './photos.js'
import {genericFace} from './portrait.js'
import {stadiumArt} from './stadium.js'
import {createOverlay,dangerWatch,noticeFor} from './events-overlay.js'
import {desk} from './desk.js'
import {slideTab,enter as enterView,liveCards} from './motion.js'
liveCards()
import {directLink} from './direct.js'
import {podiumNight} from './art.js'
import {arenaFor,tacticalStrip,inspectCard,openingRows,formationLinks,zoneMap,goalPath,actionMap,pressureMap,brighten,apart,drawRadar,shirtDesign,matchKits,crowdSurge,auraSector} from './pitch.js'
import {crowd,cue,crowdVolume} from './atmosphere.js'
let crests={},direct,peerRtt=null,lastDirect=-Infinity,directSeq=0,sequence=0,lastAck=-Infinity
const logos={}
const fold=document.querySelector('#fold')
function collapse(value){
 document.querySelector('#screen').classList.toggle('compact',value)
 fold.setAttribute('aria-expanded',String(!value))
 fold.textContent=value?'Mostrar controles':'Ocultar controles'
}
fold.onclick=()=>collapse(fold.getAttribute('aria-expanded')==='true')
collapse(true)
let cup,view='live',specs=[],texture,attempt=0,retry,ambient=false,lastPacket=0
function badge(id,name){
 if(id==='XPP'&&logos[id]===crests?.XPP){
  const logo=node('span','');logo.dataset.id=id;logo.setAttribute('aria-label','Escudo '+name)
  Object.assign(logo.style,cartoonStyle,{display:'inline-block',width:'3em',height:'3em',flexShrink:0});return logo
 }
 if(!Object.hasOwn(logos,id)){
  const fallback=node('b',id?String(name).slice(0,2).toUpperCase():'?')
  fallback.className='unknown';return fallback
 }
 const img=new Image();img.alt='Escudo '+name;img.src=logos[id];if(img.src===limBadge)img.classList.add('lim-badge');img.dataset.id=id;return img
}
function club(el,team){
 if(el.dataset.club===team.id&&el.dataset.name===team.name)return
 el.dataset.club=team.id;el.dataset.name=team.name
 el.replaceChildren(badge(team.id,team.name),node('span',team.name))
}
function select(tab){
 const opened=view!==tab
 view=tab
 const available=!!cup?.games.length
 const extra=panel.select(tab)
 $('nav').hidden=!cup
 $('#profile').hidden=!cup
 $('#pre').hidden=!cup||available||!!info||tab!=='live'
 if(cup)$('#lobby').hidden=true
 for(const b of document.querySelectorAll('nav button')){
  b.setAttribute('aria-pressed',b.dataset.view===view)
  b.disabled=b.dataset.view==='stats'&&!info||['cup','archive','ranking'].includes(b.dataset.view)&&!available
 }
 $('#match').hidden=!info||view==='cup'||extra
 $('#cup').hidden=!available||view!=='cup'
 $('#waiting').hidden=!!info||!available||view!=='live'
 if(view==='stats'&&$('#stats').hidden){$('#stats').classList.add('opening');setTimeout(()=>$('#stats').classList.remove('opening'),900)}
 $('#stats').hidden=view!=='stats'
 $('#match').classList.toggle('stats-only',view==='stats')
 slideTab($('nav'),$('nav [aria-pressed=true]'))
 // A transmissão entra direto, para não pesar no campo.
 if(opened&&view!=='live')exitField()
 if(opened&&view!=='live'&&document.body.classList.contains('mini-field'))stopMini()
 if(opened&&view!=='live')enterView(view==='cup'?$('#cup'):view==='stats'?$('#stats'):$('#desk'))
 if(opened&&view==='live'&&current)paint(performance.now())
 if(view==='stats'&&info)stats(info)
}
document.querySelector('nav').addEventListener('keydown',e=>{
 const items=[...document.querySelectorAll('nav button:not(:disabled)')],index=items.indexOf(e.target)
 const offset=({ArrowLeft:-1,ArrowRight:1})[e.key]
 if(index<0||!offset)return
 e.preventDefault()
 items[(index+offset+items.length)%items.length].focus()
})
function teamByName(name){
 return {id:cup?.clubs?.find(c=>c[1]===name)?.[0],name}
}
function trophy(){
 const wrap=node('div','')
 wrap.append($('#trophy').content.cloneNode(true))
 for(let i=0;i<32;i++){
  const paper=node('i','')
  paper.style.left=(i*37%100)+'%';paper.style.animationDelay=((i%13)*.1)+'s'
  wrap.append(paper)
 }
 return wrap
}
// Palco do pré-jogo: o mesmo desenho da aba Campeonato.
function stage(el,ground,tones){
 const box=node('div','')
 box.className='arena-duel tv-stage'
 const art=document.createElementNS('http://www.w3.org/2000/svg','svg')
 art.setAttribute('class','stadium-art');art.setAttribute('viewBox','0 0 760 160')
 art.setAttribute('preserveAspectRatio','xMidYMax slice');art.setAttribute('aria-hidden','true')
 art.innerHTML=stadiumArt('st-'+el.id,ground?.color,ground?.trim,ground?.style)
 box.style.setProperty('--home',tones[0]);box.style.setProperty('--away',tones[1])
 box.append(art);el.append(box)
 return box
}
function starCard(star,clubId,color){
 const card=node('span',''),src=photoURL(star.pic)
 card.className='player-foil';card.dataset.club=clubId;card.dataset.long=star.name.length>16
 if(star.ovr>=60)card.dataset.rarity='gold'
 let face
 if(src||star.photo){
  face=node('i','');face.className='ft-face ft-photo'
  Object.assign(face.style,src?{backgroundImage:'url("'+src+'")',backgroundSize:'cover',backgroundPosition:'center'}:portraitStyle(...star.photo))
 }else{
  face=document.createElementNS('http://www.w3.org/2000/svg','svg')
  face.setAttribute('class','ft-face');face.setAttribute('viewBox','0 0 84 82')
  face.innerHTML=genericFace(star.id,star.pos,color)
 }
 face.setAttribute('aria-hidden','true')
 card.append(face,node('small',star.ovr+' · '+star.pos),node('b',star.name))
 return card
}
// Sem confronto definido: os escudos e as cores de todos os clubes.
function clubWall(el,...head){
 const box=stage(el,null,['#8fb0ff','#8fb0ff']),wall=node('div','')
 wall.className='club-wall'
 for(const [id,name] of cup?.clubs||[]){
  const item=node('figure','')
  item.style.setProperty('--club',clubTone(id))
  item.append(badge(id,name),node('figcaption',name));wall.append(item)
 }
 box.append(...head,wall)
 return box
}
// Sorteio ao vivo: chega dentro do pacote da Copa, com os mesmos tempos da tela do organizador.
let drawClosed
function drawStage(d){
 let box=$('#draw-stage')
 const draw=d.draw
 if(!draw||draw.id===drawClosed){box?.remove();return}
 if(box?.dataset.id!==String(draw.id)){
  box?.remove()
  box=node('section','');box.id='draw-stage';box.dataset.id=draw.id
  box.setAttribute('aria-label','Sorteio da fase preliminar')
  const list=node('div',''),close=node('button','Fechar')
  draw.pairs.forEach((pair,i)=>{
   const card=node('article','');card.style.setProperty('--i',i)
   card.append(node('small','Preliminar · Jogo '+(i+1)))
   for(const id of pair){
    const name=d.clubs?.find(c=>c[0]===id)?.[1]||id,side=node('p','')
    side.style.setProperty('--club',brighten(d.clubs?.find(c=>c[0]===id)?.[2]))
    side.append(badge(id,name),node('b',name));card.append(side)
   }
   card.children[1].after(node('em','×'))
   list.append(card)
  })
  close.type='button';close.onclick=()=>{drawClosed=draw.id;box.remove()}
  box.append(node('small','COPA TERA / EDIÇÃO '+d.edition),node('h2','Sorteio oficial'),list,close)
  document.body.append(box)
 }
 box.classList.toggle('done',!!draw.skip)
}
const viewBracket=()=>{const b=node('button','Ver chaveamento');b.onclick=()=>select('cup');return b}
function intermission(el){
 el.hidden=false
 const game=cup?.champion?null:cup?.games.find(g=>g.state==='next'||g.state==='live')
 // Refazer o palco a cada mensagem repetiria a entrada dos clubes.
 const key=cupKey+(game?.clubIds.map(id=>!!logos[id])||'')
 if(el.firstChild&&el.dataset.key===key)return
 el.dataset.key=key
 el.replaceChildren()
 if(cup?.champion){
  const team=cup.championId?{id:cup.championId,name:cup.champion}:teamByName(cup.champion)
  el.className='ceremony'
  el.insertAdjacentHTML('beforeend','<svg class="scene-art award-scene" preserveAspectRatio="xMidYMid slice" viewBox="0 0 640 360" aria-hidden="true">'+podiumNight('tvpod')+'</svg>')
  el.append(node('small','COPA TERA   /   EDIÇÃO '+cup.edition),trophy(),node('strong','CAMPEÃO'),badge(team.id,team.name),node('h2',team.name),node('b',(cup.highlights||[]).slice(0,cup.awards?.length?2:undefined).join('   ·   ')))
  if(cup.goals?.length){
   const log=node('details','');log.className='goal-log'
   log.append(node('summary','Retrospectiva dos gols ('+cup.goals.length+')'))
   const stage=node('section','');stage.className='goal-stage'
   let stop
   cup.goals.forEach((goal,i)=>{
    const row=node('p',goal),clip=cup.goalClips?.[i]
    if(clip){
     const play=node('button','Rever gol')
     play.onclick=()=>{
      stop?.()
      const canvas=node('canvas','');canvas.width=1000;canvas.height=550
      stage.replaceChildren(node('b',goal),canvas,node('small','Azul e laranja · equipes　 Verde · autor do gol　 Rosa · goleiro'))
      stop=goalPath(canvas,clip)
     }
     row.append(play)
    }
    log.append(row)
   })
   el.append(log,stage)
  }
  if(cup.awards?.length){
   const box=node('section',''),prev=node('button','‹'),next=node('button','›'),item=node('div','')
   box.className='laureate'
   item.setAttribute('aria-live','polite')
   let index=0
   function show(i){
    index=(i+cup.awards.length)%cup.awards.length
    const p=cup.awards[index]
    const info=node('div','')
    info.append(node('small',p.label+' · '+(index+1)+'/'+cup.awards.length),node('b',p.name),node('span',(cup.clubs?.find(c=>c[0]===p.team)?.[1]||p.team)))
    item.replaceChildren(...(p.card?[starCard({...p.card,name:p.name},p.team,clubTone(p.team))]:[]),info,node('strong',p.value))
   }
   prev.setAttribute('aria-label','Premiado anterior');next.setAttribute('aria-label','Próximo premiado')
   prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1)
   show(0);box.append(prev,item,next);el.append(box)
  }
  el.append(viewBracket())
 }else if(game){
  el.className='break-card'
  const colors=game.clubIds.map(id=>cup.clubs?.find(c=>c[0]===id)?.[2])
  const tones=game.duel?.tones||game.clubIds.map(clubTone)
  const box=stage(el,game.duel?.ground,tones),body=node('div',''),middle=node('div','')
  body.className='duel-body';middle.className='duel-start'
  const sides=game.names.map((name,i)=>{
   const id=game.clubIds[i],side=game.duel?.sides[i],col=node('div',''),info=node('div',''),head=node('span','')
   col.className='duel-club';col.dataset.side=i
   if(side?.star)col.append(starCard(side.star,id,colors[i]))
   head.append(badge(id,name))
   if(side){const ovr=node('b',side.ovr);ovr.append(node('small','OVR'));head.append(ovr)}
   info.append(head,node('strong',name));col.append(info)
   return col
  })
  const label=node('p',game.stage.replace(/ • /g,', '))
  if(game.duel?.derby){const tag=node('span','Clássico');tag.className='tag';label.append(tag)}
  middle.append(node('h2',game.state==='live'?'Em campo':'A seguir'),label,node('i','×'))
  if(game.duel?.ground?.name)middle.append(node('b',game.duel.ground.name))
  middle.append(node('small','A transmissão começa automaticamente quando o organizador iniciar a partida.'),viewBracket())
  body.append(sides[0],middle,sides[1]);box.append(body)
 }else{
  el.className='break-card'
  clubWall(el,node('h2','Aguardando o organizador'),node('p','A transmissão começa automaticamente.')).append(viewBracket())
 }
}
function playerOfMatch(d){
 const card=node('section','')
 card.className='star-card mvp-card'
 const p=d.star,team=d.teams.find(t=>t.id===p?.team)
 const body=node('div','')
 body.append(node('small','★ CRAQUE DA PARTIDA'),node('strong',d.mvp))
 if(team){
  const tone=clubTone(team.id)
  card.style.setProperty('--club',tone)
  card.append(starCard({...p,id:team.id+p.name},team.id,tone))
  body.append(node('span',team.name+' · '+p.pos))
  const line=p.pos==='GOL'?[['Defesas',p.saves],['Assistências',p.a]]:[['Gols',p.g],['Assistências',p.a],['Chutes',p.shots]]
  body.append(node('p',line.map(([title,value])=>title+' '+(value||0)).join('  ·  ')))
 }
 card.append(body)
 if(Number.isFinite(p?.rating))card.append(node('b',p.rating.toFixed(1).replace('.',',')))
 return card
}
function opening(d){
 const intro=$('#intro'),team=d.teams[d.introSide||0]
 intro.hidden=!d.intro
 $('.grid').classList.toggle('opening',!!d.intro)
 if(!d.intro){delete intro.dataset.token;return}
 const {labels}=openingRows(team.formation),wave=d.introWave??labels.length
 const reveal=()=>{
  intro.dataset.wave=wave;intro.dataset.complete=String(wave===labels.length)
  intro.querySelectorAll('.wave-ticket').forEach(el=>el.setAttribute('aria-hidden',Number(el.dataset.wave)>wave))
  intro.querySelector('.wave-label').textContent=labels[wave]?'0'+(wave+1)+' · '+labels[wave]:team.formation
 }
 const token=JSON.stringify([d.match,team.id,team.formation])
 if(intro.dataset.token===token){reveal();return}
 intro.dataset.token=token
 const field=node('div',''),introText=node('div','')
 if(d.final||d.classic||/semi/i.test(d.stage))introText.append(node('h3',d.final?'★ A GRANDE FINAL':d.classic?'DIA DE CLÁSSICO':'SEMIFINAL • VALE A VAGA'))
 introText.append(badge(team.id,team.name),node('small',d.introSide?'VISITANTE':'MANDANTE'),node('h2',team.name),node('strong',team.formation),node('p','Técnico · '+(team.coach||'A definir')))
 introText.querySelector('strong').className='wave-label'
 field.className='grass wave-field'
 const label=node('span',team.formation+' · OVR '+Math.round(team.players.reduce((sum,p)=>sum+p.ovr,0)/team.players.length))
 label.className='squad-label';field.append(label)
 const ns='http://www.w3.org/2000/svg',links=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
 links.setAttribute('class','wave-links');links.setAttribute('viewBox','0 0 100 100');links.setAttribute('preserveAspectRatio','none');links.setAttribute('aria-hidden','true')
 path.setAttribute('d',formationLinks(team.players));path.setAttribute('pathLength','1');links.append(path);field.append(links)
 team.players.forEach((p,i)=>{
  const slot=node('button',''),shirt=$('#kit').content.firstElementChild.cloneNode(true)
  const {pattern,tint,trim}=shirtDesign(team,p.pos==='GOL')
  shirt.querySelector('text').textContent=p.number??i+1
  shirt.querySelector('.pattern').setAttribute('d',pattern)
  if(i!==Math.max(0,team.players.findIndex(p=>team.players.some(q=>q.captain)?p.captain:p.pos==='ZAG')))shirt.querySelector('.captain').remove()
  slot.style.left=p.y+'%';slot.style.top=Math.min(91,Math.max(8,100-p.x))+'%'
  slot.style.animationDelay=i*40+'ms'
  shirt.style.setProperty('--primary',tint)
  shirt.style.setProperty('--trim',trim)
  slot.className='wave-ticket';slot.dataset.wave=p.wave??0
  if(p.cx!=null){slot.style.left=p.cx+'%';slot.style.top=p.cy+'%'}
  const face=node('i','')
  const src=photoURL(p.pic)
  if(src||p.photo){face.className='wave-face';Object.assign(face.style,src?{backgroundImage:'url("'+src+'")',backgroundSize:'cover',backgroundPosition:'center'}:portraitStyle(...p.photo))}
  const foil=node('span','')
  foil.className='player-foil';foil.dataset.club=team.id;foil.dataset.long=p.name.length>16
  foil.append(src||p.photo?face:shirt,node('small',(p.ovr??p.number)+' · '+p.pos+(p.captain?' ★':'')),node('b',p.name))
  if(p.number!=null){
   const tag=node('em','#'+p.number)
   tag.className='foil-number'
   foil.append(tag)
  }
  slot.append(foil);slot.onclick=()=>inspectCard(slot)
  slot.title=p.name;field.append(slot)
 })
 intro.replaceChildren(introText,field);reveal()
 if(d.final||d.classic||/semi/i.test(d.stage)){
  const duel=node('div','')
  duel.className='final-duel'
  for(const [i,t] of d.teams.entries()){
   if(i)duel.append(d.final?$('#trophy').content.cloneNode(true):node('strong','×'))
   const side=node('div','')
   side.style.borderBottom='3px solid '+t.color;side.append(badge(t.id,t.name),node('b',t.name),node('small',t.formation))
   if(d.final)side.append(tacticalStrip(t.formation))
   duel.append(side)
  }
  intro.prepend(duel)
 }
}
const chances=node('details','')
chances.className='tv-chances'
const title=node('summary',''),attempts=node('div','')
chances.append(title,attempts)
const strip=node('div','')
strip.className='live-strip'
strip.append(chances)
document.querySelector('.score').after(strip)
chances.ontoggle=()=>{if(info&&chances.open)shotTimeline(info)}
function shotTimeline(d){
 const shots=d.chances||[]
 chances.hidden=!shots.length||d.intro
 if(chances.hidden)return
 const totals=[0,0]
 for(const [i,,value] of shots)totals[i]+=value
 title.textContent='Gols esperados　'+totals.map(v=>v.toFixed(2).replace('.',',')).join(' × ')+'　·　'+shots.length+(shots.length===1?' chute':' chutes')
 if(!chances.open)return
 attempts.replaceChildren(...shots.map(([side,minute,value,goal])=>{
  const item=node('div','')
  item.dataset.side=side
  const meter=node('meter','')
  meter.max=1;meter.value=value;meter.setAttribute('aria-label','Chance de gol')
  item.append(node('b',minute),node('span',d.teams[side].name),meter,node('strong',Math.round(value*100)+'%'+(goal?' ⚽':'')))
  return item
 }))
}
// Barra dupla que cresce do centro, na cor de cada clube.
function mirror(label,a,b,[left,right]=[a,b]){
 const row=node('div',''),total=a+b
 row.className='mirror'
 for(const [i,value] of [[0,a],[1,b]]){
  const track=node('i',''),bar=node('span','')
  bar.style.width=(total?100*value/total:0)+'%';track.append(bar)
  const number=node('b',i?right:left);number.dataset.best=value>(i?a:b)
  if(i)row.append(track,number);else row.append(number,track,node('small',label))
 }
 return row
}
const statBefore=new Map()
function stats(d){
 const grid=$('#stats'),all=new Map(d.stats||[]),kits=matchKits(d.teams)
 const tones=apart(kits.map(k=>brighten(k.tint)))
 tones.forEach((c,i)=>grid.style.setProperty(i?'--away-tint':'--home-tint',c))
 const part=(title,name)=>{const box=node('section','');box.className=name;if(title)box.append(node('h3',title));return box}
 const [x,y]=all.get('Finalizações')||[0,0],rate=(goals,n)=>n?Math.round(100*goals/n):0
 const held=Number.isFinite(d.possession)
 const main=[
  ['Posse de bola',held?d.possession:0,held?100-d.possession:0,held?[d.possession+'%',100-d.possession+'%']:['–','–']],
  ['Finalizações',x,y],
  ['Aproveitamento',rate(d.score[0],x),rate(d.score[1],y),[x?rate(d.score[0],x)+'%':'–',y?rate(d.score[1],y)+'%':'–']],
  ...['Escanteios','Defesas'].map(k=>[k,...(all.get(k)||[0,0])])]
 const top=part('','stat-top')
 for(const [label,a,b,shown] of main){
  const cell=node('div',''),bar=node('i',''),key=d.match+'/'+label,before=statBefore.get(key),share=(a+b?100*a/(a+b):50)+'%'
  const [home,away]=(shown||[a,b]).map(n=>node('b',n))
  if(before&&before.a!==a)home.className='changed'
  if(before&&before.b!==b)away.className='changed'
  bar.style.setProperty('--share',share);if(!a&&!b)bar.className='none'
  statBefore.set(key,{a,b});cell.append(node('span',label),home,away,bar);top.append(cell)
 }
 const rows=[top],left=part('Comparação','stat-list'),used=new Set(main.map(m=>m[0]))
 for(const [label,[a,b]] of d.stats||[])if(!used.has(label))left.append(mirror(label,a,b))
 if(d.halves){
  const table=node('table',''),line=(tag,cells)=>{const tr=node('tr','');tr.append(...cells.map(c=>node(tag,c)));table.append(tr)}
  line('th',['Por tempo','1º tempo','2º tempo'])
  d.halves[0].forEach(([name,values],i)=>line('td',[name,values.join(' × '),d.secondStarted?d.halves[1][i][1].join(' × '):'–']))
  left.append(table)
 }
 rows.push(left)
 if(d.trends){
  const right=part('Onde o jogo acontece','stat-maps'),pair=node('div',''),peak=Math.max(1,...d.trends.heat.flat())
  pair.className='action-pair'
  d.trends.heat.forEach((cells,i)=>{const box=node('figure','');box.className='side-'+i;box.innerHTML=actionMap(cells,peak);box.append(node('figcaption',d.teams[i].name+(i?' ataca para a esquerda':' ataca para a direita')));pair.append(box)})
  const flow=node('figure','');flow.className='pressure';flow.innerHTML=pressureMap(d.trends.pressure)
  const scale=node('div','');for(const m of ['0′','45′',d.trends.pressure.length>18?'90+′':'90′'])scale.append(node('span',m))
  flow.append(scale)
  right.append(pair,node('h3','Pressão no ataque'),flow,node('small','Ações no terço final a cada 5 minutos. Mandante para cima, visitante para baixo.'));rows.push(right)
 }
 if(d.maps?.length){
  const pair=node('section','');pair.className='zone-pair'
  const panels=[]
  function redraw(){
   const grids=panels.map(({choice,period})=>{
    const p=d.maps[choice.selectedIndex]
    return p.periods?.[period.selectedIndex-1]||p.cells
   })
   const peak=Math.max(1,...grids.flat())
   panels.forEach(({canvas},i)=>zoneMap(canvas,grids[i],peak))
  }
  for(const second of [false,true]){
  const box=node('section',''),choice=node('select',''),canvas=node('canvas','')
  choice.setAttribute('aria-label',second?'Comparar com':'Mapa por jogador')
  canvas.width=1000;canvas.height=550;canvas.setAttribute('role','img')
  d.maps.forEach((p,i)=>choice.add(new Option(p.name,i)))
  if(second)choice.selectedIndex=Math.floor(d.maps.length/2)
  const period=node('select','')
  period.setAttribute('aria-label',second?'Tempo do segundo mapa':'Tempo do primeiro mapa')
  for(const label of ['Partida inteira','1º tempo','2º tempo'])period.add(new Option(label))
  const key='tera-tv-zone-'+(second?2:1)
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   const index=d.maps.findIndex(p=>p.name===saved?.name)
   if(index>=0)choice.selectedIndex=index
   if([0,1,2].includes(saved?.period))period.selectedIndex=saved.period
  }catch{}
  panels.push({choice,period,canvas})
  period.onchange=choice.onchange=()=>{
   const player=d.maps[choice.selectedIndex]
   canvas.setAttribute('aria-label',player.name+' · '+period.value)
   try{localStorage.setItem(key,JSON.stringify({name:player.name,period:period.selectedIndex}))}catch{}
   redraw()
  }
  choice.onchange()
  box.className='individual-zones'
  box.append(node('b',second?'Comparar com':'Ocupação por jogador'),choice,period,canvas,node('small','Escala comum aos dois mapas. Mandante ataca para a direita.'))
  pair.append(box)
  }
  rows.push(pair)
 }
 grid.replaceChildren(...rows)
}
const $=s=>document.querySelector(s),put=(s,t)=>{const el=$(s);if(el.textContent!==String(t))el.textContent=t}
$('#standsVolume').oninput=e=>crowdVolume(+e.target.value/100)
const chatLabel=text=>$('#toggleChat').replaceChildren(iconNode('chat'),text)
const chatButton=$('#toggleChat'),chatBox=$('#roomChat'),messages=$('#messages'),compose=$('#compose'),draft=$('#chatText')
const countChars=node('small','')
countChars.id='chat-count';draft.setAttribute('aria-describedby','chat-count')
compose.append(countChars)
const countDraft=()=>{countChars.textContent=draft.value.length+' / 240';countChars.classList.toggle('near-limit',draft.value.length>=220)}
draft.addEventListener('input',countDraft);countDraft()
let unread=0,chatPaused=false
function openChat(open){
 chatBox.hidden=!open
 document.body.classList.toggle('has-chat',open)
 chatButton.setAttribute('aria-expanded',String(open))
 if(open){
  unread=0;chatLabel('Chat')
  follow()
  if(!chatPaused)draft.focus({preventScroll:true})
 }else if(!chatButton.hidden)chatButton.focus({preventScroll:true})
}
chatButton.onclick=()=>openChat(chatBox.hidden)
$('#closeChat').onclick=()=>openChat(false)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!chatBox.hidden)openChat(false)
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]')||stopped||chatButton.hidden)return
 const action={f:'zoom',c:'toggleChat',n:'sound',t:'crowd',h:'fold'}[e.key.toLowerCase()]
 if(action){e.preventDefault();$('#'+action).click()}
})
const muted=new Set(),historyLines=[]
const officialOnly=node('button','Só organização')
officialOnly.setAttribute('aria-pressed','false')
officialOnly.onclick=()=>{
 const active=officialOnly.getAttribute('aria-pressed')!=='true'
 officialOnly.setAttribute('aria-pressed',String(active))
 messages.classList.toggle('only-official',active);filterLines()
}
const chatTools=node('div',''),lookup=node('input','')
chatTools.className='chat-lookup'
lookup.type='search'
lookup.placeholder='Buscar no chat'
lookup.setAttribute('aria-label','Buscar nas últimas 50 mensagens')
const plain=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const matchCount=node('small','')
matchCount.setAttribute('role','status')
function filterLines(){
 const q=plain(lookup.value)
 let count=0
 for(const row of messages.children){
  row.hidden=!!q&&!row.dataset.search?.includes(q)
  if(!row.hidden&&(!messages.classList.contains('only-official')||row.classList.contains('host-line')))count++
 }
 matchCount.textContent=q?(count?count+(count===1?' mensagem encontrada':' mensagens encontradas'):'Sem mensagens para esta busca'):''
 matchCount.hidden=!q
}
lookup.oninput=filterLines
chatTools.append(lookup,officialOnly)
$('#chatIdentity').after(chatTools,matchCount)
// Scroll only follows the conversation while the reader is already at the end.
const feed=node('div',''),newLines=node('button','')
feed.className='chat-feed';newLines.className='new-lines';newLines.type='button';newLines.hidden=true
messages.before(feed);feed.append(messages,newLines)
let missed=0
const atEnd=()=>messages.scrollHeight-messages.scrollTop-messages.clientHeight<55
function seen(){missed=0;newLines.hidden=true}
function follow(){messages.scrollTop=messages.scrollHeight;seen()}
function missedLine(){
 missed++;newLines.hidden=false
 newLines.textContent='↓ '+(missed===1?'1 nova mensagem':missed+' novas mensagens')
}
messages.addEventListener('scroll',()=>{if(atEnd())seen()},{passive:true})
newLines.onclick=()=>{follow();messages.focus({preventScroll:true})}
let me='',reply=null
const muteKey='tera-muted-'+location.hash.slice(1)
try{for(const nick of JSON.parse(localStorage.getItem(muteKey)||'[]'))muted.add(nick)}catch{}
const cancelReply=node('button',''),restoreSound=node('button','')
cancelReply.hidden=true
compose.before(restoreSound,cancelReply)
function setReply(line){
 reply=line
 cancelReply.hidden=!line
 cancelReply.textContent=line?'↪ '+line.nick+' · Cancelar resposta':''
 if(line)draft.focus()
}
cancelReply.onclick=()=>setReply(null)
function refreshChat(){
 const scroll=messages.scrollTop
 messages.replaceChildren()
 for(const line of historyLines)chatLine(line,true)
 messages.scrollTop=scroll
 restoreSound.hidden=!muted.size
 restoreSound.textContent='Reativar silenciados ('+muted.size+')'
 try{localStorage.setItem(muteKey,JSON.stringify([...muted]))}catch{}
}
restoreSound.onclick=()=>{muted.clear();refreshChat()}
// The same nick keeps the same colour. All of them read well on the dark panel.
const nickColors=['#74eed5','#8cc8ff','#c9b2ff','#ffa9c6','#ffb98a','#b9ec7f','#7fe4ff','#f1a8ff']
const nickColor=nick=>nickColors[Array.from(nick).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7)%nickColors.length]
function lineActions(line){
 const actions=node('div','')
 const action=(label,handler)=>{
  const button=node('button',label);button.type='button';button.onclick=handler;actions.append(button);return button
 }
 action('Responder',()=>setReply(line))
 for(const icon of ['🔥','👏','😂']){
  const n=line.reactions?.[icon]
  const button=action(icon+(n?' '+n:''),()=>{
   if(socket?.readyState===1&&!chatPaused)socket.send(JSON.stringify({type:'react',id:line.id,icon}))
  })
  if(n){button.className='voted';actions.className='has-votes'}
 }
 if(!line.host&&line.nick!==me)action('Silenciar',()=>{
  muted.add(line.nick)
  if(reply?.nick===line.nick)setReply(null)
  refreshChat()
 })
 return actions
}
// A vote changes one row. The list, the scroll and the focus stay where they are.
function updateReactions(line){
 const row=messages.querySelector('article[data-line="'+Number(line.id)+'"]')
 if(!row)return
 const old=row.lastElementChild,index=[...old.children].indexOf(document.activeElement),bottom=atEnd()
 const actions=lineActions(line)
 old.replaceWith(actions)
 if(index>=0)actions.children[index]?.focus({preventScroll:true})
 if(bottom)follow()
}
function keepHistory(item){
 historyLines.push(item)
 while(historyLines.length>50)historyLines.shift()
}
function addRow(row,history,own){
 const bottom=atEnd()
 if(!history)row.classList.add('fresh')
 messages.append(row)
 while(messages.childElementCount>50)messages.firstElementChild.remove()
 if(lookup.value)filterLines()
 if(history||bottom||own)follow()
 else if(!row.hidden)missedLine()
}
function chatLine(line,history=false){
 if(!history)keepHistory(line)
 if(!line.host&&muted.has(line.nick))return
 const row=node('article',''),name=node('b',line.nick),time=node('time',new Date(line.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))
 if(line.host){row.className='host-line';name.textContent='★ Organização'}
 else name.style.color=nickColor(line.nick)
 row.append(name,time)
 row.dataset.line=line.id
 row.dataset.search=plain((line.host?'Organização':line.nick)+' '+line.text)
 row.hidden=!row.dataset.search.includes(plain(lookup.value))
 if(line.reply&&(line.reply.host||!muted.has(line.reply.nick)))row.append(node('small','↪ '+line.reply.nick+' · '+line.reply.text))
 row.append(node('p',line.text),lineActions(line))
 addRow(row,history,!line.host&&line.nick===me)
 if(chatBox.hidden&&!history)chatLabel('Chat · '+(++unread))
}
// Reactions float over the pitch. The server groups them, so a busy room
// receives a few small packets per second.
const burstIcons=['⚽','🔥','👏','😱'],burstBar=node('div','')
burstBar.className='burst-bar';burstBar.setAttribute('role','group');burstBar.setAttribute('aria-label','Reagir ao lance')
let lastBurst=0
for(const icon of burstIcons){
 const button=node('button',icon);button.type='button';button.setAttribute('aria-label','Reagir com '+icon)
 button.onclick=()=>{
  const now=performance.now()
  if(socket?.readyState!==1||chatPaused||now-lastBurst<450)return
  lastBurst=now
  if(!motionReduced())popReaction(button,icon)
  socket.send(JSON.stringify({type:'burst',icon}))
 }
 burstBar.append(button)
}
compose.before(burstBar)
// The pressed reaction springs and throws a few copies of itself.
function popReaction(button,icon){
 for(let i=0;i<6;i++){
  const bit=node('i',icon),angle=i*Math.PI/3-Math.PI/2
  bit.setAttribute('aria-hidden','true')
  bit.style.setProperty('--x',Math.cos(angle)*34+'px');bit.style.setProperty('--y',Math.sin(angle)*30+'px')
  bit.onanimationend=()=>bit.remove()
  button.append(bit)
 }
 button.animate?.([{transform:'scale(.78)'},{transform:'scale(1.22)'},{transform:'scale(.95)'},{transform:'none'}],{duration:420,easing:'ease-out'})
}
const burstLayer=node('div','')
burstLayer.className='burst-layer';burstLayer.setAttribute('aria-hidden','true')
$('#screen .field').append(burstLayer)
function burst(counts){
 if(document.hidden||motionReduced())return
 for(const icon of burstIcons){
  for(let i=0;i<Math.min(6,counts?.[icon]||0)&&burstLayer.childElementCount<30;i++){
   const float=node('span',icon)
   float.style.left=(62+Math.random()*32)+'%'
   float.style.animationDelay=(i*90)+'ms'
   float.style.setProperty('--drift',(Math.random()*60-30)+'px')
   float.onanimationend=()=>float.remove()
   burstLayer.append(float)
  }
 }
}
function setChatPaused(paused){
 chatPaused=paused
 draft.disabled=compose.querySelector('button').disabled=paused
 for(const button of burstBar.children)button.disabled=paused
}
function syncChat(d){
 chatButton.hidden=false;chatLabel('Chat');unread=0
 // An emptied room also removes the match cards.
  historyLines.splice(0,historyLines.length,...[...d.lines].sort((a,b)=>a.at-b.at));setReply(null);refreshChat();follow()
 setChatPaused(d.paused)
 put('#chatStatus',chatPaused?'Chat pausado pela organização.':'')
}
draft.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
  e.preventDefault()
  compose.requestSubmit()
 }
})
compose.onsubmit=e=>{
 e.preventDefault()
 if(socket?.readyState!==1||chatPaused||!draft.value.trim())return
 socket.send(JSON.stringify({type:'chat',text:draft.value.trim(),reply:reply?.id}))
 setReply(null);draft.value='';countDraft();put('#chatStatus','');draft.focus()
}
const panel=desk(d=>{if(socket?.readyState===1)socket.send(JSON.stringify(d))},badge)
$('#profile').onclick=()=>select('bets')
let deadline=0,lag=0
setInterval(()=>{
 const left=Math.ceil((deadline-performance.now())/1000)
 $('#countdown').hidden=left<=0||stopped
 if(left>0)put('#countdown','Próximo jogo em '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
},250)
let clockPulse,lastClockUpdate=0
let sourceOffset=Infinity,sourceTime=-Infinity,baseTransit=Infinity
let clockHalf=0,lastRtt=null,frames=0,clockFloor=0
setInterval(()=>{
 if(socket?.readyState!==1)return
 const at=performance.now()
 const active=info?.match&&!info.paused&&!info.finished&&!info.intro&&current&&!document.hidden
 const direct=peerRtt!=null&&at-lastDirect<1000
 socket.send(JSON.stringify({type:'ping',at,direct,rtt:direct?peerRtt:lastRtt,frames,stall:!!active&&at-received>3000}))
 frames=0
},4000)
const valid=id=>/^[a-f0-9]{64}$/.test(id)
let kits
let channel=location.hash.slice(1),info,previous,current,received=0,delay=100,voice=false,latest='',socket,stopped=false
function status(text){put('#status',text);$('#lobby').classList.toggle('connecting',text==='CONECTANDO');$('#status').classList.toggle('live',text==='● AO VIVO')}
function notice(text){$('#invite').closest('label').hidden=false;put('#notice',text);$('#lobby').hidden=false;$('#match').hidden=true}
const invite=$('#invite'),nick=$('#nick'),password=$('#password'),joinButtons=[...document.querySelectorAll('#join button')]
const join={get disabled(){return joinButtons[0].disabled},set disabled(v){for(const b of joinButtons)b.disabled=v}}
if(valid(channel)){
 invite.value=location.href
 put('#notice','Convite preenchido. Entre com sua conta para assistir.')
 invite.closest('label').hidden=true
}
join.disabled=false
async function enter(id){
 join.disabled=true
 try{
  crests={...(await import('./crests.js')).default,LIM:limBadge}
  Object.assign(logos,crests)
  if(stopped&&cup){
   history.replaceState(null,'','#'+id)
   location.reload()
   return
  }
  if(socket){
   socket.onclose=socket.onmessage=socket.onopen=null
   socket.close()
  }
  stopped=false;attempt=0
  channel=id
  history.replaceState(null,'','#'+id)
  connect()
 }catch{put('#notice','Não foi possível abrir a transmissão. Recarregue a página.');join.disabled=false}
}
// Preserve an explicit opt-out before automatically resuming this tab.
const directChoice=$('#direct')
try{directChoice.checked=sessionStorage.getItem('tera-viewer-direct')!=='off'}catch{directChoice.checked=true}
directChoice.onchange=()=>{
 try{sessionStorage.setItem('tera-viewer-direct',directChoice.checked?'on':'off')}catch{put('#notice','A preferência de conexão vale só até recarregar esta página.')}
}
// Atualizar a página mantém a sessão desta aba.
if(panel.saved()&&valid(channel))enter(channel)
let creating=false
for(const b of joinButtons)b.onclick=()=>{creating=b.value==='create'}
$('#join').onsubmit=async e=>{
 e.preventDefault()
 if(join.disabled)return
 const id=invite.value.trim().split('#').at(-1)
 if(!valid(id)){put('#notice','Confira o link completo enviado pelo organizador.');invite.focus();return}
 const name=nick.value.normalize('NFKC').trim().replace(/\s+/g,' ')
 if(!/^[\p{L}\p{N}_. -]{1,22}$/u.test(name)){
  put('#notice','Use de 1 a 22 letras ou números, com espaço, ponto, traço ou _.');nick.focus();return
 }
 const create=e.submitter?e.submitter.value==='create':creating
 panel.identify(name,password.value,create)
 enter(id)
}
window.onhashchange=()=>location.reload()
const fieldScreen=$('#screen'),expandField=node('button','⛶')
expandField.id='expand-field'
expandField.type='button'
$('#screen .field').append(expandField)
function syncField(){
 const active=document.fullscreenElement===fieldScreen||document.body.classList.contains('field-only')
 fieldScreen.classList.toggle('expanded',active)
 expandField.title=active?'Sair da tela cheia':'Tela cheia'
 expandField.setAttribute('aria-label',expandField.title)
 expandField.textContent=active?'×':'⛶'
 put('#zoom',expandField.title)
}
function exitField(){
 document.body.classList.remove('field-only')
 if(document.fullscreenElement===fieldScreen)document.exitFullscreen().catch(()=>{})
 syncField()
}
expandField.onclick=$('#zoom').onclick=async()=>{
 if(fieldScreen.classList.contains('expanded'))return exitField()
 if(view!=='live'||!info||info.intro)return
 closeMini()
 try{await fieldScreen.requestFullscreen()}
 catch{document.body.classList.add('field-only')}
 syncField()
}
document.addEventListener('fullscreenchange',syncField)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('field-only'))exitField()
})
syncField()
$('#sound').onclick=()=>{
 if(!window.speechSynthesis){put('#sound','Voz indisponível');return}
 voice=!voice;$('#sound').setAttribute('aria-pressed',voice)
 if(!voice)speechSynthesis.cancel()
 else say('Transmissão Tera TV')
}
function say(text){
 if(!voice)return
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance(text);msg.volume=+$('#voiceVolume').value/100;msg.lang='pt-BR';msg.pitch=/gol|rede|trave/i.test(text)?1.17:1;msg.rate=info?.speed>1?1.13:1.02;speechSynthesis.speak(msg)
}
// Quadro de fim de jogo: escudos, placar grande e o vencedor aceso.
function fullTime(d,score,winner){
 const box=$('#message'),key=[d.match,...score].join()
 box.className='full-time'
 if(box.dataset.end===key&&box.childElementCount)return
 box.dataset.end=key
 const side=i=>{const el=node('span','');el.append(badge(d.teams[i].id,d.teams[i].name),node('b',d.teams[i].name));el.dataset.won=winner===d.teams[i];return el}
 const board=node('div','');board.append(side(0),node('strong',d.score.join(' × ')),side(1))
 box.replaceChildren(node('small',d.forfeit?'W.O. • MENOS DE SETE JOGADORES':'FIM DE JOGO'),board)
 if(d.pen)box.append(node('em','Pênaltis '+d.pen.join(' × ')))
 if(winner)box.append(node('i','Vitória · '+winner.name))
}
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
for(const btn of document.querySelectorAll('nav button')){btn.prepend(iconNode(views[btn.dataset.view]));btn.onclick=()=>select(btn.dataset.view)}
$('#crowd').onclick=()=>{
 try{crowd(!ambient);ambient=!ambient;$('#crowd').setAttribute('aria-pressed',ambient);if(ambient)cue(false,info?.teams[0]?.id)}
 catch{put('#crowd','Áudio indisponível')}
}
// Only events that happen while this viewer watches raise a notice or a card.
let cardMatch,cardsSeen=new Set(),overlay,danger=dangerWatch(),aura
function matchEvents(d){
 overlay??=createOverlay($('#screen .field'))
 const fresh=cardMatch!==d.match
 if(fresh){cardMatch=d.match;cardsSeen=new Set();danger=dangerWatch();aura=null;overlay.clear()}
 for(const line of [...d.lines].reverse()){
  const kind=noticeFor(line)
  if(!kind)continue
  const key=line.minute+'/'+kind
  if(cardsSeen.has(key))continue
  cardsSeen.add(key)
  if(fresh||d.review||d.intro||d.finished)continue
  const team=d.teams[line.side]
  const actor=specs.find(z=>z.i===line.side&&z.p.name===line.name),sector=actor&&auraSector(actor.p.pos)
  if(kind==='aura'&&actor)aura={id:actor.id,sector,until:performance.now()+3200}
  overlay.show(kind,{color:team?.color,sector,crest:kind==='goal'&&team?badge(team.id,team.name):null,detail:[line.name,team?.name].filter(Boolean).join(' · '),team:team?.name,score:line.score,scorer:line.scorer})
 }
}
function watchAttack(pose,ball,owner,now){
 if(info.paused||pose.replay||pose.party||pose.pen){danger=dangerWatch();return}
 const side=owner>=0?Number(owner>=11):null
 // TV positions already change ends: the home side attacks left after half time.
 const towardsRight=side===null||(side===0)===(pose.half!==2)
 const attacking=danger(now,side,(towardsRight?ball.x:1000-ball.x)/1000)
 if(attacking===null)return
 const team=info.teams[attacking]
 overlay?.show('danger',{color:team.color,detail:team.name})
 crowdSurge($('#screen canvas'))
}
function possession(d){
 let box=$('#possession')
 if(!box){
  box=node('div','');box.id='possession';box.className='possession'
  const track=node('span','');track.className='possession-track';track.append(node('i',''))
  box.append(node('b',''),track,node('b',''),node('small','Posse de bola estimada'))
  strip.prepend(box)
 }
 const home=d.possession
 box.hidden=!Number.isFinite(home)||d.intro
 if(box.hidden)return
 box.style.setProperty('--share',home/100)
 box.style.setProperty('--home',d.teams[0].color||'#63caff')
 box.style.setProperty('--away',matchKits(d.teams)[1].tint)
 box.children[0].textContent=home+'%';box.children[2].textContent=(100-home)+'%'
}
function bump(el){
 el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')
}
let lastShape
function updateShape(d){
 const current=document.querySelector('.shape-news')
 if(!d.match||d.intro||d.finished||d.review){
  current?.remove();lastShape=null;return
 }
 if(!d.changes?.length)return
 const key=JSON.stringify([d.match,d.changeMinute,d.teams.map(t=>t.formation),d.changes])
 if(key===lastShape)return
 lastShape=key
 current?.remove()
 const bar=node('div',d.changes.join(' • '));bar.className='shape-news';bar.setAttribute('role','status')
 bar.prepend(...d.teams.map(t=>tacticalStrip(t.formation)))
 $('#screen .field').append(bar);setTimeout(()=>bar.remove(),3400)
}
function stopClockPulse(){
 clearInterval(clockPulse)
 clockPulse=undefined
}
function startClockPulse(){
 if(clockPulse)return
 clockPulse=setInterval(()=>{
  const now=performance.now()
  if(!current||!info||info.finished||info.paused||info.intro||now-received>400){
   stopClockPulse()
   return
  }
  if(now-lastClockUpdate>=15&&(!document.hidden||document.pictureInPictureElement))updateClock(now)
 },20)
}
function clearPlayback(){
 stopClockPulse()
 directSeq=sequence=0;poses.length=0;playhead=0;received=0;delay=9;jitter=0;cadence=17;missing=0
 sourceOffset=baseTransit=Infinity;sourceTime=-Infinity
 clockHalf=clockFloor=0;pendingPaint=false;previous=current=null
}
let lastScored,lastSquad
function show(d){
 if(!d.match||d.match!==info?.match)clearPlayback()
 updateShape(d)
 if(d.match)matchEvents(d)
 if(!d.match){
  closeMini();exitField()
  info=previous=current=null
  $('#channel-summary')?.remove();notice('Canal conectado. A próxima partida vai abrir automaticamente.')
  $('#lobby').hidden=!$('#cup').hidden
  if(cup?.games.length){$('#lobby').hidden=true;intermission($('#waiting'))}
  select(view==='stats'?'live':view);status('EM ESPERA');return
 }
 // The lineup can change between the intro and kickoff or on reconnect.
 // Refresh shirt data without resetting tracking, the heat map or frame order.
 const newScene=!info||info.match!==d.match||!!info.review!==!!d.review
 const shirtsChanged=!newScene&&specs.some(z=>z.p.number!==d.teams[z.i].players[z.j]?.number)
 if(newScene||shirtsChanged){
  specs=d.teams.flatMap((t,i)=>t.players.map((p,j)=>({p,i,j,id:i*11+j+1})))
 }
 if(newScene){
  latest='';previous=current=null;texture=null;clockFloor=0
  kits=matchKits(d.teams)
  // Populate the same canvas cache used by drawRadar while lineups are visible.
  if(d.ground)requestAnimationFrame(()=>{
   if(info?.match===d.match&&!current)arenaFor($('#screen canvas'),d.ground,kits[1].tint)
  })
  resetHeat(d)
  $('#match').classList.toggle('final-night',!!d.final)
  $('#match').classList.toggle('derby',!!d.classic)
  d.teams.forEach((t,i)=>$('#match').style.setProperty(i?'--away':'--home',t.color||(i?'#fb7185':'#38bdf8')))
  $('#bug').replaceChildren(...d.teams.map(t=>badge(t.id,t.name)))
  $('#bug').firstChild.after(node('b',''))
  $('#bug').append(node('time',''))
  if(!d.finished)window.scrollTo({top:0,behavior:'smooth'})
 }
 if((info?.intro&&!d.intro||d.finished&&!info?.finished)&&!d.paused)cue(false,d.teams[0].id)
 const changedMode=newScene||info.intro!==d.intro||info.finished!==d.finished
 info=d;$('#lobby').hidden=true
 // Avoid measuring the navigation and repainting the pitch on every stat row.
 if(changedMode)select(view)
 else if(view==='stats')stats(d)
 if(shirtsChanged&&current&&document.pictureInPictureElement&&view!=='live')paint(performance.now())
 if(changedMode||d.intro)opening(d)
 shotTimeline(d)
 put('#venue',[d.final?'★ GRANDE FINAL':d.classic?'CLÁSSICO':d.stage,d.ground?.name,d.ground?.stand,d.ground?.night?'Noite':'Dia',d.ground?.weather].filter(Boolean).join('   /   '))
 $('#bug').hidden=d.intro||d.finished
 if(d.intro)deadline=0
 const goalFor=info.match===lastScored?.match&&d.score.join()!==lastScored.score
 lastScored={match:d.match,score:d.score.join()}
 put('#bug b',d.score.join(' × '))
 $('#next').hidden=!d.finished
 if(d.finished){
  intermission($('#next'))
  // Placar, craque e só então o próximo jogo; na festa do campeão o craque fica no fim.
  $('#next>.star-card')?.remove()
  if(d.mvp)$('#next')[cup?.champion?'append':'prepend'](playerOfMatch(d))
 }
 club($('#home'),d.teams[0]);club($('#away'),d.teams[1]);put('#stage',d.stage)
 put('#score',d.score.join(' : '))
 if(goalFor){bump($('#score'));bump($('#bug b'))}
 possession(d)
 put('#speed',d.finished?'Fim de jogo':d.speed+'×')
 put('#shots',d.shots.join(' × ')+' chutes')
 if(!current||d.finished||d.intro){put('#clock',d.clock);put('#bug time',d.clock)}
 status(d.review?'REPLAY':d.finished?'ENCERRADA':d.intro?'ESCALAÇÕES':d.halftime?'INTERVALO':d.paused?'PAUSADA':'● AO VIVO')
 const list=$('#match aside ol'),known=new Map([...list.children].map(li=>[li.dataset.key,li]))
 const lines=d.lines.map(line=>{
  const key=d.match+'/'+line.minute+'/'+line.text,old=known.get(key)
  if(old){old.classList.remove('fresh');return old}
  const li=node('li',line.text);li.dataset.key=key;li.dataset.kind=line.type||(line.goal?'goal':'');li.className=(line.goal?'goal':'')+(known.size?' fresh':'');li.prepend(node('b',line.minute));return li
 })
 list.replaceChildren(...(lines.length?lines:[node('li','Aguardando o primeiro lance.')]))
 const recent=d.lines[0]
 if(recent&&latest&&latest!==recent.minute&&!d.finished&&!d.paused){
  say(recent.voice||recent.text)
  if(!recent.goal&&/defesa|trave|escanteio|expuls|pênalti/i.test(recent.text))cue('chance')
 }
 latest=recent?.minute||'start'
 const squadKey=JSON.stringify(d.teams.map(t=>[t.name,t.formation,t.players.map(p=>[p.number,p.pos,p.name])]))
 if(squadKey!==lastSquad){
 lastSquad=squadKey
 $('.squads').replaceChildren(...d.teams.map(team=>{
  const div=node('div','');div.append(node('strong',team.name+' · '+team.formation))
  for(const [i,p] of team.players.entries())div.append(node('p',(p.number??i+1)+' · '+p.pos+' · '+p.name))
  return div
 }))
 }
 const active=$('.game.live')
 if(active&&d.score)active.querySelectorAll('.points').forEach((el,i)=>el.textContent=d.score[i])
 if(d.paused&&voice)speechSynthesis.cancel()
 if(d.finished||d.intro){
  closeMini()
  $('#screen').classList.remove('on-replay')
  if(d.intro)exitField()
 }
 if(d.intro||d.finished){
  if(d.finished&&!current){
   const canvas=$('#screen canvas')
   canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)
  }
  current=previous=null
  put('#phase',d.intro?'Escalações':'Encerrada')
  put('#action',d.intro?'Titulares em campo':d.next?'Aguardando a próxima partida':d.final?'Campeonato encerrado':'Partida encerrada')
  $('#message').hidden=d.intro
  const score=d.pen||d.score
  const winner=score[0]===score[1]?null:d.teams[Number(score[1]>score[0])]
  $('#message').className=''
  if(d.finished)fullTime(d,score,winner)
  else put('#message','')
 }else if(!current){$('#message').hidden=true;put('#phase','Em campo');put('#action','Sincronizando…')}
}
// Buffer a small amount of jitter without extrapolating tackles or possession.
const poses=[]
let pendingPaint=false
let drawCost=16,lowCost=false
let lastPaint,cadence=25,jitter=0,playhead=0,missing=0
// Each viewer keeps a bounded 8 × 5 grid per player. No network history.
const viewerHeat=document.createElement('details')
viewerHeat.className='viewer-heat'
const heatSelect=document.createElement('select'),heatCanvas=document.createElement('canvas')
heatSelect.setAttribute('aria-label','Mapa do espectador')
heatCanvas.width=1000;heatCanvas.height=550
viewerHeat.append(node('summary','Mapa de ocupação'),heatSelect,heatCanvas,node('small','Amostras desde sua entrada. Mandante ataca para a direita.'))
$('#screen').append(viewerHeat)
// Selection is local to this viewer. Never enqueue it on the relay.
const trackPlayer=document.createElement('select')
const focusPanel=node('label','Acompanhar em campo')
focusPanel.className='tv-follow'
trackPlayer.setAttribute('aria-label','Acompanhar em campo')
focusPanel.append(trackPlayer,node('small','O destaque mostra opções de passe a partir da posição recebida.'))
viewerHeat.before(focusPanel)
trackPlayer.onchange=()=>{
 const id=Number(trackPlayer.value)
 if(id){heatSelect.selectedIndex=id+1;drawHeat()}
 if(current&&info&&!info.finished)paint(performance.now())
}
let bins=[],heatAt=-Infinity
function resetHeat(data){
 trackPlayer.replaceChildren(new Option('Seguir a bola',0),...specs.map(z=>new Option(data.teams[z.i].name+' · '+z.p.name,z.id)))
 bins=Array.from({length:24},()=>Array(40).fill(0));heatAt=-Infinity
 heatSelect.replaceChildren(...[...data.teams.map(t=>t.name),...specs.map(z=>data.teams[z.i].name+' · '+z.p.name)].map((name,j)=>new Option(name,j)))
 drawHeat()
}
function drawHeat(){if(viewerHeat.open&&bins[heatSelect.selectedIndex])zoneMap(heatCanvas,bins[heatSelect.selectedIndex])}
heatSelect.onchange=viewerHeat.ontoggle=drawHeat
function sampleHeat(d,now){
 if(info.paused||d.replay||d.party||now-heatAt<380||!bins.length)return
 heatAt=now
 for(const z of specs){
  const i=(z.id-1)*2,x=d.xy[i],y=d.xy[i+1]
  if(!(x>=0&&y>=0))continue
  const cell=Math.min(4,Math.floor(y/110))*8+Math.min(7,Math.floor((Number(d.half)===2?1000-x:x)/125))
  bins[z.i][cell]++;bins[z.id+1][cell]++
 }
 drawHeat()
}
function frame(d){
 if(d.seq!=null&&d.seq<=sequence)return
 if(!info||d.match!==info.match||info.finished||info.intro)return
 lastPacket=Date.now();attempt=0
 const now=performance.now()
 sampleHeat(d,now)
 if(d.seq!=null)sequence=d.seq
 if(!info.paused){
  if((d.party&&!current?.party)||(d.banner?.startsWith('GOL')&&!current?.banner?.startsWith('GOL')))cue(d.party?.level||true,info?.teams[d.party?.side??0]?.id)
  if((['INTERVALO','PRORROGAÇÃO','TROCA DE LADO'].includes(d.banner)&&current?.banner!==d.banner)||(current&&current.half!==d.half))cue()
 }
 previous=!info.paused&&current&&current.half===d.half&&current.replay===d.replay&&now-received<550?current:d
 if(previous===d||d.seq!=null&&previous.seq!=null&&d.seq-previous.seq>9){
  previous=d;poses.length=0;cadence=17;jitter=0;playhead=0;delay=9;missing=0}
 else{
  // A missing packet is not a slower broadcast. Measure the cadence per frame.
  const skipped=Math.max(1,(d.seq-previous.seq)||1)
  const interval=Math.min(110,Math.max(8,(now-received)/skipped))
  // Estimate missing frames across packets, independently of transport jitter.
  // A single burst fades faster than a sustained reduction in throughput.
  missing+=((skipped-1)/skipped-missing)*(skipped>1?.15:.07)
  if(skipped>1)jitter=Math.min(42,jitter+Math.min(skipped-1,3)*4)
  const change=Math.abs(interval-cadence)
  jitter+=(change-jitter)*(change>jitter?.24:.11)
  cadence=.84*cadence+.16*interval
 }
 // Each viewer buffers its own arrival variation. Drain slowly after a burst.
 // At 20 Hz reserve another fraction of a frame for isolated losses.
 const reserve=Math.min(70,1.4*jitter+cadence*missing*4)
 const target=Math.min(175,Math.max(8,(cadence>28?1.6:.43)*cadence+reserve))
 delay+=Math.max(-2,Math.min(12,(target-delay)*.35))
 received=now;current=d
 // Reconstruct spacing inside a burst, never move a displayed sample.
 // Keep the newest pose tied to arrival so latency cannot accumulate.
 if(poses.length && now-poses.at(-1).at<cadence*.55){
  let edge=now
  for(let i=poses.length-1;i>=0;i--){
   const sample=poses[i]
   if(sample.at<=playhead||edge-sample.at>=cadence)break
   sample.at=Math.max(playhead,edge-cadence)
   edge=sample.at
  }
 }
 poses.push({at:now,d})
 while(poses.length>10||poses.length>2&&now-poses[1].at>265)poses.shift()
 frames++
 if(d.sync?.at!=null&&!info.paused)startClockPulse()
 updateClock(now)
 if(d.replay!==previous?.replay||$('#screen').classList.contains('on-replay')!==!!d.replay)
  $('#screen').classList.toggle('on-replay',!!d.replay)
 put('#phase',d.pen?'Pênaltis':d.replay?'Replay':['','1º tempo','2º tempo','Prorrogação 1º T','Prorrogação 2º T'][d.period||d.half])
 put('#action',d.action);$('#message').hidden=!d.banner&&!d.replay&&!d.party;$('#message').className=d.banner?.startsWith('VAR')?'review-check':d.replay?'replay':d.party?'celebrating':''
 put('#message',d.party?d.party.level+'!  ·  '+d.party.scorer:d.banner)
 if(d.pen)put('#bug b',d.pen.join(' × ')+' P')
 if(d.replay)put('#message','REPLAY  •  CÂMERA LENTA')
 if(d.pen)put('#score',d.pen.join(' : ')+' (P)')
 if(d.party&&!previous?.party&&!motionReduced())$('#message').animate?.([{opacity:0},{opacity:1}],{duration:220})
 // Present only on the browser's next animation frame, even during a packet burst.
 pendingPaint=true
 if(document.hidden&&document.pictureInPictureElement&&info){
  paint(performance.now());updateClock(performance.now());pendingPaint=false
 }
}
function motionReduced(){
 return document.documentElement.classList.contains('quiet-view')||matchMedia('(prefers-reduced-motion: reduce)').matches
}
function paint(now){
 if(!info||!current||(view!=='live'&&!document.pictureInPictureElement))return
 // Advance on the display clock. Slew changes in buffer depth over several
 // paints so a late packet cannot freeze the next animation frame.
 const elapsed=now-(lastPaint??now)
 lastPaint=now
 // Only reduce stadium detail under sustained local rendering pressure.
 if(elapsed>0&&elapsed<200&&!info.paused){
  drawCost+=.12*(elapsed-drawCost)
  const compact=drawCost>43||lowCost&&drawCost>=30
  if(compact!==lowCost){
   lowCost=compact
   $('#screen').classList.toggle('light-render',lowCost)
  }
 }
 const target=now-delay
 const step=target-playhead
 const smooth=playhead&&elapsed>0&&elapsed<150&&Math.abs(step-elapsed)<65
 const at=playhead=info.paused?now:Math.max(playhead,smooth?
  playhead+Math.max(.85*elapsed,Math.min(1.15*elapsed,step)):target)
 while(poses.length>2&&poses[1].at<=at)poses.shift()
 const a=poses[0],b=poses[1]||a
 if(!a)return
 const previous=a.d,pose=b.d
 const k=Math.min(1,Math.max(0,(at-a.at)/Math.max(1,b.at-a.at))),mix=(x,y)=>x+(y-x)*k
 const players={},byId={}
 for(const z of specs){
  const j=(z.id-1)*2
  if(pose.xy[j]<0)continue
  const from=previous.xy[j]<0?pose:previous
  players[z.id]={x:mix(from.xy[j],pose.xy[j]),y:mix(from.xy[j+1],pose.xy[j+1])};byId[z.id]=z
 }
 const {contact,flight,rotation,owner,ball}=pose
 // The ball and both jumping athletes must use the same interpolation time as their feet.
 const height=mix(previous.flight?.[2]||0,flight?.[2]||0)
 const old=previous.jump,next=pose.jump
 const jump=next&&old&&next.ids.every(id=>old.ids.includes(id))?
  {...next,lift:mix(old.lift,next.lift)}:next?{...next,lift:next.lift*k}:old&&k<1?{...old,lift:old.lift*(1-k)}:null
 const m={players,stride:pose.stride&&{...pose.stride,id:pose.stride.id+1},rotation:rotation||0,owner:owner+1,tv:{...pose,replayZoom:pose.replay,score:info.score,away:info.teams[1].id},pitchTexture:texture,
  contact:contact&&{victim:contact[0]+1,opponent:contact[1]+1},
  flight:flight?{jump,save:pose.save,from:{x:flight[0],y:flight[1]},height,curve:flight[5],progress:flight[6]/100,kicker:flight[7]+1,keeper:flight[8]+1,kind:flight[9],wall:Array.isArray(flight[10]?.standing)?flight[10]:null,header:flight[3]>=0?{player:flight[3]+1,outcome:flight[4]}:null}:(jump||height?{from:{x:ball[0],y:ball[1]},height,jump,progress:k,kind:'landing'}:null),
  ball:{x:mix(previous.ball[0],ball[0]),y:mix(previous.ball[1],ball[1])}}
 const id=Number(trackPlayer.value)
 // TV positions already include the change of ends. Estimate facing
 // from the last two received positions, falling back to the ball.
 if(id&&players[id]){
  const j=(id-1)*2,p=players[id]
  const dx=pose.xy[j]-previous.xy[j],dy=pose.xy[j+1]-previous.xy[j+1]
  const heading=previous.xy[j]>=0&&Math.hypot(dx,dy)>1?Math.atan2(dy,dx):Math.atan2(m.ball.y-p.y,m.ball.x-p.x)
  const head=pose.half===2?Math.PI-heading:heading
  m.angles={[id]:{head,torso:head,run:head}}
 }
 drawRadar($('#screen canvas'),m,{light:lowCost,bug:false,specs,byId,kits,timeline:true,ground:info.ground,highlight:byId[id]?id:null,aura:pose.aura?.[0]?{id:pose.aura[0],sector:pose.aura[1]}:aura&&now<aura.until?aura:null})
 if(pipVideo.srcObject)drawMiniScore()
 watchAttack(pose,m.ball,owner,now)
 texture=m.pitchTexture
}
// Estimate the offset between two monotonic clocks from the fastest delivery.
// Queued frames count towards elapsed time instead of resetting the TV clock.
function projectionAge(sync,now,network){
 if(!Number.isFinite(sync.at))return now-received+network+Math.min(16,sync.age||0)
 if(sourceTime!==sync.at){
  const offset=received-sync.at
  if(sync.at<sourceTime||Math.abs(offset-sourceOffset)>3000){
   sourceOffset=offset;baseTransit=Infinity
  }
  sourceOffset=Math.min(offset,sourceOffset+.01)
  sourceTime=sync.at
  if(network>0)baseTransit=Math.min(network,baseTransit)
 }
 return now-sync.at-sourceOffset+Math.min(120,Number.isFinite(baseTransit)?baseTransit:0)
}
function updateClock(now){
  lastClockUpdate=now
  const sync=current.sync
  let text=current.clock
  const ahead=sync?.ahead
  const planned=Array.isArray(ahead)&&ahead.length<=8&&ahead.every(Number.isFinite)
  if(Number.isFinite(sync?.seconds)&&!current.pen&&(!current.replay||planned)&&!info.finished){
   // O relé percorre dois trechos. No modo direto há só um.
   const v2=Number.isFinite(sync.until)
   const network=peerRtt!=null&&now-lastDirect<1000?peerRtt/2:lag+(info.hostRtt||0)/2
   // Do not extrapolate through an unconfirmed phase transition.
   const horizon=planned?Math.min(400,Number.isFinite(sync.left)?sync.left+25:350):250
   const elapsed=info.paused?0:Math.max(0,Math.min(horizon,projectionAge(sync,now,v2?network:lag)))
   const predicted=sync.seconds+(sync.rate||0)*elapsed/1000
   // Não antecipar o próximo lance ou inventar acréscimos durante o intervalo.
   let estimate=v2?Math.min(predicted,sync.until):predicted
   if(planned){
    // A previsão do organizador inclui pausas e mudanças de ritmo entre lances.
    // Ao perder o sinal, pare na última amostra disponível.
    const at=Math.min(elapsed/50,ahead.length),i=Math.floor(at)
    const from=i?ahead[i-1]:0,to=ahead[i]??from
    // Older hosts have no phase deadline. Keep the conservative limit.
    estimate=sync.seconds+Math.min(Number.isFinite(sync.left)?Infinity:5,(from+(to-from)*(at-i))/100)
   }
   // Avoid oscillation when a delayed packet follows an extrapolated clock.
   const period=current.period||current.half
   if(clockHalf!==period){clockHalf=period;clockFloor=sync.seconds}
   clockFloor=info.paused?sync.seconds:Math.max(clockFloor,estimate)
   const limit=[0,2700,5400,6300,7200][period]
   const sec=Math.floor(clockFloor+1e-6),extra=sec>limit,t=extra?sec-limit:sec
   text=(extra?limit/60+'+':'')+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  }
  const clock=$('#clock'),period=String(current.period||current.half)
  if(clock.dataset.period!==period)clock.dataset.period=period
  if($('#clock').textContent!==text)put('#clock',text)
  if($('#bug time').textContent!==text)put('#bug time',text)
}
function tick(now){
 now=performance.now()
 if(current&&info&&(pendingPaint||now-received<350)){
  updateClock(now)
  if(pendingPaint||playhead<received){paint(now);pendingPaint=false}
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
// Match the backing store to the field on screen. Oversized canvases cost
// frames, and undersized ones blur the shirt numbers.
new ResizeObserver(([entry])=>{
 const canvas=entry.target,shown=entry.contentRect.width
 if(!shown)return
 const width=20*Math.round(Math.min(1500,Math.max(600,shown*Math.max(1,Math.min(2,devicePixelRatio||1))))/20)
 if(canvas.width===width)return
 canvas.width=width;canvas.height=width*11/20
 // Resizing clears the picture, including a paused one.
 if(current&&info&&!info.finished)paint(performance.now())
}).observe($('#screen canvas'))
// Liga cada jogo ao seguinte. O caminho de quem venceu acende na cor do clube.
const lower=g=>['l1','l2','ls','lf'].includes(g.col)
const clubTone=id=>brighten(cup?.clubs?.find(c=>c[0]===id)?.[2])
const observe=new ResizeObserver(entries=>{for(const {target} of entries)wires(target)})
function wires(tree){
 const ns='http://www.w3.org/2000/svg',svg=tree.querySelector('svg'),o=tree.getBoundingClientRect(),follow=$('#follow').value
 const box=n=>tree.querySelector('#g'+n)?.getBoundingClientRect()
 svg.replaceChildren()
 for(const g of cup.games)g.from.forEach((n,i)=>{
  const prev=n&&cup.games.find(x=>x.num===n)
  // Quem perde desce para a repescagem ou para o bronze: sem linha, para não cruzar a chave.
  if(!prev||g.col==='b'||lower(g)&&!lower(prev))return
  const from=box(n),to=box(g.num)
  if(!from||!to)return
  const x=from.right-o.left,y=from.top+from.height/2-o.top,end=to.left-o.left,ty=to.top-o.top+to.height*(i?.7:.3)
  const path=document.createElementNS(ns,'path'),id=prev.win>=0?prev.clubIds[prev.win]:''
  path.setAttribute('d','M'+x+' '+y+'H'+(end-(i?20:14))+'V'+ty+'H'+end)
  path.setAttribute('pathLength','1');path.style.setProperty('--i',svg.childElementCount)
  if(id){path.dataset.lit=true;if(!follow||follow===id)path.style.stroke=clubTone(id);else path.dataset.dim=true}
  svg.append(path)
 })
}
function gameCard(g,d){
 const card=node('article','');card.className='game-card';card.id='g'+g.num;card.tabIndex=-1
 card.dataset.state=g.state;card.dataset.empty=g.state!=='done'&&!g.clubIds?.some(Boolean);card.dataset.next=g.state==='next'||g.state==='live';card.title=g.stage
 card.setAttribute('aria-label',g.stage+': '+g.names.map((n,i)=>g.clubIds?.[i]?n:'a definir').join(' × ')+({done:', encerrado',live:', ao vivo',next:', próximo jogo'}[g.state]||''))
 g.names.forEach((club,i)=>{
  const row=node('span',''),id=g.clubIds?.[i]
  row.dataset.won=g.win===i;row.dataset.lost=g.win>=0&&g.win!==i
  if(id)row.style.setProperty('--club',clubTone(id))
  row.append(badge(id,club),node('em',id?club:'A definir'))
  if(g.score){const score=node('b',g.score[i]);if(g.pen)score.append(node('small','('+g.pen[i]+')'));row.append(score)}
  card.append(row)
 })
 return card
}
let cupKey=''
function bracket(d){
 cup=d
 $('#champion').hidden=!d.champion
 put('#champion',d.champion?'★ Campeão · '+d.champion:'')
 const key=JSON.stringify(d)
 if(key===cupKey)return
 cupKey=key
 const root=$('#rounds'),oldScroll=root.scrollLeft
 observe.disconnect();root.replaceChildren()
 select(view)
 if(!d.games.length){
  $('#pre').replaceChildren()
  clubWall($('#pre'),node('h1','Na espera do apito'),node('p','A próxima partida da Copa ou o amistoso vai aparecer aqui automaticamente.'))
   .append(node('small','Seu perfil e saldo estão disponíveis na aba Apostas.'))
  return
 }
 if(!info)intermission($('#waiting'))
 $('#lobby').hidden=true
 const phase=({preparation:'Preparação',running:'Em andamento',closed:'Encerrado'})[d.clubPhase]
 put('#edition','Edição #'+d.edition)
 put('#cup-phase',d.games.filter(g=>g.state==='done').length+' de '+d.games.length+' jogos'+(phase?', '+phase.toLowerCase():''))
 const pending=d.games.find(g=>g.state==='live')||d.games.find(g=>g.state==='next')
 put('#find',pending?.state==='live'?'Ir ao jogo ao vivo':pending?'Ir ao próximo jogo':'Ir à final')
 const final=d.games.find(g=>g.col==='gf'||g.col==='f'),bronze=d.games.find(g=>g.col==='b')
 if(final){
  const names={pre:'Preliminar',uq:'Quartas',us:'Semifinais',uf:'Final superior',l1:'Repescagem 1',l2:'Repescagem 2',ls:'Semi da repescagem',lf:'Final da repescagem',q:'Quartas',s:'Semifinais'}
  const tree=node('div',''),lanes=node('div','');tree.className='cup-tree';lanes.className='tree-lanes'
  tree.append(document.createElementNS('http://www.w3.org/2000/svg','svg'),lanes)
  for(const cols of [['pre','uq','us','uf','q','s'],['l1','l2','ls','lf']]){
   const lane=node('div','');lane.className='tree-lane'
   for(const col of cols){
    const games=d.games.filter(g=>g.col===col)
    if(!games.length)continue
    const column=node('div',''),stack=node('div','')
    column.append(node('h4',names[col]),stack);stack.append(...games.map(g=>gameCard(g,d)));lane.append(column)
   }
   if(lane.children.length)lanes.append(lane)
  }
  const end=node('div','');end.className='tree-final';end.dataset.won=final.win>=0
  end.append(iconNode('cup'),node('h4','Grande final'),gameCard(final,d))
  if(bronze)end.append(node('h4','Disputa do bronze'),gameCard(bronze,d))
  tree.append(end);root.append(tree);root.scrollLeft=oldScroll;observe.observe(tree)
 }else for(const stage of new Set(d.games.map(g=>g.stage))){
  const list=node('div','');list.className='round-games'
  list.append(...d.games.filter(g=>g.stage===stage).map(g=>gameCard(g,d)));root.append(node('h3',stage),list)
 }
 const follow=$('#follow'),old=follow.value
 follow.replaceChildren(new Option('Todos os clubes',''))
 for(const [id,name] of d.clubs||[])if(d.games.some(g=>g.clubIds?.includes(id)))follow.append(new Option(name,id))
 follow.value=[...follow.options].some(o=>o.value===old)?old:''
 follow.onchange=event=>{
  const tree=root.querySelector('.cup-tree')
  for(const g of d.games){const card=$('#g'+g.num);if(card)card.dataset.path=!!follow.value&&!!g.clubIds?.includes(follow.value)}
  if(tree){tree.dataset.focus=!!follow.value;wires(tree)}
  if(event&&follow.value){
   const mine=d.games.filter(g=>g.clubIds?.includes(follow.value)),at=mine.find(g=>g.state==='live'||g.state==='next')||mine.at(-1)
   $('#g'+at.num)?.scrollIntoView({block:'nearest',inline:'center',behavior:motionReduced()?'instant':'smooth'})
  }
 }
 follow.onchange()
 $('#find').onclick=()=>{const card=$('#g'+(pending||final||d.games.at(-1)).num);card?.focus({preventScroll:true});card?.scrollIntoView({block:'center',inline:'center',behavior:motionReduced()?'instant':'smooth'})}
 $('#standings').hidden=!d.table.length
 const standings=$('.table')
 const build=(cells,cls)=>{
  const row=node('div','')
  row.className=cls
  cells.forEach((x,j)=>row.append(node(j===1||j===2?'b':'span',String(x??'–'))))
  return row
 }
 standings.replaceChildren(build(['#','Clube','PTS','J','V','E','D','SG'],'board-head'),
  ...d.table.map(([name,pts,j,w,e,l,sg,id],i)=>{
   const row=build([i+1,name,pts,j,w,e,l,sg>0?'+'+sg:sg],'board-row')
   if(id)row.children[1].prepend(badge(id,name))
   if(i===0&&j>0)row.classList.add('first')
   return row
  }))

}
const connectionNote=node('section','')
connectionNote.id='recover-signal'
connectionNote.hidden=true
const stateText=node('span',''), reconnectNow=node('button','Reconectar agora')
stateText.setAttribute('role','status')
reconnectNow.type='button'
reconnectNow.onclick=()=>connect()
connectionNote.append(stateText,reconnectNow)
document.querySelector('body>header').after(connectionNote)
function connect(){
 if(stopped||!valid(channel)||socket?.readyState===WebSocket.CONNECTING||socket?.readyState===WebSocket.OPEN)return
 if(!connectionNote.hidden){
  stateText.textContent='Restabelecendo a transmissão…'
  reconnectNow.disabled=true
 }
 clearTimeout(retry);lastPacket=Date.now();status('CONECTANDO');put('#notice','Conectando à transmissão…')
 const viaPages=tvBase==='https://tera-tv-tfy4.onrender.com'&&location.hostname==='copa-tera.pages.dev'&&attempt%2===1
 const endpoint=viaPages?location.origin:tvBase
 if(viaPages)stateText.textContent='Reconectando via Cloudflare…'
 socket=new WebSocket(endpoint.replace(/^http/,'ws')+'/live')
 const channelSocket=socket,decode=decoder()
 let retryPeer,watchdog
 function fallback(){
  if(channelSocket!==socket||socket.readyState!==1||!direct)return
  peerRtt=null;lastDirect=lastAck=-Infinity
  socket.send(JSON.stringify({type:'direct',active:false,match:info?.match,seq:sequence}))
  if(!retryPeer)retryPeer=setTimeout(()=>{
   retryPeer=null
   if(channelSocket!==socket||socket.readyState!==1||!direct)return
   direct.close();direct=null
   socket.send(JSON.stringify({type:'retryPeer'}))
  },5500)
 }
 function directPose(f){
  if(channelSocket!==socket||socket.readyState!==1)return
  // An equal pose delivered first by the relay still proves direct progress.
  if(!info||f.match!==info.match||info.finished||info.intro)return
  if(f.seq!=null&&(f.seq<=directSeq||f.seq<sequence))return
  if(f.seq!=null)directSeq=f.seq
  const now=performance.now()
  lastDirect=now
  if(now-lastAck>900){
   socket.send(JSON.stringify({type:'direct',active:true}));lastAck=now
  }
  clearTimeout(watchdog);clearTimeout(retryPeer);retryPeer=null
  const budget=Math.min(850,Math.max(320,4*cadence+5*jitter+Math.min(150,(peerRtt||0)/2)))
  watchdog=setTimeout(()=>{
   if(info?.match===f.match&&!info.paused&&!info.intro&&!info.finished)fallback()
  },budget)
  frame(f)
 }
 const timeout=setTimeout(()=>{if(socket===channelSocket&&channelSocket.readyState===WebSocket.CONNECTING)channelSocket.close()},8000)
 lastRtt=null;frames=0;lag=0;put('#signal','Medindo sinal…')
 const optIn=$('#direct').checked&&!!window.RTCPeerConnection
 directSeq=sequence=0;lastAck=lastDirect=-Infinity;peerRtt=null
 socket.onopen=()=>{
  clearTimeout(timeout)
  if(socket!==channelSocket)return channelSocket.close()
  connectionNote.hidden=true
  clearPlayback()
  socket.send(JSON.stringify({...panel.watch(channel),direct:optIn,wire:1}))
 }
 socket.onmessage=e=>{
  if(socket!==channelSocket)return
  try{
   let d
   try{d=decode(JSON.parse(e.data))}catch{channelSocket.close();return}
   if(d.type==='info'){lastPacket=Date.now();attempt=0}
   if(d.type==='chatState'){syncChat(d);return}
   if(d.type==='reaction'){
    const line=historyLines.find(l=>l.id===d.id)
    if(line){line.reactions=d.reactions;updateReactions(line)}
    return
   }
   if(d.type==='chatLine'){chatLine(d.line);return}
   if(d.type==='burst'){burst(d.counts);return}
   if(d.type==='chatError'){put('#chatStatus',d.message);return}
   if(d.type==='rtc'&&optIn){
    if(!direct){
     direct?.close()
     direct=directLink(signal=>{if(socket.readyState===1)socket.send(JSON.stringify({type:'rtc',signal}))},directPose,ms=>peerRtt=ms,fallback)
    }
    direct.accept(d.signal)
    return
   }
   if(d.type==='pong'){
    lastRtt=Math.max(0,performance.now()-d.at)
    const real=peerRtt!=null&&performance.now()-lastDirect<1000?peerRtt:lastRtt
    put('#realRtt','RTT '+Math.round(real)+' ms')
    const sample=Math.min(120,lastRtt/2)
    lag=lag?lag*.75+sample*.25:sample
    const host=info?.hostRtt
    if(peerRtt!=null&&performance.now()-lastDirect<1000)put('#signal','Direto ≈ '+Math.round(peerRtt/2+delay)+' ms')
    else put('#signal',host==null?'Rede até a TV ≈ '+Math.round(lastRtt/2)+' ms':'Atraso estimado ≈ '+Math.round(host/2+lastRtt/2+(info.finished||info.paused?0:delay))+' ms')
    return
   }
   if(d.type==='badge'){
    if(d.src&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d.src))logos[d.club]=d.src
    else if(crests[d.club])logos[d.club]=crests[d.club]
    else delete logos[d.club]
    for(const img of document.querySelectorAll('img[data-id],span[data-id]'))if(img.dataset.id===d.club)img.replaceWith(badge(d.club,(img.alt||img.getAttribute('aria-label')).replace(/^Escudo /,'')))
   }
   if(d.type==='countdown')deadline=performance.now()+d.ms
   if(d.type==='loginError'||d.type==='signedOut'){
    panel.signOut();stopped=true
    if(!$('#lobby').hidden){
     status('NO AGUARDO');put('#notice',d.message||'Entre novamente.')
     join.disabled=false;(nick.value?password:nick).focus();password.select()
    }else location.reload()
    return
   }
   if(d.type==='account'){
    // Meça o primeiro trecho já na entrada, antes do próximo ping periódico.
    if(lastRtt==null&&socket.readyState===1)socket.send(JSON.stringify({type:'ping',at:performance.now()}))
    password.value='';me=d.nick;nick.value=d.nick;refreshChat()
    put('#chatIdentity','Você entrou como '+d.nick)
   }
   panel.receive(d)
   if(d.type==='count')put('#audience',d.count+' online')
   if(d.type==='cup'){bracket(d);drawStage(d)}
   if(d.type==='info')show(d)
   if(d.type==='frame')frame(d)
   if(d.type==='offline'){clearPlayback();direct?.close();direct=null;if(voice)speechSynthesis.cancel();status('SEM SINAL');put('#notice','O organizador está desconectado. Tentando novamente…')}
   if(d.type==='end'){
    closeMini();exitField()
    const games=cup?.games?.filter(g=>g.state==='done')||[]
    const goals=games.reduce((n,g)=>n+(g.score?.[0]||0)+(g.score?.[1]||0),0)
    const summary=document.createElement('section')
    summary.id='channel-summary'
    const title=document.createElement('h2'),detail=document.createElement('p')
    title.textContent='Fim da transmissão'
    detail.textContent=games.length?games.length+(games.length===1?' jogo concluído · ':' jogos concluídos · ')+goals+(goals===1?' gol na Copa':' gols na Copa'):'Canal encerrado'
    summary.append(title,detail)
    if(!$('#champion').hidden&&$('#champion').textContent){
     const winner=document.createElement('strong')
     winner.textContent=$('#champion').textContent
     summary.append(winner)
    }
    $('#channel-summary')?.remove()
    $('#notice').after(summary)
    chatButton.hidden=true;openChat(false);messages.replaceChildren();historyLines.length=0;seen();draft.value='';countDraft();for(const id of ['#profile','#pre','#desk'])$(id).hidden=true;info=previous=current=null;if(voice)speechSynthesis.cancel();$('#cup').hidden=true;$('nav').hidden=true;$('#waiting').hidden=true;stopped=true;join.disabled=false;crowd(false);status('ENCERRADA');notice('Transmissão encerrada pelo organizador. Aguarde um novo convite.')}
  }catch(error){console.error(error);status('SEM SINAL')}
 }
 socket.onclose=()=>{
  clearTimeout(timeout)
  clearTimeout(watchdog);clearTimeout(retryPeer)
  if(socket!==channelSocket)return
  if(!stopped){
   connectionNote.hidden=false
   stateText.textContent=navigator.onLine?'Sinal interrompido. Reconexão automática em andamento.':'Sem rede. A transmissão volta quando houver conexão.'
   reconnectNow.disabled=false
  }
  direct?.close();direct=null
  setChatPaused(true)
  if(!stopped)put('#chatStatus','Reconectando…')
  if(!stopped){if(!$('#lobby').hidden)join.disabled=false;panel.reset();if(voice)speechSynthesis.cancel();status('SEM SINAL');put('#notice','Canal indisponível. Confira o convite ou aguarde a reconexão.');retry=setTimeout(connect,Math.min(9000,600*2**attempt++)+Math.random()*500)}
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden||stopped||!socket)return
 if(socket.readyState===WebSocket.CLOSED)connect()
 else if(socket.readyState===WebSocket.OPEN&&Date.now()-lastPacket>15000)socket.close()
})
window.addEventListener('online',()=>{if(socket?.readyState===WebSocket.CLOSED)connect()})
setInterval(()=>{
 if(!stopped&&info&&!info.review&&!info.intro&&!info.paused&&!info.finished&&Date.now()-lastPacket>10000&&socket?.readyState===WebSocket.OPEN)socket.close()
},2500)

const motionControl=document.querySelector('#local-motion')
function localMotion(reduce){
 document.documentElement.classList.toggle('quiet-view',reduce)
 motionControl.setAttribute('aria-pressed',String(reduce))
}
localMotion(localStorage.getItem('tv-motion')==='quiet')
motionControl.onclick=()=>{
 const reduce=!document.documentElement.classList.contains('quiet-view')
 localMotion(reduce);localStorage.setItem('tv-motion',reduce?'quiet':'normal')
}

// Native video PiP works across tabs. Keep an in-page player on other browsers.
const pipButton=$('#pip'),fieldCanvas=$('#screen canvas'),pipCanvas=document.createElement('canvas')
const pipVideo=document.createElement('video')
pipVideo.muted=true
pipVideo.playsInline=true
// The button is an icon over the pitch; its label stays readable to assistive tech.
function pipLabel(text){pipButton.querySelector('span').textContent=text;pipButton.title=text}
// DOM overlays are not included in canvas.captureStream().
const cartoonBadge=new Image()
cartoonBadge.src=new URL('./cartoon.webp',import.meta.url).href
function drawMiniScore(){
 // Copy the actual broadcast bug, including its live shields and shootout text.
 if(pipCanvas.width!==fieldCanvas.width||pipCanvas.height!==fieldCanvas.height){
  pipCanvas.width=fieldCanvas.width
  pipCanvas.height=fieldCanvas.height
 }
 const ctx=pipCanvas.getContext('2d'),scale=pipCanvas.width/1000
 ctx.drawImage(fieldCanvas,0,0)
 const bug=$('#bug')
 if(bug.hidden)return
 const [home,score,away,clock]=bug.children
 const time=info.halftime?'INTERVALO':info.paused?'PAUSA':current.replay?'REPLAY':clock.textContent
 ctx.save()
 ctx.setTransform(scale,0,0,scale,current.replay?580*scale:20*scale,18*scale)
 const bg=ctx.createLinearGradient(0,0,400,64)
 bg.addColorStop(0,'#0d1124ef')
 bg.addColorStop(1,'#171e3ff2')
 ctx.fillStyle=bg
 ctx.fillRect(0,0,400,64)
 ctx.strokeStyle='#445da0'
 ctx.strokeRect(0,0,400,64)
 ctx.fillStyle='#37e8ff'
 ctx.fillRect(0,0,6,64)
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 const font=getComputedStyle(score).fontFamily
 ctx.font='800 34px '+font
 ctx.fillStyle='#fff'
 ctx.fillText(score.textContent,127,33,111)
 for(const [i,el] of [home,away].entries()){
  const x=i?190:15
  if(el.tagName==='IMG'&&el.naturalWidth){
   const factor=52/Math.max(el.naturalWidth,el.naturalHeight)
   const w=el.naturalWidth*factor,h=el.naturalHeight*factor
   ctx.drawImage(el,x+(52-w)/2,32-h/2,w,h)
  }else if(el.dataset.id==='XPP'&&cartoonBadge.naturalWidth)ctx.drawImage(cartoonBadge,17,13,266,266,x,6,52,52)
  else ctx.fillText(info.teams[i].id,x+26,33,51)
 }
 ctx.font='800 30px '+font
 ctx.fillStyle='#76f4ff'
 ctx.fillText(time,322,33,138)
 ctx.restore()
}
let miniSession=0
function stopMini(){
 miniSession++
 pipVideo.srcObject?.getTracks().forEach(track=>track.stop())
 pipVideo.srcObject=null
 document.body.classList.remove('mini-field')
 pipButton.setAttribute('aria-pressed','false')
 pipLabel('Miniatura · PiP')
 if(current&&info&&!info.finished)paint(performance.now())
}
pipVideo.addEventListener('leavepictureinpicture',stopMini)
function closeMini(){
 if(document.pictureInPictureElement===pipVideo)document.exitPictureInPicture().catch(()=>{})
 if(pipButton.disabled||pipVideo.srcObject||document.body.classList.contains('mini-field'))stopMini()
}
pipButton.onclick=async()=>{
 if(document.pictureInPictureElement===pipVideo||document.body.classList.contains('mini-field'))return closeMini()
 if(!current||!info||info.finished||info.intro)return
 const session=++miniSession
 pipButton.disabled=true
 try{
  if(!document.pictureInPictureEnabled||!pipCanvas.captureStream)throw Error()
  drawMiniScore()
  pipVideo.srcObject=pipCanvas.captureStream(30)
  paint(performance.now())
  await pipVideo.play()
  if(session!==miniSession)return
  await pipVideo.requestPictureInPicture()
  if(session!==miniSession)return closeMini()
  pipLabel('Fechar PiP')
 }catch{
  if(session!==miniSession)return
  stopMini()
  document.body.classList.add('mini-field')
  pipLabel('Fechar miniatura local')
  paint(performance.now())
 }finally{
  pipButton.disabled=false
  pipButton.setAttribute('aria-pressed',String(!!pipVideo.srcObject||document.body.classList.contains('mini-field')))
 }
}

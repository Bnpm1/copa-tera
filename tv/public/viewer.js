const $=s=>document.querySelector(s),put=(s,t)=>{$(s).textContent=t}
const valid=id=>/^[a-f0-9]{64}$/.test(id)
let channel=location.hash.slice(1),info,previous,current,received=0,delay=100,voice=false,latest='',socket,stopped=false
function status(text){put('#status',text);$('#status').classList.toggle('live',text==='● AO VIVO')}
function notice(text){put('#notice',text);$('#lobby').hidden=false;$('#match').hidden=true}
$('form').onsubmit=e=>{
 e.preventDefault()
 const id=$('input').value.trim().split('#').at(-1)
 if(valid(id)){location.hash=id;location.reload()}else put('#notice','Confira o link completo enviado pelo organizador.')
}
window.onhashchange=()=>location.reload()
$('#zoom').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.body.requestFullscreen()}
 catch{put('#zoom','Indisponível')}
}
document.onfullscreenchange=()=>put('#zoom',document.fullscreenElement?'Sair da tela cheia':'Tela cheia')
$('#sound').onclick=()=>{
 if(!window.speechSynthesis){put('#sound','Voz indisponível');return}
 voice=!voice;$('#sound').setAttribute('aria-pressed',voice)
 if(!voice)speechSynthesis.cancel()
 else say('Transmissão Tera TV')
}
function say(text){
 if(!voice)return
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance(text);msg.lang='pt-BR';speechSynthesis.speak(msg)
}
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function show(d){
 if(!d.match){
  info=previous=current=null
  notice('Canal conectado. A próxima partida vai abrir automaticamente.')
  $('#lobby').hidden=!$('#cup').hidden
  status('EM ESPERA');return
 }
 if(!info||info.match!==d.match){
  latest='';previous=current=null
  if(!d.finished)window.scrollTo({top:0,behavior:'smooth'})
 }
 info=d;$('#match').hidden=false;$('#lobby').hidden=true
 put('#home',d.teams[0].name);put('#away',d.teams[1].name);put('#stage',d.stage)
 put('#score',d.score.join(' : '));put('#next',d.next?'A seguir · '+d.next:'')
 put('#speed',d.finished?'Fim de jogo':d.speed+'×')
 put('#shots',d.shots.join(' × ')+' chutes')
 if(!current||d.finished||d.intro)put('#clock',d.clock)
 status(d.finished?'ENCERRADA':d.intro?'ESCALAÇÕES':d.paused?'PAUSADA':'● AO VIVO')
 const lines=d.lines.map(line=>{
  const li=node('li',line.text);li.className=line.goal?'goal':'';li.prepend(node('b',line.minute));return li
 })
 $('ol').replaceChildren(...(lines.length?lines:[node('li','Aguardando o primeiro lance.')]))
 const recent=d.lines[0]
 if(recent&&latest&&latest!==recent.minute&&!d.finished)say(recent.text)
 latest=recent?.minute||'start'
 $('.squads').replaceChildren(...d.teams.map(team=>{
  const div=node('div','');div.append(node('strong',team.name+' · '+team.formation))
  for(const [i,p] of team.players.entries())div.append(node('p',(i+1)+' · '+p.pos+' · '+p.name))
  return div
 }))
 const active=$('.game.live')
 if(active&&d.score)active.querySelectorAll('.points').forEach((el,i)=>el.textContent=d.score[i])
 if(d.intro||d.finished){
  current=previous=null;paint(null)
  put('#phase',d.intro?'Escalações':'Encerrada')
  put('#action',d.intro?'Titulares em campo':d.next?'Aguardando a próxima partida':'Campeonato encerrado')
  $('#message').hidden=d.intro
  put('#message',d.finished?'FIM DE JOGO'+(d.pen?'\nPênaltis '+d.pen.join(' × '):''):'')
 }else if(!current){$('#message').hidden=true;put('#phase','Em campo');put('#action','Sincronizando…')}
}
function frame(d){
 if(!info||d.match!==info.match||info.finished||info.intro)return
 const now=performance.now()
 previous=current&&current.half===d.half&&current.replay===d.replay&&now-received<550?current:d
 delay=Math.min(180,Math.max(55,now-received));received=now;current=d
 put('#clock',d.clock);put('#phase',d.pen?'Pênaltis':d.replay?'Replay':d.half+'º tempo')
 put('#action',d.action);$('#message').hidden=!d.banner;put('#message',d.banner)
 if(d.pen)put('#score',d.pen.join(' : ')+' (P)')
 paint(now)
}
const ctx=$('canvas').getContext('2d')
function paint(now){
 ctx.setTransform(1.2,0,0,1.2,0,0)
 for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#11624e':'#145b4a';ctx.fillRect(i*84,0,84,550)}
 ctx.strokeStyle='#c7ffda91';ctx.lineWidth=2
 const circle=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.stroke()}
 ctx.strokeRect(12,12,976,526);ctx.strokeRect(500,12,0,526);circle(500,275,86);circle(500,275,3,'white')
 for(const x of [12,988]){const dir=x===12?1:-1;ctx.strokeRect(x,108,dir*155,334);ctx.strokeRect(x,198,dir*53,154);ctx.strokeRect(x,238,-dir*10,74);circle(x+dir*108,275,3,'white')}
 if(!info)return
 const k=current?Math.max(0,Math.min(1,(now-received)/delay)):1
 function mix(a,b){return a+(b-a)*k}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px system-ui'
 info.teams.forEach((team,side)=>team.players.forEach((p,i)=>{
  const j=(side*11+i)*2
  let x=(side?100-p.x*.79:p.x*.79)*10,y=p.y*5.5
  if(current){
   if(current.xy[j]<0)return
   const from=previous.xy[j]<0?current:previous
   x=mix(from.xy[j],current.xy[j]);y=mix(from.xy[j+1],current.xy[j+1])
  }
  ctx.strokeStyle='#f4ffff';circle(x,y,14,p.pos==='GOL'?'#ffdc66':side?'#ff86a5':'#67caff')
  ctx.fillStyle='#081629';ctx.fillText(i+1,x,y)
 }))
 if(current){ctx.strokeStyle='#162237';circle(mix(previous.ball[0],current.ball[0]),mix(previous.ball[1],current.ball[1]),9,'white')}
}
function tick(now){if(current&&now-received<delay+40)paint(now);requestAnimationFrame(tick)}
requestAnimationFrame(tick)
// Draw only real feeder relationships in each phase of the championship.
const observe=new ResizeObserver(entries=>{
 for(const {target:lane} of entries){
  lane.querySelector('svg')?.remove()
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  svg.setAttribute('width',lane.scrollWidth);svg.setAttribute('height',lane.clientHeight)
  for(const game of lane.querySelectorAll('.game')){
   for(const n of game.dataset.from.split(',')){
    const prev=lane.querySelector('#g'+Number(n))
    if(!prev)continue
    const x=prev.offsetLeft+prev.offsetWidth,y=prev.offsetTop+prev.offsetHeight/2
    const end=game.offsetLeft,ty=game.offsetTop+game.offsetHeight/2
    if(end-x>50||x>end)continue
    const path=document.createElementNS(ns,'path')
    path.setAttribute('d','M'+x+' '+y+'H'+(x+end)/2+'V'+ty+'H'+end)
    path.setAttribute('stroke',prev.classList.contains('done')?'#57c8b2':'#3c577b')
    svg.append(path)
   }
  }
  lane.append(svg)
 }
})
let cupKey=''
function bracket(d){
 $('#champion').hidden=!d.champion
 put('#champion',d.champion?'★ Campeão · '+d.champion:'')
 const key=JSON.stringify(d)
 if(key===cupKey)return
 cupKey=key
 const root=$('#rounds'),oldScroll=[...root.querySelectorAll('.lane')].map(n=>n.scrollLeft)
 observe.disconnect();root.replaceChildren()
 $('#cup').hidden=!d.games.length
 if(!d.games.length)return
 $('#lobby').hidden=true
 put('#edition','COPA TERA  /  EDIÇÃO '+d.edition+'  ·  '+d.format)
 const pending=d.games.find(g=>g.state==='live')||d.games.find(g=>g.state==='next')
 put('#find',pending?'Ir ao jogo '+pending.num:'Final')
 const lower=g=>['l1','l2','ls','lf'].includes(g.col)
 const lanes=d.games.some(lower)?[['Chave superior',d.games.filter(g=>!lower(g)&&g.col!=='gf')],['Repescagem',d.games.filter(lower)],['Decisão',d.games.filter(g=>g.col==='gf')]]:[['',d.games]]
 lanes.forEach(([name,games],index)=>{
  if(name)root.append(node('h3',name))
  const lane=node('div','');lane.className='lane';lane.tabIndex=0
  root.append(lane)
  const groups=new Map()
  for(const g of games){
   if(!groups.has(g.col)){
    const column=node('section','');column.className='round'
    column.append(node('h4',g.col==='pre'?'Preliminar':g.stage));groups.set(g.col,column);lane.append(column)
   }
   const card=node('article','');card.className='game '+g.state;card.id='g'+g.num;card.dataset.from=g.from.join(',')
   const label={done:'Encerrado',live:'● Ao vivo',next:'Próximo',waiting:'A disputar'}[g.state]
   card.append(node('small','Jogo '+g.num+'  ·  '+label))
   g.names.forEach((club,i)=>{
    const row=node('div',''),score=node('strong',g.score?.[i]??'–');score.className='points'
    if(g.win===i)row.className='winner'
    row.append(node('span',club),score);card.append(row)
   })
   if(g.pen)card.append(node('small','Pênaltis '+g.pen.join(' × ')))
   groups.get(g.col).append(card)
  }
  lane.scrollLeft=oldScroll[index]||0;observe.observe(lane)
 })
 $('#find').onclick=()=>$('#g'+(pending||d.games.find(g=>g.col==='gf'||g.col==='f')||d.games.at(-1)).num)?.scrollIntoView({block:'center',inline:'center',behavior:'smooth'})
 $('#standings').hidden=!d.table.length
 $('.table').replaceChildren(...d.table.map(([club,pts],i)=>{
  const row=node('div',(i+1)+' · '+club);row.append(node('b',pts+' pts'));return row
 }))
}
function connect(){
 if(stopped||!valid(channel))return
 status('CONECTANDO');put('#notice','Conectando à transmissão…')
 socket=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/live')
 socket.onopen=()=>socket.send(JSON.stringify({type:'watch',id:channel}))
 socket.onmessage=e=>{
  try{
   const d=JSON.parse(e.data)
   if(d.type==='count')put('#audience',d.count+' online')
   if(d.type==='cup')bracket(d)
   if(d.type==='info')show(d)
   if(d.type==='frame')frame(d)
   if(d.type==='offline'){status('SEM SINAL');put('#notice','O organizador está desconectado. Tentando novamente…')}
   if(d.type==='end'){$('#cup').hidden=true;stopped=true;status('ENCERRADA');notice('Transmissão encerrada pelo organizador. Aguarde um novo convite.')}
  }catch{status('SEM SINAL')}
 }
 socket.onclose=()=>{
  if(!stopped){status('SEM SINAL');put('#notice','Canal indisponível. Confira o convite ou aguarde a reconexão.');setTimeout(connect,4500)}
 }
}
connect()

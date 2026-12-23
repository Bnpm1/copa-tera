import {goalPath,brighten} from './pitch.js'
import {cashValue} from './cash.js'
import {iconNode} from './icons.js'
import {photoURL} from './photos.js'
import {portraitStyle} from './limoeiro.js'
import {genericFace} from './portrait.js'
const $=s=>document.querySelector(s)
function el(tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;return n
}
const coin=()=>{const i=el('i','','tera-coin');i.setAttribute('aria-hidden','true');return i}
function button(label,fn){const b=el('button',label);b.onclick=fn;return b}
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')}
// Aba sem conteúdo: um ícone e uma frase.
function empty(icon,title,text){const n=el('div','','empty-state');n.append(iconNode(icon),el('h3',title),el('p',text));return n}
// Rosto do atleta: foto enviada, arte da carta ou o avatar.
function face(p,color){
 const src=photoURL(p.pic)
 if(src||p.photo){
  const i=el('i','','ft-face wave-face')
  Object.assign(i.style,src?{backgroundImage:'url("'+src+'")',backgroundSize:'cover',backgroundPosition:'center'}:portraitStyle(...p.photo))
  return i
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 84 82');svg.setAttribute('class','ft-face');svg.innerHTML=genericFace(p.team+p.name,p.pos,color)
 return svg
}
function card(p,color){
 const foil=el('span','','player-foil');foil.dataset.club=p.team;foil.dataset.long=p.name.length>16
 foil.append(face(p,color),el('small',(p.ovr?p.ovr+' · ':'')+p.pos),el('b',p.name));return foil
}
const names={won:'Ganho',lost:'Perdido',pending:'Em aberto',void:'Devolvido',cashed:'Encerrado'}
const tc=n=>n.toLocaleString('pt-BR')+' TC'
const MAX_LEGS=8
// A conta fica no servidor. Aqui só a sessão desta aba, que some quando ela fecha.
const session={
 get(){try{return sessionStorage.getItem('tera-tv-session')}catch{return null}},
 set(v){try{v?sessionStorage.setItem('tera-tv-session',v):sessionStorage.removeItem('tera-tv-session')}catch{}}
}
// Perfis antigos, guardados no navegador, deixaram de valer.
try{localStorage.removeItem('tera-profile');indexedDB.deleteDatabase('tera-tv-profile')}catch{}
export function desk(send,badge){
 let cup,user,entry=null,selected='',report,stake=10,legs=[],pending,tab='',gameKey='',message='',ack
 // A Copa de um navegador sem login de organizador não paga bilhetes: o servidor recusa a aposta.
 const closed=()=>!open||cup?.settles===false
 let live=null,top=[],open=true,confirming=null,cashing=null,cashRows=[]
 const remember=(k,v)=>{try{localStorage.setItem('tera-tv-'+k,v)}catch{}}
 const read=k=>{try{return localStorage.getItem('tera-tv-'+k)}catch{return null}}
 selected=read('game')||''
 const root=$('#desk')
 const active=()=>['players','archive','ranking','bets'].includes(tab)
 const club=id=>cup?.clubs.find(x=>x[0]===id)?.[1]||''
 const tone=id=>ack?.teams?.find(t=>t.id===id)?.color||cup?.clubs.find(x=>x[0]===id)?.[2]||'#35508f'
 function title(t){root.append(el('h2',t))}
 let order='rating',reportTab='Estatísticas'
 try{const saved=localStorage.getItem('tera-tv-sort');if(['rating','g','a','saves'].includes(saved))order=saved}catch{}
 const previous=read('report')
 if(['Estatísticas','Acontecimentos','Notas'].includes(previous))reportTab=previous
 let position='',pinned='',goalsOnly=false,playerQuery=''
 // Quem está decidindo: a nota manda e, com a bola rolando, gols, passes e defesas.
 const weight=p=>Number.isFinite(p.rating)?p.rating*10+p.g:p.g*30+p.a*20+p.saves*6+p.shots*4
 function stars(list,mvp){
  const best=list.filter(p=>weight(p)>0).sort((a,b)=>(b.name===mvp)-(a.name===mvp)||weight(b)-weight(a)).slice(0,3)
  if(!best.length)return
  const box=el('div','','match-stars');box.setAttribute('aria-label','Destaques da partida')
  for(const p of best){
   const item=el('article'),text=el('div')
   item.style.setProperty('--club',tone(p.team))
   const facts=[[p.g,'gol','gols'],[p.a,'assistência','assistências'],[p.saves,'defesa','defesas'],[p.shots,'chute','chutes']].filter(x=>x[0]).map(([n,a,b])=>n+' '+(n===1?a:b))
   text.append(el('small',p.name===mvp?'Craque da partida':club(p.team)),el('strong',p.name),el('p',facts.join(', ')||'Boa atuação'))
   item.append(card(p,tone(p.team)),text)
   if(Number.isFinite(p.rating))item.append(el('b',p.rating.toFixed(1).replace('.',',')))
   box.append(item)
  }
  root.append(box)
 }
 function players(list,mvp=''){
  stars(list,mvp)
  const search=el('input'),count=el('output')
  search.type='search';search.value=playerQuery;search.placeholder='Buscar jogador ou clube'
  search.setAttribute('aria-label',search.placeholder)
  const toolbar=el('div','','one-bar player-tools');root.append(toolbar)
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  const rows=[]
  function filter(){
   playerQuery=search.value
   let visible=0
   for(const [tr,text] of rows){
    tr.hidden=!text.includes(normalize(playerQuery))
    if(!tr.hidden)visible++
   }
   count.textContent=visible+' de '+rows.length+' atletas'
  }
  search.oninput=filter
  const role=el('select')
  role.setAttribute('aria-label','Filtrar por posição')
  role.add(new Option('Todas as posições',''))
  for(const value of new Set(list.map(p=>p.pos).filter(Boolean)))role.add(new Option(value,value))
  if(![...role.options].some(o=>o.value===position))position=''
  role.value=position
  role.onchange=()=>{position=role.value;render()}
  if(position)list=list.filter(p=>p.pos===position)
  const sort=el('select');sort.setAttribute('aria-label','Ordenar jogadores')
  for(const [id,label] of Object.entries({rating:'nota',g:'gols',a:'assistências',saves:'defesas'}))sort.append(new Option('Ordenar por '+label,id))
  sort.value=order;sort.onchange=()=>{order=sort.value;try{localStorage.setItem('tera-tv-sort',order)}catch{}render()}
  toolbar.append(search,role,sort,count)
  const pair=el('div','','duel-tables');root.append(pair)
  for(const team of [...new Set(list.map(p=>p.team))]){
   const side=el('section'),top=el('h3',club(team),'team-heading'),table=el('table')
   side.style.setProperty('--club',brighten(tone(team)));top.prepend(badge(team,club(team)));side.append(top)
   const row=(tag,cells)=>{const r=el('tr');for(const x of cells)r.append(el(tag,x,x===0?'zero':''));table.append(r);return r}
   row('th',['Jogador','Pos.','Gols','Assist.','Chutes','Defesas','Nota'])
   for(const p of list.filter(p=>p.team===team).sort((a,b)=>(b[order]??-1)-(a[order]??-1)||weight(b)-weight(a)||a.name.localeCompare(b.name))){
    const tr=row('td',[p.name,p.pos,p.g,p.a,p.shots,p.saves,p.rating?.toFixed(1).replace('.',',')??'–'])
    const key=JSON.stringify([team,p.name,p.pos])
    const pin=button(p.name,()=>{pinned=pinned===key?'':key;render()})
    pin.setAttribute('aria-pressed',String(pinned===key))
    pin.title='Destacar jogador'
    tr.classList.toggle('pinned',pinned===key)
    tr.classList.toggle('match-mvp',mvp===p.name)
    tr.classList.toggle('scored',p.g>0)
    const photo=el('span','','face');photo.append(face(p,tone(team)))
    tr.firstChild.replaceChildren(photo,pin)
    if(p.rating)tr.lastChild.dataset.level=p.rating>=8?'high':p.rating>=7?'good':'base'
    rows.push([tr,normalize(p.name+' '+club(team))])
   }
   side.append(table);pair.append(side)
  }
  filter()
 }
 function archive(){
  title('Resultados e súmulas')
  const games=cup.games.filter(g=>g.state==='done').reverse()
  if(!games.length){root.append(empty('report','Nenhuma súmula ainda','Os resultados aparecem depois do apito final.'));return}
  const input=el('select');input.setAttribute('aria-label','Escolha uma partida')
  for(const g of games)input.append(new Option(g.num+' · '+g.names.join(' × '),g.key))
  if(!games.some(g=>g.key===selected)){selected=games[0].key;report=null}
  input.value=selected;input.onchange=()=>{selected=input.value;remember('game',selected);report=null;render()}
  root.append(input)
  const g=games.find(g=>g.key===selected)
  const pager=el('div','','report-pager'),at=games.indexOf(g)
  for(const [label,delta] of [['← Anterior',1],['Mais recente →',-1]]){
   const target=games[at+delta]
   const b=button(label,()=>{input.value=target.key;input.onchange()})
   b.disabled=!target;pager.append(b)
  }
  root.append(pager)
  root.append(el('h3',g.stage+' · '+g.names[0]+' '+g.score.join(' × ')+' '+g.names[1]+(g.pen?' • Pênaltis '+g.pen.join(' × '):'')))
  if(!report){send({type:'report',key:selected});root.append(el('p','Buscando súmula…'));return}
  if(report.type==='absent'){root.append(button('Tentar novamente',()=>{report=null;render()}));return}
  root.append(el('h3','★ Craque · '+report.mvp,'match-star'))
  const tabs=el('div','','reportTabs')
  for(const label of ['Estatísticas','Acontecimentos','Notas']){
   const choice=button(label,()=>{reportTab=label;remember('report',label);render()})
   choice.setAttribute('aria-pressed',label===reportTab);tabs.append(choice)
  }
  root.append(tabs)
  if(reportTab==='Estatísticas')for(const [label,[a,b]] of report.stats){
   const row=el('div','','report-stat'),meter=el('meter')
   const x=parseFloat(a)||0,y=parseFloat(b)||0
   meter.max=x+y||1;meter.value=x+y?x:.5
   meter.setAttribute('aria-label',label)
   row.append(el('strong',a),el('span',label+' · Δ '+Number(Math.abs(x-y).toFixed(2)).toLocaleString('pt-BR')),el('strong',b),meter);root.append(row)
  }
  if(reportTab==='Acontecimentos'){
   if(report.marks){
    const toggle=button(goalsOnly?'Todos os lances':'Só gols',()=>{goalsOnly=!goalsOnly;render()})
    toggle.setAttribute('aria-pressed',String(goalsOnly));root.append(toggle)
   }
   let last=0
   report.lines.forEach((line,i)=>{
    const [minute,type]=report.marks?.[i]||[parseInt(line,10)]
    if(goalsOnly&&report.marks&&type!=='goal')return
    const half=minute<=(report.firstEnd??45)?1:!report.secondEnd||minute<=report.secondEnd?2:minute<=report.extraHalf?3:4
    if(half!==last)root.append(el('h3',['','1º tempo','2º tempo','Prorrogação, 1º tempo','Prorrogação, 2º tempo'][half],'half-heading'))
    last=half
    const row=el('div','','report-event'),split=line.indexOf(' ')
    if(type==='goal')row.classList.add('scored')
    row.append(el('b',line.slice(0,split)),el('span',line.slice(split+1)))
    root.append(row)
    const clip=report.clips?.[minute]
    if(type==='goal'&&clip){
     const canvas=el('canvas','','report-clip')
     canvas.width=1000;canvas.height=550;canvas.hidden=true
     canvas.setAttribute('aria-label','Replay do gol aos '+minute+' minutos')
     let stop
     row.append(button('Rever gol',()=>{stop?.();canvas.hidden=false;stop=goalPath(canvas,clip)}))
     const seek=el('input','')
     seek.type='range';seek.min=0;seek.max=clip.data?25:clip.length-1;seek.value=0
     seek.setAttribute('aria-label','Quadro do gol aos '+minute+' minutos')
     seek.oninput=()=>{stop?.();canvas.hidden=false;stop=goalPath(canvas,clip,+seek.value)}
     root.append(canvas,seek)
    }
   })
   if(!last)root.append(el('p',goalsOnly?'Sem gols neste jogo.':'Sem acontecimentos registrados.'))
  }
  if(reportTab==='Notas')players(report.players,report.mvp)
 }
 function ranking(){
  title('Artilharia e assistências')
  if(!cup.ranking?.some(p=>p.g||p.a)){root.append(empty('boot','Ninguém marcou ainda','Os artilheiros aparecem depois dos primeiros resultados.'));return}
  const query=el('input'),list=[]
  query.type='search';query.placeholder='Localizar jogador ou clube'
  query.setAttribute('aria-label',query.placeholder)
  query.className='tv-rank-query'
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  query.oninput=()=>{for(const [row,label] of list)row.hidden=!label.includes(norm(query.value))}
  root.append(query)
  root.append(el('small','Empates dividem a posição · média por partida ao lado do total'))
  const grid=el('div','','boards');root.append(grid)
  for(const k of ['g','a']){
   const board=el('section');board.append(el('h3',k==='g'?'Gols':'Assistências'));grid.append(board)
   const ranked=(cup.ranking||[]).filter(p=>p[k]).sort((a,b)=>b[k]-a[k]||a.name.localeCompare(b.name))
   if(!ranked.length)board.append(el('p','Aguardando os primeiros resultados.'))
   if(ranked.length){
    const lead=ranked.filter(p=>p[k]===ranked[0][k])
    board.append(el('p',lead.length===1?lead[0].name+' lidera por '+(lead[0][k]-(ranked[1]?.[k]||0)):lead.length+' empatados na liderança','rank-gap'))
   }
   let place=0
   ranked.forEach((p,i)=>{
    if(!i||ranked[i-1][k]!==p[k])place=i+1
    const row=el('div','',place===1?'rank leader':'rank')
    list.push([row,norm(p.name+' '+club(p.team))])
    row.append(el('small',place),badge(p.team,club(p.team)),el('span',p.name+' · '+club(p.team)),el('b',p[k]),el('small',p.j?p.j+' J · '+(p[k]/p.j).toFixed(2).replace('.',',')+'/jogo':''));board.append(row)
   })
  }
 }
 function betting(){
  if(!user){title('Reconectando ao perfil…');return}
  title('Apostas da Copa')
  const balance=el('div','','balance')
  balance.append(coin(),el('span',user.nick+'   ·   '+user.balance.toLocaleString('pt-BR')+' TeraCoins'))
  if(user.balance<200&&!user.tickets.some(t=>t.status==='pending')){
   const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format()
   const b=button(user.topup===day?'Recarga de hoje já usada':'Completar até 200 TC',()=>{b.disabled=true;send({type:'topup'})})
   b.disabled=user.topup===day;balance.append(b)
  }
  balance.append(button('Sair da conta',()=>{session.set(null);location.reload()}))
  root.append(balance)
  if(closed())root.append(el('p','Apostas fechadas nesta transmissão. Seu saldo e seus bilhetes continuam guardados.','rank-gap'))
  root.append(el('small','Moedas virtuais, sem valor real. Resultado, dupla chance e gols valem 90 min com acréscimos. Só a classificação considera prorrogação e pênaltis. O prêmio cai sozinho quando o jogo termina.'))
  podium()
  const grid=el('div','','boards');root.append(grid)
  const board=el('section'),ticket=el('section');ticket.className='tera-ticket';ticket.setAttribute('aria-label','Bilhete atual');grid.append(board,ticket)
  const games=cup.games.filter(g=>g.markets?.length)
  legs=legs.filter(l=>games.some(g=>g.key===l.game))
  if(!games.length)board.append(el('p','Aguardando confrontos abertos. As apostas fecham na apresentação.'))
  else{
   const input=el('select');input.setAttribute('aria-label','Jogo para apostar')
   for(const g of games)input.append(new Option(g.num+' · '+g.names.join(' × '),g.key))
   const g=games.find(g=>g.key===gameKey)||games[0]
   gameKey=input.value=g.key;input.onchange=()=>{gameKey=input.value;render()}
   board.append(input)
   for(const m of g.markets){
    const group=el('div','','choices');board.append(el('h3',m.title),group)
    for(const c of m.choices){
     const active=legs.some(l=>l.game===g.key&&l.market===m.market&&l.pick===c.pick)
     const b=button(c.label,()=>{
      legs=legs.filter(l=>l.game!==g.key)
      if(!active&&legs.length<MAX_LEGS)legs.push({game:g.key,market:m.market,pick:c.pick,odds:c.odds,label:g.names.join(' × ')+' · '+m.title+' · '+c.label})
      message='';render()
     })
     b.disabled=!!pending;b.setAttribute('aria-pressed',active);b.append(el('strong',c.odds.toFixed(2)));group.append(b)
    }
   }
  }
  ticket.append(el('h3',legs.length>1?'Múltipla · '+legs.length+' jogos':legs.length?'Aposta simples':'Seu bilhete'))
  if(legs.length){
   const clear=button('Limpar seleções',()=>{legs=[];message='';render()})
   clear.className='clear-slip';clear.disabled=!!pending;ticket.append(clear)
  }
  for(const l of legs){
   const row=el('div','','slip-leg'),[game,...rest]=l.label.split(' · ')
   const text=el('span',rest.join(' · '));text.append(el('small',game))
   const drop=button('×',()=>{legs=legs.filter(x=>x!==l);render()});drop.setAttribute('aria-label','Tirar '+l.label);drop.disabled=!!pending
   row.append(text,el('b',l.odds.toFixed(2)),drop);ticket.append(row)
  }
  if(legs.length>1){const row=el('div','Cotação da múltipla','slip-total');row.append(el('b',legs.reduce((v,l)=>v*l.odds,1).toFixed(2)));ticket.append(row)}
  ticket.append(el('small',!legs.length?'Escolha um resultado. Para fazer uma múltipla, troque de jogo e escolha outro.':legs.length===1?'Troque de jogo e escolha outro resultado para virar múltipla. Vale até '+MAX_LEGS+' jogos.':'Todos os palpites precisam acertar.'))
  const input=el('input'),total=el('p'),submit=button('Confirmar aposta',()=>{
   pending=token();send({type:'bet',id:pending,stake,legs:legs.map(({game,market,pick,odds})=>({game,market,pick,odds}))});submit.disabled=true
  })
  input.type='number';input.min=1;input.max=user.balance;input.value=stake;input.setAttribute('aria-label','Valor em TeraCoins')
  input.oninput=()=>{
   stake=input.valueAsNumber
   submit.disabled=closed()||!!pending||!legs.length||!Number.isInteger(stake)||stake<1||stake>user.balance
   const payout=Math.round(stake*legs.reduce((x,l)=>x*l.odds,1))
   total.replaceChildren()
   if(closed())total.textContent='As apostas estão fechadas agora.'
   else if(submit.disabled)total.textContent='Escolha ao menos um resultado e um valor dentro do saldo.'
   else for(const [label,n] of [['Retorno possível',payout],['Lucro líquido',payout-stake],['Saldo se ganhar',user.balance-stake+payout],['Saldo se perder',user.balance-stake]]){
    const row=el('span',label,'projection');row.append(el('b',n.toLocaleString('pt-BR')+' TC'));total.append(row)
   }
  }
  input.oninput()
  ticket.append(el('label','Valor em TeraCoins'),input,total,submit,el('p',message,'feedback'))
  const mine=el('section','','my-bets');grid.after(mine)
  const running=user.tickets.filter(t=>t.status==='pending')
  mine.append(el('h3','Meus bilhetes'))
  if(running.length)mine.append(el('p',running.length+' em aberto · '+tc(running.reduce((s,t)=>s+t.stake,0))+' em jogo','rank-gap'))
  if(!user.tickets.length)mine.append(el('p','Seus bilhetes aparecem aqui.'))
  const list=el('div','','bet-list');mine.append(list)
  cashRows=[]
  for(const t of user.tickets)list.append(betCard(t))
  refreshCash()
 }
 function betCard(t){
  const card=el('article','','bet-card');card.dataset.status=t.status
  const head=el('header');head.append(el('b',(t.legs.length>1?'Múltipla · '+t.legs.length+' jogos':'Simples')),el('span',names[t.status]))
  card.append(head)
  for(const l of t.legs){
   const row=el('p');row.dataset.status=l.status;row.append(el('span',l.label),el('b',l.odds.toFixed(2)));card.append(row)
  }
  const foot=el('footer');foot.append(el('span','Apostou '+tc(t.stake)),el('b',t.status==='pending'?'Pode ganhar '+tc(t.payout):t.status==='lost'?'0 TC':'Recebeu '+tc(t.credit)))
  card.append(foot)
  if(t.status==='pending'){
   const b=button('',()=>{
    const value=worth(t)
    if(confirming!==t.id){confirming=t.id;refreshCash();return}
    if(value>0){cashing=t.id;send({type:'cash',id:t.id,value});refreshCash()}
   })
   b.className='cash-out';card.append(b);cashRows.push([t,b])
  }
  return card
 }
 const worth=t=>!closed()?cashValue(t,new Map(cup.games.map(g=>[g.key,g])),live):null
 // Só o texto dos botões muda durante o jogo. Quem está digitando não perde o foco.
 function refreshCash(){
  for(const [t,b] of cashRows){
   const value=worth(t),sure=confirming===t.id
   b.disabled=!value||!!cashing
   b.dataset.sure=sure&&value>0
   b.textContent=cashing===t.id?'Encerrando…':value===null?'Encerramento suspenso':value<=0?'Sem valor para encerrar':(sure?'Confirmar: receber ':'Encerrar por ')+tc(value)
  }
 }
 function podium(){
  if(!top.length)return
  const box=el('section','','top-coins');box.setAttribute('aria-label','Top Teracoins')
  box.append(el('h3','Top Teracoins'))
  const stand=el('div','','top-stand'),rest=el('ol')
  let place=0
  top.forEach((u,i)=>{
   if(!i||top[i-1].balance!==u.balance)place=i+1
   const row=el(i<3?'article':'li'),done=u.won+u.lost
   row.dataset.place=place;row.dataset.me=u.nick===user.nick
   row.append(el('em',place+'º'),el('b',u.nick),el('strong',tc(u.balance)),el('small',done?u.won+' de '+done+' bilhetes ganhos':'Nenhum bilhete encerrado'))
   ;(i<3?stand:rest).append(row)
  })
  box.append(stand);if(rest.children.length)box.append(rest);root.append(box)
 }
 function render(){
  root.hidden=!active()
  if(root.hidden)return
  const field=root.querySelector('.player-tools input')
  const cursor=field&&field===document.activeElement?[field.selectionStart,field.selectionEnd]:null
  root.replaceChildren()
  if(tab==='bets')betting();else cashRows=[]
  if(tab==='archive')archive()
  if(tab==='ranking')ranking()
  if(tab==='players'){
   title('Jogadores da partida')
   if(!ack?.individual?.length)root.append(empty('players','Nenhum jogo no ar','As notas e os números aparecem durante a partida.'))
   else players(ack.individual,ack.mvp||'')
  }
  if(cursor){
   const input=root.querySelector('.player-tools input')
   input?.focus({preventScroll:true});input?.setSelectionRange(...cursor)
  }
 }
 return {
  saved:()=>!!session.get(),
  identify(nick,password,create){entry={nick,password,create};session.set(null)},
  watch(id){return entry?{type:'watch',id,...entry}:{type:'watch',id,session:session.get()}},
  signOut(){entry=null;session.set(null)},
  select(t){if(t!==tab){tab=t;render()}return active()},
  receive(d){
   if(d.type==='account'){entry=null;session.set(d.session);message='';return}
   if(d.type==='wallet'){
    user=d.user;$('#profile').replaceChildren(user.nick+' · ',coin(),' '+tc(user.balance))
    if(user.tickets.some(t=>t.id===pending)){legs=[];message='Aposta registrada.';pending=null}
    if(!user.tickets.some(t=>t.id===cashing&&t.status==='pending')&&cashing){message='Bilhete encerrado.';cashing=confirming=null}
   }else if(d.type==='walletError'){
    pending=null;cashing=null;message=d.message
    if(d.ticket)confirming=d.ticket
   }else if(d.type==='walletOk')return
   else if(d.type==='top')top=d.users
   else if(d.type==='betting')open=d.open
   else if(d.type==='live'){live=d.key?d:null;if(tab==='bets')refreshCash();return}
   else if(d.type==='cup'){cup=d;report=null}
   else if(d.type==='info'){ack=d;if(tab!=='players')return}
   else if(['absent','report'].includes(d.type)&&selected===d.key){report=d;if(tab!=='archive')return}
   else return
   render()
  },
  reset(){pending=cashing=confirming=live=null;user=null;report=null;$('#profile').textContent='Meu perfil';if(tab==='bets')render()}
 }
}

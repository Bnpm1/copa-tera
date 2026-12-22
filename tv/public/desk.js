import {goalPath} from './pitch.js'
const $=s=>document.querySelector(s)
function el(tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;return n
}
const coin=()=>{const i=el('i','','tera-coin');i.setAttribute('aria-hidden','true');return i}
function button(label,fn){const b=el('button',label);b.onclick=fn;return b}
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')}
const names={won:'Ganho',lost:'Perdido',pending:'Em aberto',void:'Anulado'}
// A single read/write transaction serializes first sign-up across tabs.
// Preserve legacy localStorage tokens. Never store balances on the viewer.
const validProfile=p=>typeof p?.nick==='string'&&/^[0-9a-f]{64}$/.test(p.token)
function localProfile(){
 try{const p=JSON.parse(localStorage.getItem('tera-profile'));return validProfile(p)?p:null}catch{return null}
}
async function identity(nick,confirmed=false,restore=null){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('tera-tv-profile',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('identity')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('identity','readwrite'),store=tx.objectStore('identity')
   const get=store.get('viewer')
   let record
   get.onsuccess=()=>{
    record=get.result||localProfile()
    if(record&&!validProfile(record)){tx.abort();return}
    if(restore){
     if(record?.confirmed&&record.token!==restore.token){tx.abort();return}
     record={nick:restore.nick,token:restore.token,confirmed:true}
    }
    if(!record&&nick)record={token:token(),nick}
    if(!record)return
    if(nick&&(confirmed||!record.confirmed))record.nick=nick
    if(confirmed)record.confirmed=true
    store.put(record,'viewer')
   }
   tx.oncomplete=()=>{
    if(record)try{localStorage.setItem('tera-profile',JSON.stringify(record))}catch{}
    resolve(record)
   }
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
async function profileKey(password,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function transfer(root,record){
 const box=el('details'),pw=el('input'),file=el('input'),note=el('p')
 box.append(el('summary',record?'Salvar perfil para outro navegador':'Restaurar perfil de outro navegador'))
 pw.type='password';pw.placeholder='Senha da cópia (mínimo 10 caracteres)';pw.autocomplete=record?'new-password':'current-password'
 pw.setAttribute('aria-label','Senha da cópia')
 box.append(el('p','Guarde o arquivo e a senha em locais seguros. A cópia recupera a identidade. O saldo e os bilhetes dependem dos dados do organizador original.'),pw)
 if(!record){file.type='file';file.accept='.tera';file.setAttribute('aria-label','Arquivo de perfil');box.append(file)}
 const action=button(record?'Baixar cópia protegida':'Restaurar perfil',async()=>{
  if(pw.value.length<10){note.textContent='Use uma senha de pelo menos 10 caracteres.';return}
  action.disabled=true
  try{
   if(record){
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await profileKey(pw.value,salt),new TextEncoder().encode(JSON.stringify({token:record.token,nick:record.nick})))
    const a=el('a');a.download='perfil.tera';a.href=URL.createObjectURL(new Blob([salt,iv,encrypted]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    pw.value='';note.textContent='Cópia gerada.'
   }else{
    const f=file.files[0];if(!f||f.size>2048||f.size<45)throw Error()
    const bytes=new Uint8Array(await f.arrayBuffer())
    const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},await profileKey(pw.value,bytes.slice(0,16)),bytes.slice(28))))
    if(!validProfile(data)||!data.nick||data.nick.length>44)throw Error()
    await identity(null,false,data);location.reload()
   }
  }catch{note.textContent=record?'Falha ao criar cópia.':'Verifique arquivo, senha e armazenamento. Um perfil ativo não pode ser substituído.'}
  finally{action.disabled=false}
 })
 box.append(action,note);root.append(box)
}
export function desk(send,badge){
 let cup,user,profile,selected='',report,stake=10,legs=[],pending,tab='',gameKey='',message='',ack
 const remember=(k,v)=>{try{localStorage.setItem('tera-tv-'+k,v)}catch{}}
 const read=k=>{try{return localStorage.getItem('tera-tv-'+k)}catch{return null}}
 selected=read('game')||''
 const ready=identity().catch(()=>{
  const saved=localProfile()
  if(!saved)throw Error('Armazenamento indisponível')
  return saved
 })
 const root=$('#desk')
 const active=()=>['players','archive','ranking','bets'].includes(tab)
 const club=id=>cup?.clubs.find(x=>x[0]===id)?.[1]||''
 function title(t){root.append(el('h2',t))}
 let order='rating',reportTab='Estatísticas'
 try{const saved=localStorage.getItem('tera-tv-sort');if(['rating','g','a','saves'].includes(saved))order=saved}catch{}
 const previous=read('report')
 if(['Estatísticas','Acontecimentos','Notas'].includes(previous))reportTab=previous
 let position='',pinned='',goalsOnly=false,playerQuery=''
 function players(list,mvp=''){
  const search=el('input'),count=el('output')
  search.type='search';search.value=playerQuery;search.placeholder='Buscar jogador ou clube'
  search.setAttribute('aria-label',search.placeholder)
  const toolbar=el('div','','player-tools')
  toolbar.append(search,count);root.append(toolbar)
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
  root.append(role)
  if(position)list=list.filter(p=>p.pos===position)
  const sort=el('select');sort.setAttribute('aria-label','Ordenar jogadores')
  for(const [id,label] of Object.entries({rating:'Nota',g:'Gols',a:'Assistências',saves:'Defesas'}))sort.append(new Option(label,id))
  sort.value=order;sort.onchange=()=>{order=sort.value;try{localStorage.setItem('tera-tv-sort',order)}catch{}render()};root.append(sort)
  const teams=[...new Set(list.map(p=>p.team))]
  for(const team of teams){
   const top=el('h3',club(team),'team-heading');top.prepend(badge(team,club(team)));root.append(top)
   const wrap=el('div','','table-scroll'),table=el('table')
   const row=(tag,cells)=>{const r=el('tr');for(const x of cells)r.append(el(tag,x));table.append(r);return r}
   row('th',['Jogador','Pos.','Gols','Assist.','Chutes','Defesas','Nota'])
   for(const p of list.filter(p=>p.team===team).sort((a,b)=>(b[order]??-1)-(a[order]??-1)||a.name.localeCompare(b.name))){
    const tr=row('td',[p.name,p.pos,p.g,p.a,p.shots,p.saves,p.rating?.toFixed(1)??'–'])
    const key=JSON.stringify([team,p.name,p.pos])
    const pin=button((mvp===p.name?'★ ':'')+p.name,()=>{pinned=pinned===key?'':key;render()})
    pin.setAttribute('aria-pressed',String(pinned===key))
    pin.title='Destacar jogador'
    tr.classList.toggle('pinned',pinned===key)
    tr.classList.toggle('match-mvp',mvp===p.name)
    tr.firstChild.replaceChildren(pin)
    rows.push([tr,normalize(p.name+' '+club(team))])
   }
   wrap.append(table);root.append(wrap)
  }
  filter()
 }
 function archive(){
  title('Resultados e súmulas')
  const games=cup.games.filter(g=>g.state==='done').reverse()
  if(!games.length){root.append(el('p','Os resultados aparecem após o apito final.'));return}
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
  title('Apostas da Copa');transfer(root,profile)
  const balance=el('div','','balance')
  balance.append(coin(),el('span',user.nick+'   ·   '+user.balance.toLocaleString('pt-BR')+' TeraCoins'))
  root.append(balance)
  root.append(el('small','Perfil salvo neste navegador. Recarregar mantém o saldo. Moedas virtuais sem valor real. Resultado em 90 min inclui acréscimos. Só a classificação considera pênaltis.'))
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
      if(!active&&legs.length<5)legs.push({game:g.key,market:m.market,pick:c.pick,odds:c.odds,label:g.names.join(' × ')+' · '+m.title+' · '+c.label})
      message='';render()
     })
     b.disabled=!!pending;b.setAttribute('aria-pressed',active);b.append(el('strong',c.odds.toFixed(2)));group.append(b)
    }
   }
  }
  ticket.append(el('h3','Bilhete · '+legs.length+'/5 jogos'))
  const progress=el('progress')
  progress.max=5;progress.value=legs.length;progress.setAttribute('aria-label','Jogos selecionados')
  ticket.append(progress)
  if(legs.length){
   const clear=button('Limpar seleções',()=>{legs=[];message='';render()})
   clear.disabled=!!pending;ticket.append(clear)
  }
  if(legs.length)ticket.append(el('small','Cotação combinada · '+legs.reduce((v,l)=>v*l.odds,1).toFixed(2)+'×'))
  else ticket.append(el('small','Escolha um resultado para adicionar ao bilhete.'))
  for(const l of legs)ticket.append(button('× '+l.label+' @ '+l.odds,()=>{legs=legs.filter(x=>x!==l);render()}))
  const input=el('input'),total=el('p'),submit=button('Confirmar aposta',()=>{
   pending=token();send({type:'bet',id:pending,stake,legs:legs.map(({game,market,pick,odds})=>({game,market,pick,odds}))});submit.disabled=true
  })
  input.type='number';input.min=1;input.max=user.balance;input.value=stake;input.setAttribute('aria-label','Valor em TeraCoins')
  input.oninput=()=>{
   stake=input.valueAsNumber
   submit.disabled=!!pending||!legs.length||!Number.isInteger(stake)||stake<1||stake>user.balance
   const payout=Math.round(stake*legs.reduce((x,l)=>x*l.odds,1))
   total.replaceChildren()
   if(submit.disabled)total.textContent='Selecione até cinco jogos e um valor dentro do saldo.'
   else for(const [label,n] of [['Retorno possível',payout],['Lucro líquido',payout-stake],['Saldo se ganhar',user.balance-stake+payout],['Saldo se perder',user.balance-stake]]){
    const row=el('span',label,'projection');row.append(el('b',n.toLocaleString('pt-BR')+' TC'));total.append(row)
   }
  }
  input.oninput()
  ticket.append(el('label','Valor em TeraCoins'),input,total,submit,el('p',message,'feedback'),el('h3','Últimos bilhetes'))
  const open=user.tickets.filter(t=>t.status==='pending')
  if(open.length)ticket.append(el('p',open.length+' em aberto · '+open.reduce((s,t)=>s+t.stake,0).toLocaleString('pt-BR')+' TC comprometidos','rank-gap'))
  for(const t of user.tickets){
   const card=el('details');card.append(el('summary',names[t.status]+' · '+t.stake+' TC → '+(t.credit??(t.status==='pending'?t.payout:0))+' TC'))
   for(const l of t.legs)card.append(el('p',l.label+' @ '+l.odds+' · '+names[l.status]))
   ticket.append(card)
  }
 }
 function render(){
  root.hidden=!active()
  if(root.hidden)return
  const field=root.querySelector('.player-tools input')
  const cursor=field&&field===document.activeElement?[field.selectionStart,field.selectionEnd]:null
  root.replaceChildren()
  if(tab==='bets')betting()
  if(tab==='archive')archive()
  if(tab==='ranking')ranking()
  if(tab==='players'){
   title('Jogadores da partida')
   if(ack?.mvp)root.append(el('h3','★ Craque · '+ack.mvp))
   if(!ack?.individual?.length)root.append(el('p','Aguardando a próxima partida.'))
   else players(ack.individual)
  }
  if(cursor){
   const input=root.querySelector('.player-tools input')
   input?.focus({preventScroll:true});input?.setSelectionRange(...cursor)
  }
 }
 return {
  async prepare(){
   profile=await ready
   if(!profile?.confirmed)transfer($('#restore'),null)
   return profile
  },
  async identify(nick,locked){
   if(!profile?.confirmed)profile=await identity(nick)

   return profile.nick
  },
  watch(id){
   pending='login'
   return {type:'watch',id,nick:profile.nick,token:profile.token}
  },
  select(t){if(t!==tab){tab=t;render()}return active()},
  receive(d){
   if(d.type==='wallet'){
    if(pending==='login'&&profile){
     message=''
     profile.nick=d.user.nick;profile.confirmed=true
     identity(d.user.nick,true).catch(()=>{message='Perfil local indisponível. Verifique o armazenamento.'})
    }
    user=d.user;$('#profile').replaceChildren(user.nick+' · ',coin(),' '+user.balance.toLocaleString('pt-BR')+' TC')
    if(user.tickets.some(t=>t.id===pending)){legs=[];message='Aposta registrada.'}
    pending=null
   }else if(d.type==='walletError'){pending=null;message=d.message}
   else if(d.type==='cup'){cup=d;report=null}
   else if(d.type==='info'){ack=d;if(tab!=='players')return}
   else if(['absent','report'].includes(d.type)&&selected===d.key){report=d;if(tab!=='archive')return}
   else return
   render()
  },
  reset(){pending=null;user=null;report=null;$('#profile').textContent='Meu perfil';if(tab==='bets')render()}
 }
}

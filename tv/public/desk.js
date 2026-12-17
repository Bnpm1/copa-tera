const $=s=>document.querySelector(s)
function el(tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;return n
}
function button(label,fn){const b=el('button',label);b.onclick=fn;return b}
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')}
const names={won:'Ganho',lost:'Perdido',pending:'Em aberto',void:'Anulado'}
export function desk(send,badge){
 let cup,user,profile,selected='',report,stake=10,legs=[],pending,tab='',gameKey='',message='',ack
 try{profile=JSON.parse(localStorage.getItem('tera-profile'))}catch{}
 const root=$('#desk')
 const active=()=>['players','archive','ranking','bets'].includes(tab)
 const club=id=>cup?.clubs.find(x=>x[0]===id)?.[1]||''
 function title(t){root.append(el('h2',t))}
 function players(list){
  const teams=[...new Set(list.map(p=>p.team))]
  for(const team of teams){
   const top=el('h3',club(team),'team-heading');top.prepend(badge(team,club(team)));root.append(top)
   const wrap=el('div','','table-scroll'),table=el('table')
   const row=(tag,cells)=>{const r=el('tr');for(const x of cells)r.append(el(tag,x));table.append(r)}
   row('th',['Jogador','Pos.','Gols','Assist.','Chutes','Defesas','Nota'])
   for(const p of list.filter(p=>p.team===team))row('td',[p.name,p.pos,p.g,p.a,p.shots,p.saves,p.rating?.toFixed(1)??'–'])
   wrap.append(table);root.append(wrap)
  }
 }
 function archive(){
  title('Resultados e súmulas')
  const games=cup.games.filter(g=>g.state==='done').reverse()
  if(!games.length){root.append(el('p','Os resultados aparecem após o apito final.'));return}
  const input=el('select');input.setAttribute('aria-label','Escolha uma partida')
  for(const g of games)input.append(new Option(g.num+' · '+g.names.join(' × '),g.key))
  if(!games.some(g=>g.key===selected)){selected=games[0].key;report=null}
  input.value=selected;input.onchange=()=>{selected=input.value;report=null;render()}
  root.append(input)
  const g=games.find(g=>g.key===selected)
  root.append(el('h3',g.stage+' · '+g.names[0]+' '+g.score.join(' × ')+' '+g.names[1]+(g.pen?' • Pênaltis '+g.pen.join(' × '):'')))
  if(!report){send({type:'report',key:selected});root.append(el('p','Buscando súmula…'));return}
  if(report.type==='absent'){root.append(button('Tentar novamente',()=>{report=null;render()}));return}
  root.append(el('h3','★ Craque · '+report.mvp))
  for(const [label,[a,b]] of report.stats)root.append(el('div',a+'   ·   '+label+'   ·   '+b,'statline'))
  for(const line of report.lines)root.append(el('p',line))
  players(report.players)
 }
 function ranking(){
  title('Artilharia e assistências')
  const grid=el('div','','boards');root.append(grid)
  for(const k of ['g','a']){
   const board=el('section');board.append(el('h3',k==='g'?'Gols':'Assistências'));grid.append(board)
   const ranked=(cup.ranking||[]).filter(p=>p[k]).sort((a,b)=>b[k]-a[k]||a.name.localeCompare(b.name))
   if(!ranked.length)board.append(el('p','Aguardando os primeiros resultados.'))
   ranked.forEach((p,i)=>{
    const row=el('div','','rank');row.append(el('small',i+1),badge(p.team,club(p.team)),el('span',p.name+' · '+club(p.team)),el('b',p[k]));board.append(row)
   })
  }
 }
 function login(){
  title('Seu perfil de torcedor')
  const form=el('form'),input=el('input')
  input.placeholder='Seu nick';input.setAttribute('aria-label','Nick');input.maxLength=22;input.required=true
  form.append(input,el('button','Entrar'))
  root.append(el('p','Escolha um nick para receber 200 TeraCoins. Volte pelo mesmo navegador para manter o saldo. Moedas virtuais sem valor real.'),form,el('p',message))
  form.onsubmit=e=>{
   e.preventDefault()
   profile={nick:input.value.trim(),token:profile?.token||token()}
   try{localStorage.setItem('tera-profile',JSON.stringify(profile))}catch{message='Permita o armazenamento local para manter seu perfil.';render();return}
   send({type:'profile',...profile})
  }
 }
 function betting(){
  if(!user)return login()
  title('Apostas da Copa')
  root.append(el('div',user.nick+'   ·   '+user.balance.toLocaleString('pt-BR')+' TeraCoins','balance'))
  root.append(el('small','Moedas virtuais sem valor real. Resultado em 90 min inclui acréscimos. Só a classificação considera pênaltis.'))
  const grid=el('div','','boards');root.append(grid)
  const board=el('section'),ticket=el('section');grid.append(board,ticket)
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
  for(const l of legs)ticket.append(button('× '+l.label+' @ '+l.odds,()=>{legs=legs.filter(x=>x!==l);render()}))
  const input=el('input'),total=el('p'),submit=button('Confirmar aposta',()=>{
   pending=token();send({type:'bet',id:pending,stake,legs:legs.map(({game,market,pick,odds})=>({game,market,pick,odds}))});submit.disabled=true
  })
  input.type='number';input.min=1;input.max=user.balance;input.value=stake;input.setAttribute('aria-label','Valor em TeraCoins')
  input.oninput=()=>{
   stake=input.valueAsNumber
   submit.disabled=!!pending||!legs.length||!Number.isInteger(stake)||stake<1||stake>user.balance
   total.textContent=submit.disabled?'Selecione até cinco jogos e um valor dentro do saldo.':'Retorno possível · '+Math.round(legs.reduce((x,l)=>x*l.odds,stake))+' TC'
  }
  input.oninput()
  ticket.append(el('label','Valor em TeraCoins'),input,total,submit,el('p',message,'feedback'),el('h3','Últimos bilhetes'))
  for(const t of user.tickets){
   const card=el('details');card.append(el('summary',names[t.status]+' · '+t.stake+' TC → '+(t.credit??(t.status==='pending'?t.payout:0))+' TC'))
   for(const l of t.legs)card.append(el('p',l.label+' @ '+l.odds+' · '+names[l.status]))
   ticket.append(card)
  }
 }
 function render(){
  root.hidden=!active()
  if(root.hidden)return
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
 }
 return {
  select(t){if(t!==tab){tab=t;render()}return active()},
  receive(d){
   if(d.type==='count'&&profile&&!user&&!pending){pending='login';send({type:'profile',...profile})}
   if(d.type==='wallet'){
    user=d.user;$('#profile').textContent=user.nick+' · '+user.balance+' TC'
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

import {createHash} from 'node:crypto'
const keyOf=token=>createHash('sha256').update(token).digest('hex')
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
const norm=name=>name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
function outcome(g,{market,pick}){
 // "90 min" não inclui a prorrogação. Só a classificação usa o resultado final.
 const [h,a]=g.regular||g.score,out=h>a?'H':h<a?'A':'D'
 switch(market){
  case 'result':return pick===out
  case 'double':return pick.includes(out)
  case 'total':return (h+a>=3)===(pick==='O')
  case 'btts':return (h>0&&a>0)===(pick==='Y')
  case 'qualify':return g.win===(pick==='H'?0:1)
  default:return false
 }
}
export function createBook(room,send){
 const users=new Map()
 let games=new Map(),ready=false
 function sync(key){
  const user=users.get(key)
  send(room.owner,{type:'account',key,user})
  for(const ws of room.viewers)if(ws.account===key)send(ws,{type:'wallet',user})
 }
 function update(cup){
  games=new Map(cup.games.map(g=>[g.key,g]))
  for(const [key,user] of users){
   let changed=false
   for(const t of user.tickets){
    if(t.status!=='pending')continue
    for(const leg of t.legs){
     if(leg.status!=='pending')continue
     const game=games.get(leg.game)
     if(!game)leg.status='void'
     else if(game.state==='done')leg.status=outcome(game,leg)?'won':'lost'
     else continue
     changed=true
    }
    if(t.legs.some(l=>l.status==='lost'))t.status='lost'
    else if(t.legs.every(l=>l.status!=='pending')){
     t.status=t.legs.every(l=>l.status==='void')?'void':'won'
     t.credit=Math.round(t.stake*t.legs.reduce((n,l)=>n*(l.status==='void'?1:l.odds),1))
     user.balance+=t.credit
    }
   }
   if(changed)sync(key)
  }
  ready=true
  for(const ws of room.viewers)if(ws.pendingLogin)request(ws,ws.pendingLogin)
 }
 function request(ws,d){
  const fail=message=>send(ws,{type:'walletError',message})
  if(!room.owner)return fail('Organizador desconectado. Aguarde a volta do sinal.')
  if(d.type==='profile'){
   if(!valid(d.token)||typeof d.nick!=='string')return fail('Perfil inválido.')
   if(!ready){ws.pendingLogin=d;return}
   ws.pendingLogin=null
   const key=keyOf(d.token),nick=d.nick.normalize('NFKC').trim().replace(/\s+/g,' ')
   if(!/^[\p{L}\p{N}_. -]{1,22}$/u.test(nick))return fail('Use de 1 a 22 letras ou números, com espaço, ponto, traço ou _.')
   if(ws.account&&ws.account!==key)return fail('Esta conexão já tem um perfil.')
   if(users.has(key)&&norm(users.get(key).nick)!==norm(nick))return fail('Digite o nick deste perfil.')
   if(!users.has(key)){
    if(users.size>=100)return fail('Limite de perfis atingido.')
    if([...users.values()].some(u=>norm(u.nick)===norm(nick)))return fail('Nick em uso. Tente outro ou volte pelo navegador original.')
    users.set(key,{nick,balance:1000,tickets:[]})
   }
   ws.account=key;ws.nick=users.get(key).nick;sync(key);return
  }
  const u=users.get(ws.account)
  if(!ready||!u)return fail('Entre com seu nick antes de apostar.')
  if(!valid(d.id)||u.tickets.some(t=>t.id===d.id))return fail('Bilhete repetido.')
  if(!Number.isSafeInteger(d.stake)||d.stake<=0||d.stake>u.balance||d.stake>1000000)return fail('Confira o valor e o saldo disponível.')
  if(!Array.isArray(d.legs)||!d.legs.length||d.legs.length>5)return fail('Escolha de 1 a 5 jogos.')
  const legs=[]
  for(const l of d.legs){
   const g=games.get(l?.game),m=g?.markets?.find(x=>x.market===l.market),choice=m?.choices.find(c=>c.pick===l.pick)
   if(!choice||!['next','waiting'].includes(g.state)||l.odds!==choice.odds||legs.some(x=>x.game===g.key))return fail('Jogo fechado, repetido ou cotação alterada. Confira suas seleções.')
   legs.push({game:g.key,market:m.market,pick:choice.pick,odds:choice.odds,status:'pending',label:g.names.join(' × ')+' · '+m.title+' · '+choice.label})
  }
  const open=u.tickets.filter(t=>t.status==='pending')
  if(open.length>=12)return fail('Aguarde a conclusão dos bilhetes em aberto.')
  const payout=Math.round(d.stake*legs.reduce((n,l)=>n*l.odds,1))
  if(!Number.isSafeInteger(payout)||payout>1e9)return fail('Retorno acima do limite.')
  u.balance-=d.stake
  u.tickets=[{id:d.id,stake:d.stake,legs,status:'pending',payout},...open,...u.tickets.filter(t=>t.status!=='pending')].slice(0,16)
  sync(ws.account)
 }
 return {update,request,restore({key,user}){
  if(!ready&&valid(key)&&!users.has(key)&&users.size<100&&typeof user?.nick==='string'&&Array.isArray(user.tickets)&&Number.isSafeInteger(user.balance))users.set(key,user)
 }}
}

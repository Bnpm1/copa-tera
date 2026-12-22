import {cashValue} from './public/cash.js'
// Regras de aposta sobre uma carteira. Sem rede e sem banco: quem chama garante que
// cada função rode dentro de uma transação.
export const START=1000,TOPUP=200,MAX_LEGS=8,MAX_OPEN=12
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
export class WalletError extends Error{constructor(message,data){super(message);Object.assign(this,data)}}
const need=(ok,message,data)=>{if(!ok)throw new WalletError(message,data)}
export const newWallet=nick=>({nick,balance:START,tickets:[],won:0,lost:0,topup:null})
export const today=(now=Date.now())=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(now)
export function outcome(g,{market,pick}){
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
// Mantém todos os bilhetes abertos e os encerrados mais recentes.
function trim(tickets){
 const open=tickets.filter(t=>t.status==='pending')
 return [...open,...tickets.filter(t=>t.status!=='pending')].slice(0,Math.max(16,open.length))
}
export function place(user,{id,stake,legs},games){
 need(valid(id)&&!user.tickets.some(t=>t.id===id),'Bilhete repetido.')
 need(Number.isSafeInteger(stake)&&stake>0&&stake<=user.balance&&stake<=1000000,'Confira o valor e o saldo disponível.')
 need(Array.isArray(legs)&&legs.length&&legs.length<=MAX_LEGS,'Escolha de 1 a '+MAX_LEGS+' jogos.')
 const chosen=[]
 for(const l of legs){
  const g=games.get(l?.game),m=g?.markets?.find(x=>x.market===l.market),choice=m?.choices.find(c=>c.pick===l.pick)
  need(choice&&['next','waiting'].includes(g.state)&&l.odds===choice.odds&&!chosen.some(x=>x.game===g.key),'Jogo fechado, repetido ou cotação alterada. Confira suas seleções.')
  chosen.push({game:g.key,market:m.market,pick:choice.pick,odds:choice.odds,status:'pending',label:g.names.join(' × ')+' · '+m.title+' · '+choice.label})
 }
 need(user.tickets.filter(t=>t.status==='pending').length<MAX_OPEN,'Aguarde a conclusão dos bilhetes em aberto.')
 const payout=Math.round(stake*chosen.reduce((n,l)=>n*l.odds,1))
 need(Number.isSafeInteger(payout)&&payout<=1e9,'Retorno acima do limite.')
 return {...user,balance:user.balance-stake,tickets:trim([{id,stake,legs:chosen,status:'pending',payout},...user.tickets])}
}
// A chave do jogo começa pelo número da edição.
const editionOf=key=>Number(String(key).split(':')[0])
// Devolve a mesma carteira quando não há nada a pagar.
export function settle(user,cup){
 let changed=false,{balance,won,lost}=user
 const known=game=>cup.games.get(game)||cup.past.get(game)
 const tickets=user.tickets.map(t=>{
  if(t.status!=='pending')return t
  let touched=false
  const legs=t.legs.map(leg=>{
   if(leg.status!=='pending')return leg
   const game=known(leg.game)
   // Campeonato cancelado ou jogo que deixou de existir. Uma tela vazia não anula nada.
   const gone=!game&&(cup.edition>editionOf(leg.game)||cup.edition===editionOf(leg.game)&&cup.games.size>0)
   if(!gone&&game?.state!=='done')return leg
   touched=true
   return {...leg,status:gone?'void':outcome(game,leg)?'won':'lost'}
  })
  if(!touched)return t
  changed=true
  if(legs.some(l=>l.status==='lost')){lost++;return {...t,legs,status:'lost'}}
  if(legs.some(l=>l.status==='pending'))return {...t,legs}
  const status=legs.every(l=>l.status==='void')?'void':'won'
  const credit=Math.round(t.stake*legs.reduce((n,l)=>n*(l.status==='void'?1:l.odds),1))
  balance+=credit;if(status==='won')won++
  return {...t,legs,status,credit}
 })
 return changed?{...user,balance,won,lost,tickets:trim(tickets)}:user
}
// O espectador aceita o valor que viu. Se caiu, precisa confirmar o novo.
export function cashout(user,{id,value},games,live){
 const t=user.tickets.find(t=>t.id===id&&t.status==='pending')
 need(t,'Este bilhete já foi encerrado.')
 const now=cashValue(t,games,live)
 need(now!==null,'Encerramento suspenso neste momento. Tente em instantes.')
 need(now>0,'Este bilhete não tem valor para encerrar.')
 need(Number.isSafeInteger(value)&&now>=value,'O valor mudou para '+now+' TC. Confirme de novo.',{ticket:id,value:now})
 return {...user,balance:user.balance+now,tickets:trim(user.tickets.map(x=>x===t?{...t,status:'cashed',credit:now}:x))}
}
export function recharge(user,day=today()){
 need(user.balance<TOPUP,'A recarga vale para quem tem menos de '+TOPUP+' TC.')
 need(!user.tickets.some(t=>t.status==='pending'),'Aguarde seus bilhetes em aberto terminarem.')
 need(user.topup!==day,'Você já recarregou hoje. Volte amanhã.')
 return {...user,balance:TOPUP,topup:day}
}
export function ranking(users){
 return [...users].sort((a,b)=>b.balance-a.balance||b.won-a.won||a.nick.localeCompare(b.nick,'pt-BR'))
  .map(({nick,balance,won,lost})=>({nick,balance,won,lost}))
}

// Valor para encerrar um bilhete antes do fim. A mesma conta roda na tela e no servidor,
// mas só a do servidor vale.
export const HOUSE=.05
// Chance atual de cada palpite. null: suspenso ou sem cotação no momento.
function chance(leg,game,live){
 if(leg.status==='won'||leg.status==='void')return 1
 if(leg.status==='lost')return 0
 if(!game)return null
 if(['next','waiting'].includes(game.state)){
  const c=game.markets?.find(m=>m.market===leg.market)?.choices.find(c=>c.pick===leg.pick)
  // As cotações abertas já descontam 4%.
  return c?Math.min(.985,.96/c.odds):null
 }
 if(!live||live.key!==leg.game||live.hold)return null
 const p=live.p?.[leg.market]?.[leg.pick]
 return Number.isFinite(p)?Math.min(1,Math.max(0,p)):null
}
export function cashValue(ticket,games,live){
 if(ticket.status!=='pending')return null
 let total=ticket.stake
 for(const leg of ticket.legs){
  const p=chance(leg,games.get(leg.game),live)
  if(p===null)return null
  if(leg.status!=='void')total*=leg.odds*p
 }
 return Math.max(0,Math.min(ticket.payout,Math.floor(total*(1-HOUSE))))
}

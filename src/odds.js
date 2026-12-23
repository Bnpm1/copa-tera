// Cotações antes do jogo e chances durante ele, com a mesma conta. Os números vêm de
// partidas simuladas com times equilibrados e desiguais (scripts/ajustar-motor.mjs partidas gera, scripts/odds.mjs confere).
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
export const FIT={base:-0.067,gap:0.0408,level:0.0088,home:0.113}
// Gols esperados de cada time em 90 minutos, a partir do OVR dos titulares.
export function goalRates(home,away){
 const level=(home+away)/2-60
 const rate=(gap,edge)=>limit(Math.exp(FIT.base+FIT.gap*limit(gap,-32,32)+FIT.level*limit(level,-25,30)+edge),.06,3.2)
 return [rate(home-away,FIT.home),rate(away-home,0)]
}
// Fração que falta do tempo normal, com os acréscimos que ainda virão.
const ADDED=3.5
export const remaining=minute=>limit((90+ADDED-minute)/(90+ADDED),.01,1)
const TOP=10
function poisson(rate){
 const out=[Math.exp(-rate)]
 for(let k=1;k<=TOP;k++)out.push(out[k-1]*rate/k)
 const sum=out.reduce((a,b)=>a+b,0)
 return out.map(p=>p/sum)
}
function each(rates,score,use){
 const [h,a]=rates.map(poisson)
 h.forEach((p,i)=>a.forEach((q,j)=>use(score[0]+i,score[1]+j,p*q)))
}
// Quem passa quando o placar está neste ponto e falta esta fração da prorrogação.
function advance(rates,score,extra){
 if(!extra)return score[0]>score[1]?1:score[0]<score[1]?0:.5
 let home=0
 each(rates.map(r=>r*extra/3),score,(h,a,p)=>{home+=p*(h>a?1:h===a?.5:0)})
 return home
}
// left: fração que falta dos 90 minutos. extra: fração que falta da prorrogação.
// regular: placar dos 90 minutos, quando já terminaram.
export function chances({rates,score=[0,0],left=1,extra=1,regular=null}){
 const out={result:{H:0,D:0,A:0},double:{HD:0,HA:0,DA:0},total:{O:0,U:0},btts:{Y:0,N:0},qualify:{H:0,A:0}}
 const add=(h,a,p)=>{
  const w=h>a?'H':h<a?'A':'D'
  out.result[w]+=p
  for(const pick of ['HD','HA','DA'])if(pick.includes(w))out.double[pick]+=p
  out.total[h+a>=3?'O':'U']+=p
  out.btts[h>0&&a>0?'Y':'N']+=p
 }
 if(regular){
  add(...regular,1)
  out.qualify.H=advance(rates,score,extra)
 }else each(rates.map(r=>r*limit(left,0,1)),score,(h,a,p)=>{
  add(h,a,p)
  out.qualify.H+=p*(h===a?advance(rates,[h,a],1):h>a?1:0)
 })
 out.qualify.A=1-out.qualify.H
 return out
}
// Desconto de 4% da casa. Azarões extremos têm teto para não quebrar a banca.
export const price=p=>+Math.max(1.01,.96/Math.max(.04,p)).toFixed(2)

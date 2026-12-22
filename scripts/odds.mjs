// Confere as cotações contra partidas simuladas. Entrada: uma partida por linha em JSON,
// com s e t (força dos clubes), reg (90 min), score, pen, end, fe e g (gols: lado e minuto).
// node scripts/odds.mjs partidas.jsonl
import {readFileSync} from 'node:fs'
import {goalRates,chances,price,remaining} from '../src/odds.js'
import {outcome} from '../tv/wallet.js'
const games=readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>JSON.parse(l))
const stake={},bins=Array.from({length:10},()=>[0,0,0])
const live=Object.fromEntries([15,30,45,60,75,85].map(m=>[m,[0,0,0]]))
const see=(p,r,note)=>{for(const market in p)for(const pick in p[market])note(market,pick,p[market][pick],outcome(r,{market,pick}))}
for(const g of games){
 const rates=goalRates(g.s[0],g.t[0]),win=g.score[0]!==g.score[1]?(g.score[0]>g.score[1]?0:1):g.pen?(g.pen[0]>g.pen[1]?0:1):.5
 const r={score:g.score,regular:g.reg,win},p=chances({rates})
 see(p,r,(market,pick,q,hit)=>{
  if(market==='qualify'&&win===.5)return
  const s=stake[market+' '+pick]??=[0,0,0];s[0]++;s[1]+=hit?price(q):0;s[2]+=q
  const b=bins[Math.min(9,Math.floor(q*10))];b[0]++;b[1]+=q;b[2]+=hit
 })
 for(const m in live){
  const played=x=>x<=g.fe?Math.min(45,x):x-(g.fe-45),score=[0,0]
  for(const [side,at] of g.g)if(at<=g.end&&played(at)<=m)score[side]++
  see(chances({rates,score,left:remaining(m)}),r,(market,pick,q,hit)=>{
   if(market==='qualify'&&win===.5)return
   const l=live[m];l[0]++;l[1]+=(q-hit)**2;l[2]+=q*(1-q)
  })
 }
}
console.log(games.length+' partidas\n\nRetorno médio de cada 1 TC apostado (o ideal fica perto de 0,96)')
for(const [k,[n,back,q]] of Object.entries(stake))console.log(k.padEnd(12),(back/n).toFixed(2),' previsto',(100*q/n).toFixed(1)+'%')
console.log('\nPrevisto × ocorrido');for(const [n,q,h] of bins)if(n)console.log((100*q/n).toFixed(0).padStart(3)+'%',(100*h/n).toFixed(0).padStart(3)+'%',n)
console.log('\nAo vivo: erro medido ÷ erro esperado (1,00 é perfeito)');for(const m in live)console.log(m+"'",(live[m][1]/live[m][2]).toFixed(2))

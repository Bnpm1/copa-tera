import React from "react"
import {calm} from '../../tv/public/motion.js'
import {brighten} from '../../tv/public/pitch.js'
import {useState,useMemo,useRef} from 'react'
import {Trophy} from '../Icons.jsx'

export function createScreens({
  useStoredFilter, sides, teamOf, cls, qtd, standings, TeamCrest, zoneOf, FormDots, dec,
  strength, winner, resolveSlot, hasLower, nextReady, matchForecast, pct,
  historyMatches
}) {
function GameList({t,teams,selected,onSelect}){
 const [filter,F]=useStoredFilter("fixture-status",''),[search,Q]=useStoredFilter("fixture-query",'');
 const games=t.games.filter(g=>(!filter||(filter==='done'?g.result:!g.result))&&[g.stage,...sides(g,t).map(id=>teamOf(teams,id)?.name)].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 return <><div className="fixture-filter"><input className={cls.input} aria-label="Buscar fase ou clube" placeholder="Buscar fase ou clube" value={search} onChange={e=>Q(e.target.value)}/><select aria-label="Situação do jogo" className={cls.input} value={filter} onChange={e=>F(e.target.value)}><option value="">Todos os jogos</option><option value="done">Encerrados</option><option value="pending">A disputar</option></select></div>
 {!games.length&&<p>Nenhum jogo corresponde aos filtros.</p>}{[...new Set(games.map(g=>g.stage))].map(stage=><details key={stage} className="ct-box short-stage" open><summary>{stage}<small>{games.filter(g=>g.stage===stage&&g.result).length} de {games.filter(g=>g.stage===stage).length}</small></summary><div className="round-games">{games.filter(g=>g.stage===stage).map(g=><MatchCard key={g.id} {...{g,t,teams,selected,onSelect}}/>)}</div></details>)}</>
}

function SplitForm({games,id}){
 const [windowSize,WindowSize]=useState(5)
 const played=games.filter(g=>g.result?.teams.includes(id))
 if(!played.length)return <p className="trade-note">O clube ainda não tem resultados.</p>
 // Round order is stable even when the participant simulates a postponed match.
 const chosen=played.slice().sort((a,b)=>(a.round||0)-(b.round||0)).slice(-windowSize)
 return <section className="rt-form" aria-label="Desempenho por mando">
 <header><strong>Mandante e visitante</strong><select aria-label="Período da campanha" value={windowSize} onChange={e=>WindowSize(+e.target.value)}>
 <option value="5">Últimos 5 jogos</option><option value="10">Últimos 10 jogos</option><option value="0">Toda a campanha</option></select></header>
 <div>{['Em casa','Fora'].map((label,i)=>{
 const list=chosen.filter(g=>g.result.teams[i]===id)
 const summary=list.reduce((a,{result:r})=>{
 const x=r.score[i],y=r.score[1-i]
 a[x===y?'d':x>y?'w':'l']++;a.gf+=x;a.ga+=y;return a
 },{w:0,d:0,l:0,gf:0,ga:0})
 const points=summary.w*3+summary.d
 return <article key={label}><b>{label} · {qtd(list.length,'jogo','jogos')}</b>
 {list.length?<><strong>{points} de {list.length*3} pontos</strong>
 <progress aria-label={'Pontos '+label.toLowerCase()} value={points} max={list.length*3}/>
 <span>{summary.w} V · {summary.d} E · {summary.l} D</span>
 <small>{qtd(summary.gf,'gol a favor','gols a favor')} · {summary.ga} contra</small></>:<span>Sem jogos no período</span>}</article>
 })}</div></section>
}

function FixtureForecast({t,teams,club}){
 const [home,Home]=useState(1),[away,Away]=useState(0)
 const game=t.games.find(g=>!g.result&&sides(g,t).includes(club))
 if(!game)return null
 const ids=sides(game,t)
 if(!ids.every(id=>t.ids.includes(id)))return null
 const table=standings({...t,games:t.games.map(g=>g===game?{...g,result:{teams:ids,score:[home,away]}}:g)})
 const rank=table.findIndex(r=>r.id===club)
 if(rank<0)return null
 return <details className="imp-box imp-league"><summary>Simular a próxima partida · rodada {game.round}</summary>
 <div className="imp-pair">{ids.map((id,i)=><label key={id}><TeamCrest team={teamOf(teams,id)} size={34}/>{teamOf(teams,id)?.name}
 <select className={cls.input} aria-label={'Gols de '+teamOf(teams,id)?.name} value={i?away:home} onChange={e=>(i?Away:Home)(+e.target.value)}>
 {Array.from({length:16},(_,n)=><option key={n}>{n}</option>)}</select></label>)}</div>
 <output className="imp-big">{rank+1}º · {table[rank].P} pts · saldo {table[rank].SG}</output>
 <small>Apenas este placar muda na projeção. A tabela oficial permanece salva.</small></details>
}

function Standings({t,teams,div}){
 const table=useMemo(()=>standings(t),[t]),[watch,Watch]=useState('')
 // Posição antes da última rodada com jogo, para as setas de subida e queda.
 const before=useMemo(()=>{
  const played=t.games.filter(g=>g.result),last=Math.max(0,...played.map(g=>g.round||0))
  return last>1?new Map(standings({...t,games:played.filter(g=>g.round<last)}).map((r,i)=>[r.id,i])):null
 },[t])
 // Depois de uma rodada, cada linha parte do lugar antigo e desliza até o novo.
 const board=useRef(null),spots=useRef(new Map())
 React.useLayoutEffect(()=>{
  const rows=[...(board.current?.querySelectorAll('tr[data-club]')||[])],next=new Map(rows.map(r=>[r.dataset.club,r.offsetTop]))
  if(!calm(board.current))for(const row of rows){
   const old=spots.current.get(row.dataset.club),now=next.get(row.dataset.club)
   if(old!==undefined&&old!==now)row.animate([{translate:'0 '+(old-now)+'px',background:'#19e3ff24'},{translate:'0 0',background:'#19e3ff00'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  spots.current=next
 })
 return <div ref={board} className="league-table" tabIndex={0} role="region" aria-label="Classificação"><table><thead><tr>{['','Clube','Últimos jogos','OVR','P','J','V','E','D','GP','GC','SG'].map((x,i)=><th key={i}>{x}</th>)}</tr></thead>
 <tbody>{table.map((r,i)=>{
  const team=teamOf(teams,r.id),move=before?before.get(r.id)-i:0,open=watch===r.id,left=t.games.filter(g=>!g.result&&sides(g,t).includes(r.id)),ceiling=r.P+3*left.length
  return <React.Fragment key={r.id}><tr data-club={r.id} data-followed={open} data-zone={r.J?zoneOf(i,div):zoneOf(i,div)==='title'?'':zoneOf(i,div)} data-leader={i===0&&r.J>0} style={{'--club':team?.color}}>
   <td><b>{i+1}</b>{move!==0&&<i data-move={move>0?'up':'down'} title={(move>0?'Subiu ':'Caiu ')+qtd(Math.abs(move),'posição','posições')}>{Math.abs(move)}</i>}</td>
   <td><button type="button" aria-expanded={open} onClick={()=>Watch(open?'':r.id)}><TeamCrest team={team} size={30}/>{team?.name||r.id}</button></td>
   <td><FormDots t={t} id={r.id}/></td><td>{dec(strength(team).ovr,1)}</td>
   {['P','J','V','E','D','GP','GC','SG'].map(k=><td key={k}>{k==='SG'&&r[k]>0?'+':''}{r[k]}</td>)}</tr>
   {open&&<tr className="club-line"><td colSpan="12"><div className="cv-horizon"><div><small>Pontos do líder</small><b>{i?table[0].P-r.P+' atrás':'Líder'}</b></div><div><small>Aproveitamento</small><b>{r.J?Math.round(r.P*100/(3*r.J)):0}%</b></div><div><small>Máximo de pontos</small><b>{ceiling}</b></div><div><small>Próximo adversário</small><b>{left.length?teamOf(teams,sides(left[0],t).find(id=>id!==r.id))?.name||'A definir':'Encerrado'}</b></div></div>
    <FormStrip games={t.games} club={team}/>{div&&<><FixtureForecast t={t} teams={teams} club={r.id}/><SplitForm games={t.games} id={r.id}/></>}</td></tr>}</React.Fragment>})}</tbody></table>
 {div&&<p className="zone-key"><span data-zone="title">Título</span>{div!=='A'&&<span data-zone="rise">Acesso</span>}{div!=='D'&&<span data-zone="fall">Rebaixamento</span>}</p>}</div>
}

function MatchCard({g,t,teams,selected,onSelect,focus,next}){
 const ids=sides(g,t),r=g.result,won=winner(r),names=ids.map(id=>teamOf(teams,id)?.name||'A definir')
 return <button type="button" className="game-card" data-game={g.id} data-next={next===g.id} data-path={!!focus&&ids.includes(focus)} aria-current={selected===g.id||undefined} title={g.stage} disabled={!ids.every(Boolean)}
  aria-label={g.stage+': '+names.join(' × ')+(r?', '+r.score.join(' a ')+(r.pen?', pênaltis '+r.pen.join(' a '):''):'')} onClick={()=>onSelect(g.id)}>
  {ids.map((id,i)=>{const team=teamOf(teams,id);return <span key={i} data-lost={!!won&&won!==id} data-won={!!won&&won===id} style={team&&{'--club':brighten(team.color)}}><TeamCrest team={team} size={26}/><em>{names[i]}</em>{r&&<b>{r.score[i]}{r.pen&&<small>({r.pen[i]})</small>}</b>}</span>})}</button>
}

function Bracket({t,teams,selected,onSelect,view,setView}){
 const [saved,Pick]=useStoredFilter('bracket-team',''),box=useRef(null),[lines,Lines]=useState([])
 const list=view==='list'||t?.format==='league',focus=t?.games.some(g=>sides(g,t).includes(saved))?saved:''
 React.useLayoutEffect(()=>{
  const root=box.current
  if(!root)return
  const draw=()=>{
   const o=root.getBoundingClientRect(),cards=new Map([...root.querySelectorAll('[data-game]')].map(n=>[n.dataset.game,n.getBoundingClientRect()]))
   Lines(t.games.flatMap(g=>g.slots.map((slot,i)=>{
    const from=cards.get(slot?.match),to=cards.get(g.id)
    if(!from||!to||slot.take==='loser')return null
    const id=resolveSlot(slot,t.games),x=from.right-o.left,y=from.top+from.height/2-o.top,end=to.left-o.left,ty=to.top-o.top+to.height*(i?.7:.3)
    return {key:g.id+i,d:'M'+x+' '+y+'H'+(end-(i?22:16))+'V'+ty+'H'+end,color:id&&brighten(teamOf(teams,id)?.color),dim:!!focus&&id!==focus}
   }).filter(Boolean)))
  }
  draw()
  const watch=new ResizeObserver(draw);watch.observe(root)
  return()=>watch.disconnect()
 },[t,teams,focus,list])
 if(!t)return null
 const last=hasLower(t.format)?'gf':'f',has=([col])=>t.games.some(g=>g.col===col)
 const lanes=(hasLower(t.format)?[[['pre','Preliminar'],['uq','Quartas'],['us','Semifinais'],['uf','Final superior']],[['l1','Repescagem 1'],['l2','Repescagem 2'],['ls','Semi da repescagem'],['lf','Final da repescagem']]]:[[['pre','Preliminar'],['q','Quartas'],['s','Semifinais']]]).map(row=>row.filter(has))
 const next=nextReady(t,teams)?.id,card=g=><MatchCard key={g.id} {...{g,t,teams,selected,onSelect,focus,next}}/>,final=t.games.find(g=>g.col===last),bronze=t.games.find(g=>g.col==='b')
 return <section id="cup-path" className="cup-bracket"><div className="one-bar">
  {t.format!=='league'&&<div className="quick-path"><button type="button" aria-pressed={!list} onClick={()=>setView('bracket')}>Chave</button><button type="button" aria-pressed={list} onClick={()=>setView('list')}>Lista</button></div>}
  {!list&&<select aria-label="Acompanhar clube" className={cls.input} value={focus} onChange={e=>Pick(e.target.value)}><option value="">Acompanhar um clube</option>{teams.filter(z=>t.games.some(g=>sides(g,t).includes(z.id))).map(z=><option key={z.id} value={z.id}>{z.name}</option>)}</select>}</div>
 {list?<GameList {...{t,teams,selected,onSelect}}/>:<div className="tree-scroll" tabIndex={0} role="region" aria-label="Chave"><div className="cup-tree" ref={box} data-focus={!!focus}>
  <svg aria-hidden="true">{lines.map(({key,d,color,dim},i)=><path key={key} d={d} pathLength="1" data-lit={!!color} data-dim={dim} style={{'--i':i,...(color&&!dim?{stroke:color}:{})}}/>)}</svg>
  <div className="tree-lanes">{lanes.map((row,i)=><div className="tree-lane" key={i}>{row.map(([col,title])=><div key={col}><h4>{title}</h4><div>{t.games.filter(g=>g.col===col).map(card)}</div></div>)}</div>)}</div>
  {final&&<div className="tree-final" data-won={!!final.result}><Trophy size={72}/><h4>Grande final</h4>{card(final)}{bronze&&<><h4>Disputa do bronze</h4>{card(bronze)}</>}</div>}
 </div></div>}</section>
}

function Forecast({t,teams,div}){
 const [report,Report]=useState(null);
 function run(){
  const table=standings(t),odds=Object.fromEntries(table.map(x=>[x.id,[0,0,0,0]]));
  const pending=t.games.filter(g=>!g.result).map(g=>[...g.slots,matchForecast(...g.slots.map(id=>teamOf(teams,id)))]);
  let seed=1249;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let n=0;n<300;n++){
   const pts=Object.fromEntries(table.map(x=>[x.id,x.P]));
   for(const [a,b,[h,d]] of pending){const v=random();if(v<h)pts[a]+=3;else if(v<h+d){pts[a]++;pts[b]++}else pts[b]+=3}
   const order=table.map((x,i)=>({id:x.id,total:pts[x.id]+(pending.length?random():1-i/20)})).sort((a,b)=>b.total-a.total);
   order.forEach(({id},i)=>{const r=odds[id];r[0]+=i+1;r[1]+=i===0;r[2]+=i<4;r[3]+=i>=16})
  }
  Report(odds)
 }
 return <details className="ct-box"><summary>Projeção da Série {div}</summary>
 <small>300 cenários por OVR, pontos e mando. Empates em pontos usam sorteio nas projeções. Não altera os jogos.</small>
 <button className="ct-link" onClick={run}>Calcular probabilidades</button>
 {report&&Object.entries(report).sort((a,b)=>a[1][0]-b[1][0]).map(([id,r])=><p key={id}>{(r[0]/300).toFixed(1)}º · {teamOf(teams,id)?.name} · Título {pct(r[1]/300)} {div!=='A'&&' · Acesso '+pct(r[2]/300)} {div!=='D'&&' · Queda '+pct(r[3]/300)}</p>)}</details>
}

function Race({rows,teams,div}){
 const [id,Pick]=useStoredFilter('race-'+div,'');
 const row=rows.find(r=>r.id===id)||rows[0],pos=rows.indexOf(row)+1;
 const max=r=>r.P+3*(38-r.J);
 return <details className="ct-box"><summary>Disputa por título, acesso e permanência</summary>
 <select className={cls.input} aria-label="Cenário do clube" value={row.id} onChange={e=>Pick(e.target.value)}>{rows.map((r,i)=><option key={r.id} value={r.id}>{i+1}º · {teamOf(teams,r.id)?.name}</option>)}</select>
 <p className="my-3">{pos}º · {row.P} pts · {qtd(38-row.J,'jogo restante','jogos restantes')} · máximo de {max(row)} pontos</p>
 {[['Título',1],...(div!=='A'?[['Acesso',4]]:[]),...(div!=='D'?[['Permanência',16]]:[])].map(([label,cut])=>{
 const inside=pos<=cut,edge=rows[inside?cut:cut-1],gap=Math.abs(row.P-edge.P);
 const secured=rows.filter(r=>r!==row&&max(r)>=row.P).length<cut;
 const out=rows.filter(r=>r.P>max(row)).length>=cut;
 return <div key={label} className="race-line"><b>{label}</b><span>{secured?'Garantido':out?'Fora da disputa':!gap?'Empate em pontos':gap+' pts '+(inside?'à frente':'atrás')} · {teamOf(teams,edge.id)?.name}</span></div>
 })}
 <small>Comparação com o clube do outro lado de cada corte. Os limites consideram pontos possíveis, sem prever desempates ou confrontos diretos.</small></details>
}

function FormStrip({games,club}){
 if(!club)return null
 const rows=games.filter(g=>g.result?.teams?.includes(club.id)).sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date)).slice(0,5).reverse()
 if(!rows.length)return <div className="ft-recent">{club.name} · sem jogos</div>
 let gf=0,ga=0
 const form=rows.map(({result:r,round})=>{
  const home=r.teams[0]===club.id,goals=r.score[home?0:1],against=r.score[home?1:0]
  gf+=goals;ga+=against
  const outcome=goals===against?'Empate':goals>against?'Vitória':'Derrota'
  return <span key={r.id} data-result={outcome} title={(round?'Rodada '+round:r.stage)+' · '+outcome} aria-label={outcome+' '+goals+' a '+against+(home?' em casa':' fora')}>{outcome[0]} {goals}–{against}</span>
 })
 return <section className="ft-recent" style={{'--club':club.color}}><strong>{club.name}</strong>
 <small>Últimos jogos · {gf} feitos · {ga} sofridos</small><div>{form}</div></section>
}

function DerbyForm({home,away,data}){
 const games=useMemo(()=>historyMatches(data).filter(e=>e.mode!=='friendly'&&e.result.teams.includes(home.id)&&e.result.teams.includes(away.id)).slice(0,5),[data,home.id,away.id])
 const wins=id=>games.filter(({result:r})=>r.score[r.teams.indexOf(id)]>r.score[1-r.teams.indexOf(id)]).length
 const a=wins(home.id),b=wins(away.id)
 return <p className="text-center text-sm text-amber-200">{games.length?(games.length>1?'Últimos '+games.length+' oficiais':'Último oficial')+' em tempo normal · '+home.name+' '+qtd(a,'vitória','vitórias')+' · '+qtd(games.length-a-b,'empate','empates')+' · '+away.name+' '+qtd(b,'vitória','vitórias'):'Primeiro clássico oficial registrado'}</p>
}

return { GameList, SplitForm, FixtureForecast, Standings, MatchCard, Bracket, Forecast, Race, FormStrip, DerbyForm }
}

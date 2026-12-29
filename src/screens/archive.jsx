import React from "react"
import {minuteLabel} from '../extra-time.js'
import {goalPath} from '../../tv/public/pitch.js'
import {useState,useEffect,useMemo,useRef} from 'react'
import {X} from 'lucide-react'
import {Trophy,Medal,Clock,Book} from '../Icons.jsx'

export function createScreens({
  teamOf, DIVS, qtd, TeamCrest, cls, CupIcon, useStoredFilter, Heading, GrandCup,
  Confetti, Btn, Empty, Panel, ChampionshipEvaluation, Stand, athleteOf, dec, honors,
  historyMatches, PlayerFoil, Streaks, classic, localOption, saveOption, reportNames,
  winner, Face, PagePick, GoalMix, Modal, Stadium, ScoreLine, MatchDigest,
  ResultDetails, fullCommentary, Trends, MatchLink, explainPlay
}) {
function TrophyRoom({teams,history,league}){
 const [id,choose]=useState('');
 const list=[...new Map([...(league?.clubs||[]),...teams].map(t=>[t.id,t])).values()];
 const club=teamOf(list,id||history[0]?.championId)||list[0];if(!club)return null;
 const wins=history.filter(h=>h.championId?h.championId===club.id:h.champion===club.name);
 const medals=(league?.archive||[]).flatMap(a=>DIVS.filter(d=>a.champions?.[d]===club.id).map(d=>({season:a.season,div:d})));
 return <section className="trophy-room gallery"><div className="gallery-title"><Trophy/> Galeria de campeões · {qtd(history.length,'edição','edições')}</div><div className="trophy-top"><TeamCrest team={club} size={68}/><div><small>Sala de troféus</small><h3>{club.name}</h3>
 <span>{wins.length} na Copa · {medals.length} na Liga</span></div>
 <select aria-label="Clube da sala de troféus" className={cls.input} value={club.id} onChange={e=>choose(e.target.value)}>{list.map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></div>
 <div className="shelf ct-trophies">{wins.map(h=><div key={h.edition}><CupIcon/>Copa #{h.edition}</div>)}{medals.map(x=><div key={x.season+'-'+x.div}><CupIcon div={x.div}/>Série {x.div} · T{x.season}</div>)}
 {!medals.length&&!wins.length&&<small>O primeiro título deste clube ainda está em disputa.</small>}</div></section>
}

function SeasonGraph({rows}){
 const [key,Key]=useState('points')
 if(!rows.length)return null
 const values=rows.slice(0,10).reverse().map(r=>{
  const count=r.w+r.d+r.l
  const value=key==='points'?100*(r.w*3+r.d)/(3*count):r[key]/count
  return {...r,value}
 })
 const max=key==='points'?100:Math.max(1,...values.map(x=>x.value))
 return <div className="imp-box imp-archive">
 <label>Campanhas recentes<select className={cls.input} value={key} onChange={e=>Key(e.target.value)}>
 <option value="points">Aproveitamento</option><option value="for">Gols por jogo</option><option value="against">Gols sofridos por jogo</option></select></label>
 {values.map(r=><div className="imp-row" key={r.edition}><span>#{r.edition}</span><i><b style={{width:r.value/max*100+'%'}}/></i>
 <strong>{key==='points'?Math.round(r.value)+'%':r.value.toFixed(2).replace('.',',')}</strong></div>)}
 </div>
}

function Hall({history,league,teams}){
 const [query,Query]=useStoredFilter("hall-year",'')
 const [champion,Champion]=useState('')
 const cups=history.filter(h=>(!champion||h.champion===champion)&&(!query||String(h.edition)===query))
 const seasons=(league?.archive||[]).filter(a=>!query||String(a.season)===query)
 const [visible,More]=useState(8),[filter,Filter]=useStoredFilter("hall-filter",'')
 const best=history.slice().sort((a,b)=>b.edition-a.edition)[0],bestClub=best&&(teamOf(teams,best.championId)||teams.find(t=>t.name===best.champion))
 return <><Heading icon={Medal} title="Hall da Fama" sub="Títulos da Copa e da Liga Tera"/>
 {best&&<section className="hall-hero" style={{'--club':bestClub?.color||'#ffcf4a'}} aria-label="Campeão atual">
  <TeamCrest team={bestClub} size={168}/>
  <div><p>Campeão atual, edição {best.edition}</p><h3>{best.champion}</h3>
  <dl>{[['Presidente',best.creator],['Vice',best.runner],['Terceiro',best.bronze],['Craque',best.star],['Títulos na Copa',history.filter(h=>h.champion===best.champion).length]].filter(x=>x[1]).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div><div className="hall-cup"><GrandCup/></div><Confetti gold/></section>}
 {history.length>0&&<section className="hall-rank" aria-label="Títulos da Copa por campeão"><h3>Mais títulos</h3>
 {Array.from(history.reduce((m,c)=>c.champion?m.set(c.champion,1+(m.get(c.champion)||0)):m,new Map())).sort((a,b)=>b[1]-a[1]).map(([name,n],i,all)=>
 <button type="button" key={name} aria-pressed={champion===name} title={'Ver só as edições de '+name} onClick={()=>{Champion(champion===name?'':name);Query('');More(8)}}>
 <i>{all.findIndex(x=>x[1]===n)+1}</i><TeamCrest team={teamOf(teams,history.find(h=>h.champion===name)?.championId)||teams.find(t=>t.name===name)} size={36}/><strong>{name}</strong><progress value={n} max={all[0][1]} aria-hidden="true"/><b>{n} {n===1?'título':'títulos'}</b></button>)}
 </section>}
 <div className="hall-tools"><h3>Todas as edições</h3>{champion&&<Btn onClick={()=>Champion('')}>Só {champion} <X size={15}/></Btn>}
 <input className={cls.input} inputMode="numeric" aria-label="Buscar edição ou temporada" placeholder="Número da edição" value={query} onChange={e=>Query(e.target.value.replace(/[^0-9]/g,''))}/></div>
 {!cups.length&&!seasons.length&&<Empty title="Nenhuma edição encontrada">Tente outro número de edição.</Empty>}<div className="hall-cards grid gap-4 md:grid-cols-2">{cups.slice(0,visible).map(h=><Panel key={h.edition} className="p-5"><div className="flex items-center justify-between"><strong className="hall-edition">Edição {h.edition}</strong><span className="text-xs text-zinc-400">{h.date||'Histórico oficial'}</span></div><div className="my-4 flex items-center gap-4"><TeamCrest team={teamOf(teams,h.championId)} size={82}/><div><h3 className="text-xl font-black">{h.champion}</h3>{h.unbeaten&&<strong className="text-emerald-300">Invicto no tempo normal</strong>}<p className="text-zinc-400">{h.creator}</p></div></div><div className="space-y-1 text-sm">{h.runner&&<p>🥈 {h.runner}</p>}{h.bronze&&<p>🥉 {h.bronze}</p>}{h.star&&<p>⭐ Craque • {h.star}</p>}{h.mvp&&<p>🏅 MVP da final • {h.mvp}</p>}</div>{(h.evaluation||h.campaign)&&<details className="hall-more"><summary>Ver campanha</summary><ChampionshipEvaluation evaluation={h.evaluation}/>{h.campaign&&<div className="mt-3 space-y-1 text-zinc-400">{h.campaign.map(x=><div key={x}>{x}</div>)}</div>}</details>}</Panel>)}</div>{league?.archive?.length>0&&<><h3 className="my-4 text-lg font-black">Histórico • Liga Tera</h3>{seasons.slice(0,visible).map(a=><Panel key={a.season} className="mb-3 p-4"><b>Temporada {a.season}</b><div className="mt-2 grid gap-2 sm:grid-cols-4">{DIVS.map(d=><div key={d} className="rounded bg-zinc-950 p-3"><span className="text-amber-400">Série {d}</span><div>{teamOf(league.clubs,a.champions[d])?.name}</div></div>)}</div><ChampionshipEvaluation evaluation={a.evaluation}/></Panel>)}</>}{Math.max(cups.length,seasons.length)>visible&&<Btn onClick={()=>More(visible+8)}>Ver mais edições</Btn>}
 <details className="ct-box hall-more"><summary>Explorar o arquivo</summary><TrophyRoom teams={teams} history={history} league={league}/><ClubHonors {...{teams,history,league}} id={filter} Select={Filter}/><TitleTimeline {...{history,league,teams}}/><HonourBoard {...{history,league,teams}}/></details></>}

function GoldenBall({season,clubs,finished}){
 const [show,Show]=useState(0)
 if(!season)return null;
 const min=Math.max(1,Math.ceil(Math.max(...season.games.values())*.5));
 const podium=[...season.players.values()].filter(p=>p.j>=min).map(p=>({...p,points:7*p.notes/p.j+1.5*p.impact/p.j+10*Math.min(1,p.j/Math.max(1,season.games.get(p.team)||1))})).sort((a,b)=>b.points-a.points||b.g-a.g).slice(0,3);
 return <>{podium.length>0&&<div className="golden-ball"><Stand key={show} slow={show>0||undefined} label="Finalistas da Bola de Ouro" rows={podium.map(p=>({key:p.id,...athleteOf(clubs,p),name:p.name,note:qtd(p.g,'gol','gols')+', '+qtd(p.a,'assistência','assistências')+' e nota '+dec(p.notes/p.j)+' em '+qtd(p.j,'jogo','jogos'),value:dec(p.points,1),unit:'pontos'}))}/>{show>0&&<Confetti key={show}/>}</div>}
 {finished&&podium.length>0&&<button className="ct-link" onClick={()=>Show(show+1)}>{show?'Rever a cerimônia':'Revelar finalistas'}</button>}
 <details className="fine"><summary>Critérios da votação</summary><p>Nota média × 7, influência média × 1,5 e até 10 pontos por participação. Mínimo de {qtd(min,'jogo','jogos')}. Gols decidem empates.</p></details></>
}

function Records({data,leagueMode,clubs,go}){
 const summary=useMemo(()=>honors(historyMatches(data).filter(e=>e.mode===(leagueMode?'league':'cup'))),[data,leagueMode]);
 const [view,View]=useState(0);const {scorer,assist,wins,attack,biggest,rivals,seasons}=summary,club=id=>teamOf(clubs,id)?.name||id;
 const [chosen,Choose]=useStoredFilter("records",''),available=[...seasons.keys()].sort((a,b)=>b-a),edition=available.find(x=>String(x)===chosen)??available[0];
 const finished=leagueMode?edition<data.league.season||DIVS.every(k=>data.league.fixtures[k].games.every(g=>g.result)):data.history.some(h=>h.edition===edition);
 const [recordClub,RecordClub]=useStoredFilter('record-club-'+leagueMode,'')
 const recordId=clubs.some(c=>c.id===recordClub)?recordClub:clubs[0]?.id
 const campaigns=useMemo(()=>{
  const rows=new Map()
  for(const e of historyMatches(data)){
   if(e.mode!==(leagueMode?'league':'cup'))continue
   const r=e.result,i=r.teams.indexOf(recordId)
   if(i<0)continue
   const row=rows.get(e.edition)||{edition:e.edition,w:0,d:0,l:0,for:0,against:0}
   const a=r.score[i],b=r.score[1-i]
   row[a>b?'w':a<b?'l':'d']++
   row.for+=a;row.against+=b;rows.set(e.edition,row)
  }
  return [...rows.values()].sort((a,b)=>b.edition-a.edition)
 },[data,recordId,leagueMode])
 return <><Heading title="Almanaque" icon={Book} sub={(leagueMode?'Liga Tera • Todas as séries':'Copa tradicional')+' • Apenas partidas oficiais com dados salvos'}/>
 {!biggest?<Panel><Empty title="Os recordes começam em campo" action={<Btn gold onClick={go}>{leagueMode?'Ver a rodada':'Ir ao campeonato'}</Btn>}>O primeiro jogo oficial abre as marcas e a corrida pela Bola de Ouro.</Empty></Panel>:<>
 <section className="cv-archive"><TeamCrest team={teamOf(clubs,biggest.a)} size={68}/><div><small>Placar recorde</small><strong>{biggest.x} × {biggest.y}</strong><small>{club(biggest.a)} · {club(biggest.b)}</small></div><TeamCrest team={teamOf(clubs,biggest.b)} size={68}/></section>
 <div className="plates">{[['Maior artilheiro',scorer,scorer?.g],['Rei das assistências',assist,assist?.a],['Clube com mais vitórias',null,wins.w,wins.id],['Clube com mais gols',null,attack.g,attack.id]].map(([label,row,v,id])=>{
  const who=v>0&&row&&athleteOf(clubs,row),team=who?who.team:teamOf(clubs,id||row?.team)
  return <article key={label} style={{'--club':team?.color}}>{who?<PlayerFoil team={who.team} p={who.p} pos={who.p.pos}/>:<TeamCrest team={v?team:null} size={104}/>}<div><b>{v||0}</b><strong>{v?row?.name||team?.name:'Em aberto'}</strong><small>{label}</small></div></article>})}</div>
 <section className="gold-season"><header><h3>Bola de Ouro</h3><select className={cls.input} aria-label="Edição do prêmio" value={edition} onChange={e=>Choose(e.target.value)}>{available.map(x=><option value={x} key={x}>{leagueMode?'Temporada ':'Edição #'}{x}</option>)}</select><span>{finished?'Resultado final':'Disputa em andamento'}</span></header>
 <GoldenBall season={seasons.get(edition)} clubs={clubs} finished={finished}/></section>
 <div className="quick-path club-tabs" aria-label="Arquivo">{['Campanhas','Gols por edição','Sequências','Temporada a temporada','Rivalidades'].map((l,i)=><button type="button" key={l} aria-pressed={view===i} onClick={()=>View(i)}>{l}</button>)}</div>
 {view===0&& <section className="df-archive"><label>Campanhas por clube<select className={cls.input} value={recordId} onChange={e=>RecordClub(e.target.value)}>
 {clubs.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <SeasonGraph rows={campaigns}/>
 {campaigns.length?<div className="df-scroll" tabIndex={0}><table><caption>Resultados antes dos pênaltis</caption>
 <thead><tr>{['Edição','V','E','D','Gols','Saldo'].map(h=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{campaigns.map(c=><tr key={c.edition}><th>{c.edition}</th><td>{c.w}</td><td>{c.d}</td><td>{c.l}</td><td>{c.for} × {c.against}</td><td>{c.for-c.against}</td></tr>)}</tbody></table></div>:<p>Sem jogos oficiais deste clube no arquivo.</p>}</section>}
 {view===1&&<><EditionDuel {...{data,leagueMode,available}}/><SeasonRecords {...{data,clubs,leagueMode}}/></>}
 {view===2&&<Streaks {...{data,clubs,leagueMode}}/>}{view===3&&<ClubSeasons {...{data,clubs,leagueMode}}/>}
 {view===4&&<section className="archive-tab"><p>A partir do segundo confronto, jogos apertados e vitórias dos dois lados aumentam a rivalidade.</p>
 {!rivals.length&&<p className="text-sm text-slate-300">Aguardando o segundo encontro entre dois clubes.</p>}
 {rivals.slice(0,6).map(r=>{
  const left=teamOf(clubs,r.a),right=teamOf(clubs,r.b);
  return <section className="duel-history" key={r.a+'|'+r.b}>
   <small>{classic(r.a,r.b)?'Clássico oficial · ':''}{qtd(r.games,'jogo','jogos')} · {r.close} com diferença de até um gol</small>
   <div>{[left,null,right].map((team,i)=><div key={i}>
    {team&&<TeamCrest team={team} size={38}/>}
    <b>{[club(r.a),'Empates',club(r.b)][i]}</b><strong>{[r.wins,r.draws,r.losses][i]}</strong>
    {i!==1&&<small>{[r.wins,0,r.losses][i]===1?'vitória':'vitórias'}</small>}
   </div>)}</div>
   <div aria-hidden="true">{[r.wins,r.draws,r.losses].map((n,i)=><i key={i} style={{flex:n,background:[left?.color||'#55bbff','#8392a7',right?.color||'#ffa868'][i]}}/>)}</div>
  </section>
 })}</section>}</>}</>
}

function DuelBalance({entries,club,names,flip}){
 const totals=useMemo(()=>{
  const counts=[0,0,0]
  let gf=0,ga=0
  for(const {result:r} of entries){
   const i=r.teams.indexOf(club),a=r.score[i],b=r.score[1-i]
   counts[a>b?0:a===b?1:2]++;gf+=a;ga+=b
  }
  return {counts,gf,ga}
 },[entries,club])
 if(!entries.length)return <p>Sem partidas neste recorte. Ajuste os filtros.</p>
 return <section className="v-balance" aria-live="polite">
 <header><b>{names.find(([id])=>id===club)?.[1]}</b><span>{qtd(totals.gf,'gol a favor','gols a favor')} · {totals.ga} contra</span>
 {flip&&<button type="button" onClick={flip}>Inverter confronto ⇄</button>}</header>
 <div aria-hidden="true">{totals.counts.map((n,i)=><i key={i} style={{flex:n}}/>)}</div>
 <footer>{['Vitórias','Empates','Derrotas'].map((l,i)=><span key={l}>{l} <b>{totals.counts[i]}</b></span>)}</footer></section>
}

function MatchHistory({data,initial,go}){const [preferences]=useState(()=>localOption('history-'+initial,{}));const [round,Round]=useState(preferences.round||'');const [season,Season]=useState(preferences.season||''),[division,Division]=useState(preferences.division||''),[special,Special]=useState(preferences.special||''),[filter,F]=useState(preferences.filter||initial),[query,Q]=useState(preferences.query||''),[open,O]=useState(null),[page,P]=useState(0);useEffect(()=>{saveOption('history-'+initial,{round,season,division,special,filter,query})},[round,season,division,special,filter,query,initial]);const all=useMemo(()=>historyMatches(data),[data]);const clubName=(r,i)=>reportNames(r)?.[i]||teamOf(data.teams,r.teams[i])?.name||teamOf(data.league?.clubs||[],r.teams[i])?.name||r.teams[i];const context=e=>e.mode==='league'?'Liga • Temporada '+e.edition+' • Série '+e.div:e.mode==='cup'?'Copa • Edição #'+e.edition:'Amistoso';const rounds=useMemo(()=>[...new Set(all.filter(e=>(filter==='all'||e.mode===filter)&&(!season||String(e.edition)===season)&&(!division||division===e.div)).map(e=>e.result.stage))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true})),[all,filter,season,division]);const editions=useMemo(()=>[...new Set(all.filter(e=>e.mode===filter).map(e=>e.edition))].sort((a,b)=>b-a),[all,filter]);
 const searchCache=useMemo(()=>new WeakMap(),[all,data.teams,data.league?.clubs])
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const needle=normalize(query)
 const matches=e=>{
  if(!needle)return true
  if(!searchCache.has(e))searchCache.set(e,normalize([context(e),e.result.stage,clubName(e.result,0),clubName(e.result,1)].join(' ')))
  return searchCache.get(e).includes(needle)
 }
 const [savedPair,Duel]=useStoredFilter('confronto-'+initial+'-'+filter,['',''])
 const options=useMemo(()=>{
  const entries=new Map()
  for(const e of all)if(filter==="all"||filter===e.mode)for(const [i,id] of e.result.teams.entries())if(!entries.has(id))entries.set(id,clubName(e.result,i))
  return [...entries].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'pt-BR'))
 },[all,filter])
 const duel=useMemo(()=>[0,1].map(i=>options.some(([key])=>key===savedPair[i])?savedPair[i]:''),[options,savedPair])
 const filtered=useMemo(()=>all.filter(e=>duel.every(id=>!id||e.result.teams.includes(id))&&(!round||e.result.stage===round)&&(filter==='all'||filter===e.mode)&&(!season||String(e.edition)===season)&&(!division||e.div===division)&&(!special||(special==='pen'?e.result.pen:special==='draw'?e.result.score[0]===e.result.score[1]&&!e.result.pen:Math.abs(e.result.score[0]-e.result.score[1])>=3))&&matches(e)),[duel,all,round,filter,season,division,special,needle,searchCache]);const selected=open?.source===all?open.entry:null
 const [range,Range]=useState(0)
 const categories=['Todos','Sem gols','1 a 2 gols','3 a 4 gols','5 ou mais']
 const piles=useMemo(()=>{
 const groups=[filtered,[],[],[],[]]
 for(const e of filtered){const [x,y]=e.result.score,n=x+y;groups[n===0?1:n<=2?2:n<=4?3:4].push(e)}
 return groups
 },[filtered])
 const [order,Order]=useState('original')
 const ordered=useMemo(()=>order==='original'?piles[range]:[...piles[range]].sort((a,b)=>{
  const rank=e=>{const [x,y]=e.result.score;return order==='goals'?x+y:Math.abs(x-y)}
  return rank(b)-rank(a)
 }),[piles,range,order])
 const totals=useMemo(()=>ordered.reduce((v,{result:r})=>{
  v.goals+=r.score[0]+r.score[1]
  if(r.pen)v.pen++
  return v
 },{goals:0,pen:0}),[ordered])
 const clear=()=>{Range(0);Duel(["",""]);Order("original");Round("");Season("");Division("");Special("");F(initial);Q("");P(0)}
 const active=[range,...duel,round,season,division,special,filter!==initial,query,order!=='original'].filter(Boolean).length
 const hidden=[range,round,season,division,special,filter!==initial].filter(Boolean).length
 const clubOf=(e,i)=>teamOf(e.mode==='league'?data.league?.clubs||[]:data.teams,e.result.teams[i])
 const place=e=>context(e).replaceAll(' • ',', ')+(e.result.stage?', '+e.result.stage.replace('Série '+e.div+' • ','').replaceAll(' • ',', '):'')
 if(!all.length)return <><Heading icon={Clock} title="Histórico de Partidas"/><Panel><Empty icon={Clock} title="Nenhuma partida ainda" action={<Btn gold onClick={go}>Ir ao campeonato</Btn>}>Cada jogo concluído fica guardado aqui, com a ficha completa.</Empty></Panel></>
 return <><Heading icon={Clock} title="Histórico de Partidas"/>
 <div className="one-bar history-bar"><input type="search" aria-label="Buscar partida" value={query} placeholder="Clube, edição ou fase" onChange={e=>{Q(e.target.value);P(0);}}/>
 {duel.map((id,i)=><select key={i} aria-label={i?'Adversário':'Clube'} value={id} onChange={e=>{Duel(duel.map((v,j)=>i===j?e.target.value:v));P(0)}}>
 <option value="">{i?'Qualquer adversário':'Todos os clubes'}</option>{options.map(([key,name])=><option key={key} disabled={key===duel[1-i]} value={key}>{name}</option>)}</select>)}
 <select aria-label="Ordenar partidas" value={order} onChange={e=>{Order(e.target.value);P(0)}}><option value="original">Mais recentes</option><option value="goals">Mais gols</option><option value="margin">Maior diferença</option></select>
 <details className="filter-drawer" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}}><summary>Filtrar partidas{hidden?' ('+hidden+')':''}</summary><div tabIndex={-1}>
 <select aria-label="Competição" value={filter} onChange={e=>{F(e.target.value);P(0);Round("");Season('');Division('');}}><option value="all">Todas as competições</option><option value="cup">Copa tradicional</option><option value="league">Liga Tera</option><option value="friendly">Amistosos</option></select>
 {['cup','league'].includes(filter)&&<select aria-label="Temporada ou edição" value={season} onChange={e=>{Round("");Season(e.target.value);P(0);}}><option value="">{filter==='league'?'Todas as temporadas':'Todas as edições'}</option>{editions.map(x=><option key={x} value={x}>#{x}</option>)}</select>}
 {filter==='league'&&<select aria-label="Divisão" value={division} onChange={e=>{Round("");Division(e.target.value);P(0);}}><option value="">Todas as séries</option>{DIVS.map(k=><option key={k} value={k}>Série {k}</option>)}</select>}
 {filter!=='friendly'&&<select aria-label="Rodada ou fase" value={round} onChange={e=>{Round(e.target.value);P(0)}}><option value="">Todas as rodadas e fases</option>{rounds.map(x=><option key={x}>{x}</option>)}</select>}
 <select aria-label="Total de gols" value={range} onChange={e=>{Range(+e.target.value);P(0)}}>{categories.map((l,i)=><option key={l} value={i}>{i?l:'Qualquer total de gols'} ({piles[i].length})</option>)}</select>
 <select aria-label="Tipo de placar" value={special} onChange={e=>{Special(e.target.value);P(0);}}><option value="">Todos os placares</option><option value="draw">Empates</option><option value="pen">Pênaltis</option><option value="big">Goleadas, 3 ou mais de diferença</option></select></div></details></div>
 <p className="history-numbers history-line"><b>{qtd(ordered.length,'jogo','jogos')}</b><span>{qtd(totals.goals,'gol','gols')}</span>{ordered.length>0&&<span>{(totals.goals/ordered.length).toFixed(2).replace('.',',')} por jogo</span>}{totals.pen>0&&<span>{qtd(totals.pen,'decisão por pênaltis','decisões por pênaltis')}</span>}{active>0&&<button type="button" onClick={clear}>Limpar {active} {active===1?'filtro':'filtros'}</button>}</p>
 {duel.some(Boolean)&&ordered.length>0&&<DuelBalance entries={ordered} club={duel[0]||duel[1]} names={options} flip={duel.every(Boolean)?()=>Duel([duel[1],duel[0]]):null}/>}
 <section className="results-list" aria-label="Partidas">{ordered.slice(page*10,(page+1)*10).map((e,i,part)=>{const r=e.result,ts=[clubOf(e,0),clubOf(e,1)],w=winner(r),heading=place(e)
  return <React.Fragment key={r.id}>{(!i||place(part[i-1])!==heading)&&<h4>{heading}</h4>}
  <button type="button" onClick={()=>O({entry:e,source:all})} className="history-game" data-stage={/semi/i.test(r.stage||'')?'semi':/\bfinal\b/i.test(r.stage||'')&&!/quartas|oitavas/i.test(r.stage)?'final':undefined} style={{'--home-tint':ts[0]?.color||'#35508f','--away-tint':ts[1]?.color||'#35508f'}} aria-label={clubName(r,0)+' '+r.score.join(' a ')+' '+clubName(r,1)+'. Ver súmula'}>
  {[0,1].map(k=>{const goals=(r.events||[]).filter(x=>x.type==='goal'&&x.side===k),by=new Map();for(const g of goals)by.set(g.name,[...(by.get(g.name)||[]),minuteLabel(g)])
   const top=[...by].sort((a,b)=>b[1].length-a[1].length)[0],who=top&&(ts[k]?.players.find(p=>p.name===top[0])||{id:top[0],name:top[0],pos:'ATA'})
   return <div key={k} data-lost={!!w&&w!==r.teams[k]}>{who&&ts[k]?<Face p={who} team={ts[k]} size={46}/>:<span className="face-gap"/>}
    <span><b>{clubName(r,k)}</b><small>{[...by].map(([n,m])=>n+' '+m.join(', ')).join(' · ')}</small></span><TeamCrest team={ts[k]} size={48}/></div>})}
  <strong>{r.score[0]}<i>×</i>{r.score[1]}<small>{r.pen?'Pênaltis '+r.pen.join(' × '):'Ver súmula'}</small></strong></button></React.Fragment>})}
 {!ordered.length&&<Empty icon={Clock} title="Nenhum resultado" action={<Btn onClick={clear}>Mostrar todas as partidas</Btn>}>Nenhuma partida combina com estes filtros.</Empty>}
 {ordered.length>10&&<div className="list-bar list-end"><Btn disabled={page===0} onClick={()=>{P(x=>x-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick index={page} pages={Math.max(1,Math.ceil(ordered.length/10))} setPage={P}/><Btn disabled={(page+1)*10>=ordered.length} onClick={()=>{P(x=>x+1);window.scrollTo(0,0)}}>Próxima</Btn></div>}</section>
 {ordered.length>0&&<details className="history-extra"><summary>Gols por partida e retrospecto</summary><GoalMix games={ordered} title="Gols por partida" names={g=>clubName(g.result,0)+' × '+clubName(g.result,1)} open={entry=>O({entry,source:all})}/><LazyMeetings key={filter} entries={ordered}/></details>}
 {selected&&<Modal title={context(selected)+' • '+(selected.result.stage||'Partida').replace('Série '+selected.div+' • ','')} onClose={()=>O(null)}><Stadium team={selected.result.teamSnapshot?.[0]||teamOf(selected.mode==='league'?data.league?.clubs||[]:data.teams,selected.result.teams[0])}/><div className="mb-4 text-center"><div className="text-lg font-black">{clubName(selected.result,0)} × {clubName(selected.result,1)}</div><div className="tera-digits text-5xl">{selected.result.score.join(' : ')}</div>{selected.result.pen&&<p className="text-amber-300">Pênaltis {selected.result.pen.join(' × ')}</p>}</div>{selected.result.date&&<p className="text-center text-sm">{new Date(selected.result.date).toLocaleDateString("pt-BR")}</p>}<div className="quick-path">{['Resumo','Notas','Lances'].map((v,i)=><button key={v} onClick={e=>e.currentTarget.closest('[role=dialog]').querySelector(['.summary-start','.report-grid','.report-events'][i])?.scrollIntoView({block:'center'})}>{v}</button>)}</div><div className="summary-start"/><ArchiveReplay key={selected.result.id} r={selected.result} names={[clubName(selected.result,0),clubName(selected.result,1)]}/><ScoreLine r={selected.result}/><MatchDigest r={selected.result} plain/><ResultDetails r={selected.result} teams={selected.mode==='league'?data.league?.clubs||[]:data.teams}/>{selected.result.penalties?.length>0&&<div className="my-3 rounded border border-zinc-700 p-3"><b>Disputa de pênaltis</b>{selected.result.penalties.map((p,i)=><div key={i} className="text-xs py-1">{p.name} • {p.success?'GOL':p.outcome==='save'?'DEFESA':'ERROU'} • {p.score.join('×')}</div>)}</div>}<h3 className="report-events mt-4 font-bold">Lances registrados</h3><div className="max-h-64 overflow-auto">{(selected.result.events||[]).map((e,i)=><div key={i} className="border-b border-zinc-800 py-2 text-xs">{minuteLabel(e)} • {fullCommentary(e.text,selected.result.teams.map((id,i)=>({id,name:clubName(selected.result,i)})))}</div>)}</div></Modal>}</>;}

function ClubSeasons({data,clubs,leagueMode}){
 const [id,Pick]=useState(''),club=teamOf(clubs,id)||clubs[0];
 const history=useMemo(()=>historyMatches(data).filter(g=>g.mode===(leagueMode?'league':'cup')),[data,leagueMode]);
 if(!club)return null;
 const byYear=new Map();
 for(const {edition,result:r} of history){
  const i=r.teams.indexOf(club.id);if(i<0)continue;
  const v=byYear.get(edition)||[0,0,0,0];v[3]+=r.score[1-i];v[0]++;v[1]+=r.score[i];v[2]+=winner(r)===club.id;byYear.set(edition,v)
 }
 return <section className="archive-tab">
 <select className={cls.input} aria-label="Campanhas do clube" value={club.id} onChange={e=>Pick(e.target.value)}>{clubs.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
 {byYear.size>0&&<div className="campaign-table"><table><thead><tr>{['Temporada','Jogos','Vitórias','Gols','Sofridos','Saldo','Vitórias %'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{[...byYear].sort((a,b)=>b[0]-a[0]).map(([yr,[n,g,v,ga]])=><tr key={yr}><th>{yr}</th><td>{n}</td><td>{v}</td><td>{g}</td><td>{ga}</td><td>{g-ga}</td><td>{Math.round(v*100/n)}%</td></tr>)}</tbody></table></div>}
 {!byYear.size?'Sem jogos registrados para este clube.':<Trends title="Gols por jogo" rows={[...byYear].sort((a,b)=>b[0]-a[0]).map(([yr,[n,g,v]])=>{
 const p=leagueMode&&data.league?.archive.find(a=>a.season===yr)?.changes?.[club.id];
 return [(leagueMode?'T':'#')+yr,g/n,(p?p.rank+'º da '+p.from+' · ':'')+v+' vitórias em '+n]})}/>}</section>
}

function LazyMeetings({entries}){
 const [expanded,Expand]=useState(false)
 if(entries.length<1520||expanded)return <HeadToHead entries={entries}/>
 return <button className="ct-link" onClick={()=>Expand(true)}>Carregar confrontos diretos · {qtd(entries.length,'jogo','jogos')}</button>
}

function HeadToHead({entries}){
 const [key,Pick]=useState('');
 const pairs=useMemo(()=>{
 const out=new Map();
 for(const {result:r} of entries){
 const ids=[...r.teams].sort(),k=ids.join('|');
 if(!out.has(k))out.set(k,{title:ids.map(id=>reportNames(r)?.[r.teams.indexOf(id)]||id).join(' × '),wins:[0,0,0],goals:[0,0],clean:[0,0],recent:[],count:0});
 const d=out.get(k),w=winner(r);d.wins[w===ids[0]?0:w===ids[1]?2:1]++;
 d.count++;ids.forEach((id,j)=>{const pos=r.teams.indexOf(id);d.goals[j]+=r.score[pos];if(!r.score[1-pos])d.clean[j]++})
 d.recent.push({score:(r.teams[0]===ids[0]?r.score:[...r.score].reverse()).join('–')+(r.pen?' pen.':''),stage:r.stage,date:r.date})
 }
 return [...out.entries()].sort((a,b)=>b[1].count-a[1].count)
 },[entries]);
 const pair=pairs.find(x=>x[0]===key)||pairs[0];if(!pair)return null;
 const d=pair[1];
 return <details className="ct-box"><summary>Retrospecto dos confrontos</summary>
 <select aria-label="Duelo" className={cls.input} value={pair[0]} onChange={e=>Pick(e.target.value)}>{pairs.map(([id,x])=><option key={id} value={id}>{x.title}</option>)}</select>
 <div className="ct-row">{d.wins.map((v,i)=><div key={i}>{i===1?'Empates':'Vitórias do '+(i===0?'primeiro':'segundo')}<b>{v}</b></div>)}</div>
 <p className="read-tactic">Gols · {d.goals.join(" × ")} · Jogos sem sofrer gol · {d.clean.join(" × ")}</p><small>Vitórias incluem as decisões por pênaltis. Placares na ordem acima.</small>{[...d.recent].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,8).map((r,i)=><p key={i}>{r.date&&new Date(r.date).toLocaleDateString('pt-BR')} · {r.stage} · {r.score}</p>)}</details>
}

function SavedClip({clip}){
 const [frame,Frame]=useState(null),last=clip.data?25:clip.length-1
 const ref=useRef(null),[play,Play]=useState(0)
 useEffect(()=>{if(play)return goalPath(ref.current,clip,frame)},[play,clip,frame])
 return <><button className="play-goal" onClick={()=>{Frame(null);Play(n=>n+1)}}>Rever lance</button>
 {play>0&&<canvas className="w-full max-w-xl" width="1000" height="550" ref={ref} aria-label="Replay salvo"/>}
 {play>0&&<div className="clip-nav">
 <button disabled={frame===0} onClick={()=>Frame(Math.max(0,(frame??last)-1))}>‹ Anterior</button>
 <input aria-label="Quadro da súmula" type="range" min="0" max={last} value={frame??0} onChange={e=>Frame(+e.target.value)}/>
 <span>{frame==null?'Automático':(frame+1)+' / '+(last+1)}</span>
 <button disabled={frame===last} onClick={()=>Frame(Math.min(last,(frame??-1)+1))}>Próximo ›</button>
 </div>}</>
}

function HonourBoard({history,league,teams}){
 const clubs=[...new Map([...(league?.clubs||[]),...teams].map(x=>[x.id,x])).values()];
 const [scope,Scope]=useState('')
 const list=clubs.map(t=>{
  const medals=history.filter(h=>h.championId?h.championId===t.id:h.champion===t.name).map(h=>'Copa #'+h.edition);
  for(const a of league?.archive||[])for(const d of DIVS)if(a.champions?.[d]===t.id)medals.push('Série '+d+' · T'+a.season);
  return {t,medals:medals.filter(m=>!scope||m.startsWith(scope))};
 }).filter(z=>z.medals.length).sort((a,b)=>b.medals.length-a.medals.length);
 if(!history.length&&!league?.archive?.length)return null
 return <details className="ct-box"><summary>Ranking de títulos · Copa e todas as séries</summary>
 <label>Competição do ranking<select className={cls.input} value={scope} onChange={e=>Scope(e.target.value)}>
 <option value="">Todas as competições</option><option value="Copa">Copa</option>
 {DIVS.map(d=><option key={d}>Série {d}</option>)}</select></label>
 <p role="status">{list.length?list.length+' campeões · '+list.reduce((a,r)=>a+r.medals.length,0)+' títulos':'Sem campeão registrado nesta competição.'}</p>
 {list.map(({t,medals},i)=><div className="medals" key={t.id}><TeamCrest team={t} size={38}/><div><b>{list.findIndex(row=>row.medals.length===medals.length)+1}º · {t.name}</b><p>{medals.join(' / ')}</p></div><strong>{medals.length}</strong></div>)}</details>
}

function SeasonRecords({data,clubs,leagueMode}){
 const [metric,Metric]=useState('avg'),[limit,Limit]=useState(10);
 const rows=useMemo(()=>{
  const seasons=new Map();
  for(const e of historyMatches(data)){
   if(e.mode!==(leagueMode?'league':'cup'))continue;
   const r=e.result,v=seasons.get(e.edition)||{n:0,g:0,max:0};
   v.n++;v.g+=r.score[0]+r.score[1];
   const diff=Math.abs(r.score[0]-r.score[1]);
   if(!v.record||diff>v.max){v.max=diff;v.id=winner(r);v.record=r}
   seasons.set(e.edition,v);
  }
  return [...seasons].sort((a,b)=>b[0]-a[0]);
 },[data,leagueMode]);
 if(!rows.length)return null;
 const newest=rows[0][1],previousMax=rows.slice(1).reduce((max,[,v])=>Math.max(max,v.max),0);
 const delta=rows.length>1?rows[0][1].g/rows[0][1].n-rows[1][1].g/rows[1][1].n:null;
 const value=v=>metric==='avg'?v.g/v.n:metric==='max'?v.max:v.g;
 const high=rows.reduce((m,[,v])=>Math.max(m,value(v)),1);
 return <section className="archive-tab"><h3>Gols e goleadas por {leagueMode?'temporada':'edição'}</h3>
 {delta!=null&&newest.max>previousMax&&<p className="text-amber-300">Nova maior goleada entre as edições salvas · {teamOf(clubs,newest.id)?.name||newest.id} venceu por {qtd(newest.max,'gol de diferença','gols de diferença')} (antes, {previousMax}).</p>}
 {delta!=null&&<p>Variação na média mais recente · {delta>0?'+':''}{delta.toFixed(2)} gol por jogo</p>}
 <select className={cls.input} value={metric} aria-label="Indicador por edição" onChange={e=>Metric(e.target.value)}><option value="avg">Gols por jogo</option><option value="total">Total de gols</option><option value="max">Maior diferença</option></select>
 {rows.slice(0,limit).map(([n,v])=><div className="my-3" key={n}><b>#{n} · {value(v).toFixed(metric==='avg'?2:0)}</b> · {qtd(v.n,'jogo','jogos')}
 <progress aria-label={'Edição '+n} className="block w-full accent-teal-300" value={value(v)} max={high}/>
 <MatchLink r={v.record} teams={clubs} label={'Maior diferença · '+v.record.teams.map(id=>teamOf(clubs,id)?.name||id).join(' × ')+' · '+v.record.score.join('–')}/></div>)}
 {limit<rows.length&&<Btn onClick={()=>Limit(limit+10)}>Mais edições</Btn>}</section>
}

function TitleTimeline({history,league,teams}){
 const [div,Choose]=useState(''),[i,Select]=useState(0);
 const rows=(div?(league?.archive||[]).map(a=>({edition:a.season,championId:a.champions?.[div],champion:teamOf(league.clubs,a.champions?.[div])?.name,runner:teamOf(league.clubs,a.ranked?.[div]?.[1]?.id)?.name})):history).slice().sort((a,b)=>b.edition-a.edition);
 const index=Math.min(i,rows.length-1),h=rows[index],team=h&&teamOf(div?league.clubs:teams,h.championId);
 let streak=h?.championId?1:0;
 while(streak&&rows[index+streak]?.championId===h.championId&&Number(rows[index+streak].edition)===Number(h.edition)-streak)streak++;
 return <details className="ct-box"><summary>Linha do tempo dos campeões</summary>
 <div className="quick-path">{['',...DIVS].map(v=><button aria-pressed={div===v} key={v} onClick={()=>{Choose(v);Select(0)}}>{v?'Série '+v:'Copa'}</button>)}</div>
 {h?<><select className={cls.input} aria-label="Ano esportivo" value={index} onChange={e=>Select(+e.target.value)}>{rows.map((r,j)=><option key={j} value={j}>{div?'Temporada':'Edição'} #{r.edition} · {r.champion}</option>)}</select>
 <div className="medals">{team&&<TeamCrest team={team} size={58}/>}<div><b>{h.champion}</b>{h.runner&&<p>Vice · {h.runner}</p>}{h.star&&<p>Craque · {h.star}</p>}</div></div>
 {streak>1?<p className="text-amber-300 font-bold">{streak} títulos consecutivos · #{Number(h.edition)-streak+1} a #{h.edition}</p>:rows[index+1]&&<p>Campeão anterior · {rows[index+1].champion}</p>}
 <div className="quick-path"><Btn disabled={index>=rows.length-1} onClick={()=>Select(index+1)}>← Anterior</Btn><Btn disabled={!index} onClick={()=>Select(index-1)}>Mais recente →</Btn></div></>:<p>Aguardando o primeiro campeão desta competição.</p>}</details>
}

function ArchiveReplay({r,names}){
 const [open,Open]=useState(false),[playing,Play]=useState(false),[i,Go]=useState(0),[speed,SpeedUp]=useState(1);
 const steps=useMemo(()=>{
  const score=[0,0];
  const rows=(r.events||[]).map(e=>{
   if(e.type==='goal'&&(e.side===0||e.side===1))score[e.side]++;
   return {...e,score:[...score],clock:minuteLabel(e)};
  });
  const valid=score.every((v,j)=>v===r.score[j]);
  if(!valid)for(const e of rows)e.score=null;
  for(const p of r.penalties||[])rows.push({type:'pen',side:p.side,clock:'Pên. '+p.round,score:r.score,pen:p.score,text:p.name+(p.success?' converte a cobrança.':p.outcome==='save'?' para em '+p.keeper+'.':p.outcome==='over'?' isola por cima do gol.':' manda para fora.')});
  if(rows.length)rows.push({type:'end',clock:'Fim',score:r.score,pen:r.pen,text:r.extraTimePlayed?'Fim de jogo, decidido depois da prorrogação.':'Fim de jogo.'});
  return rows;
 },[r]);
 const e=steps[i],last=i===steps.length-1;
 useEffect(()=>{
  if(!playing||last)return;
  const timer=setTimeout(()=>Go(i+1),(e.type==='goal'||e.type==='pen'?3300:2250)/speed);
  return()=>clearTimeout(timer);
 },[playing,i,e,last,speed]);
 if(!steps.length)return <p className="ct-box">Esta súmula não contém lances para rever.</p>;
 const path=e.path||((e.to&&e.target)?[e.to.x,e.to.y,e.target.x,e.target.y]:null);
 const seek=n=>{Play(false);Go(n)};
 return <section className="archive-box">
 <button type="button" className="ct-link" aria-expanded={open} onClick={()=>{Open(!open);Play(false)}}>{open?'Fechar replay':'Rever partida'} · {qtd(steps.length-1,'lance registrado','lances registrados')}</button>
 {open&&<div className="recap">
 <div className="replay-board"><b>{names[0]}</b><strong>{e.score?e.score.join(' × '):'—'}{e.pen&&<small>Pênaltis {e.pen.join(' × ')}</small>}</strong><b>{names[1]}</b></div>
 <div className="ft-wire" aria-label="Gols e pênaltis">{steps.map((v,n)=>['goal','pen'].includes(v.type)&&<button key={n} type="button" aria-pressed={n===i} onClick={()=>seek(n)}>{v.clock} · {v.type==='goal'?'Gol':'Pênalti'}</button>)}</div>
 {steps.some(x=>Number.isFinite(x.xG))&&<div className="ft-seek">
 <label>Ir à finalização<select className={cls.input} value={Number.isFinite(e.xG)?String(i):''} onChange={ev=>ev.target.value!==''&&seek(+ev.target.value)}>
 <option value="">Selecione um chute</option>
 {steps.map((x,j)=>Number.isFinite(x.xG)&&<option key={j} value={j}>{x.clock} · {names[x.side]} · {Math.round(100*x.xG)}%{x.type==='goal'?' · Gol':''}</option>)}</select></label>
 <button type="button" onClick={()=>seek(steps.reduce((best,x,j)=>(x.xG??-1)>(steps[best].xG??-1)?j:best,0))}>Maior chance</button></div>}
 <p className="replay-caption"><strong>{e.clock}</strong> {e.text}</p>
 {(e.reason||explainPlay(e)||e.xG!=null)&&<p className="read-tactic">{e.reason||explainPlay(e)} {e.xG!=null&&('xG estimado · '+e.xG.toFixed(2).replace('.',','))}</p>}
 {Array.isArray(path)&&path.length===4&&path.every(Number.isFinite)&&<svg key={i} className="shot-map" viewBox="0 0 500 160" role="img" aria-label="Esquema do chute, da origem ao destino registrados">
 <rect x="5" y="5" width="490" height="150" rx="3"/><path d="M250 5V155M5 38H83V122H5M495 38H417V122H495"/><circle cx="250" cy="80" r="30"/>
 <path strokeDasharray="5 4" d={'M'+(5+4.9*path[0])+' '+(5+1.5*path[1])+' L'+(5+4.9*path[2])+' '+(5+1.5*path[3])} style={{stroke:'#ffce68',strokeWidth:3}}/>
 <circle cx={5+4.9*path[0]} cy={5+1.5*path[1]} r="6" style={{fill:e.side?'#ff848b':'#5dd7ff'}}/>
 <circle cx={5+4.9*path[2]} cy={5+1.5*path[3]} r="5" style={{fill:'white'}}/>
 </svg>}
 <div className="moment-strip" aria-label="Destaques da súmula">{steps.map((x,j)=>{
 const label=({goal:'⚽ Gol',save:'Defesa',yellow:'🟨 Amarelo',red:'🟥 Vermelho'})[x.type]||(x.card?'Cartão':'')
 return label?<button key={j} type="button" title={x.text} aria-pressed={i===j} onClick={()=>seek(j)}>{x.clock} · {label}</button>:null
 })}</div>
 <input type="range" aria-label="Posição no replay" min="0" max={steps.length-1} value={i} onChange={ev=>seek(+ev.target.value)}/>
 <div className="recap-actions">
 <Btn disabled={!i} onClick={()=>seek(i-1)}>Anterior</Btn>
 <Btn gold onClick={()=>{if(last)Go(0);Play(last||!playing)}}>{last?'Reiniciar':playing?'Pausar':'Reproduzir'}</Btn>
 <Btn disabled={last} onClick={()=>seek(i+1)}>Seguinte</Btn>
 <select value={speed} aria-label="Velocidade do replay" onChange={ev=>SpeedUp(+ev.target.value)}>{[.5,1,2,4].map(x=><option key={x} value={x}>{x}×</option>)}</select>
 </div>
 <select className={cls.input} aria-label="Ir ao lance" value={i} onChange={ev=>seek(+ev.target.value)}>{steps.map((q,j)=><option key={j} value={j}>{q.clock} · {q.text}</option>)}</select>
 <small>Replay da súmula · sem simular outra partida. O mapa aparece em chutes com coordenadas salvas.</small>
 </div>}
 </section>
}

function ClubHonors({history,league,teams,id,Select}){
 const clubs=[...new Map([...teams,...(league?.clubs||[])].map(t=>[t.id,t.name])).entries()]
 const titles=history.filter(h=>h.championId?h.championId===id:h.champion===teamOf(teams,id)?.name).map(h=>'Copa #'+h.edition)
 for(const a of league?.archive||[])for(const d of DIVS)if(a.champions?.[d]===id)titles.push('Série '+d+' · Temporada '+a.season)
 return <section className="ct-box"><select className={cls.input} aria-label="Conquistas por clube" value={id} onChange={e=>Select(e.target.value)}><option value="">Consultar conquistas por clube</option>{clubs.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 {id&&<p className="trade-note">{titles.length?qtd(titles.length,'título','títulos')+' · '+titles.join(' / '):'Nenhum título registrado.'}</p>}</section>
}

function EditionDuel({data,leagueMode,available}){
 const [a,A]=useState(''),[b,B]=useState('')
 const totals=useMemo(()=>{
  const map=new Map()
  for(const item of historyMatches(data)){
   if(item.mode!==(leagueMode?'league':'cup'))continue
   const v=map.get(item.edition)||{games:0,goals:0,draw:0,pen:0},[x,y]=item.result.score
   v.games++;v.goals+=x+y;v.draw+=Number(x===y);v.pen+=Number(!!item.result.pen);map.set(item.edition,v)
  }
  return map
 },[data,leagueMode])
 if(!available.length)return null
 const left=available.find(x=>String(x)===a)??available[0],right=available.find(x=>String(x)===b&&x!==left)??available.find(x=>x!==left)
 const peak=Math.max(1,...Array.from(totals.values(),s=>s.goals/s.games))
 return <><section className="v-seasons"><header><b>Gols por jogo</b><span>Inclui edições em andamento</span></header>
 <div>{available.map(id=>{
  const v=totals.get(id)
  if(!v)return null
  const rate=v.goals/v.games
  return <button type="button" key={id} aria-pressed={left===id} onClick={()=>{if(id===right)B(String(left));A(String(id))}}>
  <span>#{id}</span><meter aria-label={'Média da edição '+id} value={rate} max={peak}/><b>{rate.toFixed(2)}</b><small>{qtd(v.games,'jogo','jogos')}</small></button>
 })}</div></section>
 {available.length>1?<details className="ct-box"><summary>Comparar edições</summary><div className="duel">{[left,right].map((id,i)=>{
  const v=totals.get(id)
  return <div key={i}><select className={cls.input} aria-label={'Comparar edição '+(i+1)} value={id} onChange={e=>{if(!i&&e.target.value===String(right))B(String(left));(i?B:A)(e.target.value)}}>{available.map(x=><option key={x} disabled={!!i&&x===left} value={x}>{leagueMode?'Temporada ':'Copa #'}{x}</option>)}</select>
  {v&&<><p>{qtd(v.games,'partida','partidas')} · {qtd(v.goals,'gol','gols')}</p><strong>{(v.goals/v.games).toFixed(2)} gols por jogo</strong><p>{qtd(v.draw,'empate','empates')} · {qtd(v.pen,'decisão por pênaltis','decisões por pênaltis')}</p></>}</div>
 })}</div></details>:<p className="trade-note">A comparação fica disponível após jogos em duas edições.</p>}</>
}

return { TrophyRoom, SeasonGraph, Hall, GoldenBall, Records, DuelBalance, MatchHistory, ClubSeasons, LazyMeetings, HeadToHead, SavedClip, HonourBoard, SeasonRecords, TitleTimeline, ArchiveReplay, ClubHonors, EditionDuel }
}

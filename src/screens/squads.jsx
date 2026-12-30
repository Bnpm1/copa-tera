import {playingStyle,styleNotes} from '../../lab/personality.mjs'
import {skills} from '../../lab/continuous.mjs'
import React from "react"
import {brighten} from '../../tv/public/pitch.js'
import {useState,useEffect,useMemo,useRef} from 'react'
import {Play,X,Plus,Check} from 'lucide-react'
import {Trophy,Users,Goal,Shuffle} from '../Icons.jsx'

export function createScreens({
  fieldPositions, PitchBase, screenPos, PitchName, derivedAttrs, withDetails, duelTones,
  TeamCrest, trait, PlayerFoil, qtd, cardStats, Panel, ability, leftFoot, useDesktop,
  useStoredFilter, SECTOR, Btn, PagePick, Heading, cls, SKILL_NAMES, Stand, Empty,
  aggregate, teamOf, dec, DIVS, athleteOf, RowFace, UnitStats, mentality,
  tacticalLineup, plans, lineupCoordinates, TACTICS, SquadLabel, squadNo, POSTERS,
  originalShirt, validTeam, CrestRow, avg, Stadium, Kit, isOfficial, venue, LineupBoard,
  Trial, Registration, strength, Face, POS, uid, Modal, DETAIL_GROUPS, DETAIL_KEYS,
  OVR_WEIGHTS, swapPlayers, TradeEffect, MARKET_ORDER
}) {
function TacticalPitch({team,onPlayer}){const ps=fieldPositions(team),box=useRef(null),[wide,Wide]=useState(520);useEffect(()=>{const o=new ResizeObserver(([e])=>e.contentRect.width&&Wide(e.contentRect.width));o.observe(box.current);return()=>o.disconnect()},[]);const mini=wide<420,size=mini?44:Math.min(30,Math.max(14,Math.ceil(12500/wide)));return <div ref={box} className="lineup-field overflow-x-auto rounded-xl border border-emerald-900"><PitchBase>{Object.values(ps).map(({x,y,player:p,slot})=>{const q=screenPos({x,y});return <g key={p.id} transform={`translate(${q.x} ${q.y})`} role="button" aria-label={p.name+' · '+p.pos} tabIndex={0} onClick={()=>onPlayer(p,team)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onPlayer(p,team)}}} style={{cursor:'pointer'}}><circle r={size+10} fill="#111827" stroke="#fbbf24" strokeWidth="2"/>{mini?<text y={size*.35} textAnchor="middle" fill="white" fontSize={size} fontWeight="900">{slot||p.pos}</text>:<><text y={-size*.1} textAnchor="middle" fill="#fbbf24" fontSize={size} fontWeight="900">{p.ovr}</text><text y={size*.85} textAnchor="middle" fill="white" fontSize={size*.8} fontWeight="700">{slot||p.pos}</text><PitchName name={p.name} size={size}/></>}<title>{p.name}</title></g>})}</PitchBase></div>}

function GrowthPlot({p}){
 const rows=[...(p.development||[])].reverse().filter(x=>Number.isFinite(x.ovr));
 if(!rows.length)return <div className="plot-empty">O gráfico de evolução aparece após o primeiro jogo do atleta.</div>;
 const pts=rows.map(x=>x.ovr);if(rows[0].game===1)pts.unshift(p.initialOvr??pts[0]);
 const lo=Math.min(...pts)-1,hi=Math.max(...pts)+1,move=(v,i)=>[12+396*i/Math.max(1,pts.length-1),94-(v-lo)/(hi-lo)*82];
 const line=pts.map((v,i)=>move(v,i).join(',')).join(' ');
 return <section className="skill-plot"><div className="flex items-center justify-between"><b>Evolução do OVR</b><span>{pts[0]} → {pts.at(-1)}</span></div>
 <svg role="img" aria-label={'OVR em ordem cronológica: '+pts.join(', ')} viewBox="0 0 420 108">
 {[18,54,90].map(y=><path key={y} d={'M12 '+y+'H408'} stroke="#314960" strokeDasharray="5 5"/>)}
 <polygon points={'12,100 '+line+' 408,100'} fill="#20d4bd16"/><polyline points={line} fill="none" stroke="#48edd0" strokeWidth="3" strokeLinejoin="round"/>
 {pts.map((v,i)=><circle cx={move(v,i)[0]} cy={move(v,i)[1]} r="4" key={i} fill="#f5cf6c"><title>OVR {v}</title></circle>)}</svg>
 <small>Jogos {rows[0].game}–{rows.at(-1).game} · Escala de OVR {lo}–{hi}</small><details><summary>Consultar por partida</summary>{rows.map(x=><p key={x.game}>Jogo {x.game} · OVR {x.ovr} · Nota {x.rating} · treino {x.training} · desempenho {x.performance} · extra {x.extra}</p>)}</details><small>{rows[0].game===1?'Estreia':'Jogo '+rows[0].game} até o jogo {rows.at(-1).game} · mínimo {lo+1} · máximo {hi-1}</small></section>
}

function ComparePlayers({pair,clubs}){
 const labels=['Ritmo','Chute','Passe','Defesa','Físico','Mental'],vals=pair.map(p=>derivedAttrs(withDetails(p).detail))
 const rows=[['OVR',...pair.map(p=>p.ovr)],...labels.map((l,i)=>[l,...vals.map(v=>Math.round(v[i]))])]
 return <section className="trade-graph" aria-label="Comparar atletas" style={duelTones(...clubs)}>
 <h3>Atributos lado a lado</h3>
 {rows.map(([label,x,y])=><div className="mirror" key={label}><b data-best={x>y}>{x}</b><i><span style={{width:x+'%'}}/></i><small>{label}</small><i><span style={{width:y+'%'}}/></i><b data-best={y>x}>{y}</b></div>)}
 </section>
}

function PlayerCard({p,t}){
 const style=playingStyle(p.id,p.pos,skills(p),p.heightCm)
 const change=p.ovr-(p.initialOvr??p.ovr);
 return <div className="athlete-view"><header className="identity-pin"><TeamCrest team={t} size={32}/><strong>{p.name}</strong><span>{p.pos} · {p.ovr} OVR</span></header><div style={{'--club':t.color,borderColor:p.ovr>=85?'#87f8ff':p.ovr>=75?'#facc64':p.ovr>=65?'#cbd5e1':'#d59c78'}} className="player-pass relative overflow-hidden rounded-2xl border p-5" >
 <div className="card-ribbon"><span> {p.ovr>=85?'Diamante':p.ovr>=75?'Ouro':p.ovr>=65?'Prata':'Bronze'} • {p.pos}</span><span>{trait(p)}</span></div>
 <div className="pass-foil"><PlayerFoil team={t} p={p} pos={p.pos}/></div><div className="text-sm text-zinc-400 text-center">{t.name}</div><div className="mt-3 rounded bg-amber-500/10 p-2 text-sm text-amber-300">✦ {p.aura}{p.competitionDevelopment?.some(x=>x.average>=8)&&<strong className="block">★ Destaque • média 8+</strong>}{p.careerGames>=50&&<strong className="block">◆ Veterano • {qtd(p.careerGames,'jogo','jogos')}</strong>}</div><div className="mt-4 grid grid-cols-3 gap-2">{cardStats(p).map(([a,v])=><div key={a} className="rounded bg-black/30 p-2 text-center"><div className="text-xs text-zinc-400">{a}</div><div className="text-xl font-black">{v}</div><progress value={v} max="99" aria-label={a}/></div>)}</div></div>
 <GrowthPlot p={p}/>{p.collective!=null&&<small>Último ajuste coletivo de atributos · {p.collective>0?'+':''}{p.collective.toFixed(2)}</small>}<div className="growth-strip"><span>OVR inicial <b>{p.initialOvr??p.ovr}</b></span><strong>{change>0?'+':''}{change} OVR</strong><span>Atual <b>{p.ovr}</b></span></div>
 <Panel className="p-4"><div className="ft-attributes">{Object.entries({pace:'Ritmo',pass:'Passe',finish:'Finalização',dribble:'Drible',defend:'Defesa',keeper:'Goleiro'}).filter(([k])=>k!=='keeper'||p.pos==='GOL').map(([k,label])=>{
 const value=Math.round(ability(p,k))
 return <label key={k}>{label}<meter value={value} max="100"/><b>{value}</b></label>
 })}</div><OvrPlot p={p}/><p className="mb-1 text-sm text-cyan-300">Estilo na posição de origem · <b>{style==='Finalizador'?'Finalizador oportunista':style}</b></p><p className="mb-2 text-sm text-zinc-300">{styleNotes[style]}</p><p className="mb-3 text-sm text-zinc-300"><b>{leftFoot(p)?"Canhoto":"Destro"} · {trait(p)}</b> • {({Decisivo:'Busca mais finalizações após os 70 minutos.',Criativo:'Participa mais dos passes e cruzamentos.',Ousado:'Assume mais dribles.',Regular:'Menor variação nos treinos.'})[trait(p)]}</p><h3 className="mb-2 font-black text-amber-300">Desenvolvimento individual</h3><div className="grid grid-cols-2 gap-2 text-sm"><span>OVR inicial: {p.initialOvr??p.ovr}</span><span>Variação total: {p.ovr-(p.initialOvr??p.ovr)>=0?'+':''}{p.ovr-(p.initialOvr??p.ovr)}</span><span>Moral: {p.morale??70}/100</span><span>Condição: {p.fitness??90}/100</span><span>Última nota: {p.lastRating??'—'}</span><span>Jogos: {p.careerGames||0}</span><span>Treino: {p.lastTraining??'—'}</span><span>Desempenho: {p.lastPerformance??'—'}</span>{p.lastContext?.startsWith('Copa #')&&<span className="col-span-2 text-emerald-300">{p.lastContext} • Mérito +{p.lastMerit} antes dos pesos e do ajuste por OVR</span>}</div>{p.competitionDevelopment?.length>0&&<div className="mt-4 rounded-lg border border-amber-500/25 p-3"><h4 className="mb-2 font-bold text-amber-300">Avaliações de fim de campeonato</h4>{p.competitionDevelopment.map((x,i)=><div key={i} className="mb-2 border-b border-zinc-800 pb-2 text-xs"><b>{x.context}</b> • {qtd(x.games,'jogo','jogos')} • Nota média {x.average.toFixed(2)}<div>Gols: {x.goals} • Assistências: {x.assists} • Bônus de atributos: +{x.bonus.toFixed(2)} • OVR {x.before} → {x.after}</div></div>)}</div>}{p.development?.length>0&&<div className="mt-4 overflow-auto"><h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Últimas avaliações</h4><table className="w-full text-left text-xs"><thead className="text-zinc-400"><tr>{["Jogo","OVR","Nota","Treino","Campo","Extra"].map(x=><th key={x} className="p-1">{x}</th>)}</tr></thead><tbody>{p.development.map(x=><tr key={x.game} className="border-t border-zinc-800"><td>{x.game}</td><td>{x.ovr}</td><td>{x.rating}</td><td>{x.training}</td><td>{x.performance}</td><td>{x.extra}</td></tr>)}</tbody></table></div>}</Panel><p className="text-sm leading-relaxed text-zinc-300">{p.story}</p></div>}

function PlayerCatalog({teams,onPlayer,selection,update}){
 const {size=100,pair=['','']}=selection;
 const Size=size=>update({size}),Pair=pair=>update({pair});
 const desk=useDesktop(),limit=desk?size:20;const [sort,Sort]=useStoredFilter("catalog-sort",'ovr');const rating=p=>sort==='ovr'?p.ovr:ability(p,sort);const [page,setPage]=useState(0);const [q,Q]=useStoredFilter("catalog-query",''),[club,C]=useStoredFilter('catalog-'+teams.map(t=>t.id).join('.'),''),[sec,S]=useStoredFilter("catalog-sector",'');const list=useMemo(()=>teams.flatMap(t=>t.players.map(p=>({p,t}))).filter(({p,t})=>(!club||t.id===club)&&(!sec||SECTOR(p.pos)===sec)&&p.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>rating(b.p)-rating(a.p)),[teams,q,club,sec,sort]);const pages=Math.ceil(list.length/limit),index=Math.max(0,Math.min(page,pages-1));
 useEffect(()=>setPage(0),[q,club,sec,sort,limit]);
 const controls=pages>1&&<div className="pager"><Btn disabled={!index} onClick={()=>{setPage(index-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick {...{pages,setPage,index}}/><Btn disabled={index+1>=pages} onClick={()=>{setPage(index+1);window.scrollTo(0,0)}}>Próxima</Btn></div>;
 const active=[club,sec,sort!=='ovr'].filter(Boolean).length,picked=pair.filter(Boolean)
 const one=picked.length===1&&teams.flatMap(t=>t.players).find(p=>p.id===picked[0])
 return <><Heading icon={Users} title="Jogadores" sub="Clique em uma carta para ver a ficha completa"/>
 <div className="data-tools player-tools"><input className={cls.input} type="search" aria-label="Buscar atleta" placeholder="Buscar atleta" value={q} onChange={e=>Q(e.target.value)}/><details className="ct-box"><summary>Filtros{active>0&&' · '+active+(active===1?' ativo':' ativos')}</summary><div className="grid gap-2 sm:grid-cols-3"><select className={cls.input} value={club} onChange={e=>C(e.target.value)}><option value="">Todos os clubes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select><select className={cls.input} value={sec} onChange={e=>S(e.target.value)}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Ordenar por" className={cls.input} value={sort} onChange={e=>Sort(e.target.value)}>{Object.entries(SKILL_NAMES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></details></div>
 {picked.length===2&&<Comparison teams={teams} picks={pair} change={Pair}/>}
 {!index&&list.length>2&&<Stand label="Destaques da busca" onPick={onPlayer} rows={list.slice(0,3).map(({p,t})=>({key:t.id+p.id,p,team:t,name:p.name,value:Math.round(rating(p)),unit:SKILL_NAMES[sort]}))}/>}
 <div className="list-bar"><strong role="status">{list.length} {list.length===1?'atleta':'atletas'}</strong>{desk&&<label>Por página <select aria-label="Atletas por página" value={size} onChange={e=>Size(+e.target.value)}>{[25,50,100,200,1000000].map(n=><option key={n} value={n}>{n===1000000?'Todos':n}</option>)}</select></label>}{controls}</div>
 {one&&<div className="pick-bar" role="status"><span><b>{one.name}</b> selecionado. Escolha outro atleta para comparar.</span><Btn onClick={()=>Pair(['',''])}>Cancelar</Btn></div>}
 {!list.length&&<Panel><Empty icon={Users} title="Nenhum atleta encontrado" action={<Btn onClick={()=>{C('');Q('');S('')}}>Limpar filtros</Btn>}/></Panel>}<div key={index+"-"+q+club+sec+sort+limit} data-picking={picked.length===1} className="cards-grid">{list.slice(index*limit,(index+1)*limit).map(({p,t})=><div key={p.id} className="pick-card" style={{'--club':t.color}}><button type="button" title={'Ficha de '+p.name} onClick={()=>onPlayer(p,t)}><PlayerFoil team={t} p={p} pos={p.pos}/><span><b>{Math.round(rating(p))}</b><small>{SKILL_NAMES[sort]}<br/>{t.name}</small><TeamCrest team={t} size={32}/></span></button><button aria-pressed={pair.includes(p.id)} onClick={()=>{const ids=pair.filter(x=>x&&x!==p.id);if(!pair.includes(p.id))ids.push(p.id);const n=ids.slice(-2);Pair([n[0]||'',n[1]||'']);if(n.length===2)window.scrollTo(0,0)}}>{pair.includes(p.id)?'Selecionado':'+ Comparar'}</button></div>)}</div>{controls&&<div className="list-bar list-end">{controls}</div>}</>}

function Roster({go,goTeams,teams,fixtures,t}){const [sector,Sector]=useStoredFilter('rank-sector','');const [metric,Metric]=useStoredFilter('rank-metric','g');const [exact,Exact]=useState(''),[minimum,Minimum]=useState(1);const [series,Series]=useState(''),[minutes,Minutes]=useState(0)
 const [lookup,Lookup]=useState('')
 const matchName=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
 const pool=useMemo(()=>aggregate(fixtures?.[series]||t),[fixtures,series,t]).filter(p=>!sector||SECTOR(p.pos)===sector);const ranks=pool.filter(p=>matchName(p.name+' '+(teamOf(teams,p.team)?.name||'')).includes(matchName(lookup))&&(!exact||p.pos===exact)&&p.j>=minimum&&(!minutes||!p.unknownMinutes&&p.minutes>=minutes)).map(p=>({...p,rate:p.g/p.j}));const blank=!pool.length&&!sector&&!series;
 const board=ranks.filter(p=>p[metric]>0).sort((a,b)=>b[metric]-a[metric]||b.j-a.j||b.influence-a.influence)
 const narrowed=[series,minutes>0,exact,minimum>1].filter(Boolean).length
 const score=p=>metric==='rating'||metric==='rate'?dec(p[metric]):p[metric]
 const one=p=>metric==='g'?p.g===1?'gol':'gols':metric==='a'?p.a===1?'assistência':'assistências':metric==='rating'?'de nota':'por jogo'
 const sum=p=>(metric==='a'?qtd(p.g,'gol','gols'):metric==='g'?qtd(p.a,'assistência','assistências'):qtd(p.g,'gol','gols')+', '+qtd(p.a,'assistência','assistências'))+' em '+qtd(p.j,'jogo','jogos')
 return <><Heading icon={Goal} title="Artilharia" right={<Btn onClick={goTeams}><Users size={16}/> Ver elencos em Times</Btn>}/>{blank&&<Panel><Empty icon={Goal} title="Ninguém marcou ainda" action={<Btn gold onClick={go}>Ir ao campeonato</Btn>}>Os artilheiros aparecem depois do primeiro jogo.</Empty></Panel>}{!blank&&<><div className="press-bar"><div className="quick-path series-tabs" aria-label="Classificar por">{[['g','Gols'],['a','Assistências'],['rating','Notas'],['rate','Gols por jogo']].map(([v,l])=><button type="button" key={v} aria-pressed={metric===v} onClick={()=>Metric(v)}>{l}</button>)}</div>
 <div className="one-bar history-bar"><input type="search" aria-label="Buscar no ranking" placeholder="Atleta ou clube" value={lookup} onChange={e=>Lookup(e.target.value)}/>
 <select aria-label="Setor do ranking" value={sector} onChange={e=>{Sector(e.target.value);Exact('')}}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(v=><option key={v}>{v}</option>)}</select>
 <details className="filter-drawer"><summary>Filtros{narrowed>0&&' · '+qtd(narrowed,'ativo','ativos')}</summary><div>
 {fixtures&&<><label>Série<select aria-label="Série da artilharia" value={series} onChange={e=>{Series(e.target.value);Exact('')}}><option value="">Todas</option>{DIVS.map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Minutos mínimos<input className={cls.input} type="number" min="0" value={minutes} onChange={e=>Minutes(Math.max(0,+e.target.value))}/></label>
 {pool.some(p=>p.unknownMinutes)&&<small role="status">{qtd(pool.filter(p=>p.unknownMinutes).length,'atleta','atletas')} com minutos incompletos. Um mínimo positivo considera apenas registros completos.</small>}</>}
 <label>Posição<select value={exact} onChange={e=>Exact(e.target.value)}><option value="">Todas</option>{[...new Set(pool.map(p=>p.pos))].filter(Boolean).sort().map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Jogos mínimos<select value={minimum} onChange={e=>Minimum(+e.target.value)}>{[1,3,5,10,20].map(n=><option key={n}>{n}</option>)}</select></label></div></details></div></div>
 {board.length?<><Stand label="Pódio" rows={board.slice(0,3).map(p=>({key:p.id,...athleteOf(teams,p),name:p.name,note:sum(p),value:score(p),unit:one(p)}))}/>
 {board.length>3&&<ol className="face-rows" start={4}>{board.slice(3,10).map((p,i)=><li key={p.id} style={{'--i':i,'--club':brighten(teamOf(teams,p.team)?.color),'--share':Math.min(100,100*(parseFloat(String(score(p)).replace(',','.'))||0)/(parseFloat(String(score(board[0])).replace(',','.'))||1))+'%'}}><em>{i+4}</em><RowFace teams={teams} row={p} size={44}/><div><strong>{p.name}</strong><small>{teamOf(teams,p.team)?.name||p.team}, {p.pos}</small></div><span>{sum(p)}</span><b>{score(p)}</b></li>)}</ol>}</>
 :<Panel><Empty icon={Goal} title={ranks.length?'Ninguém neste ranking ainda':'Nenhum atleta encontrado'}>{ranks.length?'Os nomes aparecem no primeiro registro da competição.':pool.length?'Sem jogadores para estes filtros.':'Nenhum jogo no setor selecionado.'}</Empty></Panel>}
 <UnitStats rows={ranks} title="Produção por setor"/></>}</>}

function PlanInfo({team}){
 const m=mentality(team),adapted=tacticalLineup(team).filter(z=>z.player&&z.pos!==z.player.pos);
 return <div className="plan-box" data-plan={m}>
 <div className="flex flex-wrap items-center justify-between gap-2"><strong>{m>0?'Ofensiva':m<0?'Defensiva':'Equilibrada'}</strong><span>{adapted.length?adapted.length+' adaptações':'Posições naturais'}</span></div>
 <p>{plans[team.formation]?.[1]}</p>
 <div className="plan-bars">{['Pressão','Apoio','Cobertura'].map((label,i)=><div key={label}>{label}<div>{[1,2,3,4,5].map(n=><i key={n} className={n<=3+(i===2?-m:m)?'fill':''}/>)}</div></div>)}</div>
 {adapted.length>0&&<details><summary>Ver adaptações</summary>{adapted.map(z=><p key={z.player.id}>{z.player.name} • {z.player.pos} → {z.pos}</p>)}</details>}
 </div>
}

function SkillField({label,weight,value}){
 return <div className="skill-field"><span>{label}{weight>0&&<small> · {weight}%</small>}</span>
 <output aria-label={label}>{value}</output></div>
}

function MatchPlan({teams,t,busy,update}){
 const [id,Pick]=useState('')
 const rivals=teams.filter(q=>q.id!==t.id)
 return <details className="ct-box"><summary>Plano por adversário · {Object.values(t.gamePlans||{}).filter(Boolean).length}</summary>
 <select aria-label="Adversário do plano" className={cls.input} value={id} onChange={e=>Pick(e.target.value)}><option value="">Selecione um adversário</option>{rivals.map(q=><option key={q.id} value={q.id}>{q.name}</option>)}</select>
 {id&&<><small>Substitui o plano padrão apenas neste confronto. Desmarque para voltar ao padrão.</small><StrategyEditor busy={busy} value={t.gamePlans?.[id]} change={v=>update({gamePlans:{...t.gamePlans,[id]:v}})}/></>}</details>
}

function OvrPlot({p}){
 const values=p.ovrSeries||[p.initialOvr??p.ovr]
 const series=values.at(-1)===p.ovr?values:[...values,p.ovr]
 if(series.length<2)return <small>OVR inicial {p.ovr} · histórico a partir do próximo jogo</small>
 const lo=Math.min(...series)-1,hi=Math.max(...series)+1
 return <figure className="ct-box"><figcaption>OVR · {series[0]} → {p.ovr} · {series.length} registros</figcaption>
 <svg viewBox="0 0 300 62" role="img" aria-label={'Histórico do overall '+series.join(', ')}><path d="M4 30H296" stroke="#385364" strokeDasharray="3 3"/><polyline fill="none" stroke="#34d399" strokeWidth="2.5" points={series.map((v,i)=>[4+i*292/(series.length-1),56-50*(v-lo)/(hi-lo)].join(',')).join(' ')}/></svg></figure>
}

function StrategyEditor({value,change,busy}){
 const axes=[['risk','Risco','Conservar','Arriscar'],['width','Amplitude','Centro','Pontas'],['press','Pressão','Recuar','Adiantar']]
 return <fieldset className="strategy-panel" disabled={busy}>
 <legend>Personalidade tática</legend>
 <label><input type="checkbox" checked={!!value} onChange={e=>change(e.target.checked?{risk:0,width:0,press:0}:null)}/> Personalizar estratégia</label>
 {!value?<small>Automática pelo técnico e clube</small>:axes.map(([key,label,a,b])=><label key={key}>
 <strong>{label}</strong><output>{Math.round(value[key]*100)}</output>
 <input type="range" aria-label={label+' do técnico'} min="-100" max="100" step="5" value={Math.round(value[key]*100)} onChange={e=>change({...value,[key]:Number(e.target.value)/100})}/>
 <small>{a}<span>{b}</span></small></label>)}
 </fieldset>
}

function FormationCards({team,onPlayer,onShape,busy}){
 // Positions are indexed by tactical slot, never by player rating or surname.
 const slots=tacticalLineup(team)
 const coords=lineupCoordinates(team)
 const eleven=slots.map((z,i)=>({...z,cx:coords[i][0],cy:coords[i][1]})).filter(z=>z.player)
 const links=eleven.flatMap(a=>eleven.filter(b=>a.cy-b.cy>8)
  .map(b=>({a,b,d:Math.hypot((a.cx-b.cx)*1.3,a.cy-b.cy),games:a.player.sharedGames?.[b.player.id]||0}))
  .sort((x,y)=>x.d-y.d).filter((x,i)=>i===0||i===1&&x.d<45))
 return <section className="ft-lineup" data-club={team.id} aria-label="Titulares">
 <div className="ft-tools"><strong>Onze inicial</strong>
 {onShape?<label>Formação <select aria-label="Formação dos titulares" disabled={busy} value={team.formation} onChange={e=>onShape(e.target.value)}>{Object.keys(TACTICS).map(f=><option key={f}>{f}</option>)}</select></label>:<b>{team.formation}</b>}
 <small>Selecione uma carta para ver os atributos</small></div>
 <div className="ft-field"><SquadLabel team={team}/>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 50H100M24 0V16H76V0M24 100V84H76V100M39 0V6H61V0M39 100V94H61V100" fill="none" stroke="#ffffff38" strokeWidth=".3"/>
 <ellipse cx="50" cy="50" rx="7" ry="10" fill="none" stroke="#ffffff38" strokeWidth=".3"/>
 {links.map(({a,b,games},i)=><line key={i} x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} stroke={games?'#8effd5':'#ffffff6b'} strokeDasharray={games?undefined:'5 6'} strokeWidth={games?3:2} vectorEffect="non-scaling-stroke"/>)}
 </svg>
 {eleven.map(({player:p,pos,cx,cy},i)=><button type="button" className="ft-ticket" data-slot={pos} key={p.id} style={{left:cx+'%',top:cy+'%','--ink':team.color}} onClick={()=>onPlayer(p,team)} title={p.name+' · '+pos+' · Origem '+p.pos}>
 <PlayerFoil team={team} p={p} pos={pos} number={squadNo(team,p,i)} captain={POSTERS[team.id]?.[2]===originalShirt(team,p,i)}/>
</button>)}
 </div><small><span>Tracejado · sem histórico compartilhado　 Verde · minutos juntos　 </span>↺ posição de origem</small>
 </section>
}

function TeamsEditor({teams,groups,busy,isLeague,onSave,test,showCard,showAward,onCrest,crestBusy,onAdd,canAdd}){
 const [athleteName,FindAthlete]=useState(''),[openId,Open]=useState(null)
 const normalize=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const sector=k=>{if(section===2)Group(group===k?'':k);else{Section(2);Group(k)}}
 const pickClub=id=>{if(id===t?.id||dirty&&!window.confirm('Descartar alterações não salvas?'))return;C(id);R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');AttrId(null);M('')}
 const [skill,Skill]=useState(0);const [section,Section]=useStoredFilter('club-section',0);const [group,Group]=useStoredFilter("squad-group",''),[uniform,Uniform]=useState(null);const [opponent,Opponent]=useState(''),[club,C]=useState(teams[0]?.id||''),[rows,R]=useState(null),[shape,S]=useState(null),[groundDraft,GroundDraft]=useState(null),[coachDraft,CoachDraft]=useState(null),[attributeId,AttrId]=useState(null),[message,M]=useState('');const t=teamOf(teams,club)||teams[0];const draft=rows||t?.players||[],formation=shape||t?.formation||'4-3-3',coach=coachDraft??t?.coach??'',groundName=groundDraft??t?.groundName??'',preview={...t,...uniform,players:draft,formation,coach,groundName};const rival=teams.find(x=>x.id===opponent&&x.id!==club)||teams.find(x=>x.id!==club);const dirty=!!uniform||!!rows||!!shape||coachDraft!==null||groundDraft!==null;const change=(id,k,v)=>{R(draft.map(p=>p.id===id?withDetails(k==='pos'&&p.inherited!=null?{id:p.id,name:p.name,pos:v,ovr:p.inherited,inherited:p.inherited,foot:p.foot,heightCm:p.heightCm,weightKg:p.weightKg}:{...p,[k]:v}):p));M('');};const editing=draft.find(p=>p.id===attributeId);const save=async()=>{try{const name=(preview.name||'').trim();if(!name)throw Error('Informe o nome do clube.');await onSave(t.id,draft,formation,coach,groundName,{...uniform,name});R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');M(validTeam(preview)?'Elenco salvo. As próximas partidas usarão a nova escalação.':'Elenco salvo. Complete a escalação antes de jogar.');}catch(e){M(e.message);}};
 const slots=tacticalLineup(preview)
 const roles=new Map(slots.filter(z=>z.player).map(z=>[z.player.id,z.pos]))
 const matches=p=>(!group||roles.has(p.id)&&SECTOR(roles.get(p.id))===group)&&(openId===p.id||normalize(p.name).includes(normalize(athleteName)))
 return <><CrestRow {...{teams,groups,busy}} value={t?.id} change={pickClub}/>
 {t&&<section className="club-bar" aria-label="Resumo do elenco" style={{'--club':preview.color}}><div className="club-bar-id"><TeamCrest team={preview} size={52}/><div><strong>{preview.name}</strong><small>{formation}, {coach||'sem técnico'}</small>{preview.motto&&<small>{preview.motto}</small>}</div></div>{['GOL','ZAG','MEI','ATA'].map(k=>{
 const sectorSlots=slots.filter(z=>SECTOR(z.pos)===k),ps=sectorSlots.map(z=>z.player).filter(Boolean),need=sectorSlots.length,missing=need-ps.length
 return <button type="button" key={k} data-short={missing>0} aria-pressed={section===2&&group===k} aria-label={k+' · '+ps.length+' de '+need+' vagas · ver no elenco'} onClick={()=>sector(k)}><span>{k}</span><b>{ps.length?dec(avg(ps.map(p=>Number(p.ovr)||0)),1):'—'}</b><small>{missing>0?(missing===1?'Falta 1':'Faltam '+missing):qtd(ps.length,'titular','titulares')}</small></button>
 })}<div className="quick-path club-tabs">{['Identidade','Tática','Elenco'].map((x,i)=><button key={x} type="button" aria-pressed={section===i} onClick={()=>Section(i)}>{x}</button>)}</div></section>}
 <Panel className="p-5">{t&&<>{section===0&&<><FormationCards team={preview} busy={busy} onShape={v=>{S(v);M("")}} onPlayer={showCard}/><details className="ct-box club-edit"><summary>Editar clube, estádio e uniforme</summary><div className="mb-4 flex flex-wrap items-center gap-2"><label className={`${cls.btn} cursor-pointer`}>Enviar escudo original<input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={crestBusy||dirty} onChange={e=>{const f=e.target.files?.[0];if(f)onCrest(t.id,f);e.target.value="";}}/></label>{t.crestData&&<Btn disabled={crestBusy||dirty} onClick={()=>onCrest(t.id,null)}>Restaurar SVG</Btn>}<span className="text-xs text-zinc-400">{dirty?'Salve as alterações antes de trocar o escudo.':'PNG, JPG ou WEBP • 1 escudo por arquivo'}</span></div><div className="tera-duo"><Stadium team={preview}/><div className="tera-choice"><div className="ct-row"><Kit club={preview}/><Kit club={preview} keep/></div>
 <label>Lotação estimada · {preview.occupancy??85}%<input type="range" min="5" max="100" value={preview.occupancy??85} disabled={busy} onChange={e=>Uniform({...uniform,occupancy:+e.target.value})}/></label>
 <label>Rival principal<select className={cls.input} disabled={busy} value={preview.rivalId||''} onChange={e=>Uniform({...uniform,rivalId:e.target.value})}><option value="">Sem rival adicional</option>{teams.filter(q=>q.id!==club).map(q=><option key={q.id} value={q.id}>{q.name}</option>)}</select></label></div></div>{isOfficial(t.id)&&<p className="my-3 text-sm text-sky-200">Cadastro e escalação compartilhados entre Copa e Liga. OVR e evolução independentes.</p>}
 <label className="block mb-3 text-sm font-bold">Nome do time<input className={cls.input+' mt-1'} maxLength={55} disabled={busy} value={preview.name} onChange={e=>{Uniform({...uniform,name:e.target.value});M('')}}/></label><details className="ct-box"><summary>Uniforme do clube</summary><div className="ct-row">
 <div style={{width:154,position:'relative'}}><Kit club={preview}/><span style={{position:'absolute',left:'59%',top:'26%',filter:'drop-shadow(0 1px 2px black)'}}><TeamCrest team={preview} size={18}/></span></div>
 {['color','bg'].map((k,i)=><label key={k}>{i?'Detalhe':'Camisa'} <input type="color" disabled={busy} value={preview[k]||'#244876'} onChange={e=>Uniform({...uniform,[k]:e.target.value})}/></label>)}
 <div style={{maxWidth:110}}><Kit club={preview} keep number={1}/></div></div><small>As cores acompanham o time também no placar.</small></details>
 <label className="block mb-3 text-sm font-bold">Nome do estádio
 <input className={cls.input+' mt-1'} maxLength={55} disabled={busy} value={groundName} placeholder={venue({...t,groundName:''}).name} onChange={e=>{GroundDraft(e.target.value);M('');}}/>
 <small className="text-zinc-400 font-normal">Deixe em branco para usar o nome original.</small></label></details><details className="ct-box"><summary>Ver desenho tático</summary><TacticalPitch team={preview} onPlayer={showCard}/></details></>}{section===1&&<><div className="ft-plan mb-4 grid items-start gap-3 rounded-xl border border-zinc-700 bg-zinc-950/40 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"><div><label className="mb-3 block"><span className="mb-1 block font-black text-amber-300">Técnico</span><input className={cls.input} maxLength={100} placeholder="Nome do técnico" disabled={busy} value={coach} onChange={e=>{CoachDraft(e.target.value);M('');}}/></label><MatchPlan key={club} teams={teams} t={preview} busy={busy} update={v=>Uniform({...uniform,...v})}/><StrategyEditor value={preview.strategy} busy={busy} change={strategy=>{Uniform({...uniform,strategy});M('')}}/><h3 className="mb-2 font-black text-amber-300">Formação tática</h3><select className={cls.input} disabled={busy} value={formation} onChange={e=>{S(e.target.value);M('');}}>{Object.keys(plans).map(f=><option key={f} value={f}>{f==='4-3-3'?'4-3-3 equilibrado':f}</option>)}</select><PlanInfo team={preview}/><ComparePlans team={preview} plans={plans} onPlayer={showCard}/><details className="ct-box"><summary>Movimentos por fase</summary><LineupBoard team={preview}/></details><p className="mt-2 text-xs text-zinc-400">Os 11 titulares são distribuídos pela formação escolhida. Prioriza posições naturais e depois adapta jogadores de linha. As mudanças valem para os próximos jogos.</p><div className="mt-2 text-xs text-zinc-300">{tacticalLineup(preview).filter(z=>z.player).length}/11 posições preenchidas</div></div><div className="plan-field"><FormationCards team={preview} busy={busy} onPlayer={showCard}/>
 <p className="my-2 text-xs text-zinc-400">Toque em um jogador para ver a carta. Teste a formação sem alterar o histórico ou os atributos.</p>
 <select className={cls.input} aria-label="Adversário do teste" disabled={busy} value={rival?.id||''} onChange={e=>Opponent(e.target.value)}>{teams.filter(x=>x.id!==club).map(x=><option value={x.id} key={x.id}>{x.name} • {x.formation}</option>)}</select>
 <div className="mt-2 flex flex-wrap gap-2"><Btn gold disabled={busy||!validTeam(preview)||!validTeam(rival)} onClick={()=>test(preview,rival)}><Play size={15}/>Testar ao vivo</Btn><Btn onClick={()=>showAward({team:preview,label:'Prévia • Festa do título'})}><Trophy size={16}/>Ver festa do título</Btn></div></div></div><p className="mb-3 text-xs text-zinc-400">Edite os dados do atleta para manter sua carreira, ou use Substituir para cadastrar uma nova identidade. Os resultados passados não mudam. Alterações valem no modo de competição selecionado.</p>{!validTeam(preview)&&<div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">Elenco incompleto: {qtd(draft.length,'atleta cadastrado','atletas cadastrados')}. Você pode salvar assim, mas para disputar partidas precisará de 11 titulares em posições compatíveis, incluindo goleiro.</div>}{busy&&<p className="mb-3 text-amber-300">Encerre a partida para editar o elenco.</p>}{validTeam(preview)&&validTeam(rival)&&<Trial key={JSON.stringify([formation,draft.map(p=>p.ovr),club,rival.id])} team={preview} rival={rival}/>}</>}
 {section===2&&<section className="roster-edit">{canAdd&&<details className="ct-box"><summary>Inscrever atleta ou clube</summary>{dirty?<p role="status">Salve ou desfaça as alterações antes de inscrever.</p>:<Registration current={t} onAdd={onAdd}/>}</details>}
 <div className="ft-workbench">
 <label>Buscar no elenco<input type="search" className={cls.input} placeholder="Nome do atleta" value={athleteName} onChange={e=>FindAthlete(e.target.value)}/></label>
 <strong aria-live="polite">{draft.filter(matches).length} de {draft.length} atletas</strong>
 <Btn disabled={!dirty||busy} onClick={save} gold>Salvar alterações</Btn></div>
 {dirty&&<div className="v-review"><strong>Revisão do elenco</strong><span>Força dos titulares · {strength(t).ovr.toFixed(1)} → {strength(preview).ovr.toFixed(1)}</span>
 <button type="button" disabled={busy||!rows} onClick={()=>{R(null);M('Alterações dos atletas desfeitas.')}}>Desfazer edições dos atletas</button></div>}
 {dirty&&<div role="status" className="ft-changes">{draft.map((p,i)=>{
 const old=t.players.find(a=>a.id===p.id)
 if(!old||old===p)return null
 return <div key={p.id}><b>{i+1} · {old.name}</b> {p.name!==old.name?p.name:''} {old.pos} → {p.pos} · OVR {old.ovr} → {p.ovr}
 <button type="button" disabled={busy} onClick={()=>R(draft.map(a=>a.id===p.id?old:a))}>Desfazer</button></div>
 })}</div>}{(group||athleteName)&&<Btn onClick={()=>{Group('');FindAthlete('')}}>Mostrar elenco completo</Btn>}<ol className="squad-list">{draft.map((p,i)=>{
 const open=openId===p.id,name=p.name||'Novo atleta'
 const hidden=!matches(p),role=roles.get(p.id)
 return <li key={p.id} id={'squad-'+i} className={hidden?'ct-hide':undefined} data-open={open||undefined} style={{'--club':preview.color}}>
 <button type="button" className="squad-who" title="Ver carta" onClick={()=>showCard(p,preview)}><i>{squadNo(preview,p,i)}</i><Face p={p} team={preview} size={56}/><span><strong>{name}</strong><small>{role||p.pos}{!role?" · fora do XI":role!==p.pos?" · origem "+p.pos:""}</small></span></button>
 <dl className="squad-stats">{cardStats(p).map(([k,v])=><div key={k} style={{'--v':v+'%'}}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 <p className="squad-ovr"><b>{withDetails(p).ovr}</b><small>OVR</small></p>
 <Btn aria-expanded={open} aria-label={(open?'Pronto: ':'Editar ')+name} onClick={()=>Open(open?null:p.id)}>{open?'Pronto':'Editar'}</Btn>
 {open&&<div className="squad-form">
 <label>Nome do atleta<input aria-label={'Nome '+(i+1)} className={cls.input} disabled={busy} value={p.name} onChange={e=>change(p.id,'name',e.target.value)}/></label>
 <label>Posição<select aria-label={'Posição '+(i+1)} className={cls.input} disabled={busy} value={p.pos} onChange={e=>change(p.id,'pos',e.target.value)}>{POS.map(x=><option key={x}>{x}</option>)}</select></label>
 <div className="squad-actions"><Btn disabled={busy} onClick={()=>AttrId(p.id)}>Atributos</Btn><Btn disabled={busy} onClick={()=>{const id=uid();R(draft.map(x=>x.id===p.id?withDetails({id,name:'',pos:p.pos,ovr:p.ovr,inherited:p.ovr}):x));Open(id);AttrId(null);M('Novo atleta com OVR '+p.ovr+' herdado. Digite o nome e escolha a posição.');}}>Substituir</Btn><Btn className="border-red-500/40 text-red-300 hover:bg-red-950" disabled={busy} onClick={()=>{if(!window.confirm('Remover '+(p.name||'este atleta')+' do elenco? Os resultados anteriores serão preservados.'))return;R(draft.filter(x=>x.id!==p.id));M('Atleta removido da lista. Clique em Salvar elenco para confirmar.');}} aria-label={'Remover '+name}><X size={15}/> Remover</Btn></div>
 </div>}
 </li>})}</ol></section>}<div className={dirty?(section===0?'save-dock ft-save':'save-dock'):'mt-4 flex flex-wrap gap-2'}>{section===2&&<Btn disabled={busy} onClick={()=>{const id=uid();Group('');FindAthlete('');R([...draft,withDetails({id,name:'',pos:'CA',ovr:55})]);Open(id);M('');}}><Plus size={16}/> Adicionar atleta</Btn>}{dirty&&<div className="w-full text-sm">Antes de salvar · {t.formation} → {formation} · {coach||'Sem técnico'} · {qtd(draft.length,'atleta','atletas')}</div>}{dirty&&<Btn gold disabled={busy||!dirty} onClick={save}><Check size={16}/> Salvar alterações</Btn>}{dirty&&<Btn disabled={busy||!dirty} onClick={()=>{R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');AttrId(null);M('Alterações descartadas.');}}>Cancelar alterações</Btn>}{message&&<span role="status" className="text-sm text-amber-300">{message}</span>}</div></>}</Panel>{editing&&<Modal title={'Atributos • '+(editing.name||'Novo atleta')} onClose={()=>AttrId(null)}><div className="edit-rating mb-3 flex items-center justify-between"><span className="text-sm text-zinc-400">{editing.pos} • OVR calculado pela função</span><b className="text-3xl text-amber-300">{t.players.find(q=>q.id===editing.id)?.ovr??'—'}</b></div><div className="tera-duo">{[['heightCm','Altura (cm)'],['weightKg','Peso (kg)']].map(([field,label])=><div key={editing.id+field}><span>{label}</span><output className={cls.input}>{editing[field]??'Estimado'}</output></div>)}</div><div className="foot-choice"><span>Pé dominante</span><output className={cls.input}>{editing.foot==='E'?'Esquerdo':editing.foot==='D'?'Direito':`Automático · ${leftFoot({...editing,foot:null})?'esquerdo':'direito'}`}</output></div><div className="skill-tabs">{DETAIL_GROUPS.map(([group],i)=><button key={group} type="button" onClick={()=>Skill(i)} aria-pressed={skill===i}>{group}</button>)}</div>
 <div className="skill-group" key={skill}>{DETAIL_GROUPS[skill][1].map(([key,label])=>{
 const i=DETAIL_KEYS.indexOf(key),weight=OVR_WEIGHTS[editing.pos]?.[key]||0;
 return <SkillField key={key} label={label} weight={weight} value={Math.round(withDetails(editing).detail[i])} />
 })}</div><Btn gold className="mt-3 w-full" onClick={()=>AttrId(null)}>Fechar</Btn><p className="mt-2 text-xs text-zinc-400">Atributos exibidos para consulta. A edição manual está desativada, inclusive para administradores.</p></Modal>}</>; }

function Market({clubs,busy,log,trade,mode}){
 const [search,Search]=useState('')
 const [order,Order]=useState('ovr')
 const [saved,Set]=useStoredFilter('market-clubs-'+mode,[]),[ids,Pick]=useState(['','']);
 const chosen=saved.length===2&&saved[0]!==saved[1]&&saved.every(id=>teamOf(clubs,id))?saved:[clubs[0]?.id,clubs[1]?.id]
 const [roles,Roles]=useStoredFilter('market-roles-'+mode,['','']),role=roles[0]||''
 const tc=chosen.map(id=>teamOf(clubs,id)),pc=tc.map((t,i)=>t?.players.find(p=>p.id===ids[i]));
 const next=swapPlayers(clubs,...chosen,...ids),both=pc.every(Boolean)
 // A troca já está salva quando as cartas se cruzam. Isto guarda só a cena.
 const [deal,Deal]=useState(null)
 const scope=tc.every(t=>isOfficial(t.id))?'A troca atualiza os elencos da Copa e da Liga. Cada modo mantém seus próprios OVRs.':tc.some(t=>isOfficial(t.id))?'O elenco do clube oficial muda na Copa e na Liga. O clube exclusivo só muda neste modo.':'A troca vale apenas neste modo.';
 const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),needle=plain(search.trim())
 const worth=p=>order==='ovr'?p.ovr:Math.round(ability(p,order))
 const pick=(i,id)=>{Deal(null);Pick(ids.map((a,j)=>j===i?(a===id?'':id):a))}
 const confirm=()=>{if(window.confirm('Confirmar a troca de '+pc[0].name+' por '+pc[1].name+' em '+mode+'?\n'+scope)){trade(next,{id:uid(),date:new Date().toLocaleDateString('pt-BR'),mode,clubs:tc.map(t=>t.name),players:pc.map(p=>p.name)});Deal(tc.map((team,i)=>({team,p:pc[i]})));Pick(['','']);}}
 return <><Heading icon={Shuffle} title="Mercado de trocas" sub={(mode.startsWith('Liga')?'Liga Tera':'Copa Tera')+'. O atleta leva OVR, atributos e trajetória para o novo clube.'}/>
 <section className="swap-table" aria-label="Mesa de troca" style={{'--home-tint':tc[0].color,'--away-tint':tc[1].color}}>
 {tc.map((t,i)=><div className="swap-side" key={i}>
  <label><TeamCrest team={t} size={44}/><select aria-label={'Clube '+(i+1)} value={chosen[i]} onChange={e=>{Deal(null);Set(chosen.map((a,j)=>i===j?e.target.value:a));Pick(ids.map((a,j)=>i===j?'':a));}}>{clubs.map(o=><option disabled={o.id===chosen[1-i]} key={o.id} value={o.id}>{o.name}</option>)}</select></label>
  {pc[i]?<button type="button" className="swap-card" aria-label={'Retirar '+pc[i].name+' da troca'} title="Clique para retirar" onClick={()=>pick(i,ids[i])}><PlayerFoil team={t} p={pc[i]} pos={pc[i].pos} number={squadNo(t,pc[i],t.players.indexOf(pc[i]))}/></button>
   :deal?<div className="swap-card" data-dealt="true"><PlayerFoil team={t} p={deal[1-i].p} pos={deal[1-i].p.pos}/><div aria-hidden="true"><PlayerFoil team={deal[1-i].team} p={deal[1-i].p} pos={deal[1-i].p.pos}/></div></div>
   :<div className="swap-card" data-empty="true"><span>Escolha no elenco abaixo</span></div>}
  <h3>{pc[i]?.name||deal?.[1-i].p.name||'Sem atleta'}</h3><p>{pc[i]?pc[i].pos+', '+trait(pc[i]).toLowerCase():deal?'Agora no '+t.name:'Formação '+t.formation}</p>
 </div>)}
 {deal?<div className="swap-mid" data-dealt="true" role="status"><Check size={56}/><p className="swap-gap"><strong>Troca feita</strong></p><Btn onClick={()=>Deal(null)}>Nova troca</Btn><p>Os dois elencos já estão atualizados.</p></div>
 :<div className="swap-mid" data-ready={both}><Shuffle size={56}/>
  {both&&<p className="swap-gap"><strong>{Math.abs(pc[0].ovr-pc[1].ovr)}</strong>OVR de diferença</p>}
  <Btn gold disabled={!next||busy} onClick={confirm}>Confirmar troca</Btn>
  <p>{both?next?scope+' Resultados anteriores ficam preservados.':'A troca deixaria um clube sem 11 titulares válidos ou sem goleiro.':'Escolha um atleta de cada lado.'}</p></div>}
 </section>
 {next&&<div className="trade-effects">{tc.map((t,i)=><TradeEffect key={t.id} club={t} after={teamOf(next,t.id)} incoming={pc[1-i]}/>)}<ComparePlayers pair={pc} clubs={tc}/></div>}
 <div className="one-bar"><input type="search" aria-label="Pesquisar atleta" placeholder="Pesquisar atleta" value={search} onChange={e=>Search(e.target.value)}/>
 <select aria-label="Setor" value={role} onChange={e=>Roles([e.target.value,e.target.value])}><option value="">Todos os setores</option>{[['GOL','Goleiros'],['ZAG','Defesa'],['MEI','Meio-campo'],['ATA','Ataque']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
 <select aria-label="Ordenar atletas" value={order} onChange={e=>Order(e.target.value)}>{Object.entries(MARKET_ORDER).map(([k,l])=><option key={k} value={k}>Ordenar por {l}</option>)}</select></div>
 <div className="swap-rosters">{tc.map((t,i)=>{
  const list=t.players.filter(p=>(!role||SECTOR(p.pos)===role)&&plain(p.name).includes(needle)).sort((a,b)=>worth(b)-worth(a)||b.ovr-a.ovr)
  return <section key={t.id} aria-label={'Elenco do '+t.name}><h3>{t.name}</h3>
  <div className="swap-grid">{list.map(p=><button type="button" key={p.id} disabled={busy} aria-pressed={ids[i]===p.id} aria-label={'Atleta '+(i+1)+': '+p.name+', '+p.pos+', '+p.ovr} onClick={()=>pick(i,p.id)}>
   <PlayerFoil team={t} p={p} pos={p.pos}/>{order!=='ovr'&&<small>{MARKET_ORDER[order]} {worth(p)}</small>}</button>)}</div>
  {!list.length&&<p>Nenhum atleta neste filtro.</p>}</section>})}</div>
 {log.length>0&&<section className="deal-log"><h3>Últimas negociações</h3>{log.slice(0,30).map(x=><p key={x.id}><b>{x.players[0]}</b> foi para {x.clubs[1]} e <b>{x.players[1]}</b> foi para {x.clubs[0]}<small>{x.mode}, {x.date}</small></p>)}</section>}</>
}

function Comparison({teams,picks,change}){
 const all=teams.flatMap(team=>team.players.map(p=>({p,team}))),pair=picks.map(id=>all.find(x=>x.p.id===id))
 if(!pair.every(Boolean))return null
 const values=pair.map(({p})=>[p.ovr,...derivedAttrs(withDetails(p).detail).map(Math.round)])
 return <section className="face-duel" aria-label="Comparar atletas" style={duelTones(...pair.map(x=>x.team))}><h3>Frente a frente</h3>
 {pair.map(({p,team},i)=><div key={i} className="duel-side"><PlayerFoil team={team} p={p} pos={p.pos}/>
 <select className={cls.input} aria-label={'Atleta '+(i+1)} value={p.id} onChange={e=>change(picks.map((id,j)=>i===j?e.target.value:id))}>
 {all.map(q=><option key={q.p.id} value={q.p.id} disabled={q.p.id===picks[1-i]}>{q.p.name} · {q.team.name}</option>)}</select><small>{leftFoot(p)?'Canhoto':'Destro'}</small></div>)}
 <div className="duel-lines">{['OVR','Ritmo','Chute','Passe','Defesa','Físico','Mental'].map((label,i)=>{const [x,y]=values.map(v=>v[i])
 return <div className="mirror" key={label}><b data-best={x>y}>{x}</b><i><span style={{width:x+'%'}}/></i><small>{label}</small><i><span style={{width:y+'%'}}/></i><b data-best={y>x}>{y}</b></div>})}
 <Btn onClick={()=>change(['',''])}>Fechar comparação</Btn></div></section>
}

function BadgePreview({kind,current,name,pos,ovr,creator}){
 const club=kind==='player'?current:{name:name||'Novo clube',id:'CUSTOM',color:'#fbbf24',bg:'#27272a'};
 return <div className="ct-box ct-split"><div style={{width:70}}><Kit club={club} number={kind==='player'&&pos==='GOL'?1:10} keep={kind==='player'&&pos==='GOL'}/></div>
 <strong>{name||'Prévia'}<br/>{kind==='player'?pos+' · '+ovr+' OVR':venue(club).name}</strong><TeamCrest team={club} size={46}/></div>
}

function ComparePlans({team,plans,onPlayer}){
 const [choice,Pick]=useState('')
 const options=Object.keys(plans).filter(f=>f!==team.formation)
 const other=options.includes(choice)?choice:options[0]
 return <details className="ct-box"><summary>Comparar formações</summary>
 <select className={cls.input} aria-label="Formação alternativa" value={other} onChange={e=>Pick(e.target.value)}>{options.map(f=><option key={f}>{f}</option>)}</select>
 <div className="duel">{[team.formation,other].map(formation=>{
  const alt={...team,formation},line=tacticalLineup(alt).filter(z=>z.player),p=strength(alt)
  return <div key={formation}><strong>{formation}</strong><TacticalPitch team={alt} onPlayer={onPlayer}/><p>{line.length} titulares · {line.filter(z=>z.pos!==z.player.pos).length} improvisados</p>
  {['atk','mid','def'].map((k,i)=><p key={k}>{['Ataque','Meio','Defesa'][i]} · {p[k].toFixed(1)}</p>)}
  <p>{line.map(z=>z.player.name).join(' · ')}</p></div>
 })}</div></details>
}

return { TacticalPitch, GrowthPlot, ComparePlayers, PlayerCard, PlayerCatalog, Roster, PlanInfo, SkillField, MatchPlan, OvrPlot, StrategyEditor, FormationCards, TeamsEditor, Market, Comparison, BadgePreview, ComparePlans }
}

import React from "react"
import {minuteLabel} from '../extra-time.js'
import {zoneMap,brighten} from '../../tv/public/pitch.js'
import {useState,useEffect,useMemo,useRef} from 'react'
import {ChartNoAxesCombined,Newspaper,Medal} from '../Icons.jsx'

export function createScreens({
  collectiveStats, TeamCrest, FieldTrends, cls, qtd, MatchBest, fieldData, SECTOR,
  RowFace, dec, readPositions, athleteMetrics, clamp, explainPlay, useStoredFilter,
  Panel, sides, teamOf, FormStrip, Empty, ResultPages, Modal, MatchLink, athleteOf,
  duelTones, PlayerFoil, Radar, useDesktop, aggregate, Btn, PagePick, Heading, Face,
  DIVS, headline, winner, strength, MatchCard, SavedClip, Trends, standings, Race,
  historyMatches, lineup, matchForecast, pct, classic, venue, mentality,
  roundChanges
}) {
function MatchStats({events=[],clubs}){const rows=collectiveStats(events),names=[clubs?.[0]?.name||'Mandante',clubs?.[1]?.name||'Visitante'];return <div className="match-stats my-3 rounded-xl border border-zinc-800 p-3"><h3 className="mb-2 text-center text-xs font-black uppercase text-zinc-400">Estatísticas da partida</h3>{clubs&&<div className="stat-clubs">{clubs.map((t,i)=><b key={i}><TeamCrest team={t} size={36}/>{t.name}</b>)}</div>}{events.length>0&&<FieldTrends events={events}/>}<section className="conversion"><b>Conversão de finalizações</b>{rows[0][1].map((shots,i)=>{
 const pct=shots?Math.round(100*events.filter(e=>e.type==='goal'&&e.side===i).length/shots):0
 return <label key={i}>{names[i]}<meter min="0" max="100" value={pct}/>{shots?pct+'%':'—'}</label>
 })}</section>{rows.map(([name,counts])=>{return <div key={name} className="grid grid-cols-[1fr_2fr_1fr] items-center border-t border-zinc-800 py-1 text-center text-xs"><b className="text-sky-300">{counts[0]}</b><span className="text-zinc-400">{name}</span><b className="text-rose-300">{counts[1]}</b><span aria-hidden="true" className="stat-track" style={{'--split':counts[0]+counts[1]?100*counts[0]/(counts[0]+counts[1])+'%':'50%',opacity:counts[0]+counts[1]?1:.18}}/></div>})}</div>}

function Discipline({events=[]}){const rows=events.filter(e=>['yellow','red','penaltyMiss','offside','injury','var'].includes(e.type)||e.penaltyKick);return <div className="my-3 rounded-lg border border-zinc-800 p-3 text-xs"><div className="font-bold text-zinc-300">Arbitragem e ocorrências • 🟨 {events.filter(e=>e.card==='yellow'||e.card==='secondYellow').length} • 🟥 {events.filter(e=>e.type==='red').length}</div>{rows.slice(-12).map((e,i)=><div key={i} className="mt-1 text-zinc-400">{minuteLabel(e)} • {e.text||e.type}</div>)}</div>}

function PlayerZones({maps}){
 if(!maps?.length)return null
 return <div className="zone-pair"><ZonePanel maps={maps} start={0}/><ZonePanel maps={maps} start={Math.floor(maps.length/2)}/></div>
}

function ZonePanel({maps,start}){
 const canvas=useRef(null),[i,Pick]=useState(start),[period,Period]=useState(0)
 useEffect(()=>{if(maps?.[i])zoneMap(canvas.current,maps[i].periods?.[period-1]||maps[i].cells)},[maps,i,period])
 if(!maps?.length)return null
 return <section className="individual-zones"><label>{start?"Comparar com":"Ocupação por jogador"}
 <select className={cls.input} value={i} onChange={e=>Pick(+e.target.value)}>{maps.map((p,j)=><option key={j} value={j}>{p.name}</option>)}</select></label>
 <select aria-label={start?'Tempo do segundo mapa':'Tempo do primeiro mapa'} className={cls.input} value={period} onChange={e=>Period(+e.target.value)}><option value="0">Partida inteira</option><option value="1">1º tempo</option><option value="2">2º tempo</option></select>
 <canvas ref={canvas} width="1000" height="550" role="img"/>
 <small>Uma posição por fase. Mandante ataca para a direita. Tons quentes mostram maior presença.</small></section>
}

function ShotReview({events,names}){
 const [side,Side]=useState(-1),[selected,Select]=useState(null)
 const shots=(events||[]).filter(e=>Number.isFinite(e.xG)&&(side===-1||side===e.side))
 if(!events?.some(e=>Number.isFinite(e.xG)))return null
 const best=shots.reduce((a,b)=>!a||a.xG<b.xG?b:a,null)
 const focus=shots.includes(selected)?selected:best
 return <section className="ft-shots"><div className="ft-wire" aria-label="Finalizações">
 {['Todos',names?.[0]||'Mandante',names?.[1]||'Visitante'].map((name,i)=><button type="button" key={name} aria-pressed={side===i-1} onClick={()=>{Side(i-1);Select(null)}}>{name}</button>)}
 </div><strong>{qtd(shots.length,'chute com estimativa','chutes com estimativa')} · {shots.reduce((v,e)=>v+e.xG,0).toFixed(2).replace('.',',')} xG</strong>
 <div className="ft-bars">{shots.map((x,j)=><button key={j} type="button" data-side={x.side} aria-pressed={x===focus} onClick={()=>Select(x)}
 aria-label={x.minute+' minutos, '+Math.round(x.xG*100)+'%, '+x.text}><span style={{height:6+Math.round(54*x.xG)}}/>{x.minute}′</button>)}</div>
 <p aria-live="polite">{focus?<><b>{focus===best?'Maior chance · ':''}{Math.round(focus.xG*100)}%</b> {focus.text}</>:'Sem finalizações com estimativa.'}</p></section>
}

function ResultDetails({r,hideRatings,teams,noBest}){return <>{!hideRatings&&!noBest&&<MatchBest r={r} teams={teams}/>}<ShotReview events={r.events} names={r.teamSnapshot?.map(t=>t.name)}/><PlayerZones maps={fieldData.get(r)}/><MatchStats events={r.events} clubs={r.teamSnapshot}/><Discipline events={r.events}/>{!hideRatings&&<PlayerRatings r={r} teams={teams}/>}</>}

function PlayerRatings({r,teams=[]}){
 // Súmulas antigas podem citar clubes que mudaram de nome ou saíram do jogo.
 const all=[...teams,...(r.teamSnapshot||[]).map(t=>({...t,players:[]}))]
 const [metric,sortBy]=useState('rating')
 const [sector,filterBy]=useState('')
 const rows=r.stats.filter(p=>!sector||SECTOR(p.pos)===sector).sort((a,b)=>(b[metric]||0)-(a[metric]||0)||b.rating-a.rating)
 return <><div className="ft-sort"><label>Ordenar por <select aria-label="Ordem das notas" value={metric} onChange={e=>sortBy(e.target.value)}>{Object.entries({rating:'Nota',g:'Gols',a:'Assistências',saves:'Defesas'}).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label><label>Setor <select aria-label="Setor das notas" value={sector} onChange={e=>filterBy(e.target.value)}>{['','GOL','ZAG','MEI','ATA'].map(k=><option key={k} value={k}>{k||'Todos'}</option>)}</select></label><span>{qtd(rows.length,'atleta','atletas')}</span></div><div className="report-grid max-h-80 overflow-auto" tabIndex={0} role="region" aria-label="Notas dos atletas"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-zinc-900 text-zinc-400"><tr>{['Atleta','Clube','G','A','Def.','🟨','🟥','Nota'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{rows.map(p=><tr key={p.id} data-mvp={r.mvp?.id===p.id} className="border-t border-zinc-800"><td><span className="who"><RowFace teams={all} row={p} size={34}/>{p.name}</span></td><td>{all.find(t=>t.id===p.team)?.name||p.team}</td><td>{p.g}</td><td>{p.a}</td><td>{p.saves||0}</td><td>{p.yellow||0}</td><td>{p.red||0}</td><td className="note" data-level={p.rating>=8?'high':p.rating>=7?'good':p.rating<6?'low':''}>{dec(p.rating,1)}</td></tr>)}</tbody></table></div></>}

function MatchReading({events,timeline,r,home,away}){
 const [opened,OpenReading]=useState(false)
 const [side,Side]=useState(0),[player,Player]=useState(''),[mode,Mode]=useState('heat'),[minute,Minute]=useState(null)
 const roster=r.stats||[],list=roster.filter(p=>p.team===r.teams[side]),names=new Map(list.map(p=>[p.id,p.name]))
 const {samples,links}=useMemo(()=>readPositions(timeline,opened?events.length:0,roster),[timeline,events.length,r.id,opened])
 const metric=useMemo(()=>athleteMetrics(timeline,events.length,opened?player:null,events),[timeline,events.length,opened,player,r.id])
 const dots=new Map(),heat=Array(60).fill(0)
 for(const [id,x,y] of samples){
  if(!names.has(id))continue
  const v=dots.get(id)||{x:0,y:0,n:0};v.x+=x;v.y+=y;v.n++;dots.set(id,v)
  if(!player||id===player)heat[clamp(Math.floor(y*6/550),0,5)*10+clamp(Math.floor(x/100),0,9)]++
 }
 for(const v of dots.values()){v.x/=v.n;v.y/=v.n}
 const passes=links.filter(l=>dots.has(l.a)&&dots.has(l.b)&&(!player||l.a===player||l.b===player))
 const current=events.find(e=>e.minute===minute)||events.at(-1),peaks=Math.max(1,...heat)
 const shotList=events.filter(e=>Number.isFinite(e.xG))
 const tactic=events.findLast(e=>e.changes?.length&&events.at(-1).minute-e.minute<5)
 return <section className="read-game">
 {tactic&&<p className="read-tactic">Ajuste aos {tactic.minute}′ · {tactic.changes.join(' · ')}</p>}
 <details onToggle={e=>OpenReading(e.currentTarget.open)}><summary>Leitura de jogo {shotList.length>0&&<span>xG estimado · {[0,1].map(i=>shotList.filter(e=>e.side===i).reduce((a,e)=>a+e.xG,0).toFixed(2).replace('.',',')).join(' × ')}</span>}</summary>
 {current&&<><label>Rever lance · {current.minute}′<input type="range" min={0} max={events.length-1} value={events.indexOf(current)} onChange={e=>Minute(events[+e.target.value].minute)}/></label>
 <div className="read-events">{events.filter(e=>e.xG!=null||e.card||e.changes?.length).map(e=><button type="button" key={e.minute} aria-pressed={e===current} onClick={()=>Minute(e.minute)}>{e.minute}′ {e.type==='goal'?'Gol':e.card?'Cartão':e.xG!=null?'Chute':'Ajuste'}</button>)}<button type="button" onClick={()=>Minute(null)}>Último</button></div>
 <p>{current.text}</p><strong>{explainPlay(current)} {current.xG!=null&&(' Chance estimada de gol · '+Math.round(current.xG*100)+'%')}</strong>
 <small>Gramado {current.conditions?.grass} · Vento lateral {current.conditions?.wind} · xG experimental, sem disputa de pênaltis</small></>}
 {dots.size>0&&<><div className="read-filter">
 <select aria-label="Time no mapa" value={side} onChange={e=>{Side(+e.target.value);Player('')}}><option value="0">{home.name}</option><option value="1">{away.name}</option></select>
 <select aria-label="Atleta no mapa" value={player} onChange={e=>Player(e.target.value)}><option value="">Equipe inteira</option>{list.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
 <select aria-label="Tipo de mapa" value={mode} onChange={e=>Mode(e.target.value)}><option value="heat">Ocupação</option><option value="links">Passes</option></select></div>
 {player&&<div className="read-numbers"><span>Distância <b>{metric.distance.toFixed(0)} u</b></span><span>Pico <b>{metric.speed.toFixed(1)} u/s</b></span><span>xA estimado <b>{metric.xa.toFixed(2)}</b></span><span>Chances criadas <b>{metric.created}</b></span><span>Passes progressivos <b>{metric.progressive}</b></span><small>Unidades do radar por segundo de simulação. Passe progressivo avança ao menos 10% do campo.</small></div>}
 <svg viewBox="0 0 1000 550" role="img" aria-label={mode==='heat'?'Ocupação por zona':'Passes entre posições médias'}>
 <rect width="1000" height="550" fill="#0b403b"/>
 {mode==='heat'&&heat.map((n,i)=><rect key={i} x={i%10*100} y={Math.floor(i/10)*550/6} width="100" height={550/6} fill="#ffc043" opacity={n/peaks}><title>{n} registros</title></rect>)}
 <g stroke="#ccfbf1" strokeWidth="3" opacity=".7" fill="none"><path d="M500 0V550M0 130H150V420H0M1000 130H850V420H1000"/><circle cx="500" cy="275" r="80"/></g>
 {mode==='links'&&<>{passes.map(({a,b,n})=><line key={JSON.stringify([a,b])} x1={dots.get(a).x} y1={dots.get(a).y} x2={dots.get(b).x} y2={dots.get(b).y} stroke="#fde68a" strokeWidth={Math.min(18,n*3)} opacity=".75"/>)}
 {[...dots].map(([id,v])=><g key={id}><title>{names.get(id)}</title><circle cx={v.x} cy={v.y} r="20" fill={player===id?'#fdba74':'#ccfbf1'}/><text x={v.x} y={v.y+9} textAnchor="middle" fill="#052e2b" fontSize="26">{list.findIndex(p=>p.id===id)+1}</text></g>)}</>}
 </svg>
 <small>{mode==='heat'?'Mais amarelo indica maior presença. Uma amostra por fase.':'Posições médias. Linhas grossas indicam mais passes. Números seguem a ordem da lista.'} Mandante ataca para a direita.</small>
 {mode==='links'&&(passes.length?passes.slice(0,5).map(l=><p key={JSON.stringify([l.a,l.b])}>{names.get(l.a)} → {names.get(l.b)} · {l.n}</p>):<p>Nenhum passe completo neste recorte.</p>)}</>}
 </details></section>
}

function LeagueRatings({t,current,teams}){
 const played=t.games.filter(g=>g.result).reverse();
 const [id,select]=useStoredFilter('league-ratings-'+(t.div||''),current?.result?current.id:'');
 const game=played.find(g=>g.id===id)||played[0];
 return <Panel className="p-4">{game?<><label>Partida concluída<select className={cls.input} value={game.id} onChange={e=>select(e.target.value)}>
 {played.map(g=><option key={g.id} value={g.id}>Rodada {g.round} · {sides(g,t).map(x=>teamOf(teams,x)?.name).join(' × ')} · {g.result.score.join('–')}</option>)}</select></label><div className="ft-duo">{sides(game,t).map(id=><FormStrip key={id} games={played.filter(g=>g.round<=game.round)} club={teamOf(teams,id)}/>)}</div><PlayerRatings r={game.result}/></>:<Empty icon={Medal} title="Nenhuma súmula ainda">Conclua um jogo desta série para comparar os dois elencos.</Empty>}</Panel>
}

function GoalMix({games,open,title,names}){
 const [exact,Exact]=useState('')
 const [pick,Pick]=useState(null)
 const bins=[[],[],[],[],[]]
 for(const game of games){
  if(!game.result)continue
  const [a,b]=game.result.score
  bins[Math.min(4,a+b)].push(game)
 }
 const total=bins.reduce((n,b)=>n+b.length,0)
 if(!total)return null
 const selected=bins[pick]||[]
 const scores=new Map()
 for(const g of selected){
  const key=g.result.score.join(' × ')
  scores.set(key,(scores.get(key)||0)+1)
 }
 const value=scores.has(exact)?exact:''
 const shown=value?selected.filter(g=>g.result.score.join(' × ')===value):selected
 return <section className="imp-box" aria-label={title}><strong>{title}</strong>
 <div className="imp-hist">{bins.map((b,i)=><button type="button" key={i} disabled={!b.length} aria-pressed={pick===i} onClick={()=>{Exact('');Pick(pick===i?null:i)}}>
 <b>{b.length}</b><span style={{height:Math.round(44*b.length/Math.max(...bins.map(v=>v.length)))}}/>{i===4?'4+':i} {i===1?'gol':'gols'}</button>)}</div>
 {pick!=null&&<>
 {scores.size>1&&<label>Placar exato <select value={value} onChange={e=>Exact(e.target.value)}>
 <option value="">Todos ({selected.length})</option>
 {[...scores].map(([score,n])=><option key={score} value={score}>{score} ({n})</option>)}
 </select></label>}
 <ResultPages key={pick+'-'+value+'-'+shown.length} items={shown} label="Partidas por placar"
 render={(g,i)=><button type="button" key={i} onClick={()=>open(g)}><b>{g.result.score.join(' × ')}</b> · {names(g)}{g.round?' · R'+g.round:''}</button>}/>
 </>}
 </section>
}

function UnitStats({rows,title}){
 const [field,Field]=useState('g')
 const group=new Map()
 for(const p of rows){
  const key=SECTOR(p.pos)
  group.set(key,(group.get(key)||0)+(p[field]||0))
 }
 if(!group.size)return null
 const sum=[...group.values()].reduce((a,b)=>a+b,0)
 return <details className="imp-box"><summary>{title}</summary>
 <select aria-label="Indicador por setor" className={cls.input} value={field} onChange={e=>Field(e.target.value)}>
 <option value="g">Gols</option><option value="a">Assistências</option></select>
 {[...group].sort((a,b)=>b[1]-a[1]).map(([role,n])=><div className="imp-row" key={role}><span>{role}</span><i><b style={{width:n/(sum||1)*100+'%'}}/></i><strong>{n}</strong></div>)}
 </details>
}

function AthleteMatches({player,t,teams}){
 const [open,Open]=useState(false);
 return <><button type="button" className="report-link" onClick={()=>Open(true)}>{player.name}</button>
 {open&&<Modal title={player.name+' · '+qtd(player.j,'jogo','jogos')} onClose={()=>Open(false)}>
 {t.games.map(g=>{
  const r=g.result,p=r?.stats?.find(x=>x.id===player.id);
  if(!p)return null;
  return <div className="ct-box" key={r.id}><MatchLink r={r} teams={teams} label={r.stage+' · '+r.teams.map(id=>teamOf(teams,id)?.name||id).join(' × ')}/>
   <p>{p.g} G · {p.a} A · Nota {p.rating.toFixed(1)} · Influência {p.influence}</p></div>
 })}</Modal>}</>
}

function Matchup({rows,teams}){
 const [chosen,setChosen]=useState(['',''])
 if(rows.length<2)return null
 const left=rows.find(p=>p.id===chosen[0])||rows[0]
 const right=rows.find(p=>p.id===chosen[1]&&p!==left)||rows.find(p=>p!==left)
 const pair=[left,right]
 const per90=p=>p.minutes&&!p.unknownMinutes?(p.g+p.a)*90/p.minutes:null
 const people=pair.map(p=>athleteOf(teams,p))
 const lines=[['Jogos',p=>p.j],['Gols',p=>p.g],['Assistências',p=>p.a],['G+A por 90 min',per90],['Nota',p=>p.rating],['Influência',p=>p.influence]]
 return <section className="face-duel" aria-label="Frente a frente" style={duelTones(...people.map(a=>a?.team))}><h3>Frente a frente</h3>
 {pair.map((p,i)=><div key={i} className="duel-side">{people[i]&&<PlayerFoil team={people[i].team} p={people[i].p} pos={people[i].p.pos}/>}
 <select className={cls.input} aria-label={'Comparar atleta '+(i+1)} value={p.id} onChange={e=>setChosen(pair.map((q,j)=>j===i?e.target.value:q.id))}>
 {rows.map(q=><option key={q.id} value={q.id} disabled={q===pair[1-i]}>{q.name} · {teamOf(teams,q.team)?.name}</option>)}</select></div>)}
 <div className="duel-lines"><Radar lines={lines} pair={pair} rows={rows}/>{lines.map(([label,read])=>{
 const values=pair.map(read),top=Math.max(...values.map(v=>v||0)),show=v=>v==null?'–':Number.isInteger(v)?v:dec(v)
 return <div className="mirror" key={label}><b data-best={values[0]>values[1]}>{show(values[0])}</b><i><span style={{width:(top?100*(values[0]||0)/top:0)+'%'}}/></i><small>{label}</small><i><span style={{width:(top?100*(values[1]||0)/top:0)+'%'}}/></i><b data-best={values[1]>values[0]}>{show(values[1])}</b></div>
 })}
 {pair.some(p=>per90(p)==null)&&<small>A taxa por 90 minutos precisa da minutagem completa.</small>}</div></section>
}

function Impact({t,teams,go}){
 const [minimum,Minimum]=useStoredFilter("min-games",'1');const [size,Size]=useStoredFilter('stats-size',100),desk=useDesktop(),limit=desk?size:12,[search,Search]=useStoredFilter("stats-name",''),[metric,Metric]=useStoredFilter("stats-metric",'influence');const [page,setPage]=useState(0),[all,All]=useState(false);const [sector,S]=useStoredFilter("stats-sector",'');const [club,C]=useStoredFilter('stats-'+teams.map(t=>t.id).join('.'),'');const rows=useMemo(()=>aggregate(t).filter(p=>p.j>=Math.max(1,Number(minimum))&&(!sector||SECTOR(p.pos)===sector)&&(!club||p.team===club)&&(p.name.toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>b[metric]-a[metric]||b.rating-a.rating),[t,club,sector,minimum,search,metric,desk]);const pages=Math.ceil(rows.length/limit),idx=Math.max(0,Math.min(page,pages-1)),short=!all&&!search&&!club&&!sector&&rows.length>10,slice=short?rows.slice(0,10):rows.slice(idx*limit,(idx+1)*limit);
 useEffect(()=>setPage(0),[club,sector,minimum,search,metric,limit]);
 const pagination=short?<div className="pager"><Btn onClick={()=>All(true)}>Ver todos os {rows.length} atletas</Btn></div>:pages>1&&<div className="pager"><Btn disabled={!idx} onClick={()=>{setPage(idx-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick {...{pages,setPage}} index={idx}/><Btn disabled={idx+1>=pages} onClick={()=>{setPage(idx+1);window.scrollTo(0,0)}}>Próxima</Btn></div>;
 const active=[club,sector,+minimum>1].filter(Boolean).length
 const reset=()=>{Minimum('1');Search('');Metric('influence');C('');S('');setPage(0)}
 const lead=key=>rows.reduce((a,b)=>!a||a[key]<b[key]?b:a,null)
 const goals=lead('g'),passes=lead('a'),influence=lead('influence'),star=athleteOf(teams,influence),peak=Math.max(1,influence?.influence||0)
 if(!rows.length&&!active&&!search)return <><Heading icon={ChartNoAxesCombined} title="Impacto & Dados"/><Panel><Empty icon={ChartNoAxesCombined} title="Sem números por enquanto" action={<Btn gold onClick={go}>Ir ao campeonato</Btn>}>As estatísticas dos atletas aparecem depois do primeiro jogo.</Empty></Panel></>
 return <><Heading icon={ChartNoAxesCombined} title="Impacto & Dados" sub="Desempenho acumulado" right={(active>0||search)&&<Btn onClick={reset}>Limpar filtros</Btn>}/>
 {rows.length>0&&<div className="impact-top">
 <section className="lead-card" aria-label="Maior influência">{star&&<PlayerFoil team={star.team} p={star.p} pos={star.p.pos}/>}
  <div><small>Maior influência</small><strong>{influence.name}</strong><b>{influence.influence}</b><p>{qtd(influence.g,'gol','gols')}, {qtd(influence.a,'assistência','assistências')} e nota {dec(influence.rating)} em {qtd(influence.j,'jogo','jogos')}</p></div>
  <dl aria-label="Totais da seleção">{[['Gols',rows.reduce((n,p)=>n+p.g,0),goals],['Assistências',rows.reduce((n,p)=>n+p.a,0),passes]].map(([label,n,top],i)=>{
   const who=n>0&&athleteOf(teams,top);return <div key={label}><dt>{label}</dt><dd>{n}</dd>{who&&<span><Face {...who} size={30}/>{top.name}, {top[i?'a':'g']}</span>}</div>})}
   <div><dt>Atletas</dt><dd>{rows.length}</dd><span>{qtd(new Set(rows.map(p=>p.team)).size,'clube','clubes')}</span></div></dl></section>
 <Matchup rows={rows} teams={teams}/></div>}
 <div className="data-tools"><input className={cls.input} value={search} aria-label="Buscar em Impacto" placeholder="Buscar atleta…" onChange={e=>Search(e.target.value)}/><select className={cls.input} aria-label="Classificar por" value={metric} onChange={e=>Metric(e.target.value)}>{Object.entries({influence:'Influência',rating:'Nota média',g:'Gols',a:'Assistências',aura:'Auras',j:'Jogos'}).map(([v,n])=><option value={v} key={v}>{n}</option>)}</select><details className="filter-drawer"><summary>Filtros{active>0&&' · '+active+(active===1?' ativo':' ativos')}</summary><div className="data-filters"><label>Mínimo de jogos<input aria-label="Mínimo de jogos" type="number" className={cls.input} min="1" value={minimum} onChange={e=>Minimum(e.target.value)}/></label><select className={cls.input} aria-label="Posição em campo" value={sector} onChange={e=>S(e.target.value)}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(x=><option key={x}>{x}</option>)}</select><select className={cls.input} value={club} onChange={e=>C(e.target.value)}><option value="">Todos os clubes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div><p>Influência: somamos a nota, 8 por gol, 5 por assistência, 3 por aura, 2 por defesa, 1 por passe-chave e 3 pela vitória. Arredondamos por partida e somamos a campanha.</p></details></div><div className="list-bar"><strong role="status">{rows.length} {rows.length===1?'atleta':'atletas'}</strong>{desk&&!short&&<label>Por página <select aria-label="Atletas por página" value={size} onChange={e=>Size(+e.target.value)}>{[25,50,100,200,1000000].map(n=><option key={n} value={n}>{n===1000000?'Todos':n}</option>)}</select></label>}{!short&&pagination}</div><div className="data-sheet">
 <div className="md:hidden">{slice.map(p=><article className="impact-row" key={p.id}><div className="flex items-center gap-2"><RowFace teams={teams} row={p}/><div className="flex-1"><AthleteMatches player={p} t={t} teams={teams}/><div className="text-xs text-zinc-400">{teamOf(teams,p.team)?.name}</div></div><div className="text-right"><strong className="text-emerald-300">{p.influence}</strong><div className="text-xs text-zinc-400">Influência</div></div></div>
 <dl>{[['Jogos',p.j],['Gols',p.g],['Assist.',p.a],['Auras',p.aura],['Nota',p.rating.toFixed(2)]].map(([l,v])=><div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl></article>)}</div>
 <div className="impact-view" data-sort={metric} key={[idx,metric,search,club,sector,limit].join("-")}><table className="hidden md:table w-full whitespace-nowrap text-left text-sm"><thead className="text-zinc-400"><tr>{['Atleta','Clube','J','G','A','Auras','Nota média','Influência'].map((x,i)=>{const active=desk&&['','','j','g','a','aura','rating','influence'][i]===metric;return <th key={x} aria-sort={active?'descending':undefined} className="p-2">{x}{active?' ↓':''}</th>})}</tr></thead><tbody>{slice.map(p=><tr key={p.id} className="border-t border-zinc-800"><td><span className="who"><RowFace teams={teams} row={p}/><AthleteMatches player={p} t={t} teams={teams}/></span></td><td><span className="who"><TeamCrest team={teamOf(teams,p.team)} size={26}/>{teamOf(teams,p.team)?.name||p.team}</span></td><td>{p.j}</td><td>{p.g}</td><td>{p.a}</td><td>{p.aura}</td><td>{dec(p.rating)}</td><td><span className="cell-bar" style={{'--club':brighten(teamOf(teams,p.team)?.color),'--share':Math.max(0,100*p.influence/peak)+'%'}}><b>{p.influence}</b><i/></span></td></tr>)}</tbody></table></div>{!rows.length&&<p className="p-4 text-zinc-400">Nenhum atleta com esses filtros.</p>}</div>{pagination&&<div className="list-bar list-end">{pagination}</div>}<UnitStats rows={rows} title="Participação dos setores"/>{rows.length>0&&<ImpactGraph {...{rows,t}}/>}</>}

function Press({t,teams,go,scope,division,onDivision,news:feed=[]}){
 const [topic,Topic]=useStoredFilter('press-topic-'+scope,''),[pressClub,PressClub]=useState(''),[limit,More]=useState(10)
 const items=feed.filter(n=>n.context===scope||n.context?.startsWith(scope+' • '))
 const topics=[...new Set(items.map(n=>n.type).filter(Boolean))]
 useEffect(()=>{if(topic&&!items.some(n=>n.type===topic))Topic('')},[scope,topic,feed])
 const games=t?.games||[],mine=ids=>!pressClub||ids.includes(pressClub)
 const played=games.filter(g=>g.result),done=played.filter(g=>mine(g.result.teams)).reverse().sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date))
 const next=games.filter(g=>!g.result&&sides(g,t).every(Boolean)&&mine(sides(g,t))).slice(0,6)
 const news=items.filter(n=>(!topic||n.type===topic)&&(!pressClub||n.team===pressClub))
 const series=division&&<div className="quick-path series-tabs" role="group" aria-label="Série">{DIVS.map(k=><button type="button" key={k} aria-pressed={k===division} onClick={()=>onDivision(k)}>Série {k}</button>)}</div>
 if(!played.length&&!items.length)return <><Heading icon={Newspaper} title="Imprensa Tera" sub={scope}/>{series}<Panel><Empty icon={Newspaper} title="A redação espera o apito" action={<Btn gold onClick={go}>Ir ao campeonato</Btn>}>As primeiras notícias saem depois das partidas.</Empty></Panel></>
 const loud=g=>g.result.pen||Math.abs(g.result.score[0]-g.result.score[1])>=3||g.result.events?.some(e=>e.minute>=85&&e.type==='goal')
 const cover=done.slice(0,3).find(loud)||done[0],r=cover?.result,story=r&&headline(r,teams),star=r&&athleteOf(teams,r.mvp),clubs=r?.teams.map(id=>teamOf(teams,id))
 const tone=r&&(teamOf(teams,winner(r))||clubs[0])?.color,where=g=>g.stage||'Rodada '+g.round
 const form=pressClub?done.slice(0,5).map(({result:r})=>{const i=r.teams.indexOf(pressClub);return Math.sign(r.score[i]-r.score[1-i])}):[]
 return <><Heading icon={Newspaper} title="Imprensa Tera" sub={scope}/>
 {done.length>0&&<div className="ticker" aria-hidden="true"><b>Últimas</b><div><p>{[0,1].map(n=>done.slice(0,6).map(g=><span key={n+g.id}>{headline(g.result,teams).title}</span>))}</p></div></div>}
 <div className="press-bar">{series}<div className="one-bar"><select aria-label="Clube na imprensa" value={pressClub} onChange={e=>{PressClub(e.target.value);More(10)}}><option value="">Todos os clubes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
 {topics.length>0&&<select aria-label="Tema das notícias" value={topic} onChange={e=>{Topic(e.target.value);More(10)}}><option value="">Todos os temas</option>{topics.map(x=><option key={x} value={x}>{x}</option>)}</select>}
 {form.length>0&&<p>Últimos {form.length}: {[[1,'vitória','vitórias'],[0,'empate','empates'],[-1,'derrota','derrotas']].map(([k,a,b])=>qtd(form.filter(n=>n===k).length,a,b)).join(', ')}</p>}</div></div>
 {r?<article className="story front-page" style={{'--club':tone}}>
  <div><span className="tag">{story.tag}</span><h3>{story.title}</h3><p>{story.lead}</p>
  <div className="front-score">{clubs[0]&&<TeamCrest team={clubs[0]} size={60}/>}<strong>{r.score.join(' × ')}</strong>{clubs[1]&&<TeamCrest team={clubs[1]} size={60}/>}<span>{where(cover)}</span></div>
  <MatchLink r={r} teams={teams}/></div>
  {star&&<PlayerFoil team={star.team} p={star.p} pos={star.p.pos}/>}
 </article>:<Panel><Empty icon={Newspaper} title="Sem resultados deste clube">A capa volta quando ele entrar em campo.</Empty></Panel>}
 {done.length>1&&<section className="press-cards" aria-label="Últimos resultados">{done.filter(g=>g!==cover).slice(0,3).map(g=>{const x=headline(g.result,teams),who=athleteOf(teams,g.result.mvp)
  return <article key={g.id} style={{'--club':(teamOf(teams,winner(g.result))||teamOf(teams,g.result.teams[0]))?.color}}><header><span className="tag">{x.tag}</span><small>{where(g)}</small></header><h4>{x.title}</h4><p>{x.lead}</p>
  <footer>{who&&<Face p={who.p} team={who.team} size={48}/>}<MatchLink r={g.result} teams={teams}/><b>{g.result.score.join(' × ')}</b></footer></article>})}</section>}
 <div className="press-body"><section><h3>Bastidores</h3>
 {news.slice(0,limit).map(n=>{const team=teamOf(teams,n.team),p=team?.players.find(p=>n.text.includes(p.name))
  return <article key={n.id}>{p?<Face p={p} team={team} size={44}/>:<TeamCrest team={team} size={44}/>}<div><p>{n.text}</p><small>{n.type}, {n.context?.split(' • ').at(-1)}</small></div></article>})}
 {!news.length&&<p>Nenhuma notícia com estes filtros.</p>}
 {news.length>limit&&<Btn onClick={()=>More(limit+10)}>Ver mais notícias</Btn>}
 <small>Histórias fictícias da simulação. Não são fatos sobre pessoas reais.</small></section>
 <aside><h3>Próximos jogos</h3>{next.map(g=>{const [a,b]=sides(g,t).map(id=>teamOf(teams,id)),f=strength(a).ovr>=strength(b).ovr?a:b
  return <details key={g.id}><summary><TeamCrest team={a} size={34}/><span>{a.name}<br/>{b.name}</span><TeamCrest team={b} size={34}/></summary><small>{where(g)}</small><PressDesk {...{a,b,f,g}} done={played}/></details>})}
 {!next.length&&<p>Nenhum confronto definido.</p>}</aside></div></>
}

function ChampionshipEvaluation({evaluation}){if(!evaluation)return null;return <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-xs"><b className="text-amber-300">Avaliação final • {evaluation.context}</b><div className="mt-1 grid grid-cols-2 gap-1"><span>Partidas: {evaluation.games}</span><span>Atletas avaliados: {evaluation.players}</span><span>Nota média: {evaluation.meanRating.toFixed(2)}</span><span>Bônus médio: +{evaluation.meanBoost.toFixed(2)}</span><span>OVR subiu: {qtd(evaluation.improved,'atleta','atletas')}</span></div>{evaluation.clubs&&<details><summary>OVR antes e depois do bônus coletivo</summary>{evaluation.clubs.map((t,i)=><p key={i}>{t.name} · {t.before.toFixed(1)} → {t.after.toFixed(1)}</p>)}</details>}{evaluation.top?.slice(0,5).map(p=><div key={p.team+':'+p.id} className="mt-1 flex justify-between"><span>{p.name} • {p.games}J • {p.average.toFixed(2)}</span><span className="text-emerald-300">+{p.bonus.toFixed(2)}</span></div>)}</div>;}

function RoundDesk({teams,t,round,Round,current,choose,div}){
 const [fav,Pick]=useStoredFilter('fixture-'+div,'')
 const games=t.games.filter(g=>g.round===round)
 const clubs=teams.filter(q=>games.some(g=>sides(g,t).includes(q.id)))
 const focus=clubs.some(q=>q.id===fav)?fav:''
 const matches=g=>Boolean(focus&&sides(g,t).includes(focus))
 return <><div className="one-bar"><Btn disabled={round<=1} onClick={()=>Round(round-1)}>Anterior</Btn><select aria-label="Rodada da liga" className={cls.input} value={round} onChange={e=>Round(+e.target.value)}>{Array.from({length:38},(_,i)=><option key={i} value={i+1}>Rodada {i+1}</option>)}</select><Btn disabled={round>=38} onClick={()=>Round(round+1)}>Próxima</Btn>
 <select aria-label="Destacar clube da rodada" className={cls.input} value={focus} onChange={e=>Pick(e.target.value)}><option value="">Todos os clubes</option>{clubs.map(q=><option key={q.id} value={q.id}>{q.name}</option>)}</select>
 <output>{games.filter(g=>g.result).length} de {games.length} jogos, {qtd(games.reduce((sum,g)=>sum+(g.result?g.result.score[0]+g.result.score[1]:0),0),'gol','gols')}</output></div>
 <div key={"games-"+round} className="round-games scoreboards">{[...games].sort((a,b)=>Number(matches(b))-Number(matches(a))).map(g=><MatchCard key={g.id} {...{g,t,teams,selected:current?.id,onSelect:choose,focus}}/>)}</div>
 <details className="ft-season ct-box">
 <summary>{focus?'Campanha: '+teamOf(teams,focus)?.name:'Calendário da Série '+div}</summary>
 <p>{focus?'V vitória, E empate, D derrota, ○ a jogar':'Jogos concluídos por rodada'}</p>
 <div>{Array.from({length:38},(_,i)=>{
  const rd=i+1,batch=t.games.filter(g=>g.round===rd&&(!focus||matches(g)))
  const g=batch[0],score=g?.result?.score,j=g?sides(g,t).indexOf(focus):-1
  const state=focus?(score?score[j]>score[1-j]?'V':score[j]===score[1-j]?'E':'D':'○'):batch.filter(x=>x.result).length+'/'+batch.length
  const label='Rodada '+rd+', '+(focus&&g?teamOf(teams,sides(g,t)[1-j])?.name+', '+(score?score.join(' × '):'a jogar'):state+' concluídos')
  return <button type="button" key={rd} title={label} aria-label={label} aria-pressed={rd===round} data-result={state} onClick={()=>Round(rd)}><b>{rd}</b><span>{state}</span></button>
 })}</div></details>
 <GoalMix key={round} games={games} title="Gols por partida da rodada" names={g=>g.result.teams.map(id=>teamOf(teams,id)?.name).join(" × ")} open={g=>choose(g.id)}/></>
}

function MatchDigest({r,plain}){
 const m=r.mvp||[...(r.stats||[])].sort((a,b)=>b.rating-a.rating)[0];
 return <div className="ct-box digest"><div className="ct-split">{!plain&&<b>★ {m?.name} · {m?.rating}</b>}<span>{r.stats?.reduce((a,p)=>a+(p.shots||0),0)} finalizações</span></div>
 <details><summary>Momentos decisivos</summary>{(r.events||[]).filter(e=>['goal','penaltyMiss','red','var','post','save'].includes(e.type)).map((e,i)=><div key={i}><b>{e.minute}′ </b>{e.text} {r.clips?.[e.minute]&&<SavedClip clip={r.clips[e.minute]}/>}</div>)}</details></div>
}

function ImpactGraph({rows,t}){
 const [id,Pick]=useState('');
 const p=rows.find(q=>q.id===id)||rows[0];
 const games=t.games.filter(g=>g.result?.stats?.some(x=>x.id===p.id)).sort((a,b)=>Date.parse(a.result.date)-Date.parse(b.result.date)).slice(-10);
 let sum=0;
 return <details className="ct-box"><summary>Forma recente • notas e média</summary>
 <select className={cls.input} value={p.id} onChange={e=>Pick(e.target.value)} aria-label="Desempenho por atleta">{rows.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
 <Trends title="Últimas dez atuações" rows={games.map((g,i)=>{const v=g.result.stats.find(x=>x.id===p.id).rating;sum+=v;return [g.stage||g.result.stage,v,'Média '+(sum/(i+1)).toFixed(2)]})}/></details>
}

function TableTrend({div,t,teams}){
 const [open,Open]=useState(false),[id,Pick]=useState('');
 const rows=useMemo(()=>standings(t),[t]),club=id||rows[0]?.id;
 const rounds=useMemo(()=>{
  if(!open)return [];
  const played=t.games.filter(x=>x.result);
  return [...new Set(played.map(x=>x.round))].sort((a,b)=>a-b).map(n=>({
   n,rank:standings({...t,games:played.filter(g=>g.round<=n)}).findIndex(z=>z.id===club)+1
  }));
 },[open,club,t]);
 if(!rows.some(x=>x.J))return null;
 const x=i=>12+i*276/Math.max(1,rounds.length-1),y=v=>10+(v-1)*80/(rows.length-1);
 return <><Race {...{rows,teams,div}}/><details className="ct-box" onToggle={e=>Open(e.currentTarget.open)}>
 <summary>Disputa e evolução por rodada</summary>
 <p>Líder · {teamOf(teams,rows[0].id)?.name} · {rows[0].P} pts</p>
 {div!=='A'&&<p className="text-emerald-300">Acesso · 4º e 5º separados por {rows[3].P-rows[4].P} pts</p>}
 {div!=='D'&&<p className="text-rose-300">Permanência · 16º e 17º separados por {rows[15].P-rows[16].P} pts</p>}
 <select className={cls.input} aria-label="Clube no gráfico" value={club} onChange={e=>Pick(e.target.value)}>{rows.map(z=><option key={z.id} value={z.id}>{teamOf(teams,z.id)?.name}</option>)}</select>
 <svg viewBox="0 0 300 100" role="img" aria-label="Posição por rodada, primeira no alto">
 {[1,4,16,20].map(j=><path key={j} stroke="#304561" d={'M10 '+y(j)+'h280'}/>)}
 <polyline fill="none" stroke="#61eed1" strokeWidth="2" points={rounds.map(({rank},i)=>x(i)+','+y(rank)).join(' ')}/>
 {rounds.map(({n,rank},i)=><circle key={n} cx={x(i)} cy={y(rank)} r="3" fill="#ffda79"><title>Rodada {n} · {rank}º</title></circle>)}
 </svg><p className="text-xs">Posições ao fim dos jogos registrados · {rounds.map(q=>q.n+'ª → '+q.rank+'º').join(' / ')}</p></details></>
}

function Streaks({data,clubs,leagueMode}){
 const best=useMemo(()=>{
  const state=new Map(),leaders=[{count:0},{count:0}];
  const games=historyMatches(data).filter(e=>e.mode===(leagueMode?'league':'cup')).sort((a,b)=>a.edition-b.edition||Date.parse(a.result.date)-Date.parse(b.result.date));
  for(const {result:r} of games)r.teams.forEach((id,i)=>{
   const prev=state.get(id)||[0,0],diff=r.score[i]-r.score[1-i],next=[diff>0?prev[0]+1:0,diff>=0?prev[1]+1:0];
   state.set(id,next);next.forEach((count,k)=>{if(count>leaders[k].count)leaders[k]={id,count}});
  });
  return leaders;
 },[data,leagueMode]);
 return <section className="archive-tab">
 {best.map(({id,count},i)=><div className="streak" key={i}><TeamCrest team={teamOf(clubs,id)} size={72}/><b>{count}</b><div><strong>{teamOf(clubs,id)?.name||id||'Em aberto'}</strong><small>{i?'Jogos sem perder':'Vitórias seguidas'}</small></div></div>)}
 <small>Ordem dos jogos registrados entre edições. Pênaltis contam como empate.</small></section>
}

function SeasonDigest({t,teams}){
 const stats=aggregate(t),top=[...stats].sort((x,y)=>y.g-x.g)[0];
 const last=t.games.filter(g=>g.result).sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date))[0]?.result;
 return <div className="trade-note">{top?.g>0&&<p>Artilharia · {top.name} · {qtd(top.g,'gol','gols')}</p>}
 {last?.mvp&&<p>Craque do último jogo · {last.mvp.name} · {last.mvp.rating}</p>}
 {last&&<p>{last.teams.map(id=>teamOf(teams,id)?.name).join(' × ')} · {last.score.join(' × ')}</p>}</div>
}

function PressDesk({a,b,f,g,done}){
 const [x,y]=[strength(a),strength(b)],gap=x.ovr-y.ovr;
 const duels=done.filter(h=>h.result.teams.includes(a.id)&&h.result.teams.includes(b.id));
 const prior=duels.sort((u,v)=>Date.parse(v.result.date)-Date.parse(u.result.date))[0]?.result;
 const threat=x.atk-y.def>=y.atk-x.def?a:b,mark=threat===a?b:a;
 const key=lineup(threat).filter(p=>SECTOR(p.pos)==='ATA').sort((u,v)=>v.ovr-u.ovr)[0];
 const odds=matchForecast(a,b);
 return <div className="desk">
 <div className="ft-duo">{[a,b].map(club=><FormStrip key={club.id} games={done} club={club}/>)}</div>
 <p><b>Lia · Números</b>{Math.abs(gap)<2?'Quase nada separa os titulares. O mando pode pesar.':f.name+' tem '+Math.abs(gap).toFixed(1)+' de vantagem no OVR médio.'} Empate estimado em {pct(odds[1])} nos 90 minutos.</p>
 <p><b>Bento · Prancheta</b>{Math.abs(x.mid-y.mid)<3?'Meio disputado. A saída pode vir pelas pontas.':(x.mid>y.mid?a:b).name+' tem mais força no meio.'} {key?mark.name+' precisa fechar o espaço de '+key.name+'.':a.formation+' contra '+b.formation+'.'}</p>
 <p><b>Nando · Arquibancada</b>{prior?'No último duelo, '+prior.teams.map(id=>id===a.id?a.name:b.name).join(' e ')+' fizeram '+prior.score.join(' × ')+'.':classic(a.id,b.id)?'Clássico em '+venue(a).name+'! A torcida quer pressão desde o primeiro minuto.':g.final?'Hoje vale taça. Quero ver quem chama a responsabilidade!':mentality(a)>0?'Com esse esquema, espero o mandante em cima desde o apito.':'Se o visitante der espaço, o contra-ataque vai aparecer.'}</p>
 </div>
}

function LeagueChanges({league}){
 const [choice,Choose]=useState('')
 const complete=useMemo(()=>{
  const rounds=new Map()
  for(const d of DIVS)for(const g of league.fixtures[d].games)rounds.set(g.round,!!g.result&&rounds.get(g.round)!==false)
  return [...rounds].filter(([,ready])=>ready).map(([r])=>r).sort((a,b)=>b-a)
 },[league])
 const rd=complete.find(x=>choice===league.season+'/'+complete[0]+'/'+x)??complete[0]
 const report=useMemo(()=>rd?roundChanges(league.fixtures,rd,league.clubs):null,[league,rd])
 if(!report)return null
 return <details className="ct-box"><summary>Resumo das quatro séries · Rodada {rd}</summary>
 <select className={cls.input} aria-label="Rodada do resumo" value={rd} onChange={e=>Choose(league.season+'/'+complete[0]+'/'+e.target.value)}>{complete.map(x=><option value={x} key={x}>Rodada {x}</option>)}</select><div className="duel">{report.rows.map(x=><div key={x.div}><strong>Série {x.div} · {qtd(x.goals,'gol','gols')}</strong><p>Líder · {x.leader} ({x.points} pts)</p><p>{x.rise?x.rise.name+' subiu '+qtd(x.rise.delta,'posição','posições'):report.rd===1?'Classificação inicial':'Sem subida na tabela'}</p></div>)}</div></details>
}

return { MatchStats, Discipline, PlayerZones, ZonePanel, ShotReview, ResultDetails, PlayerRatings, MatchReading, LeagueRatings, GoalMix, UnitStats, AthleteMatches, Matchup, Impact, Press, ChampionshipEvaluation, RoundDesk, MatchDigest, ImpactGraph, TableTrend, Streaks, SeasonDigest, PressDesk, LeagueChanges }
}

import React from 'react'
import {createRoot} from 'react-dom/client'
import '/src/index.css'
import * as A from '/src/App.jsx'
const root=createRoot(document.getElementById('root')),data=A.EMPTY(),teams=data.teams,home=teams.find(t=>t.id===(location.search==='?cartoon'?'XPP':'LIM')),away=teams[0]
const t=A.makeTournament('thirteen',teams.map(t=>t.id),teams.slice(0,10).map(t=>t.id)),league=A.newLeague(teams),lt=league.fixtures.D
let seed=54477; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const r=A.simulate(home,away,{id:'bench',stage:'Final',final:true}),session={home,away,mode:'cup',kind:'cup',opening:true,result:r}
for(const [cup,clubs] of [[t,teams],[lt,league.clubs]]){const g=cup.games[0];g.result=A.simulate(...A.sides(g,cup).map(id=>clubs.find(c=>c.id===id)),{id:g.id,draw:true})}
data.league=league; data.tournament=t
const game=A.studioCup(t,teams,1), packet=(side=0,opening=true,done=false)=>A.studioInfo({...session,opening,done},4,true,1,null,side)
window.packets=[game,packet(),packet(1),packet(0,false),packet(0,false,true),A.studioReport(t.games[0].result,game.games[0].key)]
const common={data,teams,home,away,history:data.history,league,t,clubs:teams,mode:'cup',log:[],busy:false,selection:{},scope:'cup',initial:'cup',session:{...session,opening:false},liveStep:3,speed:1,paused:true,radarState:{current:{}},phaseClock:{current:0},r,team:home,p:home.players[0],stage:'Final',onKickoff:()=>{},match:null}
const list=['default','Bracket','Setup','Arena','Live','MatchPreview','ResultDetails','ArchiveReplay','PlayerCatalog','PlayerCard','TeamsEditor','TeamsEditor','TeamsEditor','Market','MatchHistory','Records','Impact','Press','Hall','Roster','TacticalPitch','Roster','SavePanel','Studio','Podium','Campaign','Standings','RoundDesk','LeagueRatings','Arena','Live','PlayerCatalog','TeamsEditor','Market','MatchHistory','Records','Impact','Press','Hall','Roster']
const extra={21:{canAdd:true},9:{t:home},2:{format:'thirteen'},7:{names:[home.name,away.name]},10:{teams:[home,...teams.filter(x=>x!==home)]},23:{cupMode:true,edition:1},24:{award:{team:home,label:'Copa Tera'}},27:{round:1,fixtures:league.fixtures},39:{fixtures:league.fixtures}}
window.run=(i)=>root.render(React.createElement(A[list[i]],{...common,key:i,...(i>=25?{t:lt,clubs:league.clubs,teams:league.clubs,mode:'league',leagueMode:true,isLeague:true,initial:'league',div:'D',division:'D',scope:'league'}:{}),...extra[i]}))
window.forms=Object.keys(A.TACTICS)
window.form=(i)=>{const fs=window.forms,h={...home,formation:fs[i]},a={...away,formation:fs[(i+1)%17]}
root.render(<><A.MatchPreview key={i} home={h} away={a} stage="Final" onKickoff={()=>{}}/><A.LiveShape event={{formations:[h.formation,a.formation],changes:fs.slice(i,i+1)}}/></>)
return [h,a].map(t=>A.openingSlots(t).map(x=>x.wave))}
window.ready=true
import {flushSync} from 'react-dom'
const render=window.run
window.run=i=>flushSync(()=>render(i))

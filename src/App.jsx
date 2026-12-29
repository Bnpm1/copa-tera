import {engineMath as Math, randomStream, withStream, fixtureOptions, engineVersion} from './engine-random.js';
import {reconcileCup} from './result-sync.js';
import {validateCareer} from './private-career.js';
import {worstPreviousEdition} from './preliminary-seeding.js';
import {goalRates,chances,price,remaining} from './odds.js';
import {shouldPlayExtraTime,broadcastRate,advanceMatchEnd,periodOf,periodOffset,PERIODS,minuteLabel,clockLabel,breakAfter,stoppageLabel} from './extra-time.js';
import {defensiveAI as defensiveScale,isPenaltyArea as inPenaltyArea,foulAreaBoost,penaltyFlight,goalCrossing,forfeitScore,LIVE,shotOdds,bestSpace} from './match-rules.js';
import {EDITION_ALIGNMENT,FIRST_TITLES,alignOfficialSave,sharedHistory} from '../tv/club/editions.js';
import {PlayerPortrait,PlayerFoil as Foil} from './PlayerFoil.jsx';
import {artFinder} from './card-art.js';
import {StadiumArt} from './Stadium.jsx';
import {hiddenTick,gameDelay} from './hidden-tick.js';
import {apiBase as TV_ORIGIN} from './api-base.js';
import {cartoonStyle,limBadge} from '../tv/public/limoeiro.js';
import {axes} from '../tv/public/wire.js';
import {directLink} from '../tv/public/direct.js';
import {slideTab,enter,calm} from '../tv/public/motion.js';
import {emptyGoal,emptyBench,seasonStage,podiumNight} from '../tv/public/art.js';
import {createOverlay,dangerWatch,noticeFor} from '../tv/public/events-overlay.js';
import {supportBeat} from '../tv/public/atmosphere.js';
import {tacticalStrip,inspectCard,openingRows,formationLinks,zoneMap,goalPath,drawTrends,drawRadar,shirtDesign,matchKits,brighten,apart,crowdSurge,ARENA,auraSector} from '../tv/public/pitch.js';

import {gunzipSync,gzipSync} from 'fflate';
import { createRadarStream, createRadarPlayback } from './radar-worker.js';
import {createPortal} from 'react-dom';
import React, {useState,useEffect,useMemo,useRef,useId} from 'react';
import {Play, Pause, FastForward, ChevronRight, X, Search, Plus, Flame, Cloud, CircleAlert, Star, Check, ArrowUpRight, List, GitBranch, WifiOff, RotateCcw} from 'lucide-react';
import {Trophy, Swords, Radio, Users, ChartNoAxesCombined, Newspaper, Medal, Goal, Settings, Shuffle, Shield, Clock, Activity, Book} from './Icons.jsx';

/* COPA TERA — single-file React application. Tailwind CSS v3/v4 + lucide-react.
   Private careers use the administrator Firebase account. */
const RAW = [
 ['KMK', 'Kamikaze FC', 'STARK', 'Zico (ジーコ)', '4-3-3', 'FUTEBOL • HONRA • SUPERAÇÃO', '#c92539', '#f4e5be', 'Muralha San:GOL:90|Kazu Lateru:LD:87|Ryu Antepipa:ZAG:89|Taka Carrinho:ZAG:90|Ken Quebra Galho:LE:87|Ken Desarmu:VOL:89|Shiro Passe:MC:94|Kazu Assistenzu:MEI:92|Naka Rede:PE:91|Sujiro Kimark:CA:93|Ryu Dribaru:PD:90'],
 ['MBJ', 'Banhaball Club', 'FERNANDÃO', 'Quem Aparecer', '4-3-3', 'Fome de vitória', '#f8bb52', '#692711', 'Zeca Salgadinho:GOL|Peso Álvares Cabral:LD|Charlie Brownie:ZAG|Kong Fu Banha:ZAG|Mano Brownie:LE|Rock Balbanha:MC|Tetanic:MC|Zumbi dos Jantares:MC|Cordilheira dos Grandes:PD|Bola 8:CA|Inchado de Assis:PE'],
 ['REU', 'Red Eyes United FC', 'ARTHUR e ADRIEL', 'Maximillion Pegasus', '4-3-2-1', 'The Shadow Dragon System • Pressão e destruição.', '#eab949', '#961a2d', 'Dark Hole:GOL:90|Magic Cylinder:LD:88|Trap Hole:ZAG:88|Mirror Force:ZAG:90|Sakuretsu Armor:LE:88|Pote da Ganância:VOL:91|Zinedine Zidane:MC:94|Guerreiro Elfo:MC:87|Dragão Negro:ATA:92|Mago Negro:CA:93|Dragão Branco:ATA:94'],
 ['CFC', 'Assassins City FC', 'LEONARDO', 'A definir', '4-3-3', 'Ninguém escapa dos 90 minutos', '#61befa', '#071d37', 'Caça Detento:GOL|Mata Gordo:LD|Fuma Charrados:ZAG|Caça Cancelado:ZAG|Matador de Desenho:LE|Caça Zequinha:MC|Mata Paranista:MC|Brainrot Killer:MC|Mata Japa:PE|Caça Dragão:CA|Pega Ladrão:PD'],
 ['PAR', 'Paranauê Clube', 'RAMLOW', 'Mestre Bimba', '4-3-3', 'O BERIMBAU TOCOU, A RODA FECHOU! 🤸', '#f5f5f4', '#12325f', 'Cata Vento:GOL:89|Mestre de Obra:LD:87|Zangão:ZAG:89|Moisés dos Palmares:ZAG:91|Saulo:LE:86|Chicote:VOL:89|Zum Zum Zum:MC:89|Berimbau:MEI:92|Dinelson:PE:89|Rabo de Arraia:CA:93|Meia Lua Pra Frente:PD:91'],
 ['JRF', 'Jalimrabei F.C.', 'FRANCISCO', 'Jeffrey Epstein', '4-4-2', 'Imprevisível e letal em qualquer arena.', '#d4a84e', '#18181b', 'Cachorro do Goleiro Bruno:GOL|Elize Matsunaga:LD|Doca Urso:ZAG|Caveirão do BOPE:ZAG|Daniel Alves:LE|Eric Harris:MC|Ronaldinho Gaúcho:MC|P. Diddy:MD|Robinho:ME|Adriano da Nóbrega:CA|Ronnie Lessa:CA'],
 ['MLB', 'Milan B F.C.', 'GIOVANNI', 'Carlo Lanchelotti', '4-3-3', 'Mais ou menos desde 2024 • Tradição Rossonera.', '#e5bd57', '#171717', 'Peter Chester:GOL|Articuno Mendes:LD|William Salibunda:ZAG|Bagriel Gamalhães:ZAG|Achraf Hakitico:LE|Toni Krocs:VOL|Belligordo:VOL|Luka Podrić:MEI|Pastel Nedved:PE|Vitor Nhoque:CA|Foden Doku:PD'],
 ['XPP', 'Cartoon FC', 'MAYCON', 'Professor Grossenfibber', '4-3-3', 'Resenha • Raça • Caos', '#f7f5eb', '#131527', 'Musculoso:GOL|Pairulito:LD|Coragem:ZAG|Johnny Bravo:ZAG|Enzo Savi do Infinito:LE|Pé de Pano:VOL|Pantera Cor de Pau:MC|Pica-Sônica:MEI|Mordecai:PE|Urso Polar:CA|Rigby:PD'],
 ['SLF', 'Super Loucos F.C.', 'FERNANDO', 'Kakashi Hatake', '4-1-2-3', 'Toon Force e poder máximo', '#951937', '#f7ce83', 'Saitama:GOL|Zoro:LD|Vegeta:ZAG|All Might:ZAG|Ichigo:LE|Naruto Uzumaki:VOL|Gojo Satoru:MC|Goku:MC|Pica-Pau Biruta:PE|Luffy Gear 5:CA|Arale Norimaki:PD'],
 ['TTS', 'Tung Tung Sahurr FC', 'BRUNO', 'Kido', '4-3-3', 'Amistoso dos memes', '#e9c45b', '#065f46', 'Bolinha de Golfe:GOL:89|Claude:LD:89|Pablo Escobar:ZAG:92|Fubuki:ZAG:94|Sharex:LE:87|Fortune Dragon:VOL:88|Pantera Cor-de-Rosa:MEI:91|Spike Spiegel:VOL:89|Elgato Sahur:PE:92|Cachorro Orelha:CA:93|Tralalero Tralala:PD:90'],
 ['IJU', 'Injustice United', 'A definir', 'Lex Luthor', '4-3-3', 'O poder da união', '#841e37', '#f4d58a', 'Aracnídeo:GOL|Doutor Perdição:VOL|Golias Esmeralda:ZAG|Relâmpago Escarlate:LD|Garras de Aço:LE|Cavaleiro das Sombras:MC|Mestre Magnético:VOL|Velocista Sombrio:PD|Palhaço do Caos:PE|Homem de Aço:CA|Titã Cósmico:ZAG'],
 ['GDF', 'Green Devils F.C.', 'A definir', 'Pep Laricola', '4-1-2-3', 'A equipe que viaja no jogo', '#087048', '#f7d474', 'São Marola:GOL|Cafumaça:LD|Thiago Seda:ZAG|Beckhambauer:ZAG|Roberto Carburador:LE|Dichavinho:VOL|Toni Kush:MC|Zinedine Zaza:MC|Garrincha de Prensado:PD|Ronaldo Laricômeno:CA|Neymarola:PE'],
 ['LIM','Limoeiro F.C.','A definir','Franjinha','4-2-3-1','Verde e amarelo • Desde 1963','#ffda43','#07532c','Magali:GOL|Xaveco:LD|Capitão Feio:ZAG|Anjinho:ZAG|Milena:LE|Chico Bento:VOL|Cascão:VOL|Floquinho:PD|Cebolinha:MEI|Sansão:PE|Mônica:CA']
];

const POS=['GOL','LD','ZAG','LE','VOL','MC','MEI','ME','MD','PE','PD','CA','ATA'];
const SECTOR=p=>p==='GOL'?'GOL':['LD','LE','ZAG'].includes(p)?'ZAG':['VOL','MC','MEI','ME','MD'].includes(p)?'MEI':'ATA';
const AURAS={GOL:'Muralha lendária',ZAG:'Corte salvador',MEI:'Visão de jogo',ATA:'Instinto de artilheiro'};
const ATTR=['RIT','CHU','PAS','DEF','FÍS','MEN'];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)); const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now();
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const weighted=(a,fn)=>{const eligible=a.map(x=>({x,w:Math.max(0,Number(fn(x))||0)})).filter(z=>z.w>0);if(!eligible.length)return null;let r=Math.random()*eligible.reduce((s,z)=>s+z.w,0);for(const z of eligible){r-=z.w;if(r<0)return z.x;}return eligible.at(-1).x;};
// Tera positional ratings, inspired by FIFA/FC; independent weighting model.
const DETAIL_GROUPS=[
 ['Ritmo',[['acc','Aceleração'],['spd','Velocidade']]],
 ['Chute',[['fin','Finalização'],['pow','Força do chute'],['lng','Chute de longe'],['att','Posicionamento ofensivo'],['pen','Pênaltis']]],
 ['Passe',[['short','Passe curto'],['long','Passe longo'],['vis','Visão de jogo'],['cross','Cruzamento'],['curve','Curva']]],
 ['Drible',[['dri','Drible'],['control','Controle de bola'],['agi','Agilidade'],['bal','Equilíbrio'],['react','Reações'],['calm','Compostura']]],
 ['Defesa',[['mark','Marcação'],['inter','Interceptações'],['tackle','Desarme'],['slide','Carrinho']]],
 ['Físico',[['str','Força'],['sta','Resistência'],['jump','Impulsão'],['agg','Agressividade']]],
 ['Goleiro',[['div','Elasticidade'],['hand','Manejo'],['kick','Reposição'],['ref','Reflexos'],['gpos','Posicionamento']]]
];
const DETAIL_KEYS=DETAIL_GROUPS.flatMap(g=>g[1].map(a=>a[0]));
const OVR_WEIGHTS={
 GOL:{div:21,hand:21,kick:8,ref:25,gpos:23,react:2},
 ZAG:{mark:17,inter:15,tackle:16,slide:9,str:12,jump:8,react:8,spd:5,short:5,calm:5},
 LD:{acc:10,spd:10,cross:12,sta:12,mark:9,inter:9,tackle:12,slide:7,short:8,control:6,react:5},
 LE:{acc:10,spd:10,cross:12,sta:12,mark:9,inter:9,tackle:12,slide:7,short:8,control:6,react:5},
 VOL:{inter:16,tackle:14,mark:11,short:14,long:10,vis:8,sta:9,str:7,react:6,calm:5},
 MC:{short:17,long:14,vis:14,control:13,dri:8,sta:10,react:7,inter:7,calm:6,lng:4},
 MEI:{vis:17,short:14,control:16,dri:14,agi:9,att:10,fin:8,long:5,react:4,calm:3},
 ME:{acc:9,spd:9,dri:13,control:12,cross:16,short:10,vis:9,sta:10,agi:6,inter:3,att:3},
 MD:{acc:9,spd:9,dri:13,control:12,cross:16,short:10,vis:9,sta:10,agi:6,inter:3,att:3},
 PE:{acc:15,spd:14,dri:17,control:12,cross:12,agi:8,fin:8,att:7,vis:4,sta:3},
 PD:{acc:15,spd:14,dri:17,control:12,cross:12,agi:8,fin:8,att:7,vis:4,sta:3},
 CA:{fin:24,att:15,pow:12,react:10,control:9,calm:8,spd:6,acc:5,str:6,jump:5},
 ATA:{fin:19,att:14,control:13,dri:12,spd:10,acc:8,pow:8,react:6,calm:6,short:4}
};
const detailValue=(d,k)=>Number(d?.[DETAIL_KEYS.indexOf(k)])||25;
function overallExact(pos,d){const w=OVR_WEIGHTS[pos]||OVR_WEIGHTS.MC;return Object.entries(w).reduce((n,[k,v])=>n+detailValue(d,k)*v,0)/Object.values(w).reduce((a,b)=>a+b,0);}
const calculateOverall=(pos,d)=>Math.round(clamp(overallExact(pos,d),25,99));
function detailProfile(pos,ovr,seed='',legacy){const sec=SECTOR(pos);const base=legacy||({GOL:[ovr-22,ovr-34,ovr-7,ovr+3,ovr,ovr+5],ZAG:[ovr-3,ovr-15,ovr-6,ovr+5,ovr+4,ovr],MEI:[ovr,ovr-3,ovr+5,ovr-12,ovr-4,ovr+4],ATA:[ovr+4,ovr+5,ovr-2,ovr-27,ovr,ovr+1]}[sec]);const groupBases=[base[0],base[1],base[2],sec==='GOL'?ovr-24:(base[0]+base[2]+base[5])/3,base[3],base[4],sec==='GOL'?ovr:Math.max(10,ovr-58)];const hash=Array.from(String(seed)).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);let i=0;let d=DETAIL_GROUPS.flatMap(([_,keys],g)=>keys.map(([k])=>{const noise=((hash+i++*17)%9)-4;const special=k==='react'||k==='calm'?base[5]:groupBases[g];return Math.round(clamp(special+noise,10,99));}));const w=OVR_WEIGHTS[pos]||OVR_WEIGHTS.MC;for(let j=0;j<100&&calculateOverall(pos,d)!==ovr;j++){const sign=calculateOverall(pos,d)<ovr?1:-1;d=d.map((v,k)=>w[DETAIL_KEYS[k]]?clamp(v+sign,10,99):v);}return d;}
function groupRatings(d){return DETAIL_GROUPS.map(g=>Math.round(avg(g[1].map(([k])=>detailValue(d,k)))));}
function derivedAttrs(d){const g=groupRatings(d);return [g[0],g[1],g[2],g[4],g[5],Math.round(avg(['react','calm','vis','att'].map(k=>detailValue(d,k))))];}
function withDetails(p){const detail=Array.isArray(p.detail)&&p.detail.length===DETAIL_KEYS.length?p.detail:detailProfile(p.pos,p.ovr,p.id,p.attrs);return {...p,detail,ovr:calculateOverall(p.pos,detail),attrs:derivedAttrs(detail)};}
function returnLeg(t){
 if(!t||t.ids.length!==20||t.games.length!==190)return t;
 return {...t,games:[...t.games,...t.games.map(g=>game('R'+(g.round+19)+'-'+g.id.split('-').at(-1),'Rodada '+(g.round+19),g.slots[1],g.slots[0],{round:g.round+19,draw:true}))]};
}
const isOfficial=id=>RAW.some(row=>row[0]===id);
const clubFields=['manualXI','shirtNumbers','name','coach','strategy','gamePlans','rivalId','occupancy','creator','formation','motto','color','bg','groundName','crestData'];
// Match by athlete ID, including across transfers. The destination owns all training data.
function mirrorClubs(source,target){
 const incoming=new Map(source.filter(t=>isOfficial(t.id)&&target.some(z=>z.id===t.id)).map(t=>[t.id,t]));
 const active=new Set([...incoming.values()].flatMap(t=>t.players.map(p=>p.id)));
 const local=new Map(target.flatMap(t=>t.players.map(p=>[p.id,p])));
 const removed=target.filter(t=>incoming.has(t.id)).flatMap(t=>t.players.filter(p=>!active.has(p.id)));
 const displaced=new Set();
 for(const t of target)if(!incoming.has(t.id))for(const p of t.players)if(active.has(p.id)&&removed.length)displaced.add(removed.shift());
 for(const t of target)for(const p of t.inactivePlayers||[])if(!local.has(p.id))local.set(p.id,p);
 const replacements=[...displaced];
 return target.map(t=>{
  const club=incoming.get(t.id);
  if(!club){
   if(!t.players.some(p=>active.has(p.id)))return t;
   return {...t,players:t.players.flatMap(p=>active.has(p.id)?(replacements.length?[replacements.shift()]:[]):[p])};
  }
  const next={...t,official:true};
  for(const key of clubFields)next[key]=club[key];
  next.inactivePlayers=[...(t.inactivePlayers||[]),...t.players].filter(p=>!active.has(p.id)&&!displaced.has(p));
  next.players=club.players.map((p,i)=>{
   const prev=local.get(p.id);
   if(!prev){
    const out=t.players[i];
    return {...athlete(p.id,p.name,p.pos,out&&!active.has(out.id)?out.ovr:55,p.story),photo:p.photo,weightKg:p.weightKg,heightCm:p.heightCm,foot:p.foot};
   }
   if(prev.pos===p.pos&&prev.name===p.name&&prev.foot===p.foot&&prev.weightKg===p.weightKg&&prev.heightCm===p.heightCm&&(prev.photo||null)===(p.photo||null))return prev;
   const updated={...prev,photo:p.photo,name:p.name,pos:p.pos,weightKg:p.weightKg,heightCm:p.heightCm,foot:p.foot,aura:AURAS[SECTOR(p.pos)]};
   if(prev.pos===p.pos)return updated;
   const rated=withDetails(updated);
   return {...rated,skill:overallExact(p.pos,rated.detail)};
  });
  return next;
 });
}
// A saved Cup can predate editable shirts. Only overlay numbers when
// every frozen player still belongs to the same official roster.
function cupShirts(teams,clubs){
 if(!clubs)return teams
 const byClub=new Map(clubs.map(t=>[t.id,t.shirtNumbers]))
 let changed=false
 const result=teams.map(t=>{
  const shirts=byClub.get(t.id)
  if(!shirts||!t.players.every(p=>Object.hasOwn(shirts,p.id)))return t
  if(t.players.every(p=>shirts[p.id]===t.shirtNumbers?.[p.id]))return t
  changed=true
  return {...t,shirtNumbers:shirts}
 })
 return changed?result:teams
}
function saveClubs(d,inLeague,clubs){
 const previous=inLeague?d.league.clubs:d.teams;
 const changed=clubs.some((t,i)=>t!==previous[i]&&isOfficial(t.id));
 if(inLeague)return {...d,teams:changed?mirrorClubs(clubs,d.teams):d.teams,league:{...d.league,clubs}};
 return {...d,teams:clubs,league:d.league&&changed?{...d.league,clubs:mirrorClubs(clubs,d.league.clubs)}:d.league};
}
function migrateClubs(d){
 if(!d?.teams||d.sharedClubs)return d;
 // Choose transfers as a group so a player cannot end up on two official teams.
 const originalPlayers=new Map();
 for(const [id,,,,,,,,roster] of RAW)roster.split('|').forEach((entry,i)=>{
  const [name,pos]=entry.split(':');
  originalPlayers.set(id+'-'+i,{name,pos});
 });
 const originalOrder=t=>t.players.length===RAW.find(row=>row[0]===t.id)[8].split('|').length&&t.players.every((p,i)=>p.id===t.id+'-'+i);
 const useLeague=d.teams.filter(t=>isOfficial(t.id)).every(originalOrder);
 const cupById=new Map(d.teams.flatMap(t=>t.players.map(p=>[p.id,p])));
 const leagueById=new Map((d.league?.clubs||[]).flatMap(t=>t.players.map(p=>[p.id,p])));
 const teams=d.teams.map(t=>{
  const row=RAW.find(r=>r[0]===t.id);
  if(!row)return t;
  const next={...t,official:true},other=d.league?.clubs.find(c=>c.id===t.id);
  if(!other)return next;
  // Keep single-mode customizations. The Cup is authoritative for conflicting legacy edits.
  const [,name,creator,coach,formation,motto,color,bg]=row;
  const defaults={name,creator,coach,formation,motto,color,bg,groundName:'',crestData:null};
  for(const key of clubFields)if((t[key]??defaults[key])===defaults[key]&&other[key]!=null)next[key]=other[key];
  next.players=(useLeague?other:t).players.map(p=>{
   const base=originalPlayers.get(p.id),cup=cupById.get(p.id),league=leagueById.get(p.id);
   if(!cup||!league)return p;
   return {...p,name:cup.name===base?.name?league.name:cup.name,pos:cup.pos===base?.pos?league.pos:cup.pos};
  });
  return next;
 });
 const cup=d.league?mirrorClubs(teams,d.teams):teams;
 return {...d,sharedClubs:true,teams:cup,league:d.league?{...d.league,clubs:mirrorClubs(cup,d.league.clubs)}:d.league};
}
// Only migrate known defaults once. Keep edited fields, IDs, transfers and progression.
const previousSquads={
 MBJ:{"players": "Zeca Salgadinho:GOL|Peso Álvares Cabral:LD|Charlie Brownie:ZAG|Kong Fu Banha:ZAG|Mano Brownie:LE|Rock Balbanha:VOL|Tetanic:MC|Zumbi dos Jantares:MEI|Cordilheira dos Grandes:PD|Bola 8:CA|Inchado de Assis:PE"},
 REU:{"name": "Red Eyes United", "players": "Dark Hole:GOL|Magic Cylinder:LD|Trap Hole:ZAG|Mirror Force:ZAG|Sakuretsu Armor:LE|Pote da Ganância:VOL|Zinedine Zidane (C):MC|Guerreiro Elfo:MC|Dragão Negro:PE|Mago Negro:CA|Dragão Branco:PD"},
 CFC:{"name": "Cancelados F.C.", "coach": "Ninguém (Todos Banidos)", "motto": "O BAN É TEMPORÁRIO, A GLÓRIA É ETERNA", "color": "#d6ad50", "bg": "#18181b", "players": "4lan Mãozinha:GOL|Kake Pede Foto:LD|Montanha Caloteiro:ZAG|paiTT Cadeirada:ZAG|Element Mãos de Pedra:LE|brTT Dono das Câmeras:MC|MiT Calças Largas:MC|Toboco do Osso:MEI|Daenerys Fresco:PE|Rakin:CA|Kami Nordestino:PD"},
 JRF:{"coach": "Mister Caos", "players": "Cachorro do Goleiro Bruno:GOL|Elize Matsunaga:LD|Doca Urso:ZAG|Castor de Andrade:ZAG|Suzane von Richthofen:LE|Eric Harris:MC|Osama Bin Laden:MC|Greenwood:PD|Robinho:PE|Adriano da Nóbrega:CA|Ronnie Lessa:CA"},
 MLB:{"formation": "4-2-3-1", "players": "Van der Saco:GOL|Castrado Junior:LD|Sérgio Rombo:ZAG|Virgem Viu Dick:ZAG|Ioio Estragado:LE|Pitbull Banguela:VOL|Casemilho:VOL|Luka Podríc:MEI|Triatleta de Paula:PE|Alexandre Quack:CA|Foden Doku:PD"},
 XPP:{"name": "Zoios Azuis", "coach": "Seu Madruga", "motto": "Olhar de gelo, coração de fogo", "color": "#119ce4", "bg": "#061632", "players": "Irmão do Giovanni:GOL|Pica Longa:LD|Pica Cor de Rosa:ZAG|Negão da Piroca:ZAG|Enzo Savi:LE|Victor Ramlow:VOL|Pantera Cor de Pau:MC|Pica-Sônica:MEI|Curupira:PE|Saci:CA|Enzo Amaral:PD"},
 SLF:{"coach": "Casimiro", "formation": "4-3-3", "motto": "Resenha máxima, receba e caixa!", "color": "#a3e635", "bg": "#202026", "players": "Alanzoka:GOL|Luva de Pedreiro:LD|Balestrin:ZAG|Cariani:ZAG|Cocielo:LE|Igão:VOL|Felipe Neto:MEI|Coringa:MEI|Whindersson:PE|Fred Bruno:CA|Enaldinho:PD"},
 TTS:{"coach": "Luxemburgo", "motto": "O pofexô mandou: ninguém segura o Sahurr!", "players": "Bolinha de Golfe:GOL|Claude:LD|Pablo Escobar:ZAG|Fubuki:ZAG|Sherex:LE|Fortune Dragon:VOL|Pantera Cor-de-Rosa:MEI|Spike Spiegel:VOL|Tung Tung Sahurr:PE|Cachorro Orelha:CA|Tralarero Tralala:PD"},
 IJU:{"coach": "Alexandre Luthor", "formation": "3-5-2", "players": "Devorador:GOL|Doutor Perdição:ZAG|Apocalíptico:ZAG|Imparável:ZAG|Doutor Tentáculo:ME|Colosso Veneno:VOL|Mestre Magnético:VOL|Velocista Sombrio:MD|Palhaço do Caos:MEI|Senhor Ômega:ATA|Titã Cósmico:CA"}
};
function migratePosters(d){
 if(!d?.teams||d.postersV1)return d;
 const refresh=t=>{
  const before=previousSquads[t.id];
  if(!before)return t;
  const [,name,,coach,formation,motto,color,bg,roster]=RAW.find(r=>r[0]===t.id);
  const next={...t};
  for(const [key,value] of Object.entries({name,coach,formation,motto,color,bg})){
   if(key in before&&t[key]===before[key])next[key]=value;
  }
  if(['XPP','CFC'].includes(t.id)&&next.name===name){
   delete next.crestData;
   if(['Estádio Olho do Dragão','Arena do Último Aviso'].includes(t.groundName))next.groundName='';
  }
  if(before.players){
   const original=before.players.split('|'),updated=roster.split('|');
   next.players=t.players.map(p=>{
    const i=original.findIndex((_,j)=>p.id===playerPrefix(t.id)+j);
    if(i<0)return p;
    const [oldName,oldPos]=original[i].split(':');
    if(p.name!==oldName)return p;
    const [name,role]=updated[i].split(':'),pos=p.pos===oldPos?role:p.pos;
    if(pos===p.pos)return {...p,name};
    const base=athlete(p.id,p.name,p.pos,p.initialOvr??p.ovr);
    const target=athlete(p.id,name,pos,p.initialOvr??p.ovr);
    return {...p,name,pos,aura:target.aura,story:p.story===base.story?target.story:p.story};
   });
  }
  return next;
 };
 return {...d,postersV1:true,teams:d.teams.map(refresh),league:d.league&&{...d.league,clubs:d.league.clubs.map(refresh)}};
}
function refreshCartoon(d){
 if(!d?.teams||d.cartoonV2)return d;
 const club=RAW.find(row=>row[0]==='XPP'),names=club[8].split('|').map(entry=>entry.split(':')[0])
 const old=previousSquads.XPP.players.split('|').map(entry=>entry.split(':')[0])
 const legacy=name=>/^(xupaypa[lu]( fc)?|zoios azuis)$/i.test(name)
 function update(obj){
  if(!obj||typeof obj!=='object')return obj
  if(Array.isArray(obj)){const a=obj.map(update);return a.every((v,i)=>v===obj[i])?obj:a}
  const out={...obj}
  for(const [key,value] of Object.entries(obj)){
   if(value&&typeof value==='object')out[key]=update(value)
   if(['runner','champion','bronze','teamName'].includes(key)&&legacy(value))out[key]=club[1]
  }
  if(obj.id==='XPP'&&legacy(obj.name)){
   Object.assign(out,{name:club[1],coach:club[3],formation:club[4],motto:club[5],crestData:null})
  }
  for(const [id,key] of [[obj.player||obj.id,'name'],[obj.assist,'assistName'],[obj.passer,'passerName']]){
   if(typeof id!=='string'||!/^XPP-([0-9]|10)$/.test(id))continue
   const index=Number(id.slice(4))
   if(obj[key]===old[index]){
    out[key]=names[index]
    if(typeof out.text==='string')out.text=out.text.replaceAll(old[index],names[index])
   }
  }
  return Object.keys(out).every(k=>out[k]===obj[k])?obj:out
 }
 return {...update(d),cartoonV2:true}
}
function withLimoeiro(d){
 if(!d?.teams||d.teams.some(t=>t.id==='LIM'))return d;
 const teams=d.teams.slice(),index=teams.findIndex(t=>!isOfficial(t.id));
 teams.splice(index<0?teams.length:index,0,INITIAL_TEAMS().find(t=>t.id==='LIM'));
 return {...d,teams,league:admitNew(d.league,teams)};
}
function migrateRatings(input){
 const d=withLimoeiro(refreshCartoon(migratePosters(migrateIdentity(migrateBanhaball(expandClubs(migrateClubs(upgradeAttributes(input))))))));
 if(!d||d.rules38)return d;
 const tournament=d.tournament&&{...d.tournament,games:d.tournament.games.filter(g=>g.id!=='RESET')};
 const archive=d.cupArchive||[],cupArchive=archive.filter(g=>g.gameId!=='RESET');
 const history=d.history.map(h=>{
  const live=h.edition===d.edition;
  const games=live&&tournament?tournament.games:cupArchive.filter(x=>x.edition===h.edition).map(x=>({id:x.gameId,result:x.result,stage:x.result.stage}));
  const gf=games.find(g=>g.id==='GF')?.result;
  const reset=live&&d.tournament?.games.some(g=>g.id==='RESET')||archive.some(g=>g.edition===h.edition&&g.gameId==='RESET');
  if(+h.edition!==7&&(!reset||!gf))return h;
  const id=+h.edition===7?'KMK':winner(gf),ct=teamOf(d.teams,id);
  const runner=gf?.teams.find(x=>x!==id);
  const top=games.length?aggregate({games})[0]:null;
  return {...h,championId:id,champion:ct?.name||'Kamikaze FC',creator:ct?.creator||'STARK',
   runner:teamOf(d.teams,runner)?.name||(h.championId===id?h.runner:h.champion),
   star:top?top.name+' ('+top.influence+' pts)':h.star,
   mvp:gf?.mvp?gf.mvp.name+' ('+gf.mvp.influence+' pts)':h.mvp,
   campaign:games.length?games.filter(g=>g.result?.teams.includes(id)).map(({stage,result:r})=>(stage||r.stage)+': '+r.teams[0]+' '+r.score.join('x')+' '+r.teams[1]+(r.pen?' ('+r.pen.join('x')+' pên)':'')):h.campaign?.filter(x=>!x.includes('Desempate'))};
 });
 const l=d.league,league=l&&{...l,fixtures:Object.fromEntries(DIVS.map(k=>[k,returnLeg(l.fixtures[k])]))};
 const pool=resolveBetTickets(d.pool||emptyPool(),key=>key?.endsWith(':RESET'));
 const next={...d,tournament,history,cupArchive,league,pool,rules38:true};
 return d.tournament?.games.some(g=>g.id==='RESET')?finishEdition(next):next;
}
function upgradeAttributes(data){if(!data||data.ratingModel===1)return data;const clubs=ts=>(ts||[]).map(t=>({...t,players:t.players.map(withDetails)}));return {...data,ratingModel:1,teams:clubs(data.teams),league:data.league?{...data.league,clubs:clubs(data.league.clubs)}:data.league};}
function athlete(id,name,pos,ovr,story=''){const s=SECTOR(pos);const offsets={GOL:[-22,-34,-7,3,0,5],ZAG:[-3,-15,-6,5,4,0],MEI:[0,-3,5,-12,-4,4],ATA:[4,5,-2,-27,0,1]}[s];return withDetails({id,name,pos,ovr,initialOvr:ovr,skill:ovr,morale:70,fitness:90,careerGames:0,aura:AURAS[s],attrs:offsets.map((n,i)=>clamp(ovr+n+((id.length*7+i*3)%5)-2,25,99)),story:story||`Atleta inscrito na Copa Tera. Atua como ${pos} e contribui com ${AURAS[s].toLowerCase()} em campo.`});}
const INITIAL_TEAMS=()=>RAW.map(([id,name,creator,coach,formation,motto,color,bg,roster])=>({id,name,creator,coach,formation,motto,color,bg,official:true,players:balancedRoster(id,roster)}));
// Keep the club ID for fixtures and give the replacement squad its own stats.
const playerPrefix=id=>id==='MBJ'?'MBJ-b-':id+'-';
// Each row matches the source poster, independent of the order on the pitch.
const POSTERS={
 LIM:[12,[1,2,3,4,6,5,8,7,10,11,9],10],
 IJU:[0,[11,9,7,10,5,8,6,4,3,2,1],11],
 XPP:[13,[11,9,7,10,8,5,6,4,3,2,1]],
 CFC:[2,[7,9,11,8,5,10,2,3,4,6,1],9],
 GDF:[3,[7,9,11,8,5,10,2,3,4,6,1]],
 TTS:[4,[11,6,7,10,8,4,5,3,9,2,1]],
 SLF:[5,[7,9,11,8,5,10,2,3,4,6,1],10],
 MBJ:[6,[11,9,7,10,5,8,6,3,4,2,1]],
 KMK:[7,[11,9,7,10,8,5,6,4,3,2,1]],
 JRF:[8,[8,9,11,5,10,7,6,3,4,2,1],9],
 PAR:[9,[11,9,7,10,8,5,6,4,3,2,1]],
 MLB:[10,[7,9,11,5,10,8,2,3,4,6,1]],
 REU:[11,[9,10,11,8,6,7,3,4,5,2,1],7]
};
const standardNumbers=[1,2,3,4,6,5,8,10,11,9,7];
const SHIRTS={
 LIM:POSTERS.LIM[1],
 KMK:standardNumbers,XPP:standardNumbers,PAR:standardNumbers,SLF:standardNumbers,
 MBJ:[1,2,3,4,6,5,8,10,7,9,11],GDF:[1,2,3,4,6,5,8,10,7,9,11],
 IJU:[1,5,3,2,6,10,8,7,11,9,4],CFC:[1,6,3,4,2,5,8,10,7,9,11],
 JRF:[1,2,3,4,6,5,10,7,11,9,8],MLB:[1,6,3,4,2,5,8,10,7,9,11],
 REU:[1,2,4,5,3,6,7,8,9,10,11],TTS:[1,2,3,9,5,10,8,4,11,6,7]
};
function squadNo(t,p,i){
 return t.shirtNumbers?.[p.id]??originalShirt(t,p,i)
}
function transferShirt(team,outgoing,incoming){
 if(!team.shirtNumbers)return {}
 const {[outgoing]:number,...rest}=team.shirtNumbers
 return {shirtNumbers:{...rest,[incoming]:number}}
}
// Captaincy and poster art belong to the original slot, independently of the visible jersey.
function originalShirt(t,p,i){
 const numbers=SHIRTS[t.id];
 if(!numbers)return i+1;
 const original=n=>playerPrefix(t.id)+n;
 const index=numbers.findIndex((_,j)=>original(j)===p.id);
 if(index>=0)return numbers[index];
 const missing=numbers.filter((_,j)=>!t.players.some(q=>q.id===original(j)));
 return missing[t.players.filter(q=>!q.id.startsWith(playerPrefix(t.id))).findIndex(q=>q.id===p.id)]??i+1;
}
function captainSlot(team,slots){
 const number=POSTERS[team.id]?.[2];
 return (number&&slots.find(z=>z.player&&originalShirt(team,z.player,0)===number))||slots.find(z=>z.pos==='ZAG')||slots[0];
}
function admitNew(l,teams){
 if(!l||DIVS.some(d=>l.fixtures[d].games.some(g=>g.result)))return l;
 const newcomers=teams.filter(t=>['IJU','GDF','LIM'].includes(t.id)&&!l.clubs.some(c=>c.id===t.id));
 if(!newcomers.length)return l;
 const available=l.groups.D.filter(id=>{
  const c=l.clubs.find(t=>t.id===id);
  return !c?.crestData&&!c?.uniform&&!c?.groundName&&c?.creator==='CPU • Clube fictício'&&id.startsWith('GEN-')&&c?.players.length===11&&c.players.every(p=>p.id.startsWith(id+'-'))&&!c.inactivePlayers?.length;
 }).reverse();
 if(available.length<newcomers.length)return l;
 const replacements=new Map(newcomers.map((t,i)=>[available[i],{...t,players:t.players.map(p=>({...athlete(p.id,p.name,p.pos,55),foot:p.foot}))}]));
 const swap=id=>replacements.get(id)?.id??id;
 const d=l.fixtures.D;
 return {...l,clubs:l.clubs.map(t=>replacements.get(t.id)||t),groups:{...l.groups,D:l.groups.D.map(swap)},
  fixtures:{...l.fixtures,D:{...d,ids:d.ids.map(swap),games:d.games.map(g=>({...g,slots:g.slots.map(swap)}))}}};
}
function expandClubs(d){
 if(!d?.teams||d.expanded12)return d;
 const rename=t=>t.id==='XPP'?{...t,name:'Zoios Azuis',crestData:undefined}:t;
 const teams=d.teams.map(rename);
 const extra=INITIAL_TEAMS().filter(t=>['IJU','GDF'].includes(t.id)&&!teams.some(c=>c.id===t.id));
 const custom=teams.findIndex(t=>!isOfficial(t.id));
 teams.splice(custom<0?teams.length:custom,0,...extra);
 const league=d.league&&admitNew({...d.league,clubs:d.league.clubs.map(rename)},teams);
 const label=name=>/^xupaypa[lu]( fc)?$/i.test(name)?'Zoios Azuis':name;
 const history=(d.history||[]).map(h=>({...h,champion:h.championId==='XPP'?'Zoios Azuis':label(h.champion),runner:label(h.runner),bronze:label(h.bronze)}));
 return {...d,expanded12:true,teams,league,history};
}
function migrateBanhaball(d){
 if(!d?.teams||d.banhaball)return d;
 const [,name,,,formation,motto,color,bg,roster]=RAW.find(row=>row[0]==='MBJ');
 const replace=t=>{
  if(t.id!=='MBJ')return t;
  return {...t,name,formation,motto,color,bg,crestData:null,
   inactivePlayers:[...(t.inactivePlayers||[]),...t.players],
   players:balancedRoster(t.id,roster)};
 };
 const label=value=>/^meia boca jr\.?$/i.test(value)?name:value;
 const history=(d.history||[]).map(h=>({...h,champion:h.championId==='MBJ'?name:label(h.champion),runner:label(h.runner),bronze:label(h.bronze)}));
 return {...d,banhaball:true,history,teams:d.teams.map(replace),
  league:d.league&&{...d.league,clubs:d.league.clubs.map(replace)}};
}
function migrateIdentity(d){
 if(!d?.teams||d.identityV2)return d;
 const previous={
  MBJ:['#f8bb52','#692711','La Bombonerinha'],
  XPP:['#46dafa','#43218a','Arena Pix na Conta'],
  IJU:['#e8c87d','#630f26','Estádio Injustice United'],
  GDF:['#ecc66d','#075238','Estádio Green Devils']
 };
 const refresh=t=>{
  const old=previous[t.id];
  if(!old)return t;
  const [,,,,,motto,color,bg]=RAW.find(row=>row[0]===t.id);
  const next={...t};
  if(t.color===old[0]&&t.bg===old[1])Object.assign(next,{color,bg});
  if(t.groundName?.trim()===old[2])next.groundName='';
  if(t.id==='XPP'&&t.motto==='RESENHA • RAÇA • CAOS')next.motto=motto;
  return next;
 };
 return {...d,identityV2:true,teams:d.teams.map(refresh),league:d.league&&{...d.league,clubs:d.league.clubs.map(refresh)}};
}
const HISTORY=FIRST_TITLES.map(t=>({...t})).reverse();
function restartCompetitions(d){
 const saved=HISTORY.map(title=>({...d.history.find(h=>Number(h.edition)===title.edition&&h.championId===title.championId),...title}));
 const teams=d.teams.map(t=>({...t,players:t.players.map(p=>({...athlete(p.id,p.name,p.pos,p.initialOvr??p.ovr,p.story),foot:p.foot}))}));
 const cupArchive=saveCupArchive(d).filter(x=>Number(x.edition)>=1&&Number(x.edition)<=5&&x.gameId!=='RESET');
 const removed=k=>k?.startsWith('league:')||k?.startsWith('cup:')&&!/^cup:[1-5]:/.test(k);
 const pool=resolveBetTickets(d.pool||emptyPool(),removed);
 return {...d,teams,league:newLeague(teams),tournament:null,edition:6,transfers:[],history:saved,cupArchive,cancelledCups:[],
 news:(d.news||[]).filter(n=>/^Copa #[1-5](?:$|\s)/.test(n.context)),pool:{...pool,tickets:pool.tickets.filter(ticket=>!(ticket.legs||[ticket]).every(l=>removed(l.matchKey)))},updatedAt:Date.now()};
}
const FORMATS={double:'8 Times • Mata-Mata + Repescagem',ten:'10 Times • Escolha Manual da Preliminar',tenDouble:'10 Times • Preliminar + Repescagem',twelve:'12 Times • Preliminar + Mata-Mata',twelveDouble:'12 Times • Preliminar + Repescagem',thirteen:'13 Times • Preliminar + Mata-Mata',thirteenDouble:'13 Times • Preliminar + Repescagem',league:'Pontos Corridos'};
const EMPTY=()=>({version:4,cartoonV2:true,postersV1:true,identityV2:true,banhaball:true,expanded12:true,sharedClubs:true,ratingModel:1,rules38:true,editionAlignment:EDITION_ALIGNMENT,edition:6,teams:INITIAL_TEAMS(),history:HISTORY,tournament:null,friendlies:[],league:null,pool:emptyPool(),friendlyDraft:uid(),updatedAt:0});
const LOCAL='copa-tera-oficial-v1';
// Read legacy saves once. Immutable blocks are compressed only when changed.
const blocks=new WeakMap();
async function encodeGames(rows,archived=false){
 // The active fixtures keep fine-grained updates. Immutable archives use
 // fewer blobs so long careers fit the browser's file descriptor budget.
 const size=archived?80:10;
 const result=[];
 for(let i=0;i<rows.length;i+=size){
  const part=rows.slice(i,i+size);
  let cache=blocks.get(part[0]);
  if(!cache||cache.part.length!==part.length||part.some((g,j)=>cache.part[j]!==g)){
   const raw=new Blob([JSON.stringify(part)]);
   const blob=typeof CompressionStream==='function'?await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).blob():raw;
   cache={part,blob,gzip:blob!==raw};blocks.set(part[0],cache);
  }
  result.push({blob:cache.blob,gzip:cache.gzip});
 }
 return result;
}
// Keep only one expanded archive block for the currently inspected report.
// Blob references stay in blocks so a subsequent save needs no re-encoding.
// Preserve the names as played without expanding ten reports for each search.
const archiveNames=new WeakMap()
function reportNames(result){
 return archiveNames.get(result)??result.teamSnapshot?.map(team=>team?.name)
}
let lastArchiveBlock=null;
function shrinkReports(rows,bytes){
 const key={};
 const read=()=>{
  if(lastArchiveBlock?.key!==key){
   const decoded=JSON.parse(new TextDecoder().decode(gunzipSync(bytes)));
   lastArchiveBlock={key,decoded};
  }
  return lastArchiveBlock.decoded;
 };
 for(const [i,row] of rows.entries()){
  if(!row.result)continue;
  if(Array.isArray(row.result.teamSnapshot))archiveNames.set(row.result,reportNames(row.result))
  for(const field of ['events','stats','clips','teamSnapshot','penalties']){
   if(!row.result[field])continue;
   Object.defineProperty(row.result,field,{enumerable:true,configurable:true,get(){return read()[i].result[field]}});
  }
 }
}
async function decodeGames(chunks,compact=false){
 const rows=[];
 for(const {blob,gzip} of chunks){
  const bytes=compact&&gzip&&typeof gunzipSync==='function'?new Uint8Array(await blob.arrayBuffer()):null;
  const part=bytes?JSON.parse(new TextDecoder().decode(gunzipSync(bytes))):JSON.parse(await (gzip?new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))):blob).text());
  if(bytes)shrinkReports(part,bytes);
  blocks.set(part[0],{part,blob,gzip});rows.push(...part);
 }
 return rows;
}
async function transformSave(d,convert){
 const l=d.league;if(!l)return d;
 const fixtures={},archive=[];
 for(const k of DIVS)fixtures[k]={...l.fixtures[k],games:await convert(l.fixtures[k].games)};
 const seasons=l.archive||[];
 for(let i=0;i<seasons.length;i+=2){
  const batch=await Promise.all(seasons.slice(i,i+2).map(async a=>({...a,matches:await convert(a.matches||[],convert===encodeGames)})));
  archive.push(...batch);
 }
 return {...d,league:{...l,fixtures,archive}};
}
let database;
function localDB(){
 return database??=new Promise((resolve,reject)=>{
  const req=indexedDB.open(LOCAL+'-saves',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('saves');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
// Store shared league blocks once. The recovery copy only references the
// matching immutable blocks in the current snapshot, never another backup.
function saveParts(d){
 return [...Object.values(d.league?.fixtures||{}).map(x=>x.games),...(d.league?.archive||[]).map(x=>x.matches)];
}
async function packSave(data){
 const d=await transformSave(data,encodeGames);
 const pages=saveParts(d);
 const shell=d.league?{...d,league:{...d.league,fixtures:Object.fromEntries(Object.entries(d.league.fixtures).map(([k,t])=>[k,{...t,games:[]}])),archive:d.league.archive.map(a=>({...a,matches:[]}))}}:d;
 const raw=new Blob([JSON.stringify(shell)]);
 const gzip=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
 const body=gzip?await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).blob():raw;
 const summary=['Copa #'+d.edition,d.tournament&&d.tournament.games.filter(g=>g.result).length+' jogos',d.league&&'Liga T'+d.league.season,d.league&&'Rodada '+d.league.round].filter(Boolean).join(' · ');
 return {body,gzip,pages,summary,updatedAt:d.updatedAt,packed:1}
}
function saveBytes(d){
 if(!d)return 0;
 if(!d.packed)return new Blob([JSON.stringify(d)]).size+saveParts(d).flat().reduce((n,x)=>n+(x?.blob?.size||0),0);
 return d.body.size+d.pages.flat().reduce((n,x)=>n+(x?.blob?.size||0),0)
}
async function unpackSave(d,current){
 if(!d)return null;
 if(!d.packed)return migrateRatings(await transformSave(d,decodeGames));
 const raw=d.gzip?new Response(d.body.stream().pipeThrough(new DecompressionStream('gzip'))):d.body;
 const data=JSON.parse(await raw.text()),parts=saveParts(data);
 if(parts.length!==d.pages.length)throw Error('Arquivo incompleto');
 for(let i=0;i<parts.length;i++){
  const blocks=d.pages[i].map((v,j)=>v??current?.pages[i]?.[j]);
  const games=await decodeGames(blocks,i>=4&&parts.length>6);
  for(const g of games)parts[i].push(g)
 }
 return migrateRatings(data)
}
async function savePair(){
 const db=await localDB(),store=db.transaction('saves').objectStore('saves');
 return Promise.all(['current','backup'].map(k=>new Promise((resolve,reject)=>{
 const req=store.get(k);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })))
}
async function readSave(key='current'){
 const [cur,prev]=await savePair();
 if(/^checkpoint[0-2]$/.test(key)){
  const db=await localDB()
  const raw=await new Promise((ok,bad)=>{const q=db.transaction('saves').objectStore('saves').get(key);q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)})
  return restoreCachorroOrelha(await unpackSave(raw))
 }
 if(key==='backup'){
  const data=restoreCachorroOrelha(await unpackSave(prev,cur));
  // Reuse the exact Blob references decoded from this transaction when swapping snapshots.
  if(cur?.packed)priorPack=cur;
  return data;
 }
 const data=restoreCachorroOrelha(await unpackSave(cur));
 if(cur?.packed)priorPack=cur;
 return data;
}
let priorPack=null;
function recoveryCopy(prev,now){
 if(!prev?.packed)return prev;
 return {...prev,pages:prev.pages.map((part,i)=>part.map((v,j)=>v.blob===now.pages[i]?.[j]?.blob?null:v))}
}
async function persist(d,{restoreFrom}={}){
 const db=await localDB(),snapshot=await packSave(d);
 const commit=withBackup=>new Promise((resolve,reject)=>{
  const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
  const read=store.get('current');
  read.onsuccess=()=>{
   const old=read.result;
   if(restoreFrom && old?.updatedAt!==restoreFrom.updatedAt){tx.abort();return}
   if(old?.packed&&old.updatedAt===snapshot.updatedAt&&withBackup)return;
   if(old&&withBackup){
    const prev=priorPack&&priorPack.updatedAt===old.updatedAt?priorPack:old;
    store.put(recoveryCopy(prev,snapshot),'backup')
    // Self-contained rolling checkpoints, one per 30 minute bucket.
    const period=1800000
    if(prev.packed&&Number.isFinite(prev.updatedAt)&&Math.floor(prev.updatedAt/period)!==Math.floor(snapshot.updatedAt/period)){
     store.put(prev,'checkpoint'+(Math.floor(prev.updatedAt/period)%3))
    }
   }else{
    store.delete('backup')
    for(let i=0;i<3;i++)store.delete('checkpoint'+i)
   }
   store.put(snapshot,'current');
  }
 });
 let backup=true;
 try{await commit(true)}catch(e){
  if(restoreFrom||e?.name!=='QuotaExceededError')throw e;
  // Only discard the automatic copy if the replacement commits atomically.
  await commit(false);backup=false;
 }
 priorPack=snapshot;
 if(!d.legacyError)try{localStorage.removeItem(LOCAL)}catch{}
 return backup;
}
let writes=Promise.resolve();
function unpackLocal(raw){if(!raw?.startsWith('LZW1:'))return raw;let dict=[],next=256,w='',out=[];for(let i=5;i<raw.length;i++){const code=raw.charCodeAt(i);if(code===65535){dict=[];next=256;w='';continue;}const entry=code<256?String.fromCharCode(code):dict[code]||(code===next&&w?w+w[0]:null);if(entry===null)throw Error('Backup corrompido');out.push(entry);if(w&&next<65535)dict[next++]=w+entry[0];w=entry;}const str=out.join('');const bytes=new Uint8Array(str.length);for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);return new TextDecoder().decode(bytes);}
function load(){
 try{
  const raw=localStorage.getItem(LOCAL);if(!raw)return EMPTY();
  const d=JSON.parse(unpackLocal(raw));
  if(d?.version===4&&Array.isArray(d.teams))return migrateRatings({...d,pool:d.pool||emptyPool(),friendlyDraft:d.friendlyDraft||uid()});
 }catch{}
 return {...EMPTY(),legacyError:true};
}
const cls={panel:'tera-panel rounded-2xl border border-zinc-800 bg-zinc-900/80',btn:'tera-btn inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-35 disabled:cursor-not-allowed',gold:'tera-gold inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-black text-zinc-950 transition hover:bg-amber-400 disabled:opacity-35 disabled:cursor-not-allowed',input:'tera-input w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-amber-500',muted:'text-xs text-zinc-400'};
function Btn({children,gold=false,className='',...props}){return <button type="button" {...props} className={`${gold?cls.gold:cls.btn} ${className}`}>{children}</button>}
// Tela sem conteúdo: um ícone, uma frase e, quando houver, uma ação.
// Cena desenhada em vetor: cada uma ganha ids próprios.
function Scene({draw,className}){const id=useId().replace(/:/g,'');return <svg className={'scene-art '+(className||'')} viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{__html:draw(id)}}/>}
const SCENES=new Map([[Users,emptyBench],[Shield,emptyBench],[Medal,podiumNight],[Trophy,seasonStage]])
function Empty({icon:Icon=Trophy,title,children,action}){return <div className="empty-state"><Scene draw={SCENES.get(Icon)||emptyGoal}/><h3>{title}</h3>{children&&<p>{children}</p>}{action}</div>}
function Panel({children,className=''}){return <section className={`${cls.panel} ${className}`}>{children}</section>}
function Heading({icon:Icon,title,sub,right}){return <div className="section-intro mb-5"><span className="intro-tile"><Icon size={30}/></span><div className="intro-text"><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{right&&<div className="intro-side">{right}</div>}</div>}
// Ajustes em abas: uma coisa de cada vez, sem rolar.
function SettingsTabs({panels}){const [tab,Tab]=useState(0);return <><div className="quick-path settings-tabs">{panels.map(([name],i)=><button key={name} type="button" aria-pressed={tab===i} onClick={()=>Tab(i)}>{name}</button>)}</div><div className="settings-panel">{panels[tab][1]}</div></>}
function Modal({title,onClose,children}){const box=useRef(null);
 React.useLayoutEffect(()=>{
  const before=document.activeElement,root=box.current
  const controls=()=>[...root.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length)
  controls()[0]?.focus({preventScroll:true})
  const cycle=e=>{
   if(e.key!=='Tab'||root!==Array.from(document.querySelectorAll('[role=dialog]')).at(-1))return
   const nodes=controls(),first=nodes[0],last=nodes.at(-1)
   if(!first)return
   if(!root.contains(e.target)||e.target===(e.shiftKey?first:last)){
    e.preventDefault();(e.shiftKey?last:first).focus()
   }
  }
  document.addEventListener('keydown',cycle)
  return()=>{document.removeEventListener('keydown',cycle);if(before?.isConnected)before.focus({preventScroll:true})}
 },[])
 useEffect(()=>{const fn=e=>{if(e.key==='Escape'&&!e.defaultPrevented&&box.current===Array.from(document.querySelectorAll('[role=dialog]')).at(-1)){e.preventDefault();onClose()}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[onClose]);return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div ref={box} role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl"><div className="modal-bar mb-5 flex items-center justify-between gap-3"><h3 className="text-lg font-black">{title}</h3><Btn onClick={onClose} aria-label="Fechar"><X size={18}/></Btn></div>{children}</div></div>}
const shieldPath='M12 12 Q60 1 108 12 L104 72 Q100 99 60 116 Q20 99 16 72Z';
function Ball({x=60,y=83,r=11}){return <g transform={`translate(${x} ${y})`}><circle r={r} fill="#f8fafc" stroke="#18181b" strokeWidth="1.5"/><path d={`M0 ${-r*.45} L${r*.45} ${-r*.14} L${r*.28} ${r*.4} L${-r*.28} ${r*.4} L${-r*.45} ${-r*.14}Z`} fill="#18181b"/><path d={`M0 ${-r*.45}V${-r} M${r*.45} ${-r*.14}L${r} ${-r*.35} M${r*.28} ${r*.4}L${r*.65} ${r*.8} M${-r*.28} ${r*.4}L${-r*.65} ${r*.8} M${-r*.45} ${-r*.14}L${-r} ${-r*.35}`} stroke="#18181b" strokeWidth="1"/></g>}
function CrestText({y=26,children,size=10,fill='#fff'}){return <text x="60" y={y} textAnchor="middle" fill={fill} fontFamily="Arial,sans-serif" fontWeight="900" fontSize={size}>{children}</text>}
function Stars({n=5,y=11,color='#f4c65b'}){return <g fill={color}>{Array.from({length:n},(_,i)=><text key={i} x={60+(i-(n-1)/2)*13} y={y} fontSize="12" textAnchor="middle">★</text>)}</g>}
function Laurels({color='#d6ad50'}){return <g fill={color}>{[0,1,2,3,4].map(i=><g key={i}><ellipse cx={19-i*.8} cy={48+i*9} rx="3" ry="7" transform={`rotate(${-35+i*5} ${19-i*.8} ${48+i*9})`}/><ellipse cx={101+i*.8} cy={48+i*9} rx="3" ry="7" transform={`rotate(${35-i*5} ${101+i*.8} ${48+i*9})`}/></g>)}</g>}
import CRESTS from './official-crests.js';
const OFFICIAL_CRESTS={...CRESTS,LIM:limBadge};
export function TeamCrest({team,size=56,className=''}){const clip=useId().replace(/:/g,'');if(!team)return <div style={{width:size,height:size}} className="grid shrink-0 place-items-center rounded-full border border-zinc-700 bg-zinc-800 text-zinc-500"><Shield size={size*.42}/></div>;if(team.id==='XPP'&&!team.crestData)return <span role="img" aria-label="Escudo Cartoon FC" className={'shrink-0 inline-block '+className} style={{...cartoonStyle,width:size,height:size}}/>;if(team.crestData||OFFICIAL_CRESTS[team.id])return <img src={team.crestData||OFFICIAL_CRESTS[team.id]} alt={`Escudo ${team.name}`} width={size} height={size} style={{width:size,height:size,objectFit:"contain"}} className={`tera-crest shrink-0 ${team.id==='LIM'&&!team.crestData?'lim-badge':''} ${className}`}/>;const {id,color,bg}=team;const shape=({KMK:'M10 14Q60 1 110 14L105 76Q95 100 60 117Q25 100 15 76Z',MBJ:'M10 14H110L106 72Q99 98 60 116Q21 98 14 72Z',REU:'M17 17Q60 4 103 17L106 58Q102 96 60 116Q18 96 14 58Z',CFC:'M14 17Q60 6 106 17L103 73Q94 101 60 116Q26 101 17 73Z',PAR:'M12 13H108L102 77Q88 105 60 116Q32 105 18 77Z',JRF:'M10 13H110L105 77Q94 100 60 119Q26 100 15 77Z',MLB:'M13 17Q60 8 107 17L105 70Q91 103 60 117Q29 103 15 70Z',XPP:'M11 17L60 10 109 17 106 73Q96 101 60 117Q24 101 14 73Z',SLF:'M11 17Q60 5 109 17L106 73Q93 102 60 117Q27 102 14 73Z',TTS:'M12 17Q60 5 108 17L103 76Q92 101 60 118Q28 101 17 76Z'}[id]||shieldPath);return <svg role="img" aria-label={`Escudo ${team.name}`} viewBox="0 -9 120 133" width={size} height={size} className={`shrink-0 ${className}`}><defs><linearGradient id={clip+"gold"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1aa"/><stop offset=".35" stopColor="#c89a3c"/><stop offset=".63" stopColor="#f5df91"/><stop offset="1" stopColor="#957027"/></linearGradient><clipPath id={clip}><path d={shape}/></clipPath></defs><path d={shape} fill={bg} stroke="#111827" strokeWidth="8"/><path d={shape} fill={bg} stroke={['CFC','JRF','MLB','XPP','SLF','TTS','REU'].includes(id)?`url(#${clip}gold)`:color} strokeWidth="4"/>{['MLB','XPP','SLF','TTS'].includes(id)&&<Stars y={6}/> }<g clipPath={`url(#${clip})`}>
{id==='KMK'&&<><circle cx="60" cy="44" r="24" fill="#c92539"/>{[0,45,90,135,180,225,270,315].map(a=><path key={a} d="M60 44 L47 -8 L73 -8Z" fill="#c92539" opacity=".27" transform={`rotate(${a} 60 44)`}/>)}<path d="M14 80L58 34 105 80" fill="#202128"/><path d="M39 54L58 34 79 56 65 51 58 57 50 50Z" fill="#fff"/><path d="M31 47H89M39 54H81M45 47V82M75 47V82" stroke="#c92539" strokeWidth="5"/><path d="M33 47Q60 42 87 47M36 50Q60 47 84 50" fill="none" stroke="#65151b" strokeWidth="2.5"/><g fill="#171717" stroke="#f4e5be" strokeWidth=".65"><path d="M60 30l4 17 26 9 2 5-27-3-2 9-3 4-3-4-2-9-27 3 2-5 26-9z"/><path d="M60 40v21M53 52h14" stroke="#a5a5a5"/></g>{[25,96].map(x=><text key={x} x={x} y="43" fill="#e77b9e" fontSize="16">✿</text>)}<Ball y={96}/><g transform="rotate(-18 60 76)"><rect x="0" y="66" width="120" height="20" fill="#151515"/><CrestText y={80} size={12}>KAMIKAZE FC</CrestText></g></>}
{id==='MBJ'&&<><path d="M0 20L120 83 120 107 0 44Z" fill="#eab308"/><Stars n={3} y={24}/><rect x="17" y="29" width="86" height="35" rx="3" fill="#172554"/><CrestText y={41} size={11}>BANHABALL</CrestText><CrestText y={51} size={6}>FOOTBALL CLUB</CrestText><CrestText y={60} size={7}>F.C.</CrestText><circle cx="60" cy="79" r="16" fill="#f7f5dd" stroke="#111" strokeWidth="2"/><path d="M57 64l6 0 4 7-7 4-7-4zM44 78l5-6 5 5-2 6-6 2zM76 78l-5-6-5 5 2 6 6 2zM53 92l7-4 7 4" fill="#26334c" opacity=".7"/><path d="M48 74l8 2m8 0 8-3m-20 12q10 6 16-2" stroke="#111" strokeWidth="2.5" fill="none"/><text x="26" y="77" fill="#fde047">★</text><text x="83" y="77" fill="#fde047">★</text><rect x="10" y="98" width="100" height="12" fill="#fff"/><CrestText y={106} size={5.8} fill="#172554">MAIS OU MENOS • EST. 2024</CrestText></>}
{id==='REU'&&<><path d="M15 25Q60 9 105 25V40H15Z" fill="#eab949"/><CrestText y={30} size={13} fill="#781522">RED EYES</CrestText><path d="M40 52h40l-8 8H48zM60 35v17M48 38v14M72 38v14M49 39l9 10h-9zM61 35l10 14H61zM73 39l7 10h-7z" fill="#f4c95d" stroke="#f4c95d"/><g stroke="#e4ba59" strokeWidth="1.2" strokeLinejoin="round"><path d="M40 94Q30 82 39 72L48 61 44 47 59 59 70 55 81 49 77 63 88 63 95 70 86 76 72 77 88 82 79 90 62 84 55 89 67 97Z" fill="#171717"/><path d="M44 90L51 77 58 68 72 64 84 67 91 70 76 74 64 72 56 80 59 89" fill="none"/><path d="M40 83l-7-3 5-8-5-5 13-6-5-10 12 8" fill="#222"/><path d="M49 89l5-4 3 5-4 5M45 82l4-4 4 3-4 5M57 75l5-4 5 3-5 5" fill="#454545"/><path d="M72 77l9 0-5 5-4-3M81 79l6 3-7 4" fill="#fff" stroke="none"/></g><path d="M68 65l12 1-6 5z" fill="#ff173c" stroke="#ff8b9b" strokeWidth=".8"/><path d="M70 79l10-2-5 5z" fill="#fff"/><Ball x={22} y={72} r={8}/><Ball x={98} y={72} r={8}/><rect x="20" y="99" width="80" height="13" rx="6" fill="#eab949"/><CrestText y={108} size={10} fill="#781522">UNITED</CrestText></>}
{id==='CFC'&&<><Laurels/><Stars/><CrestText y={42} size={12}>ASSASSINS</CrestText><CrestText y={73} size={22}>CITY</CrestText><CrestText y={94} size={14}>F.C.</CrestText></>}
{id==='PAR'&&<><path d="M0 18H60V118H0Z" fill="#a81e37"/><path d="M15 19H105V38H15Z" fill="#fff"/><CrestText y={29} size={11} fill="#172554">PARANAUÊ</CrestText><CrestText y={38} size={8} fill="#172554">Clube</CrestText><circle cx="63" cy="49" r="7" fill="#e3ae72"/><path d="M63 57l-10 16 19 3 10-9M55 64L39 51M65 60l20-12" stroke="#e3ae72" strokeWidth="7" strokeLinecap="round" fill="none"/><path d="M54 72l-17 15-16-2M70 76l12 12 15 2" stroke="#facc15" strokeWidth="10" strokeLinecap="round" fill="none"/><path d="M54 72l-9 9M70 76l10 10" stroke="#16a34a" strokeWidth="9"/><CrestText y={107} size={9}>BRASIL</CrestText></>}
{id==='JRF'&&<><path d="M14 67H106V120H14Z" fill="#a91d2d"/>{[31,61,91].map(x=><rect key={x} x={x} y="67" width="10" height="55" fill="#18181b"/>)}<path d="M22 19H98V64H22Z" fill="#111" stroke={color}/><g fill="none" stroke={color} strokeWidth="1.5"><path d="M24 23H96V62H24Z"/><path d="M30 26H90V59H30Z"/></g><text x="39" y="49" fill={color} fontSize="30" fontFamily="Georgia" fontWeight="bold" fontStyle="italic">JR</text><text x="55" y="55" fill={color} fontSize="25" fontFamily="Georgia" fontWeight="bold" fontStyle="italic">FC</text><path d="M60 69V110" stroke={color} strokeWidth="2"/></>}
{id==='MLB'&&<><Stars/><Laurels/><rect x="15" y="22" width="90" height="17" fill="#141414"/><CrestText y={34} size={12} fill={color}>MILAN B F.C.</CrestText><path d="M28 44H60V92H28Z" fill="#fff"/><path d="M44 44V92M28 61H60" stroke="#b91c1c" strokeWidth="7"/><path d="M60 44H91V92H60Z" fill="#b91c1c"/>{[65,78,91].map(x=><path key={x} d={`M${x} 44V92`} stroke="#111" strokeWidth="7"/>)}<text x="76" y="79" textAnchor="middle" fontSize="28" fontWeight="900" fill={color}>B</text><path d="M34 75l6-9 7 9-2 10H36zM34 70l-3-8m17 9 3-9M52 72v17m-4-15 4 4 4-4" fill="#8b1010" stroke="#8b1010" strokeWidth="2"/><Ball y={100} r={9}/></>}
{id==='XPP'&&<><Stars/><Laurels/><rect x="15" y="22" width="90" height="16" fill="#172554"/><CrestText y={34} size={12}>CARTOON FC</CrestText><Ball y={66} r={26}/><path d="M35 45l14-5 16 17 14-17 13 6-21 22 18 19-14 6-15-17-14 17-14-7 19-20z" fill="#36d5f2" stroke="#6d28d9" strokeWidth="2"/><CrestText y={79} size={36} fill="#172554">P</CrestText><CrestText y={96} size={9}>F.C.</CrestText><Ball y={103} r={5}/><CrestText y={113} size={5.5}>EST. 2026</CrestText></>}
{id==='SLF'&&<><Stars/><path d={shape} fill="none" stroke="#d4a84e" strokeWidth="8"/><rect x="13" y="25" width="94" height="16" fill="#101010"/><CrestText y={36} size={11} fill={color}>SUPER LOUCOS</CrestText><path d="M38 61q-4-20 15-17l7-6 9 7q19-5 15 17l-6 24-18 9-18-9z" fill="#77bd35"/><path d="M42 58q17-12 36 0l-4 22-14 12-14-12z" fill="#f5f2df"/><path d="M44 63l12 4-9 3zM76 63l-12 4 9 3z" fill="#18181b"/><path d="M43 59q5-5 13 1M64 60q8-6 13-1" fill="none" stroke="#263c1b" strokeWidth="2"/><path d="M60 64l-4 10 8-1" fill="none" stroke="#9a826f" strokeWidth="1.4"/><path d="M49 80q11 8 23-2" stroke="#fff" strokeWidth="2" fill="none"/><path d="M48 76q12 18 24-1-11 8-24 1" fill="#b91c36"/><Ball y={101} r={9}/><CrestText y={117} size={8} fill={color}>F.C.</CrestText></>}
{id==='TTS'&&<><Stars/><path d="M45 65Q18 36 16 46L28 75 45 84M75 65Q102 36 104 46L92 75 75 84" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/><path d="M20 50l24 22M23 60l20 18M100 50L76 72M97 60L77 78" stroke="#94a3b8" strokeWidth="1.3"/><path d="M48 39q12-10 24 0l4 35q-16 13-32 0z" fill="#b47a44" stroke="#54321a" strokeWidth="2"/><path d="M51 42l1 29m15-28 1 28" stroke="#dca873" strokeWidth="2"/><circle cx="55" cy="53" r="3" fill="#111"/><circle cx="66" cy="53" r="3" fill="#111"/><path d="M55 64q6 4 11 0M48 76l-9 15m30-15 8 15M45 59l-12 9m41-9 11-7" stroke="#54321a" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M85 75l12-35" stroke="#c89456" strokeWidth="9" strokeLinecap="round"/><rect x="9" y="96" width="102" height="13" fill="#e9c45b"/><CrestText y={105} size={7.4} fill="#064e3b">TUNG TUNG SAHURR FC</CrestText></>}
{!RAW.some(t=>t[0]===id)&&<><Stars n={3}/><path d="M25 35H95L60 92Z" fill={color} opacity=".3"/><CrestText y={63} size={24} fill={color}>{id.startsWith('GEN-')?id.slice(4):id.slice(0,5)}</CrestText><Ball y={87}/></>}
</g><path d={shape} fill="none" stroke={color} strokeWidth="2"/></svg>}
const TACTICS={
 '4-3-3':[['GOL',7,50],['LD',27,86],['ZAG',23,37],['ZAG',23,63],['LE',27,14],['VOL',43,50],['MC',56,32],['MEI',59,68],['PE',79,17],['PD',79,83],['CA',86,50]],
 '4-4-2':[['GOL',7,50],['LD',25,86],['ZAG',23,37],['ZAG',23,63],['LE',25,14],['MD',52,86],['MC',49,37],['MC',49,63],['ME',52,14],['CA',80,36],['CA',80,64]],
 '4-2-3-1':[['GOL',7,50],['LD',25,86],['ZAG',23,37],['ZAG',23,63],['LE',25,14],['VOL',43,35],['VOL',43,65],['ME',66,16],['MEI',66,50],['MD',66,84],['CA',85,50]],
 '4-3-2-1':[['GOL',7,50],['LD',25,86],['ZAG',23,37],['ZAG',23,63],['LE',25,14],['VOL',43,50],['MC',53,24],['MC',53,76],['ATA',72,34],['ATA',72,66],['CA',86,50]],
 '5-2-1-2':[['GOL',7,50],['LD',31,88],['ZAG',23,25],['ZAG',20,50],['ZAG',23,75],['LE',31,12],['MC',51,32],['MC',51,68],['MEI',65,50],['CA',84,34],['CA',84,66]],
 '3-5-2':[['GOL',7,50],['ZAG',23,24],['ZAG',20,50],['ZAG',23,76],['ME',48,12],['VOL',44,50],['MC',58,33],['MEI',60,67],['MD',48,88],['CA',82,34],['CA',82,66]],
 '3-4-3':[['GOL',7,50],['ZAG',23,24],['ZAG',20,50],['ZAG',23,76],['ME',49,12],['MC',48,38],['MC',48,62],['MD',49,88],['PE',80,17],['CA',86,50],['PD',80,83]],
 '4-1-4-1':[['GOL',7,50],['LD',25,86],['ZAG',23,37],['ZAG',23,63],['LE',25,14],['VOL',40,50],['ME',61,13],['MC',59,37],['MEI',59,63],['MD',61,87],['CA',85,50]],
 '4-1-2-3':[['GOL',7,50],['LD',25,86],['ZAG',23,63],['ZAG',23,37],['LE',25,14],['VOL',41,50],['MC',57,71],['MC',57,29],['PD',78,85],['CA',86,50],['PE',78,15]]
};
function leftFoot(p){
 if(p.foot)return p.foot==='E'
 const hash=Array.from(String(p.id)).reduce((n,c)=>(n*33+c.charCodeAt(0))>>>0,13)
 return hash%100<(['LE','PE','ME'].includes(p.pos)?76:['LD','PD','MD'].includes(p.pos)?12:29)
}
const traits=['Decisivo','Criativo','Ousado','Regular'];
function trait(p){return traits[Array.from(String(p.id)).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%4];}
function adjustment(i,m,score){return m>=60&&score[i]<score[1-i]?1:m>=75&&score[i]>score[1-i]?-1:0;}
// Evaluate a passing corridor and the space around its endpoint in pitch units.
function lane(a,b,opponents){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 let gap=110,space=125;
 for(const v of opponents){
  const t=((v.x-a.x)*dx+(v.y-a.y)*dy)/(len||1);
  if(t>.08&&t<.96)gap=Math.min(gap,Math.hypot(v.x-a.x-t*dx,v.y-a.y-t*dy));
  space=Math.min(space,Math.hypot(v.x-b.x,v.y-b.y));
 }
 return {gap,space};
}
// Compare arrival times along a pass, including the defender's reaction time.
function interceptionRisk(a,b,foes,skill){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(len<1)return 0;
 let risk=0;
 for(const v of foes){
  const t=clamp(((v.x-a.x)*dx+(v.y-a.y)*dy)/(len*len),.12,1);
  const gap=Math.hypot(a.x+dx*t-v.x,a.y+dy*t-v.y);
  const available=len*t/(240+skill*1.9)-(.46-v.read*.0026);
  risk=Math.max(risk,clamp((available*v.speed+26-gap)/54,0,1));
 }
 return risk;
}
// Visibility follows the player's actual head; a recent shoulder check widens the cone.
function seesLane(player,angle,dx,dy,checked=false){
 if(angle==null||Math.hypot(dx,dy)<52)return true
 const range=Math.hypot(dx,dy)
 const half=.91+detailValue(player.detail,'vis')*.009+(checked?.46:0)-clamp((range-210)/650,0,.28)
 return Math.cos(Math.atan2(dy,dx)-angle)>=Math.cos(half)
}
function aerialReach(cm,jump,lift){return 12+((cm||179)-179)*.11+jump*.11*lift}
function recoveryWinner(candidates,strength,random=Math.random){
 const times=candidates.map((p,i)=>i<3||p.time===candidates[2]?.time?p.time-strength(p):Infinity),best=Math.min(...times)
 const ties=candidates.filter((p,i)=>Math.abs(times[i]-best)<1e-9)
 if(ties.length===1)return ties[0]
 // With indistinguishable arrivals, draw a side before a player to avoid a 2:1 bias.
 const sides=[...new Set(ties.map(p=>p.side))].sort()
 const side=sides[Math.floor(random()*sides.length)]
 const pool=ties.filter(p=>p.side===side).sort((a,b)=>String(a.id).localeCompare(String(b.id)))
 return pool[Math.floor(random()*pool.length)]
}
function pressingCount(defence,attack,progress,counter,block){
 if(defence<=9&&defence<attack)return progress<.8?1:2
 if(defence<attack)return progress<.68?1:2
 return counter?3:block<0&&progress<.6?1:2
}
function chanceValue(origin,side,gap,header,penalty,contact=null){
 if(penalty)return .76
 const dx=Math.max(1,side?origin.x-25:975-origin.x),dy=origin.y-275
 const arc=Math.atan2(90*dx,dx*dx+dy*dy-2025)
 const balance=clamp(contact?.unstable||0,0,1)
 const logit=-1.27-.26*balance+1.04*Math.min(arc,1.8)-Math.hypot(dx,dy)*.0041-.54*clamp(1-gap/85,0,1)-(header?.43:0)
  + (contact?.quality||0)*.25 + (contact?.edge||0)*.009 + (contact?.uncovered?.85:0)
 return +clamp(1/(1+Math.exp(-logit)),.006,.85).toFixed(3)
}
function legSkill(p,left,action='control'){
 const control=detailValue(p.detail,'control')
 const technique=action==='control'?control:.45*control+.55*ability(p,action)
 return left===leftFoot(p)?1:clamp(.52+technique*.004,.56,.93)
}
function readPlay(passer,side,positions,active,depth,tempo,minute,previous,margin=0,field=null,flanks=[0,0],openings){
 const point=(p,i)=>{
  if(field){const v=field.players[p.id];return {x:side?1000-v.x:v.x,y:v.y}}
  const z=positions[i][p.id],x=10*z.x+(i===side?depth-500:500-depth)*.26;
  return {x:i===side?x:1000-x,y:z.y*5.5+13*Math.sin(minute*.41+z.y)};
 };
 const a=point(passer,side),foes=active[1-side].map(p=>({...point(p,1-side),speed:55+.68*ability(p,"pace"),read:defensiveAbility(p)}));
 const backLine=active[1-side].filter(p=>SECTOR(p.pos)==='ZAG')
 const weakness=p=>defensiveAbility(p)*.7+ability(p,'pace')*.3+(p.fitness??90)*.15
 const weak=backLine.slice().sort((a,b)=>weakness(a)-weakness(b))[0]
 const vulnerability=weak?clamp(backLine.reduce((sum,p)=>sum+weakness(p)-weakness(weak),0)/backLine.length,0,24):0
 const pressure=foes.some(v=>Math.hypot(v.x-a.x,v.y-a.y)<72);
 const vision=ability(passer,'pass');
 const late=clamp((minute-65)/25,0,1),protect=late*clamp(margin,0,1),chase=late*clamp(-margin,0,1);
 const fatigue=p=>clamp((minute-48)/47,0,1)*clamp((100-(p.fitness??90))/70,0,1);
 const scan=clamp((vision-40)/55,.05,1);
 const outlet=pressure||protect>.5;
 const options=active[side].filter(p=>p.id!==passer.id&&p.pos!=='GOL').map(p=>{
  const b=point(p,side),{space,gap}=lane(a,b,foes),dist=Math.hypot(b.x-a.x,b.y-a.y),forward=b.x-a.x;
  const risk=interceptionRisk(a,b,foes,vision);
  const switchPlay=Math.abs(b.y-a.y)>235&&space>80&&vision>72;
  const protection=pressure||tempo<0;
  const flank=['LE','LD'].includes(p.pos)&&Math.abs(b.y-275)>142;
  const run=depth>430&&depth<815&&space>52&&forward>0;
  const movement=run?(flank?15:SECTOR(p.pos)==='MEI'?11:6)*(1+.32*tempo)*ability(p,'pace')/70:0;
  // Prefer a safe outlet under pressure. Avoid a blind return to the last passer.
  const reset=outlet&&forward<25&&dist<205&&gap>30?18+protect*20:0;
  const recycle=previous?.type==='pass'&&previous.side===side&&previous.passer===p.id&&!pressure?23:0;
  const urgency=clamp(forward/160,-1,1)*(chase*32-protect*22);
  const reception=clamp((space-50)/60,-1,1)*(10+scan*10)-fatigue(p)*Math.max(0,forward)*.1;
  // Look one pass ahead. A marked receiver by the touchline needs a safe exit.
  const trapped=space<70&&(b.y<90||b.y>460);
  let followUp=0;
  if(field||trapped||pressure||protect>.35){
    // While the first pass travels, opponents can close the receiver's exit.
    const shifted=field?foes.map(v=>{
     const dx=b.x-v.x,dy=b.y-v.y,d=Math.hypot(dx,dy)||1
     const step=Math.min(.65,v.speed*Math.max(0,dist/(240+vision*1.9)-.15)*(.24+v.read/180)/d)
     return {...v,x:v.x+dx*step,y:v.y+dy*step}
    }):foes
   for(const mate of active[side]){
    if(mate.id===passer.id||mate.id===p.id||mate.pos==='GOL')continue;
    const c=point(mate,side),range=Math.hypot(c.x-b.x,c.y-b.y);
    if(range<45||range>205)continue;
    const exit=lane(b,c,shifted)
    const safe=field?1-interceptionRisk(b,c,shifted,ability(p,'pass')):1
    const onward=field?clamp((c.x-b.x)/180,-1,1)*(chase-protect)*.3:0
    // Evaluate a third touch after the defensive line reacts to the second pass.
    let third=0
    if(safe>.45&&scan>.3&&exit.gap>18){
     const moved=shifted.map(v=>{
      const reach=Math.min(.6,range*v.speed/(370*Math.max(1,Math.hypot(v.x-c.x,v.y-c.y))))
      return {...v,x:v.x+(c.x-v.x)*reach,y:v.y+(c.y-v.y)*reach}
     })
     if(c.x>770)third=ability(mate,'finish')/100*clamp(lane(c,{x:975,y:275},moved).gap/34,0,1)
     for(const runner of active[side]){
      if(runner===mate||runner===p||runner.pos==='GOL')continue
      const dest=point(runner,side),gain=dest.x-c.x
      if(gain<20||Math.hypot(gain,dest.y-c.y)>215)continue
      const window=lane(c,dest,moved)
      third=Math.max(third,clamp(window.gap/45,0,1)*clamp(window.space/75,0,1)*(1-interceptionRisk(c,dest,moved,ability(mate,'pass'))))
     }
    }
    followUp=Math.max(followUp,safe*(1+onward+third*.85*scan)*clamp((exit.gap-18)/35,0,1)*clamp((exit.space-25)/50,0,1));
    if(followUp>=1&&!field)break;
   }
  }
  const continuity=scan*(followUp*(pressure?16:9)-(trapped?20:0)*(1-followUp));
  // Prefer the flank creating entries, but do not force a switch through traffic.
  const wingIndex=b.y<185?0:b.y>365?1:-1
  const weakSide=wingIndex<0?0:clamp(flanks[wingIndex]-flanks[1-wingIndex],-2,2)*scan*10*(1-risk)
  const cover=active[side].filter(x=>x!==p&&x!==passer&&x.pos!=='GOL'&&point(x,side).x<b.x-25).length
  const exposure=clamp((3-cover)/3,0,1)*risk*(1+protect)*clamp((750-b.x)/450,0,1)
  const mismatch=vulnerability?clamp(1-Math.abs(point(weak,1-side).y-b.y)/148,0,1)*vulnerability*scan*(1-risk)*clamp(forward/85,0,1):0
  const visible=seesLane(passer,field?.angles?.[passer.id]?.head,side?-forward:forward,b.y-a.y,previous?.player===passer.id&&previous?.scanned)
  const chemistry=Math.min(12,passer.sharedGames?.[p.id]||0)
  const supportFoot=legSkill(passer,(b.y<a.y)!==!!side,'pass')
  const pivot=SECTOR(p.pos)==='MEI'&&visible&&!trapped?Math.min(1,followUp)*scan*(1-risk)*(pressure?14:8):0
  // A teammate drawing the marker matters at selection, before the release check.
  const cue=openings?.get(p.id)
  const clear=cue?.side===side&&minute-cue.minute<=2&&visible&&forward>0&&dist<300&&
   gap>15&&space>34&&b.x<=Math.max(500,a.x,foes.map(q=>q.x).sort((x,y)=>y-x)[1])&&
   field?.players[cue.guard]&&Math.hypot(field.players[p.id].x-field.players[cue.guard].x,field.players[p.id].y-field.players[cue.guard].y)>42
  const relay=p.pos==='VOL'&&visible&&a.x<630&&dist<225&&gap>19&&space>33&&followUp>.28
  // Passe entre os defensores para quem ataca o espaço, dentro da linha legal.
  const seam=visible&&forward>35&&b.x>560&&gap>19&&space>36&&SECTOR(p.pos)!=='ZAG'&&b.x<=Math.max(500,a.x,foes.map(q=>q.x).sort((x,y)=>y-x)[0]??0)?
   (12+scan*20)*(1-risk)*(SECTOR(p.pos)==='ATA'?1:.75)*SEAM.pass:0
  const value=seam+(relay?Math.min(46,24+followUp*15)*(1-risk):0)+(clear?(24+scan*22)*(1-risk):0)+pivot+(visible?0:-90)+chemistry*.9-(1-supportFoot)*(pressure?45:15)+mismatch+weakSide-38*exposure+continuity+reset-recycle+urgency+reception-risk*(scan*16+protect*22+fatigue(passer)*9)+movement+(switchPlay?19:0)-risk*(protection?82:55)+space*.46+Math.min(gap,60)*.85+clamp(forward,-150,200)*(.24+.08*tempo)-dist*.14-Math.max(0,dist-320)*.34+ability(p,'dribble')*.5+(Math.random()-.5)*(122-vision);
  const intent=switchPlay?'switch':reset?'reset':run&&forward>80?'run':pressure?'escape':'link';
  return {p,dist,pressure,gap,value,risk,intent,visible,chemistry};
 });
 return options.sort((x,y)=>y.value-x.value)[0];
}

const plans={
 '4-3-3':[0,'Pontas abertos e um volante. O meio alterna apoio e cobertura.'],
 '4-3-3 ofensivo':[1,'Dois meias centrais e um armador perto do centroavante. Laterais sobem mais, abrindo espaço nas costas.'],
 '4-3-3 defensivo':[-1,'Dois volantes protegem a entrada da área. Os pontas permanecem como saída, mas o centroavante recebe menos apoio.'],
 '4-3-3 falso 9':[0,'O atacante central recua para ligar o jogo. Os pontas fecham por dentro e chegam mais perto do gol.'],
 '4-4-2':[0,'Duas linhas de quatro e dois atacantes próximos para tabelar.'],
 '4-4-2 losango':[0,'Um volante e um armador no eixo. Mais opções por dentro, com a largura a cargo dos laterais.'],
 '4-4-2 defensivo':[-1,'Dois volantes e meias abertos mais baixos protegem a defesa. A dupla da frente fica mais distante.'],
 '4-2-3-1':[0,'Dois volantes dão cobertura ao armador e aos meias abertos. Um único centroavante ocupa a área.'],
 '4-2-3-1 ofensivo':[1,'Pontas mais altos e laterais em apoio. O time cria pelos lados, mas cede espaço na transição.'],
 '4-3-2-1':[0,'Dois atacantes por dentro aproximam o trio da frente. Menos amplitude natural.'],
 '4-1-4-1':[0,'Um volante atrás da linha de quatro. O centroavante depende das chegadas dos meias.'],
 '4-1-2-3':[0,'Um volante protege a defesa. Dois meias apoiam os pontas e o centroavante.'],
 '3-5-2':[0,'Três zagueiros e cinco opções no meio. Os alas precisam cobrir os corredores.'],
 '3-4-3':[0,'Três atacantes abertos na frente de uma linha de quatro. Só três zagueiros na última linha.'],
 '3-4-3 ofensivo':[1,'Alas adiantados e pontas por dentro. Pressão alta e muito espaço atrás dos alas.'],
 '5-2-1-2':[0,'Três zagueiros, dois laterais e um armador para ligar a dupla de ataque.'],
 '5-4-1 defensivo':[-1,'Duas linhas baixas fecham o campo. Há poucos jogadores à frente da bola para contra-atacar.']
};
const four=TACTICS['4-3-3'].slice(0,5),wings=TACTICS['4-3-3'].slice(8);
Object.assign(TACTICS,{
 '4-3-3 ofensivo':[...four,['MC',48,32],['MC',48,68],['MEI',68,50],...wings],
 '4-3-3 defensivo':[...four,['VOL',39,34],['VOL',39,66],['MC',56,50],...wings],
 '4-3-3 falso 9':[...four,['VOL',40,50],['MC',52,26],['MC',52,74],['PE',84,26],['PD',84,74],['ATA',67,50]],
 '4-4-2 losango':[...four,['VOL',39,50],['MC',52,25],['MC',52,75],['MEI',66,50],['CA',84,35],['CA',84,65]],
 '4-4-2 defensivo':[...four,['ME',48,13],['VOL',41,36],['VOL',41,64],['MD',48,87],['CA',77,34],['CA',77,66]],
 '4-2-3-1 ofensivo':[...TACTICS['4-2-3-1'].slice(0,7),['PE',73,15],['MEI',65,50],['PD',73,85],['CA',86,50]],
 '3-4-3 ofensivo':[...TACTICS['3-4-3'].slice(0,4),['ME',61,11],['MC',50,36],['MC',50,64],['MD',61,89],['PE',78,30],['CA',88,50],['PD',78,70]],
 '5-4-1 defensivo':[...TACTICS['5-2-1-2'].slice(0,6),['ME',49,13],['VOL',43,36],['VOL',43,64],['MD',49,87],['CA',77,50]]
});
const mentality=t=>plans[t?.formation]?.[0]||0;
function tacticalLineup(t){if(!t)return [];const base=TACTICS[t.formation]||TACTICS['4-3-3'];
 // Match the midfield roles printed on the club sheets in their base 4-3-3.
 const middle=t.formation==='4-3-3'&&({
  IJU:[['VOL',41,42],['VOL',46,71],['MC',59,26]],
  TTS:[['VOL',43,30],['VOL',43,70],['MEI',62,50]],
  MLB:[['VOL',43,30],['VOL',43,70],['MEI',62,50]],
  CFC:[['MC',44,50],['MC',56,30],['MC',56,70]],
  MBJ:[['MC',44,50],['MC',56,70],['MC',56,30]],
  KMK:[['VOL',43,70],['MC',54,50],['MEI',61,28]],
  PAR:[['VOL',43,70],['MC',54,50],['MEI',61,28]],
  XPP:[['VOL',43,70],['MC',54,50],['MEI',61,28]]
 })[t.id];
 const slots=t.id==='LIM'&&t.formation==='4-2-3-1'?base.map(([pos,x,y])=>[pos==='ME'?'PE':pos==='MD'?'PD':pos,x,y]):middle?[...four,...middle,...wings]:t.id==='IJU'&&t.formation==='3-5-2'?
 [['GOL',7,50],['ZAG',23,24],['ZAG',20,50],['ZAG',23,76],['ME',48,12],['VOL',42,38],['VOL',42,62],['MD',48,88],['MEI',64,50],['ATA',77,30],['CA',85,61]]:
 base,pool=[...(t.players||[])].sort((a,b)=>t.official?0:b.ovr-a.ovr),assigned=slots.map(([pos,x,y])=>({pos,x,y,player:null}));const take=(z,predicate)=>{const i=pool.findIndex(predicate);if(i>=0)z.player=pool.splice(i,1)[0];};// Keep the specified left/right order when two starters share a role.
 if(t.manualXI?.formation===t.formation&&t.manualXI.ids?.length===11&&new Set(t.manualXI.ids).size===11){
  const ordered=t.manualXI.ids.map(id=>pool.find(p=>p.id===id))
  if(ordered.every((p,i)=>p&&(p.pos==='GOL')===(i===0)))return assigned.map((slot,i)=>({...slot,player:ordered[i]}))
 }
 const pairs={IJU:[10,2],KMK:[3,2],PAR:[3,2],XPP:[3,2],REU:[7,6],JRF:[10,9]};
 if(t.official&&pairs[t.id]&&({IJU:'4-3-3',KMK:'4-3-3',PAR:'4-3-3',XPP:'4-3-3',REU:'4-3-2-1',JRF:'4-4-2'})[t.id]===t.formation){
  const [l,r]=pairs[t.id],a=pool.findIndex(p=>p.id===t.id+'-'+l),b=pool.findIndex(p=>p.id===t.id+'-'+r);
  if(a>b&&b>=0&&pool[a].pos===pool[b].pos)[pool[a],pool[b]]=[pool[b],pool[a]];
 }
 for(const z of assigned)take(z,p=>p.pos===z.pos);const similar={ME:['PE','LE'],MD:['PD','LD'],PE:['ME'],PD:['MD'],LD:['MD'],LE:['ME'],CA:['ATA'],ATA:['CA','MEI'],MEI:['MC','ATA'],MC:['VOL','MEI'],VOL:['MC','ZAG']};for(const z of assigned)if(!z.player&&similar[z.pos])for(const pos of similar[z.pos]){if(!z.player)take(z,p=>p.pos===pos);}for(const z of assigned)if(!z.player&&z.pos!=='GOL')take(z,p=>p.pos!=='GOL'&&SECTOR(p.pos)===SECTOR(z.pos));for(const z of assigned)if(!z.player&&z.pos!=='GOL'){const order=['ZAG','MEI','ATA'];const sector=order.indexOf(SECTOR(z.pos));const candidates=pool.filter(p=>p.pos!=='GOL').sort((a,b)=>Math.abs(order.indexOf(SECTOR(a.pos))-sector)-Math.abs(order.indexOf(SECTOR(b.pos))-sector)||(t.official?0:b.ovr-a.ovr));if(candidates[0])take(z,p=>p.id===candidates[0].id);}return assigned;}
function lineup(t){return tacticalLineup(t).map(z=>z.player).filter(Boolean);}
// Overall, relevant attributes, fitness and morale influence individual actions.
function playerQuality(p,weights=[1,1,1,1,1,1]){const o=clamp(Number(p?.ovr)||50,25,99);const sum=weights.reduce((a,b)=>a+b,0);const attr=weights.reduce((n,w,i)=>n+w*(Number(p?.attrs?.[i])||o),0)/Math.max(1,sum);return clamp(o*.65+attr*.35+((p?.fitness??90)-90)*.12+((p?.morale??70)-70)*.06,25,99);}
const footballSkill={pace:[5,0,0,0,1,1],pass:[0,0,5,0,0,2],finish:[0,5,0,0,0,2],dribble:[3,0,2,0,1,2],defend:[0,0,0,5,2,1],keeper:[0,0,0,4,1,3]};
const ACTION_KEYS={pace:['acc','spd'],pass:['short','long','vis','cross','curve'],finish:['fin','att','pow','calm'],dribble:['dri','control','agi','bal','react'],defend:['mark','inter','tackle','slide','str'],keeper:['div','hand','ref','gpos']};
const ability=(p,k)=>{if(!p?.detail)return playerQuality(p,footballSkill[k]);return clamp(avg(ACTION_KEYS[k].map(key=>detailValue(p.detail,key)))+((p.fitness??90)-90)*.12+((p.morale??70)-70)*.06,10,99);};
const defensiveAbility=p=>defensiveScale(ability(p,'defend'));
const qualityWeight=(p,k)=>Math.exp(((k==='defend'?defensiveAbility(p):ability(p,k))-65)/19);
// Leitura de brechas do ataque: corrida, passe, condução, chute e companheiro livre.
const SEAM={run:.8,pass:1.3,carry:.8,shot:1.3,square:28,decide:1,cue:88,near:20,finish:8};
const duelChance=(attacker,defender)=>clamp(1/(1+Math.exp((ability(defender,'defend')-ability(attacker,'dribble'))/12)),.14,.86);
const passError=(p,pressure=false,distance=150)=>clamp(.27-(ability(p,'pass')-50)*.004+(pressure?.075:0)+Math.max(0,distance-180)*.00035,.035,.49);
const refereeBoundary=(point,lastTouchSide)=>{if(point.y<0||point.y>100)return {kind:'throw',awarded:1-lastTouchSide,lastTouchSide};if(point.x<0||point.x>100){const goalSide=point.x<0?0:1;if(point.y>=41.2&&point.y<=58.8)return {kind:'goalLine',goalSide,lastTouchSide};return {kind:lastTouchSide===goalSide?'corner':'goalkick',awarded:lastTouchSide===goalSide?1-goalSide:goalSide,lastTouchSide,goalSide};}return null;};
const refereeOffside=(side,ball,receiver,defenders)=>{const depth=p=>side===0?p.x:100-p.x,line=defenders.map(depth).sort((a,b)=>b-a)[1];return Number.isFinite(line)&&depth(receiver)>Math.max(50,depth(ball),line)+.0001;};
// O equilíbrio da IA defensiva vale na partida. Comparações, previsões e odds
// continuam na escala de sempre.
const shownDefense=p=>ability(p,'defend')*.9;
const strength=(t,defense=shownDefense)=>{const slots=tacticalLineup(t).filter(z=>z.player);const group=(sectors,k)=>{const ps=slots.filter(z=>sectors.includes(SECTOR(z.pos)));return avg((ps.length?ps:slots).map(z=>z.pos==='GOL'?ability(z.player,'keeper'):k==='defend'?defense(z.player):ability(z.player,k)));};return {ovr:avg(slots.map(z=>z.player.ovr)),atk:group(['ATA'],'finish'),mid:group(['MEI'],'pass'),def:group(['GOL','ZAG'],'defend')};};
function stoppage(events){
 const seconds={foul:12,yellow:27,red:45,injury:55,var:50,goal:30,throw:5,corner:8,goalkick:5,offside:8}
 return Math.min(10,Math.round(events.reduce((n,e)=>n+(seconds[e.type]||0)+(e.penaltyKick?35:0),0)/60))
}
const penaltySkill=p=>.55*detailValue(p.detail,'pen')+.35*ability(p,'finish')+.10*detailValue(p.detail,'calm')
const effortScale=p=>clamp(1+(65-detailValue(p.detail,'sta'))*.006,.8,1.25)
function penaltyChance(p,keeper,belief,drama,random=Math.random,round=1){
 return clamp(.76+(belief(p)-belief(keeper))*.035+(penaltySkill(p)-ability(keeper,'keeper'))*.007+clamp((detailValue(p.detail,'calm')-60)/500,-.06,.06)*(round>=5?1:.5)+(trait(p)==='Decisivo'?.018:0)+(drama?(random()-.5)*.12:0),.52,.91)
}
const classic=(a,b)=>[a,b].includes('KMK')&&[a,b].includes('MBJ');
const qtd=(n,um,varios)=>n+' '+(n===1?um:varios)
const teamOf=(teams,id)=>teams.find(t=>t.id===id);
const validTeam=t=>{
 if(!t||!Array.isArray(t.players)||t.players.some(p=>!p?.id))return false
 const xi=lineup(t)
 return xi.length===11&&new Set(xi.map(p=>p.id)).size===11&&xi.filter(p=>p.pos==='GOL').length===1&&
  xi.every(p=>Number.isFinite(p.ovr)&&p.ovr>=25&&p.ovr<=99&&Array.isArray(p.detail)&&p.detail.length===DETAIL_KEYS.length&&p.detail.every(n=>Number.isFinite(n)&&n>=10&&n<=99))
};
const winner=r=>!r?null:r.score[0]===r.score[1]?(r.pen?r.teams[r.pen[0]>r.pen[1]?0:1]:null):r.teams[r.score[0]>r.score[1]?0:1];
const loser=r=>winner(r)?r.teams.find(x=>x!==winner(r)):null;
const W=id=>({match:id,take:'winner'}),L=id=>({match:id,take:'loser'});
const game=(id,stage,a,b,opts={})=>({id,stage,slots:[a,b],...opts,result:null});
const cupSize=f=>({double:8,ten:10,tenDouble:10,twelve:12,twelveDouble:12,thirteen:13,thirteenDouble:13})[f]||0;
const hasPrelim=f=>cupSize(f)>8;
const hasLower=f=>f==='double'||f==='tenDouble'||f==='twelveDouble'||f==='thirteenDouble';
function makeTournament(format,ids,pre=[]){
 ids=shuffle(ids);
 const n=cupSize(format),count=2*(n-8),g=[];
 let slots=ids;
 if(hasPrelim(format)){
  if(ids.length!==n||new Set(ids).size!==n||pre.length!==count||new Set(pre).size!==count||!pre.every(id=>ids.includes(id)))throw new Error('Selecione '+count+' clubes diferentes para a preliminar.');
  for(let i=0;i<count/2;i++)g.push(game('P'+(i+1),'Preliminar • Jogo '+(i+1),pre[2*i],pre[2*i+1],{col:'pre'}));
  const direct=ids.filter(x=>!pre.includes(x));
  slots=n===13?[direct[0],W('P1'),direct[1],W('P2'),direct[2],W('P3'),W('P4'),W('P5')]:n===12?direct.flatMap((id,i)=>[id,W('P'+(i+1))]):[direct[0],W('P1'),direct[1],direct[2],direct[3],W('P2'),direct[4],direct[5]];
 }
 if(hasLower(format)){
 for(let i=0;i<4;i++)g.push(game('UQ'+(i+1),'Quartas • Superior',slots[i*2],slots[i*2+1],{col:'uq'}));
 g.push(game('US1','Semifinal Superior',W('UQ1'),W('UQ2'),{col:'us'}),game('US2','Semifinal Superior',W('UQ3'),W('UQ4'),{col:'us'}),game('UF','Final Superior',W('US1'),W('US2'),{col:'uf',final:true}));
 g.push(game('L1A','Repescagem R1',L('UQ1'),L('UQ2'),{col:'l1'}),game('L1B','Repescagem R1',L('UQ3'),L('UQ4'),{col:'l1'}),game('L2A','Repescagem R2',W('L1A'),L('US2'),{col:'l2'}),game('L2B','Repescagem R2',W('L1B'),L('US1'),{col:'l2'}),game('LS','Semi Repescagem',W('L2A'),W('L2B'),{col:'ls'}),game('LF','Final da Repescagem',W('LS'),L('UF'),{col:'lf',final:true}),game('GF','Grande Final',W('UF'),W('LF'),{col:'gf',final:true}));
 }else if(hasPrelim(format)){for(let i=0;i<4;i++)g.push(game('Q'+(i+1),'Quartas de Final',slots[i*2],slots[i*2+1],{col:'q'}));g.push(game('S1','Semifinal',W('Q1'),W('Q2'),{col:'s'}),game('S2','Semifinal',W('Q3'),W('Q4'),{col:'s'}),game('B','Disputa do Bronze',L('S1'),L('S2'),{col:'b'}),game('F','Grande Final',W('S1'),W('S2'),{col:'f',final:true}));
 }else{const r=[...ids];if(r.length%2)r.push(null);for(let round=0;round<r.length-1;round++){for(let i=0;i<r.length/2;i++){const a=r[i],b=r[r.length-1-i];if(a&&b){
  // Cyclic orientation gives each odd-sized field equal home and away games.
  const swap=ids.length%2?(ids.indexOf(b)-ids.indexOf(a)+ids.length)%ids.length>ids.length/2:round%2;
  g.push(game(`R${round+1}-${i+1}`,`Rodada ${round+1}`,swap?b:a,swap?a:b,{round:round+1,draw:true}));
 }}r.splice(1,0,r.pop());}}
 return {format,ids,games:g};}
function resolveSlot(slot,games){if(typeof slot==='string')return slot;const r=games.find(g=>g.id===slot?.match)?.result;return slot?.take==='loser'?loser(r):winner(r);}
function sides(g,t){return g?.slots.map(s=>resolveSlot(s,t?.games||[]))||[];}
function applyResult(t,id,result){let games=t.games.map(g=>g.id===id&&!g.result?{...g,result}:g);return {...t,games};}
function standings(t){const rows=Object.fromEntries((t?.ids||[]).map(id=>[id,{id,P:0,J:0,V:0,E:0,D:0,GP:0,GC:0,SG:0}]));for(const g of t?.games||[]){const r=g.result;if(!r)continue;const [a,b]=r.teams.map(id=>rows[id]);if(!a||!b)continue;const [x,y]=r.score;a.J++;b.J++;a.GP+=x;a.GC+=y;b.GP+=y;b.GC+=x;if(x===y){a.E++;b.E++;a.P++;b.P++;}else{const [w,l]=x>y?[a,b]:[b,a];w.V++;w.P+=3;l.D++;}}return Object.values(rows).map(r=>({...r,SG:r.GP-r.GC})).sort((a,b)=>b.P-a.P||b.SG-a.SG||b.GP-a.GP||b.V-a.V||a.id.localeCompare(b.id));}
function fieldPositions(team){return Object.fromEntries(tacticalLineup(team).filter(z=>z.player).map(z=>[z.player.id,{x:z.x,y:z.y,player:z.player,slot:z.pos}]));}
const GOAL_TYPES=['goal'];
function shootout(active,drama,random=Math.random,belief=()=>0,resolveKick=null){
 const pen=[0,0],penalties=[],keepers=active.map(a=>a.find(x=>x.pos==='GOL'));
 const n=Math.min(...active.map(a=>a.length));
 const order=active.map((a,i)=>[...shuffle(a.filter(x=>x.pos!=='GOL')).sort((a,b)=>penaltySkill(b)-penaltySkill(a)).slice(0,n-1),keepers[i]]);
 for(let round=1;;round++){
  for(const side of [0,1]){
   const p=order[side][(round-1)%n],keeper=keepers[1-side];
   const chance=penaltyChance(p,keeper,belief,drama,random,round);
   const flight=penaltyFlight(chance,random,!!resolveKick)
   const kick={side,round,name:p.name,player:p.id,keeper:keeper.name,...flight}
   if(resolveKick)resolveKick(kick)
   if(kick.success)pen[side]++
   kick.score=[...pen]
   penalties.push(kick)
   if(round<=5&&(pen[0]>pen[1]+5-round+(side===0?1:0)||pen[1]>pen[0]+5-round))return {pen,penalties};
  }
  if(round>=5&&pen[0]!==pen[1])return {pen,penalties};
 }
}
// Pontos nas costas da linha que o corredor consegue atacar, sem sair da área útil.
function throughPoints(v,side){
 const points=[]
 for(const gain of [60,100,145])for(const dy of [-46,0,46]){
  const depth=Math.min(912,attackDepth(v.x,side)+gain)
  points.push({x:side?1000-depth:depth,y:clamp(lerpRadar(v.y+dy,275,.22),95,455)})
 }
 return points
}
function readRebound(range,wide,room,finish,down,turn,pos){
 const angle=Math.atan2(wide,Math.sqrt(Math.max(1,range*range-wide*wide)))
 // A first-time finish exploits recovery only if there is room to swing.
 const window=clamp(down,0,1.4)*clamp((room-9)/23,0,1)
 const value=finish*.003+clamp(room/90,0,.35)+window*.21-turn*.2+(range<176&&angle<.62&&room>19&&turn<.55?.095:0)
 const cost=range/700+.04+angle*.18+clamp((25-room)/80,0,.24)
 return pos!=='ZAG'&&range<260&&wide<158&&value>cost?'shot':room<24||angle>.85?'recycle':'pass'
}
function simulate(home,away,opts={}){
 const run=()=>playMinutes(home,away,opts).next().value
 return opts.seed?withStream(randomStream(opts.seed),run):run()
}
function* playMinutes(home,away,opts={}){
 const ts=[home,away]
 // A player's assignment determines their role for this game only.
 const ps=ts.map(t=>tacticalLineup(t).map(({player,pos})=>player.pos===pos?player:{...player,pos}))
 const s=ts.map(t=>strength(t,defensiveAbility));const drama=!!opts.drama;let added=0,firstEnd=45,end=90,extraTimeStarted=false,extraTimePlayed=false,secondEnd=null,extraHalf=null,regular=null;
 const weatherKey=Array.from(String(opts.id||home.id+'-'+away.id)).reduce((h,c)=>(31*h+c.charCodeAt(0))>>>0,17)
 const conditions={grass:['seco','molhado','pesado'][weatherKey%3],wind:((weatherKey%17)-8)}
 const watch=[null,null]
 // A diferença entre os titulares afeta a criação de chances em jogo aberto.
 // A curva suaviza extremos, mantendo a influência de setores, condição e tática.
 const gap=s[0].ovr-s[1].ovr;
 // Rating gaps are continuous. Close teams keep most of their individual
 // tactical differences, while large gaps gradually saturate.
 const separation=1-Math.exp(-Math.pow(gap/16,2));
 const weight=.29+.71*separation;
 const edge=1.21*Math.tanh(gap/32)*weight;
 const volatility=drama ? 1.30-.455*Math.min(1,Math.abs(edge)) : .80;
 const form=()=>Math.exp((Math.random()+Math.random()+Math.random()-1.5)*volatility);
 const readiness=ps.map(a=>avg(a.map(p=>((p.morale??70)-70)*.004+((p.fitness??90)-90)*.006)));
 const positions=ts.map(fieldPositions),posture=ts.map(mentality);
 const rates=s.map((x,i)=>{
  const rival=s[1-i],diff=x.ovr-rival.ovr;
  // Atributos perto do teto de 99 têm menos margem para bônus de posição.
  const expected=diff-.30*(Math.max(0,x.ovr-90)-Math.max(0,rival.ovr-90));
  const sectors=(x.atk-rival.def-expected)/25+(x.mid-rival.mid-expected)/45+readiness[i]-readiness[1-i];
  const advantage=(i===0?1:-1)*edge;
  const creation=advantage*(.90+.45*clamp(advantage,-1,1))+.58*Math.tanh(sectors/.58);
  // The statistical path skips moving interceptions and contested headers.
  // Discount only its open-play chances, preserving relative squad strengths.
  const creationRate=opts.radar?1.33:.90+(.27+.06*clamp(advantage,-1,1))*clamp((Math.abs(diff)-12)/15,0,1)
  return clamp(creationRate*(1+.10*posture[i])*(1+.10*posture[1-i])*Math.exp(creation)*form()*(i===0?1.055:1),.12,9);
 });
 // Goals are independent per-minute opportunities, not selected from a fixed score list.
 const wings=[[0,0],[0,0]]
 // Aura em campo: quem ativou e até que minuto o bônus do setor vale.
 const glow=new Map(),frenzyMode=!!(opts.radar&&opts.dramaMax)
 const load=new Map(),patterns=[0,1].map(()=>({left:0,right:0,switches:0,drives:0}))
 const wear=x=>clamp((load.get(x.id)||0)/120+(90-(x.fitness??90))/135,0,1)
 // Profiles persist for the same club and coach. Unmanaged test teams stay neutral.
 const derby=ts.some((t,i)=>t.rivalId===ts[1-i].id)||['KMK','MBJ'].every(id=>ts.some(t=>t.id===id))
 const audience=clamp((home.occupancy??85)/100,.05,1)*(derby?1.23:1)
 const coachBase=ts.map((t,i)=>{
  const tailored=t.gamePlans?.[ts[1-i].id]
  if(tailored&&['risk','press','width'].every(k=>Number.isFinite(tailored[k])))return tailored
  if(t.strategy&&['risk','width','press'].every(key=>Number.isFinite(t.strategy[key])))return t.strategy
  if(!t.coach)return {risk:0,width:0,press:0}
  const axis=key=>Array.from(key).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,17)%101/50-1
  return {risk:axis(t.coach),width:axis(String(t.id)),press:axis(t.coach+'|'+t.id)}
 })
 // Learn which corridor the opponent actually uses. Forget old runs progressively.
 // Recent passing partnerships, updated only from actions actually played.
 const profiles=coachBase.map(plan=>({...plan}))
 // Match-local scouting: separate the opponent's habit from the result
 // against this particular player. Older observations decay in game time.
 const scouting=new Map(),outlets=new Map(),readers=new Map()
 const duelKey=(a,b)=>JSON.stringify([a,b])
 const remembered=(book,key,m)=>{const r=book.get(key);return r?r.value*2**((r.minute-m)/16):0}
 const observe=(book,key,m,value)=>book.set(key,{minute:m,value:clamp(remembered(book,key,m)+value,-4,4)})
 const links=new Map()
 let nextLink=null
 const traffic=[[0,0,0],[0,0,0]]
 const rivalsSeen=new Map(),facing=new Map(),keeperUntil=[0,0]
 let previousPose,noise=0
 const confidence=new Map(),belief=x=>confidence.get(x.id)||0;
 const learn=(x,delta)=>confidence.set(x.id,clamp(belief(x)*.92+delta,-1,1));
 let formations=ts.map(t=>t.formation),lastSwitch=[0,0];
 let forfeit=null;const ev=[],score=[0,0],active=ps.map(a=>[...a]),dismissed=[0,0];let prev=0,lastEvent=null;const stats=ps.flatMap((p,i)=>p.map(x=>({id:x.id,name:x.name,pos:x.pos,team:ts[i].id,ovr:x.ovr,g:0,a:0,aura:0,shots:0,saves:0,key:0,yellow:0,red:0,fouls:0,knocks:0,minutes:end,rating:6.0+Math.random()*.7,influence:0})));
 const stat=id=>stats.find(x=>x.id===id);const actionPlayer=(i,kind,minute)=>weighted(active[i].filter(x=>x.pos!=='GOL'),p=>{const sec=SECTOR(p.pos),nature=trait(p);if(kind==='goal'||kind==='shot'||kind==='post'||kind==='var'){if(sec==='GOL')return 0;return ({ZAG:p.pos==='ZAG'?0:.48,MEI:p.pos==='VOL'?1.05:3.25,ATA:4.4}[sec]||0)*qualityWeight(p,'finish')*(nature==='Decisivo'&&minute>=70?1.22:1);}if(kind==='assist'||kind==='pass'||kind==='cross')return (sec==='MEI'?5:sec==='ATA'?3:sec==='ZAG'?1:.04)*qualityWeight(p,'pass')*(nature==='Criativo'?1.17:1);if(kind==='dribble')return (sec==='GOL'?.03:sec==='ATA'?5:sec==='MEI'?3:1)*qualityWeight(p,'dribble')*(nature==='Ousado'?1.25:1);return (sec==='GOL'?.25:sec==='MEI'?3:2)*qualityWeight(p,'dribble');});
 for(let m=1;m<=end;m++){const kickoff=m===firstEnd+1||!!secondEnd&&(m===secondEnd+1||m===extraHalf+1);if(kickoff)lastEvent=null;
 const field=kickoff?null:opts.radar?.field
 if(kickoff){noise=0;keeperUntil.fill(0);facing.clear();previousPose=null}
 if(previousPose&&field)for(const group of active)for(const x of group){
  const a=previousPose[x.id],b=field.players[x.id]
  if(a&&b&&Math.hypot(b.x-a.x,b.y-a.y)>6)facing.set(x.id,Math.atan2(b.y-a.y,b.x-a.x))
 }
 previousPose=field?.players
 if(lastEvent){
  const e=lastEvent,impact=({goal:1,post:.52,save:.33,block:.19,dribble:.12})[e.type]||0
  noise=clamp(noise*.80+impact*(e.side?-.9:1),-1,1)
 }

 if(kickoff){noise=0;keeperUntil.fill(0);facing.clear();previousPose=null;for(const [id,n] of load)load.set(id,n*.78)}
 for(const p of patterns)for(const key in p)p[key]*=.93
 if(lastEvent){
  const q=patterns[lastEvent.side],wide=lastEvent.delivery?lastEvent.from?.y:lastEvent.target?.y
  if(wide<32||wide>68)q[wide<32?'left':'right']+=lastEvent.delivery?1.8:1
  if(lastEvent.intent==='switch')q.switches++
  if(lastEvent.type==='dribble')q.drives++
 }
 if(lastEvent?.passer&&['pass','passMiss'].includes(lastEvent.type)){
  const key=lastEvent.passer+'>'+lastEvent.player
  if(lastEvent.type==='passMiss'&&lastEvent.other){
   observe(outlets,duelKey(lastEvent.passer,lastEvent.other),m,1)
   observe(outlets,duelKey(lastEvent.player,lastEvent.other),m,.6)
  }
  // Remember which side of each receiver the interceptor attacked.
  if(previousPose&&lastEvent.other&&lastEvent.type==='passMiss'){
   const a=previousPose[lastEvent.player],b=previousPose[lastEvent.other]
   if(a&&b)observe(readers,duelKey(lastEvent.player,lastEvent.other),m,Math.sign(b.y-a.y))
  }
  links.set(key,{at:m,trust:clamp((links.get(key)?.trust||0)*.65+(lastEvent.type==='pass'?1:-1.5),-3,3)})
 }
 const frenzy=frenzyMode&&m>=LIVE.drama.from&&Math.abs(score[0]-score[1])<=1
 const lit=(x,sector)=>opts.radar&&x&&SECTOR(x.pos)===sector&&(glow.get(x.id)??-1)>=m?LIVE.aura[sector]:0
 const plans=patterns.map((_,i)=>{
  const rival=patterns[1-i],tilt=clamp((rival.right-rival.left)/3,-1,1)
  return {tilt,cover:clamp(rival.switches/2,0,1),contain:clamp(rival.drives/3,0,1)}
 })
 for(const i of [0,1]){
  const zones=traffic[i]
  for(let j=0;j<3;j++)zones[j]*=.88
  if(lastEvent?.side===1-i&&!lastEvent.restartInfo&&['pass','dribble','cross'].includes(lastEvent.type)){
   const y=lastEvent.to?.y??lastEvent.target?.y??50
   zones[y<34?0:y>66?2:1]++
  }
  // A risk-taker chases a deficit early, a patient coach waits for the
  // final third. Adapt width to a congested centre without editing saved tactics.
  const base=coachBase[i],urgency=clamp((m-48+base.risk*19)/37,0,1)
  const chase=clamp(score[1-i]-score[i],-1,1)*urgency
  const central=clamp((zones[1]-zones[0]-zones[2])/4,-1,1)
  profiles[i]={...base,tempo:clamp(base.risk*.55+base.press*.35+chase*.65,-1,1),risk:clamp(base.risk+chase*(.44+.16*base.risk),-1,1),
   width:clamp(base.width+central*.28+chase*.13,-1,1),
   press:clamp(base.press+chase*.46-plans[i].contain*(1-base.press)*.15,-1,1)}
  // Drama Máximo: na reta final apertada, quem perde se lança e abre espaço atrás.
  if(frenzy){
   const push=score[i]<score[1-i]?1:score[i]===score[1-i]?.55:.1
   profiles[i].risk=clamp(profiles[i].risk+push*LIVE.drama.risk,-1,1)
   profiles[i].press=clamp(profiles[i].press+push*LIVE.drama.press,-1,1)
  }
  const danger=x=>ability(x,'finish')*.55+ability(x,'dribble')*.45+stat(x.id).shots*5+stat(x.id).g*9
  const star=active[1-i].filter(x=>x.pos!=='GOL').map(x=>({x,rank:danger(x)})).sort((a,b)=>b.rank-a.rank)[0]?.x
  const leader=active[i].filter(x=>x.pos==='ZAG').sort((a,b)=>defensiveAbility(b)-defensiveAbility(a))[0]
  const target=star&&danger(star)>67?star.id:null
  Object.assign(plans[i],{channel:clamp((zones[2]-zones[0])/3,-1,1),
   centre:clamp((zones[1]-zones[0]-zones[2])/3,0,1),style:profiles[i],target,leader:leader?.id,step:leader?clamp((defensiveAbility(leader)-44)/50,0,1):0,
   booked:active[i].filter(x=>stat(x.id).yellow).map(x=>x.id),pressLoss:!kickoff&&lastEvent?.side===i&&['passMiss','tackle','dribble'].includes(lastEvent.type)})
 }
 opts.radar?.adapt(plans)
 // Fade old evidence rather than permanently targeting the first successful flank.
 for(const pair of wings)for(let i=0;i<2;i++)pair[i]*=.93
 if(lastEvent){
  const {side:i,to,type,delivery}=lastEvent
  const y=delivery?lastEvent.from?.y:to?.y
  if(y<32||y>68){
   const depth=i?100-to.x:to.x
   wings[i][y<32?0:1]+=type==='passMiss'?-.85:delivery&&type!=='clearance'?1.4:depth>63&&['pass','dribble'].includes(type)?.85:0
  }
 }
 for(const [id,value] of confidence)confidence.set(id,value*.966)
 // Read the last ten minutes, including numerical disadvantage and shots conceded.
 const shifts=[0,1].map(i=>{
  const recent=ev.slice(-10).filter(e=>['goal','shot','save','block','post'].includes(e.type));
  const balance=recent.reduce((a,e)=>a+(e.side===i?1:-1),0);
  const respond=balance<=-3?(score[i]<score[1-i]?.3:-.32):balance>=3?.16:0;
  return clamp(adjustment(i,m,score)+profiles[i].risk*.17+profiles[i].press*.11*(1-m/130)+respond-.15*plans[i].contain-.08*plans[i].cover-.16*dismissed[i]+.10*dismissed[1-i],-1,1);
 }),mind=posture.map((v,i)=>clamp(v+shifts[i],-1,1));
 const changes=[]
 plans.forEach((plan,i)=>{
  if(plan.target&&watch[i]!==plan.target)changes.push(ts[i].name+' ajusta a marcação em '+active[1-i].find(x=>x.id===plan.target).name)
  watch[i]=plan.target
 })
 if(m%10===0)plans.forEach((q,i)=>{
  if(Math.abs(q.tilt)>.72)changes.push(ts[i].name+' reforça a cobertura no corredor mais atacado')
  else if(q.contain>.7)changes.push(ts[i].name+' aproxima um segundo marcador')
 })
 if(m>=46&&m%5===0)for(const i of [0,1]){
  if(m-lastSwitch[i]<15)continue;
  const margin=score[i]-score[1-i];
  const advantage=dismissed[1-i]-dismissed[i]
  const urgency=clamp(profiles[i].risk*.6+profiles[i].press*.4,-1,1)
  const chase=margin<0&&m>=60-urgency*10||margin===0&&advantage>0&&m>=55-urgency*5
  const next=chase&&advantage>=0?'4-3-3 ofensivo':margin>0&&m>=70+urgency*10||advantage<0?'4-1-4-1':ts[i].formation;
  if(formations[i]===next||!TACTICS[next])continue;
  formations=[...formations];formations[i]=next;lastSwitch[i]=m;
  positions[i]=fieldPositions({...ts[i],players:ps[i],formation:next});
  changes.push(ts[i].name+' passa ao '+next);
 }
 for(const i of [0,1])if(formations[i]!==ts[i].formation)mind[i]=clamp(mind[i]+(formations[i]==='4-1-4-1'?-.25:.25),-1,1);
 const control=clamp(.5+(s[0].mid-s[1].mid-gap*(1-weight))*.009+(dismissed[1]-dismissed[0])*.055,.22,.78);let side=Math.random()<.58?prev:(Math.random()<control?0:1);if(lastEvent?.type==='goal'||lastEvent?.type==='tackle'||lastEvent?.type==='block'||lastEvent?.type==='save'||lastEvent?.type==='clearance'||lastEvent?.type==='passMiss'||lastEvent?.type==='offside')side=1-lastEvent.side;else if(['foul','yellow','red','injury'].includes(lastEvent?.type))side=lastEvent.side;if(lastEvent?.loose)side=lastEvent.loose.side;const recovery=lastEvent&&['tackle','passMiss','save','clearance'].includes(lastEvent.type)&&side!==lastEvent.side;
 const transition=recovery&&Math.random()<clamp(.48+mind[side]*.1+mind[1-side]*.08+(s[side].atk-s[1-side].def)*.008,.22,.78);
 const candidates=[0,1].filter(i=>Math.random()<rates[i]/(secondEnd||end)*(frenzy?LIVE.drama.chances:1)*(transition?(i===side?1.24:.76):1)*(1+.12*shifts[i]+.055*shifts[1-i])*Math.pow(.72,dismissed[i])*Math.pow(1.26,dismissed[1-i]));let createdChance=false,type,restartInfo=null,offsidePlan=null;const last=lastEvent,fieldDepth=last?.target?(side===0?last.target.x:100-last.target.x):50;if(kickoff){side=m===secondEnd+1?ev[0].side:1-ev[0].side;type='build';}else if(last&&['shot','penaltyMiss'].includes(last.type)){side=1-last.side;type='goalkick';const exit={x:last.side===0?101:-1,y:last.target?.y<50?25:75};restartInfo={...refereeBoundary(exit,last.side),lastTouch:last.player,alreadyOut:true,exit};}else if(last?.type==='offside'){side=1-last.side;type='build';restartInfo={kind:'indirect',awarded:side,lastTouchSide:last.side,foulMinute:last.minute};}else if(last?.penaltyAwarded){
 side=last.side;type='penalty';restartInfo={kind:'penalty',awarded:side,foulMinute:last.minute,offender:last.other}
 }else if(last&&['foul','yellow','red'].includes(last.type)){side=last.side;const depth=last.target?(side===0?last.target.x:100-last.target.x):50;// The foul summary can differ from the settled contact, especially after a duel.
 const advanced=field&&attackDepth(field.ball.x,side)>=820
 type=advanced||depth>=60&&depth<=92?'freeKick':'build';restartInfo={kind:type==='freeKick'?'freeKick':'shortFreeKick',awarded:side,foulMinute:last.minute,offender:last.other};}else if(opts.radar&&last?.keeperAction?.corner){
 side=last.side;type='corner'
 const exit={x:side? -1:101,y:((last.keeperAction.crossY??last.keeperAction.exitY??339)-25)/5}
 restartInfo={...refereeBoundary(exit,1-side),exit,alreadyOut:true,lastTouch:last.other}
 }else if(opts.radar&&last?.loose){
 // A recovered ball belongs to the winner, even if the next draw suggested another attack.
 side=last.loose.side;type='build'
 }else if(candidates.length){side=pick(candidates);createdChance=true;type='shot';}else{const r=Math.random();const foulBoost=foulAreaBoost(fieldDepth);type=r<.015?'build':r<.04?'post':r<.10?'save':r<.16+.014*mind[side]?'shot':r<.22?'tackle':r<.25?'aura':r<.32?'deflectionAttempt':r<.358+foulBoost?'foul':r<.382+foulBoost?'yellow':r<.3835+foulBoost?'red':r<.4415+foulBoost?'pass':r<.50+foulBoost?'throughPass':r<.55?'touchlineDuel':r<.59?'build':r<.596?'injury':r<.605?'build':r<.64+.006*mind[side]?'cross':r<.69?'dribble':r<.72?'block':r<.80?'pass':'build';}if(type==='deflectionAttempt'){
  // Only an attack into the opponent's half can produce this defensive clearance.
  if(!last||last.side!==side||fieldDepth<58||['goal','var','shot','penaltyMiss','offside','foul','yellow','red'].includes(last.type))type='pass';
  else{const touch=1-side,exit={x:side===0?101:-1,y:Math.random()<.5?15:85},decision=refereeBoundary(exit,touch);type=decision.kind;side=decision.awarded;restartInfo={...decision,alreadyOut:false,exit};}
 }
 // Ao Vivo, quem domina a bola no ataque segue com ela até perder a disputa.
 if(opts.radar&&field&&!kickoff&&!restartInfo&&last&&side!==last.side&&['pass','dribble','build','aura'].includes(last.type)&&!['foul','yellow','red','injury'].includes(type)&&
    attackDepth(field.ball.x,last.side)>LIVE.flow.keep&&active[last.side].some(x=>x.id===field.owner&&x.pos!=='GOL')){side=last.side;createdChance=false;type='build'}
 // Longe do gol, um chute que saiu só no sorteio vira construção.
 if(opts.radar&&field&&last&&!kickoff&&!restartInfo&&!createdChance&&['shot','save','post','block'].includes(type)&&attackDepth(field.ball.x,side)<LIVE.flow.shoot)type='build'
 // A controlled reception gets a decision before another attack can be drawn.
 const receiver=field&&last?.type==='pass'&&active[last.side].find(x=>x.id===field.owner&&x.id===last.player)
 const pivotTouch=receiver?.pos==='VOL'&&!kickoff&&!restartInfo
 // Resolve the pivot's actual possession before sampling a new attack.
 // The ball may still be intercepted in flight, or lost while turning.
 if(pivotTouch&&!['red','yellow','foul','injury','penalty'].includes(type)){
  side=last.side
  type='pass'
  createdChance=false
 }
 // A route expires on a lost touch, restart, substitution or change of half.
 const linkDepth=nextLink?.depth||0
 const continuation=receiver&&nextLink?.for===receiver.id&&nextLink.minute===m-1&&!restartInfo&&!kickoff?nextLink.to:null
 nextLink=null
 const cueTouch=field&&last&&['build','dribble','pass'].includes(last.type)&&
  active[last.side].some(p=>p.id===field.owner&&p.pos!=='GOL')&&!!opts.radar?.openings&&[...opts.radar.openings.values()].some(cue=>!cue.seam)
 if((pivotTouch||cueTouch||continuation)&&!restartInfo&&!createdChance&&['build','dribble','pass','aura','throughPass','cross','deflectionAttempt'].includes(type)){
  side=last.side;type='pass'
 }
 // Quem recebeu nas costas da defesa joga a própria vantagem antes de um novo sorteio.
 const brokeLine=receiver&&last.intent==='run'&&receiver.pos!=='GOL'&&!kickoff&&!restartInfo&&(last.side?1000-field.ball.x:field.ball.x)>690
 if(brokeLine&&!createdChance&&!['foul','yellow','red','injury','penalty'].includes(type)&&!(side===last.side&&['shot','save','post','block'].includes(type))){side=last.side;type='build'}
 if(type==='touchlineDuel'){const exit={x:clamp(last?.target?.x??50,5,95),y:(last?.target?.y??50)<50?-1:101},decision=refereeBoundary(exit,side);type=decision.kind;restartInfo={...decision,alreadyOut:false,exit};side=decision.awarded;}
 if(opts.radar&&['save','post','block'].includes(type))type='shot'
 const trap=type==='throughPass'&&plans[1-side].step>.42&&mind[1-side]>-.45&&!transition
 const bendRun=type==='throughPass'&&active[side].some(x=>SECTOR(x.pos)==='ATA'&&detailValue(x.detail,'vis')>62)
 if(type==='throughPass'){
  const eligible=last&&last.side===side&&fieldDepth>=52&&fieldDepth<=84&&!['goal','var','throw','goalkick','shot','penaltyMiss','offside','foul','yellow','red'].includes(last.type)&&last.delivery?.kind!=='corner';
  if(eligible){const baseLine=clamp(fieldDepth+13+(Math.random()-.5)*12,71,88),line=baseLine-(trap?3:0),runner=clamp(baseLine+(Math.random()-.52)*24-(bendRun?2.5:0),55,95),orient=d=>side===0?d:100-d,ball={x:orient(fieldDepth),y:last.target.y},receiver={x:orient(runner),y:clamp(last.target.y+(Math.random()-.5)*25,22,78)},defenders=[{x:orient(96),y:50},{x:orient(line),y:42},{x:orient(line-4),y:64}];if(refereeOffside(side,ball,receiver,defenders)){type='offside';offsidePlan={ball,receiver,line,defenders};}else type='pass';}else type='pass';
 }prev=side;
 // Project quick games from the formation. Live games use the preceding radar pose.
 const at=(x,i)=>{
  if(field)return field.players[x.id];
  const z=positions[i][x.id],depth=clamp(z.x*8+(i===side?fieldDepth-50:50-fieldDepth)*2,40,940);
  return {x:i?1000-depth:depth,y:20+z.y*5.1};
 };
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const depthOf=v=>side?1000-v.x:v.x;
 const own=active[side],rivals=active[1-side],keeper=rivals.find(x=>x.pos==='GOL');
 const ball=field?.ball||{x:(last?.target.x??50)*10,y:25+(last?.target.y??50)*5};
 const carrier=own.find(x=>x.id===(last?.loose?.id||field?.owner||last?.player)&&x.pos!=='GOL');
 const defenders=rivals.filter(x=>x!==keeper),foes=defenders.map(x=>at(x,1-side));
 const nearestTo=v=>defenders.reduce((best,x)=>distance(at(x,1-side),v)<distance(at(best,1-side),v)?x:best);
 const stress=clamp((m-60)/30,0,1)*(Math.abs(score[0]-score[1])<=1?1:.25)*(opts.final?1:.78);
 const pressure=x=>(stress+Math.max(0,-stands(x))*3)*(100-detailValue(x.detail,'calm'))/100
 const stands=x=>(own.includes(x)?side:1-side)===0?audience*(.022+noise*.055):-audience*(.018+noise*.047)
 const turnCost=(x,dest)=>{
  const body=field?.angles?.[x.id]?.torso??facing.get(x.id),origin=at(x,side)
  return body==null?0:(1-Math.cos(body-Math.atan2(dest.y-origin.y,dest.x-origin.x)))/2
 }
 const down=opts.radar?.recovery?.(keeper.id)??Math.max(0,keeperUntil[1-side]-m)
 const glovesReady=()=>ability(keeper,'keeper')-(opts.radar?.recovery?.(keeper.id)??down)*14
 const nerves=x=>belief(x)*.16-pressure(x)*.45+stands(x)*(1+stress)-wear(x)*.12+stress*(trait(x)==='Decisivo'?.18:.085)
 const nearbyRuns=own.filter(x=>x.pos!=='GOL'&&distance(at(x,side),ball)<300&&depthOf(at(x,side))>depthOf(ball)-55).length
 const overload=!!transition&&nearbyRuns>foes.filter(v=>distance(v,ball)<300&&depthOf(v)>depthOf(ball)-55).length
 const quickThrow=last?.type==='save'&&!last.keeperAction?.corner&&!last.loose&&last.side!==side&&!kickoff&&score[side]<=score[1-side]
 const manage=m>=82&&score[side]>score[1-side]&&carrier&&!restartInfo
 const cornerHold=!!manage&&depthOf(ball)>795&&Math.abs(ball.y-275)>147
 let choice=null,finishStyle=null,loose=null,rush=false;
 if(!restartInfo&&['build','pass','cross','dribble'].includes(type)&&carrier&&m>1&&!kickoff){
  const depth=depthOf(ball),wide=Math.abs(ball.y-275)>118,style=trait(carrier);
  const box=own.filter(x=>x!==carrier&&x.pos!=='GOL'&&depthOf(at(x,side))>675&&Math.abs(at(x,side).y-275)<155);
  const space=distance(ball,at(nearestTo(ball),1-side));
  const rest=own.filter(x=>x.pos!=='GOL'&&depthOf(at(x,side))<depth-50).length
  const protect=clamp((3-rest)/3,0,1)*(score[side]>score[1-side]?1:.6)
  const loaded=box.length-defenders.filter(x=>depthOf(at(x,1-side))>740&&Math.abs(at(x,1-side).y-275)<160).length
  // Caminho aberto à frente: avançar no espaço ou finalizar sem travar a jogada.
  const goalward=lane(ball,{x:ball.x+(side?-125:125),y:lerpRadar(ball.y,275,.3)},foes),opening=depth>520&&SECTOR(carrier.pos)!=='ZAG'&&goalward.gap>26&&goalward.space>30
  const sight=!wide&&depth>720&&lane(ball,{x:side?25:975,y:275},foes).gap>22
  // Quem recebe na brecha define a jogada antes de a defesa se recompor.
  const released=!wide&&depth>690&&last?.type==='pass'&&last.intent==='run'&&last.side===side&&carrier.id===last.player
  const window=released?lane(ball,{x:side?25:975,y:275},foes).gap:0
  const options=[
   ['pass',.8+(overload?1.35:0)+(manage?1:0)+turnCost(carrier,{x:side?0:1000,y:275})*.58+protect*.5+(style==='Criativo'?.7:0)+(space<52?.6:0)-mind[side]*.15],
   ['dribble',(.18+(style==='Ousado'?.57:0)+ability(carrier,'dribble')*.003+belief(carrier)*.12)*(space<38?.45:1)*(1-protect*.52)+(opening?SEAM.carry*ability(carrier,'dribble')/70:0)+(released?SEAM.finish*(window>8?.25:.7):0)],
   ['cross',wide&&depth>585&&box.length?(.85+profiles[side].width*.19+detailValue(carrier.detail,'cross')*.008)*clamp(1+loaded*.18,.35,1.45):0],
   ['shot',!wide&&(depth>720||released)&&carrier.pos!=='ZAG'?.4+mind[side]*.2+nerves(carrier)+(sight?SEAM.shot:0)+(released&&window>8?SEAM.finish*(depth>770?1.5:1):0):0],
   ['build',(space>85?.95:.22)*(1-profiles[side].tempo*.56)]
  ];
  choice=weighted(options,x=>x[1])[0];
  if(pivotTouch)choice=type='pass';else if(type==='cross'||Math.random()<(released?1:opening||sight?SEAM.decide:.54))type=choice;else choice=null;
 }
 // Ao Vivo: chutar, servir ou enfiar têm nota na mesma escala, a chance de gol.
 // O sorteio do minuto não passa por cima de uma opção claramente melhor.
 let strike=false,serve=null,throughBall=null
 if(opts.radar&&field&&carrier&&field.owner===carrier.id&&!kickoff&&!restartInfo&&!manage&&!quickThrow&&!last?.loose&&
    ['build','pass','dribble','cross','shot','tackle','aura','deflectionAttempt'].includes(type)){
  const depth=depthOf(ball),goal={x:side?25:975,y:275},glove=at(keeper,1-side),read=glovesReady()
  const odds=(x,v,men)=>shotOdds({x:v.x,y:v.y,side,gap:Math.min(...men.map(f=>distance(f,v))),open:lane(v,goal,men).gap,edge:ability(x,'finish')-read,off:Math.abs(glove.y-275)})
  const own1=odds(carrier,ball,foes)
  const line=Math.max(500,depth,rivals.map(q=>depthOf(at(q,1-side))).sort((a,b)=>b-a)[1])
  const men=defenders.map(x=>({...at(x,1-side),speed:55+.68*ability(x,'pace'),react:detailValue(x.detail,'react'),read:defensiveAbility(x)}))
  const sees=v=>seesLane(carrier,field.angles?.[carrier.id]?.head,v.x-ball.x,v.y-ball.y,true)
  if(depth>700)for(const x of own){
   if(x===carrier||x.pos==='GOL'||x.pos==='ZAG')continue
   const v=at(x,side),dist=distance(ball,v)
   if(dist<45||dist>250||depthOf(v)>line||depthOf(v)<720||!sees(v))continue
   const value=(1-interceptionRisk(ball,v,men,ability(carrier,'pass')))*odds(x,v,foes)
   if(!serve||value>serve.value)serve={p:x,value}
  }
  const able=carrier.pos!=='ZAG'
  if(serve&&serve.value<Math.max(LIVE.shot.take,able?own1+LIVE.shot.square:0))serve=null
  if(serve||able&&own1>=LIVE.shot.take){strike=true;type=choice='shot'}
  else if(depth>400&&depth<825){
   const wants=type==='shot'||Math.random()<clamp(LIVE.through.try+(ability(carrier,'pass')-60)*LIVE.through.vision+lit(carrier,'MEI')*.5+profiles[side].risk*.12,.05,.95)
   if(wants)for(const x of own){
    if(x===carrier||x.pos==='GOL'||x.pos==='ZAG'||x.pos==='VOL')continue
    const v=at(x,side)
    if(depthOf(v)>line||depthOf(v)<depth-50||distance(ball,v)>330||!sees(v))continue
    const best=bestSpace(throughPoints(v,side),[{...v,speed:62+.72*ability(x,'pace'),react:detailValue(x.detail,'react')}],[...men,{...glove,speed:80,react:60}],
     q=>odds(x,q,foes.concat({x:side?1000:0,y:275}))*(1-interceptionRisk(ball,q,men,ability(carrier,'pass'))*.6),q=>distance(ball,q)/430)
    if(best&&best.control>LIVE.through.control&&best.score>LIVE.through.value&&(!throughBall||best.score>throughBall.score))throughBall={p:x,score:best.score}
   }
   if(throughBall)type=choice='shot'
  }
 }
 // Compare a safe triangle and a vertical split against both possible reactions
 // (pressing the receiver or falling into the next lane).
 let combination
 if(field&&carrier&&field.owner===carrier.id&&!restartInfo&&!manage&&!quickThrow&&
    (pivotTouch||cueTouch||continuation||type==='pass'&&receiver&&last.side===side)&&['build','dribble','cross','pass'].includes(type)){
  const off=Math.max(500,depthOf(ball),rivals.map(q=>depthOf(at(q,1-side))).sort((a,b)=>b-a)[1])
  const scan=detailValue(carrier.detail,'vis')/100,coach=profiles[side]
  for(const p of own){
   if(p===carrier||p.pos==='GOL')continue
   const v=at(p,side),dist=distance(ball,v),gain=depthOf(v)-depthOf(ball)
   const path=lane(ball,v,foes)
   if(dist<44||dist>155+scan*195||depthOf(v)>off||path.space<31||path.gap<16||gain< (pivotTouch?-162:-92))continue
   if(!seesLane(carrier,field.angles?.[carrier.id]?.head,v.x-ball.x,v.y-ball.y,true))continue
   // Test a third response: the closest defender commits, the next
   // two protect the return route and the central outlet.
   const marker=nearestTo(v)
   const caution=marker?remembered(outlets,duelKey(carrier.id,marker.id),m)+remembered(outlets,duelKey(p.id,marker.id),m):0
   const responses=[v,{x:v.x+(side?-65:65),y:lerpRadar(v.y,275,.4)}].map(dest=>foes.map(q=>{
    const t=Math.min(.78,dist*.19/Math.max(1,distance(q,dest)))
    return {x:q.x+(dest.x-q.x)*t,y:q.y+(dest.y-q.y)*t}
   }))
   const firstDef=foes.reduce((best,f)=>distance(f,v)<distance(best,v)?f:best,foes[0])
   responses.push(foes.map(f=>{
    const target=f===firstDef?v:{x:(v.x+ball.x)*.5,y:(v.y+ball.y)*.5}
    const ratio=Math.min(.8,dist*.24/Math.max(1,distance(f,target)))
    return {x:lerpRadar(f.x,target.x,ratio),y:lerpRadar(f.y,target.y,ratio)}
   }))
   // A fourth response jumps the first pass rather than chasing the receiver.
   const intercept={x:lerpRadar(ball.x,v.x,.68),y:lerpRadar(ball.y,v.y,.68)}
   const jumper=foes.reduce((a,b)=>distance(a,intercept)<distance(b,intercept)?a:b)
   responses.push(foes.map(f=>{
    if(f!==jumper)return f
    const t=Math.min(.9,dist*.22/Math.max(1,distance(f,intercept)))
    return {x:lerpRadar(f.x,intercept.x,t),y:lerpRadar(f.y,intercept.y,t)}
   }))
   const tendency=marker?remembered(readers,duelKey(p.id,marker.id),m):0
   const blindSide=clamp((v.y-ball.y)*tendency/6,-18,18)
   let exit=0,third=null
   for(const q of own){
    if(q===p||q.pos==='GOL')continue
    const u=at(q,side)
    if(distance(v,u)>230||depthOf(u)>off)continue
    const safe=Math.min(...responses.map(def=>{const f=lane(v,u,def);return Math.min(f.gap,f.space*.68,58)}))
    const returnPass=q===carrier
    const value=safe*(1+clamp((depthOf(u)-depthOf(v))/220,-.4,.6))*
     (returnPass?.74:1)*(1+coach.risk*clamp((depthOf(u)-depthOf(v))/350,-.3,.3))
    if(value>exit){exit=value;third=q.id}
   }
   const memory=links.get(carrier.id+'>'+p.id)
   const trust=memory?memory.trust*Math.exp((memory.at-m)/9):0
   const risk=(100-ability(carrier,'pass'))*(dist/380+turnCost(carrier,v)*.4)/(1+path.gap/30)
   const closeDown=distance(at(nearestTo(ball),1-side),ball)<62
   const short=dist<150&&gain> -40
   const chosen=continuation===p.id&&path.gap>22&&path.space>38
   const shapeBonus=coach.risk<-.25&&short?14:coach.width>.32&&Math.abs(v.y-275)>145?16:coach.risk>.35&&gain>105?18:0
   // Before committing to a third man, evaluate his exit under the
   // tighter of two defensive responses. Avoid a blind return to pressure.
   let outlet=0
   if(third&&third!==carrier.id&&(pivotTouch||continuation)){
    const next=at(own.find(q=>q.id===third),side)
    for(const runner of own){
     if(runner===p||runner.id===third||runner.pos==='GOL')continue
     const dest=at(runner,side)
     if(depthOf(dest)>off||distance(next,dest)>240)continue
     const worst=Math.min(...responses.map(def=>lane(next,dest,def).gap))
     if(worst>18)outlet=Math.max(outlet,Math.min(worst,48)*.38+clamp(depthOf(dest)-depthOf(next),-80,120)*.12)
    }
   }
   const pivotLane=pivotTouch&&path.gap>23?Math.max(0,34-dist*.16):0
   // A pivot under pressure needs a clean first touch at the far end.
   const lossRisk=pivotTouch?interceptionRisk(ball,v,rivals.map(q=>({...at(q,1-side),speed:55+.68*ability(q,'pace'),read:defensiveAbility(q)})),ability(carrier,'pass')):0
   // Estimate separation at reception, not just at the time of release.
   const closingSpace=responses.reduce((gap,line)=>Math.min(gap,...line.map(f=>distance(f,v))),path.space)
   const pivotSafety=pivotTouch?Math.min(62,path.space)*.55+Math.min(56,path.gap)-lossRisk*148-dist*.23+clamp(closingSpace-14,-14,36):0
   // Price an outlet by how often it stays open after a defender steps up.
   const safeExits=pivotTouch?responses.filter(row=>row.every(f=>distance(f,v)>24)).length:0
   const returnLane=pivotTouch&&p.id===last.passer&&path.gap>28&&dist<170&&lossRisk<.15?32:0;const release=pivotTouch?(safeExits*7+(third&&exit>25?18:0)-Math.max(0,24-closingSpace)*(2-coach.risk)):0
   const score=returnLane+release+pivotSafety-blindSide+outlet+Math.min(32,closingSpace)*(.56-.22*coach.risk)+pivotLane+shapeBonus-caution*(4+scan*3)+(chosen?26*scan:0)+(closeDown&&short?17:0)+(cueTouch&&opts.radar.openings.has(p.id)&&!opts.radar.openings.get(p.id).seam?35:0)+exit*scan+Math.min(path.gap,55)+gain*(.18+.1*coach.risk)+trust*9-risk+coach.width*Math.abs(v.y-275)*.13
   if(score>20&&(!combination||combination.score<score))combination={p,third:exit>25?third:null,score,dist,...path,visible:true,pressure:distance(at(nearestTo(ball),1-side),ball)<58,intent:gain>65?'run':'link'}
  }
  if(combination)type=choice='pass'
 }
 // Exploit the actual pull of a defender before falling back to a carry.
 let breakPass
 if(field&&carrier&&last?.side===side&&!kickoff&&!restartInfo&&!manage&&!quickThrow&&
    ['dribble','build','pass'].includes(type)&&opts.radar?.openings?.size){
  const line=Math.max(500,depthOf(ball),rivals.map(p=>depthOf(at(p,1-side))).sort((a,b)=>b-a)[1])
  const viable=[]
  for(const [id,cue] of opts.radar.openings){
   const p=own.find(q=>q.id===id)
   if(!p||p===carrier||cue.side!==side||m-cue.minute>2||!field.players[cue.guard])continue
   const v=at(p,side),dist=distance(ball,v),forward=depthOf(v)-depthOf(ball)
   if(forward< -54||dist<36||dist>348||depthOf(v)>line||distance(v,field.players[cue.guard])<44)continue
   const path=lane(ball,v,foes)
   if(path.gap<16||path.space<31||!seesLane(carrier,field.angles?.[carrier.id]?.head,v.x-ball.x,v.y-ball.y,true))continue
   viable.push({p,dist,...path,visible:true,pressure:distance(ball,at(nearestTo(ball),1-side))<65,
    intent:'run',score:Math.min(65,path.gap)+forward*.24+path.space*.31-dist*.08})
  }
  breakPass=viable.sort((a,b)=>b.score-a.score)[0]
  if(breakPass&&breakPass.score>28)type=choice='pass'
  else breakPass=null
 }
 const improvises=!combination&&!breakPass&&carrier&&trait(carrier)==='Ousado'&&type==='pass'&&!restartInfo&&!manage&&depthOf(ball)>600&&distance(at(nearestTo(ball),1-side),ball)>115&&belief(carrier)>.08
 if(improvises){type='dribble';choice='dribble'}
 const slowPlay=!!manage&&['build','dribble','pass'].includes(type)
 if(slowPlay){type=cornerHold?'dribble':'pass';choice=type}
 if(quickThrow&&['build','pass','dribble'].includes(type)){type='pass';choice='pass'}
 let followUp=false,reboundChoice
 if(field&&last?.side===side&&last.loose?.side===side&&carrier&&field.owner===carrier.id&&!kickoff&&!restartInfo&&['save','block'].includes(last.type)){
  const goal={x:side?25:975,y:275},range=distance(ball,goal)
  reboundChoice=readRebound(range,Math.abs(ball.y-275),lane(ball,goal,foes).gap,ability(carrier,'finish'),down,turnCost(carrier,goal),carrier.pos)
  // A first-time shot remains possible when the keeper is grounded and
  // the attacker has a clean angle, even if a patient build would normally win.
  if(last.type==='save'&&down>0&&range<164&&Math.abs(ball.y-275)<85&&
     lane(ball,goal,foes).gap>18&&turnCost(carrier,goal)<.65&&ability(carrier,'finish')>50)reboundChoice='shot'
  followUp=reboundChoice==='shot'
  type=choice=followUp?'shot':'pass'
 }
 let delivery=null;const deliveryKind=['corner','cross','freeKick'].includes(type)?type:null;let p=actionPlayer(side,['save','penalty','block'].includes(type)?'shot':type,m);if(carrier&&choice&&choice!=='pass')p=carrier;
 if(field&&!restartInfo&&['build','aura','foul','yellow','red'].includes(type)){
  p=carrier||own.filter(x=>x.pos!=='GOL').sort((a,b)=>distance(at(a,side),ball)-distance(at(b,side),ball))[0];
 }
 if(type==='throw'||type==='penalty'){
  const available=own.filter(x=>x.pos!=='GOL')
  p=type==='throw'&&field?available.sort((a,b)=>distance(at(a,side),ball)-distance(at(b,side),ball))[0]:
   available.sort((a,b)=>penaltySkill(b)-penaltySkill(a))[0]
 }
 if(!p){if(type==='penalty')p=weighted(active[side].filter(x=>x.pos!=='GOL'),x=>qualityWeight(x,'finish'));else{type='build';p=actionPlayer(side,type,m);}}let ap=(lastEvent?.side===side&&!['goal','shot','save','var','post','tackle','corner','foul','passMiss'].includes(lastEvent.type)&&lastEvent.player!==p.id&&active[side].find(x=>x.id===lastEvent.player&&x.pos!=='GOL'))||weighted(active[side].filter(x=>x.id!==p.id&&x.pos!=='GOL'),x=>({GOL:.02,ZAG:1,MEI:5,ATA:3}[SECTOR(x.pos)])*qualityWeight(x,'pass'));let route=null;
 if(strike||throughBall){p=(serve||throughBall)?.p||carrier;if(p!==carrier)ap=carrier}
 else if(opts.radar&&createdChance&&type==='shot'&&carrier&&carrier.pos!=='ZAG'&&depthOf(ball)>600&&Math.random()<LIVE.shot.carrier){p=carrier;if(ap===carrier)ap=own.find(x=>x.id===last?.passer&&x!==carrier&&x.pos!=='GOL')||own.find(x=>x!==carrier&&x.pos!=='GOL')}
 if(type==='pass'&&!restartInfo){
  const owner=last?.side===side&&!['goal','var','post','red','shot','offside','passMiss'].includes(last.type)&&active[side].find(x=>x.id===last.player);
  if(carrier||owner)ap=carrier||owner;
  if(quickThrow)ap=own.find(x=>x.pos==='GOL')||ap;
  route=breakPass||combination||readPlay(ap,side,positions,active,fieldDepth*10,transition?1.6:mind[side]+profiles[side].tempo*.65,m,last,score[side]-score[1-side],field,wings[side],last?.side===side&&!kickoff?opts.radar?.openings:null);
  if(reboundChoice==='recycle'){
   const outlet=own.filter(x=>x.id!==ap.id&&x.pos!=='GOL'&&depthOf(at(x,side))<depthOf(ball)-15)
    .map(p=>({p,...lane(ball,at(p,side),foes),dist:distance(ball,at(p,side))}))
    .filter(x=>x.dist<265&&x.gap>=24).sort((a,b)=>b.gap-a.gap+(a.dist-b.dist)*.18)[0]
   if(outlet)route={...outlet,visible:true}
   else reboundChoice='pass'
  }
  if(route){
   p=route.p;
   if(!pivotTouch&&!reboundChoice&&route.gap<24&&route.pressure&&ap.pos!=='GOL'&&ability(ap,'dribble')>58&&Math.random()<.32){type='dribble';p=ap;}
  }
 }
 let other=type==='save'?ps[1-side].find(x=>x.pos==='GOL'):weighted(active[1-side].filter(x=>x.pos!=='GOL'),x=>(SECTOR(x.pos)==='ZAG'?5:SECTOR(x.pos)==='MEI'?2:1)*qualityWeight(x,'defend')*(['yellow','red','foul'].includes(type)&&stat(x.id).yellow?.45:1));

 if(type==='offside'){p=weighted(active[side].filter(x=>SECTOR(x.pos)==='ATA'||SECTOR(x.pos)==='MEI'),x=>(SECTOR(x.pos)==='ATA'?5:1)*qualityWeight(x,'pace'))||p;if(ap.id===p.id)ap=weighted(active[side].filter(x=>x.id!==p.id&&x.pos!=='GOL'),x=>qualityWeight(x,'pass'));}if(restartInfo?.kind==='throw'){const lastPlayer=active[restartInfo.lastTouchSide].find(x=>x.id===last?.player&&x.pos!=='GOL');restartInfo.lastTouch=lastPlayer?.id||other.id;}
 // Physical contests use strength and reach. A loose ball has a separate race.
 const race=(point,poses)=>{
  let best=Infinity,winner;
  for(const i of [side,1-side])for(const x of active[i]){
   if(x.pos==='GOL')continue;
   const cost=distance(poses?.[x.id]||at(x,i),point)/(55+ability(x,'pace'))-.0025*(detailValue(x.detail,'react')+detailValue(x.detail,'str'))+Math.random()*.22;
   if(cost<best){best=cost;winner={id:x.id,side:i,point,name:x.name}}
  }
  return winner;
 };
 if(field&&['foul','yellow','red','injury'].includes(type))other=nearestTo(at(p,side));
 if(type==='tackle'||type==='dribble'){
  if(carrier)p=carrier;
  other=nearestTo(at(p,side));
  const power=x=>((x.weightKg||76)-76)*.13+detailValue(x.detail,'str')*.52+detailValue(x.detail,'bal')*.48;
  const agility=detailValue(p.detail,'agi'),balance=detailValue(p.detail,'bal')
  const opens=(at(p,side).y<275)!==!!side
  const technique=(agility-65)*.22+(balance-65)*.24+(opens===leftFoot(p)?4:-3)
  const past=rivalsSeen.get(JSON.stringify([other.id,p.id])), familiarity=past?past.count*2**(-(m-past.minute)/22):0
  const lesson=remembered(scouting,duelKey(p.id,other.id),m)
  const advantage=technique+lesson*2.8-familiarity*4-turnCost(p,{x:side?0:1000,y:275})*7-plans[1-side].contain*7-wear(p)*6+wear(other)*5+ability(p,'dribble')-ability(other,'defend')-lit(other,'ZAG')+(frenzy?LIVE.drama.slip:0)+.55*(power(p)-power(other));
  type=Math.random()<clamp((type==='dribble'?.69:.26)+advantage*.006+nerves(p)*.15,.1,.89)?'dribble':'tackle';
  if(type==='tackle'&&Math.random()<.29)loose=race({x:clamp(at(p,side).x+(side?-50:50),65,935),y:clamp(at(p,side).y+45,55,495)});
  // Bote atrasado: o drible já passou, ou o defensor chega sem tempo de bola, e a perna acerta o rival.
  if(opts.radar&&field&&!restartInfo){
   const booked=!!stat(other.id).yellow,rules=LIVE.foul,spot=at(p,side)
   const late=clamp((type==='dribble'?rules.beaten:rules.tackle)+advantage*rules.gap+wear(other)*.04,.02,.45)*(booked?.6:1)*(inPenaltyArea(spot,side)?rules.box:1)
   if(Math.random()<late){
    const spare=active[1-side].some(x=>x!==other&&x.pos!=='GOL'&&depthOf(at(x,1-side))>depthOf(spot))
    const danger=clamp((depthOf(spot)-450)/400,0,1)*(type==='dribble'?1:.6),card=Math.random()
    loose=null
    type=!spare&&depthOf(spot)>600&&!inPenaltyArea(spot,side)&&card<rules.lastMan?'red':card<rules.card+danger*rules.danger?'yellow':'foul'
   }
  }
 }
 if(['goal','save','shot','block','post'].includes(type)){
  const from=at(p,side),goal={x:side?25:975,y:275},path=lane(from,goal,foes);
  const depth=depthOf(from),angle=Math.abs(from.y-275),open=path.gap>39;
  const gk=at(keeper,1-side);
  rush=open&&depth>675&&angle<119&&distance(gk,from)<315;
  const natural=(from.y<275)!==!!side
  const finish=ability(p,'finish')+(angle>58?(natural===leftFoot(p)?2:-3):0),read=glovesReady();
  const quality=clamp((depth-625)/370+(path.gap-50)/140-angle/320+(finish-read)/75+nerves(p)+(Math.abs(gk.y-275)-24)/220,-1,1);
  finishStyle=rush&&detailValue(p.detail,'curve')>52&&Math.random()<.5?'cavadinha':angle>105?'colocada':detailValue(p.detail,'pow')>finish?'forte':'rasteira';
  if(!opts.radar&&createdChance){
   const conversion=clamp(.77+quality*.14+(finish-read)*.0015-(rush&&finishStyle!=='cavadinha'?.06:0),.45,.96)
   type=Math.random()<conversion?'goal':open?'save':'block'
  }
  else if(!opts.radar&&type==='save'&&p.pos!=='ZAG'&&Math.random()<clamp(.051+quality*.045,.003,.09))type='goal';
  else if(!opts.radar&&type==='shot'&&choice==='shot'&&Math.random()<.48)type='save';
  if(type==='save'){
   other=keeper;
   if(!opts.radar&&Math.random()<clamp(.23+(finish-read)*.004+(finishStyle==='forte'?.1:0),.08,.48))
    loose=race({x:side?180:820,y:275+(from.y>275?-1:1)*(62+Math.random()*64)});
  }else if(type==='block')other=nearestTo(from);
  
 }
 const directFreeKick=deliveryKind==='freeKick'&&
  Math.abs(last.target.y-50)<=(opts.radar?LIVE.freeKick.wide:24)&&Math.abs(last.target.x-side*100)>=(opts.radar?LIVE.freeKick.from:67)&&Math.abs(last.target.x-side*100)<=84&&Math.random()<(opts.radar?LIVE.freeKick.shoot:.55);
 if(directFreeKick){
  const skill=x=>avg(['curve','lng','pow'].map(k=>detailValue(x.detail,k)));
  p=weighted(active[side].filter(x=>x.pos!=='GOL'),x=>Math.exp((skill(x)-55)/10));
  ap=p;
  const keeper=active[1-side].find(x=>x.pos==='GOL'),distance=Math.abs(last.target.x-(1-side)*100);
  const chance=clamp(.092+(skill(p)-glovesReady())*.0016+(24-distance)*.002-.0006*Math.abs(last.target.y-50),.035,.15);
  const roll=Math.random();
  type=opts.radar?'shot':roll<chance?'goal':roll<chance+.27?'save':roll<chance+.50?'block':'shot';
  if(type==='save')other=keeper;
  if(type==='block')other=nearestTo(at(p,side))
 }else if(deliveryKind){
  const out=active[side].filter(x=>x.pos!=='GOL'),ownKeeper=active[side].find(x=>x.pos==='GOL'),keeperForward=deliveryKind==='corner'&&m>=Math.max(88,end-2)&&(!opts.radar||m>firstEnd+45)&&score[side]+1===score[1-side]&&!!ownKeeper&&Math.random()<.45,air=x=>avg([detailValue(x.detail,'jump'),detailValue(x.detail,'str'),detailValue(x.detail,'att'),ability(x,'finish')]);
  ap=weighted(out,x=>(['PE','PD','ME','MD','LD','LE','MEI','MC'].includes(x.pos)?3:1)*Math.exp((detailValue(x.detail,'cross')-65)/17));
  if(deliveryKind==='cross'&&carrier)ap=carrier;
  if(field&&deliveryKind==='corner'){
   const flag={x:side?32:968,y:restartInfo.exit.y<50?25:525}
   const cost=x=>distance(at(x,side),flag)-detailValue(x.detail,'cross')*2
   ap=out.slice().sort((a,b)=>cost(a)-cost(b))[0]
  }
  const aerialCandidates=[...out.filter(x=>x.id!==ap.id),...(keeperForward?[ownKeeper]:[])];p=weighted(aerialCandidates,x=>(x.pos==='GOL'?.65:SECTOR(x.pos)==='ATA'?3.7:SECTOR(x.pos)==='ZAG'?(deliveryKind==='corner'||deliveryKind==='freeKick'?3.4:.45):2.8)*Math.exp((air(x)-65)/19)*(deliveryKind==='cross'?Math.exp((depthOf(at(x,side))-700)/150):1));
  const marker=weighted(defenders,x=>(SECTOR(x.pos)==='ZAG'?4:1)*Math.exp((detailValue(x.detail,'jump')+defensiveAbility(x)-130)/35-distance(at(x,1-side),at(p,side))/210));
  const keeper=active[1-side].find(x=>x.pos==='GOL'),duel=air(p)-(detailValue(marker.detail,'jump')+defensiveAbility(marker))/2,quality=detailValue(ap.detail,'cross');
  const separation=clamp((distance(at(marker,1-side),at(p,side))-58)/145,-.35,.52)
  const timing=clamp((detailValue(p.detail,'react')-detailValue(marker.detail,'react'))/90,-.5,.5)
  const edge=separation+timing
  const goalChance=clamp((p.pos==='GOL'?.022:deliveryKind==='freeKick'?.095:.059)+duel*.0015+(quality-65)*.0008+edge*.016,.012,p.pos==='GOL'?.045:.15),win=clamp((deliveryKind==='freeKick'?.72:.48)+duel*.006+(quality-65)*.003+edge*.095,.24,.78),roll=Math.random();
  const attempt=clamp(win*.84,.18,.78)
  type=roll<attempt?'shot':'clearance'
  if(!opts.radar&&type==='shot'){
   const finishRoll=Math.random(),conversion=clamp(goalChance/attempt,.02,.65)
   type=finishRoll<conversion?'goal':finishRoll<conversion+(1-conversion)*.5?'save':'shot'
  }
  other=type==='save'?keeper:marker;delivery={routine:deliveryKind==='cross'?null:Math.random()<(defenders.filter(x=>Math.abs(at(x,1-side).y-275)<75).length>=3?.32:.6)?'near':'far',kind:deliveryKind,taker:ap.id,receiver:p.id,marker:marker.id,outcome:type,keeperForward:keeperForward?ownKeeper.id:null};if(restartInfo?.kind==='corner'&&!restartInfo.alreadyOut)restartInfo.lastTouch=marker.id;
 }
 if(ap.id===p.id&&!directFreeKick)ap=own.find(x=>x.id!==p.id&&x.pos!=='GOL');
 const dir=side===0?1:-1,fx=x=>side===0?x:100-x;const isAttack=['goal','shot','save','post','var','corner'].includes(type);const y=clamp(50+(Math.random()-.5)*(isAttack?56:86),8,92);const restart=!lastEvent||lastEvent.type==='goal'||lastEvent.type==='var';const previous=lastEvent?.target;const from=restart?{x:50,y:50}:previous?{x:clamp(previous.x,6,94),y:clamp(previous.y,6,94)}:{x:fx(30+Math.random()*20),y:50};const progress=side===0?from.x:100-from.x;const to={x:fx(isAttack?clamp(Math.max(progress+10,68+Math.random()*18),65,92):clamp(progress+(Math.random()<.24?-10:8+Math.random()*17),8,90)),y:clamp(from.y+(Math.random()-.5)*42,8,92)};let target={x:clamp(to.x+dir*(type==='tackle'?-3:3+Math.random()*4),4,96),y:clamp(to.y+(Math.random()-.5)*8,5,95)};let assist=null,card=null,penaltyKick=false,penaltyPlan=null;let text='';let name=p.name,cl=ts[side].name,opp=ts[1-side].name; if(type==='penalty'){penaltyKick=true;
 const probability=penaltyChance(p,keeper,belief,drama)
 penaltyPlan={...penaltyFlight(probability,Math.random,!!opts.radar),rawProbability:probability,probability:opts.radar?+(probability*((120+60)/(137.053+60))).toFixed(4):probability,offender:restartInfo.offender};
 // A penalty on target now travels through the goal plane. The dive is
 // an intention only. No catch or possession is assigned before contact.
 if(opts.radar&&!['wide','over'].includes(penaltyPlan.outcome)){
  penaltyPlan.outcome='goal';penaltyPlan.success=true
  // Quem bate melhor acerta mais perto da trave.
  if(penaltyPlan.lane)penaltyPlan.aimY=275+penaltyPlan.lane*Math.max(Math.abs(penaltyPlan.aimY-275),clamp(24+(probability-.6)*LIVE.penalty.corner,20,39))
 }
 type=['wide','over'].includes(penaltyPlan.outcome)?'penaltyMiss':penaltyPlan.outcome;
 if(type==='save')other=keeper;}
 const counter=!!transition&&side!==lastEvent.side&&!restartInfo&&!delivery&&!penaltyKick;
 let broken
 const early=!!opts.radar&&(penaltyKick||['yellow','red','foul','injury'].includes(type))
 const challenged=!!opts.radar&&(!!delivery||['goal','shot','save','post','block'].includes(type))&&!penaltyKick;
 let setupPass=!directFreeKick&&!penaltyKick&&(!!delivery||(strike||throughBall?p!==carrier:opts.radar?!followUp&&challenged&&Math.random()<.49:type==='goal'&&Math.random()<.81));
 let contactRead,duelChoice,buildTouch,keeperAction
 const tacticsNow={...(opts.radar?{glow:lit(keeper,'GOL'),strike,throughBall:!!throughBall}:null),plannedReceiver:route===combination||route===breakPass?route?.p?.id:null,createdChance,reboundChoice,followUp,improvises:!!improvises,trap,bendRun,overload,quickThrow:quickThrow&&type==='pass',cornerHold:cornerHold&&slowPlay,slowPlay,conditions,changes}
 if(challenged||early){
  const draft={...tacticsNow,score:[...score],minute:m,firstEnd,secondEnd,extraHalf,kickoff,formations,side,mind,counter,type,penaltyKick,penaltyPlan,delivery,player:p.id,passer:ap.id,passerName:ap.name,other:other?.id,from,to,target,assist:setupPass?ap.id:null,finishStyle,directFreeKick,restartInfo};
  opts.radar.advance(draft,penaltyKick?(pose,play)=>{
   play.aimY=penaltyPlan.aimY
  play.aimHeight=penaltyPlan.aimHeight
  }:early?null:(pose,play,takeoff=false)=>{
   if(play.square){
    ap=p;p=own.find(x=>x.id===play.player);name=p.name;setupPass=true
   }
   if(takeoff){
    // Check who gets to the falling ball from the actual release positions.
    const marker=defenders.find(x=>x.id===delivery.marker)
    const a=pose.players[p.id],b=pose.players[marker.id],origin=pose.ball
    const drop={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
    const travel=distance(origin,drop)/400
    const jump=(x,v)=>{
     const reaction=.34-detailValue(x.detail,'react')*.002
     const reach=((x.heightCm||179)-179)*.32+detailValue(x.detail,'jump')*.55+detailValue(x.detail,'str')*.18
     const start=distance(origin,v)-distance(origin,drop)
     return reach+Math.min(.72,travel-reaction)*18-clamp(start,-30,30)*.38
    }
    const height=12+clamp(travel,0,1)*6
    delivery.height=height
    const contact=x=>Math.max(0,height-11-detailValue(x.detail,'jump')*.09)
    // Sample both reach envelopes along the predicted arc until the descending contact.
    const ticks=Math.max(3,Math.ceil(travel/.025))
    let advantage=0,weight=0
    for(let j=1;j<=ticks;j++){
     const u=j/ticks,t=u*travel,along=1-(1-u)**1.38
     const ball={x:origin.x+(drop.x-origin.x)*along,y:origin.y+(drop.y-origin.y)*along}
     const z=height*u+Math.sin(Math.PI*u)*25
     const reachAt=(x,v)=>{
      const stride=Math.max(0,t-.33+detailValue(x.detail,'react')*.002)*(55+ability(x,'pace')*.58)
      const rise=Math.sin(Math.PI*clamp((t-travel+.38)/.64,0,1))*detailValue(x.detail,'jump')*.11
      return clamp(12+((x.heightCm||179)-179)*.11+rise-z,-8,8)-clamp(distance(v,ball)-stride,0,45)*.22
     }
     advantage+=(reachAt(p,a)-reachAt(marker,b))*u**4;weight+=u**4
    }
    delivery.flightReads=ticks
    const margin=advantage/weight+jump(p,a)-jump(marker,b)+4*(contact(marker)-contact(p))+(detailValue(ap.detail,'cross')-65)*.20
    const before=type
    if(margin< -8&&type!=='clearance'&&Math.random()<clamp(-margin/65,0,.65))type='clearance'
    else if(margin>8&&type==='clearance'&&Math.random()<clamp(margin/78,0,.5))type='shot'
    delivery.control=height>16?'cabeça':height>13.8?'peito':'coxa'
    const touchSkill=detailValue(p.detail,delivery.control==='cabeça'?'jump':delivery.control==='peito'?'bal':'control')
    const aerialRisk=clamp(.055+travel*.025+(distance(a,b)<48?.046:0)-touchSkill*.00092,.01,.14)
    if(type!=='clearance'&&Math.random()<aerialRisk){
     delivery.badTouch=true;type='clearance';play.other=marker.id;other=marker
    }
    delivery.duel={margin:Math.round(margin),before,flightMs:Math.round(travel*1000)}
    const glove=pose.players[keeper.id],skill=glovesReady()
    const anticipation=clamp((detailValue(keeper.detail,'react')-40)*.003,0,.17)
    delivery.anticipation=anticipation
    const traffic=defenders.concat(own).filter(x=>distance(pose.players[x.id],drop)<76).length
    const reach=(travel+anticipation-.23+skill*.0015)*(90+.55*skill)*clamp(1-(traffic-2)*.052,.68,1)
    const gap=distance(glove,drop)
    if(gap<reach+27&&Math.abs(drop.y-275)<115&&Math.random()<clamp((reach+28-gap)/104,.08,.77)){
     delete delivery.badTouch
     const crowd=traffic
     const danger=clamp(.08+Math.max(0,crowd-2)*.026+(80-skill)*.003+(gap-reach)*.004+pressure(keeper)*.15,.04,.38)
     if(Math.random()<danger){
      delivery.missed={id:keeper.id,drop}
      // A missed intervention exposes the goal. Resolve the shot only at contact.
     }else{
     const catchBall=gap<reach+6&&Math.random()<clamp(.36+skill*.004-Math.max(0,crowd-2)*.09,.16,.8)
     delivery.claim={id:keeper.id,action:catchBall?'catch':'punch',drop}
     play.other=keeper.id;other=keeper
     delivery.outcome=play.type=type='clearance'
     target={x:drop.x/10,y:(drop.y-25)/5}
     return
     }
    }
    delivery.outcome=play.type=type
    if(type==='clearance'){
     other=marker;play.other=marker.id
    }
    return
   }
   const point=pose.ball,def=defenders.map(x=>pose.players[x.id]),gloves=pose.players[keeper.id];
   const centre={x:side?25:975,y:275},corridor=lane(point,centre,def);
   const marker=defenders.reduce((a,b)=>distance(pose.players[a.id],point)<distance(pose.players[b.id],point)?a:b);
   const gap=distance(pose.players[marker.id],point),range=distance(point,centre);
   const natural=(point.y<275)!==!!side
   const plant=legSkill(p,natural,'finish')
   const footBias=delivery||Math.abs(point.y-275)<45?0:2-(1-plant)*26
   const screened=lane(gloves,point,def.filter(v=>v!==gloves)).gap<11
   const lastDive=ev.slice(-3).reverse().find(v=>v.side===side&&v.keeperAction)
   const read=glovesReady()+belief(keeper)*5-(screened?6:0)-wear(keeper)*4+lit(keeper,'GOL'),finish=ability(p,'finish')+belief(p)*5+footBias+lit(p,'ATA')
   // Score both corners and the centre from the release pose.
   if(!delivery&&!directFreeKick){
    const scoreLane=y=>{
     const space=lane(point,{x:centre.x,y},def).gap
     return Math.min(space,55)*.78+Math.abs(gloves.y-y)*.66-Math.abs(y-point.y)*.08-Math.abs(y-275)*(100-finish)*.004
    }
    const inset=clamp(12-(finish-55)*.11+(screened?-2:0)+(1-plant)*4,6,18)
    play.aimY=[230+inset,275,320-inset].sort((a,b)=>scoreLane(b)-scoreLane(a))[0]
   }
   if(directFreeKick){
    // Choose the clearer edge of the wall. Make the ball bend back from
    // that side instead of aiming every free kick down the centre.
    const curve=detailValue(p.detail,'curve')
    const aim=[241,309].map(y=>{
     const t=clamp(92/Math.max(range,100),.1,.85)
     const corner=Math.sign(y-275)
     const via={x:lerpRadar(point.x,centre.x,t),y:lerpRadar(point.y,y,t)+corner*(11+curve*.22)}
     return {y,corner,value:Math.min(50,lane(point,via,def).gap)+Math.abs(gloves.y-y)*.4}
    }).sort((a,b)=>b.value-a.value)[0]
    play.aimY=aim.y;play.bend=aim.corner*(side?-1:1)*(.56+curve*.006)
    finishStyle='colocada'
   }
   if(delivery){
    const aimed=delivery.headerStyle==='direcionado'
    const offset=aimed?31:clamp(13+finish*.16,16,29)
    play.aimY=275+(gloves.y<275?1:-1)*offset
   }
   const release=lane(point,{x:centre.x,y:play.aimY??275},def)
   const clean=release.gap>30,wide=Math.abs(point.y-275);
   rush=!delivery&&!directFreeKick&&clean&&range<235&&wide<112&&distance(gloves,point)<205&&range>76;
   const unstable=clamp(turnCost(p,centre)*(1-detailValue(p.detail,'bal')/120)+(1-plant)*clamp(1-gap/95,0,1),0,1)
   const quality=clamp(-unstable*.23+(delivery?.contactBalance||0)*.16+(208-range)/215+(release.gap-42)/140+(gap-58)/245-wide/320+(finish-read)/87+nerves(p)+(Math.abs(gloves.y-275)-23)/180-(rush?.17:0),-1,1);
   // No um contra um o goleiro decide: sai e fecha o ângulo, ou hesita no meio do caminho.
   if(rush){
    const nerve=(detailValue(keeper.detail,'gpos')+detailValue(keeper.detail,'react'))/2-(finish+ability(p,'pace'))/2
    play.stance=Math.random()<clamp(LIVE.keeper.hesitate-nerve*.007+pressure(keeper)*.4+Math.max(0,range-150)*.002,.05,.75)?'hesita':'sai'
   }
   const before=type,roll=Math.random();

   if(!delivery&&!directFreeKick){
    finishStyle=play.stance==='sai'&&detailValue(p.detail,'curve')+belief(p)*6>53&&Math.random()<LIVE.shot.chip?'cavadinha':wide>94?'colocada':detailValue(p.detail,'pow')>finish?'forte':'rasteira';
   }
   // One release draw, independent of the provisional shot category.
   const movement=(play.aimY??275)-gloves.y
   const reversal=!!lastDive&&((lastDive.contactRead?.aimY??275)-275)*movement<0
   const delay=clamp(.23-detailValue(keeper.detail,'react')*.0014+wear(keeper)*.08+down*.12+(reversal?.085:0),.06,.6)
   const flight=clamp(range/(finishStyle==='forte'?350:290),.18,1.3)
   // Read the time to the keeper's plane rather than the full trip to the line.
   const plane=clamp(Math.abs(point.x-gloves.x)/Math.max(1,Math.abs(point.x-centre.x)),.25,1)
   const available=Math.max(0,flight*plane-delay-(screened?.055:0))
   const radius=18+((keeper.heightCm||180)-175)*.07+available*(32+ability(keeper,'keeper')*.39)
   const uncovered=!!delivery?.missed||Math.abs(movement)>radius+12
   const edge=clamp(finish-read,-55,55)
   play.reversal=reversal
   const setPiece=directFreeKick?clamp(LIVE.freeKick.goal+(detailValue(p.detail,'curve')-read)*.0012+(242-range)*.00039-Math.abs(point.y-275)*.00013,.016,.16):null
   // A header may only be blocked by a defender swept by the flight.
   const deny=delivery||directFreeKick?0:clamp((23-release.gap)/90,0,.24)
   const u=(roll-deny)/(1-deny)
   const set=!uncovered&&!reversal&&!screened&&available>.12&&Math.abs(movement)<radius*.75
   // A low block uses the feet only with a clear sight line and time to plant.
   const low=!delivery&&!directFreeKick&&['rasteira','forte'].includes(finishStyle)
   const arrivalY=lerpRadar(point.y,play.aimY??275,plane)
   const plantGap=Math.abs(arrivalY-gloves.y)
   const planted=low&&!screened&&!reversal&&down<=0&&available>.16
   const splitStep=planted&&available>.21&&plantGap<24&&ability(keeper,'keeper')>50
   const footBlock=planted&&(splitStep||plantGap<19&&(set||finishStyle==='rasteira'&&plantGap<13))
   const saveRead=(set?clamp((radius-Math.abs(movement))/90,0,.085):0)+
    (footBlock?.14*clamp((read-25)/60,.25,1)*clamp(available/.25,.6,1):0)
   const setForSecond=followUp&&last?.type==='save'&&available>.085&&plantGap<radius&&!uncovered
   // Chute da entrada da área: conta o atributo de longe. Muito além disso, a vantagem some.
   const outside=delivery||directFreeKick?0:clamp((range-LIVE.long.from)/30,0,1)*clamp((LIVE.long.to-range)/50,0,1)
   const strikeSkill=(detailValue(p.detail,'lng')+detailValue(p.detail,'pow'))/2
   play.outside=outside
   // Roll accuracy only. The draft is committed after the sweep.
   const accuracy=clamp(.45+(finish-65)*.0028+(170-range)*.00085-unstable*.16+
    (clean?.028:0)-(finishStyle==='forte'?.026:0)+LIVE.shot.aim+(play.stance==='sai'?-LIVE.keeper.narrow:play.stance==='hesita'?LIVE.keeper.doubt:0)-Math.max(0,range-LIVE.shot.far)*LIVE.shot.fade+outside*(LIVE.long.aim+(strikeSkill-60)*LIVE.long.skill),.08,.69)
   // A redirected header loses accuracy with distance and an unstable take-off.
   const inFrame=delivery?clamp(.52+quality*.15+(finish-60)*.002-
    (delivery.control==='cabeça'?.10+.12*unstable+clamp((range-78)*.0012,0,.19):0),.24,.74):
    directFreeKick?clamp(LIVE.freeKick.aim+(detailValue(p.detail,'curve')-60)*.003-(range-220)*.001,.16,.62):accuracy
   const liveTarget=u>=0&&u<inFrame
   type=u<0?'block':liveTarget?'goal':!delivery&&u>.925?'post':'shot'
   if(liveTarget){
    play.planeRead=plane
    play.readTime=available
    const execution=clamp(1-u/inFrame+(finish-45)*.004+clamp((163-range)/620,-.12,.12)-unstable*.12,0,1)
    const sideAim=play.aimY??275
    const centre=275+clamp((point.y-275)*.07,-8,8)
    const accuracyWeight=directFreeKick?.41+.59*execution:delivery?.24+.76*execution:execution*execution*LIVE.shot.place+outside*(1-execution*execution*LIVE.shot.place)*LIVE.long.place
    play.aimY=lerpRadar(centre,sideAim,accuracyWeight)
    play.openFlight=true
   }
   if(type==='goal'&&setForSecond&&last.keeperAction&&plantGap<12&&
      Math.abs(gloves.x-point.x)>28&&!screened&&!reversal&&available>.18){
    // Reaction inside the goalie's existing stance still requires a swept contact.
    play.readyBlock=true
   }
   if(type==='block'){play.other=marker.id;other=marker}
   if(delivery)delivery.outcome=type;
   contactRead={setPiece,deny,edge,uncovered,saveRead,available,footBlock,onTarget:inFrame,screened,x:point.x,y:point.y,gap:Math.round(gap),unstable,aimY:play.aimY,quality:+quality.toFixed(3),before};
   Object.assign(play,{type,finishStyle,rush,other:other?.id,loose});
  });
  if(challenged&&!delivery&&!directFreeKick){
   const supplier=own.find(x=>x.id===draft.finalPass&&x.id!==p.id)
   setupPass=!!supplier
   if(supplier)ap=supplier
  }else if(draft.assist&&setupPass&&!draft.square)ap=own.find(x=>x.id===draft.assist)||ap
  duelChoice=draft.duelChoice;buildTouch=draft.badTouch
  if(duelChoice==='recuo'){
   ap=own.find(x=>x.id===draft.passer);p=own.find(x=>x.id===draft.player);name=p.name
   setupPass=false;type='pass';loose=null;other=null;finishStyle=null;rush=false
   target=draft.target;Object.assign(to,target)
  }
  if(!penaltyKick&&(draft.interception||draft.badTouch)){
  
   broken=draft;type='passMiss';delivery=null;loose=null;other=rivals.find(x=>x.id===draft.other)
   target=draft.target;ap=own.find(x=>x.id===draft.passer)||ap
  }
  if(draft.keeperAction?.corner)loose=null
  if(draft.missedGoal)type=draft.type
  if(draft.lineStop){
   type='save';other=keeper;keeperAction=draft.lineStop;loose=draft.loose||null
  }
  if(draft.screenBlock){
   type='block';other=defenders.find(x=>x.id===draft.screenBlock.id);loose=null
   contactRead.block=draft.screenBlock
   target={x:draft.screenBlock.x/10,y:(draft.screenBlock.y-25)/5}
  }
  if(draft.lures)tacticsNow.lures=draft.lures
  if(draft.loose?.contest)loose=draft.loose
  if(contactRead)contactRead.aimY=draft.aimY
  if(draft.stance)tacticsNow.stance=draft.stance
 }
 if(type==='goal'){score[side]++;stat(p.id).g++;stat(p.id).shots++;if(setupPass){assist=ap.id;stat(ap.id).a++;}target={x:side===0?98:2,y:46+Math.random()*8};text=SECTOR(p.pos)==='GOL'?`INACREDITÁVEL! ${name}, do ${cl}, sobe de cabeça nos acréscimos e marca!`:`GOOOOL DO ${cl}! ${name} ${penaltyKick?'converte o pênalti':'balança a rede'}!${assist?' Assistência de '+ap.name+'.':''}`;}
 else if(type==='var'){target={x:side===0?98:2,y:47};stat(p.id).shots++;text=`${name}, do ${cl}, chega a marcar, mas o VAR anula o lance!`;}else if(type==='post'){target={x:side===0?97:3,y:57};stat(p.id).shots++;text=`NA TRAVE! ${name}, do ${cl}, quase marca.`;}else if(type==='save'){target={x:side===0?94:6,y:50};stat(p.id).shots++;if(other)stat(other.id).saves++;text=`DEFESAÇA! ${other?.name||'O goleiro'}, do ${opp}, impede o chute de ${name}.`;}else if(type==='shot'){target={x:side===0?99:1,y:25+Math.random()*50};stat(p.id).shots++;text=`${name}, do ${cl}, finaliza, mas a bola sai pela linha de fundo.`;}else if(type==='clearance'){if(other)stat(other.id).key++;text=`${other.name}, do ${opp}, afasta a bola pelo alto antes da finalização de ${name}.`;}else if(type==='tackle'){text=`${other?.name||'A defesa'}, do ${opp}, faz o corte sobre ${name}.`;if(other)stat(other.id).key++;}else if(type==='aura'){stat(p.id).aura++;if(opts.radar)glow.set(p.id,m+LIVE.aura.minutes);text=`AURA ATIVADA! ${name}, do ${cl} • ${p.aura}.`;}else if(type==='corner'){target={x:side===0?96:4,y:y<50?4:96};text=`Escanteio para ${cl}; ${name} força o desvio.`;}else if(['foul','yellow','red'].includes(type)){const offender=stat(other.id);offender.fouls++;if(type==='yellow'){offender.yellow++;card='yellow';if(offender.yellow>=2){type='red';card='secondYellow';}}if(type==='red'){offender.red=1;offender.minutes=m;dismissed[1-side]++;active[1-side]=active[1-side].filter(x=>x.id!==other.id);card=card||'red';}text=type==='red'?`🟥 ${other.name} expulso ${card==='secondYellow'?'pelo segundo amarelo':'com vermelho direto'}! ${opp} joga com ${active[1-side].length}.`:type==='yellow'?`🟨 ${other.name}, do ${opp}, recebe cartão amarelo por falta em ${name}.`:`Falta de ${other.name}, do ${opp}, em ${name}. Tiro livre para ${cl}.`;target={...to};}else if(type==='penaltyMiss'){stat(p.id).shots++;target={x:side===0?99:1,y:34};text=`PÊNALTI! ${name}, do ${cl}, desperdiça a cobrança!`;}else if(type==='offside'){text=`Impedimento de ${name}, do ${cl}. O assistente levanta a bandeira.`;target={...to};}else if(type==='throw'){target={x:to.x,y:to.y<50?2:98};text=`${active[1-side].find(x=>x.id===restartInfo?.lastTouch)?.name||opp} toca por último. Arremesso lateral para ${cl}.`;}else if(type==='goalkick'){target={x:side===0?8:92,y:50};text=`Tiro de meta para ${cl}, após finalização para fora do ${opp}.`;}else if(type==='injury'){stat(p.id).knocks++;text=`${name}, do ${cl}, recebe atendimento após um choque com ${other.name}, do ${opp}. O atleta retorna ao campo.`;}else if(type==='cross'){target={x:fx(78+Math.random()*10),y:34+Math.random()*32};text=`${name}, do ${cl}, cruza para a área. A defesa acompanha a jogada.`;}else if(type==='dribble'){text=`${name}, do ${cl}, parte para cima da marcação e tenta o drible.`;}else if(type==='block'){stat(p.id).shots++;if(other)stat(other.id).key++;text=`${other?.name||'A defesa'}, do ${opp}, bloqueia a finalização de ${name}.`;}else if(restartInfo?.kind==='indirect'||restartInfo?.kind==='shortFreeKick'){text=`${restartInfo.kind==='indirect'?'Tiro livre indireto após impedimento':'Tiro livre após falta'} para ${cl}. ${ap.name} toca para ${name}.`;}else if(type==='pass'&&duelChoice==='recuo')text=ap.name+' desiste do chute e recua para '+name+'.';else if(type==='pass'){if(Math.random()<clamp(turnCost(ap,at(p,side))*.065+passError(ap,route?.pressure,route?.dist||150)+.09*(route?.risk||0)+(route?.gap<22?.13:route?.gap>55?-.055:0),.025,.5)*(opts.radar?LIVE.flow.miss*(1-lit(ap,'MEI')):1)){type='passMiss';text=`${ap.name}, do ${cl}, erra o passe para ${name}. A bola fica em disputa.`;}else text=route?.intent==='switch'?ap.name+' inverte o jogo e encontra '+name+' do outro lado.':route?.intent==='reset'?ap.name+' volta em '+name+' para manter a posse.':route?.intent==='run'?ap.name+' aciona a corrida de '+name+' em profundidade.':route?.intent==='escape'?ap.name+' escapa da pressão com um toque para '+name+'.':cl+': '+ap.name+' encontra '+name+' com um passe preciso.';}else{text=`${cl} trabalha a posse. ${name} conduz a bola.`;}
 if(type==='red'&&active[1-side].length<7){
  forfeit={minute:m,team:ts[1-side].id,playedScore:[...score]}
  score.splice(0,2,...forfeitScore(score,1-side))
  text+=' Partida encerrada por W.O. • '+score.join(' × ')
 }
 if(delivery){const origin=delivery.kind==='corner'?'Escanteio':delivery.kind==='freeKick'?'Cobrança de falta':'Cruzamento';const prefix=(delivery.kind==='corner'?`${active[1-side].find(x=>x.id===restartInfo?.lastTouch)?.name||'A defesa'}, do ${opp}, desvia pela linha de fundo. `:'')+`${origin} de ${ap.name}, do ${cl}, para a área. `;text=prefix+(delivery.missed?keeper.name+' sai mal, gol aberto! ':'')+(delivery.claim?other.name+(delivery.claim.action==='catch'?' sai e agarra no alto.':' sai de soco e afasta.'):type==='block'?other.name+' bloqueia o cabeceio de '+name+'.':type==='goal'?`GOOOOL! ${p.pos==='GOL'?'O goleiro ':''}${name} marca de cabeça! Assistência de ${ap.name}.`:type==='save'?`${name} cabeceia; ${other.name}, do ${opp}, defende!`:type==='shot'?`${name} cabeceia para fora.`:`${other.name}, do ${opp}, afasta de cabeça.`);}if(m===45)text+=' • Apita o árbitro: intervalo.';
 if(directFreeKick)text=type==='goal'?`GOOOOL DE FALTA! ${name}, do ${cl}, bate direto e marca!`:'Falta direta de '+name+'. '+text;
 if(penaltyPlan){
  target.y=(penaltyPlan.aimY-25)/5;
  if(type==='save')text='PÊNALTI! '+other.name+' defende a cobrança de '+name+'!';
  else if(penaltyPlan.outcome==='wide')text='PÊNALTI! '+name+' bate '+(penaltyPlan.lane<0?'à esquerda':'à direita')+' e manda para fora.'
  else if(type==='goal')text='GOOOOL DO '+cl+'! '+name+' converte o pênalti '+(penaltyPlan.lane===0?'no meio do gol!':penaltyPlan.lane<0?'no canto esquerdo!':'no canto direito!')
  else if(penaltyPlan.outcome==='over')text='PÊNALTI! '+name+(penaltyPlan.lane===0?' bate no meio, mas isola por cima do gol.':' enche o pé e manda por cima do gol.');
 }
 let penaltyAwarded=false
 if(['foul','yellow','red'].includes(type)){
  const spot=opts.radar?opts.radar.contactSpot():{x:target.x*10,y:25+target.y*5}
  target={x:spot.x/10,y:(spot.y-25)/5}
  penaltyAwarded=inPenaltyArea(spot,side)
  if(penaltyAwarded)text+=' Pênalti para '+cl+'!'
 }
 if(loose){
  target={x:loose.point.x/10,y:(loose.point.y-25)/5};
  if(type==='save')text=other.name+' espalma a finalização de '+name+'!';
  if(!broken)text+=' '+loose.name+' fica com a sobra.';
 }
 // O goleiro acende com a segunda defesa no jogo. Não conta como aura na nota.
 if(opts.radar&&type==='save'&&other?.pos==='GOL'&&stat(other.id).saves>=2&&(glow.get(other.id)??-1)<m){
  glow.set(other.id,m+LIVE.aura.minutes)
  text+=' '+other.name+' cresce no jogo!'
 }
 if(delivery?.badTouch)text=name+' não domina pelo alto. '+other.name+' afasta.'+(loose?' '+loose.name+' ganha a sobra.':'')
 if(duelChoice==='contorno')text=name+' tenta contornar o goleiro. '+text
 if(broken)text=broken.text
 if(counter)text='Contra-ataque! '+text;
 if(changes.length)text=changes.join('. ')+'. '+text;
 if(type==='goal'){learn(p,.32);learn(keeper,-.14);if(assist)learn(ap,.18)}
 else if(type==='save'){learn(p,-.06);learn(keeper,.18)}
 else if(['penaltyMiss','shot','red'].includes(type))learn(p,type==='penaltyMiss'?-.28:-.08);
 else if(type==='dribble')learn(p,.045);
 
 lastEvent={...tacticsNow,penaltyAwarded,keeperAction:type==='save'?keeperAction:null,chemistry:route?.chemistry,blindPass:route?.visible===false,minute:m,firstEnd,secondEnd,extraHalf,kickoff,formations,duelChoice,badTouch:buildTouch,contactRead,interception:broken?.interception,setupPass:!broken&&setupPass,choice,finishStyle,rush,loose,intent:type==="pass"?route?.intent:undefined,mind,shifts,counter,type,side,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,dismissed:active.flatMap((a,i)=>ps[i].filter(x=>!a.some(y=>y.id===x.id)).map(x=>x.id)),player:p.id,name,passer:ap.id,passerName:ap.name,assist,assistName:assist?ap.name:null,other:other?.id||null,from,to,target,text:text.replace(/\.{2}(?=\s|$)/g,'.'),score:[...score]};ev.push(lastEvent);if(!challenged&&!early)opts.radar?.advance(lastEvent);
 if(broken?.counterTackle)lastEvent.counterTackle=broken.counterTackle

 if(lastEvent.originalReceiver){
  p=own.find(x=>x.id===lastEvent.player)||p;name=p.name
  ap=own.find(x=>x.id===lastEvent.passer)||ap
 }
 if(early&&type==='red')opts.radar.dismiss(other.id)
 if(lastEvent.interception&&!lastEvent.loose?.contest)lastEvent.loose=null
 lastEvent.reading=plans[1-side]
 lastEvent.condition={wear:wear(p),pressure:pressure(p),confidence:belief(p),crowd:stands(p)}
 for(const roster of active)for(const x of roster){
  const effort=x.id===lastEvent.player||x.id===lastEvent.other?2.1:x.id===lastEvent.passer?1.35:0
  load.set(x.id,(load.get(x.id)||0)+((x.pos==='GOL'?.15:.72)+effort)*effortScale(x)+(type==='injury'&&x.id===p.id?10:0))
 }
 if(lastEvent.combo&&lastEvent.type==='pass')lastEvent.text=lastEvent.combo+'! '+lastEvent.passerName+' encontra '+name+'.'
 // Apply feedback after the radar has settled possession.
 if(lastEvent.keeperAction?.corner)lastEvent.text=keeper.name+' desvia para escanteio!'
 if(lastEvent.loose){
  const winner=lastEvent.loose
  learn(active[winner.side].find(x=>x.id===winner.id),.09)
  if(type==='tackle'&&winner.contest)lastEvent.text=other.name+' desarma '+p.name+'. '+winner.name+' fica com a sobra.'
 }
 if(lastEvent.skill==='desarmado'||lastEvent.badTouch)learn(p,-.10)
 if(lastEvent.reactions&&lastEvent.type==='tackle')stat(lastEvent.other).key++
 if(lastEvent.type==='pass'){learn(ap,.04);learn(p,.02)}
 if(lastEvent.type==='passMiss')learn(ap,-.08)
 if(lastEvent.interception){
  const defender=rivals.find(x=>x.id===lastEvent.other)
  if(defender){stat(defender.id).key++;learn(defender,lastEvent.interception==='control'?.12:.06)}
 }
 if(type==='block'||type==='clearance')learn(other,.09)
 const action=lastEvent
 if(action.type==='pass'&&action.passer!==action.player)action.progressive=(action.to.x-action.from.x)*(action.side?-1:1)>=10
 if(['goal','shot','save','post','block','penaltyMiss'].includes(action.type)){
  const origin=contactRead||at(p,side)
  action.xG=chanceValue(origin,side,contactRead?.gap??distance(origin,at(nearestTo(origin),1-side)),!!delivery,penaltyKick,contactRead)
  // Held separate from conversion. Smooth the 300–399 correction across the edges.
  if(contactRead){
   const range=distance(origin,{x:side?25:975,y:275})
   const weight=clamp(Math.min(range-275,425-range)/25,0,1)
   // Reliability ratios from the 36 development fixtures, shrunk toward 1
   // with ten expected goals. Never feed these estimates into the release draw.
   const kind=delivery?.control||(directFreeKick?'free':finishStyle)
   const correction=kind==='peito'?15/21.734:kind==='rasteira'?28/34.67:1
   action.rawXG=+(action.xG*(1-.02*weight)).toFixed(4)
   // Development set 12149351 / 12152530. Shrink each technique by 12 expected goals.
   // Keep these estimates independent of the release and the eventual block.
   const calibration=kind==='free'?12/15.8:kind==='peito'?16/19.43:kind==='coxa'?13/14.34:kind==='cabeça'?20/21.76:1
   const estimate=Math.round(range)<275?+(action.rawXG*correction).toFixed(4):action.rawXG
   // Avoid leaking the rolled outcome into xG. Include pre-release pressure.
   const correction21=kind==='free'?.83:kind==='cavadinha'?1.09:kind==='forte'?.96:kind==='peito'?.92:1
   // Shrink the residual from the 300 previous fixtures toward parity.
   const tight=clamp((55-(contactRead?.gap??55))/30,0,1)
   const closeRange=clamp((310-range)/75,0,1)
   const mixRate=(a,b,t)=>a+(b-a)*t
   const reliability=kind==='free'?mixRate(.50,.32,closeRange):
    kind==='forte'?mixRate(.89,mixRate(1.06,.84,tight),closeRange):
    kind==='rasteira'?1+.055*(1-tight):1
   // Development fixtures only. Shrink toward parity for sparse techniques.
   // Two development cohorts only (5e1e47f and ee9a829), regularised for low counts.
   const context=followUp?1.01:kind==='free'?.74:kind==='forte'?.93:kind==='rasteira'?.935:kind==='colocada'?.82:1
   // Shrink residuals from the 300-game training cohort with 60 prior goals.
   // Leave the independent 100 matches outside the fit.
   const prior={forte:[126,140.613],rasteira:[143,160.786],colocada:[20,30.158],peito:[51,40.205],coxa:[7,13.297],free:[1,3.299]}[kind]
   const adjustment=prior&&!followUp?(60+prior[0])/(60+prior[1]):1
   const baseline=estimate*adjustment*calibration*reliability*correction21*context*(1-(contactRead.saveRead||0)*.45)
   // Residual ratios regularised with 40 prior goals from the original 300.
   // Do not use the other 100 or the new seeds to train these estimates.
   const residual=followUp?97/100.991:({'cabeça':101/91.178,rasteira:185/174.903,colocada:79/77.04,forte:178/175.571,peito:87/83.397}[kind]??1)
   // Bound every estimate by release accuracy. Shrink extreme values
   // towards the technique rate from the earlier Campo Vivo cohort.
   const rates={forte:.121,rasteira:.114,colocada:.176,cavadinha:.452,peito:.136,coxa:.048,'cabeça':.185}
   const priorRate=rates[kind]??.14
   const pressure=clamp((contactRead.gap-25)/65,0,1)
   const contextual=priorRate*(.77+.23*pressure+.16*closeRange)
   const adjusted=baseline*residual*.53+contextual*.47
   action.xG=+clamp(contactRead.setPiece!=null?contactRead.setPiece*(contactRead.screened?.64:.84):adjusted,.001,contactRead.onTarget*(1-contactRead.deny)).toFixed(4)
  }
  if(penaltyKick&&penaltyPlan?.probability)action.xG=penaltyPlan.probability
  // Regularised log odds fitted on the 300 reference fixtures only.
  if(opts.radar){
   const c=contactRead,dx=c?Math.max(1,side?c.x-25:975-c.x):0,dy=c?c.y-275:0
   const range=c?Math.round(Math.hypot(dx,dy)):200,arc=c?Math.round(Math.atan2(90*dx,dx*dx+dy*dy-2025)*180/Math.PI):30
   const kind=penaltyKick?'pen':delivery?.control||(directFreeKick?'free':finishStyle||'other')
   const p=clamp(action.xG,.001,.999)
   const logOdds=-0.15092+0.630655*Math.log(p/(1-p))+({"pen":-0.555773,"free":0.843597,"cabeça":0.930129,"rasteira":-0.253534,"colocada":-0.283273,"forte":-0.613737,"peito":-0.13849,"coxa":0.182478}[kind]??0)
    +(-0.44887)*(Math.min(4,range/100)-2)+(-0.114695)*(Math.min(60,arc)/30-1)
    +(0.302524)*(Math.min(100,c?.gap??50)/50-1)+(0.211287)*Number(!!followUp)
   // Odds correction from Apoio's 300 training fixtures only.
   // Add 20 prior successes and failures to shrink small samples.
   const priorTotals={forte:[1323,103,113.789],rasteira:[1048,128,143.994],'cabeça':[351,159,189.645],colocada:[160,24,30.052],peito:[351,75,80.291],pen:[146,85,78.809],coxa:[67,23,20.969],cavadinha:[108,42,50.522],free:[110,24,29.442]}
   const [attempts,goals,expected]=priorTotals[kind]||[0,0,0]
   const offset=Math.log((goals+20)*(attempts-expected+20)/((expected+20)*(attempts-goals+20)))
   // Recalibrado com 420 partidas do motor atual (scripts/ajustar-motor.mjs partidas): [deslocamento, inclinação] por tipo.
   const [shiftKind,slope]={rasteira:[0.48,1.271],forte:[0.693,1.243],colocada:[0.065,0.979],cavadinha:[-0.216,0.739],free:[-0.314,1.144],pen:[0.541,0.761],'cabeça':[-2.68,1.128],peito:[-0.316,0.985],coxa:[-0.029,0.901]}[kind]||[0,1]
   const settled=logOdds+offset
   action.xG=+clamp(1/(1+Math.exp(-shiftKind-slope*settled)),.001,.999).toFixed(4)
   // Keep the kick and the match report on the same calibrated probability.
   if(penaltyKick&&action.penaltyPlan){
    action.penaltyPlan.beforeCalibration=action.penaltyPlan.probability
    action.penaltyPlan.probability=action.xG
   }
  }
  if(contactRead){
   action.creationXG=chanceValue(origin,side,contactRead.gap,!!delivery,false)
   action.blockedInFlight=!!contactRead.block
   action.postShotXG=delivery?.missed&&action.type==='goal'?1:['goal','save'].includes(action.type)?+(contactRead.conversion/(contactRead.conversion+(1-contactRead.conversion)*(contactRead.onTarget??.46))).toFixed(3):0
  }
  action.estimatedOrigin=!contactRead
  const supplier=action.delivery?.taker||(action.setupPass?action.passer:null)
  if(opts.radar&&supplier&&supplier!==action.player&&own.some(x=>x.id===supplier)&&!action.penaltyKick&&!action.directFreeKick){
   action.creator=supplier;action.xA=action.xG
  }
 }
 if(action.type==='pass'&&combination?.third&&action.player===combination.p.id&&route===combination&&(!continuation||linkDepth<3)){
  nextLink={minute:m,for:action.player,to:combination.third,depth:continuation?linkDepth+1:1}
 }
 action.profile=profiles[side]
 action.keeperDelay=down
 if(action.delivery?.missed||action.type==='save'||action.delivery?.claim||action.rush){
  const duration=action.delivery?.missed?2.65:action.loose||action.rush?2.15:1.55
  keeperUntil[1-side]=m+duration-detailValue(keeper.detail,'react')*.005
 }
 if(['dribble','tackle'].includes(action.type)&&action.other){
  const key=JSON.stringify([action.other,action.player])
  const memory=rivalsSeen.get(key)
  action.familiarity=memory?memory.count*2**(-(m-memory.minute)/22):0
  observe(scouting,duelKey(action.player,action.other),m,action.type==='dribble'?1:-1)
  rivalsSeen.set(key,{minute:m,count:Math.min(4,action.familiarity+1)})
 }
 if(forfeit){
  end=m;lastEvent.forfeit=forfeit;lastEvent.penaltyAwarded=false
  for(const player of stats)if(!player.red)player.minutes=m
  break
 }
 if(m===45)firstEnd+=stoppage(ev)
 if(m===firstEnd&&penaltyAwarded)firstEnd++
 if(m<=firstEnd)end=firstEnd+45
 if(m===firstEnd+45)end+=stoppage(ev.slice(firstEnd))
 // Um pênalti marcado no último lance do tempo ainda é cobrado.
 if(m===extraHalf&&penaltyAwarded){extraHalf++;end++}
 const endState=advanceMatchEnd({minute:m,end,score,penaltyAwarded,extraTimeEnabled:!!opts.extraTime,extraTimeStarted})
 if(endState.extraTimeStarted&&!extraTimeStarted){secondEnd=m;extraHalf=endState.end-15;regular=[...score]}
 end=endState.end;extraTimeStarted=endState.extraTimeStarted;extraTimePlayed=endState.extraTimePlayed
 added=(secondEnd||end)-90
 lastEvent.secondEnd=secondEnd;lastEvent.extraHalf=extraHalf
 lastEvent.firstEnd=firstEnd
 for(const player of stats)if(!player.red)player.minutes=end
 if(opts.progressive&&m<end)yield {
  id:opts.id,stage:opts.stage||'Amistoso',edition:opts.edition,final:!!opts.final&&!/Superior|Repescagem/i.test(opts.stage||''),
  teams:ts.map(t=>t.id),score:[...score],pen:null,penalties:[],events:ev,firstEnd,added,end,extraTimePlayed,secondEnd,extraHalf,regular,stats,drama,...(frenzyMode?{dramaMax:true}:null)
 }
 }
 const {pen,penalties}=score[0]===score[1]&&!opts.draw?shootout(active,drama,Math.random,belief,opts.radar?.resolveKick):{pen:null,penalties:[]};
 for(const p of stats){const i=ts.findIndex(t=>t.id===p.team);const win=score[i]>score[1-i]||(pen&&pen[i]>pen[1-i]);const clean=score[1-i]===0&&['GOL','ZAG'].includes(SECTOR(p.pos));p.rating=+clamp(p.rating+(ability(ps[i].find(x=>x.id===p.id),'dribble')-65)*.009+p.g*1.12+p.a*.72+p.aura*.35+p.saves*.23+p.key*.14-p.yellow*.18-p.red*1.1-p.knocks*.12+(win?.4:0)+(clean?.45:0)-(!win&&score[i]<score[1-i]?.18:0),3,10).toFixed(1);p.influence=Math.round(p.rating+p.g*8+p.a*5+p.aura*3+p.saves*2+p.key+(win?3:0));}
 const mvp=[...stats].sort((a,b)=>b.influence-a.influence||b.rating-a.rating)[0];return {id:opts.id||uid(),...(opts.seed?{seed:opts.seed,engineVersion:opts.engineVersion}:{}),...(forfeit?{forfeit}:{}),final:!!opts.final&&!/Superior|Repescagem/i.test(opts.stage||""),stage:opts.stage||'Amistoso',edition:opts.edition,teams:ts.map(t=>t.id),teamSnapshot:ts.map(t=>({id:t.id,name:t.name,formation:t.formation,creator:t.creator,color:t.color,bg:t.bg,groundName:venue(t).name})),score,pen,penalties,events:ev,firstEnd,added,end,extraTimePlayed,secondEnd,extraHalf,regular,stats,mvp,drama,...(frenzyMode?{dramaMax:true}:null),date:opts.startedAt||new Date().toISOString()};}
function aggregate(t){const result={};for(const g of t?.games||[]){for(const p of g.result?.stats||[]){const a=result[p.id]||{id:p.id,name:p.name,team:p.team,pos:p.pos,j:0,g:0,a:0,aura:0,sum:0,influence:0};a.j++;if(!Number.isFinite(p.minutes))a.unknownMinutes=(a.unknownMinutes||0)+1;
 a.minutes=(a.minutes||0)+(p.minutes??0);a.g+=p.g;a.a+=p.a;a.aura+=p.aura;a.sum+=p.rating;a.influence+=p.influence;result[p.id]=a;}}return Object.values(result).map(a=>({...a,rating:a.sum/a.j})).sort((a,b)=>b.influence-a.influence);}
// End-of-competition evaluation: per-match averages, participation and positional contribution.
// A Copa compartilha uma faixa de força. A Liga nunca passa por este ajuste.
function balanceCup(teams,advance=false){
 const valid=teams.filter(t=>t.players.length>=11);
 if(valid.length<2)return teams;
 const levels=valid.map(t=>strength(t).ovr).sort((a,b)=>a-b);
 const center=levels[Math.floor(levels.length/2)];
 const rise=advance?.85*growthFactor(center):0;
 const low=Math.max(25,center+rise-1.25),high=Math.min(99,center+rise+1.25);
 return teams.map(t=>{
  if(t.players.length<11)return t;
  const level=strength(t).ovr;
  const target=clamp(level+rise+(advance?.30*(center-level):0),low,high);
  if(Math.abs(level-target)<.001)return t;
  const shift=delta=>({...t,players:t.players.map(p=>{
   const base=withDetails(p),detail=base.detail.map(v=>+clamp(v+delta,10,99).toFixed(3));
   const skill=overallExact(p.pos,detail),ovr=calculateOverall(p.pos,detail);
   return {...p,detail,skill,ovr,attrs:derivedAttrs(detail),collective:+(skill-overallExact(p.pos,base.detail)).toFixed(3)}
  })});
  let result=shift(target-level);
  if(Math.abs(strength(result).ovr-target)>.48){
   let a=-90,b=90;
   for(let i=0;i<14;i++){
    const v=(a+b)/2,q=shift(v),mean=strength(q).ovr;
    if(Math.abs(mean-target)<Math.abs(strength(result).ovr-target))result=q;
    if(mean<target)a=v;else b=v
   }
  }
  return result
 })
}
function syncedCup(data){
 const teams=balanceCup(data.teams);
 return teams.some((t,i)=>t!==data.teams[i])?{...data,teams,updatedAt:Date.now()}:data
}
function growthFactor(ovr){return .82/(1+Math.pow(Math.max(0,ovr-50)/15,2.6));}
function championshipBoost(clubs,games,context){
 const totals=new Map(),teamGames=new Map();
 for(const game of games){const r=game.result;if(!r)continue;for(const id of r.teams)teamGames.set(id,(teamGames.get(id)||0)+1);for(const p of r.stats||[]){const key=p.team+':'+p.id,a=totals.get(key)||{games:0,rating:0,g:0,a:0,saves:0,key:0,red:0,yellow:0};a.games++;for(const k of ['rating','g','a','saves','key','red','yellow'])a[k]+=Number(p[k])||0;totals.set(key,a);}}
 const report=[];const next=clubs.map(t=>({...t,players:t.players.map(p=>{const a=totals.get(t.id+':'+p.id);if(!a?.games)return p;const rating=a.rating/a.games,participation=a.games/Math.max(a.games,teamGames.get(t.id)||1),sample=a.games/(a.games+3),sec=SECTOR(p.pos),contribution=sec==='GOL'?a.saves*.025:sec==='ZAG'?a.key*.025+a.g*.09+a.a*.07:a.g*.13+a.a*.11;const quality=Math.max(0,(rating-6)*.58+Math.min(.65,contribution/a.games)-(a.red*.4+a.yellow*.06)/a.games);const bonus=growthFactor(p.ovr)*clamp((.10+.22*participation+quality)*sample,0,1.25);const profile=withDetails(p),weights=OVR_WEIGHTS[p.pos]||OVR_WEIGHTS.MC,detail=profile.detail.map((v,i)=>{const weight=weights[DETAIL_KEYS[i]]||0;return +clamp(v+bonus*(weight?1:.12),10,99).toFixed(3);});const skill=overallExact(p.pos,detail),ovr=calculateOverall(p.pos,detail),record={context,games:a.games,average:+rating.toFixed(2),goals:a.g,assists:a.a,saves:a.saves,key:a.key,bonus:+Math.max(0,skill-overallExact(p.pos,profile.detail)).toFixed(2),before:p.ovr,after:ovr};report.push({...record,id:p.id,name:p.name,team:t.id,pos:p.pos});return {...p,detail,attrs:derivedAttrs(detail),skill,ovr,competitionDevelopment:[record,...(p.competitionDevelopment||[])].slice(0,12)};})}));
 const summary={context,games:games.filter(g=>g.result).length,players:report.length,improved:report.filter(p=>p.after>p.before).length,meanRating:report.length?+(report.reduce((n,p)=>n+p.average,0)/report.length).toFixed(2):0,meanBoost:report.length?+(report.reduce((n,p)=>n+p.bonus,0)/report.length).toFixed(2):0,top:[...report].sort((a,b)=>b.bonus-a.bonus||b.average-a.average).slice(0,10)};
 return {clubs:next,summary};
}
function missingTitles(d){
 const editions=new Map()
 for(const row of d.cupArchive||[]){
  const n=Number(row.edition)
  if(!Number.isInteger(n)||n<=0||n>=Number(d.edition)||d.history.some(h=>Number(h.edition)===n)||!row.result)continue
  if(!editions.has(n))editions.set(n,new Map())
  editions.get(n).set(row.gameId,{id:row.gameId,stage:row.result.stage,result:row.result})
 }
 const list=[]
 for(const [edition,rows] of editions){
  const cancelled=d.cancelledCups?.find(x=>Number(x.edition)===edition)
  const format=cancelled?.format||(rows.has('P5')?(rows.has('GF')?'thirteenDouble':'thirteen'):rows.has('GF')?'double':'ten')
  const final=rows.get(hasLower(format)?'GF':'F')?.result
  const validPair=a=>Array.isArray(a)&&a.length===2&&a.every(x=>Number.isInteger(x)&&x>=0)
  if([...rows.values()].some(({result:r})=>!validPair(r.score)||r.teams?.length!==2||r.teams[0]===r.teams[1]))continue
  if(final&&final.score[0]===final.score[1]&&!validPair(final.pen))continue
  if(format==='league'){
   if(!cancelled?.total||rows.size!==cancelled.total)continue
  }else if(!final||!winner(final)||(final.score[0]===final.score[1]&&final.pen?.[0]===final.pen?.[1]))continue
  const tournament={format,ids:[...new Set([...rows.values()].flatMap(g=>g.result.teams))],games:[...rows.values()]}
  const entry=finishEdition({...d,edition,tournament},true).history[0]
  if(entry?.edition===edition)list.push(entry)
 }
 return list
}
function restoreTitle(d,edition){
 const title=missingTitles(d).find(x=>x.edition===edition)
 if(!title)return d
 return {...d,history:[...d.history,title].sort((a,b)=>b.edition-a.edition),cancelledCups:d.cancelledCups?.filter(x=>Number(x.edition)!==edition)}
}
function finishEdition(data,historical=false){const t=data.tournament;if(!t?.games.length||data.history.some(h=>Number(h.edition)===Number(data.edition))||!t.games.every(g=>g.result))return data;let champ,runner,bronze,final;if(t.format==='league'){[champ,runner,bronze]=standings(t).map(r=>r.id);}else{final=t.games.find(g=>g.id===(hasLower(t.format)?'GF':'F'))?.result;champ=winner(final);runner=loser(final);bronze=hasLower(t.format)?loser(t.games.find(g=>g.id==='LF')?.result):winner(t.games.find(g=>g.id==='B')?.result);}if(!champ)return data;const ct=teamOf(data.teams,champ)||{name:champ};const top=aggregate(t)[0];const campaign=t.games.filter(g=>g.result.teams.includes(champ)).map(g=>`${g.stage}: ${g.result.teams[0]} ${g.result.score.join('x')} ${g.result.teams[1]}${g.result.pen?' ('+g.result.pen.join('x')+' pên)':''}`);const evaluation=historical?{}:championshipBoost(data.teams,t.games,'Copa #'+data.edition);const teams=historical?data.teams:balanceCup(evaluation.clubs,true);
 if(!historical)evaluation.summary.clubs=teams.map(x=>({name:x.name,before:strength(teamOf(data.teams,x.id)).ovr,after:strength(x).ovr}));
 return {...data,teams,history:[{podiumIds:[champ,runner,bronze],evaluation:evaluation.summary,edition:data.edition,date:historical?(final?.date?new Date(final.date).toLocaleDateString('pt-BR'):'Arquivo'):new Date().toLocaleDateString('pt-BR'),champion:ct.name,championId:champ,unbeaten:t.games.filter(g=>g.result.teams.includes(champ)).every(({result:r})=>r.score[r.teams.indexOf(champ)]>=r.score[1-r.teams.indexOf(champ)]),creator:ct.creator,runner:teamOf(data.teams,runner)?.name||'—',bronze:teamOf(data.teams,bronze)?.name||'—',star:top?`${top.name} (${top.influence} pts)`:'—',mvp:final?.mvp?`${final.mvp.name} (${final.mvp.influence} pts)`:'Não se aplica (liga)',campaign},...data.history]};}

// The same timeline drives the scores, narration, player movement, pass trajectory and penalty animation.
function PitchBase({children}){return <svg viewBox="0 0 1000 550" className="block w-full" role="img" aria-label="Gramado tático animado"><defs><linearGradient id="grass" x2="1" y2="1"><stop stopColor="#356c2d"/><stop offset="1" stopColor="#1b4e2b"/></linearGradient></defs><rect width="1000" height="550" rx="8" fill="url(#grass)"/>{Array.from({length:10},(_,i)=><rect key={i} x={20+i*96} y="18" width="96" height="514" fill={i%2?'#ffffff':'#000000'} opacity={i%2?.045:.055}/>)}<g stroke="#e9f6dd" strokeWidth="2.5" opacity=".65" fill="none"><rect x="25" y="20" width="950" height="510" rx="2"/><path d="M500 20V530"/><circle cx="500" cy="275" r="71"/><path d="M25 120H170V430H25M975 120H830V430H975M25 210H80V340H25M975 210H920V340H975M25 230H7V320H25M975 230H993V320H975M170 221a72 72 0 0 1 0 108M830 221a72 72 0 0 0 0 108"/><path d="M25 36a16 16 0 0 0 16-16M959 20a16 16 0 0 0 16 16M25 514a16 16 0 0 1 16 16M959 530a16 16 0 0 1 16-16"/><circle cx="500" cy="275" r="3" fill="white"/><circle cx="124" cy="275" r="3" fill="white"/><circle cx="876" cy="275" r="3" fill="white"/></g>{children}</svg>}
const screenPos=p=>({x:25+p.x*9.5,y:20+p.y*5.1});
const LIVE_PHASE_MS=[1500,1250,850,800];
const LIVE_MINUTE_MS=LIVE_PHASE_MS.reduce((a,b)=>a+b,0);
// Continuous radar physics: all coordinates advance from their last rendered values.
// Integration is deliberately bounded independently of the simulation clock.
function radarMove(v,target,dt,maxSpeed,response=140,accel=.0035){const d=Math.max(0,Math.min(34,dt));if(!d)return v;let x=v.x,y=v.y,vx=v.vx||0,vy=v.vy||0;const steps=Math.max(1,Math.ceil(d/8)),h=d/steps;for(let i=0;i<steps;i++){const dx=target.x-x,dy=target.y-y,dist=Math.hypot(dx,dy);const wanted=Math.min(maxSpeed,dist/response,Math.sqrt(2*accel*dist));const ux=dist?dx/dist*wanted:0,uy=dist?dy/dist*wanted:0;const dvx=ux-vx,dvy=uy-vy,dv=Math.hypot(dvx,dvy),limit=accel*h;const ratio=dv?Math.min(1,limit/dv):0;vx+=dvx*ratio;vy+=dvy*ratio;const mag=Math.hypot(vx,vy);if(mag>maxSpeed){vx*=maxSpeed/mag;vy*=maxSpeed/mag;}const nx=x+vx*h,ny=y+vy*h;x=clamp(nx,5,995);y=clamp(ny,8,542);if(x!==nx)vx=0;if(y!==ny)vy=0;}return {x,y,vx,vy};}
const radarRate=s=>.48*(s<=1?Math.max(.65,s):1+(s-1)*.24);
const radarDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const radarFoot=(v,side)=>({x:clamp(v.x+(side===0?16:-16),8,992),y:clamp(v.y+4,8,542)});
const radarHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const attackDepth=(x,side)=>side===0?x:1000-x;
const crossZone=(v,side)=>attackDepth(v.x,side)>=665&&(v.y<165||v.y>385);
function radarCarry(v,owner,opponents,m,c){const dir=owner.i===0?1:-1,depth=attackDepth(v.x,owner.i);let front=null,near=Infinity;for(const z of opponents){const p=m.players[z.id],dx=dir*(p.x-v.x),dy=p.y-v.y;if(dx>-15&&dx<100&&Math.abs(dy)<60){const d=Math.hypot(dx,dy);if(d<near){near=d;front=p;}}}const winger=['PE','PD','LE','LD'].includes(owner.slot||owner.p.pos),wantCross=c.eventType==='cross'&&winger&&depth>480;const flank=v.y<275?112:438;const dribble=!!front&&depth<940&&owner.p.pos!=='GOL';let y=v.y;if(dribble){const sign=v.y<front.y?-1:v.y>front.y?1:(owner.j%2?1:-1);y=clamp(v.y+sign*65,48,502);}else if(wantCross)y=flank;else y=clamp(v.y+(275-v.y)*.14,40,510);return {target:{x:clamp(v.x+dir*(depth<925?(dribble?46:85):0),32,968),y},dribble,pressure:near<47};}
function radarTick(m,c,dt){
 if(c.paused||c.finished||!dt)return;
 const duration=Math.min(25,dt)*radarRate(c.speed),count=Math.max(1,Math.ceil(duration/7)),h=duration/count,specs=c.specs;
 const byId=c.byId||Object.fromEntries(specs.map(z=>[z.id,z]));
 for(const z of specs)if(!m.players[z.id])m.players[z.id]={...z.base,vx:0,vy:0};
 if(m.owner&&!byId[m.owner])m.owner=null;
 if(m.flight?.receiver&&!byId[m.flight.receiver])m.flight.receiver=null;
 m.holdAge=m.holdAge||0;m.lastKick=m.lastKick??-1000;m.kickCount=m.kickCount||0;
 const nearest=(arr,point,exclude)=>{let best=null,d=Infinity;for(const z of arr){if(z.id===exclude)continue;const k=radarDistance(m.players[z.id],point);if(k<d){best=z;d=k;}}return best;};
 const sides=c.sides||[specs.filter(z=>z.i===0),specs.filter(z=>z.i===1)],desired=byId[c.penalty?c.actor:c.phase===0?c.passer:c.actor];
 const shotWanted=c.penalty?c.penPhase>=1:c.isShot&&c.phase>=2,shotKey=c.penalty?'p'+c.penalty.round+'-'+c.side:'m'+c.minute;
 for(let tick=0;tick<count;tick++){
  m.motionTime+=h;const oldBall={...m.ball},owner=byId[m.owner],flight=m.flight;
  const predict=flight?{x:clamp(m.ball.x+(m.ball.vx||0)*160,12,988),y:clamp(m.ball.y+(m.ball.vy||0)*160,12,538)}:m.ball;
  const receiver=flight&&byId[flight.receiver];const carry=owner?radarCarry(m.players[owner.id],owner,sides[1-owner.i],m,c):null;
  const selectChaser=i=>{if(owner?.i===i)return null;const point=owner?m.ball:predict;const allowed=sides[i].filter(z=>z.id!==flight?.kicker&&(z.p.pos!=='GOL'||(i===0?point.x<135:point.x>865))&&(c.penalty||Math.abs(point.x-z.base.x)<245||radarDistance(m.players[z.id],point)<85));const best=nearest(allowed,point)||(!owner?nearest(sides[i].filter(z=>z.id!==flight?.kicker&&z.p.pos!=='GOL'),point):null);m.chasers=m.chasers||[null,null];const old=allowed.find(z=>z.id===m.chasers[i]);const chosen=old&&best&&radarDistance(m.players[old.id],point)<radarDistance(m.players[best.id],point)+40?old:best;m.chasers[i]=chosen?.id||null;return chosen;};const chase0=selectChaser(0),chase1=selectChaser(1);
  const fb=m.formationBall,blend=1-Math.exp(-h/320);m.formationBall={x:fb.x+(m.ball.x-fb.x)*blend,y:fb.y+(m.ball.y-fb.y)*blend};
  for(const z of specs){const v=m.players[z.id],dir=z.i===0?1:-1,w=m.motionTime*.0009+z.j*1.73+z.i;const slot=z.slot||z.p.pos,sector=SECTOR(slot),depth=sector==='ZAG'?55:sector==='MEI'?82:100;const advance=owner?.i===z.i?24:-12;let target=z.p.pos==='GOL'?{x:z.i===0?67:933,y:275+(m.formationBall.y-275)*.12}:{x:clamp(z.base.x+clamp((m.formationBall.x-500)*.15+dir*advance,-depth,depth),38,962),y:clamp(z.base.y+clamp((m.formationBall.y-275)*.15,-48,48)+Math.sin(w)*5,28,522)};
   let run=z.p.pos==='GOL'?.075:.095;
   if(z.id===owner?.id){target=carry.target;run=carry.dribble?.155:.13;}
   if(z.id===receiver?.id){target={x:clamp(predict.x-dir*12,20,980),y:clamp(predict.y-4,18,532)};run=.18;}
   if((z.id===chase0?.id||z.id===chase1?.id)&&z.id!==receiver?.id){target={x:clamp(predict.x-dir*10,20,980),y:clamp(predict.y-4,18,532)};run=.18;}
   if(c.penalty&&z.id!==owner?.id&&z.id!==receiver?.id&&z.id!==chase0?.id&&z.id!==chase1?.id){target=z.point;run=.13;}
   // Local spacing keeps teammates from forming piles without teleporting.
   for(const q of specs){if(q.id===z.id||q.i!==z.i)continue;const u=m.players[q.id],dx=v.x-u.x,dy=v.y-u.y,dist=Math.hypot(dx,dy);if(dist>0&&dist<29){const k=(29-dist)*.72/dist;target.x+=dx*k;target.y+=dy*k;}}
   if(z.id===owner?.id)target.x=dir===1?Math.max(v.x,target.x):Math.min(v.x,target.x);const paceFactor=clamp(.85+(ability(z.p,'pace')-50)*.004,.76,1.05);m.players[z.id]=radarMove(v,target,h,run*paceFactor,220,.00125);
  }
  const take=z=>{if(!z||radarDistance(m.ball,m.players[z.id])>21)return false;m.owner=z.id;m.flight=null;m.holdAge=0;return true;};
  const kick=(z,to,receiverId,kind,miss=false)=>{if(!z||radarDistance(m.ball,m.players[z.id])>22)return false;const dx=to.x-m.ball.x,dy=to.y-m.ball.y,dist=Math.hypot(dx,dy);if(dist<9)return false;const technique=ability(z.p,kind==='shot'?'finish':'pass');const speed=(kind==='shot'?1.02:kind==='cross'?clamp(dist*.0018+.12,.52,.92):clamp(dist*.002+.10,.38,.83))*clamp(.86+(technique-50)*.003,.78,1.01);m.ball.vx=dx/dist*speed;m.ball.vy=dy/dist*speed;m.flight={from:{x:m.ball.x,y:m.ball.y},to,receiver:receiverId,kicker:z.id,kind,miss,age:0};m.owner=null;m.lastKick=m.motionTime;m.kickCount++;m.holdAge=0;return true;};
  let action=m.visualAction||'Bola solta';
  if(m.flight){const f=m.flight;f.age+=h;const decay=Math.exp(-h*(f.kind==='shot'?.0016:.002));const vx=m.ball.vx||0,vy=m.ball.vy||0,loss=f.kind==='shot'?.0016:.002,travel=(1-decay)/loss;
   m.ball={x:m.ball.x+vx*travel,y:m.ball.y+vy*travel,vx:vx*decay,vy:vy*decay};
   // Goal line and touchline: decelerate/deflect rather than reset to another point.
   if(m.ball.x<8||m.ball.x>992){m.ball.x=clamp(m.ball.x,8,992);m.ball.vx*=-.24;}
   if(m.ball.y<8||m.ball.y>542){m.ball.y=clamp(m.ball.y,8,542);m.ball.vy*=-.40;}
   action=f.kind==='shot'?'Finalização em movimento':f.kind==='cross'?'Cruzamento para a área':f.miss?'Passe errado • bola em disputa':'Passe em movimento';
   const intercept=nearest(specs,m.ball,f.age<170?f.kicker:null),isReceiver=intercept?.id===f.receiver,pace=Math.hypot(m.ball.vx,m.ball.vy);
   if(intercept&&f.age>95&&(f.kind!=='shot'||pace<.30||intercept.p.pos==='GOL')&&(isReceiver||pace<.48||f.miss)&&take(intercept))action=(isReceiver?'Domínio • ':'Interceptação • ')+intercept.p.name;
   else if(pace<.025||f.age>3000){m.flight=null;m.ball.vx=0;m.ball.vy=0;action='Bola solta';}
  }else if(owner){const v=m.players[owner.id],foot=radarFoot(v,owner.i);m.holdAge+=h;m.ball=radarMove(m.ball,foot,h,.28,32,.006);action=carry?.dribble?'Drible • '+owner.p.name:'Condução • '+owner.p.name;
   const contact=radarDistance(m.ball,v)<=22,opponent=nearest(sides[1-owner.i],m.ball);
   if(opponent&&m.holdAge>350&&radarDistance(m.ball,m.players[opponent.id])<=19&&m.motionTime-(m.lastDuel??-1000)>450&&(m.lastDuel=m.motionTime,radarHash(Math.floor(m.motionTime/450)+owner.j+opponent.j*13)>duelChance(owner.p,opponent.p))&&take(opponent))action='Desarme • '+opponent.p.name;
   else if(contact&&m.holdAge>110&&shotWanted&&m.lastShot!==shotKey&&owner.i===c.side&&(c.penalty||attackDepth(v.x,owner.i)>=620)){if(kick(owner,c.shotTarget,null,'shot')){m.lastShot=shotKey;action='Finalização • '+owner.p.name;}}
   else if(contact&&m.holdAge>450&&m.motionTime-m.lastKick>800&&!c.penalty&&crossZone(v,owner.i)&&(c.eventType==='cross'||(m.holdAge>1500&&radarHash(c.minute+m.kickCount)<.33))){const targets=sides[owner.i].filter(z=>z.id!==owner.id&&z.p.pos!=='GOL'&&attackDepth(m.players[z.id].x,owner.i)>650&&Math.abs(m.players[z.id].y-275)<125);const dest=nearest(targets,{x:owner.i===0?860:140,y:275});if(dest){const q=m.players[dest.id];const to={x:clamp(q.x+(q.vx||0)*200,25,975),y:clamp(q.y+(q.vy||0)*200,65,485)};const miss=radarHash(c.minute*17+m.kickCount*13+owner.j)<passError(owner.p,false,radarDistance(m.ball,to));if(miss)to.y=clamp(to.y+(radarHash(m.kickCount+9)-.5)*165,15,535);if(kick(owner,to,miss?null:dest.id,'cross',miss))action=(miss?'Cruzamento errado • ':'Cruzamento • ')+owner.p.name;}}
   else if(contact&&m.holdAge>(carry?.dribble?1350:800)&&m.motionTime-m.lastKick>950&&!c.penalty){
    const dir=owner.i===0?1:-1,teammates=sides[owner.i].filter(z=>z.id!==owner.id&&z.p.pos!=='GOL');const pressure=opponent&&radarDistance(m.players[opponent.id],m.ball)<55;let dest=null,best=-Infinity;for(const z of teammates){const p=m.players[z.id],dist=radarDistance(p,m.ball),progress=dir*(p.x-v.x);if(dist<45||dist>285||progress<(pressure?-45:8))continue;const marking=nearest(sides[1-owner.i],p),space=marking?radarDistance(m.players[marking.id],p):90;const score=progress*.9-dist*.3+Math.min(space,100)*.65+(z.id===desired?.id?22:0)+radarHash(m.kickCount+z.j*7)*12;if(score>best){best=score;dest=z;}}
    if(dest){const q=m.players[dest.id],foot=radarFoot(q,dest.i),dist=radarDistance(m.ball,foot),miss=radarHash(c.minute*19+m.kickCount*11+owner.j)<passError(owner.p,pressure,dist),lead=clamp(dist*.95,90,300);const to={x:clamp(foot.x+(q.vx||0)*lead+(miss?(radarHash(m.kickCount+3)-.5)*125:0),10,990),y:clamp(foot.y+(q.vy||0)*lead+(miss?(radarHash(m.kickCount+17)-.5)*155:0),10,540)};if(kick(owner,to,miss?null:dest.id,'pass',miss))action=miss?'Passe errado • '+owner.p.name:'Passe • '+owner.p.name;}
   }
  }else{const z=nearest(specs,m.ball);if(take(z))action='Recuperação • '+z.p.name;else action='Bola solta';}
  m.rotation=(m.rotation+radarDistance(oldBall,m.ball)*4)%360;m.visualAction=action;
 }
}
// Single canvas draw per animation frame instead of hundreds of SVG DOM writes.
// Deterministic event choreography: the same recorded events drive the score and pitch.
const lerpRadar=(a,b,t)=>a+(b-a)*t;
// Keep a coordinated team spread. Contact with the ball is protected; others make room.
function spreadRadar(players,ids,sides,anchors=[],distance=45,passes=8){
 const fixed=new Set(anchors.filter(Boolean));
 for(let k=0;k<passes;k++)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=players[ids[i]],b=players[ids[j]];if(!a||!b)continue;const same=sides[ids[i]]===sides[ids[j]],minimum=same?distance:25;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=minimum||fixed.has(ids[i])&&fixed.has(ids[j]))continue;
  if(d<.001){const angle=(i*2.399963+j*.71)%6.283;dx=Math.cos(angle)*.001;dy=Math.sin(angle)*.001;d=.001;}
  const push=(minimum-d)/Math.max(d,.001),fa=fixed.has(ids[i])?0:fixed.has(ids[j])?1:.5,fb=fixed.has(ids[j])?0:fixed.has(ids[i])?1:.5;
  a.x=clamp(a.x-dx*push*fa,32,968);a.y=clamp(a.y-dy*push*fa,25,525);b.x=clamp(b.x+dx*push*fb,32,968);b.y=clamp(b.y+dy*push*fb,25,525);
 }
 return players;
}
// Shared tangent at a waypoint: continuous velocity, with no overshoot when a runner turns.
function radarTangent(a,b,da,db){const x=a/da,y=b/db;return x*y<=0?0:Math.sign(x)*Math.min(Math.abs(x),Math.abs(y),Math.abs((x+y)*.5));}
function radarHermite(a,b,va,vb,t,d){const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a+(t3-2*t2+t)*d*va+(-2*t3+3*t2)*b+(t3-t2)*d*vb;}
function prepareRadarCurves(frames,sides){const all=frames.flatMap(f=>f.segments);for(let i=0;i<all.length;i++){const q=all[i],prev=all[i-1],next=all[i+1];q.sides=sides;q.v0={};q.v1={};for(const id of Object.keys(q.end.players)){const a=q.start.players[id],b=q.end.players[id],p=prev?.start.players[id],n=next?.end.players[id];q.v0[id]={x:p?radarTangent(a.x-p.x,b.x-a.x,prev.duration,q.duration):0,y:p?radarTangent(a.y-p.y,b.y-a.y,prev.duration,q.duration):0};q.v1[id]={x:n?radarTangent(b.x-a.x,n.x-b.x,q.duration,next.duration):0,y:n?radarTangent(b.y-a.y,n.y-b.y,q.duration,next.duration):0};}}return frames;}

function buildRadarTimeline(r,home,away){
 const plan=radarPlanner(home,away,r.interval);
 for(const e of r.events)plan.advance(e);
 return plan.finish(r.penalties);
}
// Keep match decisions and the replay on the same sequence of field snapshots.
// Onde cai a cobrança isolada: atrás da rede, nunca dentro do gol.
const OVER_X=998
// Passo mínimo e alcance do trabalho sem bola, em decímetros.
const STEP_OFF=16,STEP_MIN=12,STEP_FREE=150
function radarPlanner(home,away,interval=true,compile=null){
 // Compile up to each release before settling the score. The same samples drive playback.
 let batch=[],stream=compile?.(batch),prepared=0;
 function settle(){
  if(!stream)return state;
  const fresh=frames.slice(prepared);
  if(fresh.length){
   prepareRadarCurves(fresh,sides);
   batch.push(...fresh);stream.ensure(batch.length-1);prepared=frames.length;
  }
  const last=frames.at(-1);
  return sampleRadar(last,last.duration);
 }
 const specs=[home,away].flatMap((t,i)=>Object.values(fieldPositions(t)).map((z,j)=>({id:z.player.id,p:z.player.pos===z.slot?z.player:{...z.player,pos:z.slot},i,j,slot:z.slot,base:screenPos({x:i===0?z.x*.78:100-z.x*.78,y:z.y})})));
 // Use a strength-based estimate when roster records have no measured weight.
 const sightings=new Map(),openings=new Map()
 const bodies=Object.fromEntries(specs.map(({id,p})=>[id,{keeper:p.pos==='GOL',left:leftFoot(p),tackle:defensiveAbility(p),agility:detailValue(p.detail,'agi'),acc:detailValue(p.detail,'acc'),height:clamp(p.heightCm||178,148,211),fatigue:clamp((95-(p.fitness??95))/80,0,1),mass:clamp(p.weightKg||57+.31*detailValue(p.detail,'str'),48,118),balance:detailValue(p.detail,'bal'),react:detailValue(p.detail,'react')}]))
 const habits=new Map(),decoys=new Map(),beaten=new Map()
 const recall=(key,minute)=>{
  const last=habits.get(key)
  if(!last)return null
  const fade=2**(-(minute-last.minute)/(15+Math.min(12,(last.repeats||0)*3)))
  return {caution:(last.caution||0)*fade,repeats:last.repeats,side:last.side*fade,chain:last.chain*fade,shield:last.shield*fade}
 }
 const byId=Object.fromEntries(specs.map(z=>[z.id,z])),sides=Object.fromEntries(specs.map(z=>[z.id,z.i])),removed=new Set(),frames=[];
 const dir=i=>i===0?1:-1,team=i=>specs.filter(z=>z.i===i&&!removed.has(z.id)),active=()=>specs.filter(z=>!removed.has(z.id));
 const clone=ps=>Object.fromEntries(Object.entries(ps).map(([id,v])=>[id,{...v}]));
 const bound=(x,y)=>({x:clamp(x,32,968),y:clamp(y,25,525)});
 let counterSide=-1,currentMind=[home,away].map(mentality);let state={players:Object.fromEntries(specs.map(z=>[z.id,{...z.base}])),ball:{x:500,y:275},owner:null},duelPreview=null;
 const nearest=(arr,p)=>[...arr].sort((a,b)=>radarDistance(state.players[a.id],p)-radarDistance(state.players[b.id],p))[0];
 const pick=(i,id,p)=>byId[id]?.i===i&&!removed.has(id)?byId[id]:nearest(team(i).filter(z=>z.p.pos!=='GOL'),p)||team(i)[0];
 const contact=(b,id)=>bound(b.x-dir(byId[id].i)*16,b.y-4);
 const foot=(id,ps)=>radarFoot(ps[id],byId[id].i);
 let listTail=null;
 let tactics=[{},{}],currentPlay={}
 const assignments=new Map()
 let rotation=null,loss=null
 // Quem não marca quando a bola está na área. Sem volante, o meia central mais recuado
 // faz a função; sem laterais (três zagueiros), os alas marcam como laterais.
 function forwards(i){
  const men=team(i).filter(z=>z.p.pos!=='GOL'),slot=z=>z.slot||z.p.pos
  const markers=new Set(men.filter(z=>['LD','LE','ZAG','VOL'].includes(slot(z))))
  if(!men.some(z=>slot(z)==='VOL')){
   const stand=men.filter(z=>['MC','MEI'].includes(slot(z))).sort((a,c)=>attackDepth(a.base.x,i)-attackDepth(c.base.x,i))[0]
   if(stand)markers.add(stand)
  }
  if(!men.some(z=>['LD','LE'].includes(slot(z))))for(const z of men)if(['ME','MD'].includes(slot(z)))markers.add(z)
  return new Set(men.filter(z=>!markers.has(z)).map(z=>z.id))
 }
 function shape(b,side,focus,k,overrides={},restart=false){
  const ps=clone(state.players),d=dir(side),progress=clamp(attackDepth(b.x,side)/1000,0,1),outfield=active().filter(z=>z.p.pos!=='GOL');
  const rank=arr=>[...arr].filter(z=>z.id!==focus&&z.p.pos!=='GOL').sort((a,b2)=>radarDistance(state.players[a.id],b)-radarDistance(state.players[b2.id],b));
  const breaking=side===counterSide&&!restart,intent=breaking?1:currentMind[side],block=currentMind[1-side];
  const plan=tactics[1-side]||{}
  const step=!restart&&!breaking&&progress<.78?(plan.step||0)*(currentPlay.trap?44:18):0
  // Na área só zaga, laterais e volante marcam; o resto fica à frente. Bola parada não muda.
  const boxed=!restart&&!duelPreview&&attackDepth(b.x,side)>=800&&Math.abs(b.y-275)<=175&&!currentPlay.penaltyKick&&
   ![currentPlay.restartInfo?.kind,currentPlay.delivery?.kind].some(v=>v==='corner'||v==='freeKick')
  const ahead=boxed?forwards(1-side):new Set()
  const line=clamp(step+253+(500-attackDepth(b.x,side))*.32+block*34-(breaking?60:0),106,410);
  const onTouchline=(b.y<82||b.y>468)&&progress<.6
  const hunt=!restart&&loss?.side===1-side&&k-loss.k<5&&!duelPreview
  const counterPress=!restart&&(hunt||plan.pressLoss||breaking&&progress<.68&&block>=0||onTouchline&&block>.12)
  const spare=team(side).length>team(1-side).length
  // Keep a midfield screen tied to the actual back line even after a dismissal.
  const backs=outfield.filter(z=>z.i!==side&&SECTOR(z.slot||z.p.pos)==='ZAG')
  const lineDepth=backs.length?backs.reduce((n,z)=>n+attackDepth(state.players[z.id].x,z.i),0)/backs.length:line
  const anchor=!restart&&team(side).filter(z=>z.id!==focus&&(z.slot||z.p.pos)==='VOL').sort((a,b2)=>radarDistance(state.players[a.id],b)-radarDistance(state.players[b2.id],b))[0]
  const twoShort=team(side).length-team(1-side).length>=2
  // In a nine-man block stagger the midfield on both sides of a turnover.
  const reduced=team(1-side).length-team(side).length>=2
  const ownBack=reduced?team(side).filter(q=>SECTOR(q.slot||q.p.pos)==='ZAG'):null
  const baseLine=ownBack?.length?ownBack.reduce((n,q)=>n+attackDepth(state.players[q.id].x,side),0)/ownBack.length:line
  const width=twoShort?72:spare?94:132
  // Reserve a covering midfielder when the block loses two players.
  // Use the centre of both rows, not the furthest centre-back, as pivot.
  const shortSide=twoShort?1-side:reduced?side:null
  const compact=shortSide==null?null:team(shortSide).filter(q=>['MEI','ZAG'].includes(SECTOR(q.slot||q.p.pos)))
  const blockPivot=compact?.length?avg(compact.map(q=>attackDepth(state.players[q.id].x,shortSide))):0
  const counterCost=z=>{
   if(!hunt||spare)return 0
   const from=state.players[z.id],gap=radarDistance(from,b)
   if(z.id===loss.loser&&gap<105)return -.26
   const flank=['LD','LE'].includes(z.slot||z.p.pos)
   if(flank&&Math.abs(b.y-275)>105&&gap<155&&Math.abs(from.y-b.y)<85)return -.18-ability(z.p,'pace')*.002
   return SECTOR(z.slot||z.p.pos)==='ZAG'&&gap>100?.17:0
  }
  const press=rank(team(1-side)).filter(z=>!ahead.has(z.id)).sort((u,v)=>{
   const cost=z=>radarDistance(state.players[z.id],b)/(55+.45*ability(z.p,'pace'))+((state.players[z.id].x-b.x)*d<-14?.48:0)+((beaten.get(z.id)||0)>k?.8:0)+(100-defensiveAbility(z.p))*.004+(SECTOR(z.slot)==='ZAG'&&progress<.65?.35:0);
   return cost(u)+counterCost(u)-cost(v)-counterCost(v);
  }).filter(z=>(Math.abs(z.base.x-b.x)<225+block*35+(counterPress?65:0)||radarDistance(state.players[z.id],b)<155)&&radarDistance(state.players[z.id],b)<240+block*30+(counterPress?55:0)).slice(0,pressingCount(team(1-side).length,team(side).length,progress,counterPress,block));
  // The spare defender protects the goal-side channel instead of chasing the ball.
  const screen=LIVE.pack.screen&&!restart&&progress>.27?rank(team(1-side)).find(z=>
   !press.includes(z)&&!ahead.has(z.id)&&SECTOR(z.slot||z.p.pos)!=='ATA'&&
   (state.players[z.id].x-b.x)*d>8&&radarDistance(state.players[z.id],b)<258):null
  // A cover player takes over behind the first defender during the carry.
  // Preserve the block after dismissals and never pull the last central defender out.
  const equal=team(1-side).length===team(side).length
  const coverPoint=bound(b.x+d*53,b.y+clamp((275-b.y)*.25,-31,31))
  // Protect the goal-facing shoulder even if the first marker is beaten.
  // Stay with a reachable screen, avoid sending both centre backs.
  const shield=equal&&!restart&&!duelPreview&&progress<.97?
   rank(team(1-side)).filter(q=>!ahead.has(q.id)&&!overrides[q.id]&&(!hunt||q!==press[0])&&(beaten.get(q.id)||0)<=k&&
    (state.players[q.id].x-b.x)*d> -22&&radarDistance(state.players[q.id],coverPoint)<188)
    .sort((u,v)=>radarDistance(state.players[u.id],coverPoint)-radarDistance(state.players[v.id],coverPoint))[0]:null
  const coverCostAt=z=>{
   const v=state.players[z.id]
   return radarDistance(v,coverPoint)+Math.max(0,(b.x-v.x)*d)*.78+
    (SECTOR(z.slot||z.p.pos)==='ZAG'&&progress<.52?32:0)
  }
  const relief=LIVE.pack.relief&&!restart&&equal&&!duelPreview&&progress>.19&&progress<.93&&
   team(1-side).filter(q=>q.p.pos!=='GOL'&&!ahead.has(q.id)&&q!==press[0]&&(beaten.get(q.id)||0)<=k&&
    radarDistance(state.players[q.id],coverPoint)<166).sort((a,b)=>coverCostAt(a)-coverCostAt(b))[0]
  // Reserve separate cover and interception lanes, even with only two pressers.
  const escape=hunt&&!spare&&rank(team(side)).filter(q=>{
   const v=state.players[q.id]
   return (v.x-b.x)*d>0&&radarDistance(v,b)<225
  }).sort((q,r)=>Math.abs(state.players[q.id].y-275)-Math.abs(state.players[r.id].y-275))[0]
  const trapper=LIVE.pack.trapper&&escape&&rank(team(1-side)).find(q=>!ahead.has(q.id)&&q!==press[0]&&q!==relief&&q!==screen&&
   radarDistance(state.players[q.id],state.players[escape.id])<156)
  const support=rank(team(side)).filter(z=>SECTOR(z.slot||z.p.pos)!=='ZAG'&&Math.abs(z.base.x-b.x)<285&&radarDistance(state.players[z.id],b)<300).slice(0,2);
  const pair=progress>.5&&!restart?rank(team(side)).filter(z=>SECTOR(z.slot||z.p.pos)==='ATA').slice(0,2):[];
  const supportTargets=[];
  const nearby=team(1-side).map(q=>state.players[q.id]);
  const flank=b.y<275?-1:1,fullbacks=team(side).filter(z=>['LD','LE'].includes(z.slot||z.p.pos)),overlap=progress>.49&&progress<.9&&!restart&&Math.abs(b.y-275)>88&&intent>-.75&&team(side).length>=team(1-side).length&&
   team(side).filter(q=>q.id!==focus&&q.p.pos!=='GOL'&&attackDepth(state.players[q.id].x,side)<progress*1000-60).length>=3&&
   lane(b,bound(b.x+d*105,flank<0?45:505),nearby).gap>28&&
   team(side).some(q=>['PE','PD','ME','MD','ATA'].includes(q.slot||q.p.pos)&&radarDistance(state.players[q.id],b)<115)?fullbacks.sort((a,b2)=>Math.abs(a.base.y-b.y)-Math.abs(b2.base.y-b.y))[0]:null;
  if(rotation&&(rotation.side!==side||currentPlay.minute>rotation.until||removed.has(rotation.back.id)||removed.has(rotation.cover.id)))rotation=null
  const coverCost=z=>{
   const gap=radarDistance(state.players[z.id],overlap.base)
   const tired=bodies[z.id]?.fatigue||0
   return gap*(1+tired*.32)+(SECTOR(z.slot||z.p.pos)==='MEI'&&['VOL','MC'].includes(z.slot||z.p.pos)?-15:0)
  }
  const coverRunner=rotation?.cover||overlap&&team(side).filter(z=>z!==overlap&&z.id!==focus&&SECTOR(z.slot||z.p.pos)==='MEI')
   .sort((a,b)=>coverCost(a)-coverCost(b))[0]
  if(!rotation&&coverRunner&&overlap)rotation={back:overlap,cover:coverRunner,until:currentPlay.minute+7,side}
  // Assign distinct opponents to defenders, prioritizing attackers and proximity to their zone.
  // Reserve separate destinations, estimate where opponents can arrive during the pass.
  const runs=new Map(),style=tactics[side]?.style||{}
  if(!restart&&!duelPreview&&focus&&progress>.12&&progress<.93){
   const edge=Math.max(500,attackDepth(b.x,side),nearby.map(v=>attackDepth(v.x,side)).sort((x,y)=>y-x)[1]-12)
   const outlets=rank(team(side)).filter(q=>q!==coverRunner&&q!==overlap&&SECTOR(q.slot||q.p.pos)!=='ZAG')
   const pivot=anchor&&anchor!==coverRunner?anchor:outlets.find(q=>SECTOR(q.slot||q.p.pos)==='MEI')
   const lead=outlets.find(q=>q!==pivot&&SECTOR(q.slot||q.p.pos)==='ATA')
   const third=outlets.find(q=>q!==pivot&&q!==lead)
   const fourth=outlets.find(q=>q!==pivot&&q!==lead&&q!==third)
   for(const [q,dx,ys] of [[pivot,-64,[-76,76,-124,124]],[lead,114,[-100,-45,45,100]],[third,36,[-132,132,-64,64]],[fourth,70,[-150,150,-104,104]]]){
    if(!q||q.id===focus||overrides[q.id])continue
    const from=state.players[q.id],pace=ability(q.p,'pace')
    const depth=Math.min(edge,clamp(progress*1000+dx+(style.risk||0)*36,95,911))
    let best
    for(const dy of ys){
     const p=bound(side?1000-depth:depth,b.y+dy*(1+.26*(style.width||0)))
     const cost=radarDistance(from,p)
     if(cost>220||Math.abs(p.y-b.y)<26)continue
     const corridor=lane(b,p,nearby)
     const eta=Math.max(cost/(55+pace*.76),radarDistance(p,b)/320)
     const room=corridor.space-Math.max(0,eta-.23)*52
     let exit=0,split=0
     for(const other of runs.values()){
      const gap=radarDistance(p,other)
      if(gap<76)split-=90
      else if(gap<244)exit=Math.max(exit,Math.min(57,lane(p,other,nearby).gap))
      if((other.y-b.y)*(p.y-b.y)<0)split+=16
     }
     const score=clamp(room,-50,75)+Math.min(corridor.gap,68)*.87+exit*.53+split-cost*.22
     if(!best||score>best.score)best={p,score}
    }
    if(best&&best.score>10)runs.set(q.id,best.p)
   }
  }
  const marks={};for(const i of [0,1]){const used=new Set();const defending=team(i).filter(z=>z.p.pos!=='GOL'&&!ahead.has(z.id)&&z.id!==press[0]?.id&&z.id!==press[1]?.id&&(i!==side||SECTOR(z.slot||z.p.pos)==='ZAG'));defending.sort((a,b2)=>attackDepth(a.base.x,i)-attackDepth(b2.base.x,i));for(const z of defending){const role=SECTOR(z.slot||z.p.pos),v=state.players[z.id],candidates=team(1-i).filter(q=>q.p.pos!=='GOL'&&!used.has(q.id)).map(q=>({q,p:state.players[q.id]})).filter(({p})=>Math.abs(p.x-z.base.x)<(role==='ZAG'?180:230)&&radarDistance(v,p)<(role==='ZAG'?210:255)).sort((a,b2)=>(tactics[i]?.target===a.q.id?-65:0)-(tactics[i]?.target===b2.q.id?-65:0)+radarDistance(v,a.p)-radarDistance(v,b2.p)+(assignments.get(z.id)===a.q.id?-42:0)-(assignments.get(z.id)===b2.q.id?-42:0)+(SECTOR(a.q.slot||a.q.p.pos)==='ATA'?-25:0)-(SECTOR(b2.q.slot||b2.q.p.pos)==='ATA'?-25:0));if(candidates[0]){marks[z.id]=candidates[0].q;used.add(candidates[0].q.id);}}}
  assignments.clear()
  if(!restart)for(const [id,q] of Object.entries(marks))assignments.set(id,q.id)
  for(const z of active()){const v=state.players[z.id],slot=z.slot||z.p.pos,role=SECTOR(slot),own=dir(z.i),pi=press.findIndex(q=>q.id===z.id),si=support.findIndex(q=>q.id===z.id),attacking=z.i===side,baseDepth=attackDepth(z.base.x,z.i)+(restart?0:(attacking?intent:block)*(role==='MEI'?36:22)),ballDepth=attackDepth(b.x,z.i),phase=k*.38+z.j*1.83;
   let depth=baseDepth,y=z.base.y,limit=role==='GOL'?34:role==='ZAG'?64:98;
   if(role==='GOL'){
    const reading=ability(z.p,'keeper')/100;
    const angle=clamp((98+36*reading)/Math.max(120,ballDepth),.12,.62);
    depth=attacking?clamp(62+progress*58*reading,60,111):clamp(37+ballDepth*.082+(progress>.72&&Math.abs(b.y-275)<105?reading*13:0),39,91);
    // In a one-on-one, narrow the angle. Stay deeper if a defender still covers the shot.
    const covered=!attacking&&ballDepth<270&&team(z.i).some(q=>{
     if(q.id===z.id||q.p.pos==='GOL')return false;
     const p=state.players[q.id],depth=attackDepth(p.x,z.i);
     return depth>35&&depth<ballDepth-8&&Math.abs(p.y-(275+(b.y-275)*depth/Math.max(1,ballDepth)))<26;
    });
    const rush=!attacking&&!covered&&ballDepth<270&&Math.abs(b.y-275)<90;
    if(covered)depth=Math.max(35,depth-9);
    if(rush)depth=clamp(depth+(270-ballDepth)*reading*.16,38,86);
    const crossing=Math.abs(b.y-275)>122&&ballDepth<290
    const threat=!attacking&&crossing?team(side).filter(q=>q.id!==focus&&q.p.pos!=='GOL')
     .map(q=>state.players[q.id]).filter(p=>attackDepth(p.x,z.i)<190&&Math.abs(p.y-275)<87)
     .sort((a,b)=>Math.abs(a.y-275)-Math.abs(b.y-275))[0]:null
    if(threat)depth=lerpRadar(depth,49,reading*.62)
    const lead=threat?(threat.y-275)*.15:clamp((b.y-state.ball.y)*reading*.10,-9,9);
    const bisector=(Math.atan2(b.y-230,Math.max(1,ballDepth))+Math.atan2(b.y-320,Math.max(1,ballDepth)))/2
    y=clamp(275+lerpRadar((b.y-275)*angle,Math.tan(bisector)*depth,.34)+lead,231,319);
    limit=rush?40+reading*18:30+reading*9;
   }
   else if(attacking){
    if(role==='ZAG'){depth=clamp(baseDepth+(ballDepth-500)*.17,125,430);y=clamp(z.base.y+(b.y-275)*.16,40,510);if(z.id===overlap?.id){depth=clamp(ballDepth+45+ability(z.p,"pace")*.65,440,855);y=flank<0?45:505;limit=112;}}
    else if(role==='MEI'){depth=clamp(baseDepth+(ballDepth-500)*.46+24+Math.sin(phase)*32,235,765);y=clamp(z.base.y+(b.y-275)*.24+Math.sin(phase+.8)*33,45,505);if(si>=0){depth=clamp(ballDepth+(si===0?45:-80),260,780);y=clamp(b.y+(z.base.y<b.y?-95:95),42,508);}}
    else{const wide=['PE','PD'].includes(slot);depth=clamp(baseDepth+(ballDepth-500)*.42+46+Math.sin(phase)*38,440,925);y=wide?clamp(z.base.y*.8+b.y*.2+Math.sin(phase)*24,38,512):clamp(z.base.y+(b.y-275)*.20+Math.sin(phase)*42,100,450);if(ballDepth>655&&!(slot==='ATA'&&(z.i===0?home:away).formation==='4-3-3 falso 9')){depth=clamp(810+Math.sin(phase)*65+(wide?-32:20),730,940);if(wide)y=clamp(z.base.y<275?105+Math.sin(phase)*38:445+Math.sin(phase)*38,40,510);}if(si>=0){depth=clamp(ballDepth+65+si*55,480,925);y=clamp(b.y+(z.base.y<b.y?-104:104),40,510);}}
   }else{const retreat=clamp((ballDepth-500)*.28,-105,95);depth=clamp(baseDepth+retreat-(role==='ATA'?32:12),role==='ZAG'?100:role==='MEI'?210:345,role==='ZAG'?410:role==='MEI'?665:835);y=clamp(z.base.y+(b.y-275)*.29+Math.sin(phase)*15,38,512);}
   if(!restart&&attacking&&z.id!==focus&&role==='MEI'&&slot!=='VOL'&&progress>.53&&progress<.88&&si===0){
    const run=ability(z.p,'pace')*.54+ability(z.p,'finish')*.44;
    const pocket=bound(b.x+d*(64+run),275-flank*84);
    if(lane(b,pocket,nearby).space>49){depth=clamp(ballDepth+run+intent*20,560,865);y=lerpRadar(y,pocket.y,.6);limit=110;}
   }
   // Find distinct supporting angles without abandoning the tactical line.
   if(attacking&&si>=0&&!restart&&z.id!==focus&&progress<.8){
    const direction=(support[0].base.y<275?-1:1)*(si===0?1:-1);
    const candidates=[direction*95,-direction*105,direction*145].map(dy=>{
     const exposed=nearby.filter(q=>radarDistance(q,b)<95).length>=2||team(side).length<team(1-side).length
     const cover=role==='MEI'?(exposed?46:0)+(slot==='VOL'?22:slot==='MEI'?-14:0)+(defensiveAbility(z.p)-ability(z.p,'pace'))*.28:0
     const offset=(si===0?28+ability(z.p,"pace")*.57+intent*18:-54)-cover;
     const dest=bound(b.x+d*offset,clamp(b.y+dy,42,508));
     const open=lane(b,dest,nearby);
     const spacing=Math.min(95,...team(side).filter(q=>q.id!==z.id&&q.id!==focus).map(q=>radarDistance(state.players[q.id],dest)));
     // Penalize runs into the same passing lane and sharp lateral reversals.
     const crowd=supportTargets.reduce((sum,target)=>sum+Math.max(0,125-radarDistance(target,dest))*.65,0);
     // Two runners at different distances can still hide on the same passing line.
     const ray=Math.max(1,radarDistance(b,dest));
     const shadow=supportTargets.reduce((cost,p)=>{
      const cosine=((p.x-b.x)*(dest.x-b.x)+(p.y-b.y)*(dest.y-b.y))/(ray*Math.max(1,radarDistance(b,p)));
      return cost+Math.max(0,cosine-.68)*210;
     },0);
     const crossing=Math.max(0,Math.abs(v.y-dest.y)-105)*.16+shadow;
     return {dest,value:open.space*.6+open.gap*.45+spacing*.6-crowd-crossing-radarDistance(v,dest)*.28-(Math.sign(dy)===direction?0:32)};
    }).sort((a,b)=>b.value-a.value);
    supportTargets.push(candidates[0].dest);
    depth=lerpRadar(depth,attackDepth(candidates[0].dest.x,side),.56);y=lerpRadar(y,candidates[0].dest.y,.68);
   }
   if(!attacking&&role==='ZAG'&&!restart&&pi<0){
    y=lerpRadar(y,275+(b.y-275)*.52,block<0?.23:.13);
   }
   // The second outlet runs past the first, on the opposite shoulder.
   if(!restart&&attacking&&si===1&&progress>.28&&progress<.82&&support[0]){
    const pivot=state.players[support[0].id]
    depth=lerpRadar(depth,Math.min(900,attackDepth(pivot.x,side)+78),.32)
    y=lerpRadar(y,clamp(pivot.y+(pivot.y<275?98:-98),65,485),.28)
   }
   if(!restart&&!attacking&&role==='ZAG'&&pi<0&&press[0]){
    const lead=state.players[press[0].id]
    if(Math.abs(lead.y-v.y)<110){
     depth=lerpRadar(depth,clamp(attackDepth(lead.x,z.i)-76,85,465),.22)
     y=lerpRadar(y,(lead.y+275)/2,.24)
    }
   }
   let x=z.i===0?depth:1000-depth;
   if(marks[z.id]&&role!=='GOL'&&z.id!==overlap?.id){const q=state.players[marks[z.id].id],mx=q.x-own*30,my=q.y;const threat=clamp((attackDepth(q.x,side)-515)/300,0,1)*clamp(1-radarDistance(q,b)/420,0,1)
    const zone=clamp(1-Math.abs(q.y-z.base.y)/210,0,1)
    const mix=clamp(.16+zone*.31+threat*.42+(defensiveAbility(z.p)-65)*.003,.08,.84);x=lerpRadar(x,mx,mix);y=lerpRadar(y,my,mix);if(role==='ZAG'){const top=445+Math.max(0,tactics[z.i]?.style?.press||0)*LIVE.tactics.line;x=z.i===0?clamp(x,90,top):clamp(x,1000-top,910);}}
   if(!restart&&!attacking&&pi<0&&role!=='GOL'){
    const {tilt=0,cover=0,contain=0}=tactics[z.i]
    const opposite=(z.base.y-275)*(b.y-275)<0
    const far=opposite&&Math.abs(b.y-275)>95
    const guard=clamp(cover+(far?.25:0),0,1)
    y=clamp(y+tilt*26,36,514)
    if(far)y=lerpRadar(y,z.base.y,guard*.62)
    if(role==='ZAG')x-=own*(guard*19+contain*16)
    if(role==='MEI'&&radarDistance(v,b)<185)y=lerpRadar(y,b.y,contain*.28)
   }
   if(pi>=0){
    const anticipation=clamp((defensiveAbility(z.p)-40)/55,0,1);
    if(pi===0){x=b.x+d*((counterPress?36:44)-16*anticipation);y=b.y+Math.sign(v.y-b.y||1)*17;}
    else{
     const threat=team(side).filter(q=>q.id!==focus&&q.p.pos!=='GOL'&&(state.players[q.id].x-b.x)*d>35).map(q=>{
      const dest=state.players[q.id],open=lane(b,dest,nearby);
      const danger=attackDepth(dest.x,side)*.26-Math.abs(dest.y-275)*.28+open.space*.42+ability(q.p,'finish')*.7-radarDistance(dest,b)*.34;
      return {id:q.id,danger};
     }).sort((a,c)=>c.danger-a.danger)[0];
     let target=threat?state.players[threat.id]:{x:b.x+d*180,y:275};
     if(pi===2){
      // The third defender screens the inside return, behind the press.
      const outlet=team(side).filter(q=>q.id!==focus&&q.id!==threat?.id&&q.p.pos!=='GOL')
       .map(q=>state.players[q.id]).sort((a,c)=>radarDistance(a,b)+Math.abs(a.y-275)-radarDistance(c,b)-Math.abs(c.y-275))[0]
      target=outlet||target
      x=b.x+d*clamp((target.x-b.x)*d*.7,45,112)
      y=lerpRadar(b.y,target.y,.78)
     }else{
      x=b.x+d*clamp((target.x-b.x)*d*.56,78,155);y=lerpRadar(b.y,target.y,.55)
     }
    }
    limit=83+anticipation*23;
   }
   if(!restart&&!attacking&&pi===0&&focus&&byId[focus]?.i===side&&radarDistance(v,b)<130){
    // Close the strong-foot lane first.
    y+=d*(leftFoot(byId[focus].p)?-1:1)*clamp(defensiveAbility(z.p)*.20,5,19)
   }
   if(!restart&&pair[0]&&progress<.9){
    const runner=pair[0],start=state.players[runner.id],sign=start.y<90?1:start.y>460?-1:start.y<275?-1:1
    const guard=Object.keys(marks).find(id=>marks[id]===runner)
    const marker=guard&&state.players[guard]
    if(z===pair[1]&&marker&&radarDistance(marker,start)<105){
     // Occupy the space vacated by the decoy, without sending both men into it.
     const line=nearby.map(q=>attackDepth(q.x,side)).sort((a,b)=>b-a)[1]
     const edge=Math.max(500,attackDepth(b.x,side),line-9)
     const pockets=[-92,-54,42].map((dy,j)=>{
      const depth=Math.min(edge,attackDepth(start.x,side)+(j===2?-12:48))
      const p=bound(side?1000-depth:depth,start.y+sign*dy)
      const route=lane(b,p,nearby)
      return {p,score:Math.min(100,route.space)+Math.min(route.gap,60)*.9-.23*radarDistance(v,p),space:route.space}
     }).sort((a,b)=>b.score-a.score)
     if(pockets[0].space>32){x=pockets[0].p.x;y=pockets[0].p.y;limit=128}
    }
    if(z===runner){
     const prior=decoys.get(runner.id),open=bound(start.x+d*68,start.y-(prior?.sign??sign)*55)
     const room=Math.min(...nearby.map(v=>radarDistance(open,v)))
     if(prior&&k>prior.k&&k-prior.k<=2&&marker){
      const followed=guard===prior.guard&&(marker.y-prior.y)*prior.sign>3
      ;(currentPlay.lures??=[]).push({guard,runner:runner.id,sameGuard:guard===prior.guard,followed,shift:Math.round((marker.y-prior.y)*prior.sign),returned:followed&&room>28})
      // Only keep the lane if the defender actually followed. Recheck at release.
      if(followed&&pair[1]){
       const peer=state.players[pair[1].id]
       // Re-scan the channel once the marker has committed to the run.
       const pocket=[32,58,86].map(width=>bound(lerpRadar(peer.x,start.x+d*22,.66),start.y-prior.sign*width))
        .map(p=>{const route=lane(b,p,nearby);return {p,value:Math.min(65,route.space)+Math.min(48,route.gap)-radarDistance(peer,p)*.28}})
        .sort((u,v)=>v.value-u.value)[0].p
       openings.set(pair[1].id,{minute:currentPlay.minute,guard,side,pocket})
      }
      if(followed&&room>28){x=open.x;y=open.y}
      decoys.delete(runner.id)
     }else if(marker&&radarDistance(start,marker)<102&&room>35&&radarDistance(start,b)<300){
      x=start.x+d*32;y=start.y+sign*42
      decoys.set(runner.id,{sign,k,y:marker.y,guard})
     }
    }else if(z.id===guard&&decoys.has(runner.id)){
     const lure=decoys.get(runner.id)
     if(k-lure.k<=2&&lure.guard===z.id){
      const follow=clamp(1-defensiveAbility(z.p)/125+bodies[z.id].fatigue*.13,.12,.92)
      y=lerpRadar(y,start.y+lure.sign*44,follow)
      x=lerpRadar(x,start.x+d*15,follow*.35)
     }
    }
   }
   if(!restart&&role!=='GOL'){
    // A linha recua em conjunto, com o lateral oposto fechando o corredor central.
    if(!attacking&&pi<0){
     if(role==='ZAG'){
      const cover=Math.abs(z.base.y-b.y)>183;
      const depth=line+(cover?-16:14);
      x=lerpRadar(x,z.i===0?depth:1000-depth,breaking?.7:.46);
      if(cover)y=lerpRadar(y,275,.23);
     }else if(role==='MEI'&&breaking){
      x=lerpRadar(x,z.i===0?line+125:875-line,.52);
     }
    }
    if(breaking&&attacking&&z.id!==focus&&role!=='ZAG'){
     const runner=role==='ATA',lift=runner?95:slot==='VOL'?12:52;
     x=clamp(x+own*lift,72,928);
     if(runner)y=lerpRadar(y,z.base.y<190?77:z.base.y>360?473:275,.38);
     limit*=1.18;
    }
    // Cover the vacated flank and stagger runs across the two posts.
    if(attacking&&overlap&&slot==='VOL'){
     x=lerpRadar(x,overlap.base.x,.35); y=lerpRadar(y,overlap.base.y,.36);
    }
    if(attacking&&role==='ATA'&&progress>.68&&Math.abs(b.y-275)>126&&z.id!==focus){
     const far=(z.base.y-275)*flank<0;
     y=lerpRadar(y,275+flank*(far?-68:55),.54);
     x=lerpRadar(x,side===0?(far?880:823):(far?120:177),.4);
    }
    // Stagger the third runner. Hold a passing lane behind an overlapping fullback.
    if(attacking&&z.id!==focus&&slot==='VOL'&&!breaking&&progress>.48){
     x=lerpRadar(x,b.x-own*152,.29);y=lerpRadar(y,overlap?overlap.base.y:275,.26);
    }
    if(attacking&&role==='ATA'&&si<0&&z.id!==focus&&progress>.48&&progress<.78){
     const channel=z.base.y<275?166:384;
     const space=lane(b,{x:x+own*32,y:channel},nearby);
     if(space.gap>32&&space.space>56){y=lerpRadar(y,channel,.36);x+=own*clamp((ability(z.p,'pace')-35)*.65,8,36);}
    }
    const fatigue=Math.max(0,k/4-55)/45*(1-clamp((z.p.fitness??90)/120,.35,.9))*effortScale(z.p);
    limit*=clamp(.77+ability(z.p,'pace')*.0036-fatigue*.32,.72,1.14);
   }
   if(!restart&&duelPreview&&side===duelPreview.side&&z.id===duelPreview.opponent){const at=focus===duelPreview.victim?b:state.players[duelPreview.victim],dx=v.x-at.x,dy=v.y-at.y,dist=Math.max(1,Math.hypot(dx,dy));x=at.x+dx/dist*55;y=at.y+dy/dist*55;limit=145;}
   if(restart){x=z.i===0?Math.min(z.base.x,465):Math.max(z.base.x,535);y=z.base.y;if(z.i!==side&&radarDistance({x,y},{x:500,y:275})<95)y=y<275?175:375;limit=650;}
   // One runner draws the line towards the wing while the other attacks the far channel.
   if(pair.length===2&&attacking&&pair.includes(z)&&!overrides[z.id]&&!decoys.has(pair[0].id)&&!openings.has(z.id)){
    const lead=z===pair[0],laneY=275+flank*(lead?115:-85);
    const aim=bound(b.x+d*(lead?64:126),laneY);
    if(lane(b,aim,nearby).space>40){
     x=lerpRadar(x,aim.x,.46);y=lerpRadar(y,laneY,.56);
    }
   }
   if(!restart&&!overrides[z.id]){
    if(!attacking&&counterPress&&pi===2)currentPlay.pressUnit=true
    if(attacking&&spare&&role==='ATA'&&z.id!==focus)y=lerpRadar(y,z.base.y<275?67:483,.28)
    if(attacking&&pair.length===2&&pair.includes(z)&&progress<.7&&intent>0&&Math.floor(k/12)%2===1){
     const partner=z===pair[0]?pair[1]:pair[0]
     y=lerpRadar(y,partner.base.y,.65);currentPlay.swap=true
    }
    if(z===coverRunner&&rotation){x=lerpRadar(x,rotation.back.base.x,.62);y=lerpRadar(y,rotation.back.base.y,.64);currentPlay.cover=z.id}
    if(!attacking&&step&&role==='ZAG'&&pi<0){x=lerpRadar(x,own>0?line:1000-line,currentPlay.trap?.72:.24);currentPlay.lineLeader=plan.leader}
    if(attacking&&role==='ATA'&&focus!==z.id&&progress>.44&&progress<.83){
     const lastLine=team(1-side).map(q=>attackDepth(state.players[q.id].x,side)).sort((a,b)=>b-a)[1]
     const edge=Math.max(500,attackDepth(b.x,side),lastLine)-9
     if(attackDepth(x,side)>edge&&detailValue(z.p.detail,'vis')>48){
      const hold=Math.min(edge,attackDepth(v.x,side)+3)
      x=side?1000-hold:hold;y+=z.base.y<275?-26:26;currentPlay.curved=z.id
     }
    }
   }
   if(!restart&&!duelPreview&&z.id!==focus&&!overrides[z.id]){
    if(!attacking&&pi<0&&role==='MEI'){
     const cap=clamp(lineDepth+width,165,630)
     const actual=attackDepth(x,z.i)
     if(actual>cap){
      const depth=lerpRadar(actual,cap,spare?.88:.51)
      x=z.i?1000-depth:depth
     }
     if(spare)y=lerpRadar(y,275+clamp((b.y-275)*.36+(z.base.y-275)*.55,-150,150),.45)
    }
    if(attacking&&z===anchor&&z!==coverRunner&&progress>.24){
     // Offer a return pass on the side away from the nearest opponent.
     // Step between the first two lines during build-up, drop behind
     // the ball once it has entered the final third.
     const depth=clamp(progress*1000+(progress<.46?72:progress<.67?-42:breaking?-88:-118),125,703)
     const options=[-1,1].map(sign=>bound(side?1000-depth:depth,clamp(b.y+sign*78,95,455)))
     const score=p=>{
      const path=lane(b,p,nearby)
      return Math.min(85,path.space)+Math.min(55,path.gap)-.22*radarDistance(v,p)
     }
     const target=score(options[0])>score(options[1])?options[0]:options[1]
     x=lerpRadar(x,target.x,.61);y=lerpRadar(y,target.y,.62)
    }
    if(attacking&&overlap&&coverRunner&&z!==overlap&&role==='ATA'&&Math.abs(z.base.y-overlap.base.y)<95){
     // Winger moves inside as the fullback goes beyond.
     y=lerpRadar(y,275+flank*66,.68)
     x=lerpRadar(x,b.x+d*38,.33)
    }
    if(attacking&&z===overlap&&coverRunner){
     const edge=Math.max(500,b.x*d+(side?1000:0),nearby.map(q=>attackDepth(q.x,side)).sort((a,b)=>b-a)[1]-8)
     const depth=Math.min(edge,progress*1000+clamp(64+intent*36,42,112))
     x=lerpRadar(x,side?1000-depth:depth,.74)
     y=lerpRadar(y,flank<0?51:499,.73)
    }
   }
   const activeRun=z===rotation?.cover||z===rotation?.back||z===relief||runs.has(z.id)||pi>=0||si>=0||z===screen||z===anchor||z===overlap||pair.includes(z)||spare&&!attacking&&role==='MEI'
   if(!restart&&!duelPreview&&!attacking&&!overrides[z.id]){
    if(pi===0){
     const lead=clamp((b.y-state.ball.y)*(plan.pressLoss?.38:.24),-19,19)
     if(plan.pressLoss&&!spare&&radarDistance(v,b)<135)limit*=1.2
     x=lerpRadar(x,b.x+d*29,.58)
     y=lerpRadar(y,b.y+lead+clamp((275-b.y)*.12,-12,12),.68)
    }else if(z===screen){
     const target=clamp((975-progress*1000)*.40,35,82)
     x=lerpRadar(x,b.x+d*target,.77)
     y=lerpRadar(y,b.y+(275-b.y)*.34,.66)
    }
   }
   // Apply after screening. Leave the active presser and planned duels alone.
   if(twoShort&&!restart&&!attacking&&role==='MEI'&&pi<0&&!overrides[z.id]&&z.id!==duelPreview?.opponent){
    const cap=Math.max(145,Math.min(lineDepth,line+40)+width)
    const target=Math.min(attackDepth(x,z.i),cap)
    x=z.i?1000-target:target
    if(attackDepth(v.x,z.i)>cap+35)limit*=1.38
   }
   const run=runs.get(z.id)
   if(run&&!openings.has(z.id)&&!decoys.has(z.id)){
    x=lerpRadar(x,run.x,.76);y=lerpRadar(y,run.y,.78)
    limit=Math.max(limit,98)
   }
   if(!restart&&!attacking&&!overrides[z.id]&&role!=='GOL'&&!duelPreview){
    const channel=plan.channel||0
    if(pi===0){
     const close=plan.pressLoss&&!spare?1.25:1
     limit*=close*(1+(plan.style?.press||0)*.16)
     y=lerpRadar(y,b.y+channel*13,.32)
    }else if(pi<0&&z!==screen){
     if(role==='MEI'||role==='ZAG'){
      const narrow=twoShort?.35:.17+(plan.centre||0)*.14
      y=lerpRadar(y,275+(b.y-275)*.44+channel*41,narrow)
      if(role==='MEI'&&twoShort&&attackDepth(v.x,z.i)>lineDepth+135)limit*=1.32
     }
    }
   }
   if(!restart&&!duelPreview&&z.id!==focus&&!overrides[z.id]){
    if(attacking&&reduced&&role==='MEI'&&z!==support[0]){
     const maxDepth=clamp(baseLine+(z===anchor?78:126),210,640)
     x=own*Math.min(attackDepth(x,z.i),maxDepth)+(z.i?1000:0)
    }
    if(!attacking&&twoShort&&role==='ZAG'&&pi<0&&progress<.63){
     const stepUp=clamp(attackDepth(b.x,z.i)-lineDepth-208,0,68)
     x+=own*stepUp
     limit*=1.45
    }
   }
   if(z===relief&&!overrides[z.id]){
    const first=press[0]&&state.players[press[0].id]
    const behind=!first||(first.x-b.x)*d<10
    const blend=behind?.93:.68
    x=lerpRadar(x,coverPoint.x,blend)
    y=lerpRadar(y,coverPoint.y,blend)
    limit=Math.max(limit,behind?126:92)
   }
   if(!restart&&z.id!==focus&&!overrides[z.id]&&z.id!==duelPreview?.opponent&&role!=='GOL'){
    if(attacking&&rotation){
     const wide=rotation.back.base.y<275?60:490
     if(z===rotation.back){y=wide;x=b.x+d*clamp((910-progress*1000)*.32,0,105)}
     if(z===rotation.cover){
      const vacated=rotation.back.base
      x=lerpRadar(vacated.x,b.x-d*155,.48);y=lerpRadar(wide,275,.32)
     }
    }
    if(!attacking&&hunt&&!spare){
     if(pi===0){
      // Close from the centre to force the carrier toward the line.
      x=b.x+d*16;y=b.y+clamp((275-b.y)*.16,-13,13);limit=Math.max(limit,145)
     }else if(z.id===loss.loser&&['LD','LE'].includes(z.slot||z.p.pos)&&radarDistance(v,b)<170){
      x=b.x+d*29;y=lerpRadar(b.y,275,.10);limit=148
     }else if(z===trapper){
      const pass=state.players[escape.id]
      x=lerpRadar(b.x,pass.x,.72);y=lerpRadar(b.y,pass.y,.72)
      limit=Math.max(limit,125)
     }else if(z===screen||z===relief){
      const depth=z===relief?52:104
      x=b.x+d*depth;y=lerpRadar(b.y,275,z===relief?.16:.44)
     }else if(pi===1){
      x=b.x+d*29;y=b.y+Math.sign(b.y-275||1)*34
     }else if(['LD','LE'].includes(z.slot||z.p.pos)){
      x=b.x+d*92;y=lerpRadar(z.base.y,b.y,.45);limit=140
     }
    }
    if((twoShort&&!attacking||reduced&&attacking)&&['MEI','ZAG'].includes(role)&&pi<0){
     // Both rows move toward a common reference, even while attacking with nine.
     const center=clamp(blockPivot*.45+(attacking?baseLine:lineDepth)*.25+clamp(attackDepth(b.x,z.i)-135,112,530)*.30,90,500)
     // When the pressing player leaves the middle line, the other
     // midfielders form a second screen instead of following him.
     const leader=press[0],vacant=!attacking&&leader&&SECTOR(leader.slot||leader.p.pos)==='MEI'
     const advancing=attackDepth(b.x,z.i)>center+125
     const separation=clamp(attackDepth(v.x,z.i)-center,-90,90)
     const target=center+(role==='MEI'?(vacant?4:attacking?27:21):(advancing?10:0))-separation*.055
     x=own*clamp(attackDepth(x,z.i),target-18,target+18)+(z.i?1000:0)
     limit=Math.max(limit,145)
    }
   }
   if(z===shield){
    const close=press[0]===z&&radarDistance(v,b)<62
    const flankRun=Math.abs(b.y-275)>145
    x=b.x+d*(close?24:flankRun?44:38)
    y=close?b.y+clamp((275-b.y)*.14,-14,14):coverPoint.y
   }
   if(rotation&&attacking&&!restart&&!overrides[z.id]&&z.id!==focus&&z!==rotation.back&&z!==rotation.cover){
    const far=(z.base.y-275)*(rotation.back.base.y-275)<0
    if(far&&role==='ZAG'){
     // Tuck the opposite flank in and leave one player behind the pivot.
     y=lerpRadar(y,275,.37)
     x=side?Math.max(x,b.x+96):Math.min(x,b.x-96)
    }else if(!far&&role==='MEI'&&!pair.includes(z)){
     x=lerpRadar(x,b.x-d*64,.46)
     y=lerpRadar(y,rotation.cover.base.y,.55)
    }
   }
   // Os sliders mudam onde o time joga. Cada ganho deixa um espaço do outro lado.
   if(!restart&&role!=='GOL'&&z.id!==focus&&pi<0&&!overrides[z.id]&&!duelPreview){
    const T=LIVE.tactics,taste=tactics[z.i]?.style||{}
    const near=attacking?1:clamp((ballDepth-240)/260,0,1)
    const push=attacking?(taste.risk||0)*(role==='ZAG'?T.riskBack:role==='MEI'?T.riskMid:T.riskFront):(taste.press||0)*T.line*near+(role==='MEI'?(taste.risk||0)*T.riskGuard:0)
    const own=clamp(attackDepth(x,z.i)+push,90,role==='ZAG'?(attacking?620:510):Math.max(850,attackDepth(x,z.i)))
    x=z.i?1000-own:own
    y=clamp(275+(y-275)*(1+(taste.width||0)*(attacking?T.wide:T.wideBack)),36,514)
    limit+=Math.abs(push)*.4
   }
   // A pivot receives with two staggered outlets, one on each shoulder.
   if(attacking&&!restart&&!duelPreview&&!reduced&&byId[focus]?.p.pos==='VOL'&&
      support.includes(z)&&z!==rotation?.cover&&!overrides[z.id]&&z.id!==focus){
    const wing=support[0]===z?(b.y<275?1:-1):(b.y<275?-1:1)
    const points=[-48,48,107].map(dx=>bound(b.x+d*dx,b.y+wing*(dx===48?105:74)))
    const value=p=>{
     const route=lane(b,p,nearby)
     return Math.min(70,route.space)+Math.min(48,route.gap)-radarDistance(v,p)*.33+(p.x-b.x)*d*.11
    }
    const space=points.sort((a,c)=>value(c)-value(a))[0]
    if(value(space)>36){x=space.x;y=space.y;limit=Math.max(limit,115)}
   }
   // Leitura de brecha: o atacante procura o vão entre dois defensores da linha,
   // sem passar do impedimento. Quem tem mais visão e posicionamento acerta mais.
   if(attacking&&(role==='ATA'||slot==='MEI')&&!restart&&!duelPreview&&z.id!==focus&&!overrides[z.id]&&!(openings.get(z.id)&&currentPlay.minute-openings.get(z.id).minute<=2)&&ballDepth>450&&ballDepth<835){
    const back=team(1-side).filter(q=>q.p.pos!=='GOL').map(q=>state.players[q.id]).filter(q=>attackDepth(q.x,side)>ballDepth-20).sort((q,w)=>w.x*d-q.x*d).slice(0,5).sort((q,w)=>q.y-w.y)
    const line=nearby.map(q=>attackDepth(q.x,side)).sort((q,w)=>w-q)[1]??0
    const depth=Math.min(Math.max(500,ballDepth,line-8),attackDepth(v.x,side)+75,905)
    const seam=back.slice(1).map((q,j)=>({gap:q.y-back[j].y,y:(q.y+back[j].y)/2})).filter(q=>q.gap>62&&Math.abs(q.y-v.y)<125).map(q=>{
     const p=bound(side?1000-depth:depth,q.y),route=lane(b,p,nearby)
     const taken=team(side).some(w=>w!==z&&w.id!==focus&&radarDistance(state.players[w.id],p)<44)
     return {p,route,value:taken?-1:Math.min(60,route.gap)+Math.min(70,route.space)-Math.abs(q.y-275)*.12-radarDistance(v,p)*.2}
    }).filter(q=>q.route.gap>17&&q.route.space>30).sort((q,w)=>w.value-q.value)[0]
    if(seam?.value>32){
     const reading=clamp((detailValue(z.p.detail,'vis')*.4+detailValue(z.p.detail,'att')*.6-30)/60,.2,1)*SEAM.run
     x=lerpRadar(x,seam.p.x,reading);y=lerpRadar(y,seam.p.y,reading);limit=Math.max(limit,112)
     // Avisa o portador da bola: é a mesma leitura usada quando um marcador é arrastado.
     const guard=nearest(team(1-side).filter(q=>q.p.pos!=='GOL'),seam.p)
     if(seam.value>SEAM.cue-(ballDepth>600?SEAM.near:0)&&guard&&radarDistance(state.players[guard.id],seam.p)>44)openings.set(z.id,{minute:currentPlay.minute,guard:guard.id,side,pocket:seam.p,seam:true})
    }
   }
   const signal=attacking&&openings.get(z.id)
   if(signal?.pocket&&!restart&&!overrides[z.id]&&z.id!==focus){
    const pockets=[signal.pocket,bound(signal.pocket.x-d*45,signal.pocket.y),bound(x,y),
     bound(v.x+d*26,lerpRadar(v.y,signal.pocket.y,.54)),bound(v.x-d*16,v.y)]
    const cost=p=>{
     const path=lane(b,p,nearby)
     return Math.min(path.space,70)+Math.min(path.gap,53)-radarDistance(v,p)*.24+(path.gap>22&&path.space>34?22:0)
    }
    const runTo=pockets.sort((u,v)=>cost(v)-cost(u))[0]
    x=runTo.x;y=runTo.y;limit=122
   }
   if(ahead.has(z.id)&&!overrides[z.id]){
    // Meias na entrada do campo de defesa, atacantes mais à frente, cada um no seu lado.
    const depth=Math.max(attackDepth(x,z.i),role==='ATA'?540:370)
    x=z.i?1000-depth:depth;y=lerpRadar(z.base.y,y,.35)
   }
   const g=bound(x,y);let dist=radarDistance(v,g);
   // Brake before reversing, except on restarts, tackles or scripted ball contacts.
   if(!restart&&!duelPreview&&attacking&&z.id!==focus&&!overrides[z.id]&&['MEI','ATA'].includes(role)){
    const space=(px,py)=>{
     let room=95,lane=65;
     const dx=px-b.x,dy=py-b.y,len=dx*dx+dy*dy||1;
     for(const q of outfield){
      if(q.id===z.id||q.id===focus)continue;
      const v=state.players[q.id];
      room=Math.min(room,Math.hypot(px-v.x,py-v.y)*(q.i===side?.87:1));
      if(q.i===side)continue;
      const t=clamp(((v.x-b.x)*dx+(v.y-b.y)*dy)/len,.12,1);
      lane=Math.min(lane,Math.hypot(v.x-b.x-t*dx,v.y-b.y-t*dy));
     }
     return room+.6*lane-.25*Math.hypot(px-x,py-y);
    };
    let best=space(x,y)+5,tx=x,ty=y;
    for(const shift of [-56,56]){
     const cy=clamp(y+shift,38,512),cx=clamp(x+own*(si===0?18:-12),50,950),score=space(cx,cy);
     if(score>best){best=score;tx=cx;ty=cy}
    }
    // Apply the chosen passing lane to the actual target, not a discarded copy.
    g.x=lerpRadar(x,tx,.48);g.y=lerpRadar(y,ty,.48)
    dist=radarDistance(v,g)
   }
   // Quem já chegou à posição continua trabalhando sem a bola: abre linha de passe
   // com a posse, fecha o corredor da bola sem ela. Passo curto, dentro do bloco.
   if(!restart&&!duelPreview&&z.id!==focus&&role!=='GOL'&&!overrides[z.id]&&dist<STEP_OFF&&(attacking||radarDistance(v,b)>STEP_FREE)){
    const bx=v.x-b.x,by=v.y-b.y,len=Math.hypot(bx,by)||1,room=STEP_OFF-dist
    let sx,sy
    if(attacking){
     const foe=nearest(team(1-z.i),v),q=state.players[foe.id]
     // Perpendicular à bola, para o lado oposto ao marcador mais próximo.
     sx=-by/len;sy=bx/len
     if(sx*(q.x-v.x)+sy*(q.y-v.y)>0){sx=-sx;sy=-sy}
     sx+=own*(role==='ATA'?.55:.25)
    }else{
     // Longe da bola o bloco só acompanha o lado da jogada. Perto dela, quem
     // decide é a marcação, para este ajuste não fortalecer a defesa.
     sx=-own*.2;sy=-by/len
    }
    const norm=Math.hypot(sx,sy)||1
    g.x=clamp(g.x+sx/norm*room,40,960);g.y=clamp(g.y+sy/norm*room,34,516)
    dist=radarDistance(v,g)
   }
   if(!restart&&!duelPreview&&z.id!==focus&&role!=='GOL'&&!overrides[z.id]){
    const prior=listTail?.[z.id];
    if(prior&&dist>1){
     const dx=v.x-prior.x,dy=v.y-prior.y,speed=Math.hypot(dx,dy);
     const align=((g.x-v.x)*dx+(g.y-v.y)*dy)/(Math.max(1,speed)*dist);
     limit*=1-clamp(.32+(bodies[z.id].mass-76)*.002+(65-bodies[z.id].balance)*.002,.22,.46)*clamp(-align,0,1)*clamp(speed/55,0,1);
     if(dist<45)limit=Math.min(limit,dist*.78);
    }
   }
   // Keep the block compact between touches. Preserve planned contacts and restarts.
   if(!restart&&z.id!==focus&&!overrides[z.id]&&z.id!==duelPreview?.opponent){
    if((beaten.get(z.id)||0)>k)limit*=.29;
    const effort=(activeRun?(pi===0?.53:z===screen?.47:.37):.19)*(attacking?1:LIVE.pack.effort)
    limit*=role==='GOL'?LIVE.keeper.track:effort*(currentPlay.minute>90&&!activeRun?.85:1)
    if(spare&&!attacking&&role==='MEI'&&pi<0)limit*=1.22
    if((twoShort&&!attacking||reduced&&attacking)&&['ZAG','MEI'].includes(role)&&pi<0)limit=Math.max(limit,Math.min(dist*.82,78))
    if(hunt&&!attacking&&!spare&&(pi===0||['LD','LE'].includes(z.slot||z.p.pos)))limit=Math.max(limit,72)
    limit=Math.min(limit,dist*(activeRun?.67:.48));
    if(z===shield)limit=Math.max(limit,Math.min(94,dist*.94))
    if(hunt&&!attacking&&equal&&z!==shield&&z!==trapper&&['LD','LE'].includes(z.slot||z.p.pos)){
     // Retreat diagonally toward the cut-back lane before widening again.
     const near=(z.base.y-275)*(b.y-275)>0
     if(pi<0){
      g.x=lerpRadar(g.x,clamp(b.x+d*(near?59:116),40,960),.64)
      g.y=lerpRadar(g.y,near?b.y:275,.54)
      dist=radarDistance(v,g);limit=Math.min(dist*.85,92)
     }
    }
    if(z===relief&&!shield&&equal)limit=Math.max(limit,Math.min(76,dist*.81))
    if(z===trapper&&hunt)limit=Math.max(limit,Math.min(66,dist*.76))
    if(hunt&&equal&&pi===0)limit=Math.max(limit,Math.min(82,dist*.92))
   }
   if(ahead.has(z.id))limit=Math.max(limit,Math.min(dist,60))
   // Durante as disputas o resto do time ajusta o bloco em vez de assistir parado.
   if(!restart&&!duelPreview&&z.id!==focus&&role!=='GOL'&&!overrides[z.id]&&!((beaten.get(z.id)||0)>k)&&(attacking||radarDistance(v,b)>STEP_FREE))limit=Math.max(limit,Math.min(dist,STEP_MIN))
   const t=dist>limit?limit/dist:1;ps[z.id]={x:lerpRadar(v.x,g.x,t),y:lerpRadar(v.y,g.y,t)};
  }
  for(const [id,v] of Object.entries(overrides))if(ps[id])ps[id]=bound(v.x,v.y);
  if(compact?.length&&!restart){
   const rows=['ZAG','MEI'].map(role=>compact.filter(q=>SECTOR(q.slot||q.p.pos)===role))
   if(rows.every(row=>row.length)){
    const [def,mid]=rows.map(row=>avg(row.map(q=>attackDepth(ps[q.id].x,shortSide))))
    const stretch=mid-def
    // Compensate an exceptional run or press with the remaining row.
    // A player engaged in a duel never gets pulled out of it.
    if(Math.abs(stretch)>32)for(const q of compact){
     if(q.id===focus||overrides[q.id]||ahead.has(q.id)||q===press[0]||q.id===duelPreview?.opponent)continue
     const v=state.players[q.id],goal=ps[q.id]
     const shift=(SECTOR(q.slot||q.p.pos)==='ZAG'?1:-1)*dir(shortSide)*clamp((stretch-24)*.54,-36,36)
     goal.x=clamp(goal.x+shift,Math.max(34,v.x-75),Math.min(966,v.x+75))
    }
   }
  }
  // Cada regra acima escolhe gente por conta própria. Aqui vale um limite só por time:
  // quem passa dele sai da bola, mantendo o lado em que já fecha ou abre a jogada.
  if(!restart&&!duelPreview&&focus){
   const T=LIVE.crowd
   for(const i of [0,1]){
    const attacking=i===side,room=attacking?T.open:T.guard
    const first=attacking?[support[0]]:[press[0],shield]
    const rankOf=z=>overrides[z.id]?-2:first.includes(z)?-1:radarDistance(ps[z.id],b)
    const near=team(i).filter(z=>z.p.pos!=='GOL'&&z.id!==focus&&radarDistance(ps[z.id],b)<room)
     .sort((u,v)=>rankOf(u)-rankOf(v))
    for(const z of near.slice(attacking?T.support:hunt?T.hunt:T.defend)){
     if(overrides[z.id])continue
     const to=ps[z.id],from=state.players[z.id],gap=radarDistance(to,b)
     const ux=gap>1?(to.x-b.x)/gap:-d,uy=gap>1?(to.y-b.y)/gap:0
     const aim=bound(b.x+ux*room,b.y+uy*room),dist=radarDistance(from,aim)
     const t=Math.min(1,T.step/Math.max(1,dist))
     ps[z.id]={x:lerpRadar(from.x,aim.x,t),y:lerpRadar(from.y,aim.y,t)}
    }
   }
  }
  return spreadRadar(ps,active().map(z=>z.id),sides,Object.keys(overrides),49,8);
 }
 // Ninguém vira estátua com a bola rolando: quem não recebeu destino novo ataca
 // o espaço (sem passar da linha) ou se coloca entre o rival e o próprio gol.
 function alive(players,ball,owner,kind,min){
  const out={...players},span=Math.max(min,radarDistance(state.ball,ball)/(kind==='carry'?.135:.52)),amp=clamp(span*.03,7,30),tick=frames.length*.7+span*.001
  for(const z of active()){
   const from=state.players[z.id],to=players[z.id]
   if(z.p.pos==='GOL'||z.id===owner||z.id===state.owner||radarDistance(to,ball)<130||radarDistance(from,to)>amp*.85)continue
   const d=dir(z.i),foes=team(1-z.i).filter(q=>q.p.pos!=='GOL').map(q=>players[q.id])
   const near=foes.reduce((a,v)=>!a||radarDistance(v,to)<radarDistance(a,to)?v:a,null)
   const wave=Math.sin(z.j*2.4+z.i*1.3+tick),attacking=byId[owner||state.owner]?.i===z.i
   let vx,vy
   if(attacking){
    const gap=near?Math.max(1,radarDistance(near,to)):200,push=clamp((150-gap)/150,0,1)
    vx=d*(SECTOR(z.slot||z.p.pos)==='ZAG'?.35:.9)+(near?(to.x-near.x)/gap*push:0)
    vy=wave*.8+(near?(to.y-near.y)/gap*push*1.2:0)
   }else{
    const goal=z.i===0?0:1000,aim=near?{x:near.x+(goal-near.x)*.14,y:near.y+(275-near.y)*.14}:ball
    const gap=Math.max(1,radarDistance(aim,to))
    vx=gap>24?(aim.x-to.x)/gap:-d*.3
    vy=gap>24?(aim.y-to.y)/gap:wave
   }
   const size=Math.max(.35,Math.hypot(vx,vy))
   let p=bound(to.x+vx/size*amp,to.y+vy/size*amp)
   if(attacking){
    const line=foes.map(v=>attackDepth(v.x,z.i)).sort((a,b)=>b-a)[1]??950
    const edge=Math.max(500,line,attackDepth(ball.x,z.i))-10
    if(attackDepth(p.x,z.i)>edge)p=bound(z.i?1000-Math.min(edge,attackDepth(to.x,z.i)):Math.min(edge,attackDepth(to.x,z.i)),p.y)
   }
   // Defensor só ajusta a posição: não invade o raio de quem está na bola.
   if(!attacking){p={x:to.x+(p.x-to.x)*.5,y:to.y+(p.y-to.y)*.5};if(radarDistance(p,ball)<Math.min(150,radarDistance(to,ball)))p=to}
   out[z.id]=p
  }
  return out
 }
 function add(list,players,ball,owner,label,kind,min=350,keepPositions=false,marker){
  if(!keepPositions&&!currentPlay.restartInfo&&!['foul','yellow','red','injury'].includes(currentPlay.type)&&(!byId[owner||state.owner]||attackDepth(ball.x,byId[owner||state.owner].i)<780)&&['carry','pass','hold'].includes(kind))players=alive(players,ball,owner,kind,min)
  const ids=active().map(z=>z.id);if(!keepPositions)spreadRadar(players,ids,sides,[owner,marker],49,12);const start={players:clone(state.players),ball:{...state.ball},owner:state.owner},end={players,ball:{...ball},owner};
  let move=0;for(const z of active())move=Math.max(move,radarDistance(start.players[z.id],players[z.id]));
  const distance=radarDistance(start.ball,ball),duration=Math.max(min,move/.10,distance/(kind==='carry'?.135:kind==='reset'?.48:.52));
  const kicker=byId[state.owner]?.p
  const spin=kicker?(leftFoot(kicker)?-1:1)*detailValue(kicker.detail,'curve')/100:0
  const pace=currentPlay.slowPlay&&['carry','pass'].includes(kind)?1.22:currentPlay.quickThrow&&kind==='pass'?.8:1
  list.push({start,end,duration:duration*pace,label,kind,ids,spin,bodies,conditions:currentPlay.conditions});listTail=kind==="reset"?null:state.players;state=end;
 }
 function phase(list,min){const sum=list.reduce((n,f)=>n+f.duration,0),duration=Math.max(min,Math.ceil(sum));list[list.length-1].duration+=duration-sum;frames.push({segments:list,duration});}
 function carry(list,side,id,b,label,k,min=350){const ps=shape(b,side,id,k,{[id]:contact(b,id)});add(list,ps,foot(id,ps),id,label,'carry',min);}
 function pass(list,side,id,b,label,k,min=450,kind='pass'){
  if(state.owner===id){carry(list,side,id,state.ball,'Domínio • '+byId[id].p.name,k,min);return;}
  const receiver=state.players[id];
  if(kind==='pass'&&byId[state.owner]&&byId[id].p.pos!=='GOL'){
   const skill=ability(byId[state.owner].p,'pass'),pace=ability(byId[id].p,'pace');
   const foes=team(1-side).map(z=>({...state.players[z.id],speed:55+.68*ability(z.p,'pace'),read:defensiveAbility(z.p)}));
   const line=foes.map(v=>attackDepth(v.x,side)).sort((a,b)=>b-a)[1]??950;
   const maxDepth=Math.max(500,line,attackDepth(state.ball.x,side));
   const options=[b,...[-1,0,1].map(i=>bound(receiver.x+dir(side)*(i?10:24),receiver.y+22*i)),receiver];
   if(byId[state.owner].p.pos==='VOL'){
    for(const i of [-1,0,1])options.push(bound(receiver.x-dir(side)*18,receiver.y+i*14))
   }
   let best=-Infinity;
   for(const q of options){
    const gain=(q.x-receiver.x)*dir(side);
    if(gain>0&&attackDepth(q.x,side)>maxDepth)continue;
    const open=lane(state.ball,byId[state.owner].p.pos==='VOL'?radarFoot(q,side):q,foes);
    const score=open.space*.32+Math.min(60,open.gap)*.46+gain*pace*.006-interceptionRisk(state.ball,q,foes,skill)*52;
    if(score>best){b=q;best=score;}
   }
  }
  const dx=b.x-receiver.x,dy=b.y-receiver.y,dist=Math.hypot(dx,dy),lead=Math.min(kind==="pass"?24:18,dist),ratio=dist?lead/dist:0;
  const receive=bound(receiver.x+dx*ratio,receiver.y+dy*ratio),point=radarFoot(receive,side),ps=shape(point,side,id,k,{[id]:receive});
  const passer=state.owner&&byId[state.owner];if(passer&&passer.id!==id){const v=state.players[passer.id];ps[passer.id]=bound(v.x+dir(side)*9,v.y+clamp(receive.y-v.y,-9,9));}
  if(kind==='pass'&&loss?.side===1-side&&k-loss.k<5&&!currentPlay.restartInfo&&team(1-side).length>=team(side).length){
   // Cut diagonally across the outlet, leaving the deeper cover in place.
   const origin=state.ball,travel=radarDistance(origin,point)
   const options=[]
   for(const z of team(1-side)){
    const v=state.players[z.id]
    if(z.p.pos==='GOL'||(beaten.get(z.id)||0)>k||radarDistance(origin,v)>198)continue
    for(const fraction of [.22,.38,.55,.72,.86]){
     const q=bound(lerpRadar(origin.x,point.x,fraction),lerpRadar(origin.y,point.y,fraction))
     const dist=radarDistance(v,q),reach=travel*fraction*(.15+ability(z.p,'pace')*.0018)
     if(dist<reach+32)options.push({z,q,cost:dist-reach*.58-defensiveAbility(z.p)*.17})
    }
   }
   const cut=options.sort((a,b)=>a.cost-b.cost)[0]
   if(cut)ps[cut.z.id]=cut.q
  }
  const text=(kind==='cross'?'Cruzamento de ':'Passe de ')+(passer?.p.name||'')+' para '+byId[id].p.name;
  add(list,ps,point,id,text+' • '+(side===0?home.name:away.name),kind,min);
 }
 function forward(list,side,id,depth,y,k){const d=dir(side);let n=0;while(attackDepth(state.ball.x,side)<depth-12&&n<8){const p=state.ball,dep=attackDepth(p.x,side);carry(list,side,id,bound(p.x+d*Math.min(118,depth-dep),p.y+clamp(y-p.y,-90,90)),'Avanço de '+byId[id].p.name+' • '+(side===0?home.name:away.name),k+n*.17,500);n++;}if(Math.abs(state.ball.y-y)>30){const p=state.ball;carry(list,side,id,bound(p.x,p.y+clamp(y-p.y,-110,110)),'Condução • '+byId[id].p.name,k+1,500);}}
 // Bola enfiada: o passe vai para o espaço e o corredor chega nele antes da defesa.
 function through(list,side,id,k){
  const v=state.players[id],from=byId[state.owner],runner=byId[id].p
  if(!from||from.id===id)return false
  const men=team(1-side).map(z=>({...state.players[z.id],speed:55+.68*ability(z.p,'pace'),react:bodies[z.id].react,read:defensiveAbility(z.p)}))
  const line=Math.max(500,attackDepth(state.ball.x,side),men.map(q=>attackDepth(q.x,side)).sort((a,b)=>b-a)[1]??500)
  if(attackDepth(v.x,side)>line)return false
  const best=bestSpace(throughPoints(v,side),[{...v,speed:62+.72*ability(runner,'pace'),react:bodies[id].react}],men,
   q=>(attackDepth(q.x,side)-520)*(1-interceptionRisk(state.ball,q,men,ability(from.p,'pass'))*.7),q=>radarDistance(state.ball,q)/430)
  if(!best||best.control<LIVE.through.control*.8)return false
  const receive=bound(best.x,best.y),point=radarFoot(receive,side),ps=shape(point,side,id,k,{[id]:receive})
  const passer=state.players[from.id];ps[from.id]=bound(passer.x+dir(side)*9,passer.y)
  add(list,ps,point,id,'Bola enfiada de '+from.p.name+' para '+runner.name+' • '+(side===0?home.name:away.name),'pass',Math.max(480,radarDistance(v,receive)/LIVE.through.speed))
  list.at(-1).through=true
  return true
 }
 function receiveFrom(list,side,id,k,direct=false){if(state.owner===id)return;const d=dir(side),seen=new Set([state.owner,id]);if(!direct){for(let n=0;n<1;n++){const p=state.players[id],gap=radarDistance(state.ball,p);if(gap<410)break;const option=team(side).filter(z=>!seen.has(z.id)&&z.p.pos!=='GOL').map(z=>({z,v:state.players[z.id]})).filter(({v})=>radarDistance(v,state.ball)<310&&radarDistance(v,p)<gap-90).map(o=>{const free=lane(state.ball,o.v,team(1-side).map(q=>state.players[q.id]));return {...o,cost:radarDistance(o.v,p)-free.gap*.84-free.space*.56-ability(o.z.p,'pass')*.45};}).sort((a,b)=>a.cost-b.cost)[0];if(!option)break;seen.add(option.z.id);pass(list,side,option.z.id,bound(option.v.x+d*12,option.v.y),'Passe de apoio',k+n*.11,380);}}const p=state.players[id];pass(list,side,id,bound(p.x+d*15,p.y),'Passe',k+.4,420);}
 function deadBall(list,side,id,spot,label,k){const ps=shape(spot,side,id,k,{[id]:contact(spot,id)});
  if(!currentPlay.penaltyKick){
   const outlets=team(side).filter(z=>z.id!==id&&z.p.pos!=='GOL').sort((a,b)=>radarDistance(state.players[a.id],spot)-radarDistance(state.players[b.id],spot))
   const guards=team(1-side).filter(z=>z.p.pos!=='GOL')
   for(const [i,q] of outlets.slice(0,2).entries()){
    const routes={throw:[[58,64],[-77,92]],goalkick:[[105,155],[165,-123]],corner:[[-78,52],[-124,153]],shortFreeKick:[[74,94],[131,55]]}
    const [dx,dy]=(routes[currentPlay.restartInfo?.kind]||[[54,115],[122,60]])[i]
    const target=bound(spot.x+dir(side)*dx,spot.y+(spot.y<275?1:-1)*dy)
    const p=ps[q.id]
    ps[q.id]=bound(lerpRadar(p.x,target.x,.6),lerpRadar(p.y,target.y,.6))
    const mark=nearest(guards,ps[q.id])
    if(mark){
     guards.splice(guards.indexOf(mark),1)
     const cover=bound(ps[q.id].x+dir(side)*38,lerpRadar(ps[q.id].y,275,.13))
     if(radarDistance(cover,spot)>93)ps[mark.id]=cover
    }
   }
  }
  add(list,ps,spot,id,label,'reset',850);}
 function missPass(list,side,id,k){const q=state.players[id],d=dir(side),from=byId[state.owner];const target=bound(q.x+d*55,q.y+(q.y<275?75:-75));const ps=shape(target,side,id,k);if(from)ps[from.id]={...state.players[from.id]};add(list,ps,target,null,'Passe errado de '+(from?.p.name||'')+' • bola em disputa','miss',650);}

 function acquire(list,side,id,k){if(state.owner&&state.owner!==id&&byId[state.owner]?.i===side&&!removed.has(state.owner)){receiveFrom(list,side,id,k);return;}const b={...state.ball},ps=shape(b,side,id,k,{[id]:contact(b,id)});if(state.owner&&state.owner!==id&&!removed.has(state.owner))ps[state.owner]={...state.players[state.owner]};add(list,ps,b,id,state.owner&&byId[state.owner]?.i!==side?'Recuperação • '+byId[id].p.name:'Domínio • '+byId[id].p.name,'contact',450);}
 function challenge(list,side,victim,opponent,type,k){const v=state.players[victim],o=state.players[opponent],dx=o.x-v.x,dy=o.y-v.y,angle=Math.hypot(dx,dy)>.01?Math.atan2(dy,dx):0,goal=bound(v.x+Math.cos(angle)*24,v.y+Math.sin(angle)*24),ps=shape(state.ball,side,victim,k,{[victim]:v,[opponent]:goal});const a=byId[victim].p.name,b=byId[opponent].p.name;add(list,ps,state.ball,victim,'Disputa entre '+a+' e '+b,'challenge',700,false,opponent);list.at(-1).challenge={victim,opponent,type,label:type==='injury'?'Choque entre '+a+' e '+b:type==='penalty'?'Falta na área de '+b+' sobre '+a:'Falta de '+b+' em '+a};duelPreview=null;}
 function exitBall(list,side,info,spot,k){
  const toucher=pick(info.lastTouchSide,info.lastTouch,state.ball),origin=state.ball;
  if(state.owner!==toucher.id)acquire(list,info.lastTouchSide,toucher.id,k);
  const ps=shape(spot,info.lastTouchSide,toucher.id,k+.2,{[toucher.id]:state.players[toucher.id]});
  add(list,ps,spot,null,byId[toucher.id].p.name+(info.kind==='corner'?' desvia pela própria linha de fundo':' toca por último; bola sai pela lateral'),'clear',600);
  list.at(-1).boundaryExit={kind:info.kind,lastTouchSide:info.lastTouchSide,lastTouch:toucher.id,awarded:side,goalSide:info.goalSide};
 }
 function boxSetup(list,side,taker,receiver,marker,kind,k,keeperForward=null,routine=null){
  const orient=(depth,y)=>bound(side===0?depth:1000-depth,y),p=state.ball,flank=p.y<275?-1:1;
  if(kind==='cross'){
   // The duel starts during the winger's final stride. Everyone else keeps their role.
   const lane=clamp(state.players[receiver].y,205,345),depth=clamp(attackDepth(state.players[receiver].x,side)+47,862,897);
   const targets={[receiver]:orient(depth,lane),[marker]:orient(depth+25,lane+flank*11)};
   const keeper=team(1-side).find(z=>z.p.pos==='GOL')
   if(keeper){
    const read=ability(keeper.p,'keeper')/100
    targets[keeper.id]=orient(961-29*read,275+clamp((lane-275)*.42+flank*12,-39,39))
   }
   const end=bound(p.x+dir(side)*26,p.y+flank*12);
   const ps=shape(end,side,taker,k,{...targets,[taker]:contact(end,taker)});
   add(list,ps,foot(taker,ps),taker,'Avanço pela ponta • '+byId[taker].p.name,'carry',500);
   list.at(-1).positionReady={kind,targets:{[receiver]:targets[receiver],[marker]:targets[marker]},side,receiver,marker,runners:[receiver],markers:[marker]};
   return;
  }
  const attack=team(side).filter(z=>z.id!==taker&&z.p.pos!=='GOL'),defend=team(1-side).filter(z=>z.p.pos!=='GOL');
  // Fill the remaining lanes with nearby runners and markers. The targets of
  // the actual header and any keeper sent forward stay mandatory.
  const zones=routine==='near'?[[882,212],[865,302],[865,392],[928,350],[931,154]]:[[883,339],[866,239],[866,149],[927,204],[927,404]],positions={[taker]:state.players[taker]},ready={}
  const assign=(pool,first,marking)=>{
   const group=[byId[first]]
   const limit=Math.min(kind==='corner'?5:4,pool.length)
   if(!marking&&keeperForward&&keeperForward!==first)group.push(byId[keeperForward])
   while(group.length<limit){
    const [x,y]=zones[group.length],zone=orient(x,flank<0?y:550-y)
    const cost=z=>{
     const role=SECTOR(z.slot||z.p.pos)
     const preferred=marking?role==='ZAG':role==='ATA'
     return radarDistance(state.players[z.id],zone)-(preferred?64:0)-detailValue(z.p.detail,'jump')*.75
    }
    const next=pool.filter(z=>!group.includes(z)).sort((a,b)=>cost(a)-cost(b))[0]
    if(!next)break
    group.push(next)
   }
   return group
  }
  const runners=assign(attack,receiver,false),marks=assign(defend,marker,true)
  runners.forEach((z,j)=>{const [x,y]=zones[j];positions[z.id]=orient(x,flank<0?y:550-y);ready[z.id]=positions[z.id];});
  marks.forEach((z,j)=>{if(!z)return;const [x,y]=zones[j];positions[z.id]=orient(Math.min(940,x+25),flank<0?y+8:542-y);ready[z.id]=positions[z.id];});
  const keeper=team(1-side).find(z=>z.p.pos==='GOL');if(keeper)positions[keeper.id]=orient(956,275);
  const ps=shape(p,side,taker,k,positions);add(list,ps,p,taker,kind==='corner'?'Escanteio • '+(keeperForward?'goleiro também vai à área':'atacantes e defensores entram na área'):'Cobrança de falta • jogadores se posicionam na área','hold',1000);
  list.at(-1).label+=routine==='near'?' • Desvio no primeiro pau':' • Infiltração no segundo pau';
  list.at(-1).positionReady={targets:ready,kind,side,receiver,marker,runners:runners.map(z=>z.id),markers:marks.map(z=>z.id)};
 }
 function aerial(list,side,e,k,resolve){
  const q=e.delivery,taker=q.taker,receiver=q.receiver,marker=q.marker,winner=e.type==='clearance'?marker:receiver,club=side===0?home.name:away.name;
  if(q.claim){
   const {id,action,drop}=q.claim,ps=clone(state.players),name=byId[id].p.name
   const v=ps[id],gap=radarDistance(v,drop),t=clamp(1-29/Math.max(1,gap),0,1)
   ps[id]=bound(lerpRadar(v.x,drop.x,t),lerpRadar(v.y,drop.y,t))
   add(list,ps,foot(id,ps),id,'Saída de '+name,'cross',Math.max(750,gap*9))
   list.at(-1).claim=q.claim;list.at(-1).diver=id
   if(action==='catch')add(list,clone(ps),foot(id,ps),id,name+' agarra no alto','hold',430)
   else add(list,clone(ps),bound(side?325:675,drop.y<275?100:450),null,name+' soca para longe','clear',700)
   return
  }
  const fixed=Object.fromEntries([receiver,marker,taker].map(id=>[id,state.players[id]]))
  const ps=shape(state.players[winner],side,winner,k+2,fixed),point=foot(winner,ps)
  const goalie=team(1-side).find(z=>z.p.pos==='GOL')
  if(goalie&&!q.missed){
   const from=ps[goalie.id],step=clamp((q.anticipation||0)*115,0,radarDistance(from,point)*.25)
   const f=step/Math.max(1,radarDistance(from,point))
   ps[goalie.id]=bound(lerpRadar(from.x,point.x,f),lerpRadar(from.y,point.y,f))
  }
  if(q.missed){
   const {id,drop}=q.missed
   ps[id]=bound(drop.x-dir(side)*20,drop.y+(drop.y<275?38:-38))
  }
  add(list,ps,point,winner,(q.kind==='corner'?'Escanteio cobrado por ':q.kind==='freeKick'?'Falta levantada por ':'Cruzamento de ')+byId[taker].p.name+' • '+club,'cross',750);
  list.at(-1).aerial={...q,side,winner}
  if(q.missed)list.at(-1).diver=q.missed.id
  if(resolve){
   // Resolve the header from the actual end of the cross, then join both parts for replay.
   if(stream){
    const crossing=list.splice(0);
    phase(crossing,750)
    const landing=settle(),arc=crossing.at(-1)
    // Use sampled distances on descent to adjust the clean contact window.
    if(arc.xyz&&arc.aerial){
     const stride=arc.ids.length*2
     const peaks={}
     const reach=(id,j)=>{
      const offset=j*stride+2*arc.ids.indexOf(id),player=byId[id].p
      const dx=arc.samples[offset]-arc.xyz[j*6],dy=arc.samples[offset+1]-arc.xyz[j*6+1]
      const height=arc.xyz[j*6+2],lift=Math.sin(Math.PI*clamp(.5+(j-arc.samplesCount)*arc.duration/arc.samplesCount/600,0,1))
      if(!peaks[id]||lift>peaks[id].lift)peaks[id]={lift,at:j*arc.duration/arc.samplesCount}
      const high=aerialReach(player.heightCm,detailValue(player.detail,'jump'),lift)
      return Math.max(0,1-Math.hypot(dx,dy)/40)*clamp((high-height+3)/6,0,1)
     }
     let clean=0,pressure=0
     for(let j=1;j<=arc.samplesCount;j++){
      if(arc.xyz[j*6+2]>arc.xyz[j*6-1])continue
      clean=Math.max(clean,reach(receiver,j))
      pressure=Math.max(pressure,reach(marker,j))
     }
     q.jumpPeaks=peaks
     const balanceEdge=(detailValue(byId[receiver].p.detail,'bal')-detailValue(byId[marker].p.detail,'bal'))/240
     q.contactBalance=clamp(clean-pressure+balanceEdge*Math.min(clean,pressure),-1,1)
     q.headerStyle=q.outcome==='clearance'?'defensivo':q.contactBalance>.15&&detailValue(byId[receiver].p.detail,'pow')>=55?'potência':'direcionado'
     if(q.contactBalance<-.33&&['shot','save','goal'].includes(e.type)&&!q.missed){
      q.contested=true
     }
    }
    resolve(landing,e);
    const lead=frames.pop();prepared--;e.crossFrame=lead;
   }else resolve(state,e);
  }
  const finish=clone(state.players),keeper=team(1-side).find(z=>z.p.pos==='GOL'),aim={x:side===0?988:12,y:q.headerStyle==='direcionado'?(state.players[keeper.id].y<275?304:246):275+(e.minute%3-1)*18};
  if(e.openFlight)aim.y=e.aimY
  const controlled=e.type!=='clearance'&&['peito','coxa'].includes(q.control)
  q.finishTouch=e.type==='clearance'?'corte':controlled?'após domínio de '+q.control:'cabeceio direto'
  const strike=controlled?'Chute após domínio de '+q.control+' de ':'Cabeceio de '
  if(controlled){
   add(list,clone(state.players),state.ball,winner,'Domínio de '+q.control,'hold',q.control==='peito'?230:165,true)
   list.at(-1).cushion={height:q.height,control:q.control,ids:[receiver,marker]}
  }
  if(e.type==='clearance'){const target=bound(side===0?610:390,clamp(state.ball.y+(e.minute%2?100:-100),45,505));add(list,finish,target,null,'Corte da defesa • '+byId[marker].p.name+' • '+(side===0?away.name:home.name),'clear',750);}
  else if(e.type==='save'&&keeper){const saved={x:side===0?Math.max(943,Math.min(952,point.x+12)):Math.min(57,Math.max(48,point.x-12)),y:aim.y};finish[keeper.id]=contact(saved,keeper.id);add(list,finish,foot(keeper.id,finish),keeper.id,strike+byId[receiver].p.name+' • defesa de '+keeper.p.name,'shot',750);}
  else{if(e.type==='shot')aim.y=e.minute%2?192:358;if(keeper&&!q.missed)finish[keeper.id]=bound(side===0?951:49,e.openFlight?lerpRadar(state.players[keeper.id].y,aim.y,clamp((e.readTime||0)*1.6,.13,.84)):aim.y+(e.minute%2?35:-35));add(list,finish,aim,null,strike+byId[receiver].p.name,'shot',750);}
  list.at(-1).diver=q.missed?null:keeper?.id;list.at(-1).keeperAction=e.keeperAction
  if(!controlled)list.at(-1).landing=[receiver,marker]
  if(!controlled)list.at(-1).header={style:q.headerStyle||'defensivo',player:winner,kind:q.kind,outcome:e.type,height:q.height};
  if(e.type==='save'&&keeper)add(list,clone(finish),foot(keeper.id,finish),keeper.id,keeper.p.name+(controlled?' segura o chute':' segura o cabeceio'),'hold',360,true);
 }
 function offsideSetup(list,side,passer,receiver,k,plan){
  const orient=(depth,y)=>bound(side===0?depth:1000-depth,y),p=state.ball;
  const defenders=team(1-side),keeper=defenders.find(z=>z.p.pos==='GOL'),out=defenders.filter(z=>z.p.pos!=='GOL');
  const runner=plan?attackDepth(plan.receiver.x*10,side):920,line=plan?plan.line*10:855,positions={[passer]:state.players[passer],[receiver]:orient(runner,plan?plan.receiver.y*5.1+20:230+(k%3)*45)},targets={[receiver]:positions[receiver]};
  if(keeper)positions[keeper.id]=orient(952,275);
  out.forEach(z=>{const v=state.players[z.id],depth=Math.min(line,attackDepth(v.x,side));positions[z.id]=orient(depth,v.y);targets[z.id]=positions[z.id];});
  const ps=shape(p,side,passer,k,positions);add(list,ps,p,passer,'Atacante se movimenta nas costas da defesa','hold',700);list.at(-1).positionReady={targets,kind:'offside',side,receiver,passer,runnerDepth:runner,lineDepth:line};
 }
 // Keep the existing approach paths, but give every active player a legal,
 // distinct destination before releasing a restart. Units are decimetres.
 function prepareRestart(seg,side,penalty){
  const spot=seg.end.ball,taker=seg.end.owner,ps=seg.end.players
  const keeper=penalty&&team(1-side).find(z=>z.p.pos==='GOL')
  const targets={[taker]:contact(spot,taker)}
  if(keeper)targets[keeper.id]={x:side===0?954:46,y:275}
  for(const z of active()){
   if(targets[z.id])continue
   const near=ps[z.id],attack=penalty?side:z.i
   // Leave room for the final approach tolerance and the painted player marker.
   const limit=penalty?750:z.i===side?455:375
   const depth=Math.min(limit,attackDepth(near.x,attack))
   const free=p=>Object.values(targets).every(q=>radarDistance(p,q)>=50)
   let dest=bound(attack?1000-depth:depth,near.y)
   if(!free(dest)){
    let best=Infinity
    for(let x=limit;x>=32;x-=50)for(let y=35;y<=515;y+=40){
     const candidate={x:attack?1000-x:x,y},distance=radarDistance(candidate,near)
     if(distance<best&&free(candidate)){best=distance;dest=candidate}
    }
   }
   targets[z.id]=dest
  }
  Object.assign(ps,targets)
  seg.positionReady={kind:'wall',side,targets,restart:penalty?'penalty':'kickoff'}
 }
 function restart(list,side,k){
  const b={x:500,y:275},id=pick(side,null,b).id,ps=shape(b,side,id,k,{[id]:contact(b,id)},true)
  add(list,ps,b,id,'Reposição no centro • '+(side===0?home.name:away.name),'reset',1100)
  if(currentPlay.type==='goal')prepareRestart(list.at(-1),side,false)
 }
 let shapeIds=[home.formation,away.formation];
 // Time to the loose ball is evaluated on the actual last sample of each path.
 // Bake a sub-action immediately, preserving the four public replay phases.
 function subAction(list){
  phase(list,0)
  const pose=settle(),part=frames.pop(),prior=frames.at(-1)
  prepared--
  prior.segments.push(...part.segments)
  prior.duration+=part.duration
  state={players:clone(pose.players),ball:{...pose.ball},owner:pose.owner}
  return pose
 }
 function secondBall(e,pose){
  let point={...pose.ball}
  const source=frames.at(-1).segments.at(-1),origin=source.cut||source.ballStart||point
  let heading=Math.atan2(point.y-origin.y,point.x-origin.x),lastHit=source.start.owner
  let speed=clamp(radarDistance(origin,point)/Math.max(120,source.duration),.045,.135)
  const order=()=>active().map(z=>{
   const distance=radarDistance(pose.players[z.id],point)
   const recovering=z.p.pos==='GOL'?(frames.at(-1)?.segments.at(-1)?.remaining?.[z.id]||0)/1000:0
   const delay=(100-detailValue(z.p.detail,'react'))*.003+recovering*.46
   const speed=68+ability(z.p,'pace')*.75
   const angle=pose.angles?.[z.id]?.torso
   const bearing=Math.atan2(point.y-pose.players[z.id].y,point.x-pose.players[z.id].x)
   const turn=angle==null?0:(1-Math.cos(angle-bearing))*(.11-.0007*bodies[z.id].agility)
   const time=delay+turn+distance/speed+(z.p.pos==='GOL'&&distance>100?.6:0)
   return {id:z.id,side:z.i,name:z.p.name,time}
  }).sort((a,b)=>a.time-b.time)
  let candidates=order()
  const favorite=candidates[0].id
  let spin=clamp(source.spin||0,-1,1)
  for(let step=0;step<4&&(step<2||e.ricochets)&&candidates[0].time>.13&&speed>.012;step++){
   const ps=clone(pose.players),run=[],chasers=[...new Set([candidates[0],...[0,1].map(i=>candidates.find(c=>c.side===i)),...candidates.slice(1,3)])]
   const ms=clamp(candidates[0].time*320,90,340)
   heading+=spin*speed*ms*.003
   const next=bound(point.x+Math.cos(heading)*speed*ms,point.y+Math.sin(heading)*speed*ms)
   // First leg on the swept path. Stop at contact and reflect the next segment.
   let hit=null,earliest=1
   const dx=next.x-point.x,dy=next.y-point.y,len=dx*dx+dy*dy
   for(const z of active()){
    if(z.id===lastHit||len<1)continue
    const v=ps[z.id],rx=point.x-v.x,ry=point.y-v.y,dot=rx*dx+ry*dy
    const disc=dot*dot-len*(rx*rx+ry*ry-14*14)
    if(dot>=0||disc<0)continue
    const u=Math.max(0,(-dot-Math.sqrt(disc))/len)
    if(u<earliest){earliest=u;hit=z.id}
   }
   if(hit){
    next.x=point.x+dx*earliest;next.y=point.y+dy*earliest
    const normal=Math.atan2(next.y-ps[hit].y,next.x-ps[hit].x)
    const incidence=Math.abs(Math.cos(heading-normal))
    heading=2*normal-heading+Math.PI+spin*(1-incidence)*.22
    speed*=1.17-incidence*.35
    lastHit=hit;spin*=-.52
    ;(e.ricochets??=[]).push(hit)
   }
   speed*=hit?.69:e.conditions?.grass==='molhado'?.69:e.conditions?.grass==='pesado'?.46:.58
   for(const {id} of chasers){
    const p=ps[id],z=byId[id].p
    const stride=Math.max(0,ms-(step?0:(100-detailValue(z.detail,'react'))*1.1))*(.046+ability(z,'pace')*.00066)
    const t=clamp(stride/Math.max(1,radarDistance(p,next)),0,.84)
    ps[id]=bound(lerpRadar(p.x,next.x,t),lerpRadar(p.y,next.y,t))
   }
   state={players:pose.players,ball:point,owner:null}
   add(run,ps,next,null,'Disputa pela sobra','roll',ms,true)
   run[0].chasers=chasers.map(c=>c.id)
   run[0].bounce=clamp(speed*43*(1-.16*Math.abs(spin))*(e.conditions?.grass==='pesado'?.55:e.conditions?.grass==='molhado'?.8:1)*(step?.54:1),0,5)
   spin*=e.conditions?.grass==='pesado'?.35:.67
   pose=subAction(run)
   point={...pose.ball}
   candidates=order()
  }
  const lead=candidates[0],rival=candidates.find(x=>x.side!==lead.side)
  const strength=x=>detailValue(byId[x.id].p.detail,'str')*.0014
  const winner=recoveryWinner(candidates,strength)
  const loose={...winner,point,favorite,contest:[...new Set([lead.id,rival?.id,candidates.slice(1,3).find(x=>x!==rival)?.id,winner.id].filter(Boolean))]}
  e.loose=loose
  e.target={x:point.x/10,y:(point.y-25)/5}
  state={players:clone(pose.players),owner:null,ball:point}
  return loose
 }
 function pursue(list,ball,k){
  const {side,id,point,name,contest}=ball
  const overrides={[id]:contact(point,id)}
  for(const other of contest)if(other!==id)overrides[other]=bound(point.x+dir(side)*22,point.y+12)
  const quick=currentPlay.type==='save'
  const ps=quick?clone(state.players):shape(point,side,id,k,overrides)
  if(quick)ps[id]=overrides[id]
  add(list,ps,point,id,'Segunda bola • '+name,'contact',quick?180:390,quick)
  list.at(-1).contest=contest
 }
 function advance(e,resolve){
  const intervalStart=e.kickoff||e.minute===(e.firstEnd??45)+1
  if(intervalStart||e.restartInfo||currentPlay?.side!==e.side){
   openings.clear();decoys.clear()
  }
  if(intervalStart||e.restartInfo){rotation=null;loss=null}
  else if(currentPlay.side!=null&&currentPlay.side!==e.side&&['passMiss','tackle','dribble','pass','build'].includes(currentPlay.type)){
   loss={side:currentPlay.side,k:e.minute*4,loser:sides[state.owner]===currentPlay.side?state.owner:currentPlay.passer||currentPlay.player}
  }
  if(intervalStart)sightings.clear()
  for(const [id,cue] of openings)if(e.minute-cue.minute>2)openings.delete(id)
  currentPlay=e
  if(intervalStart&&interval&&stream){settle();batch=[];stream=compile(batch)}
  e.formations?.forEach((formation,i)=>{
   if(shapeIds[i]===formation)return;
   shapeIds[i]=formation;
   const starters=specs.filter(z=>z.i===i).map(z=>z.p);
   for(const z of tacticalLineup({...([home,away][i]),formation,players:starters})){
    const member=byId[z.player?.id];if(!member)continue;
    member.slot=z.pos;member.base=screenPos({x:i?100-z.x*.78:z.x*.78,y:z.y});
   }
  });
 if(!frames.length){const side=e.side,id=pick(side,e.passer,state.ball).id;state.players=shape(state.ball,side,id,0,{[id]:contact(state.ball,id)},true);state.owner=id;}
  counterSide=e.counter?e.side:-1;currentMind=e.mind||[home,away].map(mentality);
  if(intervalStart&&interval){
   const id=pick(e.side,e.passer,{x:500,y:275}).id;
   listTail=null;state={players:Object.fromEntries(specs.map(z=>[z.id,{...z.base}])),ball:{x:500,y:275},owner:id};
   state.players=shape(state.ball,e.side,id,0,{[id]:contact(state.ball,id)},true);
  }
  const side=e.side,d=dir(side),k=e.minute*4,shot=['goal','save','shot','post','var','penaltyMiss','block'].includes(e.type),cross=e.type==='cross';let actor=pick(side,e.player,state.ball);const passer=pick(side,e.passer,state.ball),first=state.owner&&byId[state.owner]?.i===side&&!removed.has(state.owner)?byId[state.owner]:pick(side,null,state.ball);
  const delivery=e.delivery,offside=e.type==='offside',physical=['foul','yellow','red','injury'].includes(e.type),duelOpponent=((physical)&&byId[e.other]&&!removed.has(e.other)?e.other:null);duelPreview=duelOpponent?{side,victim:actor.id,opponent:duelOpponent}:null;
  const a=[],club=side===0?home.name:away.name;
  if(e.penaltyKick)add(a,clone(state.players),state.ball,null,'Pênalti confirmado','hold',500,true)
  else if(e.restartInfo?.kind==='corner'&&e.restartInfo.alreadyOut)add(a,clone(state.players),state.ball,null,'Escanteio confirmado','hold',350,true)
  else if(e.followUp&&state.owner===actor.id)add(a,clone(state.players),state.ball,actor.id,'Leitura da sobra','hold',100,true)
  else if(e.strike&&state.owner){
   const p=state.ball,near=attackDepth(p.x,side)
   carry(a,side,state.owner,bound(p.x+d*clamp(905-near,0,34),lerpRadar(p.y,275,.16)),(state.owner===actor.id?'Arma o chute • ':'Levanta a cabeça • ')+byId[state.owner].p.name,k,230)
  }
  else if(['freeKick','indirect','shortFreeKick'].includes(e.restartInfo?.kind)){
   // A tackle can end far from the planned endpoint. Resume at the baked ball.
   const actual=stream&&frames.length?settle().ball:null
   const p=actual&&radarDistance(actual,state.ball)>1?actual:state.ball
   deadBall(a,side,delivery?.taker||passer.id,p,(e.restartInfo.kind==='indirect'?'Tiro livre indireto':'Tiro livre')+' para '+club,k);}
  else if(e.restartInfo?.kind==='goalkick'&&e.restartInfo.alreadyOut){const keeper=team(side).find(z=>z.p.pos==='GOL')||actor;deadBall(a,side,keeper.id,{x:side===0?70:930,y:275},'Tiro de meta para '+club,k);}
  else if(e.restartInfo?.kind==='throw'){const touch=pick(e.restartInfo.lastTouchSide,e.restartInfo.lastTouch,state.ball);if(state.owner!==touch.id)acquire(a,e.restartInfo.lastTouchSide,touch.id,k);else carry(a,e.restartInfo.lastTouchSide,touch.id,state.ball,'Bola disputada junto à lateral',k);}
  else if(state.owner!==first.id)acquire(a,side,first.id,k);else{const p=state.ball;carry(a,side,first.id,bound(p.x+d*18,p.y+Math.sin(k*.71)*12),'Construção • '+first.p.name+' • '+club,k);}
  if(e.counter&&a.length)a[0].label='Contra-ataque • '+club;
  if(!e.counter&&!e.restartInfo&&attackDepth(state.ball.x,side)<365&&e.minute<=90&&e.minute%7===0&&SECTOR(first.slot||first.p.pos)!=='ZAG'){const back=team(side).filter(z=>SECTOR(z.slot||z.p.pos)==='ZAG'&&z.id!==first.id&&radarDistance(state.players[z.id],state.ball)<170).sort((x,y)=>radarDistance(state.players[x.id],state.ball)-radarDistance(state.players[y.id],state.ball))[0];if(back)receiveFrom(a,side,back.id,k+.2);}
  // Bring the victim to the simulated foul zone before contact. The restart stays at contact.
  if(physical&&duelOpponent&&e.type!=='injury'){
   const victim=state.players[actor.id],marker=state.players[duelOpponent]
   const approach=bound(lerpRadar(victim.x,marker.x,.38),lerpRadar(victim.y,marker.y,.38))
   const proposed=approach.x+clamp(e.target.x*10-d*42-approach.x,-58,58)
   const spot=bound(proposed,approach.y+clamp(25+e.target.y*5-approach.y,-44,44))
   if(state.owner!==actor.id){
    // Track the intended receiver while the pass travels. Stay goal side,
    // outside tackling distance until the duel itself. No dead-ball encroachment.
    const receiver=contact(spot,actor.id)
    const shade=bound(spot.x+d*24,spot.y+clamp((marker.y-spot.y)*.25,-16,16))
    const ps=shape(spot,side,actor.id,k+.5,{[actor.id]:receiver,[duelOpponent]:shade});
    add(a,ps,foot(actor.id,ps),actor.id,'Passe para '+actor.p.name+' • '+club,'pass',650);
    a.at(-1).positionReady={kind:'support',side,receiver:actor.id,targets:{[actor.id]:ps[actor.id]}};
   }
  }else if(!e.restartInfo&&(offside||duelOpponent||e.assist||e.setupPass||e.type==='pass'||e.type==='passMiss'))receiveFrom(a,side,duelOpponent?actor.id:passer.id,k+.5);
  // Resolve each construction phase before committing the next event.
  // Resolve each release against the last baked coordinates. A blocked route
  // can be played through a free teammate before resuming the intended move.
  const failsTouch=(seg,pose)=>{
   const id=seg.end.owner,player=byId[id]?.p
   if(!player||seg.cut||!['pass','cross'].includes(seg.kind)||seg.offside)return false
   const pressure=clamp(1-Math.min(...team(1-side).map(z=>radarDistance(pose.players[z.id],pose.ball)))/80,0,1)
   const speed=radarDistance(seg.ballStart,pose.ball)/seg.duration
   const angle=pose.angles?.[id],look=Math.atan2(seg.ballStart.y-pose.ball.y,seg.ballStart.x-pose.ball.x)
   const blind=angle?(1-Math.cos(angle.head-look))*.5:0
   seg.control=seg.control||'pé'
   const cushion=detailValue(player.detail,seg.control==='cabeça'?'jump':seg.control==='peito'?'bal':seg.control==='coxa'?'agi':'control')
   const twist=angle?(1-Math.cos(angle.torso-look))*.5:0
   const loss=(twist+(1-legSkill(player,Math.sin(look)>0))*.32)*(1-detailValue(player.detail,'bal')/115)*pressure
   seg.imbalance=loss
   const run=radarDistance(seg.start.players[id],pose.players[id])/Math.max(1,seg.duration)
   const sprint=clamp((run-.055)/.065,0,1)
   const weak=seg.control==='pé'?1-legSkill(player,(Math.sin(look)>0)!==!!side):0
   const risk=clamp(weak*(.018+sprint*.08+pressure*.04)+sprint*(1-cushion/110)*(.055+.035*blind)+loss*.105+.015+(65-cushion)*.00045+speed*.18+blind*.025+pressure*.075-ability(player,'dribble')*.00087+(seg.kind==='cross'?.06:0),.006,.22)*LIVE.flow.touch
   return Math.random()<risk
  }
  // The first touch after a steal is contestable. A retreating fullback
  // and the nearest midfielder take different jobs instead of freezing.
  const challengeTurnover=(winner,j)=>{
   if(!stream||e.restartInfo||!winner||sides[winner]===side||byId[winner]?.p.pos==='GOL'||e.counterTackle)return false
   const pose=settle()
   if(pose.owner!==winner)return false
   const runner=byId[winner],start=pose.ball
   const reach=z=>radarDistance(pose.players[z.id],start)/(64+ability(z.p,'pace')*.72)+.003*(100-bodies[z.id].react)
   const pursuers=team(side).filter(z=>z.p.pos!=='GOL'&&!tactics[side]?.booked?.includes(z.id)&&reach(z)<1.25)
    .sort((a,b)=>reach(a)-reach(b))
   if(!pursuers.length)return false
   const lastCarrier=[e.passer,e.player].find(id=>sides[id]===side&&pose.players[id])
   loss={side,k:k+j,loser:lastCarrier}
   state={players:clone(pose.players),ball:{...start},owner:winner}
   const lead=pursuers[0],v=pose.players[lead.id],sign=Math.sign(start.y-v.y)||1
   const escape=bound(start.x-d*32,start.y+sign*clamp((ability(runner.p,'dribble')-30)*.41,6,25))
   const chase=[]
   carry(chase,1-side,winner,escape,'Pressão de '+lead.p.name+' • saída de '+runner.p.name,k+j,610)
   const move=chase[0]
   move.duelRun=true;move.shield=bodies[winner].balance>55;move.containOnly=tactics[side]?.booked
   // Intercept in front of the dribbler's next stride, not behind the ball.
   const approach=clamp((v.x-start.x)*d/68,-1,1)
   move.end.players[lead.id]=bound(escape.x-d*(9-approach*7),escape.y-sign*5)
   if(pursuers[1]){
 const second=pursuers[1],other=pose.players[second.id]
 const flank=['LD','LE'].includes(second.slot||second.p.pos)
 const lane=flank?10:16
 const closest=Math.sign(other.y-escape.y)||sign
 const support=closest===sign?sign:Math.abs(other.y-escape.y)>40?closest:sign
 move.end.players[second.id]=bound(escape.x-d*(flank?17:23),escape.y+support*lane)
}
   phase(chase,LIVE_PHASE_MS[j])
   const end=settle()
   state={players:clone(end.players),ball:{...end.ball},owner:end.owner}
   if(move.bootHit){
    const id=move.bootHit.id,touch=[]
    acquire(touch,side,id,k+j+.4)
    subAction(touch)
    e.counterTackle=id
    e.text+=' '+byId[id].p.name+' retoma na pressão.'
    loss=null
   }
   return true
  }
  const checkBuild=(list,index,append=false)=>{
   if(!stream||!list.some(q=>q.kind==='pass')){
    if(append)subAction(list);else phase(list,e.followUp||e.strike?0:LIVE_PHASE_MS[index])
    return false
   }
   const planned=state
   let first=!append,pose,hit,spill=false
   const bake=part=>{
    if(first){phase(part,0);pose=settle();first=false}
    else pose=subAction(part)
    state={players:clone(pose.players),ball:{...pose.ball},owner:pose.owner}
   }
   const release=seg=>{
    seg.intermediate=true
    seg.reach=Object.fromEntries(team(1-side).map(z=>[z.id,(6+defensiveAbility(z.p)*.055)*LIVE.flow.reach]));seg.extend=LIVE.flow.extend
    bake([seg])
    if(seg.cut){hit=seg;return}
    if(failsTouch(seg,pose)){
     hit=seg;spill=true
     const a=[],p=pose.ball
     add(a,clone(pose.players),bound(p.x+d*34,p.y+(p.y<275?21:-21)),null,'Domínio escapou','clear',220,true)
     bake(a)
    }
   }
   for(const seg of list){
    if(seg.kind!=='pass'||sides[seg.start.owner]!==side){bake([seg]);continue}
    const live=pose||(!first||frames.length&&e.minute!==46?settle():seg.start)
    const origin=live.ball,to=seg.end.owner,from=seg.start.owner,goal=live.players[to]
    const opponents=team(1-side).map(z=>live.players[z.id])
    const direct=lane(origin,goal,opponents)
    seg.reviewed=true
    if(!append&&(e.minute<=90||list.length<3)&&!seg.through&&!e.restartInfo&&live.owner===from&&direct.gap<27&&radarDistance(goal,origin)>125){
     const options=team(side).filter(z=>z.id!==to&&z.id!==from&&z.p.pos!=='GOL').map(z=>{
      const v=live.players[z.id],path=radarDistance(origin,v)+radarDistance(v,goal)
      const gap=Math.min(lane(origin,v,opponents).gap,lane(v,goal,opponents).gap)
      return {z,v,score:gap-.15*(path-radarDistance(origin,goal))}
     }).sort((a,b)=>b.score-a.score)
     const alt=options[0]
     if(alt&&alt.score>direct.gap+12){
      state={players:clone(live.players),ball:origin,owner:from}
      const relay=[]
      pass(relay,side,alt.z.id,alt.v,'Apoio livre',k+.2)
      relay[0].redirect=true
      release(relay[0])
      if(hit)break
      // Read the field again after the first touch. Allow one extra link only.
      const defenders=team(1-side).map(z=>state.players[z.id])
      const finish=state.players[to],start=state.ball
      const window=lane(start,finish,defenders)
      const line=Math.max(500,attackDepth(start.x,side),defenders.map(v=>attackDepth(v.x,side)).sort((a,b)=>b-a)[1]??500)
      if(e.minute<=90&&list.length<3&&window.gap<32&&radarDistance(start,finish)>95){
       const links=team(side).filter(z=>z.p.pos!=='GOL'&&![from,to,alt.z.id].includes(z.id)).map(z=>{
        const v=state.players[z.id],dist=radarDistance(start,v),remaining=radarDistance(v,finish)
        const receive=lane(start,v,defenders),exit=lane(v,finish,defenders)
        const safety=Math.min(receive.gap,receive.space,exit.gap)
        const cost=dist+remaining-radarDistance(start,finish)
        return {z,v,dist,remaining,score:safety-cost*.12}
       }).filter(x=>x.dist>44&&x.dist<245&&x.remaining>42&&attackDepth(x.v.x,side)<=line&&x.score>Math.max(20,window.gap+9)&&x.remaining<radarDistance(start,finish))
       const link=links.sort((a,b)=>b.score-a.score)[0]
       if(link){
        const extra=[]
        pass(extra,side,link.z.id,link.v,'Terceiro homem',k+.3)
        extra[0].supportSwitch={from:alt.z.id,intended:to}
        release(extra[0])
        if(hit)break
       }
      }
      const supplier=byId[state.owner]
      const onward=[]
      pass(onward,side,to,state.players[to],'Continuação',k+.4)
      if(e.assist&&to===e.player){e.assist=supplier.id;e.passer=supplier.id;e.passerName=supplier.p.name}
      release(onward[0])
      if(hit)break
      continue
     }
    }
    release(seg)
    if(hit)break
   }
   if(!hit){state={...planned,players:clone(pose.players),ball:pose.ball,owner:pose.owner};return false}
   const {id,deflected,x,y}=hit.cut||{id:hit.end.owner,deflected:true,...pose.ball}
   e.type='passMiss';e.other=spill?null:id;e.interception=spill?null:deflected?'deflection':'control'
   e.badTouch=spill
   e.passer=hit.start.owner;e.passerName=byId[e.passer].p.name
   e.target={x:x/10,y:(y-25)/5}
   e.text=hit.label=spill?byId[id].p.name+' não domina o passe.':byId[id].p.name+(deflected?' desvia o passe de ':' intercepta o passe de ')+e.passerName+'.'
   e.assist=null;e.delivery=null;e.loose=null;duelPreview=null
   const race=deflected?secondBall(e,pose):null
   if(race)e.text+=' '+race.name+' ganha a sobra.'
   const winner=race?.id||id,winningSide=sides[winner]
   for(let j=index+1;j<4;j++){
    const tail=[]
    if(!race&&j===index+1&&challengeTurnover(winner,j))continue
    if(e.counterTackle)carry(tail,side,e.counterTackle,bound(state.ball.x+d*18,state.ball.y),'Saída da pressão',k+j)
    else if(race&&!state.owner)pursue(tail,race,k+j)
    else carry(tail,winningSide,winner,bound(state.ball.x+dir(winningSide)*22,state.ball.y),'Recuperação • '+byId[winner].p.name,k+j)
    phase(tail,LIVE_PHASE_MS[j])
   }
   return true
  }
  if(checkBuild(a,0))return
  const b=[],old=state.ball,depth=attackDepth(old.x,side),y=shot?275+(e.minute%3-1)*48:cross?(old.y<275?100:450):clamp(old.y+((e.to?.y??50)-50)*1.1,50,500);
  if(e.followUp&&state.owner===actor.id)add(b,clone(state.players),state.ball,actor.id,'Ajuste para bater','hold',115,true)
  else if(e.directFreeKick){
   const spot=state.ball,ps=shape(spot,side,actor.id,k+1,{[actor.id]:state.players[actor.id]});
   const wall=team(1-side).filter(z=>z.p.pos!=='GOL').sort((a,b)=>radarDistance(ps[a.id],spot)-radarDistance(ps[b.id],spot)).slice(0,4);
   wall.sort((a,b)=>attackDepth(ps[a.id].x,side)-attackDepth(ps[b.id].x,side))
   const low=wall.length===4?wall.pop():null
   wall.sort((a,b)=>ps[a.id].y-ps[b.id].y)
   e.wall={standing:wall.map(z=>z.id),low:low?.id}
   if(low)ps[low.id]=bound(spot.x+d*126,spot.y+(275-spot.y)*.32)
   wall.forEach((z,i)=>{ps[z.id]=bound(spot.x+d*85,spot.y+(275-spot.y)*.32+(i-1)*43)});
   const runners=team(side).filter(z=>z.id!==actor.id&&SECTOR(z.p.pos)==='ATA').sort((a,b)=>ps[a.id].y-ps[b.id].y).slice(0,2)
   runners.forEach((z,i)=>{ps[z.id]=bound(side?145:855,190+i*170)})
   add(b,ps,spot,actor.id,'Barreira em posição • '+actor.p.name+' prepara a cobrança','hold',1550)
   const targets=Object.fromEntries([...wall,...(low?[low]:[]),...runners].map(z=>[z.id,ps[z.id]]))
   b.at(-1).positionReady={kind:'wall',side,targets}
  }else if(delivery){if(delivery.kind==='corner'){// Keep the attack on the side of the actual deflection.
   const y=e.restartInfo.exit.y<50?90:460
   if(!e.restartInfo.alreadyOut){
   const wing=nearest(team(side).filter(z=>z.p.pos!=='GOL'),{x:side?180:820,y})
   const runner=state.owner&&sides[state.owner]===side&&attackDepth(state.ball.x,side)>695?state.owner:wing.id
   receiveFrom(b,side,runner,k+.8)
   forward(b,side,runner,796,y,k+1)
   e.restartInfo.lastTouch=nearest(team(1-side).filter(z=>z.p.pos!=='GOL'),state.ball).id
   exitBall(b,side,e.restartInfo,{x:side===0?988:12,y:e.restartInfo.exit?.y<50?90:460},k+1.2)}
   deadBall(b,side,delivery.taker,{x:side===0?968:32,y:e.restartInfo.exit?.y<50?25:525},'Escanteio para '+club,k+1.4);}else if(delivery.kind!=='freeKick'){receiveFrom(b,side,delivery.taker,k+1);forward(b,side,delivery.taker,790,e.minute%2?66:484,k+1.1);}
   if(delivery.kind==='corner'&&delivery.routine==='near'&&!delivery.keeperForward){
    const corner=state.ball,short=nearest(team(side).filter(z=>z.id!==delivery.taker&&z.id!==delivery.receiver&&z.p.pos!=='GOL'),corner)
    if(short&&radarDistance(state.players[short.id],corner)<205){
     const target=bound(corner.x-d*73,corner.y+(corner.y<275?42:-42))
     const ps=clone(state.players);ps[short.id]=contact(target,short.id)
     add(b,ps,target,short.id,'Escanteio curto • '+short.p.name,'pass',520)
     b.at(-1).shortCorner=true
     pass(b,side,delivery.taker,bound(corner.x-d*37,target.y),'Devolução ensaiada',k+1.45)
     delivery.short=true
    }
   }
   boxSetup(b,side,delivery.taker,delivery.receiver,delivery.marker,delivery.kind,k+1.5,delivery.keeperForward,delivery.routine);}
  else if(e.restartInfo?.kind==='shortFreeKick'){
    const p=state.ball,depth=attackDepth(p.x,side)
    const advance=clamp((825-depth)*.5,4,102)
    const defenders=team(1-side).map(z=>state.players[z.id])
    const candidates=[64,-64,110,-110].map(dy=>bound(p.x+d*advance,p.y+dy))
    const score=q=>{
     const path=lane(p,q,defenders)
     return Math.min(path.gap,48)+.52*Math.min(path.space,90)-.12*radarDistance(q,state.players[actor.id])-.09*Math.abs(q.y-275)
    }
    const target=candidates.filter(q=>Math.abs(q.y-p.y)>40).sort((a,b)=>score(b)-score(a))[0]
    const ps=shape(p,side,passer.id,k+1,{[passer.id]:state.players[passer.id],[actor.id]:contact(target,actor.id)});
    // A depth run, a return pass and a wide outlet. Keep the centre backs in reserve.
    const pool=team(side).filter(z=>z.id!==actor.id&&z.id!==passer.id&&z.p.pos!=='GOL')
    const guards=team(1-side).filter(z=>z.p.pos!=='GOL')
    // Assign the nearest defender to the receiver before matching secondary runs.
    const receive=ps[actor.id]
    const ring=Array.from({length:16},(_,i)=>{
     const angle=(i-8)*Math.PI/8
     return bound(receive.x+d*28*Math.cos(angle),receive.y+28*Math.sin(angle))
    }).filter(v=>radarDistance(v,p)>94)
    const screen=ring.sort((a,b)=>(b.x-a.x)*d+.2*(Math.abs(a.y-275)-Math.abs(b.y-275)))[0]||bound(p.x+d*96,p.y)
    const tracker=nearest(guards,screen)
    if(tracker&&radarDistance(screen,p)>92){
     guards.splice(guards.indexOf(tracker),1)
     const from=state.players[tracker.id],step=Math.min(1,118/Math.max(1,radarDistance(from,screen)))
     const dest=bound(lerpRadar(from.x,screen.x,step),lerpRadar(from.y,screen.y,step))
     if(radarDistance(dest,p)>92)ps[tracker.id]=dest
    }
    const sign=p.y<275?1:-1,options=[]
    const line=team(1-side).map(z=>attackDepth(state.players[z.id].x,side)).sort((a,b)=>b-a)[1]
    for(const [dx,dy] of [[-76,88],[136,-94],[48,179]]){
     const x=Math.min(Math.max(depth,500,line-10),depth+dx)
     const y=clamp(p.y+sign*dy,50,500)
     const baseY=Math.abs(y-p.y)<40?p.y+sign*142:y
     const choices=[0,-38,38].map(shift=>bound(side?1000-x:x,baseY+shift))
     const openness=q=>{
      const path=lane(p,q,defenders)
      const separation=Math.min(105,radarDistance(target,q),...options.map(id=>radarDistance(q,ps[id])))
      return Math.min(70,path.gap)+Math.min(90,path.space)+separation*.72-Math.abs(q.y-baseY)*.22
     }
     const zone=choices.sort((a,b)=>openness(b)-openness(a))[0]
     const cost=z=>radarDistance(state.players[z.id],zone)+(dx>0&&SECTOR(z.slot||z.p.pos)==='ZAG'?170:0)
     pool.sort((u,v)=>cost(u)-cost(v))
     const runner=pool.shift()
     if(!runner)break
     const from=state.players[runner.id],weight=Math.min(1,105/Math.max(1,radarDistance(from,zone)))
     const goal=bound(lerpRadar(from.x,zone.x,weight),lerpRadar(from.y,zone.y,weight))
     ps[runner.id]=goal;options.push(runner.id)
     const guard=nearest(guards,goal)
     if(guard){
      guards.splice(guards.indexOf(guard),1)
      const v=state.players[guard.id],mark=bound(goal.x+d*39,goal.y+(275-goal.y)*.13)
      if(radarDistance(mark,p)>90&&radarDistance(mark,v)<180)ps[guard.id]=mark
     }
    }
    spreadRadar(ps,active().map(z=>z.id),sides,[actor.id,passer.id,...(tracker?[tracker.id]:[])],49,8)
    add(b,ps,p,passer.id,'Opções de passe • '+actor.p.name+' se aproxima','hold',850,true);
    b.at(-1).positionReady={kind:'support',side,receiver:actor.id,options,targets:{[actor.id]:ps[actor.id]}};
  }
  else if(e.restartInfo?.kind==='indirect'){const p=state.ball;carry(b,side,passer.id,p,'Preparação do tiro livre • '+club,k+1,450);}
  else if(offside){const p=state.ball,runner=e.offsidePlan?attackDepth(e.offsidePlan.receiver.x*10,side):920,limit=Math.min(770,runner-65);if(attackDepth(p.x,side)>limit){const dest=bound(side===0?limit-20:1020-limit,p.y),ps=shape(dest,side,passer.id,k+1,{[passer.id]:contact(dest,passer.id)});add(b,ps,foot(passer.id,ps),passer.id,'Meia recua para procurar uma linha de passe','carry',650);b.at(-1).allowRetreat=true;}offsideSetup(b,side,passer.id,actor.id,k+1.5,e.offsidePlan);}
  else if(e.penaltyKick){deadBall(b,side,actor.id,{x:side===0?875:125,y:275},'Pênalti para '+club,k+1.5)
   prepareRestart(b.at(-1),side,true)
  }
  else if(physical&&duelOpponent){const p=state.ball;carry(b,side,actor.id,bound(p.x+d*18,p.y+clamp(y-p.y,-12,12)),'Disputa pela bola • '+actor.p.name+' • '+club,k+1,650);}
  else if(e.type==='pass'||e.type==='passMiss'){
   const start=state.ball,finish=state.players[actor.id]
   const foes=team(1-side).map(q=>state.players[q.id])
   const options=team(side).filter(z=>z.id!==passer.id&&z.id!==actor.id&&z.p.pos!=='GOL').map(z=>{
    const v=state.players[z.id],a=radarDistance(start,v),b=radarDistance(v,finish)
    return {z,v,a,b,space:Math.min(lane(start,v,foes).gap,lane(v,finish,foes).gap)}
   }).filter(x=>x.a>46&&x.a<180&&x.b<220&&x.space>24).sort((a,b)=>b.space-a.space)
   // In added time only take a third-man detour if it opens a blocked lane.
   const directLane=lane(start,finish,foes)
   const pressure=Math.min(...foes.map(v=>radarDistance(start,v)))
   const direct=radarDistance(start,finish)
   const link=e.minute<=90?options.filter(o=>o.a+o.b<direct+155).sort((u,v)=>
    (v.space-u.space)-.18*(v.a+v.b-u.a-u.b)+.16*(ability(v.z.p,'pass')-ability(u.z.p,'pass')))[0]:options.find(v=>directLane.gap<25&&v.space>directLane.gap+12&&v.a+v.b<radarDistance(start,finish)+98)
   if(e.type==='pass'&&passer.p.pos==='VOL'&&state.owner===passer.id&&!e.restartInfo&&direct<225&&directLane.gap>20&&directLane.space>26){
    // Protect the receiving angle. The supporting player leaves the marker's shadow
    // while the pivot sets the ball under the standing foot.
    const support=clone(state.players)
    const lean=Math.sign(finish.y-start.y)||1
    support[actor.id]=bound(finish.x-d*8,finish.y+lean*12)
    add(b,support,state.ball,passer.id,'Passe de primeira • '+passer.p.name,'hold',180,true)
   }else if(link&&e.type==='pass'&&!e.restartInfo&&state.owner===passer.id&&ability(passer.p,'pass')>45&&(link.space>directLane.gap+6||pressure<70&&link.space>28||e.intent==='escape'&&link.space>directLane.gap-4)){
    const wall=bound(start.x+d*72,start.y+(link.v.y<start.y?36:-36))
    const triangle=direct>135||lane(link.v,wall,foes).gap<23||lane(wall,finish,foes).gap<20||lane(start,wall,foes).space<38
    e.combo=triangle?'Triangulação':'Tabela'
    pass(b,side,link.z.id,link.v,e.combo,k+.6)
    b.at(-1).label=e.combo+' • '+link.z.p.name
    if(triangle){e.passer=link.z.id;e.passerName=link.z.p.name}
    else pass(b,side,passer.id,wall,'Devolução',k+.9)
   }else{
   const p=state.ball;carry(b,side,passer.id,bound(p.x+d*16,p.y+Math.sin(k)*10),({switch:'Inversão',reset:'Apoio atrás',run:'Ataque ao espaço',escape:'Saída da pressão'}[e.intent]||'Condução')+' • '+passer.p.name+' • '+club,k+1,450);}}
  else if(e.type==='throw'){const p=state.ball;exitBall(b,side,e.restartInfo,{x:clamp(p.x,45,955),y:e.restartInfo.exit?.y<0?10:540},k+1);deadBall(b,side,actor.id,{x:clamp(p.x,45,955),y:e.restartInfo.exit?.y<0?25:525},'Lateral para '+club,k+1.3);}
  else if(e.type==='goalkick'){const keeper=team(side).find(z=>z.p.pos==='GOL')||actor;const p=state.ball;carry(b,side,keeper.id,p,'Goleiro prepara o tiro de meta • '+club,k+1,450);}
  else{
   if((shot||cross)&&depth<470&&actor.id!==passer.id&&!e.assist&&!e.setupPass){const option=team(side).filter(z=>z.id!==state.owner&&z.id!==actor.id&&z.p.pos!=='GOL').map(z=>({z,v:state.players[z.id]})).filter(({v})=>attackDepth(v.x,side)>depth+40&&radarDistance(v,old)<290).sort((a,b)=>Math.abs(attackDepth(a.v.x,side)-Math.min(depth+130,550))-Math.abs(attackDepth(b.v.x,side)-Math.min(depth+130,550)))[0];if(option)receiveFrom(b,side,option.z.id,k+.8);}
   if((e.assist||e.setupPass)&&actor.id!==passer.id){receiveFrom(b,side,passer.id,k+.9);const receiverDepth=attackDepth(state.players[actor.id].x,side);if(receiverDepth<590&&attackDepth(state.ball.x,side)<590)forward(b,side,passer.id,Math.min(600,receiverDepth+95),y,k+1);}
   if(!e.throughBall||!through(b,side,actor.id,k+1.2))receiveFrom(b,side,actor.id,k+1.2,!!(e.assist||e.setupPass));
   if(shot||cross)forward(b,side,actor.id,shot?e.strike?0:Math.max(Math.min(lerpRadar(LIVE.carry.min,LIVE.carry.max,Math.random()**LIVE.carry.early),attackDepth(state.ball.x,side)+LIVE.carry.step),Math.min(LIVE.carry.max,attackDepth(state.ball.x,side)+20)):Math.max(690,Math.min(845,attackDepth(state.ball.x,side)+45)),y,k+1.4);
   else{const p=state.ball;carry(b,side,actor.id,bound(p.x+d*38,p.y+clamp(y-p.y,-45,45)),'Condução • '+actor.p.name+' • '+club,k+1.4,450);}
  }if(!b.length)add(b,clone(state.players),state.ball,state.owner,'Prepara o chute • '+actor.p.name,'hold',390,true);if(checkBuild(b,1))return
  const c=[];
  if(resolve&&stream&&shot&&!e.followUp&&!delivery&&!e.directFreeKick&&!e.penaltyKick){
   const pose=settle(),ball=pose.ball,gk=team(1-side).find(z=>z.p.pos==='GOL')
   const gloves=pose.players[gk.id],distance=radarDistance(ball,gloves)
   const rivals=team(1-side).map(z=>pose.players[z.id])
   // A blocked shooting lane can still become a safe backward pass.
   const depth=attackDepth(ball.x,side)
   const closed=lane(ball,{x:side?25:975,y:275},rivals).gap<13
   const outlet=pose.owner===actor.id&&closed&&depth>600&&depth<830&&team(side)
    .filter(z=>z!==actor&&z.p.pos!=='GOL').map(z=>{
     const v=pose.players[z.id],back=depth-attackDepth(v.x,side),path=lane(ball,v,rivals)
     return {z,v,back,path,dist:radarDistance(ball,v)}
    }).filter(o=>o.back>18&&o.back<120&&o.dist<185&&o.path.space>52&&o.path.gap>24&&seesLane(actor.p,pose.angles?.[actor.id]?.head,o.v.x-ball.x,o.v.y-ball.y,true))
    .sort((a,b)=>b.path.space-a.path.space)[0]
   if(outlet){
    state={players:clone(pose.players),ball,owner:actor.id}
    e.duelChoice='recuo';e.type='pass';e.passer=actor.id;e.passerName=actor.p.name
    e.player=outlet.z.id;e.assist=null;e.other=null;e.loose=null
    actor=outlet.z
    pass(c,side,actor.id,outlet.v,'Sem ângulo • recuo para '+actor.p.name,k+2)
    e.target={x:outlet.v.x/10,y:(outlet.v.y-25)/5}
   }else if(pose.owner===actor.id&&distance<210&&depth>715){
    const line=Math.max(attackDepth(ball.x,side),rivals.map(v=>attackDepth(v.x,side)).sort((a,b)=>b-a)[1])
    const angle=Math.abs(ball.y-275)
    const free=team(side).filter(z=>z!==actor&&z.p.pos!=='GOL'&&z.p.pos!=='ZAG'&&seesLane(actor.p,pose.angles?.[actor.id]?.head,pose.players[z.id].x-ball.x,pose.players[z.id].y-ball.y,true)).map(z=>{
     const v=pose.players[z.id],depth=attackDepth(v.x,side),open=lane(ball,v,rivals)
     return {z,v,depth,open,score:depth-Math.abs(v.y-275)*.54+Math.min(70,open.space)*.6+ability(z.p,'finish')*.3}
    }).filter(x=>x.depth<=line&&x.depth>680&&x.open.gap>18&&x.open.space>37&&radarDistance(ball,x.v)<225).sort((a,b)=>b.score-a.score)[0]
    const extra=[]
    state={players:clone(pose.players),ball,owner:actor.id}
    e.duelChoice='chute'
    if(free&&free.score>attackDepth(ball.x,side)-angle*.62+SEAM.square+(distance>130?20:0)){
     e.duelChoice='passe'
     pass(extra,side,free.z.id,free.v,'Passe para o companheiro livre',k+1.7)
     if(checkBuild(extra,1,true))return
     e.square=true;e.passer=actor.id;e.passerName=actor.p.name;e.assist=actor.id
     actor=free.z;e.player=actor.id
    }else if(distance<113&&ability(actor.p,'dribble')+detailValue(actor.p.detail,'agi')*.5>ability(gk.p,'keeper')+18){
     const dest=bound(ball.x+d*32,ball.y+(ball.y<gloves.y?-52:52))
     if(lane(ball,dest,rivals).gap>18){
      e.duelChoice='contorno'
      carry(extra,side,actor.id,dest,'Tenta contornar o goleiro',k+1.8,460)
      subAction(extra)
     }
    }
   }
  }
  if(e.penaltyKick&&resolve){
   const keeper=team(1-side).find(z=>z.p.pos==='GOL'),pose=settle(),ps=clone(pose.players)
   state={players:pose.players,ball:pose.ball,owner:pose.owner}
   ps[keeper.id].y+=(e.penaltyPlan.diveY-ps[keeper.id].y)*.36
   add(c,ps,state.ball,actor.id,'Goleiro antecipa o lado','hold',220,true)
   subAction(c.splice(0))
  }
  if(resolve&&!delivery&&e.duelChoice!=='recuo'){
   const release=settle(),feed=frames.at(-1).segments.findLast(s=>s.kind==='pass')
   e.finalPass=feed&&feed.end.owner===actor.id&&feed.start.owner!==actor.id?feed.start.owner:null
   resolve(release,e)
  }
  if(delivery){
   if(resolve)resolve(settle(),e,true)
   aerial(c,side,e,k+2,e.type==='clearance'?null:resolve)
  }
  else if(e.duelChoice==='recuo'){/* Pass already queued for contact checks. */}
  else if(offside){const ps=clone(state.players);add(c,ps,foot(actor.id,ps),actor.id,'Passe em profundidade de '+passer.p.name,'pass',700);c.at(-1).offside={receiver:actor.id,passer:passer.id,side};}
  else if(e.restartInfo?.kind==='shortFreeKick'){
   const ps=shape(state.players[actor.id],side,actor.id,k+2,{[actor.id]:state.players[actor.id]});
   // After the kick the marker can close the ball. Keep the outlets moving.
   const receive=foot(actor.id,ps)
   // Step beyond the first line while the kicker offers a short return.
   const kick=state.players[passer.id]
   ps[passer.id]=bound(kick.x+d*29,kick.y+(kick.y<receive.y?-24:24))
   for(const q of team(side)){
    if(q===actor||q===passer||q.p.pos==='GOL'||SECTOR(q.slot||q.p.pos)==='ZAG')continue
    const from=state.players[q.id]
    if(radarDistance(from,ps[q.id])<30)ps[q.id]=bound(from.x+d*27,from.y+(from.y<275?20:-20))
   }
   const close=bound(receive.x+d*22,receive.y+(275-receive.y)*.08)
   const real=stream?settle().players:state.players
   const marker=team(1-side).filter(z=>z.p.pos!=='GOL').sort((a,b)=>radarDistance(real[a.id],close)-radarDistance(real[b.id],close))[0]
   if(marker){
    // Compensate for drift between the plan and the compiled run.
    const start=state.players[marker.id],v=real[marker.id]
    ps[marker.id]=bound(close.x+clamp(start.x-v.x,-30,30),close.y+clamp(start.y-v.y,-30,30))
   }
   for(const id of b.at(-1)?.positionReady?.options||[]){
    const from=state.players[id],sideStep=from.y<receive.y?-1:1
    ps[id]=bound(lerpRadar(from.x,ps[id].x,.53),from.y+sideStep*(Math.abs(from.y-receive.y)<70?26:12))
   }
   add(c,ps,receive,actor.id,'Falta curta • '+passer.p.name+' para '+actor.p.name,'pass',550);
   c.at(-1).shortRestart=true;
   if(marker)c.at(-1).chasers=[marker.id]
  }
  else if(e.restartInfo?.kind==='indirect'){receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Tiro livre cobrado • '+club,k+2,450);}
  else if(e.type==='pass'){
   if(stream&&!e.restartInfo&&state.owner&&sides[state.owner]===side&&state.owner!==actor.id){
    const pose=settle(),opponents=team(1-side).map(z=>pose.players[z.id]),start=pose.ball
    const off=Math.max(500,attackDepth(start.x,side),opponents.map(v=>attackDepth(v.x,side)).sort((a,b)=>b-a)[1]||500)
    
    const passerNow=byId[pose.owner]?.p
    const inSight=v=>lane(start,v,opponents).gap>8&&seesLane(passerNow,pose.angles?.[pose.owner]?.head,v.x-start.x,v.y-start.y)
    const recallLane=z=>{
     const key=JSON.stringify([pose.owner,z.id]),v=pose.players[z.id]
     if(inSight(v)){sightings.set(key,{...v,minute:e.minute,firstEnd:e.firstEnd});return v}
     const old=sightings.get(key)
     // Do not carry a sighting across half-time. A stale lane is less reliable.
     if(old&&(old.minute<=(old.firstEnd??45))===(e.minute<=(e.firstEnd??45))&&e.minute-old.minute<=2){
      e.remembered=true
      return {...old,uncertainty:(e.minute-old.minute+.25)**1.4*(15-detailValue(passerNow.detail,'vis')*.09)}
     }
    }
    if(pose.owner===state.owner&&passerNow){
     e.rechecked=true
     const cue=openings.get(actor.id),direct=pose.players[actor.id]
     const channel=lane(start,direct,opponents)
     const legal=attackDepth(direct.x,side)<=off&&inSight(direct)&&channel.space>32
     const committed=cue?.side===side&&legal
     const planned=legal&&actor.id===e.plannedReceiver&&channel.gap>23&&passerNow.pos!=='VOL'
     if(committed){e.usedOpening=true;openings.delete(actor.id)}
     const targetSeen=recallLane(actor)
     const known=targetSeen&&lane(start,targetSeen,opponents)
     const threshold=targetSeen?Math.min(60,known.gap,known.space)-(targetSeen.uncertainty||0):5
     const best=!planned&&!committed&&team(side).filter(z=>z!==actor&&z.id!==pose.owner&&z.p.pos!=='GOL').map(z=>{
      const v=recallLane(z)
      if(!v)return null
      const route=lane(start,v,opponents),dist=radarDistance(start,v)
      const cue=openings.get(z.id)
      const free=cue?.side===side&&e.minute-cue.minute<=2&&!v.uncertainty&&route.gap>18&&route.space>34&&
       (v.x-start.x)*d> -38&&radarDistance(pose.players[cue.guard]||v,v)>42
      // Use the six as a bounce option only if another teammate
      // is already free on the opposite shoulder.
      const relay=z.p.pos==='VOL'&&passerNow.pos!=='VOL'&&!v.uncertainty&&dist<230&&route.space>36&&route.gap>18&&attackDepth(start.x,side)<650&&
       team(side).some(t=>{
        if(t===z||t.id===pose.owner||t.p.pos==='GOL')return false
        const u=pose.players[t.id]
        if((u.x-v.x)*d<36||radarDistance(u,v)>236||attackDepth(u.x,side)>off)return false
        const out=lane(v,u,opponents)
        return out.gap>22&&out.space>35
       })
      return {z,v,dist,free,quality:(relay?38:0)+(free?46:0)+(passerNow.pos==='VOL'&&route.gap>27&&dist<170?31:0)+Math.min(60,route.space,route.gap)-(v.uncertainty||0)+clamp((v.x-start.x)*d,-100,120)*.08-dist*.04}
     }).filter(o=>o&&o.dist>45&&o.dist<300&&attackDepth(pose.players[o.z.id].x,side)<=off&&o.quality>threshold+(o.free?3:e.overload?7:14)).sort((a,b)=>b.quality-a.quality)[0]
     if(best){
      const creative=trait(passerNow)==='Criativo'||detailValue(passerNow.detail,'vis')>77
      if(creative){
       e.lookAway=actor.id
       const last=frames.at(-1)?.segments.at(-1),face=last?.angles?.[pose.owner]
       if(face){const v=pose.players[actor.id];face.head=Math.atan2(v.y-start.y,v.x-start.x)}
      }
      if(best.free){e.usedOpening=true;openings.delete(best.z.id)}
      e.originalReceiver=actor.id;actor=best.z;e.player=actor.id;e.name=actor.p.name
      e.passer=pose.owner;e.passerName=byId[pose.owner].p.name
      e.to={x:best.v.x/10,y:(best.v.y-25)/5};e.intent='escape'
      e.text=e.passerName+' muda o destino e procura '+e.name+'.'
      state={players:clone(pose.players),ball:start,owner:pose.owner}
     }
    }
   }
   receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Domínio • '+actor.p.name,k+2,450);}
  else if(e.type==='passMiss'){missPass(c,side,actor.id,k+2);}
  else if(e.type==='corner'){const p=state.ball;deadBall(c,side,actor.id,{x:side===0?968:32,y:p.y<275?25:525},'Escanteio para '+club,k+2);}
  else if(e.type==='throw'){receiveFrom(c,side,passer.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Lateral cobrado • '+club,k+2);}
  else if(e.type==='goalkick'){receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Tiro de meta cobrado • '+club,k+2);}
  else if(shot){const keeper=team(1-side).find(z=>z.p.pos==='GOL'),aim={x:side===0?988:12,y:e.aimY??e.contactRead?.aimY??275+(e.minute%5-2)*11};if(e.type==='shot'||e.type==='penaltyMiss')aim.y=e.minute%2?155:395;if(e.penaltyPlan){aim.y=e.penaltyPlan.aimY;if(e.penaltyPlan.outcome==='over')aim.x=side===0?OVER_X:1000-OVER_X}if(e.type==='post'){aim.x=side===0?974:26;aim.y=230;}
   const ps=e.followUp?clone(state.players):shape(aim,side,actor.id,k+2);ps[actor.id]={...state.players[actor.id]};
   if(e.type==='save'&&keeper){const saved={x:e.rush&&e.stance!=='hesita'?(side?126:874):e.stance?(side?92:908):(side?70:930),y:e.loose?275+Math.sign(e.loose.point.y-275)*27:aim.y};ps[keeper.id]=contact(saved,keeper.id);add(c,ps,foot(keeper.id,ps),keeper.id,'Finalização • defesa de '+keeper.p.name,'shot',750);
    c.at(-1).keeperAction=e.keeperAction
    if(e.loose)c.at(-1).label=keeper.p.name+' • '+(e.keeperAction?.style||'desvio')+' com '+(e.keeperAction?.part||'as mãos');
    else if(!e.keeperAction?.corner)add(c,clone(ps),foot(keeper.id,ps),keeper.id,keeper.p.name+' segura a bola','hold',Math.round(525-ability(keeper.p,'keeper')*2),true);}
   else if(e.type==='block'&&byId[e.other]&&!removed.has(e.other)){const p=bound(state.ball.x+d*65,state.ball.y+18);ps[e.other]=contact(p,e.other);add(c,ps,foot(e.other,ps),e.other,'Finalização bloqueada','shot',650);}
   else {if(keeper)ps[keeper.id]=bound(e.rush&&e.stance!=='hesita'?(side?118:882):e.stance?(side?90:910):e.penaltyPlan?(side?50:950):(side===0?938:62),e.penaltyPlan?.diveY??(e.type==='goal'?lerpRadar(state.players[keeper.id].y,aim.y,clamp((e.contactRead?.available??.32)*.85+.18,.18,.87)):clamp(aim.y,220,330)));add(c,ps,aim,null,'Finalização de '+actor.p.name,'shot',850);}
  for(const seg of c)if(seg.kind==='shot'){
   seg.diver=keeper?.id
   // Escolhido o lado, o salto do pênalti sai de uma vez. Errar o canto deixa o gol aberto.
   if(e.penaltyPlan&&stream)seg.burst=LIVE.penalty.burst*(e.penaltyPlan.matched?LIVE.penalty.read:1)
   if(e.openFlight&&keeper){
    const origin=seg.start.ball,from=seg.start.players[keeper.id]
    const f=clamp((seg.end.players[keeper.id].x-origin.x)/(aim.x-origin.x||1),.12,1)
    const cross=lerpRadar(origin.y,aim.y,f)
    const striking=ability(keeper.p,'keeper')+(e.glow||0)
    const base=e.stance==='sai'?LIVE.keeper.spread:e.stance==='hesita'?10:13
    const reach=clamp(base+(e.readTime||0)*(64+striking*.71)*LIVE.keeper.dive,base,62)
    // De longe a bola vem com mais força e curva: o goleiro chega um pouco mais tarde.
    const late=1-(e.outside||0)*LIVE.long.late
    const dy=clamp(cross-from.y,-reach*late,reach*late)
    seg.end.players[keeper.id].y=clamp(from.y+dy,215,335)
    if(!e.penaltyPlan)seg.wide=LIVE.keeper.wide*(e.directFreeKick||delivery?LIVE.keeper.setPiece:1)*(e.stance==='sai'?1.4:e.stance==='hesita'?.7:1)*(.6+striking/160)*late
    if(!e.penaltyPlan)seg.burst=LIVE.keeper.burst*(e.directFreeKick||delivery?.7:1)*(e.stance==='hesita'?.6:1)*(.75+striking/240)*late
   }
  }
  }else if(e.type==='tackle'&&byId[e.other]&&!removed.has(e.other))acquire(c,1-side,e.other,k+2);
  else if(cross){const target={x:side===0?840:160,y:275};const z=nearest(team(side).filter(z=>z.id!==actor.id&&z.p.pos!=='GOL'&&SECTOR(z.slot||z.p.pos)==='ATA'),target)||nearest(team(side).filter(z=>z.id!==actor.id&&z.p.pos!=='GOL'),target);if(z){const p=state.players[z.id],ready=bound(p.x+clamp(target.x-p.x,-105,105),p.y+clamp(target.y-p.y,-100,100)),ps=shape(state.ball,side,actor.id,k+2,{[actor.id]:state.players[actor.id],[z.id]:ready});add(c,ps,state.ball,actor.id,'Atacantes se posicionam para o cruzamento • '+club,'hold',500);pass(c,side,z.id,target,'Cruzamento para a área',k+2.2,550,'cross');}else carry(c,side,actor.id,state.ball,'Condução',k+2);}
  else if(e.type==='dribble'){const p=state.ball,foes=team(1-side).map(q=>state.players[q.id]);
   const gapToLine=Math.min(...foes.map(v=>radarDistance(p,v)))
   const sprint=gapToLine>84,fast=!sprint&&gapToLine>45&&ability(actor.p,'pace')>65
   e.drive=sprint?'Arrancada':fast?'Drible em velocidade':'Condução curta'
   const width=(sprint?20:fast?30:24)+detailValue(actor.p.detail,'agi')*.32
   const routes=[-width,0,width].map(dy=>{const end=bound(p.x+d*(sprint?98:fast?76:dy?47:61),p.y+dy),free=lane(p,end,foes);return {end,value:free.gap+free.space+(dy?(Math.sign(dy)===(leftFoot(actor.p)?-d:d)?13:-5)+(detailValue(actor.p.detail,'bal')-60)*.25:0)-Math.abs(end.y-275)*.07};});
   const preferred=routes.sort((a,b)=>b.value-a.value)[0]
   const defender=stream&&nearest(team(1-side).filter(z=>z.p.pos!=='GOL'),p)
   const known=defender&&recall(JSON.stringify([defender.id,actor.id]),e.minute)
   if(known&&radarDistance(state.players[defender.id],p)<125){
    const vision=detailValue(actor.p.detail,'vis')
    for(const route of routes){
     const direction=Math.sign(route.end.y-p.y)
     route.value-=direction*known.side*(16+vision*.22)
    }
    routes.sort((a,b)=>b.value-a.value)
    e.cutRead={marker:defender.id,bias:known.side,changed:routes[0]!==preferred}
   }
   const dest=e.cornerHold?bound(side?42:958,p.y<275?32:518):routes[0].end
   const press=Math.min(...foes.map(v=>radarDistance(p,v)))
   const shield=e.cornerHold||press<53&&detailValue(actor.p.detail,'bal')>57
   const chain=detailValue(actor.p.detail,'agi')>69&&press<105
   if(shield)carry(c,side,actor.id,bound(p.x+d*5,p.y+(p.y<275?12:-12)),'Proteção de bola',k+1.7,260)
   const sign=Math.sign(dest.y-p.y)||(leftFoot(actor.p)?-d:d)
   const runUntilTouch=()=>{
    let pose
    for(const move of c.splice(0)){
     move.duelRun=true;move.shield=shield;move.containOnly=tactics[1-side]?.booked
     pose=subAction([move])
     if(move.bootHit){
      const hit=move.bootHit
      e.bootHit=hit;e.type='tackle';e.other=hit.id;e.skill='desarmado'
      e.text=byId[hit.id].p.name+' tira a bola de '+actor.p.name+' durante o drible.'
      e.reactions=(e.reactions||0)+1
      acquire(c,1-side,hit.id,k+2)
      return null
     }
    }
    return pose
   }
   carry(c,side,actor.id,bound(p.x+d*14,p.y-sign*19),'Finta de '+actor.p.name,k+1.8,280)
   e.cutSide=sign
   e.skill=chain?'encadeado':shield?'proteção':'corte'
   for(let step=0;step<(chain?2:1);step++){
    let target=step?bound(dest.x+d*35,dest.y-sign*32):dest
    if(stream){
     const pose=runUntilTouch();if(!pose)break
     const b=pose.ball
     const marker=nearest(team(1-side).filter(z=>z.p.pos!=='GOL'),b)
     const v=pose.players[marker.id],key=JSON.stringify([marker.id,actor.id])
     const habit=recall(key,e.minute)||{side:0,chain:0,shield:0}
     const read=sign*habit.side+(chain?habit.chain:0)+(shield?habit.shield:0)
     const cover=team(1-side).some(q=>q!==marker&&q.p.pos!=='GOL'&&(pose.players[q.id].x-b.x)*d>0&&radarDistance(pose.players[q.id],b)<115)
     const careful=tactics[1-side]?.booked?.includes(marker.id)
     const reach=(careful?6.4:10.4)-bodies[marker.id].fatigue*3+defensiveAbility(marker.p)*.176-(shield?6:0)+read*4
     const gap=radarDistance(v,b)
     // Remember failed challenges against this carrier; an outside screen buys time.
     const caution=habit.caution||0
     const lunged=!careful&&gap>=reach&&gap<reach+14-9*caution&&read>-.15+.36*caution&&cover
     if(lunged){
      beaten.set(marker.id,k+5)
      e.missedTackle=marker.id
      target=bound(target.x+d*15,target.y+(v.y>b.y?-14:14))
     }
     const mode=gap<reach&&(cover||read>.25||gap<19)?'bote':cover?'cercar':'cobertura'
     e.responses??=[]
     e.responses.push({id:marker.id,mode,read})
     if(!step)habits.set(key,{minute:e.minute,caution:clamp(caution*.67+(lunged?.55:mode==='bote'?-.18:0),0,1),repeats:sign*habit.side>.15?(habit.repeats||0)+1:0,side:habit.side*.6+sign*.4,chain:habit.chain*.6+(chain?.4:0),shield:habit.shield*.6+(shield?.4:0)})
     e.reactions=(e.reactions||0)+1
     if(mode==='bote'){
      e.type='tackle';e.other=marker.id;e.skill='desarmado'
      e.text=marker.p.name+' lê a finta e desarma '+actor.p.name+'.'
      acquire(c,1-side,marker.id,k+2)
      break
     }
     if(radarDistance(v,target)<48+read*10)target=bound(b.x+d*42,b.y+(v.y>b.y?-44:44))
     carry(c,side,actor.id,target,(step?'Segundo drible • ':e.drive+' • ')+actor.p.name,k+2+step*.2,step?320:fast?410:sprint?630:450)
     if(lunged){
      c.at(-1).end.players[marker.id]=bound(b.x-d*12,b.y-sign*21)
      continue
     }
     const block=mode==='cercar'
     c.at(-1).end.players[marker.id]=bound(b.x+d*(block?25:53),b.y+(block?sign*17:0)+habit.side*12)
     if(!block){
      const help=nearest(team(1-side).filter(z=>z!==marker&&z.p.pos!=='GOL'),b)
      if(help)c.at(-1).end.players[help.id]=bound(b.x+d*72,b.y-sign*28)
     }
     continue
    }
    carry(c,side,actor.id,target,(step?'Segundo drible • ':'Corte de ')+actor.p.name,k+2+step*.2,step?320:450)
   }
   // Test the exit touch too, after the marker has recovered from the feint.
   if(stream&&e.type==='dribble'&&c.length){
    const pose=runUntilTouch()
    if(pose){
    const ball=pose.ball
    const marker=nearest(team(1-side).filter(z=>z.p.pos!=='GOL'),ball)
    const dist=radarDistance(pose.players[marker.id],ball)
    const reach=12+defensiveAbility(marker.p)*.176-(shield?5:0)
    if(dist<reach&&!tactics[1-side]?.booked?.includes(marker.id)&&!(beaten.get(marker.id)>k)){
     e.type='tackle';e.other=marker.id;e.skill='desarmado';e.exitSteal=true
     e.text=marker.p.name+' recupera a bola na saída do drible de '+actor.p.name+'.'
     acquire(c,1-side,marker.id,k+2.5)
     }else if(sprint&&detailValue(actor.p.detail,'control')<64&&dist<70){
     const dropped=bound(ball.x+d*27,ball.y+sign*12)
     add(c,clone(pose.players),dropped,null,'Toque longo na arrancada','clear',270,true)
     subAction(c.splice(0));e.longTouch=true
     const closer=radarDistance(state.players[marker.id],dropped)<radarDistance(state.players[actor.id],dropped)
     if(closer){e.type='tackle';e.other=marker.id;e.skill='desarmado';e.text=marker.p.name+' recupera o toque longo.'}
     acquire(c,closer?1-side:side,closer?marker.id:actor.id,k+2.5)
    }else carry(c,side,actor.id,ball,'Domínio após o corte',k+2.5,200)
    }
   }
  }
  else if(physical&&duelOpponent){challenge(c,side,actor.id,duelOpponent,e.type,k+2);}
  else if(['foul','yellow','red','offside','injury'].includes(e.type)){const ps=shape(state.ball,side,actor.id,k+2,{[actor.id]:contact(state.ball,actor.id)});add(c,ps,state.ball,null,e.type==='offside'?'Impedimento':'Jogo interrompido','contact',320);}
  else {const p=state.ball;carry(c,side,actor.id,bound(p.x+d*40,p.y),'Condução • '+actor.p.name,k+2,450);}if(e.finishStyle)for(const seg of c)if(seg.kind==='shot'){
    seg.finishStyle=e.finishStyle;
    seg.label+=(e.rush?e.stance==='hesita'?' • Goleiro hesita':' • Saída do goleiro':'')+' • '+e.finishStyle;
   }
   const shotFlight=c.find(seg=>seg.kind==='shot')
   if(shotFlight){
    if(e.directFreeKick&&e.bend)shotFlight.spin=e.bend
    shotFlight.reversed=e.reversal
    shotFlight.readyBlock=!!e.readyBlock
    shotFlight.openFlight=e.openFlight
    if(e.penaltyPlan){if(stream||e.penaltyPlan.outcome==='over')shotFlight.aimHeight=e.penaltyPlan.aimHeight;shotFlight.kick=true;shotFlight.committed=e.penaltyPlan.matched===false}
    shotFlight.testLine=!!(stream&&resolve&&e.type==='goal')
   }
   const sweep=stream&&resolve&&shotFlight&&!e.penaltyKick&&['goal','post','shot','save'].includes(e.type)
   // A catch may only follow a shot that actually reached the keeper.
   const catchHold=sweep&&c.at(-1).kind==='hold'?c.pop():null
   if(sweep)shotFlight.jump=Object.fromEntries(team(1-side).map(z=>[z.id,10+detailValue(z.p.detail,'jump')*.095]))
   if(sweep&&e.wall)shotFlight.wall=e.wall
   if(sweep)shotFlight.reach=Object.fromEntries(team(1-side).filter(z=>z.p.pos!=='GOL').map(z=>[z.id,4.3+defensiveAbility(z.p)*.047]))
   if(sweep&&e.wall?.low)shotFlight.reach[e.wall.low]=18
   const flight=c.at(-1)
   if(flight?.kind==='pass'&&flight.end.owner)e.scanned=flight.duration>380
   const check=stream&&!flight?.offside&&!delivery&&['pass','cross','miss'].includes(flight?.kind)
   if(check)flight.reach=Object.fromEntries(team(1-side).map(z=>[z.id,(6.4+defensiveAbility(z.p)*.06)*LIVE.flow.reach])),flight.extend=LIVE.flow.extend
   phase(c,e.followUp?0:LIVE_PHASE_MS[2]);
   // During a penalty only the goalkeeper may intervene. The score
   // and the event log are committed after checking the goal plane.
   if(sweep||shotFlight?.testLine){
    settle()
    if(e.type==='goal'&&!shotFlight.lineStop&&!shotFlight.cut){
     const result=goalCrossing(shotFlight.xyz,side)
     if(result!=='goal'){
      e.missedGoal=result
      e.type=e.penaltyKick?'penaltyMiss':'shot'
      if(e.penaltyPlan)Object.assign(e.penaltyPlan,{outcome:result,success:false})
      if(delivery){
       delivery.outcome='shot'
       if(shotFlight.header)shotFlight.header.outcome='shot'
       e.crossFrame.segments.at(-1).aerial.outcome='shot'
      }
      shotFlight.label=result==='over'?'Por cima do gol':'Para fora'
     }
    }
    if(shotFlight.lineStop&&!shotFlight.cut){
     e.lineStop=e.keeperAction=shotFlight.keeperAction
     if(delivery){
      delivery.outcome='save'
      if(shotFlight.header)shotFlight.header.outcome='save'
      e.crossFrame.segments.at(-1).aerial.outcome='save'
     }
     if(e.penaltyPlan){
      e.penaltyPlan.predicted=e.penaltyPlan.outcome
      e.penaltyPlan.outcome='save';e.penaltyPlan.success=false
     }
     e.type='save';e.other=shotFlight.diver
     shotFlight.label=byId[e.other].p.name+' salva antes da linha'
     state.owner=null;state.ball={...shotFlight.ballEnd}
     if(shotFlight.openFlight&&!delivery){
      const hit=e.lineStop
      const strength=ability(byId[e.other].p,'keeper')
      const control=hit.penetration+strength*.035-hit.impactSpeed*7
      const sign=Math.sign(hit.y-275)||1
      if(hit.part!=='pés'&&control>LIVE.keeper.hold&&Math.abs(hit.y-275)<31){
       hit.corner=false;hit.style='encaixe'
       const catchMove=[]
       acquire(catchMove,1-side,e.other,k+2.5)
       subAction(catchMove)
      }else if(Math.abs(hit.y-275)<28||hit.impactSpeed<.21){
       hit.corner=false;hit.style='desvio'
       const point=bound(hit.x-d*clamp(hit.impactSpeed*275,34,118),hit.y+sign*(42+strength*.5))
       const first=nearest(active().filter(q=>q.p.pos!=='GOL'),point)
       e.loose={id:first.id,point,side:first.i,name:first.p.name}
      }
     }
    }
    if(shotFlight.cut){
     const {id,x,y}=shotFlight.cut
     if(delivery){delivery.outcome='block';if(shotFlight.header)shotFlight.header.outcome='block';e.crossFrame.segments.at(-1).aerial.outcome='block'}
     e.screenBlock={id,x,y};e.type='block';e.other=id;e.loose=null
     shotFlight.label='Bloqueio de '+byId[id].p.name
     state.owner=null;state.ball={...shotFlight.ballEnd}
    }
   }
   if(check){
    settle()
    if(failsTouch(flight,settle())){
      const pose=settle(),p=pose.ball,speed=radarDistance(flight.ballStart,p)/flight.duration
      state={players:clone(pose.players),ball:p,owner:pose.owner}
      const spill=[],target=bound(p.x+d*(18+speed*80),p.y+(p.y>275?-19:19))
      add(spill,clone(pose.players),target,null,'Domínio escapou • '+actor.p.name,'clear',240,true)
      e.badTouch=true;e.type='passMiss';e.text=byId[flight.end.owner].p.name+' deixa a bola escapar.'
      subAction(spill)
    }
    if(flight.cut){
     const {id,deflected,x,y}=flight.cut
     const who=byId[id].p.name
     e.type='passMiss';e.other=id;e.interception=deflected?'deflection':'control'
     e.target={x:x/10,y:(y-25)/5}
     e.text=flight.label=who+(deflected?' desvia o passe de ':' intercepta o passe de ')+e.passerName+'.'
     state.owner=flight.end.owner;state.ball={...flight.ballEnd}
    }
   }
   if(e.crossFrame){
    settle();
    const tail=frames.at(-1);
    tail.segments.unshift(...e.crossFrame.segments);tail.duration+=e.crossFrame.duration;
    delete e.crossFrame;
   }
  // Re-evaluate the outgoing ray at impact. The defence moved since release,
  // and the loose ball will roll beyond its first landing point.
  if(stream&&e.type==='save'&&e.loose&&e.keeperAction?.contact!=null){
   const pose=settle(),hit=pose.ball,action=e.keeperAction
   const swing=Math.sign(e.loose.point.y-275)||1
   const speed=clamp(radarDistance(hit,e.loose.point)/350,.06,.135)
   const ahead=q=>{
    const gap=Math.max(1,radarDistance(hit,q)),drift=420*speed/gap
    return bound(q.x+(q.x-hit.x)*drift,q.y+(q.y-hit.y)*drift)
   }
   const arrival=(z,q)=>{
    const from=pose.players[z.id],body=bodies[z.id]
    const angle=pose.angles?.[z.id]?.run
    const turn=angle==null?0:1-Math.cos(Math.atan2(q.y-from.y,q.x-from.x)-angle)
    return radarDistance(from,q)/((68+ability(z.p,'pace')*.75)*(1-.18*(body.fatigue||0)))+(100-body.react)*.003+turn*.085
   }
   // A mão só ajusta um pouco a direção que a batida já deu. Quanto melhor o goleiro, maior o ajuste.
   const steer=(e.other&&byId[e.other]?ability(byId[e.other].p,'keeper'):50)*LIVE.keeper.steer
   const options=[e.loose.point,...[-steer,steer].map(w=>bound(e.loose.point.x,e.loose.point.y+w))]
   const race=options.map(q=>{
    const end=ahead(q)
    // Evaluate interceptions on the rolling path, including the first bounce.
    const first=i=>Math.min(...team(i).filter(z=>z.p.pos!=='GOL').map(z=>{
     const t=arrival(z,end)
     const bounce=arrival(z,q)
     const mid=arrival(z,{x:(q.x+end.x)/2,y:(q.y+end.y)/2})
     return Math.min(t,Math.max(.35,bounce),Math.max(.56,mid))
    }))
    const lead=first(side)-first(1-side)
    // Discount a parry that a second attacker can cover immediately.
    const cover=team(side).filter(z=>z.p.pos!=='GOL').map(z=>arrival(z,end)).sort((a,b)=>a-b)
    const crowd=Math.max(0,.35-((cover[1]??Infinity)-cover[0]))
    return {q,lead,score:lead-.002*radarDistance(q,e.loose.point)-crowd*.6}
   })
   // Unlike a palm, the chest cannot steer a rebound to a distant team-mate.
   // Resolve velocity into components normal and tangential to the impact.
   const shot=frames.at(-1)?.segments.findLast(seg=>seg.kind==='shot')
   const incoming=shot?.ballStart
   if(incoming&&action.part!=='mãos'){
    const foot=action.part==='pés'
    const dt=Math.max(160,shot.duration*action.contact)
    const vx=(hit.x-incoming.x)/dt,vy=(hit.y-incoming.y)/dt
    const lateral=clamp((action.pose?.vy||0)/1000,-.1,.1)
    const restitution=foot?.55:.32
    const back=clamp(Math.abs(vx)*restitution*530,35,136)
    const across=clamp((vy*.62+lateral*.38)*475,-82,82)
    // A planted foot can turn the ball away. A torso block keeps its spin.
    const reach=foot?clamp((action.pose?.y??hit.y)-275,-22,22)*1.8:0
    e.loose.point=bound(hit.x-d*back,hit.y+across+reach)
    if(foot){
     // A planted boot can rotate the outgoing impulse, not add energy.
     // Compare the race after rolling, penalising a turn across the planted leg.
     const ray=e.loose.point,theta=Math.atan2(ray.y-hit.y,back)
     const radius=radarDistance(hit,ray)
     const flex=LIVE.keeper.flex // maximum planted-foot steering angle in radians
     const targets=[0,-flex,flex,-flex/2,flex/2].map(turn=>{
      const angle=clamp(theta+turn,-1.38,1.38)
      const q=bound(hit.x-d*Math.cos(angle)*radius,hit.y+Math.sin(angle)*radius)
      const end=ahead(q)
      const earliest=i=>Math.min(...team(i).filter(z=>z.p.pos!=='GOL').map(z=>arrival(z,end)))
      return {q,score:earliest(side)-earliest(1-side)-Math.abs(turn)*.14}
     })
     const best=targets.sort((a,b)=>b.score-a.score)[0]
     e.loose.point=best.q
     // A hard shot on the outside of the boot can be turned around the post.
     if(best.score<-.13&&Math.abs(vx)>.21&&Math.abs(hit.y-275)>23&&Math.abs(across)>18){
      action.corner=true;action.style='desvio para escanteio';e.loose=null
     }
    }
    action.ricochet=true
   }else if(race[0].lead<.28){
    const best=race.reduce((best,q)=>q.score>best.score?q:best)
    if(best.lead>race[0].lead&&best.lead>.08)e.loose.point=best.q
    else if(best.lead<.08&&action.part!=='corpo'&&Math.abs(hit.y-275)>30){
     action.corner=true;action.style='desvio para escanteio';e.loose=null
    }
   }
  }
  if(stream&&e.type==='save'&&e.keeperAction?.corner){
   const pose=settle(),deflection=[]
   state={players:pose.players,ball:pose.ball,owner:null}
   e.keeperAction.exitY=(e.lineStop?.y??e.aimY??e.contactRead?.aimY??pose.ball.y)<275?Math.min(pose.ball.y-8,211):Math.max(pose.ball.y+8,339)
   // Clear the post at the line, not thirteen units beyond it. A glove deflection
   // should not inherit a long clearance's spin or time aloft.
   add(deflection,clone(pose.players),{x:side?24.75:975.25,y:e.keeperAction.exitY},null,'Desvio para escanteio','clear',260,true)
   deflection[0].parry=true
   subAction(deflection)
   // Interpolate the end-line crossing, not the endpoint beyond the pitch.
   const path=deflection[0].xyz,line=side?25:975
   for(let j=3;path&&j<path.length;j+=3){
    const x=path[j-3],dx=path[j]-x
    if(!dx||(line-x)/dx<0||(line-x)/dx>1)continue
    e.keeperAction.crossY=path[j-2]+(path[j+1]-path[j-2])*(line-x)/dx
    break
   }
  }
  if(stream&&e.loose&&!e.loose.contest&&!e.screenBlock){
   const pose=settle(),spill=[]
   state={players:pose.players,owner:pose.owner,ball:pose.ball}
   add(spill,clone(pose.players),e.loose.point,null,e.type==='save'?'Rebote do goleiro':'Bola solta','clear',350,true)
   if(e.type==='save'){
    spill[0].parry=true
    // Both teams can anticipate a spill. First player attacks the ball,
    // second player screens the continuation instead of piling onto it.
    for(const i of [side,1-side]){
     const landing=e.loose.point
     const runout=clamp(radarDistance(landing,pose.ball)*.55,18,49)/Math.max(1,radarDistance(landing,pose.ball))
     const target=bound(landing.x+(landing.x-pose.ball.x)*runout,landing.y+(landing.y-pose.ball.y)*runout)
     const eta=z=>radarDistance(pose.players[z.id],target)/(68+ability(z.p,'pace')*.75)+(100-bodies[z.id].react)*.003
     const chasers=team(i).filter(z=>z.p.pos!=='GOL').sort((a,b)=>eta(a)-eta(b)).slice(0,2)
     for(const [rank,z] of chasers.entries()){
      const from=pose.players[z.id],v=bodies[z.id]
      const q=rank?bound(target.x+dir(1-i)*46,lerpRadar(target.y,275,.36)):target
      const reach=(68+ability(z.p,'pace')*.75)*clamp(.35-(100-v.react)*.003,.08,.32)*(1-.25*(v.fatigue||0))
      const weight=Math.min(1,reach/Math.max(1,radarDistance(from,q)))
      spill[0].end.players[z.id]=bound(lerpRadar(from.x,q.x,weight),lerpRadar(from.y,q.y,weight))
     }
    }
    const keeper=team(1-side).find(z=>z.p.pos==='GOL')
    if(keeper){
     const at=pose.players[keeper.id]
     const readyY=275+clamp((e.loose.point.y-275)*.38,-32,32)
     const line=side?57:943
     spill[0].end.players[keeper.id]=bound(at.x+clamp(line-at.x,-12,12),at.y+clamp(readyY-at.y,-17,17))
    }
   }
   secondBall(e,subAction(spill))
  }
  if(stream&&(delivery?.badTouch||e.badTouch||e.interception==='deflection'||e.screenBlock||delivery?.claim?.action==='punch'||e.type==='block'&&!e.loose)){
   const race=secondBall(e,settle())
   if(!resolve)e.text+=' '+race.name+' ganha a sobra.'
  }
  if(e.interception==='control'&&challengeTurnover(e.other,3)){
   duelPreview=null
   for(const id of e.dismissed||[])removed.add(id)
   return
  }
  const z=[];if(catchHold&&e.type==='save')z.push(catchHold);if(e.type==='goal'||e.type==='var'){add(z,clone(state.players),state.ball,null,e.type==='goal'?'Gol confirmado':'Gol anulado pelo VAR','hold',650);restart(z,1-side,k+3);}
  else if(e.loose?.contest)pursue(z,e.loose,k+3)
  else if(e.loose){
   const {id,point,name,side:winner}=e.loose;
   const ps=shape(point,winner,id,k+3,{[id]:contact(point,id)});
   add(z,ps,foot(id,ps),id,(e.type==='save'?'Rebote • ':'Segunda bola • ')+name,'clear',590);
  }
  else {const labels={clearance:'Defesa afasta a bola',save:'Defesa confirmada',post:'Bola na trave',shot:'Bola para fora',penaltyMiss:'Pênalti perdido',block:'Chute bloqueado',tackle:'Desarme concluído',cross:'Cruzamento concluído',dribble:'Drible concluído',red:'Cartão vermelho',yellow:'Cartão amarelo',foul:'Falta',offside:'Impedimento',corner:'Escanteio',throw:'Lateral',goalkick:'Tiro de meta',injury:'Atendimento',aura:'Aura ativada',pass:'Passe completo',passMiss:e.interception==='control'?'Bola recuperada':'Passe errado • bola solta',build:'Posse de bola'};const ps=shape(state.ball,side,state.owner,k+3,state.owner?{[state.owner]:state.players[state.owner]}:{});if(offside){add(z,ps,state.ball,null,'Impedimento de '+actor.p.name+' • tiro livre para o adversário','contact',550);z.at(-1).offsideWhistle=true;}else add(z,ps,state.ball,state.owner,labels[e.type]||'Bola em jogo','hold',550);if(physical&&duelOpponent)z.at(-1).aftermath={victim:actor.id,opponent:duelOpponent,type:e.type};}phase(z,e.type==='save'&&e.loose?0:LIVE_PHASE_MS[3]);duelPreview=null;for(const id of e.dismissed||[])removed.add(id);
 }
 // A deciding kick must be compiled before the next taker can be chosen.
 // The final flush sees the same kick objects, so do not append them twice.
 const compiledKicks=new WeakSet()
 function finish(penalties,resolve=false){
 for(const p of penalties||[]){
  if(compiledKicks.has(p))continue
  compiledKicks.add(p)
  const side=p.side,id=pick(side,p.player,state.ball).id,spot={x:875,y:275},keeper=team(1-side).find(z=>z.p.pos==='GOL'),ownKeeper=team(side).find(z=>z.p.pos==='GOL'),a=[],b=[],c=[],ps=clone(state.players),targets={};
  const waiting=active().filter(z=>z.id!==id&&z.id!==keeper?.id&&z.id!==ownKeeper?.id);
  for(const i of [0,1]){
   const group=waiting.filter(z=>z.i===i).sort((a,b)=>a.id.localeCompare(b.id))
   group.forEach((z,j)=>{
    const column=Math.floor(j/5),count=Math.min(5,group.length-5*column)
    targets[z.id]={x:500-dir(i)*(14+26*column),y:275+26*(j%5-(count-1)/2)}
   })
  }
  targets[id]={x:859,y:271};if(keeper)targets[keeper.id]={x:954,y:275};if(ownKeeper&&ownKeeper.id!==id)targets[ownKeeper.id]={x:955,y:95};Object.assign(ps,clone(targets));
  const shootout={side,goalEnd:0,taker:id,keeper:keeper?.id,otherKeeper:ownKeeper?.id===id?null:ownKeeper?.id,waiting:waiting.map(z=>z.id),aimHeight:p.aimHeight??3};
  add(a,ps,spot,id,'Preparação da cobrança • '+byId[id].p.name,'reset',1500,true);a.at(-1).positionReady={kind:'shootout',targets,side,receiver:id,...shootout};phase(a,2250);
  let saved=!resolve&&p.outcome==='save'&&keeper
  const aim={x:p.outcome==='over'?OVER_X:988,y:p.aimY??275+(p.round%2?1:-1)*(p.success?30:66)},next=clone(state.players);
  if(keeper)next[keeper.id]={x:950,y:p.diveY??275};
  if(keeper&&p.matched!=null){
   const lean=clone(state.players)
   lean[keeper.id].y+=(p.diveY-275)*.36
   add(b,lean,spot,id,'Leitura do batedor','hold',150,true);b.at(-1).shootout=shootout
  }
  add(b,next,saved?foot(keeper.id,next):aim,saved?keeper.id:null,'Cobrança de '+byId[id].p.name,'shot',1000,true);b.at(-1).diver=keeper.id;b.at(-1).shootout=shootout
  const strike=b.at(-1)
  if(resolve){
   strike.testLine=!['wide','over'].includes(p.outcome)
   strike.openFlight=true
   strike.kick=true
   strike.committed=p.matched===false
   strike.spin=0
  }
  phase(b,1200)
  if(resolve){
   const pose=settle()
   saved=!!strike.lineStop
   if(!saved&&strike.testLine){
    p.outcome=goalCrossing(strike.xyz,shootout.goalEnd)
    p.success=p.outcome==='goal'
   }
   if(saved){
    p.outcome='save'
    p.success=false
    p.contact={part:strike.lineStop.part,at:strike.lineStop.contact}
    strike.end.owner=keeper.id
   }
   state={players:clone(pose.players),ball:{...pose.ball},owner:saved?keeper.id:null}
  }
  add(c,clone(state.players),state.ball,saved?keeper.id:null,p.success?'Gol confirmado':saved?'Defesa de '+p.keeper:p.outcome==='over'?'Por cima do gol':'Para fora','hold',800,true);c.at(-1).shootout=shootout;phase(c,1300);
 }
 if(stream){settle();return frames}
 return prepareRadarCurves(frames,sides);
 }
 return {advance,finish,resolveKick:stream?kick=>finish([kick],true):null,openings,adapt:next=>{tactics=next},dismiss:id=>removed.add(id),contactSpot:()=>settle().ball,recovery:id=>(frames.at(-1)?.segments.at(-1)?.remaining?.[id]||0)/1000,get field(){return stream&&frames.length?settle():state}};
}
function baseRadarSample(seg,u){
 const ease=u*u*(3-2*u),players={};for(const id of seg.ids){const a=seg.start.players[id],b=seg.end.players[id],v0=seg.v0[id]||{x:0,y:0},v1=seg.v1[id]||{x:0,y:0};players[id]={x:radarHermite(a.x,b.x,v0.x,v1.x,u,seg.duration),y:radarHermite(a.y,b.y,v0.y,v1.y,u,seg.duration)};}
 const flying=['pass','shot','cross','miss','clear'].includes(seg.kind),v=flying?1-Math.pow(1-u,1.35):ease,owner=u>=.999999?seg.end.owner:seg.kind==='carry'?seg.end.owner:seg.kind==='contact'||seg.kind==='hold'?seg.start.owner:null;
 let ball={x:lerpRadar(seg.start.ball.x,seg.end.ball.x,v),y:lerpRadar(seg.start.ball.y,seg.end.ball.y,v)};
 if(seg.kind==='carry'&&owner&&players[owner]){const side=seg.sides[owner],foot=radarFoot(players[owner],side),a=radarFoot(seg.start.players[owner],side),b=radarFoot(seg.end.players[owner],side);ball={x:foot.x+lerpRadar(seg.start.ball.x-a.x,seg.end.ball.x-b.x,ease),y:foot.y+lerpRadar(seg.start.ball.y-a.y,seg.end.ball.y-b.y,ease)};}
 return {players,ball,owner,flight:flying&&u<.999999?{from:seg.start.ball,kind:seg.kind}:null,visualAction:seg.label};
}
// Collision-aware movement, not a render-time teleport: every candidate is checked against teammates.
function sampleRadar(frame,elapsed){if(!frame)return null;let t=clamp(elapsed,0,frame.duration),seg=frame.segments.at(-1);for(let i=0;i<frame.segments.length;i++){seg=frame.segments[i];if(t<=seg.duration||i===frame.segments.length-1)break;t-=seg.duration;}const u=clamp(t/seg.duration,0,1),result=baseRadarSample(seg,u);if(!seg.samples)return result;
 const steps=seg.samplesCount,position=u*steps,i=Math.min(steps-1,Math.floor(position)),f=position-i,n=seg.ids.length;
 for(let j=0;j<n;j++){const a=(i*n+j)*2,b=a+n*2;result.players[seg.ids[j]]={x:lerpRadar(seg.samples[a],seg.samples[b],f),y:lerpRadar(seg.samples[a+1],seg.samples[b+1],f)};}
 // The rendered ball follows the actual feet, and every flight begins at the previous contact.
 if(!seg.ballStart||!seg.ballEnd)return result;
 const start=seg.ballStart,end=seg.ballEnd,blend=u*u*(3-2*u),flying=['pass','shot','cross','miss','clear'].includes(seg.kind),owner=seg.end.owner;
 const startOwner=seg.start.owner&&result.players[seg.start.owner],endOwner=owner&&result.players[owner];
 const point=(a,b,t)=>({x:lerpRadar(a.x,b.x,t),y:lerpRadar(a.y,b.y,t)});
 result.contact=null;
 if(seg.kind==='challenge'&&seg.challenge){const q=seg.challenge,v=result.players[q.victim],o=result.players[q.opponent],gap=v&&o?radarDistance(v,o):Infinity;result.ball={...start};result.owner=v&&radarDistance(v,result.ball)<=23?q.victim:null;const confirmed=seg.challengeConfirmed&&u+1e-7>=seg.challengeAt&&gap<=27.1;if(confirmed){result.visualAction=q.label;result.contact={victim:q.victim,opponent:q.opponent,type:q.type};}else result.visualAction=seg.label;}
 else if(seg.kind==='carry'&&endOwner){
  const foot=radarFoot(endOwner,seg.sides[owner]),j=seg.ids.indexOf(owner),startFoot=radarFoot({x:seg.samples[j*2],y:seg.samples[j*2+1]},seg.sides[owner]);
  result.ball={x:foot.x+(start.x-startFoot.x)*(1-blend),y:foot.y+(start.y-startFoot.y)*(1-blend)};// A short touch settles back onto the same foot before the next action.
  const stride=clamp(radarDistance(startFoot,foot)/50,0,1)*Math.sin(Math.PI*u)**2;
  if(radarDistance(result.ball,endOwner)<19){
   result.ball.x+=stride*Math.sin(4*Math.PI*u)*2.3;
   result.ball.y+=stride*Math.sin(2*Math.PI*u)*2.6;
  }
  result.owner=radarDistance(result.ball,endOwner)<=23?owner:null;
 }else if(seg.cut){
  const q=seg.cut
  if(u<q.u){
   result.ball=point(start,q.original,1-(1-u)**q.exponent)
   result.flight={wall:seg.wall,from:start,progress:u,kicker:seg.start.owner,kind:q.shot?'shot':'pass',header:seg.header}
  }
  else{
   const follow=q.deflected?end:radarFoot(result.players[q.id],seg.sides[q.id])
   result.ball=point(q,follow,clamp((u-q.u)/Math.max(.0001,Math.min(.18,1-q.u)),0,1))
   if(u===1)result.ball={...end}
  }
  result.owner=u>=q.u&&!q.deflected&&radarDistance(result.ball,endOwner)<=23?q.id:null
 }else if(seg.kind==='contact'&&seg.start.owner!==owner){
  result.ball={...start};const contacted=endOwner&&radarDistance(result.ball,endOwner)<=22.1;
  result.owner=u>=.999999&&contacted?owner:(startOwner&&radarDistance(result.ball,startOwner)<=23?seg.start.owner:null);
  if(u<.999999)result.visualAction='Disputa pela posse';else if(!contacted)result.visualAction='Bola solta';
 }else if(seg.kind==='hold'&&owner&&endOwner){const j=seg.ids.indexOf(owner),sf={x:seg.samples[j*2],y:seg.samples[j*2+1]};result.ball={x:start.x+endOwner.x-sf.x,y:start.y+endOwner.y-sf.y};result.owner=radarDistance(result.ball,endOwner)<=23?owner:null;}
 else{
  // Stronger rolling resistance on long ground passes. Preserve endpoints and timing.
  const distance=radarDistance(start,end);
  const resistance=seg.finishStyle==='forte'?1.04:seg.finishStyle==='cavadinha'?1.48:seg.kind==='shot'?1.14:seg.kind==='pass'?1.21+.28*clamp(distance/320,0,1):1.38;
  const t=flying?1-Math.pow(1-u,resistance):blend;
  result.ball=point(start,end,t);result.owner=u>=.999999&&endOwner&&radarDistance(result.ball,endOwner)<=23?owner:null;
  if(flying&&u<.999999)result.flight={wall:seg.wall,from:start,progress:u,kicker:seg.start.owner,keeper:seg.diver,kind:seg.kind,header:seg.header}
 }
 // Replay and collision detection consume the same 3D flight samples.
 result.pathView=null
 if(seg.xyz&&result.flight){
  const trace=seg.visualTrace??=[]
  if(!trace.length)for(let j=0;j<=12;j++){const ix=3*Math.round(j*seg.samplesCount/6);trace.push([seg.xyz[ix],seg.xyz[ix+1]])}
  result.pathView={trace,from:start,to:seg.cut?.original||end,progress:u}
 }
 result.angles=seg.angles
 result.stride=null
 if(seg.scan&&seg.angles?.[seg.scan.id]){
  const {id,angle}=seg.scan,body=seg.angles[id],delta=angle-body.head
  result.angles={...seg.angles,[id]:{...body,head:body.head+clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-1.42,1.42)*Math.sin(Math.PI*u)**2}}
 }
 if(seg.kind==='carry'&&owner){
  const gait=u*Math.PI*2*clamp(Math.round(seg.duration/420),1,6)
  result.stride={id:owner,left:Math.sin(gait),right:Math.sin(gait+Math.PI)}
 }
 if(seg.cut?.extension>0&&Math.abs(u-seg.cut.u)<.14)result.stride={id:seg.cut.id,reach:1-Math.abs(u-seg.cut.u)/.14}
 if(seg.cushion){
  result.ball.z=seg.cushion.height*(1-u)**2
  result.flight={kind:'cushion',from:start,progress:u,height:result.ball.z,
   jump:{ids:seg.cushion.ids,lift:Math.cos(u*Math.PI/2)}}
 }
 if(seg.landing&&t<Math.min(240,seg.duration)){
  // A block can stop the flight before the two players touch down.
  result.flight??={kind:'landing',from:result.ball,height:0,progress:u}
  result.flight.jump={ids:seg.landing,lift:Math.cos(t*Math.PI/(2*Math.min(240,seg.duration)))}
 }
 if(result.flight&&seg.aerial){
  const lift=Math.sin(Math.PI*clamp(.5+(t-seg.duration)/600,0,1))
  if(lift>0)result.flight.jump={ids:[seg.aerial.receiver,seg.aerial.marker],lift}
 }
 if(result.flight)result.flight.save=seg.keeperAction||(seg.wristPlan?{wristPlan:seg.wristPlan}:undefined)
 result.rising=null
 if(seg.rising)result.rising={id:seg.rising.id,amount:clamp((seg.rising.ms-t)/seg.rising.total,0,1)}
 if(seg.kind==='roll'){
  result.ball=point(start,end,u*(1.24-.24*u))
  result.ball.z=4*seg.bounce*u*(1-u)
  result.owner=null
  if(u<1)result.flight={kind:'roll',height:result.ball.z,from:start,progress:u}
 }
 if(seg.xyz&&(!seg.cut||u<=seg.cut.u)){
  const cursor=u*seg.samplesCount*2,ix=Math.min(Math.floor(cursor),seg.samplesCount*2-1)
  const read=j=>lerpRadar(seg.xyz[ix*3+j],seg.xyz[ix*3+j+3],cursor-ix)
  result.ball={x:read(0),y:read(1),z:read(2)}
  if(result.flight)result.flight.height=result.ball.z
  if(seg.control&&seg.control!=='pé'&&!seg.cut&&u>.84)result.visualAction='Domínio de '+seg.control
 }
 if(seg.kind==='contact'&&seg.start.owner&&owner&&owner!==seg.start.owner&&seg.sides[owner]!==seg.sides[seg.start.owner]&&endOwner&&radarDistance(endOwner,start)<65){
  result.flight={kind:'slide',kicker:owner,from:start,progress:u}
 }
 if(seg.offside&&seg.offsideConfirmed&&u>=.999999)result.visualAction='Impedimento confirmado • '+seg.offsideLabel;if(seg.aftermath){const q=seg.aftermath,v=result.players[q.victim],o=result.players[q.opponent];if(v&&o&&radarDistance(v,o)<=27.1)result.contact={victim:q.victim,opponent:q.opponent,type:q.type};}return result;
}
// 90 regulation minutes = 180 seconds of scheduled playback at 1x.
 // Allocate each football minute across the actual planned phases; preserve extra time separately.
const REAL_MINUTE_MS=2000;
// Allocate the regulation clock globally, so long and short plays have similar visual speed.
function allocatePlayback(weights,minimums,total){
 if(!weights.length)return [];const floor=minimums.reduce((a,b)=>a+b,0);if(floor>total)minimums=minimums.map(v=>v*total/floor);
 let low=0,high=total/Math.max(1,Math.min(...weights));
 for(let j=0;j<42;j++){const m=(low+high)/2,sum=weights.reduce((n,w,i)=>n+Math.max(minimums[i],w*m),0);if(sum>total)high=m;else low=m;}
 const raw=weights.map((w,i)=>Math.max(minimums[i],w*low)),out=raw.map(Math.floor),order=raw.map((v,i)=>({i,r:v-out[i]})).sort((a,b)=>b.r-a.r);let left=total-out.reduce((a,b)=>a+b,0);for(let j=0;left>0;j++,left--)out[order[j%order.length].i]++;return out;
}
function makePlaybackBudget(timeline,events,debt=0){
 if(!timeline)return null
 // Cada tempo da prorrogação tem o próprio saldo: 15 minutos, 30 s no 1x.
 const extra=events.findIndex(e=>periodOf(e)>2)
 if(extra>=0){
  const middle=events.findIndex(e=>periodOf(e)>3),cuts=[0,extra,...(middle>extra?[middle]:[]),events.length]
  return cuts.slice(1).flatMap((to,i)=>to>cuts[i]?makePlaybackBudget(timeline.slice(cuts[i]*4,to*4),events.slice(cuts[i],to).map(e=>({...e,secondEnd:null})),i?0:debt):[])
 }
 const weights=[],minimums=[],holds=[],motion=[];
 for(let i=0;i<events.length;i++){const e=events[i],physical=['foul','yellow','red','injury'].includes(e.type);for(let p=0;p<4;p++){const f=timeline[i*4+p],contact=f.segments?.some(z=>z.challenge),floor=e.directFreeKick&&p===1?1550:e.delivery&&p===2?1650:e.delivery&&p===1?1200:e.restartInfo?.kind==='shortFreeKick'&&p===1?1180:e.restartInfo?.kind==='shortFreeKick'&&p===2?550:contact?1350:p===3&&(physical||e.type==='goal'||e.type==='var')?440:p===2?260:200;const map=radarPlaybackMap(f,1000),work=map.parts?.reduce((v,s)=>v+s.weight,0)||f.duration;
  delete f.playbackMap;
  // Sum the longest player step at each sample. Contact holds are budgeted separately.
  motion.push(map.parts?.reduce((sum,p)=>sum+(p.run||0),0)||0)
  weights.push(work);
  holds.push(contact?180:0)
  minimums.push(Math.max(130,Math.round(floor*.29),work*.25));}}
 // Keep contact time out of the shared pool. In a crowded minute distribute
 // the remaining time by distance instead of compressing one phase to pay for another.
 const spread=(from,to,total)=>{
  const reserved=holds.slice(from,to)
  const free=total-reserved.reduce((n,v)=>n+v,0)
  const work=weights.slice(from,to),mins=minimums.slice(from,to)
  if(mins.reduce((n,v)=>n+v,0)>free)mins.fill(130)
  if(!work.length)return []
  // Apply the same travel constraint to regulation, restarts and added time.
  const runs=motion.slice(from,to)
  const hard=runs.map((distance,i)=>Math.max(reserved[i]?120:42,Math.ceil(distance*1000/(60*2.79))))
  const preferred=runs.map((distance,i)=>Math.max(hard[i],mins[i],Math.ceil(distance*1000/(60*2.65))))
  if(preferred.reduce((a,b)=>a+b,0)<=free)return allocatePlayback(work,preferred,free).map((ms,j)=>ms+reserved[j])
  // In a congested block equalise peak motion while keeping every phase visible.
  return allocatePlayback(runs.map(x=>Math.max(.01,x)),hard,free).map((ms,j)=>ms+reserved[j])
 }
 const reg=events.filter(e=>e.minute<=90).length*4,regTime=reg*REAL_MINUTE_MS/4,extraTime=(weights.length-reg)*REAL_MINUTE_MS/4;

 const budgets=[...spread(0,reg,regTime),...spread(reg,weights.length,extraTime)]
 // Nominal milestones stay at 180 s + added time. The display can use
 // spare time on either side of minute 90, without compressing a contact.
 const floor=motion.map((run,i)=>{
  const ready=timeline[i].segments.find(seg=>seg.positionReady?.kind==='wall')?.positionReady
  const travel=Math.ceil(run*1000/(60*2.79))+holds[i]
  // Reserve only normal play in the shared clock. A long dead-ball return
  // has its own presentation time and cannot speed up the next attack.
  if(ready?.restart){
   timeline[i].restartMs=Math.max(travel,ready.restart==='kickoff'?3500:2700)
   weights[i]=Math.min(weights[i],500)
   return 440
  }
  return Math.max(ready?950:holds[i]?300:42,travel)
 })
 // Keep unused first-half slack across progressive windows. A busy block
 // may use it only when the physical floor demands it.
 const available=regTime+extraTime-debt
 const reserve=Math.min(6500,Math.round(regTime*.14))
 const target=events.at(-1)?.minute<=45?Math.max(0,Math.min(regTime,available)-reserve):available
 const required=floor.reduce((a,b)=>a+b,0)
 const display=required>=target?floor:allocatePlayback(weights,floor,target)
 display.forEach((ms,i)=>{timeline[i].displayMs=ms})
 linkPaces(timeline,display)
 return budgets;
}
// Ritmo da emenda entre fases vizinhas, relativo ao ritmo médio de cada uma.
function linkPaces(timeline,display){
 const pace=display.map((ms,i)=>ms/Math.max(1,timeline[i].duration))
 for(let i=0;i<display.length;i++){
  const before=i?Math.sqrt(pace[i-1]*pace[i]):null,after=i+1<display.length?Math.sqrt(pace[i]*pace[i+1]):null
  timeline[i].paceIn=before&&clamp(before/pace[i],.5,2)
  timeline[i].paceOut=after&&clamp(after/pace[i],.5,2)
  delete timeline[i].playbackMap
 }
}
const RESTART_SETTLE_MS=550
function presentationMs(frame,nominal){
 const motion=frame?.displayMs??nominal
 return frame?.restartMs?Math.max(motion,frame.restartMs)+RESTART_SETTLE_MS:motion
}

// Contact confirmation receives at least 180 ms at 1x without changing the phase deadline.
// O ritmo de exibição muda devagar. Sem isso, o campo inteiro acelera e freia
// a cada amostra, conforme o atleta mais rápido do instante. A soma do tempo
// da fase continua a mesma, então as velocidades da transmissão não mudam.
function steadyClock(parts,free,frame){
 const run=parts.filter(p=>!p.hold),total=run.reduce((n,p)=>n+p.duration,0)
 if(run.length<3||total<=0||free<=0)return
 let pace=run.map(p=>p.play/p.duration)
 for(let pass=0;pass<14;pass++)pace=pace.map((v,i)=>(2*v+(pace[i-1]??v)+(pace[i+1]??v))/4)
 // Cada emenda entre fases usa um ritmo comum às duas.
 const mean=free/total,edge=Math.min(420,total*.45),enter=frame.paceIn&&mean*frame.paceIn,leave=frame.paceOut&&mean*frame.paceOut
 let at=0,fixed=0,open=0
 const plan=run.map((p,i)=>{
  const t=at+p.duration/2;at+=p.duration
  const head=enter?Math.max(0,1-t/edge)**2:0,tail=leave?Math.max(0,1-(total-t)/edge)**2:0
  const pin=head*(enter||0)+tail*(leave||0),rest=Math.max(0,1-head-tail)*pace[i]
  fixed+=pin*p.duration;open+=rest*p.duration
  return {pin,rest}
 })
 // Se as emendas pedirem tempo demais, a fase fica só com o ritmo suavizado.
 const scale=open>0?(free-fixed)/open:0
 if(scale<.45||scale>2.2){const k=free/run.reduce((n,p,i)=>n+pace[i]*p.duration,0);run.forEach((p,i)=>{p.play=pace[i]*k*p.duration});return}
 run.forEach((p,i)=>{p.play=(plan[i].pin+plan[i].rest*scale)*p.duration})
}
// Mesmo teto de velocidade da calibração: suavizar nunca acelera um atleta.
function capPace(parts,free){
 const run=parts.filter(p=>!p.hold),floor=run.map(p=>(p.run||0)*1000/(60*2.79)),locked=new Set()
 if(floor.reduce((n,v)=>n+v,0)>=free)return
 for(let pass=0;pass<8;pass++){
  let found=false
  run.forEach((p,i)=>{if(!locked.has(i)&&p.play<floor[i]){locked.add(i);found=true}})
  if(!found)return
  let fixed=0,open=0
  run.forEach((p,i)=>{if(locked.has(i)){p.play=floor[i];fixed+=floor[i]}else open+=p.play})
  if(open<=0)return
  const k=(free-fixed)/open
  run.forEach((p,i)=>{if(!locked.has(i))p.play*=k})
 }
}
function radarPlaybackMap(frame,budget){
 if(frame.playbackMap?.budget===budget)return frame.playbackMap;
 const parts=[];
 let start=0;
 for(const seg of frame.segments){
  const d=seg.duration,contact=seg.challengeConfirmed&&Number.isFinite(seg.challengeAt)&&seg.challengeAt<1;
  const approach=contact?d*seg.challengeAt:d;
  const travel=seg.ballStart&&seg.ballEnd?radarDistance(seg.ballStart,seg.ballEnd):0;
  const flight=['pass','clear','miss','intercept','shot','cross'].includes(seg.kind)?(seg.cut?radarDistance(seg.ballStart,seg.cut.original):travel)/d:0;
  // Use the actual paths. Reserve more time for fast runs, less for settling
  // into position. Sample the ball and all players on the same clock.
  const samples=seg.samples,count=seg.samplesCount,stride=seg.ids.length*2;
  const end=samples?Math.round(count*approach/d):1;
  for(let k=0;k<end;k++){
   const stop=Math.min(k+1,end),duration=approach*(stop-k)/end;
   let peak=0;
   if(samples)for(let i=k*stride;i<stop*stride;i+=2){
    const dx=samples[i+stride]-samples[i],dy=samples[i+stride+1]-samples[i+1];
    peak=Math.max(peak,dx*dx+dy*dy);
   }
   const rate=samples?Math.sqrt(peak)/duration:0;
   // Protect the ball as well as the players, including dead-ball restarts.
   const ix=k*6
   let ballRate=seg.xyz&&(!seg.cut||k/count<seg.cut.u)
    ?Math.hypot(seg.xyz[ix+6]-seg.xyz[ix],seg.xyz[ix+7]-seg.xyz[ix+1])/duration
    :Math.max(flight,travel/d)
   // Peak derivative of smoothstep over this sample, including goal resets.
   if(seg.kind==='reset'){
    const u=clamp(.5,k/end,stop/end)
    ballRate=travel/d*6*u*(1-u)
   }else if(seg.xyz){
    const half=j=>2*Math.hypot(seg.xyz[j+3]-seg.xyz[j],seg.xyz[j+4]-seg.xyz[j+1])/duration
    if(!seg.cut||k/count<seg.cut.u)ballRate=Math.max(half(ix),half(ix+3))
    if(seg.cut&&stop/count>=seg.cut.u&&k/count<seg.cut.u+.18)
     ballRate=Math.max(ballRate,radarDistance(seg.cut,seg.ballEnd)/(d*Math.max(.0001,Math.min(.18,1-seg.cut.u))))
   }
   const weight=duration*Math.max(.16,rate*(seg.kind==='reset'?11.4:10),ballRate/.8);
   parts.push({from:start+approach*k/end,duration,weight,run:Math.max(rate,ballRate/10)*duration});
  }
  if(contact)parts.push({from:start+approach,duration:d-approach,hold:true,weight:0});
  start+=d;
 }
 const holds=parts.filter(p=>p.hold).length,reserve=holds?Math.min(180,budget*.6/holds):0;
 const free=budget-reserve*holds,weight=parts.reduce((n,p)=>n+p.weight,0);
 if(!weight)return frame.playbackMap={budget,parts:null};
 // In compressed phases, smooth the fastest runs without taking time from contact.
 const distance=parts.reduce((sum,p)=>sum+(p.run||0),0)
 // Reserve enough time for motion first, then distribute the rest by flight and pace.
 const share=distance?Math.min(.998,distance*1000/(60*2.5*free)):0
 for(const p of parts)p.play=p.hold?reserve:free*((1-share)*p.weight/weight+share*p.run/(distance||1));
 steadyClock(parts,free,frame);
 capPace(parts,free);
 parts.at(-1).play+=budget-parts.reduce((n,p)=>n+p.play,0);
 return frame.playbackMap={budget,parts};
}
function sampleRadarPlayback(frame,elapsed,budget){
 return frame?sampleRadar(frame,sampleRadarTime(frame,elapsed,budget)):null
}
function sampleRadarTime(frame,elapsed,budget){
 if(frame.restartMs&&budget===presentationMs(frame,frame.duration))budget-=RESTART_SETTLE_MS
 const time=clamp(elapsed,0,budget),map=radarPlaybackMap(frame,budget);if(!map.parts)return frame.duration*clamp(time/budget,0,1);let t=time;for(let i=0;i<map.parts.length;i++){const p=map.parts[i];if(t<=p.play||i===map.parts.length-1){return p.from+p.duration*clamp(t/Math.max(.0001,p.play),0,1);}t-=p.play;}return frame.duration;}
function matchStepBudget(session,step){if(session.playbackBudget?.[step]!=null)return presentationMs(session.timeline?.[step],session.playbackBudget[step]);return session.timeline?.[step]?.duration??(step>=session.result.events.length*4?([2250,1200,1300][(step-session.result.events.length*4)%3]):LIVE_PHASE_MS[step%4]);}
// Carry a bounded scheduling delay across phases. Never borrow from a paused clock.
function phaseDuration(clock,key,ms,now){
 const late=clock.nextKey===key&&!clock.frozen?Math.max(0,(now-clock.due)*clock.rate)+(clock.debt||0):0
 const paid=Math.min(late,ms*.08,16*clock.rate||0)
 clock.debt=Math.min(120,late-paid)
 return Math.max(10,ms-paid)
}
function goalHold(step,type){return step%4===3&&type==='goal'?6000:0;}
function extraBroadcast(step,e){
 return goalHold(step,e?.type)+(step%4===3?breakAfter(e)?.ms||0:0)+(step%4===3&&['goal','post','penaltyMiss'].includes(e?.type)?4000:0);
}
function replaySample(frames,step,elapsed){
 // Stretch the strike across the last 2.9 seconds of a replay.
 const start=elapsed<1100;
 return sampleRadarPlayback(frames[step-(start?2:1)],start?elapsed:elapsed-1100,start?1100:2900);
}
function drawBroadcast(canvas,m,c){
 if(c.period%2)return drawRadar(canvas,m,c);
 // Os lados trocam a cada tempo, também na prorrogação.
 // Reuse mirrored coordinates on the second half. Never mutate the replay samples.
 const players=m.mirrored??=Object.create(null);
 for(const id in players)if(!m.players[id])delete players[id];
 for(const id in m.players){
  const p=m.players[id],target=players[id]??={};
  target.x=1000-p.x;target.y=p.y;
 }
 const flip=p=>p&&({...p,x:1000-p.x});
 const view={...m,players,ball:flip(m.ball),flight:m.flight&&{...m.flight,from:flip(m.flight.from)}};
 drawRadar(canvas,view,c);m.pitchTexture=view.pitchTexture;
}

// Preserve the text node so clock ticks don't invalidate structural CSS selectors.
function updatePitchText(node,value){
 if(!node)return
 const text=node.firstChild
 if(text?.nodeType===3){
  if(text.data!==value)text.data=value
 }else node.textContent=value
}

function visibleForKick(player,kick){
 return !kick||player?.id===kick.player||player?.pos==='GOL'
}
// A card belongs to the opponent who committed the foul, not its victim.
function noticePlayer(e,clubs){
 if(e.type!=='red'&&e.type!=='yellow')return {side:e.side,name:e.name}
 const side=1-e.side
 return {side,name:clubs[side].players.find(p=>p.id===e.other)?.name||''}
}
function LivePitch({onPick,highlight,zoom,home,away,event,phase=0,penalty,penPhase=0,speed=1,finished=false,paused=false,phaseClock,liveStep=0,endMinute=90,matchId,radarState,timeline,playbackBudget,onAction,goalCount=1,boardClock}){
 const positions=useMemo(()=>[fieldPositions(home),fieldPositions(away)],[home,away]);
 const overlay=useRef(null),canvasNode=useRef(null),clockNode=useRef(null),actionNode=useRef(null),footerAction=useRef(null),localMotion=useRef(null),settings=useRef(null);const motion=radarState||localMotion;if(!motion.current||motion.current.matchId!==matchId)motion.current={matchId,players:{},ball:{x:500,y:275,vx:0,vy:0},last:0,elapsed:0,identity:null,motionTime:0,rotation:0,formationBall:{x:500,y:275},trailStart:{x:500,y:275},owner:null,flight:null,lastShot:null,visualAction:'Aguardando domínio'};
 // The same notices as the broadcast, once per revealed event.
 const notices=useRef(null),noticeKey=useRef(null),aura=useRef(null),crests=useRef(null)
 useEffect(()=>{notices.current=createOverlay(canvasNode.current.parentNode);return()=>notices.current.destroy()},[])
 useEffect(()=>{
  if(phase!==3||penalty||finished||!event)return
  const key=event.minute+'/'+event.type
  if(noticeKey.current===key)return
  noticeKey.current=key
  const kind=noticeFor(event),subject=noticePlayer(event,[home,away]),team=subject.side?away:home
  const actor=event.player&&Object.values(positions[event.side?1:0]).find(z=>z.player.id===event.player)?.player,sector=actor&&auraSector(actor.pos)
  if(kind==='aura'&&actor)aura.current={id:actor.id,sector,until:performance.now()+3200}
  if(kind)notices.current?.show(kind,{color:team.color,sector,crest:kind==='goal'?crests.current?.children[event.side?1:0]?.firstElementChild?.cloneNode(true):null,detail:[subject.name,team.name].filter(Boolean).join(' · '),...(kind==='goal'&&{team:team.name,score:event.score?.join(' × '),scorer:scorerInfo(team,event.player,goalCount)})})
 },[phase,event,penalty,finished,home,away,positions])
 const side=penalty?.side??event?.side??0,dir=side===0?1:-1,flip=p=>side===1?{x:100-p.x,y:p.y}:p;
 const from=penalty?flip({x:83,y:50}):event?.from||{x:50,y:50},to=penalty?from:event?.to||from,target=penalty?flip({x:penalty.outcome==='save'?94:99,y:((penalty.aimY??275)-25)/5}):event?.target||to;
 const approach={x:clamp(from.x+(to.x-from.x)*.16,4,96),y:clamp(from.y+(to.y-from.y)*.16,4,96)};const isShot=['goal','shot','save','post','var','penaltyMiss','block'].includes(event?.type),ballTarget=penalty?(penPhase?target:from):phase===0?approach:phase===1?to:target;
 const outcome=penalty?penPhase===2:phase===3,isGoal=outcome&&(penalty?penalty.success:event?.type==='goal');
 const kits=useMemo(()=>matchKits([home,away]),[home,away])
 const ground=useMemo(()=>matchGround(home,matchId),[home,matchId])
 const actor=penalty?penalty.player:phase===0?event?.passer:event?.player;
 const removed=new Set((penalty||finished)?event?.dismissed||[]:(event?.dismissed||[]).filter(id=>!(phase<3&&event?.type==='red'&&id===event.other)));const specs=positions.flatMap((group,i)=>Object.values(group).map((base,j)=>{const p=base.player;const own=i===0?1:-1;let point={x:i===0?base.x*.78:100-base.x*.78,y:base.y};
  if(p.pos==='GOL'){point.x=i===0?5:95;point.y=clamp(50+(ballTarget.y-50)*.16,39,61);}
  else {point.x=clamp(point.x+(ballTarget.x-50)*.39+own*(i===side?5:-2),7,93);point.y=clamp(point.y+(ballTarget.y-50)*.25,6,94);}
  if(event&&!penalty){if(p.id===event.passer){point={x:clamp(approach.x-dir*1.2,4,96),y:approach.y};}if(p.id===event.player){const receive=phase>=2&&!isShot?target:to;point={x:clamp(receive.x-dir*(phase===0?4:1.1),4,96),y:receive.y};}if(p.id===event.other){point=p.pos==='GOL'?{x:side===0?95:5,y:phase>=2&&event.type==='save'?target.y:clamp(to.y,42,58)}:{x:clamp(to.x+dir*3.4,5,95),y:clamp(to.y+3,5,95)};}}
  if(penalty){if(p.id===penalty.player)point=flip({x:penPhase?82:80,y:50});else if(i!==side&&p.pos==='GOL')point=flip({x:96,y:penPhase?((penalty.diveY??275)-25)/5:50});else if(p.pos==='GOL')point=flip({x:95.5,y:14});}
  return {id:p.id,p,j,i,number:squadNo(i===0?home:away,p,j),slot:base.slot,base:screenPos({x:i===0?base.x*.78:100-base.x*.78,y:base.y}),point:screenPos(point),active:p.id===actor,special:penalty||p.id===event?.passer||p.id===event?.player||p.id===event?.other};})).filter(z=>!removed.has(z.id)&&visibleForKick(z.p,penalty));
 const identity=penalty?`p${penalty.round}-${side}-${penPhase}`:`${event?.minute||0}-${phase}`;
 settings.current={colors:[home.color,away.color],names:[home.name,away.name],firstEnd:event?.firstEnd??45,event,period:periodOf(event||undefined),selectable:!!onPick,boardClock,highlight,zoom,kits,ground,score:event?.score,away:away.id,timeline,playbackBudget,liveStep,onAction,eventType:event?.type,specs,byId:Object.fromEntries(specs.map(z=>[z.id,z])),sides:[specs.filter(z=>z.i===0),specs.filter(z=>z.i===1)],goal:screenPos(ballTarget),shotTarget:screenPos(target),actor:penalty?.player||event?.player,passer:event?.passer,identity,speed,paused,finished,phase,penalty,penPhase,isShot,side,minute:event?.minute||1,endMinute,phaseClock,clockKey:matchId+':'+liveStep,reset:!penalty&&phase===0&&from.x===50&&from.y===50&&event?.minute>1};
 useEffect(()=>{let frame,lastDraw,frames=0,slow=0,stalls=0,light=false,steady=0,quality=2,displayWidth=0;
  const canvas=canvasNode.current;
  const fit=()=>{
   displayWidth=canvas?.clientWidth||0
   if(!displayWidth)return;
   // Keep high-DPI text on small pitches. On a standard monitor avoid a
   // supersampled full-frame texture when a device pixel is already available.
   const scale=Math.min([1,1.25,2][quality],Math.max(1,window.devicePixelRatio||1));
   const width=20*Math.round(clamp(displayWidth*scale,light?600:760,[800,1100,1500][quality])/20);
   if(canvas.width!==width){canvas.width=width;canvas.height=width*11/20;lastDraw=null}
  };
  fit();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;
  if(canvas)observer?.observe(canvas);
  motion.current.last=0;const animate=now=>{const m=motion.current,c=settings.current;if(!c){frame=requestAnimationFrame(animate);return;}if((c.paused||c.finished)&&lastDraw===c&&(!c.zoom||m.cameraSettled)){frame=requestAnimationFrame(animate);return}
  // A very slow visible frame still counts. Ignore background timer throttling.
  if(!c.paused&&!c.finished&&!document.hidden&&m.last&&now>m.last){
   const interval=now-m.last
   frames++
   if(interval>26)slow++
   if(interval>=65)stalls++
   if(frames>=60||stalls>=5){
    const before=quality
    steady=slow<=1?steady+1:0
    if(stalls>=5)quality=0
    else if(slow>=6)quality=Math.max(0,quality-1)
    else if(steady>=8&&quality<2){quality++;steady=0}
    if(before!==quality){light=quality===0;fit()}
    frames=slow=stalls=0
   }
  }
  lastDraw=c;const dt=m.last?Math.min(34,Math.max(0,now-m.last)):0;m.last=now;
  const budget=c.playbackBudget?.[c.liveStep]!=null?presentationMs(c.timeline?.[c.liveStep],c.playbackBudget[c.liveStep]):c.timeline?.[c.liveStep]?.duration??(c.penalty?([2250,1200,1300][c.penPhase]||1300):LIVE_PHASE_MS[c.phase]),clock=c.phaseClock?.current,synced=clock?.key===c.clockKey;
  const pauseAfter=!c.penalty&&c.liveStep%4===3?breakAfter(c.event||undefined):null,extra=extraBroadcast(c.liveStep,c.penalty?null:c.event),total=budget+extra;
  const elapsedAll=synced&&!c.finished?clamp(total-clock.remaining+(clock.running?Math.max(0,now-clock.startedAt)*clock.rate:0),0,total):0;
  // A pause must hold the picture that is already on screen, including replay.
  if(synced&&clock.running&&!c.paused&&!clock.manual){
   clock.drawKey=c.clockKey
   clock.shownRemaining=total-elapsedAll
  }
  const party=clock?.manual?0:goalHold(c.liveStep,c.eventType),celebrating=party>0&&elapsedAll<party;
  // Replay a goal before the restart so the ball never jumps from midfield back to the net.
  const replayStart=party||budget,interval=!clock?.manual&&!!pauseAfter&&elapsedAll>=total-pauseAfter.ms;
  const replay=!clock?.manual&&extra>(party+(pauseAfter?.ms||0))&&elapsedAll>=replayStart&&elapsedAll<replayStart+4000;
  const phaseElapsed=synced?clamp(elapsedAll-(party?party+4000:0),0,budget):null;
  if(overlay.current){const label=interval?pauseAfter.label:replay?'REPLAY  •  CÂMERA LENTA':'';if(overlay.current.textContent!==label){overlay.current.textContent=label;overlay.current.className=interval?'break-screen':'replay-label';}}
  if(m.identity!==c.identity){m.identity=c.identity;m.elapsed=0;m.trailStart={x:m.ball.x,y:m.ball.y};}
  if(c.timeline?.length){const frame=c.timeline[Math.min(c.liveStep,c.timeline.length-1)],elapsed=c.finished?budget:phaseElapsed??m.elapsed,sample=clock?.manual?sampleRadar(frame,clock.raw):replay?replaySample(c.timeline,c.liveStep,elapsedAll-replayStart):sampleRadarPlayback(frame,elapsed,budget);if(sample){m.rotation=(m.rotation+radarDistance(m.ball,sample.ball)*4)%360;Object.assign(m,sample);m.elapsed=elapsed;}}else if(!c.paused&&!c.finished){m.elapsed=phaseElapsed??(m.elapsed+dt*c.speed);radarTick(m,c,dt);}const labelAction=celebrating?'Gol confirmado':interval?'Intervalo':replay?'Replay do lance':c.finished?'Encerrado':c.paused?'Pausado':m.visualAction||'Bola em jogo';if(m.lastAnnounced!==labelAction){m.lastAnnounced=labelAction;c.onAction?.(labelAction);}updatePitchText(actionNode.current,labelAction);updatePitchText(footerAction.current,labelAction);
  if(clockNode.current){
   if(m.clockStep!==c.liveStep||m.clockBudget!==c.playbackBudget){
    m.clockStep=c.liveStep;m.clockBudget=c.playbackBudget;
    const start=c.liveStep-c.phase;
    m.prior=c.playbackBudget?c.playbackBudget.slice(start,c.liveStep).reduce((a,b,i)=>a+presentationMs(c.timeline?.[start+i],b),0):LIVE_PHASE_MS.slice(0,c.phase).reduce((a,b)=>a+b,0);
    m.minuteBudget=c.playbackBudget?c.playbackBudget.slice(start,start+4).reduce((a,b,i)=>a+presentationMs(c.timeline?.[start+i],b),0):LIVE_MINUTE_MS;
   }
   const elapsed=phaseElapsed??m.elapsed,prior=m.prior,minuteBudget=m.minuteBudget,rawSecs=c.finished||c.penalty?c.endMinute*60:(c.minute-1)*60+60*clamp((prior+elapsed)/Math.max(1,minuteBudget),0,1),secs=rawSecs-(c.event?periodOffset(c.event)*60:0),label=c.penalty&&!c.finished?'PÊNALTIS':clockLabel(secs,c.period);m.sync={seconds:secs,rate:!c.paused&&!c.finished&&!c.penalty&&!replay&&!interval&&!celebrating&&phaseElapsed<budget?60000*(clock?.rate||1)/Math.max(1,minuteBudget):0};
   updatePitchText(clockNode.current,label);updatePitchText(c.boardClock?.current,label);}
  const delta=(c.score?.[c.side]||0)-(c.score?.[1-c.side]||0);
  const level=delta===0&&c.minute>=85?'EMPATE NO FIM':delta===0?'EMPATE':delta===1&&c.minute>=80?'GOL DECISIVO':delta===1?'NA FRENTE':'GOL';
  const score=[...(c.score||[0,0])];
  if(c.eventType==='goal'&&c.phase<3&&!c.penalty)score[c.side]--;
  m.tv={step:c.liveStep,away:c.away,score,replayZoom:replay||String(matchId).startsWith('replay-'),beat:elapsedAll*.006+c.liveStep*4,
   party:celebrating?{level,side:c.byId[c.actor]?.i,number:c.byId[c.actor]?.j,progress:elapsedAll/party,scorer:c.byId[c.actor]?.p.name}:null,clock:clockNode.current?.textContent,half:c.period%2?1:2,period:c.period,replay,action:labelAction,
   banner:interval?pauseAfter.banner:celebrating?'GOL!':c.paused?'PAUSADO':replay?'REPLAY':''};
  c.displayWidth=displayWidth
  c.light=light
  c.aura=aura.current&&now<aura.current.until?aura.current:null
  if(c.phase===3&&c.eventType==='red')delete m.players[c.event.other]
  drawBroadcast(canvasNode.current,m,c);
  if(c.paused||c.finished||replay||celebrating||interval||c.penalty)m.danger=null
  else{
   const owner=c.byId[m.owner]?.i??null
   const attacking=(m.danger??=dangerWatch())(now,owner,m.ball?(owner===1?1000-m.ball.x:m.ball.x)/1000:0)
   if(attacking!==null){notices.current?.show('danger',{color:c.colors[attacking],detail:c.names[attacking]});crowdSurge(canvasNode.current)}
  }
  const camera=canvasNode.current;
  if(camera&&m.ball){
   const focus=c.selectable&&c.highlight&&m.players[c.highlight]
   const active=!!focus||!!(c.zoom&&!replay&&!celebrating&&!interval&&!c.penalty);
   if(active){
    const track=focus||m.ball
    // The camera origin is a share of the canvas, which also holds the stands.
    const x=(ARENA.x+ARENA.k*clamp(c.period%2?track.x:1000-track.x,0,1000))/10,y=(ARENA.y+ARENA.k*clamp(track.y,0,550))/5.5;
    // Track fast switches more quickly than small touches near the ball.
    const travel=Math.hypot(x-(m.camX??x),y-(m.camY??y));
    const blend=1-Math.exp(-dt/(travel>20?90:155));
    m.camX=(m.camX??x)+(x-(m.camX??x))*blend;m.camY=(m.camY??y)+(y-(m.camY??y))*blend;
    m.cameraSettled=travel<.1;
    const origin=m.camX.toFixed(2)+'% '+m.camY.toFixed(2)+'%';
    if(m.lastOrigin!==origin){camera.style.transformOrigin=origin;m.lastOrigin=origin}
   }
   const scale=focus?1.6:active?1.22:1
   if(m.zoomed!==scale){camera.style.transform=active?'scale('+scale+')':'none';m.zoomed=scale}
  }
  if(c.penalty&&c.penPhase===0&&c.timeline?.[c.liveStep]?.sceneCut&&canvasNode.current){const alpha=1-clamp((phaseElapsed??m.elapsed)/Math.min(240,budget*.22),0,1);if(alpha>0){const ctx=canvasNode.current.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(11,19,27,'+alpha+')';ctx.fillRect(0,0,canvasNode.current.width,canvasNode.current.height);ctx.restore();}}
  frame=requestAnimationFrame(animate);};frame=requestAnimationFrame(animate);
  const stop=hiddenTick(now=>{cancelAnimationFrame(frame);animate(now)})
  return()=>{stop();cancelAnimationFrame(frame);observer?.disconnect();if(motion.current)motion.current.last=0;};},[]);
 const action=penalty?(penPhase===2?'Cobrança realizada':penPhase===1?'Batedor finaliza':'Batedor se prepara'):finished?'Fim de jogo':phase===0?'Construção • domínio da bola':phase===1?'Passe em movimento':phase===2?(isShot?'Finalização em curso':'Disputa pela posse'):({goal:event?.penaltyKick?'Pênalti convertido':'Gol confirmado',save:'Defesa do goleiro',post:'Bola na trave',var:'VAR • Anulado',shot:'Chute para fora',tackle:'Desarme',aura:'Aura ativada',corner:'Escanteio',foul:'Falta',yellow:'🟨 Cartão amarelo',red:'🟥 Expulsão',offside:'Impedimento',throw:'Lateral',goalkick:'Tiro de meta',injury:'Atendimento médico',cross:'Cruzamento',dribble:'Drible',block:'Chute bloqueado',penaltyMiss:'Pênalti perdido',pass:'Passe completo',passMiss:event?.interception==='control'?'Bola recuperada':'Passe errado • bola solta',build:'Posse de bola'}[event?.type]||'Bola em jogo');
 return <div className="pitch-wrap mx-auto my-3 w-full overflow-hidden rounded-xl border border-emerald-900/80 bg-[#1b4e2b] shadow-lg" style={{maxWidth:'min(740px, 108vh)'}}><div className="grid grid-cols-3 items-center gap-2 bg-[#0b131b] px-3 py-2 text-xs font-bold uppercase sm:text-xs"><span className="text-zinc-400"><span className={finished?'text-zinc-500':'text-red-400'}>●</span> Radar Tera</span><div className="radar-clock flex justify-center"><span ref={clockNode} className="rounded-md border border-emerald-500/30 bg-emerald-950/60 px-2 py-1 font-mono text-base font-black tabular-nums tracking-tight text-emerald-300 sm:text-lg" aria-label="Relógio da partida">{finished?clockLabel((endMinute-(event?periodOffset(event):0))*60,periodOf(event||undefined)):penalty?'PÊNALTIS':clockLabel((Math.max(0,(event?.minute||1)-1)-(event?periodOffset(event):0))*60,periodOf(event||undefined))}</span></div><span ref={actionNode} className="text-right text-emerald-300">{finished?'Encerrado':paused?'Pausado':action}</span></div><div className="relative overflow-hidden"><div ref={overlay} className="replay-label"/><canvas ref={canvasNode} style={onPick?{cursor:'crosshair'}:undefined} title={onPick?'Clique em um jogador para identificá-lo e segui-lo. Clique no campo para voltar.':undefined} onClick={onPick?ev=>{
  const node=ev.currentTarget,box=node.getBoundingClientRect()
  const x=((ev.clientX-box.left)*1000/box.width-ARENA.x)/ARENA.k,y=((ev.clientY-box.top)*550/box.height-ARENA.y)/ARENA.k
  let closest=24,player=''
  for(const [id,pos] of Object.entries(node.targets||{})){
   const distance=Math.hypot(x-pos.x,y-pos.y)
   if(distance<closest){closest=distance;player=id}
  }
  onPick(player)
 }:undefined} width={1500} height={825} className="block h-auto w-full" role="img" aria-label="Radar de futebol animado com jogadores e bola"/><span ref={crests} hidden aria-hidden="true"><span><TeamCrest team={home} size={96}/></span><span><TeamCrest team={away} size={96}/></span></span></div><div className="flex items-center justify-between gap-2 bg-zinc-950/90 px-3 py-2 text-xs"><span><i style={{color:kits[0].tint,WebkitTextStroke:"1px "+kits[0].trim}}>●</i> {home.name}</span><span ref={footerAction} className="hidden sm:block text-zinc-300">{action}</span><span><i style={{color:kits[1].tint,WebkitTextStroke:"1px "+kits[1].trim}}>●</i> {away.name}</span></div></div>;
}
function PitchName({name,size}){const words=name.split(' '),cut=name.length>11&&words.length>1?words.slice(1).map((_,i)=>i+1).reduce((a,b)=>Math.abs(words.slice(0,b).join(' ').length-name.length/2)<Math.abs(words.slice(0,a).join(' ').length-name.length/2)?b:a):0,lines=(cut?[words.slice(0,cut).join(' '),words.slice(cut).join(' ')]:[name]).map(x=>x.length>13?x.slice(0,12)+'…':x),w=Math.max(...lines.map(x=>x.length))*size*.56+12,top=size+14;return <><rect x={-w/2} y={top} width={w} height={lines.length*size+8} rx="5" fill="#101814" opacity=".86"/>{lines.map((x,i)=><text key={i} y={top+size*(i+1)-1} textAnchor="middle" fontSize={size} fontWeight="bold" fill="white">{x}</text>)}</>}
function TacticalPitch({team,onPlayer}){const ps=fieldPositions(team),box=useRef(null),[wide,Wide]=useState(520);useEffect(()=>{const o=new ResizeObserver(([e])=>e.contentRect.width&&Wide(e.contentRect.width));o.observe(box.current);return()=>o.disconnect()},[]);const mini=wide<420,size=mini?44:Math.min(30,Math.max(14,Math.ceil(12500/wide)));return <div ref={box} className="lineup-field overflow-x-auto rounded-xl border border-emerald-900"><PitchBase>{Object.values(ps).map(({x,y,player:p,slot})=>{const q=screenPos({x,y});return <g key={p.id} transform={`translate(${q.x} ${q.y})`} role="button" aria-label={p.name+' · '+p.pos} tabIndex={0} onClick={()=>onPlayer(p,team)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onPlayer(p,team)}}} style={{cursor:'pointer'}}><circle r={size+10} fill="#111827" stroke="#fbbf24" strokeWidth="2"/>{mini?<text y={size*.35} textAnchor="middle" fill="white" fontSize={size} fontWeight="900">{slot||p.pos}</text>:<><text y={-size*.1} textAnchor="middle" fill="#fbbf24" fontSize={size} fontWeight="900">{p.ovr}</text><text y={size*.85} textAnchor="middle" fill="white" fontSize={size*.8} fontWeight="700">{slot||p.pos}</text><PitchName name={p.name} size={size}/></>}<title>{p.name}</title></g>})}</PitchBase></div>}

// Balanced initial draws: random OVR for each athlete, with an approximately equal team average.
function balancedRoster(id,roster){const entries=roster.split('|');let values;do{values=entries.map(()=>50+Math.floor(Math.random()*11));}while(avg(values)<54.5||avg(values)>55.5);return entries.map((p,i)=>{const [name,pos]=p.split(':');return athlete(playerPrefix(id)+i,name,pos,values[i]);});}
const DIVS=['A','B','C','D'];
const BANDS={A:[80,90],B:[70,79],C:[60,69],D:[50,60]};
const GEN_PREFIX=['Atlético','União','Real','Sporting','Estrela','Grêmio','Ferroviário','Nacional','Vila','Racing'];
const GEN_SUFFIX=['Aurora','Montanha','Vale Verde','Imperial','Litoral','Horizonte','Serra Azul','Oeste','Solar','Central'];
const FIRST=['Rafael','Lucas','Gabriel','Mateus','Pedro','Bruno','André','Diego','Caio','Daniel','Igor','Felipe','Vitor','João','Thiago','Gustavo','Marcos','Leandro','Renato','Samuel'];
const LAST=['Silva','Costa','Rocha','Lima','Mendes','Ramos','Alves','Souza','Cardoso','Nunes','Pereira','Barros','Vieira','Santos','Moura','Dias','Teixeira','Martins','Moreira','Duarte'];
const genPos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MEI','PE','CA','PD'];
function genTeam(div,i,n){const id=`GEN-${div}-${i}`;const [lo,hi]=BANDS[div];const colors=['#38bdf8','#fb7185','#a3e635','#fbbf24','#a78bfa','#2dd4bf'];return {id,name:`${GEN_PREFIX[n%10]} ${GEN_SUFFIX[Math.floor(n/10)]} FC`,creator:'CPU • Clube fictício',coach:`${FIRST[n%20]} ${LAST[(n*3)%20]}`,formation:'4-3-3',motto:'Futebol, trabalho e união.',color:colors[n%colors.length],bg:'#17202c',players:genPos.map((pos,j)=>athlete(`${id}-${j}`,`${FIRST[(n+j*3)%20]} ${LAST[(n*7+j*7)%20]}`,pos,lo+Math.floor(Math.random()*(hi-lo+1))))};}
function newLeague(official){const clubs=official.filter(t=>RAW.some(r=>r[0]===t.id)).map(t=>{const players=t.players;let values=players.map(()=>55);for(let i=0;i<100&&players.length;i++){const trial=players.map(()=>50+Math.floor(Math.random()*11));if(Math.abs(avg(trial)-55)<=.5){values=trial;break;}}return {...t,players:players.map((p,i)=>({...athlete(p.id,p.name,p.pos,values[i]),foot:p.foot}))};});const officialIds=clubs.map(t=>t.id);const groups={};let n=0;for(const div of DIVS){groups[div]=div==='D'?[...officialIds]:[];while(groups[div].length<20){const t=genTeam(div,groups[div].length,n++);clubs.push(t);groups[div].push(t.id);}}return {season:1,clubs,groups,fixtures:Object.fromEntries(DIVS.map(d=>[d,returnLeg(makeTournament('league',groups[d]))])),archive:[],round:1};}
// Keep batch results compact; individual live matches keep full replay while the current season runs.
function compactResult(r){if(r.compact)return r;return {...r,compact:true,events:r.events.filter(e=>['goal','red','yellow','penaltyMiss','offside','injury','var','foul','corner','throw','goalkick','shot','save','post','block','clearance'].includes(e.type)||e.delivery).map(event=>{const {minute,type,side,name,assistName,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,text,to,target}=event;return {reason:explainPlay(event)||undefined,xG:event.xG,firstEnd:event.firstEnd,secondEnd:event.secondEnd,extraHalf:event.extraHalf,penaltyAwarded:event.penaltyAwarded,minute,type,side,name,assistName,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,text,...(["goal","post","save","shot","var","penaltyMiss"].includes(type)&&to&&target?{path:[to.x,to.y,target.x,target.y].map(Math.round)}:{})}}),teamSnapshot:r.teamSnapshot,penalties:r.penalties||[],stats:r.stats.map(({id,name,pos,team,ovr,g,a,aura,rating,influence,yellow,red,knocks,saves,key,shots,minutes,fouls})=>({id,name,pos,team,ovr,g,a,aura,rating,influence,yellow,red,knocks,saves,key,shots,minutes,fouls}))};}
// Initial division ranges are not progression targets. Each avatar develops independently.
const FICTIONAL_ALIASES=new Set(['Muralha San','Kazu Lateru','Ryu Antepipa','Taka Carrinho','Ken Quebra Galho','Ken Desarmu','Shiro Passe','Kazu Assistenzu','Naka Rede','Sujiro Kimark','Ryu Dribaru','Jão sem Sobrenome','Pote da Ganância','Dark Hole','Magic Cylinder','Trap Hole','Mirror Force','Sakuretsu Armor','Rabo de Arraia','Meia Lua Pra Frente','Cata Vento','Casemilho','Van der Saco','Alexandre Quack','Tung Tung Sahurr','Tralarero Tralala','Cachorro Orelha']);
function develop(clubs,r,news=[],context=''){
 if(r.seed)return withStream(randomStream(r.seed+':training'),()=>developRoster(clubs,r,news,context))
 return developRoster(clubs,r,news,context)
}
function developRoster(clubs,r,news,context){const byId=new Map(r.stats.map(p=>[p.id,p]));const headlines=[];const date=r.date||new Date().toISOString();const add=(team,type,text)=>headlines.push({id:r.seed?r.id+":"+headlines.length:uid(),team:team.id,type,text,date,context});const next=clubs.map(t=>{if(!r.teams.includes(t.id))return t;const side=r.teams.indexOf(t.id),won=r.score[side]>r.score[1-side]||(r.pen&&r.pen[side]>r.pen[1-side]),lost=r.score[side]<r.score[1-side]||(r.pen&&r.pen[side]<r.pen[1-side]);const candidates=t.players.filter(p=>byId.has(p.id));const fictional=candidates.filter(p=>FICTIONAL_ALIASES.has(p.name));const roll=Math.random(),subject=pick(roll<.14?fictional:candidates);let event=null;
 if(subject){if(roll<.045)event={kind:'Bastidores',text:`${subject.name}, personagem fictício, é cobrado por torcedores ao sair de uma festa. O clube pede foco nos treinos.`,mod:-.35,morale:-10};else if(roll<.085)event={kind:'Bastidores',text:`${subject.name}, personagem fictício, encontra torcedores na saída de um motel. A diretoria cobra profissionalismo na coletiva.`,mod:-.25,morale:-8};else if(roll<.14)event={kind:'Disciplina',text:`${subject.name}, personagem fictício, chega atrasado ao treino e recebe advertência interna.`,mod:-.35,morale:-6};else if(roll<.26)event={kind:'Treinamento',text:`${subject.name} se destaca no coletivo e recebe elogios da comissão técnica.`,mod:.55,morale:8};else if(roll<.34)event={kind:'Torcida',text:`A torcida de ${t.name} prepara uma recepção especial antes do próximo confronto.`,mod:.15,morale:7};else if(roll<.40)event={kind:'Preparação',text:`${t.name} realiza sessão de recuperação e trabalho físico após a partida.`,mod:.12,morale:4};else if(roll<.47)event={kind:'Coletiva',text:`A comissão técnica de ${t.name} cobra evolução do coletivo e anuncia treino tático extra.`,mod:.18,morale:2};else if(roll<.52)event={kind:'Treinamento',text:`${subject.name} enfrenta dificuldades em um exercício tático e recebe orientação individual.`,mod:-.24,morale:-3};else if(roll<.57)event={kind:'Treinamento',text:`${subject.name} melhora o aproveitamento em exercícios de sua posição.`,mod:.35,morale:5};else if(roll<.61)event={kind:'Torcida',text:`Torcedores de ${t.name} comparecem ao treino aberto para apoiar o elenco.`,mod:.12,morale:5};if(event)add(t,event.kind,event.text);}
 const players=t.players.map(p=>{const st=byId.get(p.id);if(!st)return p;const initial=p.initialOvr??p.ovr,oldExact=p.skill??p.ovr;const cup=context.startsWith('Copa #'),training=(Math.random()-.40)*.42*(trait(p)==='Regular'?.5:1);const match=clamp((st.rating-6.5)*.22,-.65,.65)+(st.g||0)*.045+(st.a||0)*.035-(st.red||0)*.18;const extra=subject?.id===p.id&&event?event.mod:0;const merit=cup?clamp(.16+(st.rating-6.5)*.18+(won?.07:0)-(st.red||0)*.18,0,.65):0;
 const delta=training+match+extra+merit,profile=withDetails(p),weights=OVR_WEIGHTS[p.pos]||OVR_WEIGHTS.MC,detail=profile.detail.map((a,i)=>{const w=weights[DETAIL_KEYS[i]]||0;const relevant=w?(.65+w/20):.18;const bonus=(st.g||0)&&['fin','att','pow'].includes(DETAIL_KEYS[i])?.04*(st.g||0):(st.a||0)&&['vis','short','cross'].includes(DETAIL_KEYS[i])?.04*(st.a||0):(st.saves||0)&&['ref','hand','div'].includes(DETAIL_KEYS[i])?.025*(st.saves||0):0;return +clamp(a+(delta*relevant+bonus)*(delta*relevant+bonus>0?growthFactor(p.ovr):1),10,99).toFixed(3);});const skill=overallExact(p.pos,detail),value=calculateOverall(p.pos,detail);const morale=clamp((p.morale??70)+(won?3:lost?-4:0)+(st.rating-6.5)*2+(subject?.id===p.id&&event?event.morale:0),25,100);const fitness=clamp((p.fitness??90)*.4+60-(st.knocks||0)*8+Math.random()*5,55,100);if(value!==p.ovr&&((Math.abs(value-p.ovr)>1)||st.rating>=8.5||st.rating<=5.5))add(t,'Evolução',`${p.name}: OVR ${p.ovr} → ${value} após avaliação de campo e treino.`);const sharedGames={...p.sharedGames}
 for(const mate of t.players)if(mate.id!==p.id&&byId.has(mate.id))sharedGames[mate.id]=Math.min(100,(sharedGames[mate.id]||0)+Math.min(st.minutes??90,byId.get(mate.id).minutes??90,90)/90)
 return {...p,sharedGames,ovrSeries:[...(p.ovrSeries||[p.ovr]),value].slice(-40),initialOvr:initial,skill,ovr:value,detail,attrs:derivedAttrs(detail),morale:Math.round(morale),fitness:Math.round(fitness),lastRating:st.rating,lastMerit:+merit.toFixed(2),lastContext:context,lastChange:value-p.ovr,lastTraining:+training.toFixed(2),lastPerformance:+match.toFixed(2),careerGames:(p.careerGames||0)+1,development:[{game:(p.careerGames||0)+1,ovr:value,rating:st.rating,training:+training.toFixed(2),performance:+match.toFixed(2),extra:+extra.toFixed(2)},...(p.development||[])].slice(0,12)};});return {...t,players};});return {clubs:next,news:[...headlines.reverse(),...news].slice(0,240)};}
// Reuse the same ten-game pages as IndexedDB. Never install getters on a live result.
function archiveSeason(matches){
 if(typeof gzipSync!=='function')return matches
 const rows=matches.map(g=>({...g,result:{...g.result}}))
 for(let i=0;i<rows.length;i+=10){
  const part=rows.slice(i,i+10)
  const bytes=gzipSync(new TextEncoder().encode(JSON.stringify(part)),{level:3})
  shrinkReports(part,bytes)
  blocks.set(part[0],{part,blob:new Blob([bytes]),gzip:true})
 }
 return rows
}
function leagueNext(l){if(!DIVS.every(d=>l.fixtures[d].games.every(g=>g.result)))return l;const ranked=Object.fromEntries(DIVS.map(d=>[d,standings(l.fixtures[d])]));const groups={};const changes={};DIVS.forEach((d,i)=>{const rows=ranked[d];rows.forEach((r,j)=>{const dest=j<4&&i>0?DIVS[i-1]:j>=16&&i<3?DIVS[i+1]:d;changes[r.id]={from:d,to:dest,rank:j+1};});groups[d]=[];});l.clubs.forEach(t=>groups[changes[t.id].to].push(t.id));const evaluation=championshipBoost(l.clubs,DIVS.flatMap(d=>l.fixtures[d].games),'Liga • Temporada '+l.season),clubs=evaluation.clubs;return {...l,season:l.season+1,round:1,clubs,groups,fixtures:Object.fromEntries(DIVS.map(d=>[d,returnLeg(makeTournament('league',groups[d]))])),archive:[{evaluation:evaluation.summary,season:l.season,champions:Object.fromEntries(DIVS.map(d=>[d,ranked[d][0].id])),changes,ranked,matches:archiveSeason(DIVS.flatMap(div=>archiveMatches(l.fixtures[div],{mode:'league',edition:l.season,div})))},...l.archive]};}
function ScoreLine({r,home,away,events,teams=[]}){
 const all=[...teams,...(r?.teamSnapshot||[]).map(t=>({...t,players:[]}))],face=e=>{const row=r?.stats?.find(p=>p.name===e.name&&p.team===r.teams?.[e.side]);return row&&all.length?<RowFace teams={all} row={row} size={30}/>:'⚽'}
 const goals=(events||r?.events||[]).filter(e=>e.type==='goal'),end=Math.max(90,...goals.map(e=>e.minute||0))
 const unrecorded=!r?.events?.length&&r?.score?.some(x=>x>0)
 return <div className="border-t border-zinc-800 pt-3 text-xs sm:text-sm">
  {goals.length>0?<div className="goal-line goal-axis" aria-hidden="true"><i className="half" style={{left:100*(r?.firstEnd||45)/end+'%'}}/>{goals.map((e,j)=><span key={j} className="goal" data-side={e.side} style={{left:100*(e.minute||0)/end+'%'}}><b aria-hidden="true">{face(e)}</b><small>{minuteLabel(e)}</small></span>)}</div>
  :<p className="goal-none">{unrecorded?'Gols registrados nas estatísticas':'Nenhum gol'}</p>}
  <div className="grid grid-cols-2 gap-6">{[0,1].map(i=><div key={i} className={i?'text-right':'text-left'}>{goals.filter(e=>e.side===i).map((e,j)=><div key={j} className="mb-2"><span className="font-bold text-emerald-300">⚽ {e.name} {minuteLabel(e)}</span>{e.assistName&&<div className="text-zinc-400">↳ {e.assistName}</div>}</div>)}</div>)}</div>
 </div>}
function MatchScore({home,away,score=[0,0],pen,label}){return <div style={{'--home':home?.color||'#026b85','--away':away?.color||'#2259ae'}} className="tera-score grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-4 text-center sm:gap-6"><div className="flex min-w-0 flex-col items-center gap-1"><TeamCrest team={home} size={74}/><div className="text-sm font-black sm:text-lg">{home?.name||'A definir'}</div>{home?.creator&&home.creator!=='A definir'&&<div className="text-xs text-zinc-400">{home.creator}</div>}<span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-amber-300">OVR {strength(home).ovr.toFixed(1)}</span></div><div><div className="text-xs font-bold uppercase tracking-widest text-amber-400">{label}</div><div key={score.join()} data-changed={score[0]+score[1]>0||undefined} className="tera-digits whitespace-nowrap font-black tabular-nums text-4xl sm:text-6xl">{score[0]} <span className="text-zinc-600">:</span> {score[1]}</div>{pen&&<div className="text-sm font-bold text-amber-400">Pênaltis {pen.join(' × ')}</div>}</div><div className="flex min-w-0 flex-col items-center gap-1"><TeamCrest team={away} size={74}/><div className="text-sm font-black sm:text-lg">{away?.name||'A definir'}</div>{away?.creator&&away.creator!=='A definir'&&<div className="text-xs text-zinc-400">{away.creator}</div>}<span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-amber-300">OVR {strength(away).ovr.toFixed(1)}</span></div></div>}
function Speed({speed,setSpeed}){return <div className="speed-options flex flex-wrap gap-1">{[.5,1,2,4].map((v,i)=><Btn key={v} aria-label={'Velocidade '+String(v).replace('.',',')+' vezes'} aria-pressed={speed===v} className={speed===v?'!border-amber-500 !text-amber-300':''} onClick={()=>setSpeed(v)}>{['0,5× Lento','1× Normal','2× Rápido','4× Turbo'][i]}</Btn>)}</div>}
function collectiveStats(events){const rows=[["Finalizações",e=>["goal","shot","save","post","var","penaltyMiss","block"].includes(e.type),false],["Escanteios",e=>e.type==="corner"||e.delivery?.kind==="corner",false],["Cruzamentos",e=>e.type==="cross"||e.delivery?.kind==="cross",false],["Cobranças de falta",e=>e.directFreeKick||e.delivery?.kind==="freeKick",false],["Impedimentos",e=>e.type==="offside",false],["Faltas",e=>["foul","yellow","red"].includes(e.type)||e.penaltyKick,true],["Amarelos",e=>e.card==="yellow"||e.card==="secondYellow",true],["Vermelhos",e=>e.type==="red",true],["Defesas",e=>e.type==="save",true]];return rows.map(([name,fn,reverse])=>{
 const counts=[0,0];for(const e of events)if(fn(e))counts[reverse?1-e.side:e.side]++;
 return [name,counts];
})}
function actionTrends(events){
 const heat=[Array(40).fill(0),Array(40).fill(0)]
 const pressure=Array.from({length:Math.max(18,Math.ceil((events.at(-1)?.minute||0)/5))},()=>[0,0])
 for(const {side,to,minute} of events){
  if(!to||!Number.isFinite(to.x)||!Number.isFinite(to.y)||!minute)continue
  heat[side][clamp(Math.floor(to.x*.08),0,7)+8*clamp(Math.floor(to.y*.05),0,4)]++
  if((side?100-to.x:to.x)>=200/3)pressure[Math.floor((minute-1)/5)][side]++
 }
 return {heat,pressure}
}
function FieldTrends({events}){
 const ref=useRef(null)
 useEffect(()=>{drawTrends(ref.current,actionTrends(events))},[events])
 return <section className="mx-auto my-3 max-w-xl"><h4 className="mb-2 font-semibold">Mapa de ações e pressão</h4><canvas ref={ref} width="600" height="310"/><small>Quanto mais intensa a cor, mais ações registradas na zona.</small></section>
}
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
// Fim de jogo: placar gigante, vencedor aceso, craque e o próximo passo.
function FullTime({r,home,away,score,pen,label,children}){
 const lead=score[0]-score[1]||(pen?pen[0]-pen[1]:0)
 const side=(team,i)=><div className="full-side" data-won={lead!==0&&(lead>0)===(i===0)} data-lost={lead!==0&&(lead>0)!==(i===0)}><TeamCrest team={team} size={132}/><h3>{team.name}</h3></div>
 return <section className="full-time" style={{'--home':home.color,'--away':away.color}} aria-label="Fim de jogo">
  <div className="full-board">{side(home,0)}<div className="full-score"><small>{r.forfeit?'W.O. • menos de sete jogadores':label}</small><strong><span>{score[0]}</span><i>×</i><span>{score[1]}</span></strong>{pen&&<em>Pênaltis {pen.join(' × ')}</em>}<b>{lead===0?'Empate':'Vitória · '+(lead>0?home:away).name}</b></div>{side(away,1)}</div>
  <div className="full-after"><MatchBest r={r} teams={[home,away]}/>{children}</div>
 </section>
}
// Janela de trocas: as últimas trocas oficiais, carta contra carta.
function TransferWall({session}){
 const [rows,show]=useState(null),[failed,fail]=useState(false)
 useEffect(()=>{let alive=true;Promise.resolve(session.trades?.()).then(v=>alive&&show((v||[]).filter(o=>o.status==='accept').slice(0,6))).catch(()=>alive&&fail(true));return()=>{alive=false}},[])
 const clubs=session.state?.clubs||[],players=clubs.flatMap(t=>t.players)
 const card=(id,club)=>{const team=clubs.find(t=>t.id===club),p=players.find(p=>p.id===id);return team&&p?<div><PlayerFoil team={team} p={p} pos={p.pos}/><small><TeamCrest team={team} size={20}/>{team.name}</small></div>:null}
 const open=session.state?.offers?.filter(o=>o.status==='pending').length||0
 return <div className="transfer-wall">
  <header className="transfer-hero"><Shuffle size={56}/><div><h1>Janela de trocas</h1><p>{open?qtd(open,'proposta aguardando resposta','propostas aguardando resposta'):'Nenhuma proposta em aberto'}</p></div><a className="transfer-go" href="/club/" target="_blank" rel="noopener">Abrir central de trocas <ChevronRight size={20}/></a></header>
  {rows&&rows.length<4&&clubs.length>0&&<section className="showcase" aria-label="Vitrine"><h3>Na vitrine</h3><div>{clubs.flatMap(t=>t.players.map(p=>({t,p}))).sort((a,b)=>b.p.ovr-a.p.ovr).slice(0,8).map(({t,p},i)=><figure key={p.id} style={{'--i':i}}><PlayerFoil team={t} p={p} pos={p.pos}/><figcaption><TeamCrest team={t} size={20}/>{t.name}</figcaption></figure>)}</div></section>}
  {failed?<p role="alert">Não foi possível consultar as trocas. Confira a conexão.</p>:!rows?<p role="status">Consultando trocas…</p>:!rows.length?<div className="trade-wait"><i aria-hidden="true">?</i><Shuffle size={32}/><i aria-hidden="true">?</i><h3>Nenhuma troca concluída ainda</h3><p>A primeira troca entre presidentes aparece aqui, carta contra carta.</p></div>:
  <div className="transfer-grid">{rows.map((o,i)=><article key={o.id} style={{'--i':i}}>{card(o.want,o.from)}<Shuffle size={28}/>{card(o.out,o.to)}</article>)}</div>}
  
 </div>
}
function MatchBest({r,teams=[]}){
 if(!r.mvp)return null
 const all=[...teams,...(r.teamSnapshot||[]).map(t=>({...t,players:[]}))],best=athleteOf(all,r.stats?.find(p=>p.id===r.mvp.id)||r.mvp)
 return <section className="mvp-card" style={{'--club':best?.team.color}}>{best&&<PlayerFoil team={best.team} p={best.p} pos={best.p.pos}/>}<div><small>Craque da partida</small><strong>{r.mvp?.name}</strong><p>{r.mvp?.influence} pontos de influência</p></div><b>{r.mvp?.rating!=null&&dec(+r.mvp.rating,1)}</b></section>
}
function PlayerRatings({r,teams=[]}){
 // Súmulas antigas podem citar clubes que mudaram de nome ou saíram do jogo.
 const all=[...teams,...(r.teamSnapshot||[]).map(t=>({...t,players:[]}))]
 const [metric,sortBy]=useState('rating')
 const [sector,filterBy]=useState('')
 const rows=r.stats.filter(p=>!sector||SECTOR(p.pos)===sector).sort((a,b)=>(b[metric]||0)-(a[metric]||0)||b.rating-a.rating)
 return <><div className="ft-sort"><label>Ordenar por <select aria-label="Ordem das notas" value={metric} onChange={e=>sortBy(e.target.value)}>{Object.entries({rating:'Nota',g:'Gols',a:'Assistências',saves:'Defesas'}).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label><label>Setor <select aria-label="Setor das notas" value={sector} onChange={e=>filterBy(e.target.value)}>{['','GOL','ZAG','MEI','ATA'].map(k=><option key={k} value={k}>{k||'Todos'}</option>)}</select></label><span>{qtd(rows.length,'atleta','atletas')}</span></div><div className="report-grid max-h-80 overflow-auto" tabIndex={0} role="region" aria-label="Notas dos atletas"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-zinc-900 text-zinc-400"><tr>{['Atleta','Clube','G','A','Def.','🟨','🟥','Nota'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{rows.map(p=><tr key={p.id} data-mvp={r.mvp?.id===p.id} className="border-t border-zinc-800"><td><span className="who"><RowFace teams={all} row={p} size={34}/>{p.name}</span></td><td>{all.find(t=>t.id===p.team)?.name||p.team}</td><td>{p.g}</td><td>{p.a}</td><td>{p.saves||0}</td><td>{p.yellow||0}</td><td>{p.red||0}</td><td className="note" data-level={p.rating>=8?'high':p.rating>=7?'good':p.rating<6?'low':''}>{dec(p.rating,1)}</td></tr>)}</tbody></table></div></>}
// Recreational prediction pool. No money, deposits, purchases, transfers or redemption.
const emptyPool=()=>({people:[],tickets:[]});
// "90 min" não inclui a prorrogação. Só a classificação usa o resultado final.
function legOutcome(leg,r){const [h,a]=r.regular||r.score,total=h+a,out=h>a?'H':h<a?'A':'D';switch(leg.market||'result'){case 'result':return leg.pick===out;case 'double':return leg.pick.includes(out);case 'total':return leg.pick==='O'?total>2.5:total<2.5;case 'btts':return leg.pick==='Y'?h>0&&a>0:!(h>0&&a>0);case 'qualify':return winner(r)===r.teams[leg.pick==='H'?0:1];default:return false;}}
function resolveBetTickets(pool,predicate,result=null){if(!pool)return pool;const credits={};const tickets=pool.tickets.map(ticket=>{if(ticket.status!=='pending')return ticket;const original=ticket.legs||[{matchKey:ticket.matchKey,pick:ticket.pick,market:'result',odds:ticket.odds,status:'pending'}];let changed=false;const legs=original.map(l=>{if(l.status!=='pending'||!predicate(l.matchKey))return l;changed=true;return {...l,status:result?(legOutcome(l,result)?'won':'lost'):'void',...(result?{score:result.score}:{})};});if(!changed)return ticket;const lost=legs.some(l=>l.status==='lost'),pending=legs.some(l=>l.status==='pending'),allVoid=legs.every(l=>l.status==='void');const status=lost?'lost':pending?'pending':allVoid?'void':'won';const actualOdds=legs.reduce((n,l)=>n*(l.status==='void'?1:l.odds),1);const credit=status==='won'?Math.round(ticket.stake*actualOdds):status==='void'?ticket.stake:0;if(status!=='pending')credits[ticket.person]=(credits[ticket.person]||0)+credit;return {...ticket,legs,status,credit,...(result&&legs.length===1?{score:result.score}:{})};});return {...pool,tickets,people:pool.people.map(p=>({...p,balance:p.balance+(credits[p.id]||0)}))};}
function settlePool(pool,key,result){return key?resolveBetTickets(pool,k=>k===key,result):pool;}

function archiveMatches(t,meta){return (t?.games||[]).filter(g=>g.result).map(g=>({...meta,gameId:g.id,result:compactResult(g.result)}));}
function saveCupArchive(d){return d.tournament?[...(d.cupArchive||[]),...archiveMatches(d.tournament,{mode:'cup',edition:d.edition})]:d.cupArchive||[];}
const matchIndex=new WeakMap();
function historyMatches(d){if(matchIndex.has(d))return matchIndex.get(d);const entries=[...(d.cupArchive||[]),...archiveMatches(d.tournament,{mode:'cup',edition:d.edition}),...(d.league?.archive||[]).flatMap(a=>a.matches||[]),...DIVS.flatMap(div=>archiveMatches(d.league?.fixtures?.[div],{mode:'league',edition:d.league?.season,div})),...d.friendlies.map(result=>({mode:'friendly',edition:result.edition,sourceMode:result.mode,result}))];const unique=new Map();for(const entry of entries)unique.set(entry.result.id,entry);
 const sorted=Array.from(unique.values()).sort((a,b)=>String(b.result.date||'').localeCompare(String(a.result.date||'')));matchIndex.set(d,sorted);return sorted;}
function nextReady(t,teams){return (t?.games||[]).find(g=>!g.result&&sides(g,t).length===2&&sides(g,t).every(id=>id&&validTeam(teamOf(teams,id))));}
function editRoster(clubs,clubId,rows,formation,coach){if(formation&&!TACTICS[formation])throw Error('Formação inválida.');const club=teamOf(clubs,clubId);if(!club)return clubs;const existing=new Map(club.players.map(p=>[p.id,p]));const players=rows.map(row=>{const old=existing.get(row.id),name=row.name.trim(),pos=row.pos;if(!name||!POS.includes(pos))throw Error('Preencha nome e posição.');const detail=old?withDetails(old).detail:detailProfile(pos,Number(row.ovr)||55,row.id);const value=calculateOverall(pos,detail);const base=old||athlete(row.id,name,pos,value);return {...base,name,pos,heightCm:row.heightCm,weightKg:row.weightKg,foot:['E','D'].includes(row.foot)?row.foot:undefined,detail:[...detail],ovr:value,attrs:derivedAttrs(detail),skill:overallExact(pos,detail),aura:AURAS[SECTOR(pos)]};});if(new Set(players.map(p=>p.id)).size!==players.length)throw Error('Não é possível salvar atletas duplicados.');return clubs.map(t=>t.id===clubId?{...t,players,formation:formation||t.formation,coach:typeof coach==='string'?coach.trim().slice(0,100):t.coach}:t);}
function cancelCup(data){const t=data.tournament;if(!t||t.games.every(g=>g.result))return data;const pool=resolveBetTickets(data.pool||emptyPool(),k=>k.startsWith('cup:'+data.edition+':'));return {...data,cupArchive:saveCupArchive(data),tournament:null,edition:data.edition+1,pool,cancelledCups:[{edition:data.edition,format:t.format,date:new Date().toISOString(),played:t.games.filter(g=>g.result).length,total:t.games.length},...(data.cancelledCups||[])]};}
function closeFriendlyPool(pool,key,draft,result){return resolveBetTickets(settlePool(pool,key,result),k=>k.startsWith('friendly:'+draft+':'));}
function betMarkets(home,away,knockout){
 const p=chances({rates:goalRates(strength(home).ovr,strength(away).ovr)})
 const make=(market,title,choices)=>({market,title,choices:choices.map(([pick,label])=>({pick,label,odds:price(p[market][pick])}))})
 return [make('result','Resultado • 90 min',[['H','1 • '+home.name],['D','X • Empate'],['A','2 • '+away.name]]),
  make('double','Dupla chance',[['HD','1X'],['HA','12'],['DA','X2']]),
  make('total','Total de gols',[['O','Mais de 2,5'],['U','Menos de 2,5']]),
  make('btts','Ambas marcam',[['Y','Sim'],['N','Não']]),
  ...(knockout?[make('qualify','Classificação / vencedor',[['H',home.name],['A',away.name]])]:[])]
}
const GROUNDS={
 LIM:['Arena do Limoeiro','#196741','#f3e794',14,'Pomar','Vamos, Limoeiro!'],
 KMK:['Arena do Sol Nascente','#e63646','#ffcd70',0],
 MBJ:['Arena Chapa Quente','#692711','#f8bb52',10,'Bonde da Chapa','Banhaball, fome de gol!'],
 REU:['Estádio do Olhar Rubro','#bc163b','#fc8377',2],
 CFC:['Arena dos Assassins','#072544','#6bc9ff',3,'A Irmandade','Ninguém escapa dos 90 minutos!'],
 PAR:['Estádio Roda de Capoeira','#0d9c64','#ffd154',4],
 JRF:['Caldeirão do Jalimba','#8f2543','#c8edfa',5],
 MLB:['San Siro B','#c12635','#d9dce6',6],
 XPP:['Arena Cartoon','#101326','#fc4398',11,'Torcida Animada','Resenha, raça e caos!'],
 IJU:['Fortaleza Rubra','#68172c','#f4d58a',12,'Legião Rubra','A fortaleza treme, o United chegou!'],
 GDF:['Caldeirão Esmeralda','#06452e','#f7d474',13,'Inferno Verde','Ferve, ferve, caldeirão!'],
 SLF:['Hospício da Fiel Loucura','#6538cf','#b8ef57',8],
 TTS:['Arena do Tamborzão','#ce3e26','#ffaf48',9]
};
function venue(t){
 const generic=String(t?.name||'Tera').replace(/\s+F\.?C\.?$/i,'');
 const n=Array.from(generic).reduce((a,b)=>a+b.charCodeAt(0),0);
 const [name,color,trim,style,stand,chant]=GROUNDS[t?.id]||['Estádio '+generic,t?.color||'#3564cd','#e1f7ff',n%10];
 return {name:t?.groundName?.trim()||name,color,trim,style,stand,chant};
}
const Stadium=React.memo(function Stadium({team}){
 const g=venue(team)
 return <section className="home-ground" style={{'--stands':g.color,'--edge':g.trim}}><StadiumArt {...g}/><div><h3>{g.name}</h3>{g.stand&&<p>Torcida {g.stand}</p>}</div></section>
});
function matchGround(team,id){
 const g=venue(team),seed=Array.from(String(id).replace(/^replay-/,''),c=>c.charCodeAt(0)).reduce((x,y)=>x+y,0);
 return {...g,club:team.id,night:seed%2===0,weather:['Céu aberto','Nublado','Chuva','Céu aberto','Garoa'][seed%5]};
}
function commentaryLine(e,clubs,fast){
 if(!e)return '';
 const who=e.name||'',team=clubs[e.side].name;
 if(e.type==='goal'){
  const diff=e.score[e.side]-e.score[1-e.side];
  const moment=diff===0&&e.minute>=85?'Empate no fim! ':diff===0?'Tudo igual! ':diff===1&&e.minute>=80?'Na reta final! ':'';
  const cry=!fast&&venue(clubs[e.side]).chant;
  return ['Gol do ','É rede! Gol do ','Marcou o ','Bola no fundo da rede! Gol do '][e.minute%4]+team+'! '+(fast?'':moment+who+'! '+e.score.join(' a ')+(cry?'! '+cry:''));
 }
 if(fast&&!['red','penaltyMiss','var'].includes(e.type))return '';
 const lines={cross:who+' levanta na área!',tackle:'Desarme preciso!',clearance:'Afasta a defesa!',throw:'Lateral para o '+team,goalkick:'Tiro de meta para o '+team,red:'Cartão vermelho! Expulsão!',yellow:'Cartão amarelo!',save:'Defendeu o goleiro!',post:'Na trave!',penaltyMiss:'Perdeu o pênalti!',var:'Gol anulado pelo VAR!',offside:'Impedimento marcado.',shot:who+' manda pra fora!',corner:'Escanteio para o '+team,dribble:who+' parte pra cima!',block:'A defesa bloqueia!',passMiss:'Passe errado!',foul:'Falta para o '+team};
 if(e.loose)return (e.type==='save'?'Espalmou! ':'Bola dividida! ')+e.loose.name+' ganha a sobra!';
 if(e.type==='save'&&e.delivery)return 'Cabeceio de '+who+'! O goleiro segurou!';
 if(e.type==='pass'&&e.counter&&e.minute%3!==0)return team+' dispara em contra-ataque!';
 if(e.type==='red'&&e.minute>=80)return 'Vermelho na reta final! Um a menos em campo!';
 if(e.interception||e.directFreeKick||e.penaltyPlan?.outcome==='save')return e.text;
 if(e.delivery?.kind==='freeKick'&&e.type==='clearance')return 'A defesa afasta a cobrança!';
 if(e.delivery?.kind==='freeKick'&&e.type==='save')return 'Recebeu a cobrança, bateu! O goleiro segurou!';
 if(e.counter&&e.type==='shot')return 'O contra-ataque termina com a bola pra fora!';
 if(e.type==='post'&&e.minute>=85)return 'Na trave! Quase no fim do jogo!';
 if(e.type==='pass'&&e.intent==='run'&&e.minute%2)return who+' recebe nas costas da marcação!';
 if(e.type==='save'&&e.minute>80&&e.score[e.side]<e.score[1-e.side])return 'Salvou a vantagem! O goleiro segurou a pressão do '+team+'!';
 if(e.type==='shot'&&e.minute>=88&&e.score[e.side]<=e.score[1-e.side])return 'Era a chance do '+team+'! A bola passou por fora.';
 if(e.type==='corner'&&e.minute>=85)return 'O relógio aperta. Escanteio pro '+team+'!';
 if(e.type==='goalkick')return 'O goleiro chama o time pra sair jogando.';
 if(e.type==='block'&&e.counter)return 'Fechou o caminho e parou o contra-ataque!';
 if(e.type==='yellow'&&e.minute>=75)return 'Amarelo nessa reta final. Falta pro '+team+'!';
 const phrases={
  cross:[who+' cruza!','Vem bola na área!','Levantamento do '+team+'!'],
  clearance:['Afasta a defesa!','Tira o perigo!','A defesa alivia!'],
  passMiss:['Errou o passe!','Não chegou ao companheiro!','Bola perdida pelo '+team+'!'],
  offside:['Subiu a bandeira!','Posição irregular!','Impedimento do '+team+'!'],
  save:['O goleiro leva a melhor!','Buscou no canto, grande defesa!','Parou nas mãos do goleiro!'],
  post:['Bateu na trave!','A trave salvou!','Caprichosamente na trave!'],
  shot:[who+' tentou, mas não acertou o alvo!',who+' chutou para fora!','Saiu pela linha de fundo!'],
  block:['Travado na hora do chute!','Fechou a defesa!','Não passou pelo bloqueio!'],
  tackle:['No tempo certo, recuperou!','Roubada de bola!','Interrompeu o ataque!'],
  dribble:[who+' encara a marcação!',who+' parte para o drible!','Vai no mano a mano, '+who+'!'],
  corner:['Escanteio para o '+team+'!','Bola na área, vem o escanteio!','Ganhou o escanteio!']
 };
 if(e.type==='pass'&&e.minute%3===0&&e.intent)return ({switch:'Virou o jogo para '+who+'!',run:who+' recebe em profundidade!',escape:'Sai da pressão o '+team+'!',reset:'Volta a bola, sem pressa.',link:'Passe certo para '+who+'!'})[e.intent];
 if(e.minute>=85&&e.type==='save'&&e.score[0]===e.score[1])return 'Defendeu! Continua tudo igual!';
 if(phrases[e.type])return phrases[e.type][(e.minute+e.side)%3];
 return lines[e.type]||(e.minute%4===0&&['pass','build'].includes(e.type)?who+' com a bola.':'');
}
const Narration=/* @__PURE__ */React.lazy(async()=>{
 const {createNarration}=await import('./Narracao.jsx')
 return {default:createNarration({GROUNDS,venue,classic,commentaryLine,cls,Btn})}
})
class VoicePanel extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  return this.state.failed?<small role="status">Narração indisponível nesta partida</small>:
   <React.Suspense fallback={<small>Carregando áudio…</small>}><Narration {...this.props}/></React.Suspense>
 }
}

// Broadcast elements remain local to each match.
function MatchPreview({data,home,away,onKickoff,stage,show}){
 const [open,setOpen]=useState(!!show),[side,setSide]=useState(0),clubs=[home,away],t=clubs[side];
 const auto=!!onKickoff;
 const {labels}=openingRows(t.formation),finalWave=labels.length
 const initial=auto&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:finalWave
 const [wave,setWave]=useState(initial)
 function choose(i){setSide(i);setWave(initial===0?0:openingRows(clubs[i].formation).labels.length)}
 const [hold,setHold]=useState(()=>auto&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const kickoff=useRef(onKickoff);
 useEffect(()=>{kickoff.current=onKickoff;},[onKickoff]);
 useEffect(()=>{
  if(!auto||hold)return;
  const timer=setTimeout(()=>{if(wave<finalWave)setWave(wave+1);else if(side===0)choose(1);else kickoff.current();},wave===finalWave?3800:2000);
  return ()=>clearTimeout(timer);
 },[auto,hold,side,wave,finalWave]);
 const derby=!show&&classic(home.id,away.id),final=!show&&/grande final|^final$/i.test(stage||''),semi=!show&&/semi/i.test(stage||'');
 return <div className={'match-intro '+(final?'cup-final':semi?'cup-semi':derby?'cup-derby':'')} data-side={side} data-wave={wave} data-complete={wave===finalWave}>
 {(derby||final||semi)&&<div className="big-stage" style={{backgroundImage:'linear-gradient(105deg,'+home.color+'85,#071225 48%,'+away.color+'85)'}}><TeamCrest team={home} size={32}/><small>{home.formation}</small><Trophy size={23}/><b>{final?'GRANDE FINAL':semi?'SEMIFINAL':'CLÁSSICO'}</b><span>{derby?home.name+' × '+away.name:final?'Uma partida pela taça':'Vale uma vaga na decisão'}</span><small>{away.formation}</small><TeamCrest team={away} size={32}/></div>}
 {derby&&data&&<DerbyForm {...{data,home,away}}/>}
 {auto?<div className="intro-actions">
  <strong>TERA TV <span>• {side+1}/2</span></strong>
  <button type="button" onClick={()=>setHold(v=>!v)}>{hold?'Continuar':'Pausar'}</button>
  <button type="button" onClick={onKickoff}>Pular <ChevronRight size={16}/></button>
 </div>:!show&&<button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}><Users size={16}/><b>{home.formation}</b><span>{open?'Fechar apresentação':'Apresentar titulares'}</span><b>{away.formation}</b><ChevronRight size={16}/></button>}
 {(auto||open)&&<div className="squad-stage" style={{'--strip':t.color||'#60cbff'}}>
 {!show&&(/\bfinal\b/i.test(stage||'')||classic(home.id,away.id))&&<div className="big-night">{/\bfinal\b/i.test(stage||'')?'★ '+stage:'Clássico oficial'} · {venue(home).name}</div>}<div className="squad-sides">{clubs.map((club,i)=><button key={club.id} type="button" aria-pressed={side===i} onClick={()=>{setSide(i);setWave(openingRows(club.formation).labels.length);if(auto)setHold(true);}}><TeamCrest team={club} size={32}/><span><small>{i?'Visitante':'Mandante'}</small>{club.name}</span></button>)}</div>
 <div className="squad-id" aria-live="polite"><TeamCrest team={t} size={56}/><div><small>{venue(home).name} · Titulares</small><h3>{t.name}</h3><p>Técnico · {t.coach||'A definir'}</p></div><b>{wave===finalWave?t.formation:(wave+1)+'/'+(finalWave+1)}</b></div>
 <div className="opening-card" key={'intro'+side}>
 <small>{stage||'Apresentação'} · {side?'Visitante':'Mandante'}</small>
 <div>{clubs.map(club=><div key={club.id}><TeamCrest team={club} size={48}/><b>{club.name}</b><small>{club.formation}</small></div>)}</div>
 <p>{venue(home).name}</p>
 <strong>Em destaque · {tacticalLineup(t).map(z=>z.player).filter(Boolean).sort((a,b)=>b.ovr-a.ovr)[0]?.name}</strong>
 </div>
 <div className="wave-rail">{[...labels,wave===finalWave?t.formation:'Esquema'].map((name,i)=><button type="button" key={i} aria-pressed={wave===i} onClick={()=>{setWave(i);if(auto)setHold(true)}}>{name}</button>)}</div>
 <IntroFormation wave={wave} key={t.id} team={t} onBrowse={()=>{if(auto)setHold(true)}}/>
 {final&&<details onToggle={e=>{if(e.currentTarget.open)setHold(true)}}><summary>Comparar os dois esquemas</summary>
 <div className="final-pair">{clubs.map(club=><section key={club.id}><b>{club.name} · {club.formation}</b><IntroFormation team={club} wave={10} onBrowse={()=>setHold(true)}/></section>)}</div></details>}
 <details><summary>Ver movimentação no campo</summary><LineupBoard key={t.id} team={t}/></details>
 <button type="button" className="squad-next" onClick={()=>auto&&side===1?onKickoff():choose(1-side)}>{auto&&side===1?'Começar partida':'Ver '+clubs[1-side].name}<ChevronRight size={16}/></button>
 </div>}</div>
}
const chants={KMK:'Nasce o sol, balança a rede!',REU:'O dragão acordou!',CFC:'A City atacou!',PAR:'A roda fechou!',JRF:'Explode o caldeirão!',MLB:'Forza, Milan B!',SLF:'É loucura na arquibancada!',TTS:'Bate o tambor!'};
function useStands(goal,paused,done,volume,clubId){
 const [on,setOn]=useState(false),audio=useRef(null);
 function toggle(){
  if(on){setOn(false);return}
  try{
   if(!audio.current){
    const ctx=new (window.AudioContext||window.webkitAudioContext)(),buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const wave=buf.getChannelData(0);let last=0;
    for(let i=0;i<wave.length;i++){last=last*.87+(Math.random()-.5)*.15;wave[i]=last}
    const out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
    for(const [i,rate] of [1,.83,1.22].entries()){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pulse=ctx.createOscillator(),depth=ctx.createGain();
     source.buffer=buf;source.loop=true;source.playbackRate.value=rate;filter.type='bandpass';filter.frequency.value=[470,830,1450][i];filter.Q.value=.8;
     pulse.frequency.value=[.33,.52,.75][i];depth.gain.value=.23;gain.gain.value=.52;pulse.connect(depth).connect(gain.gain);source.connect(filter).connect(gain).connect(out);pulse.start();source.start(0,i*.63);
    }
    audio.current={ctx,out}
   }
   audio.current.ctx.resume().then(()=>setOn(true)).catch(()=>setOn(false));
  }catch{setOn(false)}
 }
 useEffect(()=>()=>{audio.current?.ctx.close();audio.current=null},[]);
 useEffect(()=>{
  if(!audio.current)return;
  const {ctx,out}=audio.current,time=ctx.currentTime;
  out.gain.cancelScheduledValues(time);
  out.gain.setTargetAtTime(on&&!paused&&!done?(goal?.91:.24)*volume:0,time,.1);
  if(goal&&on&&!paused&&!done)out.gain.setTargetAtTime(.24*volume,time+1,.5);
 },[on,goal,paused,done,volume]);
 useEffect(()=>{
  if(on&&!paused&&!done&&audio.current){
   const {ctx,out}=audio.current;
   if(goal||!audio.current.playing)supportBeat(ctx,out,clubId);
  }
  if(audio.current)audio.current.playing=on&&!paused&&!done;
 },[on,paused,done,goal,clubId]);
 return [on,toggle]
}
function FieldTools({root,clubId,goal,paused,done}){
 const [focus,Focus]=useState(false),[crowd,Crowd]=useState(.72),[on,toggle]=useStands(goal,paused,done,crowd,clubId);
 useEffect(()=>{
  const esc=e=>{if(e.key==='Escape')Focus(false)},sync=()=>{if(!document.fullscreenElement)Focus(false)};
  window.addEventListener('keydown',esc);document.addEventListener('fullscreenchange',sync);
  return()=>{window.removeEventListener('keydown',esc);document.removeEventListener('fullscreenchange',sync)}
 },[]);
 useEffect(()=>{const target=root.current;if(!target)return;target.classList.toggle('stadium-view',focus);if(focus)target.scrollTop=0;return()=>target.classList.remove('stadium-view')},[focus]);
 useEffect(()=>{
  if(!done)return
  Focus(false)
  if(root.current&&document.fullscreenElement===root.current)document.exitFullscreen().catch(()=>{})
 },[done])
 function expand(){
  const el=root.current;
  if(focus){Focus(false);if(document.fullscreenElement===el)document.exitFullscreen().catch(()=>{});return}
  Focus(true);if(el?.requestFullscreen)el.requestFullscreen().catch(()=>Focus(true))
 }
 return <div className="field-tools"><button type="button" aria-pressed={on} disabled={done} onClick={toggle}><Users size={15}/>Torcida {on?'ligada':'desligada'}</button>
 {on&&<label>Torcida {Math.round(crowd*100)}% <input type="range" min="0" max="1" step=".05" value={crowd} onChange={e=>Crowd(+e.target.value)}/></label>} <button type="button" aria-pressed={focus} onClick={expand}>{focus?'Sair da tela cheia':'Tela cheia'} <span aria-hidden="true">⛶</span></button></div>
}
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
// Duelo de atributos: uma barra por lado, sempre na cor do clube.
function ComparePlayers({pair,clubs}){
 const labels=['Ritmo','Chute','Passe','Defesa','Físico','Mental'],vals=pair.map(p=>derivedAttrs(withDetails(p).detail))
 const rows=[['OVR',...pair.map(p=>p.ovr)],...labels.map((l,i)=>[l,...vals.map(v=>Math.round(v[i]))])]
 return <section className="trade-graph" aria-label="Comparar atletas" style={duelTones(...clubs)}>
 <h3>Atributos lado a lado</h3>
 {rows.map(([label,x,y])=><div className="mirror" key={label}><b data-best={x>y}>{x}</b><i><span style={{width:x+'%'}}/></i><small>{label}</small><i><span style={{width:y+'%'}}/></i><b data-best={y>x}>{y}</b></div>)}
 </section>
}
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
function GameList({t,teams,selected,onSelect}){
 const [filter,F]=useStoredFilter("fixture-status",''),[search,Q]=useStoredFilter("fixture-query",'');
 const games=t.games.filter(g=>(!filter||(filter==='done'?g.result:!g.result))&&[g.stage,...sides(g,t).map(id=>teamOf(teams,id)?.name)].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 return <><div className="fixture-filter"><input className={cls.input} aria-label="Buscar fase ou clube" placeholder="Buscar fase ou clube" value={search} onChange={e=>Q(e.target.value)}/><select aria-label="Situação do jogo" className={cls.input} value={filter} onChange={e=>F(e.target.value)}><option value="">Todos os jogos</option><option value="done">Encerrados</option><option value="pending">A disputar</option></select></div>
 {!games.length&&<p>Nenhum jogo corresponde aos filtros.</p>}{[...new Set(games.map(g=>g.stage))].map(stage=><details key={stage} className="ct-box short-stage" open><summary>{stage}<small>{games.filter(g=>g.stage===stage&&g.result).length} de {games.filter(g=>g.stage===stage).length}</small></summary><div className="round-games">{games.filter(g=>g.stage===stage).map(g=><MatchCard key={g.id} {...{g,t,teams,selected,onSelect}}/>)}</div></details>)}</>
}

// Menu "···": ações raras ou de risco, sempre fora do caminho principal.
function MoreMenu({label,children}){
 const [open,Open]=useState(false),root=useRef(null)
 useEffect(()=>{
  if(!open)return
  const away=e=>{if(!root.current?.contains(e.target))Open(false)},key=e=>{if(e.key==='Escape')Open(false)}
  document.addEventListener('pointerdown',away);document.addEventListener('keydown',key)
  return()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',key)}
 },[open])
 return <div className="more-menu" ref={root}><button type="button" aria-label={label} title={label} aria-expanded={open} onClick={()=>Open(!open)}><i/><i/><i/></button>
 {open&&<div onClick={e=>{if(e.target.closest('button'))Open(false)}}>{children}</div>}</div>
}
function GameReport({r,teams,onClose}){
 const [part,Part]=useState('resumo')
 const [home,away]=r.teams.map((id,i)=>teamOf(teams,id)||r.teamSnapshot?.[i])
 return <Modal title={r.stage||'Súmula'} onClose={onClose}><div className="game-report" style={{'--home':home?.color,'--away':away?.color}}><div className="report-score"><TeamCrest team={home} size={64}/><strong>{home?.name}</strong><b>{r.score.join(' × ')}{r.pen&&<small>Pênaltis {r.pen.join(' × ')}</small>}</b><strong>{away?.name}</strong><TeamCrest team={away} size={64}/></div>
 <div className="report-tabs" role="group" aria-label="Partes da súmula">{[['resumo','Resumo'],['lances','Lances e notas']].map(([id,label])=><button key={id} type="button" aria-pressed={part===id} onClick={()=>Part(id)}>{label}</button>)}</div>
 <div className="report-part" key={part}>{part==='resumo'?<>{r.events?.some(e=>e.type==='goal')&&<ScoreLine r={r} teams={teams}/>}<MatchBest r={r} teams={teams}/><MatchStats events={r.events} clubs={[home,away]}/><Discipline events={r.events}/></>
 :<><ArchiveReplay r={r} names={[home?.name,away?.name]}/><ShotReview events={r.events} names={[home?.name,away?.name]}/><PlayerZones maps={fieldData.get(r)}/><PlayerRatings r={r} teams={teams}/></>}</div></div></Modal>
}
const starOf=t=>tacticalLineup(t).map(z=>z.player).filter(Boolean).sort((a,b)=>b.ovr-a.ovr)[0]
// Todos os encontros entre os dois, em qualquer competição, e a fase de cada um.
function Retrospect({data,home,away}){
 const all=useMemo(()=>historyMatches(data),[data])
 const games=all.filter(({result:r})=>r.teams.includes(home.id)&&r.teams.includes(away.id))
 const wins=id=>games.filter(({result:r})=>winner(r)===id).length
 const recent=club=>all.filter(({result:r})=>r.teams.includes(club.id)).slice(0,5)
 return <div className="duel-past"><div className="past-total">{[[home.name,wins(home.id)],['Empates',games.filter(({result:r})=>!winner(r)).length],[away.name,wins(away.id)]].map(([name,n],i)=><span key={i}><b>{n}</b>{name}</span>)}</div>
 {games.length?<ul>{games.slice(0,5).map(({result:r,mode,edition})=>{const i=r.teams.indexOf(home.id);return <li key={r.id}><span>{({cup:'Copa #'+edition,league:'Liga, temporada '+edition,friendly:'Amistoso'})[mode]}</span><strong>{r.score[i]} × {r.score[1-i]}</strong><span>{r.pen&&'Pênaltis '+r.pen[i]+' × '+r.pen[1-i]}</span></li>})}</ul>:<p>Este será o primeiro encontro entre os dois clubes.</p>}
 <div className="ft-duo">{[home,away].map(club=><FormStrip key={club.id} games={recent(club)} club={club}/>)}</div></div>
}
// O confronto: estádio do mandante ao fundo, craque de cada lado e um só bloco de início.
// Último jogo disputado, numa faixa só, para o palco ficar com o que vem.
function LastResult({g,ids,teams,open}){
 const clubs=ids.map(id=>teamOf(teams,id)),r=g.result
 if(!clubs.every(Boolean))return null
 return <button type="button" className="last-result" onClick={open}><small>Último resultado</small><TeamCrest team={clubs[0]} size={28}/><b>{clubs[0].name}</b><strong>{r.score[0]} × {r.score[1]}</strong><b>{clubs[1].name}</b><TeamCrest team={clubs[1]} size={28}/><em>{r.pen?'Pênaltis '+r.pen.join(' × '):'Ver súmula'}</em></button>
}
function Arena({data,home,away,match,onStart,speed,setSpeed,drama,setDrama,busy,head,compact,onNext,onPick,action,past}){
 const [panel,Open]=useState(past?'past':''),[report,Report]=useState(false),r=match?.result
 if(!home||!away)return <section className="arena-duel" data-empty="true">{head}<p>Este jogo ainda espera os dois clubes.</p></section>
 const clubs=[home,away],short=r?[]:clubs.filter(t=>!validTeam(t)),derby=classic(home.id,away.id)
 const goals=i=>r?.events?.filter(e=>e.type==='goal'&&e.side===i)||[]
 const side=i=>{
  const t=clubs[i],star=starOf(t),scorers=goals(i)
  return <div className="duel-club" data-side={i} data-lost={!!r&&!!winner(r)&&winner(r)!==t.id}>
   {!compact&&star&&<PlayerFoil team={t} p={star} pos={star.pos}/>}
   <div><span><TeamCrest team={t} size={compact?52:68}/><b>{dec(strength(t).ovr,1)}<small>OVR</small></b></span><strong>{t.name}</strong>
   {onPick&&<button type="button" className="ct-link" disabled={busy} onClick={()=>onPick(i)}>Trocar {i?'visitante':'mandante'}</button>}
   {scorers.length>0&&<ul>{scorers.slice(0,3).map((e,j)=><li key={j}>{e.name} {minuteLabel(e)}</li>)}{scorers.length>3&&<li>e mais {scorers.length-3}</li>}</ul>}</div></div>
 }
 const tones=homeTones(...clubs),views=[['xray','Raio-X'],['squads','Apresentar titulares'],['past','Retrospecto']]
 return <><section className="arena-duel" data-compact={!!compact} style={{'--home':tones[0],'--away':tones[1]}}>
  <StadiumArt {...venue(home)}/>
  {head}
  <div className="duel-body">{side(0)}
  <div className="duel-start"><p>{match?.stage!=='Amistoso'&&match?.stage?.replace(/ • /g,', ')}{derby&&<span className="tag">Clássico</span>}</p>
   {r?<><div className="duel-score">{r.score[0]}<i>:</i>{r.score[1]}</div>{r.pen&&<small>Pênaltis {r.pen.join(' × ')}</small>}
    <div className="duel-actions">{action}{onNext&&<Btn gold={!action&&!compact} disabled={busy} onClick={onNext}>Próximo jogo</Btn>}<Btn onClick={()=>Report(true)}>Ver súmula</Btn></div></>
   :short.length?<p role="alert">Elenco incompleto: {short.map(t=>t.name).join(' e ')}. Complete a escalação em Times.</p>
   :<><Btn gold className="duel-play" disabled={busy} onClick={()=>onStart(false,false)}><Play size={18}/> Rodar Jogo Ao Vivo</Btn>
    <div className="duel-actions"><Btn disabled={busy} onClick={()=>onStart(true,false)}>Resultado Rápido</Btn><Btn disabled={busy} onClick={()=>onStart(false,true)}>Jogo com Drama Máximo</Btn></div>
    <div className="duel-options"><div role="group" aria-label="Velocidade">{[.5,1,2,4].map(v=><button key={v} type="button" aria-label={'Velocidade '+String(v).replace('.',',')+' vezes'} aria-pressed={speed===v} onClick={()=>setSpeed(v)}>{String(v).replace('.',',')}×</button>)}</div>
    <label><input type="checkbox" checked={drama} onChange={()=>setDrama(!drama)}/> Drama imprevisível</label></div></>}
  </div>{side(1)}</div>
  {!r&&!short.length&&<div className="duel-views">{views.map(([k,label])=><button key={k} type="button" aria-expanded={panel===k} onClick={()=>Open(panel===k?'':k)}>{label}</button>)}</div>}
 </section>
 {!r&&!short.length&&panel&&<Panel className="duel-panel p-5">{panel==='xray'?<PreviewStats a={home} b={away}/>:panel==='past'?<Retrospect {...{data,home,away}}/>:<MatchPreview show data={data} stage={match?.stage} key={home.id+away.id} home={home} away={away}/>}</Panel>}
 {report&&r&&<GameReport r={r} teams={data.league?.clubs&&match?.round?data.league.clubs:data.teams} onClose={()=>Report(false)}/>}</>
}
function fullCommentary(text,clubs){let out=text||'';for(const t of clubs||[]){if(!t?.id||!t.name||t.id===t.name)continue;for(const [before,after] of [['GOOOOL DO ','!'],['Escanteio para ',';'],['',' joga com '],['Tiro livre para ','.'],['Arremesso lateral para ','.'],['Tiro de meta para ','.'],['',' trabalha a posse.']])out=out.split(before+t.id+after).join(before+t.name+after);}return out.replace(/\.{2}(?=\s|$)/g,'.');}
const liveEventLabels={goal:['⚽','Gol'],red:['🟥','Expulsão'],yellow:['🟨','Cartão amarelo'],save:['🧤','Defesa'],shot:['↗','Finalização'],post:['⚽','Na trave'],var:['VAR','Revisão'],penaltyMiss:['⚽','Pênalti perdido'],foul:['!','Falta'],offside:['⚑','Impedimento'],corner:['⚑','Escanteio'],injury:['+','Atendimento'],aura:['✦','Aura'],block:['◆','Bloqueio'],tackle:['◆','Desarme'],cross:['↗','Cruzamento'],clearance:['◆','Corte aéreo'],dribble:['↝','Drible'],pass:['↔','Passe'],passMiss:['↔','Passe errado'],build:['●','Posse'],throw:['↔','Lateral'],goalkick:['↗','Tiro de meta']};
const majorLiveEvents=new Set(['goal','red','yellow','save','shot','post','var','penaltyMiss','foul','offside','corner','injury','aura','block','clearance']);
function explainPlay(e){
 if(!e)return ''
 return [e.bootHit&&('Desarme com o pé '+(e.bootHit.foot==='E'?'esquerdo':'direito')+' durante a condução.'),e.lookAway&&'O passador olhou para outro alvo antes de soltar a bola.',e.remembered&&'O atleta recuperou a posição de um colega visto recentemente.',e.originalReceiver&&'O portador reviu a linha de passe e mudou o destino.',
 e.pressUnit&&'Após a perda, três jogadores pressionam as saídas.',
 e.exitSteal&&'O marcador esperou a saída do drible para atacar a bola.',
 e.keeperAction&&('Defesa com '+e.keeperAction.part+' • '+e.keeperAction.style),
 e.contactRead?.unstable>.32&&'O giro antes do chute prejudicou o equilíbrio.',
 e.duelChoice&&('Cara a cara • '+e.duelChoice),
 e.trap&&'O zagueiro comandou o avanço da linha para tentar o impedimento.',
 e.cornerHold?'O time protege a vantagem junto à bandeira.':e.slowPlay?'Com vantagem no fim, a equipe segura a posse.':null,
 e.quickThrow&&'O goleiro acelerou a reposição.',
 e.overload&&'O ataque encontrou superioridade perto da bola.',
 e.cover&&'Um meio-campista cobriu o corredor do lateral.',
 e.curved&&'O atacante abriu em curva para permanecer em posição legal.',
 e.changes?.join(' · ')].filter(Boolean).slice(0,2).join(' ')
}
function readPositions(frames,count,roster){
 const group=new Map(roster.map(p=>[p.id,p.team])),samples=[],links=new Map()
 for(let i=0;i<Math.min(count*4,frames?.length||0);i++){
  const steps=frames[i]?.segments||[],tail=steps.at(-1)
  if(tail?.samples){
   const offset=tail.samplesCount*tail.ids.length*2
   tail.ids.forEach((id,j)=>samples.push([id,tail.samples[offset+j*2],tail.samples[offset+j*2+1]]))
  }
  for(const s of steps){
   const a=s.start.owner,b=s.end.owner
   if(s.kind!=='pass'||s.cut||s.offside||a===b||!group.has(a)||group.get(a)!==group.get(b))continue
   const key=JSON.stringify([a,b]),q=links.get(key)||{a,b,n:0}
   q.n++;links.set(key,q)
  }
 }
 return {samples,links:[...links.values()].sort((a,b)=>b.n-a.n)}
}
function athleteMetrics(frames,count,id,events){
 const stats={distance:0,speed:0,xa:0,created:0,progressive:0}
 if(!id)return stats
 for(const e of events){
  if(e.creator===id){stats.created++;stats.xa+=e.xA||0}
  if(e.passer===id&&e.progressive)stats.progressive++
 }
 for(let i=0;i<Math.min(count*4,frames?.length||0);i++){
  for(const s of frames[i].segments){
   const j=s.ids.indexOf(id)
   if(j<0||!s.samples||s.sceneCut||s.shootout||!s.duration)continue
   const stride=s.ids.length*2
   for(let n=0;n<s.samplesCount;n++){
    const a=n*stride+j*2,b=a+stride
    const d=Math.hypot(s.samples[b]-s.samples[a],s.samples[b+1]-s.samples[a+1])
    stats.distance+=d;stats.speed=Math.max(stats.speed,d*s.samplesCount*1000/s.duration)
   }
  }
 }
 return stats
}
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
function ChanceStrip({events,teams}){
 const shots=events.filter(e=>e.xG>0)
 const totals=[0,0]
 for(const e of shots)totals[e.side]+=e.xG
 return <div className="chance-strip" aria-label="Gols esperados e últimas finalizações">
 <span>{totals[0].toFixed(2).replace('.',',')}</span>
 <div>{shots.slice(-12).map((e,i)=><i key={i} data-side={e.side} data-goal={e.type==='goal'}
  style={{height:Math.min(22,5+e.xG*32)}} title={teams[e.side].name+' · '+e.minute+'′ · '+e.xG.toFixed(2)+' xG'}/>)}</div>
 <small>Gols esperados</small>
 <span>{totals[1].toFixed(2).replace('.',',')}</span></div>
}
function LiveCommentary({events,home,away,done,paused,penalties=[],currentAction}){const [filter,F]=useStoredFilter("commentary",'all');const clubs=[home,away];
useEffect(()=>{const node=currentAction?.current;if(!node)return;const watch=new MutationObserver(()=>{if(!calm(node))node.animate([{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})});watch.observe(node,{childList:true,characterData:true,subtree:true});return ()=>watch.disconnect()},[done,currentAction]);const list=events.filter(e=>filter==='all'||majorLiveEvents.has(e.type));return <Panel className="flex h-full min-h-0 flex-col overflow-hidden p-3 sm:p-4"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-black"><Radio size={17} className="text-red-400"/> Lance a lance</h3><span className="text-xs text-zinc-400">{done?'Encerrado':paused?'Pausado':'● Ao vivo'}</span></div><div className="mb-2 flex items-center gap-1 border-b border-zinc-700 pb-2"><Btn gold={filter==='all'} onClick={()=>F('all')}>Todos</Btn><Btn gold={filter==='highlights'} onClick={()=>F('highlights')}>Destaques</Btn><span className="ml-auto text-xs text-zinc-400">{list.length+penalties.length} {list.length+penalties.length===1?'lance':'lances'}</span></div>{!done&&<div className="now-line mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2"><div className="text-xs font-bold uppercase text-emerald-300">Lance em execução</div><div ref={currentAction}>Saída de bola</div></div>}<div className="min-h-[200px] max-h-[390px] flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-1 xl:min-h-0 xl:max-h-none" aria-label="Narração em ordem do lance mais recente"><div className="space-y-1.5">{[...penalties].reverse().map((p,i)=><div key={'pen-'+p.round+'-'+p.side} className="rounded-lg border border-zinc-700 bg-zinc-950/50 p-2 text-sm"><div className="mb-1 flex items-center gap-2 text-xs"><b className="font-mono text-amber-300">PÊN.</b><b className={p.success?'text-emerald-300':'text-red-300'}>{p.success?'⚽ Convertido':p.outcome==='save'?'🧤 Defesa':'Para fora'}</b><span className="ml-auto text-zinc-400">{p.score.join(' × ')}</span></div><p>{p.name} • {clubs[p.side]?.name}</p></div>)}{[...list].reverse().map((e,i)=>{const [symbol,label]=liveEventLabels[e.type]||['●','Lance'];const tint=e.type==='goal'?'border-emerald-500/40 bg-emerald-500/10 text-emerald-200':e.type==='red'?'border-red-500/40 bg-red-500/10 text-red-200':e.type==='yellow'?'border-amber-500/40 bg-amber-500/10 text-amber-200':e.type==='save'||e.type==='var'?'border-sky-500/30 bg-sky-500/5 text-sky-200':'border-zinc-700/60 bg-zinc-950/35 text-zinc-200';const club=clubs[['red','yellow','foul','save','block','tackle'].includes(e.type)?1-e.side:e.side];return <div key={e.minute+'-'+e.type} data-kind={e.type} data-latest={!done&&i===0||undefined} className={'feed-card rounded-lg border p-2 '+tint}><div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"><b className="font-mono tabular-nums text-amber-300">{minuteLabel(e)}</b><span className="font-bold">{symbol} {label}</span><span className="ml-auto text-xs text-zinc-400">{club?.name}</span></div><p className="text-[13px] leading-relaxed">{fullCommentary(e.text,clubs)}</p>{e.type==='goal'&&e.assistName&&<div className="mt-1 text-xs text-emerald-300">Assistência: {e.assistName}</div>}</div>})}</div>{!list.length&&!penalties.length&&<p className="py-5 text-center text-sm text-zinc-400">{filter==='all'?'Aguardando os primeiros lances...':'Nenhum destaque registrado até o momento.'}</p>}</div></Panel>;}
function LiveShape({event}){
 const ref=useRef(null)
 // Fica pequeno sobre a torcida, na base do campo, sem cobrir a jogada.
 const [host,Host]=useState(null)
 React.useLayoutEffect(()=>Host(document.querySelector('.live-stage .pitch-wrap')),[])
 useEffect(()=>{if(host&&ref.current)ref.current.replaceChildren(...event.formations.map(tacticalStrip))},[host,event])
 const news=<div className="shape-news" role="status"><span ref={ref}/><span>{event.changes.map(change=><b key={change}>{change}</b>)}</span></div>
 return host?createPortal(news,host):null
}
// Placar da transmissão: um só, com minuto, autores dos gols, chutes e cartões.
function LiveBoard({home,away,score,pen,paused,visible,penalty,pp,extra,clockRef,period}){
 const finishes=collectiveStats(visible)[0][1]
 const side=(team,i)=>{
  const mine=visible.filter(e=>e.side===i),theirs=visible.filter(e=>e.side!==i),goals=mine.filter(e=>e.type==='goal')
  const shots=finishes[i],yellow=theirs.filter(e=>e.type==='yellow'||e.card==='secondYellow').length,red=theirs.filter(e=>e.type==='red').length
  return <div className="board-club" data-side={i}><TeamCrest team={team} size={64}/><div><strong>{team.name}</strong>
   <p>{goals.map((e,j)=><span key={j}>{e.name||e.player} {minuteLabel(e)}</span>)}</p>
   <small>{qtd(shots,'chute','chutes')}{yellow>0&&<i data-card="yellow" title="Cartões amarelos">{yellow}</i>}{red>0&&<i data-card="red" title="Cartões vermelhos">{red}</i>}</small></div></div>
 }
 return <section className="live-board" style={{'--home':home.color,'--away':away.color}} aria-label={'Placar: '+home.name+' '+score[0]+', '+away.name+' '+score[1]}>
  {side(home,0)}
  <div className="board-mid"><b key={score.join()} data-goal={score[0]+score[1]>0||undefined}>{score[0]}<i>×</i>{score[1]}</b>{pen&&<em>Pênaltis {pen.join(' × ')}</em>}
   <span className="board-clock">{paused?'Pausa':<span ref={clockRef}/>}</span><small>{penalty?penalty.round+'ª · '+penalty.name+' · '+(pp===2?(penalty.success?'Gol!':penalty.outcome==='save'?'Defendeu!':'Para fora!'):pp?'Na bola…':'Preparando…'):[period,extra].filter(Boolean).join(' · ')}</small></div>
  {side(away,1)}
 </section>
}
function Live({data,navigate,session,onKickoff,teams,speed,setSpeed,paused,setPaused,onSkip,liveStep,phaseClock,nextGame,onNext,radarState}){const root=useRef(null);React.useLayoutEffect(()=>{if(session&&!session.opening&&!session.done&&window.innerWidth>=1024)window.scrollTo(0,0)},[session?.result.id,session?.opening]);const [follow,Follow]=useState(''),[zoom,Zoom]=useState(false),[floating,Float]=useState(false),action=useRef(null),[pane,Pane]=useState('');
 // The commentary repeats the pitch label. A change of label must not render
 // the entire broadcast, team sheets, charts and event history.
 const SetAction=label=>updatePitchText(action.current,label),boardClock=useRef(null)
 const count=session?.result.events.length??0
 const revealedCount=Math.min(count,Math.floor((liveStep+1)/4))
 const shown=useMemo(()=>session?.result.events.slice(0,revealedCount),[session?.result.events,revealedCount])
 const r=session?.result
 const home=session&&(session.home||teamOf(teams,r.teams[0]))
 const away=session&&(session.away||teamOf(teams,r.teams[1]))
 // All four phases can share the same statistics until an event is revealed.
 const liveStats=useMemo(()=>{
  if(!shown||session.done||session.opening)return null
  const notes=shown.map(e=>({...e,text:fullCommentary(e.text,[home,away])}))
  return <><MatchStats events={shown}/><Discipline events={notes}/></>
 },[shown,home,away,session?.done,session?.opening])
 useEffect(()=>{Follow('')},[session?.result.id]);const nextButton=nextGame&&<div className="my-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3"><div><div className="text-xs font-bold uppercase text-amber-300">Próximo jogo • {nextGame.stage}</div><div className="font-bold">{nextGame.label}</div></div><Btn gold onClick={onNext}><Play size={16}/> Iniciar próximo jogo <ChevronRight size={16}/></Btn></div>;if(!session)return <Panel className="on-hold p-5"><Scene draw={emptyGoal}/><h2>Nenhuma partida no ar</h2>{nextButton||<><p>Abra o campeonato ou monte um amistoso para começar a transmissão.</p><div className="flex flex-wrap justify-center gap-3"><Btn gold onClick={()=>navigate('cup')}>Campeonato</Btn><Btn onClick={()=>navigate('friendly')}>Amistoso</Btn></div></>}</Panel>;if(session.opening&&!session.done)return <MatchPreview data={data} stage={r.stage} key={r.id} home={home} away={away} onKickoff={onKickoff}/>;
 const done=session.done;const main=r.events.length*4;const inPen=!done&&liveStep>=main;const idx=done?r.events.length-1:Math.min(r.events.length-1,Math.floor(liveStep/4));const phase=done?3:liveStep%4;const event=r.events[idx];const visible=done?r.events:shown;const pi=Math.max(0,Math.floor((liveStep-main)/3));const pp=(liveStep-main)%3;const penalty=inPen?r.penalties[pi]:null;const revealed=done?r.penalties:inPen?r.penalties.slice(0,pi+(pp===2?1:0)):[];const score=done?r.score:visible.at(-1)?.score||[0,0];const pen=done?r.pen:inPen?revealed.at(-1)?.score||[0,0]:null;const minute=done?r.end:liveStep===0?0:event?.minute||0;const views=done?[['replay','Replay'],['stats','Estatísticas'],['feed','Lances']]:[['feed','Lances'],['stats','Números'],['venue','Estádio']];const view=views.some(v=>v[0]===pane)?pane:views[0][0];const tabs=<div className="live-tabs" role="group" aria-label="Painel da partida">{views.map(([id,label])=><button type="button" key={id} aria-pressed={view===id} onClick={()=>Pane(id)}>{label}</button>)}</div>
 const extra=stoppageLabel({...r,minute})
 const feed=<><MatchReading key={'MatchReading-'+r.id} events={visible} timeline={session.timeline} r={r} home={home} away={away}/><LiveCommentary key={'LiveCommentary-'+r.id} events={visible} home={home} away={away} done={done} paused={paused} penalties={revealed} currentAction={action}/></>
 const shootout=(inPen||done&&r.pen)&&<div className="mt-4 rounded-xl border border-amber-500/30 p-4"><h3 className="font-black text-amber-400">Drama máximo • Pênaltis</h3>{penalty&&<div className="my-3 text-lg font-bold">{penalty.name} x {penalty.keeper} • {pp===0?'Respira fundo...':pp===1?'Partiu para a bola...':penalty.success?'🟢 GOL':penalty.outcome==='save'?'🧤 DEFENDEU':'🔴 FORA'}</div>}<div className="grid grid-cols-2 gap-3">{[0,1].map(i=><div key={i}><div className="mb-2 font-bold">{i?away.name:home.name}</div>{revealed.filter(p=>p.side===i).map((p,j)=><div key={j} className="border-t border-zinc-800 py-1 text-xs">{j+1}. {p.name} • {p.success?'🟢 GOL':p.outcome==='save'?'🧤 DEFENDEU':'🔴 FORA'} <span className="text-zinc-500">{p.score.join('×')}</span></div>)}</div>)}</div></div>
 return <div ref={root} className="broadcast"><Panel className={"tv-panel live-screen p-3 sm:p-4 "+(done?"finished-tv":"playing-tv")}>
 <div className="live-top"><span className="live-flag" data-on={!done}>{done?'Transmissão encerrada':'Ao vivo'}</span><span>{session.mode==='league'?(session.kind==='friendly'?'Liga':'Liga · Série '+session.div):'Copa'} · {r.stage}</span><span>{venue(home).name}</span></div>
 {done?<div className="score-live"><FullTime {...{r,home,away,score,pen}} label={r.extraTimePlayed?'Fim da prorrogação':'Fim de jogo'}>{session.kind!=='friendly'&&(nextButton||<p>Nenhum próximo jogo disponível nesta competição.</p>)}</FullTime></div>
 :<LiveBoard {...{home,away,score,pen,paused,visible,penalty,pp,extra}} clockRef={boardClock} period={inPen?'Disputa':PERIODS[periodOf({...event,minute:Math.max(1,minute)})]}/>}
 {done&&tabs}
 <div className={done?'live-done':'match-grid live-grid'}>
 {!done&&<div className="live-stage">{!done&&<LivePitch boardClock={boardClock} goalCount={visible.filter(e=>e.type==='goal'&&e.player===event?.player).length||1} onPick={Follow} highlight={follow} zoom={zoom} key={r.id} home={home} away={away} event={event} phase={phase} penalty={penalty} penPhase={pp} speed={speed} finished={done} paused={paused} phaseClock={phaseClock} liveStep={liveStep} endMinute={r.end} matchId={r.id} radarState={radarState} timeline={session.timeline} playbackBudget={session.playbackBudget} onAction={SetAction}/>}{!done&&<div className={'live-buttons my-3 flex flex-wrap gap-2 '+(floating&&!done?'ct-float':'')}><div className="ft-rates" role="group" aria-label="Ritmo da transmissão" onKeyDown={e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const buttons=Array.from(e.currentTarget.querySelectorAll('button')),i=buttons.indexOf(e.target)
 if(i<0)return
 const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key]
 if(next==null)return
 e.preventDefault();e.stopPropagation()
 const target=buttons[clamp(next,0,buttons.length-1)]
 target.focus();target.click()
}}><small>{r.dramaMax?"Drama Máximo":r.drama?"Drama":"Normal"}</small>{[.5,1,2,4].map(v=><button type="button" key={v} aria-label={'Velocidade '+String(v).replace('.',',')+' vezes'} aria-pressed={speed===v} onClick={()=>setSpeed(v)}>{String(v).replace('.',',')}×</button>)}</div><select aria-label="Velocidade da partida" className="air-speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.5,1,2,4].map(v=><option key={v} value={v}>{v}x</option>)}</select>
 <details className="air-options"><summary title="Câmera e controles">Câmera</summary><select aria-label="Acompanhar atleta" className="air-speed" value={follow} onChange={e=>Follow(e.target.value)}><option value="">Sem atleta fixo</option>{r.stats.map(p=><option key={p.id} value={p.id}>{p.team===home.id?home.name:away.name} · {p.name}</option>)}</select>{!done&&<Btn onClick={()=>{Follow('');Zoom(!zoom)}}>{zoom?'Campo inteiro':'Seguir bola'}</Btn>}{!done&&<Btn onClick={()=>Float(!floating)}>{floating?'Soltar':'Fixar controles'}</Btn>}</details><Btn disabled={done} onClick={()=>{
 const clock=phaseClock.current
 if(!paused&&clock.running&&clock.drawKey===clock.key&&Number.isFinite(clock.shownRemaining)){
  clock.running=false;clock.remaining=clock.shownRemaining;clock.frozen=true
 }
 if(paused)clock.frozen=false
 setPaused(!paused)
 }}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'Continuar':'Pausar'}</Btn><FieldTools root={root} clubId={((inPen?penalty?.side:event?.type==='goal'?event.side:0)===1?away:home).id} goal={inPen?pp===2&&penalty?.success:phase===3&&event?.type==='goal'} paused={paused} done={done}/><Btn disabled={done} onClick={onSkip}><FastForward size={16}/> Pular p/ Fim</Btn></div>}</div>}
 {!done&&<div className="live-rail">{tabs}
  <div className="live-pane" hidden={view!=='feed'}>{shootout}{visible.at(-1)?.changes?.length>0&&<LiveShape key={visible.length} event={visible.at(-1)}/>}{feed}</div>
  <div className="live-pane" hidden={view!=='stats'}><MatchPulse events={visible} home={home} away={away} possession={possessionShare(session.timeline,visible.length)}/><ChanceStrip teams={[home,away]} events={visible}/>{liveStats}</div>
  <div className="live-pane" hidden={view!=='venue'}><div className="venue-live"><Stadium team={home}/></div><p className="live-note">{matchGround(home,r.id).night?"Noite":"Dia"} · {matchGround(home,r.id).weather}</p><div className="tv-plans">{[home,away].map((team,i)=><span key={team.id}>{team.name}: {team.formation}{event?.shifts?.[i]===1?', busca o empate':event?.shifts?.[i]===-1?', protege a vantagem':''} {(i===0)===!!(periodOf(event||undefined)%2)?'→':'←'}</span>)}</div><div className="live-sound"><VoicePanel key={'VoicePanel-'+r.id} home={home} away={away} r={r} event={event} step={liveStep} phase={phase} penalty={penalty} pp={pp} paused={paused} done={done} speed={speed}/></div></div>
 </div>}
 {done&&<>
  {view==='replay'&&<div className="live-pane"><MatchDigest r={r} plain/><Highlights key={r.id} timeline={session.timeline} {...{r,home,away,radarState}}/></div>}
  {view==='stats'&&<div className="live-pane result-grid"><ResultDetails r={r} noBest/></div>}
  {view==='feed'&&<div className="live-pane"><ScoreLine r={r}/>{shootout}<div className="finished-feed">{feed}</div></div>}
 </>}
 </div></Panel></div>}
function LeagueRatings({t,current,teams}){
 const played=t.games.filter(g=>g.result).reverse();
 const [id,select]=useStoredFilter('league-ratings-'+(t.div||''),current?.result?current.id:'');
 const game=played.find(g=>g.id===id)||played[0];
 return <Panel className="p-4">{game?<><label>Partida concluída<select className={cls.input} value={game.id} onChange={e=>select(e.target.value)}>
 {played.map(g=><option key={g.id} value={g.id}>Rodada {g.round} · {sides(g,t).map(x=>teamOf(teams,x)?.name).join(' × ')} · {g.result.score.join('–')}</option>)}</select></label><div className="ft-duo">{sides(game,t).map(id=><FormStrip key={id} games={played.filter(g=>g.round<=game.round)} club={teamOf(teams,id)}/>)}</div><PlayerRatings r={game.result}/></>:<Empty icon={Medal} title="Nenhuma súmula ainda">Conclua um jogo desta série para comparar os dois elencos.</Empty>}</Panel>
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
// All projections below are ephemeral and leave the tournament untouched.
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

function ResultPages({items,label,render}){
 const [offset,Offset]=useState(0)
 const count=items.length
 const start=Math.min(offset,Math.max(0,Math.floor((count-1)/6)*6))
 if(!count)return <p role="status">Nenhum resultado nesta seleção.</p>
 return <div className="imp-links ft-pages">
 {items.slice(start,start+6).map(render)}
 {count>6&&<nav aria-label={label}>
 <button type="button" disabled={!start} onClick={()=>Offset(start-6)}>Anterior</button>
 <span role="status" aria-atomic="true">{start+1}–{Math.min(start+6,count)} de {count}</span>
 <button type="button" disabled={start+6>=count} onClick={()=>Offset(start+6)}>Próxima</button>
 </nav>}
 </div>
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


// Zonas da tabela: título, acesso e queda.
const zoneOf=(i,div)=>!div?i===0?'title':'':i===0?'title':i<4&&div!=='A'?'rise':i>=16&&div!=='D'?'fall':''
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
// Um jogo em duas linhas: escudo, nome e placar. Quem perdeu apaga.
function MatchCard({g,t,teams,selected,onSelect,focus,next}){
 const ids=sides(g,t),r=g.result,won=winner(r),names=ids.map(id=>teamOf(teams,id)?.name||'A definir')
 return <button type="button" className="game-card" data-game={g.id} data-next={next===g.id} data-path={!!focus&&ids.includes(focus)} aria-current={selected===g.id||undefined} title={g.stage} disabled={!ids.every(Boolean)}
  aria-label={g.stage+': '+names.join(' × ')+(r?', '+r.score.join(' a ')+(r.pen?', pênaltis '+r.pen.join(' a '):''):'')} onClick={()=>onSelect(g.id)}>
  {ids.map((id,i)=>{const team=teamOf(teams,id);return <span key={i} data-lost={!!won&&won!==id} data-won={!!won&&won===id} style={team&&{'--club':brighten(team.color)}}><TeamCrest team={team} size={26}/><em>{names[i]}</em>{r&&<b>{r.score[i]}{r.pen&&<small>({r.pen[i]})</small>}</b>}</span>})}</button>
}
// A chave inteira em uma tela: o caminho de quem venceu acende até a taça.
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
const cardStats=p=>(p.pos==='GOL'?[['ELA','div'],['MAN','hand'],['REP','kick'],['REF','ref'],['POS','gpos'],['RIT','acc']].map(([a,k])=>[a,Math.round(detailValue(withDetails(p).detail,k))]):['RIT','CHU','PAS','DRI','DEF','FÍS'].map((a,i)=>[a,groupRatings(withDetails(p).detail)[i]]));
function PlayerCard({p,t}){
 const change=p.ovr-(p.initialOvr??p.ovr);
 return <div className="athlete-view"><header className="identity-pin"><TeamCrest team={t} size={32}/><strong>{p.name}</strong><span>{p.pos} · {p.ovr} OVR</span></header><div style={{'--club':t.color,borderColor:p.ovr>=85?'#87f8ff':p.ovr>=75?'#facc64':p.ovr>=65?'#cbd5e1':'#d59c78'}} className="player-pass relative overflow-hidden rounded-2xl border p-5" >
 <div className="card-ribbon"><span> {p.ovr>=85?'Diamante':p.ovr>=75?'Ouro':p.ovr>=65?'Prata':'Bronze'} • {p.pos}</span><span>{trait(p)}</span></div>
 <div className="pass-foil"><PlayerFoil team={t} p={p} pos={p.pos}/></div><div className="text-sm text-zinc-400 text-center">{t.name}</div><div className="mt-3 rounded bg-amber-500/10 p-2 text-sm text-amber-300">✦ {p.aura}{p.competitionDevelopment?.some(x=>x.average>=8)&&<strong className="block">★ Destaque • média 8+</strong>}{p.careerGames>=50&&<strong className="block">◆ Veterano • {qtd(p.careerGames,'jogo','jogos')}</strong>}</div><div className="mt-4 grid grid-cols-3 gap-2">{cardStats(p).map(([a,v])=><div key={a} className="rounded bg-black/30 p-2 text-center"><div className="text-xs text-zinc-400">{a}</div><div className="text-xl font-black">{v}</div><progress value={v} max="99" aria-label={a}/></div>)}</div></div>
 <GrowthPlot p={p}/>{p.collective!=null&&<small>Último ajuste coletivo de atributos · {p.collective>0?'+':''}{p.collective.toFixed(2)}</small>}<div className="growth-strip"><span>OVR inicial <b>{p.initialOvr??p.ovr}</b></span><strong>{change>0?'+':''}{change} OVR</strong><span>Atual <b>{p.ovr}</b></span></div>
 <Panel className="p-4"><div className="ft-attributes">{Object.entries({pace:'Ritmo',pass:'Passe',finish:'Finalização',dribble:'Drible',defend:'Defesa',keeper:'Goleiro'}).filter(([k])=>k!=='keeper'||p.pos==='GOL').map(([k,label])=>{
 const value=Math.round(ability(p,k))
 return <label key={k}>{label}<meter value={value} max="100"/><b>{value}</b></label>
 })}</div><OvrPlot p={p}/><p className="mb-3 text-sm text-zinc-300"><b>{leftFoot(p)?"Canhoto":"Destro"} · {trait(p)}</b> • {({Decisivo:'Busca mais finalizações após os 70 minutos.',Criativo:'Participa mais dos passes e cruzamentos.',Ousado:'Assume mais dribles.',Regular:'Menor variação nos treinos.'})[trait(p)]}</p><h3 className="mb-2 font-black text-amber-300">Desenvolvimento individual</h3><div className="grid grid-cols-2 gap-2 text-sm"><span>OVR inicial: {p.initialOvr??p.ovr}</span><span>Variação total: {p.ovr-(p.initialOvr??p.ovr)>=0?'+':''}{p.ovr-(p.initialOvr??p.ovr)}</span><span>Moral: {p.morale??70}/100</span><span>Condição: {p.fitness??90}/100</span><span>Última nota: {p.lastRating??'—'}</span><span>Jogos: {p.careerGames||0}</span><span>Treino: {p.lastTraining??'—'}</span><span>Desempenho: {p.lastPerformance??'—'}</span>{p.lastContext?.startsWith('Copa #')&&<span className="col-span-2 text-emerald-300">{p.lastContext} • Mérito +{p.lastMerit} antes dos pesos e do ajuste por OVR</span>}</div>{p.competitionDevelopment?.length>0&&<div className="mt-4 rounded-lg border border-amber-500/25 p-3"><h4 className="mb-2 font-bold text-amber-300">Avaliações de fim de campeonato</h4>{p.competitionDevelopment.map((x,i)=><div key={i} className="mb-2 border-b border-zinc-800 pb-2 text-xs"><b>{x.context}</b> • {qtd(x.games,'jogo','jogos')} • Nota média {x.average.toFixed(2)}<div>Gols: {x.goals} • Assistências: {x.assists} • Bônus de atributos: +{x.bonus.toFixed(2)} • OVR {x.before} → {x.after}</div></div>)}</div>}{p.development?.length>0&&<div className="mt-4 overflow-auto"><h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Últimas avaliações</h4><table className="w-full text-left text-xs"><thead className="text-zinc-400"><tr>{["Jogo","OVR","Nota","Treino","Campo","Extra"].map(x=><th key={x} className="p-1">{x}</th>)}</tr></thead><tbody>{p.development.map(x=><tr key={x.game} className="border-t border-zinc-800"><td>{x.game}</td><td>{x.ovr}</td><td>{x.rating}</td><td>{x.training}</td><td>{x.performance}</td><td>{x.extra}</td></tr>)}</tbody></table></div>}</Panel><p className="text-sm leading-relaxed text-zinc-300">{p.story}</p></div>}
const SKILL_NAMES={ovr:'OVR',pace:'Ritmo',finish:'Finalização',pass:'Passe',defend:'Defesa',dribble:'Drible',keeper:'Goleiro'}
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
function MatchLink({r,teams,label='Ver súmula'}){
 const [open,Open]=useState(false);
 if(!r)return null;
 const names=r.teams.map((id,i)=>r.teamSnapshot?.[i]?.name||teamOf(teams,id)?.name||id);
 return <><button type="button" className="report-link" onClick={()=>Open(true)}>{label}</button>
 {open&&<Modal title={r.stage||'Súmula'} onClose={()=>Open(false)}><h3 className="text-lg font-bold">{names.join(' × ')}</h3>
 <ScoreLine r={r}/><ArchiveReplay r={r} names={names}/><ResultDetails r={r} teams={teams}/></Modal>}</>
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
// Radar do duelo: cada ponta é o melhor número da lista naquele item.
function Radar({lines,pair,rows}){
 const tops=lines.map(([,read])=>Math.max(1e-9,...rows.map(p=>read(p)||0)))
 const at=(i,v)=>{const a=i/lines.length*Math.PI*2-Math.PI/2;return (100+Math.cos(a)*v*78).toFixed(1)+','+(100+Math.sin(a)*v*78).toFixed(1)}
 const shape=p=>lines.map(([,read],i)=>at(i,Math.max(.04,(read(p)||0)/tops[i]))).join(' ')
 return <svg className="duel-radar" viewBox="-40 0 280 200" aria-hidden="true">{[1,.66,.33].map(v=><polygon key={v} className="ring" points={lines.map((_,i)=>at(i,v)).join(' ')}/>)}{pair.map((p,i)=><polygon key={p.id} className={'side-'+i} points={shape(p)}/>)}{lines.map(([label],i)=>{const [x,y]=at(i,1.17).split(',');return <text key={label} x={x} y={y}>{label}</text>})}</svg>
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
// Manchete e resumo de um resultado. Serve à capa e aos cartões.
function headline(r,teams){
 const name=id=>teamOf(teams,id)?.name||id,[a,b]=r.teams.map(name),[x,y]=r.score,top=Math.max(x,y),diff=Math.abs(x-y),champ=winner(r)
 const mvp=r.mvp?' '+r.mvp.name+' foi o craque, com nota '+String(r.mvp.rating).replace('.',',')+'.':''
 if(!champ)return {tag:classic(...r.teams)?'Clássico':'Empate',title:!top?a+' e '+b+' ficam no zero':top>1?a+' e '+b+' empatam com muitos gols':a+' e '+b+' empatam',lead:'O jogo terminou '+x+' a '+y+'.'+mvp}
 const i=r.teams.indexOf(champ),won=name(champ),lost=name(r.teams[1-i]),clubs=r.teams.map(id=>teamOf(teams,id))
 const last=r.events?.filter(e=>e.type==='goal').at(-1),late=!r.pen&&diff===1&&last?.side===i&&last.minute>=85
 const upset=clubs.every(Boolean)&&strength(clubs[i]).ovr+4<strength(clubs[1-i]).ovr
 return {tag:upset?'Zebra':r.pen?'Pênaltis':diff>=3?'Goleada':classic(...r.teams)?'Clássico':'Pós-jogo',
  title:upset?won+' derruba o favorito '+lost:r.pen?won+' passa pelo '+lost+' nos pênaltis':diff>=3?won+' goleia o '+lost:late?won+' vence o '+lost+' no fim':won+' vence o '+lost,
  lead:(r.pen?'Depois do '+x+' a '+y+', o '+won+' fez '+Math.max(...r.pen)+' a '+Math.min(...r.pen)+' nas cobranças.':'O placar foi '+top+' a '+Math.min(x,y)+'.')+mvp}
}
// Atleta de uma súmula com a ficha atual, para a carta e o retrato.
function athleteOf(teams,row){
 if(!row)return null
 const own=teamOf(teams,row.team),find=t=>t?.players.find(p=>p.id===row.id),home=find(own)?own:teams.find(find)
 const p=find(home)||(row.name&&{...row,ovr:row.ovr??0});return p&&(home||own)?{p,team:own||home}:null
}
function Face({p,team,size=40}){return <span className="face" style={{'--size':size+'px','--club':team?.color}}><Portrait p={p} team={team}/></span>}
// Os três primeiros, com a carta de cada um. Serve à busca, à artilharia e à Bola de Ouro.
function Stand({rows,label,onPick,slow}){
 // A entrada vale só para a abertura. Buscar ou trocar de ranking não repete.
 const [opening,Opening]=useState(true)
 useEffect(()=>{const t=setTimeout(()=>Opening(false),slow?4200:1200);return()=>clearTimeout(t)},[slow])
 return <section className="stand" aria-label={label} data-opening={opening} data-slow={slow}>{rows.slice(0,3).map(({key,p,team,name,note,value,unit},i)=>{
  const Tag=onPick?'button':'article'
  return <Tag key={key} type={onPick?'button':undefined} data-place={i+1} onClick={onPick&&(()=>onPick(p,team))}>
   {p&&<PlayerFoil team={team} p={p} pos={p.pos}/>}
   <div><small>{i+1}º lugar</small><strong>{name}</strong><span>{team&&<TeamCrest team={team} size={24}/>}{team?.name}</span>{note&&<p>{note}</p>}<b>{value}{unit&&<i> {unit}</i>}</b></div></Tag>})}</section>
}
const dec=(n,d=2)=>n.toFixed(d).replace('.',',')
// As duas cores de um duelo. Quando se confundem, a segunda vira azul ou laranja.
// Cor do estádio de cada lado. Casa preta ou cinza usa a segunda cor, e casa escura ganha brilho sem perder a cor.
function homeTones(...clubs){return apart(clubs.map(t=>{const {color,trim}=venue(t),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));const top=Math.max(...rgb);return brighten(top-Math.min(...rgb)<32?trim:top<190?'#'+rgb.map(v=>Math.round(v*190/top).toString(16).padStart(2,'0')).join(''):color)}))}
function duelTones(a,b){const [left,right]=apart([a,b].map(t=>brighten(t?.color)));return {'--home-tint':left,'--away-tint':right}}
function RowFace({teams,row,size=40}){const a=athleteOf(teams,row);return a?<Face {...a} size={size}/>:<span className="face" style={{'--size':size+'px'}}/>}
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
// Inscrição de atleta ou clube, dentro de Times.
function Registration({current,onAdd}){const [kind,K]=useState('player');const [name,N]=useState(''),[creator,Cr]=useState(''),[coach,Co]=useState(''),[pos,P]=useState('CA'),[ovr,O]=useState(55),[story,St]=useState('')
 const submit=e=>{e.preventDefault();if(!name.trim())return;if(kind==='player'){if(!current)return;onAdd({kind,club:current.id,p:athlete(uid(),name.trim(),pos,clamp(+ovr,50,99),story)});}else{onAdd({kind,team:{id:'CUSTOM-'+uid().slice(0,6),name:name.trim(),creator:creator||'Personalizado',coach:coach||'A definir',formation:'4-3-3',motto:story||'Futebol e união',color:'#fbbf24',bg:'#27272a',players:[]}});}N('');St('');}
 return <form onSubmit={submit} className="space-y-3 registration"><div className="register-status"><strong>Central de inscrições</strong><span>{kind==='player'?current?.name:'Novo clube'}</span><button className={cls.gold} type="submit"><Plus size={16}/> Inscrever</button><b>{name.trim()?(kind==='player'?pos+' · OVR '+ovr:'Nome preenchido'):'Informe o nome'}</b></div><p>{kind==='player'?'Confira a posição e o OVR antes de inscrever o atleta.':'Defina o nome e a identidade do clube.'}</p><div className="flex gap-2"><Btn gold={kind==='player'} onClick={()=>K('player')}>Novo atleta</Btn><Btn gold={kind==='club'} onClick={()=>K('club')}>Novo clube</Btn></div><aside className="ft-preview"><small>Prévia da inscrição</small><BadgePreview {...{kind,current,name,pos,ovr,creator}}/>{kind==="player"&&<Portrait p={{id:name||"novo",pos}} team={current}/>}<p>{story||current?.name}</p></aside><label className="register-label">Nome<input required className={cls.input} placeholder="Nome" value={name} onChange={e=>N(e.target.value)}/></label>{kind==='player'?<><label className="register-label">Posição<select className={cls.input} value={pos} onChange={e=>P(e.target.value)}>{POS.map(p=><option key={p}>{p}</option>)}</select></label><label className="block text-sm">OVR <input type="number" min="50" max="99" value={ovr} onChange={e=>O(e.target.value)} className={cls.input}/></label></>:<><label className="register-label">Criador<input className={cls.input} placeholder="Criador" value={creator} onChange={e=>Cr(e.target.value)}/></label><label className="register-label">Técnico<input className={cls.input} placeholder="Técnico" value={coach} onChange={e=>Co(e.target.value)}/></label></>}<label className="register-label">{kind==='player'?'História':'Lema'}<textarea className={cls.input} placeholder={kind==='player'?'História':'Lema'} value={story} onChange={e=>St(e.target.value)}/></label></form>}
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
// A taça da casa, em ouro, com um reflexo que atravessa o metal devagar.
function GrandCup(){
 const id=useId().replace(/:/g,'')
 return <svg className="grand-cup" viewBox="0 0 120 150" role="img" aria-label="Taça da Copa Tera"><defs>
 <linearGradient id={id+'g'}><stop offset="0" stopColor="#8a5a12"/><stop offset=".22" stopColor="#ffd766"/><stop offset=".42" stopColor="#fff3c0"/><stop offset=".62" stopColor="#f2b233"/><stop offset="1" stopColor="#7a4a0c"/></linearGradient>
 <linearGradient id={id+'s'}><stop stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".85"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
 <clipPath id={id+'c'}><path d="M30 12H90Q91 76 60 86Q29 76 30 12Z"/></clipPath></defs>
 <path d="M31 24H12Q13 62 44 68M89 24H108Q107 62 76 68" fill="none" stroke={'url(#'+id+'g)'} strokeWidth="7" strokeLinecap="round"/>
 <path d="M54 82H66L68 108H76L80 118H40L44 108H52Z" fill={'url(#'+id+'g)'}/>
 <path d="M30 12H90Q91 76 60 86Q29 76 30 12Z" fill={'url(#'+id+'g)'}/><ellipse cx="60" cy="12" rx="30" ry="5" fill="#6b430b"/><ellipse cx="60" cy="12" rx="30" ry="5" fill="none" stroke="#ffe9a3" strokeWidth="2"/>
 <path d="M60 28L65 40L78 41L68 49L71 62L60 55L49 62L52 49L42 41L55 40Z" fill="#7a4a0c" opacity=".55"/>
 <g clipPath={'url(#'+id+'c)'}><rect className="cup-gleam" x="-34" y="0" width="30" height="96" fill={'url(#'+id+'s)'}/></g>
 <rect x="30" y="118" width="60" height="22" rx="2" fill="#1a1f38"/><rect x="30" y="118" width="60" height="3" fill="#ffcf4a"/></svg>
}
function Confetti({gold}){return <div className="rain" data-gold={gold} aria-hidden="true">{Array.from({length:gold?16:46},(_,i)=><i key={i} style={{left:(i*37%100)+'%',background:(gold?['#ffcf4a','#ffe9a3','#c99324']:['#ffcf57','#51ffdc','#fff','#7eb4ff'])[i%(gold?3:4)],animationDelay:'calc('+(i%13)*.085+'s + var(--wait,0s))',animationDuration:1.6+(i%7)*.19+'s'}}/>)}</div>}
function Podium({award,teams,close}){
 const ref=useRef(null),[selected,Select]=useState(null)
 useEffect(()=>{if(selected)return goalPath(ref.current,award.clips[selected.i])},[selected,award])
 const [index,show]=useState(0),items=award.awards||[],p=items[index]
 const home=p&&teamOf(teams,p.team),same=t=>t?.players.find(x=>x.name===p?.name),side=same(home)?home:teams.find(same),star=same(side),div=award.label.match(/Série ([ABCD])/)?.[1]
 return <Modal title={award.label} onClose={close}><div className="podium" style={{background:'radial-gradient(ellipse at top,'+award.team?.color+',#091328 70%)'}}><Scene draw={podiumNight} className="award-scene"/><Confetti/><div className="lift-cup imp-lift">{div?<CupIcon div={div}/>:<GrandCup/>}</div><strong>CAMPEÃO</strong><div className="podium-club"><TeamCrest team={award.team} size={100}/><h2>{award.team?.name}</h2><p>{chants[award.team?.id]||award.team?.motto}{award.team?.creator&&<small>Presidente {award.team.creator}</small>}</p></div>
 {p&&<div className="laureate">
 <button aria-label="Premiado anterior" onClick={()=>show((index+items.length-1)%items.length)}>‹</button>
 <div key={index} aria-live="polite">{star&&<PlayerFoil team={side} p={star} pos={star.pos}/>}<div><small>{p.label}, {index+1} de {items.length}</small><b>{p.name}</b><span>{home?.name||p.team}</span></div><strong>{p.value}</strong></div>
 <button aria-label="Próximo premiado" onClick={()=>show((index+1)%items.length)}>›</button></div>}
 {!!award.goals?.length&&<details className="goal-log"><summary>Retrospectiva dos gols ({award.goals.length})</summary>{award.goals.map((goal,i)=><p key={i}>{goal} {award.clips?.[i]&&<button className="play-goal" onClick={()=>Select({i})}>Rever gol</button>}</p>)}</details>}
 {selected&&<div className="individual-zones"><b>{award.goals[selected.i]}</b><canvas ref={ref} width="1000" height="550" aria-label="Trajetória do gol"/><small>Azul e laranja · equipes　 Verde · autor do gol　 Rosa · goleiro</small></div>}
 {award.highlights&&<div className="trophy-record">{award.highlights.slice(0,p?2:undefined).map(x=><b key={x}>{x}</b>)}</div>}<Btn gold onClick={close}>Continuar</Btn></div></Modal>
}
function SkillField({label,weight,value}){
 return <div className="skill-field"><span>{label}{weight>0&&<small> · {weight}%</small>}</span>
 <output aria-label={label}>{value}</output></div>
}
function useStoredFilter(key,fallback){
 const read=()=>{const v=localOption(key,fallback);return typeof v===typeof fallback&&Array.isArray(v)===Array.isArray(fallback)?v:fallback}
 const [state,set]=useState(()=>({key,value:read()}))
 const value=state.key===key?state.value:read()
 useEffect(()=>{if(state.key===key)saveOption(key,state.value)},[key,state])
 return [value,next=>set(old=>({key,value:typeof next==='function'?next(old.key===key?old.value:value):next}))]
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
// Escolha de clube: busca e escudos no mesmo lugar.
function ClubSheet({teams,groups,title,value,change,onClose}){
 const [q,Q]=useState(''),fold=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const list=teams.filter(t=>fold(t.name).includes(fold(q)))
 const own=groups&&DIVS.find(d=>groups[d]?.includes(value)),blocks=groups?[own,...DIVS.filter(d=>d!==own)].filter(Boolean).map(d=>['Série '+d,list.filter(t=>groups[d]?.includes(t.id))]):[['',list]]
 return <Modal title={title} onClose={onClose}><input type="search" className={cls.input} aria-label="Buscar clube" placeholder="Buscar clube" value={q} onChange={e=>Q(e.target.value)}/>
 {blocks.map(([name,clubs])=>clubs.length>0&&<section key={name} className="club-sheet">{name&&<h4>{name}</h4>}<div>{clubs.map(t=><button key={t.id} type="button" data-id={t.id} aria-pressed={t.id===value} disabled={!validTeam(t)} style={{'--club':t.color}} onClick={()=>{change(t.id);onClose()}}><TeamCrest team={t} size={56}/><strong>{t.name}</strong><small>{dec(strength(t).ovr,1)}</small></button>)}</div></section>)}
 {!list.length&&<Empty icon={Shield} title="Nenhum clube encontrado"/>}</Modal>
}
// Fileira de escudos. Na Liga, uma série por vez.
function CrestRow({teams,groups,value,change,busy}){
 const own=groups&&DIVS.find(d=>groups[d]?.includes(value)),[div,Div]=useState(own||'D'),[search,Search]=useState(false)
 useEffect(()=>{if(own)Div(own)},[own])
 const list=groups?teams.filter(t=>groups[div]?.includes(t.id)):teams
 return <div className="crest-row" data-many={!!groups||list.length>14}><h2>Times</h2>{groups&&<div className="one-bar"><div className="quick-path series-tabs">{DIVS.map(d=><button key={d} type="button" aria-pressed={d===div} onClick={()=>Div(d)}>Série {d}</button>)}</div><Btn disabled={busy} onClick={()=>Search(true)}>Buscar clube</Btn></div>}
 <div role="group" aria-label="Clube em edição">{list.map(t=><button key={t.id} type="button" data-id={t.id} disabled={busy} aria-pressed={t.id===value} title={t.name} aria-label={t.name} style={{'--club':t.color}} onClick={()=>change(t.id)}><TeamCrest team={t} size={groups?48:62}/></button>)}</div>
 {search&&<ClubSheet {...{teams,groups,value,change}} title="Escolher clube" onClose={()=>Search(false)}/>}</div>
}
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
const findArt=artFinder(RAW.flatMap(([id,,,,,,,,roster])=>roster.split('|').map((entry,i)=>{
 const [row,numbers]=POSTERS[id],column=numbers.indexOf(SHIRTS[id][i])
 return {id:playerPrefix(id)+i,name:entry.split(':')[0],row,column}
})))
function Portrait({p,team}){
 return <PlayerPortrait p={p} team={team} art={findArt(p)}/>
}
function lineupCoordinates(team){
 const four=[[50,90],[89,60],[38,70],[62,70],[11,60]]
 const three=[[50,90],[27,68],[50,71],[73,68]]
 const five=[[50,90],[90,58],[30,69],[50,71],[70,69],[10,58]]
 const front=[[13,18],[87,18],[50,10]]
 const duo=[[37,11],[63,11]]
 const wide=[[11,36],[38,44],[62,44],[89,36]]
 const shapes={
  '4-3-3':[...four,[50,50],[27,37],[70,34],...front],
  '4-3-3 ofensivo':[...four,[34,46],[66,46],[50,30],...front],
  '4-3-3 defensivo':[...four,[34,50],[66,50],[50,30],...front],
  '4-3-3 falso 9':[...four,[50,50],[28,36],[72,36],[17,11],[83,11],[50,23]],
  '4-4-2':[...four,[89,36],[38,44],[62,44],[11,36],...duo],
  '4-4-2 losango':[...four,[50,51],[23,39],[77,39],[50,30],...duo],
  '4-4-2 defensivo':[...four,[11,37],[38,50],[62,50],[89,37],...duo],
  '4-2-3-1':[...four,[36,50],[64,50],[15,30],[50,29],[85,30],[50,10]],
  '4-2-3-1 ofensivo':[...four,[36,50],[64,50],[15,23],[50,30],[85,23],[50,10]],
  '4-3-2-1':[...four,[50,51],[27,44],[73,44],[33,26],[67,26],[50,10]],
  '5-2-1-2':[...five,[33,47],[67,47],[50,30],...duo],
  '5-4-1 defensivo':[...five,[11,32],[38,48],[62,48],[89,32],[50,10]],
  '3-5-2':[...three,[10,38],[50,51],[28,34],[72,34],[90,38],...duo],
  '3-4-3':[...three,...wide,[15,15],[50,10],[85,15]],
  '3-4-3 ofensivo':[...three,[11,34],[38,45],[62,45],[89,34],[23,14],[50,10],[77,14]],
  '4-1-4-1':[...four,[50,51],[11,34],[33,32],[67,32],[89,34],[50,10]],
  '4-1-2-3':[four[0],four[1],four[3],four[2],four[4],[50,50],[72,36],[28,36],[87,15],[50,10],[13,15]]
 }
 const layout=team.formation==='4-3-3'&&({
  IJU:[[47,50],[71,43],[29,37]],MLB:[[34,49],[66,49],[50,30]],TTS:[[34,49],[66,49],[50,30]],
  MBJ:[[50,50],[73,36],[27,36]],CFC:[[50,50],[27,36],[73,36]],
  KMK:[[71,45],[50,38],[29,37]],PAR:[[71,45],[50,38],[29,37]],XPP:[[71,45],[50,38],[29,37]]
 })[team.id]
 const coords=layout?[...four,...layout,...front]:team.id==='IJU'&&team.formation==='3-5-2'?[...three,[10,37],[36,49],[64,49],[90,37],[50,30],...duo]:shapes[team.formation]||shapes['4-3-3']
 if(team.id==='LIM'&&team.formation==='4-2-3-1')
  return [[50,90],[11,60],[38,70],[62,70],[89,60],[36,50],[64,50],[85,30],[50,29],[15,30],[50,10]]
 return coords
}
function openingSlots(team){
 const {waves}=openingRows(team.formation)
 const slots=tacticalLineup(team),coords=lineupCoordinates(team),cap=captainSlot(team,slots)
 return slots.map((z,i)=>{
  const art=findArt(z.player)
  const photo=art?[art.column,art.row]:null
  return {...z,pic:z.player?.photo||null,cx:coords[i][0],cy:coords[i][1],wave:waves[i],photo,captain:z===cap}
 })
}
function SquadLabel({team}){
 const players=lineup(team)
 return <span className="squad-label">{team.formation} · OVR {Math.round(players.reduce((sum,p)=>sum+p.ovr,0)/(players.length||1))}</span>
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
 const [skill,Skill]=useState(0);const [section,Section]=useStoredFilter('club-section',0);const [group,Group]=useStoredFilter("squad-group",''),[uniform,Uniform]=useState(null);const [opponent,Opponent]=useState(''),[club,C]=useState(teams[0]?.id||''),[rows,R]=useState(null),[shape,S]=useState(null),[groundDraft,GroundDraft]=useState(null),[coachDraft,CoachDraft]=useState(null),[attributeId,AttrId]=useState(null),[message,M]=useState('');const t=teamOf(teams,club)||teams[0];const draft=rows||t?.players||[],formation=shape||t?.formation||'4-3-3',coach=coachDraft??t?.coach??'',groundName=groundDraft??t?.groundName??'',preview={...t,...uniform,players:draft,formation,coach,groundName};const rival=teams.find(x=>x.id===opponent&&x.id!==club)||teams.find(x=>x.id!==club);const dirty=!!uniform||!!rows||!!shape||coachDraft!==null||groundDraft!==null;const change=(id,k,v)=>{R(draft.map(p=>p.id===id?withDetails(k==='pos'&&p.inherited!=null?{id:p.id,name:p.name,pos:v,ovr:p.inherited,inherited:p.inherited,foot:p.foot,heightCm:p.heightCm,weightKg:p.weightKg}:{...p,[k]:v}):p));M('');};const editing=draft.find(p=>p.id===attributeId);const save=async()=>{try{const name=(preview.name||'').trim();if(!name)throw Error('Informe o nome do clube.');await onSave(t.id,draft,formation,coach,groundName,{...uniform,name});R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');M(validTeam(preview)?'Elenco salvo. As próximas partidas usarão a nova escalação.':'Elenco salvo. Complete a escalação antes de jogar.');}catch(e){M(e.message);}};return <><CrestRow {...{teams,groups,busy}} value={t?.id} change={pickClub}/>
 {t&&<section className="club-bar" aria-label="Resumo do elenco" style={{'--club':preview.color}}><div className="club-bar-id"><TeamCrest team={preview} size={52}/><div><strong>{preview.name}</strong><small>{formation}, {coach||'sem técnico'}</small>{preview.motto&&<small>{preview.motto}</small>}</div></div>{['GOL','ZAG','MEI','ATA'].map(k=>{
 const ps=draft.filter(p=>SECTOR(p.pos)===k),need=tacticalLineup(preview).filter(z=>SECTOR(z.pos)===k).length,missing=need-ps.length
 return <button type="button" key={k} data-short={missing>0} aria-pressed={section===2&&group===k} aria-label={k+' · '+ps.length+' de '+need+' vagas · ver no elenco'} onClick={()=>sector(k)}><span>{k}</span><b>{ps.length?dec(avg(ps.map(p=>Number(p.ovr)||0)),1):'—'}</b><small>{missing>0?(missing===1?'Falta 1':'Faltam '+missing):qtd(ps.length,'atleta','atletas')}</small></button>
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
 <strong aria-live="polite">{draft.filter(p=>(!group||group===SECTOR(p.pos))&&normalize(p.name).includes(normalize(athleteName))).length} de {draft.length} atletas</strong>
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
 const hidden=(group&&SECTOR(p.pos)!==group)||(!open&&!normalize(p.name).includes(normalize(athleteName)))
 return <li key={p.id} id={'squad-'+i} className={hidden?'ct-hide':undefined} data-open={open||undefined} style={{'--club':preview.color}}>
 <button type="button" className="squad-who" title="Ver carta" onClick={()=>showCard(p,preview)}><i>{i+1}</i><Face p={p} team={preview} size={56}/><span><strong>{name}</strong><small>{p.pos}</small></span></button>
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
function swapPlayers(clubs,a,b,x,y){
 const left=teamOf(clubs,a),right=teamOf(clubs,b),p=left?.players.find(z=>z.id===x),q=right?.players.find(z=>z.id===y);
 if(!p||!q||a===b||x===y)return null;
 const next=clubs.map(t=>t===left||t===right?{...t,...transferShirt(t,t===left?x:y,t===left?y:x),players:t.players.map(z=>z===p?q:z===q?p:z)}:t);
 if(![a,b].every(id=>validTeam(teamOf(next,id))))return null;
 return next;
}
const signed=(n,digits=1)=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(digits).replace('.',',')
const decimal=n=>n.toFixed(1).replace('.',',')
// O que a troca muda em um clube: força, setor e quem entra no time.
function TradeEffect({club,after,incoming}){
 const slot=tacticalLineup(after).find(z=>z.player?.id===incoming.id)
 const now=tacticalLineup(club),then=tacticalLineup(after)
 const unit=(rows,key)=>{const group=rows.filter(r=>r.player&&SECTOR(r.pos)===key);return group.length?group.reduce((n,r)=>n+r.player.ovr,0)/group.length:0}
 const [x,y]=[strength(club).ovr,strength(after).ovr],delta=+(y-x).toFixed(1)
 const moves=then.flatMap(({player,pos},i)=>player?.id===now[i]?.player?.id?[]:[[pos,now[i]?.player?.name||'Vaga',player?.name||'Vaga']])
 return <section style={{'--club':club.color}}>
 <header><TeamCrest team={club} size={40}/><h3>{club.name}</h3><b data-sign={Math.sign(delta)}>{signed(delta)}</b></header>
 <p>Força do time titular: {decimal(x)} → {decimal(y)}. {incoming.name} {!slot?'fica na reserva':slot.pos===incoming.pos?'entra de titular em '+slot.pos:'joga improvisado em '+slot.pos}.</p>
 <dl>{[['GOL','Goleiro'],['ZAG','Defesa'],['MEI','Meio'],['ATA','Ataque']].map(([k,label])=>{const a=unit(now,k),b=unit(then,k),d=+(b-a).toFixed(1)
  return <div key={k}><dt>{label}</dt><dd>{decimal(b)} <span data-sign={Math.sign(d)}>{d?signed(d):'='}</span></dd></div>})}</dl>
 {moves.length>0&&<ul>{moves.map(([pos,out,into],i)=><li key={i}><b>{pos}</b><del>{out}</del><strong>{into}</strong></li>)}</ul>}
 </section>
}
const MARKET_ORDER={ovr:'OVR',pass:'Passe',pace:'Velocidade',finish:'Finalização',defend:'Marcação',dribble:'Drible',keeper:'Defesa do gol'}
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
function honors(entries){
 const players=new Map(),clubs=new Map(),pairs=new Map(),seasons=new Map();let biggest=null;
 for(const e of entries){
  const r=e.result,[a,b]=r.teams,[x,y]=r.score,w=x===y?r.pen?winner(r):null:x>y?a:b;
  const key=[a,b].sort().join('|'),duel=pairs.get(key)||{a,b,games:0,wins:0,losses:0,draws:0,close:0};
  duel.games++;if(w===duel.a)duel.wins++;else if(w===duel.b)duel.losses++;else duel.draws++;
  if(Math.abs(x-y)<=1)duel.close++;pairs.set(key,duel);
  if(!biggest||Math.abs(x-y)>biggest.diff)biggest={a,b,x,y,diff:Math.abs(x-y)};
  r.teams.forEach((id,i)=>{let c=clubs.get(id)||{id,w:0,g:0};c.g+=r.score[i];if(w===id)c.w++;clubs.set(id,c);});
  let season=seasons.get(e.edition);if(!season){season={players:new Map(),games:new Map()};seasons.set(e.edition,season);}
  r.teams.forEach(id=>season.games.set(id,1+(season.games.get(id)||0)));
  for(const p of r.stats||[]){
   for(const map of [players,season.players]){
    const row=map.get(p.id)||{id:p.id,name:p.name,team:p.team,g:0,a:0,j:0,notes:0,impact:0};
    row.g+=p.g||0;row.a+=p.a||0;row.j++;row.notes+=p.rating||0;row.impact+=p.influence||0;map.set(p.id,row);
   }
  }
 }
 const top=(map,k)=>[...map.values()].sort((x,y)=>y[k]-x[k])[0];
 const rivals=[...pairs.values()].filter(x=>x.games>=2).map(d=>({...d,index:d.games+d.close+2*Math.min(d.wins,d.losses)})).sort((a,b)=>b.index-a.index);
 return {scorer:top(players,'g'),assist:top(players,'a'),wins:top(clubs,'w'),attack:top(clubs,'g'),biggest,rivals,seasons};
}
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

// Painéis da central de competição
function matchForecast(a,b){
 const {H,D,A}=chances({rates:goalRates(strength(a).ovr,strength(b).ovr)}).result
 return [H,D,A];
}
const pct=x=>(100*x).toFixed(1).replace('.',',')+'%';
function PreviewStats({a,b}){
 const x=strength(a),y=strength(b),pr=matchForecast(a,b)
 return <div className="xray" style={homeTones(a,b).reduce((o,c,i)=>({...o,[i?'--away-tint':'--home-tint']:c}),{})}><div className="chance-bar">{[a.name,'Empate',b.name].map((name,i)=><span key={i} style={{flexGrow:pr[i]}}><b>{pct(pr[i])}</b>{name}</span>)}</div>
 {['atk','mid','def'].map((k,i)=><div className="mirror" key={k}><b data-best={x[k]>y[k]}>{dec(x[k],1)}</b><i><span style={{width:x[k]+'%'}}/></i><small>{['Ataque','Meio','Defesa'][i]}</small><i><span style={{width:y[k]+'%'}}/></i><b data-best={y[k]>x[k]}>{dec(y[k],1)}</b></div>)}
 <p>Estimativa por OVR e mando em 90 minutos. Forma, estratégia e expulsões podem mudar o jogo.</p></div>
}
const pctCSS=(a,b)=>100*a/Math.max(b,1)+'%';
function Kit({club,number=10,keep=false,captain=false}){
 const {tint,trim,pattern}=shirtDesign(club,keep);
 return <svg viewBox="0 0 88 70" aria-label={'Camisa '+number+(captain?' • Capitão':'')} role="img">
 <path d="M28 5Q44 17 60 5L71 10 84 25 72 34 65 28 65 65 23 65 23 28 16 34 4 25 17 10Z" fill={tint} stroke="#ffffffaa" strokeWidth="2"/>
 <path fill={trim} d={pattern}/>
 <path d="M29 6Q44 25 59 6M7 22L18 30M70 30L81 22" stroke="#fff" strokeWidth="3" fill="none"/>
 {captain&&<path d="M66 20L76 13 82 22 70 30Z" fill="#ffe04b"/>}
 <text x="44" y="49" textAnchor="middle" stroke="#071426" strokeWidth="3" paintOrder="stroke" fill="white" fontSize="22" fontWeight="900">{number}</text></svg>
}
function LineupBoard({team}){
 const [phase,Phase]=useState(0);
 return <div className="ct-board"><div className="ct-row">{['Defender','Base','Atacar'].map((x,i)=><button type="button" key={x} aria-pressed={phase===i-1} onClick={()=>Phase(i-1)}>{x}</button>)}</div>
 <div className="ct-grass">{tacticalLineup(team).map(({player:p,x,y,pos},i)=>{
 if(!p)return null;
 const run=pos==='GOL'?2:['LD','LE'].includes(pos)?16:SECTOR(pos)==='ZAG'?6:11;
 return <div key={p.id} title={p.name} style={{left:clamp(x+phase*run*(1+.25*mentality(team)),7,93)+'%',top:clamp(y+(50-y)*(-phase*.10),10,90)+'%',background:team.color}}>{squadNo(team,p,i)}<span>{pos}</span></div>
 })}</div><small>Movimento projetado • ataque para a direita</small></div>
}
function PlayerFoil(props){
 const {team,p}=props
 const index=team?.players?.findIndex(z=>z.id===p.id)??-1
 return <Foil {...props} number={props.number??(index>=0?squadNo(team,p,index):undefined)} art={findArt(p)}/>
}
function KitDeck({team}){
 return <ol className="foil-deck">{openingSlots(team).filter(z=>z.player).map(z=>
  <li key={z.player.id}><button type="button" title={z.player.name} onClick={e=>inspectCard(e.currentTarget)}>
   <PlayerFoil p={z.player} team={team} pos={z.pos} captain={z.captain}/>
  </button></li>)}</ol>
}
function LeagueMoves({league,div,teams}){
 const prev=league.archive?.find(a=>a.season===league.season-1),rows=Object.entries(prev?.changes||{}).filter(([,x])=>x.from!==x.to&&[x.from,x.to].includes(div))
 return rows.length>0&&<details className="ct-box"><summary>Quem subiu e quem caiu na temporada {prev.season}</summary>{rows.map(([id,x])=><p className="ct-move" key={id}>{x.from>x.to?'Subiu':'Caiu'}: {teamOf(teams,id)?.name}, da {x.from} para a {x.to}</p>)}</details>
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
function FormDots({t,id}){
 const last=t.games.filter(g=>g.result&&g.result.teams.includes(id)).sort((a,b)=>a.round-b.round).slice(-5);
 return <span className="ct-form" title="Últimos cinco jogos, do mais antigo ao mais recente">{last.map(({result:r,id:key})=>{const i=r.teams.indexOf(id),s=Math.sign(r.score[i]-r.score[1-i]);return <i key={key} style={{color:['#ff9090','#ffd977','#69f6bb'][s+1]}}>{['D','E','V'][s+1]}</i>})}</span>
}
function Trends({rows,title}){
 const high=Math.max(1,...rows.map(r=>r[1]));
 return <section className="ct-box"><strong>{title}</strong>{rows.map(([label,num,extra],i)=><div key={i} className="ct-stat"><span>{label}</span><progress value={num} max={high}/><b>{num.toFixed(2)}</b><small>{extra}</small></div>)}</section>
}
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
function MatchDigest({r,plain}){
 const m=r.mvp||[...(r.stats||[])].sort((a,b)=>b.rating-a.rating)[0];
 return <div className="ct-box digest"><div className="ct-split">{!plain&&<b>★ {m?.name} · {m?.rating}</b>}<span>{r.stats?.reduce((a,p)=>a+(p.shots||0),0)} finalizações</span></div>
 <details><summary>Momentos decisivos</summary>{(r.events||[]).filter(e=>['goal','penaltyMiss','red','var','post','save'].includes(e.type)).map((e,i)=><div key={i}><b>{e.minute}′ </b>{e.text} {r.clips?.[e.minute]&&<SavedClip clip={r.clips[e.minute]}/>}</div>)}</details></div>
}
function MiniFeed({events,penalty,pp}){
 return <div className="ct-row ct-mini">{[0,1].map(i=>{
 const a=events.filter(e=>e.side===i),cards=events.filter(e=>e.side!==i);
 return <span key={i}>{qtd(a.filter(e=>['goal','save','shot','post'].includes(e.type)).length,'chute','chutes')} · 🟨 {cards.filter(e=>e.type==='yellow'||e.card==='secondYellow').length} 🟥 {cards.filter(e=>e.type==='red').length}</span>
 })}{penalty?<b className="ct-pulse">{penalty.round}ª · {penalty.name} · {pp===2?(penalty.success?'Gol!':penalty.outcome==='save'?'Defendeu!':'Para fora!'):pp?'Na bola…':'Preparando…'}</b>:<small>{events.at(-1)?.text}</small>}</div>
}
function Trial({team,rival}){
 const [alt,Set]=useState('4-4-2'),[report,Show]=useState(null);
 const compare=async()=>{
  Show('Analisando…');
  const rows=[];
  for(const formation of [team.formation,alt]){
   let pts=0,g=0,c=0;
   for(let i=0;i<40;i++){
    if(i%5===0)await new Promise(r=>setTimeout(r,0));
    const f={...team,formation},h=i%2,r=simulate(h?rival:f,h?f:rival,{draw:true});
    const a=r.score[h],b=r.score[1-h];pts+=a===b?1:a>b?3:0;g+=a;c+=b;
   }
   rows.push([formation,pts/40,g+' feitos · '+c+' sofridos'])
  }
  Show(rows)
 };
 return <details className="ct-box"><summary>Laboratório de formações</summary>
 <small>40 amistosos por esquema contra {rival.name}, com mandos alternados. Estimativa sem efeito no save.</small>
 <select className={cls.input} value={alt} aria-label="Segunda formação" onChange={e=>{Set(e.target.value);Show(null)}} disabled={typeof report==='string'}>{Object.keys(plans).map(f=><option key={f}>{f}</option>)}</select>
 <button className="ct-link" type="button" disabled={typeof report==='string'||alt===team.formation} onClick={compare}>Comparar com {team.formation}</button>
 {Array.isArray(report)?<Trends rows={report} title="Pontos por jogo"/>:report}</details>
}
// Dois atletas do catálogo, carta contra carta.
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
function SavePanel({restore,busy}){
 const progress=useRef(null);
 const [version,Version]=useState('backup')
 const [review,Review]=useState(null)
 const [comparison,Compare]=useState([])
 const inspect=async()=>{
  Review('Verificando…');Compare([])
  try{
   await writes
   const [cur,backup]=await savePair()
   const snapshot=version==='backup'?await unpackSave(backup,cur):await readSave(version)
   if(!Array.isArray(snapshot?.teams))throw Error()
   const games=snapshot.tournament?.games||[]
   const league=snapshot.league
   const current=cur?await unpackSave(cur):null
   const count=games=>games?.filter(g=>g.result).length||0
   const stats=s=>[s.teams.length,count(s.tournament?.games),s.league?.season??0,
    Object.values(s.league?.fixtures||{}).reduce((n,t)=>n+count(t.games),0),s.history?.length||0]
   if(current?.teams){
    const old=stats(snapshot),now=stats(current)
    Compare(['Clubes da Copa','Jogos da Copa','Temporada da Liga','Jogos da Liga','Edições arquivadas'].map((label,i)=>({label,from:now[i],to:old[i]})))
   }
   Review(snapshot.teams.length+' clubes na Copa · '+games.filter(g=>g.result).length+' de '+games.length+' jogos · '+(league?'Liga Tera, temporada '+league.season+' · '+league.clubs.length+' clubes':'Liga ainda sem temporada'))
  }catch{Review('Não foi possível ler esta cópia. O progresso atual foi preservado.')}
 }
 const [quota,Quota]=useState(null);
 useEffect(()=>{navigator.storage?.estimate?.().then(Quota).catch(()=>{})},[]);
 const [info,Info]=useState({}),[err,Err]=useState('');
 useEffect(()=>{writes.then(async()=>{
 const db=await localDB();
 const get=k=>new Promise((resolve,reject)=>{const req=db.transaction('saves').objectStore('saves').get(k);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
 const [d,backup]=await Promise.all([get('current'),get('backup')]);
 const versions=(await Promise.all([0,1,2].map(async i=>{const key='checkpoint'+i,d=await get(key);return d&&{key,at:d.updatedAt,summary:d.summary}}))).filter(Boolean).sort((a,b)=>b.at-a.at)
 const size=saveBytes;
 Info({versions,now:d?.summary,previous:backup?.summary,size:size(d),current:d?.updatedAt,backup:backup?.updatedAt,bytes:size(backup)})
 }).catch(()=>Err('Armazenamento indisponível. Exporte uma cópia.'))},[]);
 return <div className="ct-box ft-storage">
 <div className="ft-restore" aria-live="polite">
 <article><small>Em uso</small><strong>{info.now||'Progresso local'}</strong><span>{info.current?new Date(info.current).toLocaleString('pt-BR'):'Sem gravação'}</span></article>
 <article><small>Selecionado para recuperar</small><strong>{(version==='backup'?info.previous:info.versions?.find(v=>v.key===version)?.summary)||'Sem resumo'}</strong>
 <span>{(version==='backup'?info.backup:info.versions?.find(v=>v.key===version)?.at)?new Date(version==='backup'?info.backup:info.versions.find(v=>v.key===version).at).toLocaleString('pt-BR'):'Sem cópia disponível'}</span></article></div>
 <div className="cv-inspect"><Btn disabled={busy||review==='Verificando…'||(version==='backup'&&!info.backup)} onClick={inspect}>Inspecionar cópia</Btn><span role="status">{review||'Consulte os campeonatos sem restaurar a cópia.'}</span></div>
 {!!comparison.length&&<section className="v-ledger" aria-label="Diferenças da recuperação">
 <header><b>Se recuperar esta versão</b><span>Atual</span><span>Cópia</span></header>
 {comparison.map(({label,from,to})=><div key={label} data-diff={from!==to}><span>{label}</span><b>{from}</b><b>{to}</b></div>)}
 <small>Nenhum dado foi alterado.</small></section>}
 <div className="ft-checkpoints" aria-label="Histórico de recuperação">
 {[[info.current,'Atual'],[info.backup,'Anterior'],...(info.versions||[]).map((v,i)=>[v.at,'Ponto '+(i+1),v.key])].map(([date,label,key])=>
 <button key={label} type="button" disabled={!date||busy||review==='Verificando…'||label==='Atual'} aria-pressed={label!=='Atual'&&version===(key||'backup')} onClick={()=>{Review(null);Compare([]);Version(key||'backup')}}>
 <small>{label}</small><strong>{date?new Date(date).toLocaleDateString('pt-BR'):'Sem cópia'}</strong>
 {date&&<span>{new Date(date).toLocaleTimeString('pt-BR')}</span>}</button>)}
 </div><b>Save local · {info.size==null?'Calculando…':(info.size/1048576).toFixed(2)+' MB'}</b>{quota?.quota>0&&<><progress aria-label="Uso do armazenamento do site" max={quota.quota} value={quota.usage||0}/><small>Este site usa {pct((quota.usage||0)/quota.quota)} da cota estimada do navegador. {quota.usage>quota.quota*.8?'Pouco espaço. Exporte um backup.':''}</small></>}
 <p>{info.backup!=null?'Cópia anterior · '+new Date(info.backup).toLocaleString('pt-BR')+' · '+(info.bytes/1048576).toFixed(2)+' MB':'A próxima alteração preservará a versão anterior.'}</p>{info.now&&<p>Atual · {info.now}</p>}{info.previous&&<p>Anterior · {info.previous}</p>}
 <label>Versão a recuperar<select className={cls.input} disabled={busy} value={version} onChange={e=>{Review(null);Compare([]);Version(e.target.value)}}><option value="backup">Alteração anterior</option>{info.versions?.map(v=><option value={v.key} key={v.key}>{new Date(v.at).toLocaleString('pt-BR')} · {v.summary}</option>)}</select></label><small>Até três cópias locais adicionais, ao salvar em outra faixa de 30 minutos. A falta de espaço pode descartar as cópias automáticas.</small>
 <button disabled={(version==='backup'&&info.backup==null)||busy} className="ct-link" onClick={async()=>{
 if(!window.confirm('Restaurar a versão selecionada? O progresso atual será salvo como cópia de recuperação.'))return;
 const dialog=progress.current;
 const warn=e=>{e.preventDefault();e.returnValue=''};
 dialog.showModal();
 window.addEventListener('beforeunload',warn);
 Err('');
 try{
  await writes;
  const d=await readSave(version);
  if(!d?.teams?.length||d.version!==4||d.updatedAt!==(version==='backup'?info.backup:info.versions.find(v=>v.key===version)?.at))throw Error();
  const next={...syncedCup(d),updatedAt:Math.max(Date.now(),(info.current||0)+1)};
  await persist(next,{restoreFrom:{updatedAt:info.current}});
  restore(next);
 }catch(e){
  Err(e?.name==='QuotaExceededError'
   ?'Sem espaço para manter as duas versões. Nada foi alterado. Exporte o backup e libere espaço antes de tentar novamente.'
   :'Não foi possível restaurar a cópia. Confira os dados e reabra as configurações.');
 }finally{
  dialog.close();
  window.removeEventListener('beforeunload',warn);
 }
 }}>Restaurar cópia automática</button><dialog ref={progress} className="m-auto rounded-xl bg-zinc-900 p-5 text-amber-300 backdrop:bg-black/80" onCancel={e=>e.preventDefault()} onKeyDown={e=>e.stopPropagation()}>Restaurando cópia…</dialog>{err&&<p role="alert">{err}</p>}</div>
}
function IntroFormation({team,onBrowse,wave}){
 const [cards,Cards]=useState(false);
 const slots=openingSlots(team);
 return <><button type="button" className="ct-link tv-toggle" onClick={()=>{Cards(!cards);onBrowse()}}>{cards?'Ver formação em campo':'Ver cartas dos titulares'}</button>
 {cards?<KitDeck team={team}/>:<div className="tv-grass wave-field" aria-label={'Formação '+team.formation}><SquadLabel team={team}/>
 <svg viewBox="0 0 360 450" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="white" strokeWidth="1.5">
 <path d="M10 225H350M10 10H350V440H10Z M78 10V78H282V10 M132 10V34H228V10 M78 440V372H282V440 M132 440V416H228V440 M149 78Q180 106 211 78 M149 372Q180 344 211 372"/>
 <circle cx="180" cy="225" r="43"/><circle cx="180" cy="225" r="2" fill="white"/></svg>
 <svg className="wave-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d={formationLinks(slots.filter(z=>z.player))}/></svg>
 {slots.map((z,i)=>z.player&&<button type="button" onClick={e=>{onBrowse();inspectCard(e.currentTarget)}} key={z.player.id} className="wave-ticket" aria-hidden={z.wave>wave} title={z.pos+' · '+z.player.name} style={{left:z.cx+'%',top:z.cy+'%',animationDelay:(i%4)*75+'ms'}}>
 <PlayerFoil team={team} p={z.player} pos={z.pos} captain={z.captain}/></button>)}
 </div>}</>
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
function CupIcon({div}){
 const c=({A:'#ffdb69',B:'#cee1fc',C:'#ff9c52',D:'#65fbd0'})[div]||'#ffd16a';
 return <svg viewBox="0 0 80 92" width="72" height="76" role="img" aria-label={div?'Série '+div:'Copa Tera'}>
 <path d="M20 15H6Q8 45 33 42M60 15H74Q72 45 47 42M40 51V76M24 77H56" fill="none" stroke={c} strokeWidth="6"/>
 <path fill={c} d={div?'M40 3L67 18 60 48 40 62 20 48 13 18Z':'M16 6H64Q64 56 40 56Q16 56 16 6Z'}/>
 <text x="40" y="39" fontSize="22" fontWeight="900" textAnchor="middle" fill="#29304a">{div||'★'}</text><rect x="16" y="80" width="48" height="7" rx="2" fill={c}/></svg>
}
function BadgePreview({kind,current,name,pos,ovr,creator}){
 const club=kind==='player'?current:{name:name||'Novo clube',id:'CUSTOM',color:'#fbbf24',bg:'#27272a'};
 return <div className="ct-box ct-split"><div style={{width:70}}><Kit club={club} number={kind==='player'&&pos==='GOL'?1:10} keep={kind==='player'&&pos==='GOL'}/></div>
 <strong>{name||'Prévia'}<br/>{kind==='player'?pos+' · '+ovr+' OVR':venue(club).name}</strong><TeamCrest team={club} size={46}/></div>
}



const TABS=[['cup','Campeonato',Trophy],['friendly','Amistoso',Swords],['live','Ao Vivo',Radio],['players','Jogadores',Users],['teams','Times',Shield],['market','Mercado',Shuffle],['history','Histórico',Clock],['records','Almanaque',Book],['impact','Impacto & Dados',Activity],['press','Imprensa',Newspaper],['hall','Hall da Fama',Medal],['roster','Artilharia',Goal]];
function closeEdition(data){
 const t=data.tournament
 if(!t?.games.length||!t.games.every(g=>g.result)||!data.history.some(h=>Number(h.edition)===Number(data.edition)))return data
 return {...data,tournament:null,cupArchive:saveCupArchive(data),edition:Number(data.edition)+1}
}
function previousSeeds(entry,teams,ids){
 if(!entry)return []
 const byName=name=>{
  const matches=teams.filter(t=>t.name===name)
  return matches.length===1?matches[0].id:null
 }
 const three=entry.podiumIds||[entry.championId||byName(entry.champion),byName(entry.runner),byName(entry.bronze)]
 return three.length===3&&new Set(three).size===3&&three.every(id=>ids.includes(id))?three:[]
}
function Setup({teams,format,onCreate,onClose,previous,previousGames,onDraw}){
const eligible=teams.filter(validTeam);const need=cupSize(format),count=Math.max(0,2*(need-8));const [ids,I]=useState(eligible.slice(0,need||eligible.length).map(t=>t.id));const [pre,P]=useState(()=>{const worst=worstPreviousEdition(previous,previousGames,ids,count);return worst.length===count?worst:Array(count).fill('')});const [step,St]=useState(1);
// Cerimônia do sorteio: só enfeite. Os pares já valem no clique; a Tera TV recebe os mesmos.
const [show,Show]=useState(null),desk=useRef(null);const reveal=next=>{P(next);Show({id:Date.now(),skip:false,pairs:Array.from({length:next.length/2},(_,i)=>next.slice(i*2,i*2+2))})};const two=hasPrelim(format),picking=!two||step===1;const toggle=id=>{if(ids.includes(id)){I(old=>old.filter(x=>x!==id));P(old=>old.map(x=>x===id?'':x));}else if(!need||ids.length<need){I(old=>[...old,id]);}};const valid=need?ids.length===need:ids.length>=2;const live=show&&step===2&&show.pairs.flat().join()===pre.join()?show:null;
useEffect(()=>{onDraw?.(live&&{id:live.id,pairs:live.pairs,skip:live.skip})},[live]);useEffect(()=>()=>onDraw?.(null),[]);
useEffect(()=>{if(!live||live.skip)return;desk.current?.scrollIntoView({block:'start'});if(calm(desk.current)){Show({...live,skip:true});return}const job=setTimeout(()=>Show(x=>x&&{...x,skip:true,ended:true}),live.pairs.length*1500+300);return ()=>clearTimeout(job)},[live?.id,live?.skip]);const seeds=previousSeeds(previous,teams,ids);const rankedPrelim=worstPreviousEdition(previous,previousGames,ids,count);const prelim=pre.every(x=>ids.includes(x))&&new Set(pre).size===count;return <Modal title={FORMATS[format]} onClose={onClose}>{two&&<ol className="setup-steps"><li aria-current={step===1?'step':undefined}>Clubes</li><li aria-current={step===2?'step':undefined}><Trophy size={18}/> Sorteio oficial</li></ol>}{picking&&<><div className="ct-box">{format==='league'?'Todos contra todos • classificação por pontos':(hasPrelim(format)?'Preliminar → ':'')+'Quartas → Semis → Final'+(hasLower(format)?' • Com repescagem':'')}</div><p className="selection-count mb-3 text-sm text-zinc-400"><strong>{ids.length} / {need||eligible.length} clubes</strong> · {valid?(hasPrelim(format)&&!prelim?(rankedPrelim.length===count?'Selecione os piores da edição anterior ou monte manualmente':'Sem jogos da edição anterior; escolha manualmente'):'Seleção pronta'):"Faltam "+((need||2)-ids.length)+" clubes"}</p><div className="ft-eligible draw-clubs grid gap-2 sm:grid-cols-2">{eligible.map(t=><button key={t.id} aria-pressed={ids.includes(t.id)} onClick={()=>toggle(t.id)} className={`flex items-center gap-2 rounded border p-2 text-left text-sm ${ids.includes(t.id)?'border-amber-500 bg-amber-500/10':'border-zinc-700'}`}><TeamCrest team={t} size={32}/><span className="flex-1">{t.name}</span>{ids.includes(t.id)&&<Check size={16}/>}</button>)}</div></>}{two&&step===2&&<div className="prelim-desk mt-4 space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"><div className="flex items-center gap-2 font-bold text-amber-300"><GitBranch size={18}/> Definir fase preliminar</div><details className="rules"><summary>Como funciona a preliminar</summary><p className="text-sm text-zinc-400">Escolha {count} clubes diferentes para {count/2} confrontos. Os outros {need-count} vão diretamente às quartas de final. {hasLower(format)&&'Os derrotados da preliminar são eliminados; a repescagem começa nas quartas.'}</p></details><div className="flex flex-wrap gap-2">
 {need===13&&<Btn disabled={!valid||!seeds.length} onClick={()=>reveal(shuffle(ids.filter(id=>!seeds.includes(id))))}>Pódio anterior direto nas quartas</Btn>}
 <Btn disabled={!valid||rankedPrelim.length!==count} onClick={()=>P(rankedPrelim)}>Piores da edição anterior</Btn></div>
 {need===13&&<p className="my-2 text-sm text-emerald-200">{seeds.length?'Pódio da edição #'+previous.edition+' · '+seeds.map(id=>teamOf(teams,id).name).join(' · '):'Para usar o pódio anterior, selecione os três medalhistas de uma edição com classificação completa.'}</p>} <Btn gold disabled={!valid} onClick={()=>reveal(shuffle(ids).slice(0,count))}><Shuffle size={16}/> Sortear confrontos</Btn> {live&&!live.skip&&<Btn onClick={()=>Show({...live,skip:true})}>Pular</Btn>} <Btn onClick={()=>P(Array(count).fill(''))}>Limpar confrontos</Btn><section className="prelim-grid" ref={desk} data-show={live?(live.skip?'done':'on'):undefined}>{Array.from({length:count/2},(_,i)=><div key={i+'-'+(live?.id||0)} className="prelim-card" style={{'--i':i}}><div className="col-span-full text-xs font-bold uppercase tracking-wide text-zinc-400">Preliminar • Jogo {i+1}</div><div className="draw-duel">{[i*2,i*2+1].map(j=>{const t=teamOf(teams,pre[j]);return <span key={j+'-'+pre[j]} data-empty={!t}>{t?<><TeamCrest team={t} size={52}/><b>{t.name}</b></>:'?'}</span>})}<em>×</em></div><details className="swap-clubs" open={!pre[i*2]||!pre[i*2+1]||undefined}><summary>Trocar clubes</summary>{[i*2,i*2+1].map(j=><label key={j} className="space-y-1"><span className="text-xs text-zinc-400">{j%2===0?'Mandante':'Visitante'}</span><select className={cls.input} value={pre[j]} onChange={e=>P(old=>old.map((x,k)=>k===j?e.target.value:x))}><option value="">Escolha o clube</option>{ids.filter(x=>x===pre[j]||!pre.includes(x)).map(x=><option key={x} value={x}>{teamOf(teams,x).name}</option>)}</select></label>)}</details></div>)}</section><div className="text-xs text-zinc-400">{pre.filter(Boolean).length}/{count} clubes definidos{prelim?' • Preliminar pronta':''}</div></div>}<div className="setup-submit mt-4 flex justify-end gap-2">{two&&step===2&&<Btn onClick={()=>St(1)}>Voltar aos clubes</Btn>}{two&&step===1?<Btn gold disabled={!valid} onClick={()=>St(2)}>Avançar para o sorteio</Btn>:<Btn gold disabled={!valid||(two&&!prelim)} onClick={()=>onCreate(makeTournament(format,ids,pre))}>Criar campeonato</Btn>}</div></Modal>}
export function initialCareer(){return EMPTY()}
function restoreCachorroOrelha(value){
 // A new browser has no save to restore.
 if(!value||value.defaultPlayerAttributesV1)return value;
 const detail=detailProfile('CA',56,'TTS-9');
 let restored=false;
 const restoreTeams=teams=>(teams||[]).map(team=>team.id!=='TTS'?team:{...team,players:team.players.map(player=>{
  if(player.id!=='TTS-9'&&player.name!=='Cachorro Orelha')return player;
  restored=true;
  return {...player,detail:[...detail],ovr:calculateOverall('CA',detail),initialOvr:56,attrs:derivedAttrs(detail),skill:overallExact('CA',detail)};
 })});
 const teams=restoreTeams(value.teams);
 const league=value.league?{...value.league,clubs:restoreTeams(value.league.clubs)}:value.league;
 return restored?{...value,teams,league,defaultPlayerAttributesV1:true}:value;
}
export function prepareCareer(value){
 validateCareer(value)
 return syncedCup(restoreCachorroOrelha(migrateRatings({...value,pool:value.pool||emptyPool(),friendlyDraft:value.friendlyDraft||uid()})))
}
// Only the current broadcast crosses the socket. Never serialize a session, save or future event.
function sendStudio(socket,packet){
 if(socket.readyState===WebSocket.OPEN&&socket.bufferedAmount<64000)socket.send(JSON.stringify(packet))
}
function editionAwards(t){
 const totals=new Map()
 for(const game of t.games)for(const p of game.result?.stats||[]){
  const key=p.team+'-'+p.id
  const a=totals.get(key)||{team:p.team,name:p.name,g:0,a:0,saves:0,influence:0}
  for(const k of ['g','a','saves','influence'])a[k]+=p[k]||0
  totals.set(key,a)
 }
 const players=[...totals.values()]
 return Object.entries({g:'Artilharia',a:'Assistências',saves:'Defesas',influence:'Influência'}).flatMap(([key,label])=>{
  const max=Math.max(0,...players.map(p=>p[key]))
  return max?players.filter(p=>p[key]===max).map(p=>({label,name:p.name,team:p.team,value:max})):[]
 })
}
// Keep lightweight samples in memory. Never include worker paths in a save.
const fieldData=new WeakMap()
// 26 samples × (ball + 22 shirts) × 2 bytes. Zero reserves an absent shirt.
function recordClips(r,timeline,home){
 if(r.clips||!timeline?.length)return
 r.clips={}
 const order=r.stats.slice().sort((a,b)=>Number(a.team!==home.id)-Number(b.team!==home.id))
 r.events.forEach((e,i)=>{
  if(!['goal','post','save'].includes(e.type))return
  const player=order.findIndex(q=>q.id===e.player)
  const keeper=order.findIndex(q=>q.team!==order[player]?.team&&q.pos==='GOL')
  const bytes=[]
  for(const phase of [1,2]){
   const f=timeline[4*i+phase]
   for(let j=0;j<=12;j++){
    const pose=sampleRadar(f,f.duration*j/12)
    for(const v of [pose.ball,...order.map(p=>pose.players[p.id])]){
     if(!v)bytes.push(0,0)
     else bytes.push(1+clamp(Math.round(v.x/4),0,254),1+clamp(Math.round(v.y/2.25),0,254))
    }
   }
  }
  r.clips[e.minute]={player,keeper,data:btoa(String.fromCharCode(...bytes))}
 })
}
function rememberField(session){
 const {timeline,result:r}=session
 if(!timeline?.length||fieldData.has(r))return
 const cells=new Map(r.stats.map(p=>[p.id,Array.from({length:3},()=>Array(40).fill(0))]))
 for(let i=0;i<r.events.length*4;i++){
  const seg=timeline[i]?.segments.at(-1)
  if(!seg?.samples)continue
  const k=seg.samplesCount*seg.ids.length*2
  seg.ids.forEach((id,j)=>{
   const x=seg.samples[k+j*2],y=seg.samples[k+j*2+1]
   const grid=cells.get(id)
   if(grid){
    const cell=clamp(Math.floor(y/110),0,4)*8+clamp(Math.floor(x/125),0,7)
    grid[0][cell]++;grid[i<(r.firstEnd??45)*4?1:2][cell]++
   }
  })
 }
 fieldData.set(r,r.stats.map(p=>({name:(p.team===session.home.id?session.home.name:session.away.name)+' · '+p.name,cells:cells.get(p.id)[0],periods:cells.get(p.id).slice(1)})))
 recordClips(r,timeline,session.home)
}
function goalLog(t,clips=false){
 return t.games.flatMap(({result:r},i)=>(r?.events||[]).filter(e=>e.type==='goal').map(e=>
  clips?r.clips?.[e.minute]||null:'Jogo '+(i+1)+' · '+minuteLabel(e)+' · '+e.name+' · '+e.score.join(' × ')))
}
function editionHighlights(t){
 const games=t.games.filter(g=>g.result),scorers=new Map();
 let goals=0;
 for(const {result:r} of games){
  goals+=r.score[0]+r.score[1];
  for(const e of r.events||[])if(e.type==='goal'&&e.name){
   const id=e.player||e.name;
   scorers.set(id,{name:e.name,total:(scorers.get(id)?.total||0)+1});
  }
 }
 const top=[...scorers.values()].sort((a,b)=>b.total-a.total)[0];
 const people=new Map();
 for(const {result:r} of games)for(const p of r.stats||[]){
  const a=people.get(p.id)||{name:p.name,g:0,a:0,saves:0,points:0};
  a.g+=p.g||0;a.a+=p.a||0;a.saves+=p.saves||0;a.points+=p.influence||0;people.set(p.id,a)
 }
 const award=(label,k)=>{
  const leaders=[...people.values()].sort((a,b)=>b[k]-a[k]);
  const max=leaders[0]?.[k];if(!max)return null;
  const names=leaders.filter(p=>p[k]===max).map(p=>p.name);
  return label+' · '+names.slice(0,3).join(', ')+(names.length>3?' e mais '+(names.length-3):'')+' ('+max+')';
 };
 return [qtd(games.length,'jogo','jogos'),qtd(goals,'gol','gols'),award('Artilharia','g')||(top&&'Artilharia · '+top.name+' ('+top.total+')'),award('Assistências','a'),award('Defesas','saves'),award('Craque por influência','points')].filter(Boolean);

}
function studioCup(t,teams,edition,session){
 const name=id=>teamOf(teams,id)?.name||id;
 const games=t?.games||[],next=t&&nextReady(t,teams);
 const ids=new Map(games.map((g,i)=>[g.id,i+1]));
 const rows=games.map(g=>{
  const r=g.result,clubs=sides(g,t);
  const names=clubs.map((id,j)=>{
   const slot=g.slots[j];
   return id?name(id):(slot?.take==='loser'?'Perdedor':'Vencedor')+' do jogo '+ids.get(slot?.match);
  });
  const pair=clubs.map(id=>teamOf(teams,id));
  const markets=!r&&session?.matchId!==g.id&&pair.every(x=>x&&validTeam(x))?betMarkets(...pair,!g.draw):[];
  const state=r?'done':g.id===session?.matchId?'live':g.id===next?.id?'next':'waiting'
  return {duel:state==='next'||state==='live'?publicDuel(pair,teams):undefined,key:[edition,g.id,...clubs].join(':'),markets,num:ids.get(g.id),clubIds:clubs,stage:g.stage,col:g.col||String(g.round),names,from:g.slots.map(slot=>ids.get(slot?.match)||0),
   score:r?.score,regular:r?.regular||undefined,pen:r?.pen,win:r?clubs.indexOf(winner(r)):-1,
   state};
 });
 const ranked=t?.format==='league'?standings(t):[],table=ranked.map(row=>[name(row.id),row.P,row.J,row.V,row.E,row.D,row.SG,row.id]);
 const final=games.find(g=>g.id==='GF'||g.id==='F');
 const championId=games.length&&games.every(g=>g.result)?(ranked[0]?.id||winner(final?.result)):null;
 const champion=championId?name(championId):null;
 const rank=new Map();
 for(const g of games)for(const p of g.result?.stats||[]){
  const x=rank.get(p.id)||{playerId:p.id,name:p.name,team:p.team,g:0,a:0,j:0};
  x.j++;x.g+=p.g;x.a+=p.a;rank.set(p.id,x)
 }
 return {type:'cup',ranking:[...rank.values()].filter(x=>x.g||x.a),edition,clubs:teams.map(({id,name,color})=>[id,name,color]),awards:champion?editionAwards(t).map(a=>{const p=teams.find(x=>x.id===a.team)?.players.find(x=>x.name===a.name);return p?{...a,card:{id:p.id,pos:p.pos,ovr:p.ovr,...publicFace({...p,team:a.team},teams)}}:a}):[],goals:champion?goalLog(t).slice(-120):[],goalClips:champion?goalLog(t,true).slice(-120).map((c,i,a)=>i>=a.length-60?c:null):[],highlights:champion?editionHighlights(t):[],format:FORMATS[t?.format],games:rows,table,champion,championId};
}
// Retrato do atleta para a Tera TV: posição na folha de cartas ou foto enviada.
function publicFace(p,clubs){
 const art=findArt(p),own=clubs?.find(t=>t?.id===p.team)?.players.find(x=>x.id===p.id)
 return {photo:art?[art.column,art.row]:null,pic:own?.photo||p.photo||null}
}
// O palco do pré-jogo na Tera TV: estádio do mandante, cores e craque de cada lado.
function publicDuel(pair,teams){
 if(!pair.every(t=>t&&validTeam(t)))return undefined
 const {name,color,trim,style}=venue(pair[0])
 return {ground:{name,color,trim,style},tones:homeTones(...pair),derby:!!classic(pair[0].id,pair[1].id),
  sides:pair.map(t=>{const p=starOf(t);return {ovr:dec(strength(t).ovr,1),star:p&&{id:p.id,name:p.name,pos:p.pos,ovr:p.ovr,...publicFace({...p,team:t.id},teams)}}})}
}
// Só a transmissão leva posição, OVR e retrato. O arquivo salvo da edição não muda.
function publicRanking(rows,clubs){
 return rows.map(x=>{const a=athleteOf(clubs,{...x,id:x.playerId});return {...x,pos:a?.p.pos||'',ovr:a?.p.ovr||0,...publicFace({id:x.playerId,name:x.name,team:x.team,photo:a?.p.photo},clubs)}})
}
function publicStats(players,clubs){
 return (players||[]).map(p=>{const {team,name,pos,ovr,g,a,saves,shots,yellow,red,rating}=p;return {team,name,pos,ovr,g,a,saves,shots,yellow,red,rating,...publicFace(p,clubs)}})
}
function studioReport(r,key,clubs){
 return {type:'report',key,firstEnd:r.firstEnd,secondEnd:r.secondEnd,extraHalf:r.extraHalf,clips:r.clips,players:publicStats(r.stats,clubs),mvp:r.mvp?.name,stats:collectiveStats(r.events),
  marks:r.events.filter(e=>majorLiveEvents.has(e.type)).map(e=>[e.minute,e.type,e.side,e.name]),
  lines:r.events.filter(e=>majorLiveEvents.has(e.type)).map(e=>minuteLabel(e)+' '+e.text.slice(0,240))}
}
// Share of the revealed playback time with the ball at each side's feet.
// Read-only: the simulation and the saved result are untouched.
function possessionShare(timeline,events){
 // A handful of plays reads as 100 × 0; wait for a fairer sample.
 if(events<6)return null
 const time=[0,0]
 for(let i=0;i<Math.min(events*4,timeline?.length||0);i++)for(const seg of timeline[i]?.segments||[]){
  const side=seg.sides?.[seg.end?.owner??seg.start?.owner]
  if(side===0||side===1)time[side]+=seg.duration
 }
 return time[0]+time[1]?Math.round(100*time[0]/(time[0]+time[1])):null
}
// O mesmo retrato da carta oficial, em um formato que também viaja até a Tera TV.
function scorerInfo(team,id,count){
 const p=team?.players.find(p=>p.id===id);if(!p)return null
 const art=findArt(p),i=team.players.indexOf(p),slot=tacticalLineup(team).find(z=>z.player?.id===id)
 return {id:p.id,name:p.name,ovr:p.ovr,pos:slot?.pos||p.pos,number:squadNo(team,p,i),club:team.id,count,pic:p.photo||null,photo:art?[art.column,art.row]:null}
}
function studioInfo(session,step,paused,speed,nextGame,introSide){
 if(!session||session.mode!=='cup'||!['cup','friendly'].includes(session.kind))return {type:'info',match:null};
 const {home,away,result:r,opening,done}=session,clubs=[home,away];
 const visible=done?r.events:r.events.slice(0,opening?0:Math.floor((step+1)/4));
 const lines=visible.slice(-18).reverse().map(e=>({
  voice:commentaryLine(e,clubs,speed>1),minute:minuteLabel(e),text:fullCommentary(e.text,clubs).slice(0,270),goal:e.type==='goal',type:e.type,...noticePlayer(e,clubs),card:e.card,
  ...(e.type==='goal'&&{score:e.score?.join(' × '),scorer:scorerInfo(clubs[e.side],e.player,visible.filter(x=>x.type==='goal'&&x.player===e.player&&x.minute<=e.minute).length)})
 }));
 const stats=collectiveStats(visible);

 return {type:'info',maps:done?fieldData.get(r):undefined,trends:actionTrends(visible),match:r.id,stage:r.stage,forfeit:done?r.forfeit:undefined,score:done?r.score:visible.at(-1)?.score||[0,0],pen:done?r.pen:null,
  classic:classic(home.id,away.id),final:r.final,mvp:done?r.mvp?.name:null,star:done&&r.mvp?publicStats([r.mvp],clubs)[0]:null,individual:done?publicStats(r.stats,clubs):clubs.flatMap(t=>tacticalLineup(t).filter(z=>z.player).map(({player:p,pos})=>({
   name:p.name,pos,ovr:p.ovr,team:t.id,...publicFace(p),g:visible.filter(e=>e.player===p.id&&e.type==='goal').length,a:visible.filter(e=>e.assist===p.id).length,
   saves:visible.filter(e=>e.other===p.id&&e.type==='save').length,shots:visible.filter(e=>e.player===p.id&&['goal','save','post','shot','block','var','penaltyMiss'].includes(e.type)).length
  }))),
  halves:[collectiveStats(visible.slice(0,r.firstEnd??45)),collectiveStats(visible.slice(r.firstEnd??45))],secondStarted:visible.length>(r.firstEnd??45),
  introSide,ground:matchGround(home,r.id),stats,clock:done?'Fim':clockLabel((visible.length-(visible.length?periodOffset(visible.at(-1)):0))*60,periodOf(visible.at(-1))),paused,speed,intro:opening&&!done,finished:done,
  shots:stats[0][1],
  possession:possessionShare(session.timeline,visible.length),
  chances:visible.filter(e=>Number.isFinite(e.xG)).map(e=>[e.side,minuteLabel(e),+e.xG.toFixed(4),e.type==='goal']),
  lines,next:done?nextGame?.label:null,
  changeMinute:visible.at(-1)?.minute,changes:visible.at(-1)?.changes,
  teams:clubs.map((team,i)=>({id:team.id,color:team.color,bg:team.bg,coach:team.coach,name:team.name,formation:visible.at(-1)?.formations?.[i]||team.formation,players:openingSlots(team).filter(z=>z.player).map((z,i)=>({number:squadNo(team,z.player,i),captain:z.captain,...(opening?{wave:z.wave,cx:z.cx,cy:z.cy,ovr:z.player.ovr,photo:z.photo,pic:z.pic}:{}),name:z.player.name,pos:z.pos,x:z.x,y:z.y}))}))
 };
}
// Chances do jogo da Copa no ar, para o encerramento antecipado das apostas. Usa só o
// que já apareceu na tela. Em qualquer finalização o valor fica suspenso, com ou sem gol,
// para o aviso não adiantar o resultado.
function studioLive(s,step,edition,done){
 if(!s||s.mode!=='cup'||s.kind!=='cup'||s.opening||s.done||done)return {type:'live',key:null}
 const {home,away,result:r}=s,at=Math.floor(step/4),now=r.events[at],shown=r.events.slice(0,at),last=shown.at(-1)
 const key=[edition,s.matchId,home.id,away.id].join(':')
 const danger=now&&(now.penaltyKick||step%4>=2&&(now.penaltyAwarded||['goal','post','save','shot','block','var','penaltyMiss'].includes(now.type)))
 if(!now||danger)return {type:'live',key,hold:true}
 const score=last?.score||[0,0],marks={...now,minute:shown.length+1}
 const minute=shown.length-(last?periodOffset(last):0),extra=periodOf(marks)>2
 const regular=extra?r.events[now.secondEnd-1].score:null
 const p=chances({rates:goalRates(strength(home).ovr,strength(away).ovr),score,regular,
  left:remaining(minute),extra:extra?clamp((120-minute)/30,.02,1):1})
 for(const market in p)for(const pick in p[market])p[market][pick]=+p[market][pick].toFixed(4)
 return {type:'live',key,hold:false,p}
}
// Resultados antigos ainda pagam bilhetes de quem ficou sem transmissão no fim da edição.
function studioPast(archive=[]){
 return archive.slice(-80).filter(x=>x.mode==='cup'&&x.result?.teams).map(({edition,gameId,result:r})=>
  ({key:[edition,gameId,...r.teams].join(':'),score:r.score,regular:r.regular||undefined,win:r.teams.indexOf(winner(r))}))
}
function studioFrame(s,step,m){
 if(!m?.tv||m.matchId!==s.result.id||m.tv.step!==step||!m.players)return null;
 const {half,period,clock,banner,replay,action,party,beat}=m.tv,xy=[],ids=[];
 const index=step-s.result.events.length*4;
 const kick=index>=0?s.result.penalties[Math.floor(index/3)]:null;
 const shown=s.result.events[Math.min(s.result.events.length,Math.floor((step+1)/4))-1]
 const sentOff=new Set(shown?.dismissed)
 const coord=v=>Math.round(v*1000)/1000,x=v=>coord(half===2?1000-v:v);
 for(const team of [s.home,s.away]){
  for(const slot of tacticalLineup(team)){
   ids.push(slot.player?.id);const p=m.players[slot.player?.id];
   if(p&&visibleForKick(slot.player,kick)&&!sentOff.has(slot.player?.id))xy.push(Math.round(x(p.x)),Math.round(p.y));else xy.push(-1,-1);
  }
 }
 const pen=index<0?null:s.result.penalties[Math.floor((index+1)/3)-1]?.score||[0,0];
 return {type:'frame',step,sync:m.sync,match:s.result.id,clock,banner:kick&&index%3===2?(kick.success?'GOL! '+kick.name:kick.outcome==='save'?'DEFESA! '+kick.keeper:kick.outcome==='over'?'POR CIMA!':'PARA FORA!'):banner,replay,action,half,period,pen,xy,party,
  beat:+beat.toFixed(2),rotation:Math.round(m.rotation),owner:ids.indexOf(m.owner),
  stride:m.stride&&{...m.stride,id:ids.indexOf(m.stride.id)},save:m.flight?.save,
  contact:m.contact?[ids.indexOf(m.contact.victim),ids.indexOf(m.contact.opponent)]:null,
  jump:m.flight?.jump&&{ids:m.flight.jump.ids.map(id=>ids.indexOf(id)+1),lift:m.flight.jump.lift},
  flight:m.flight?.from?[x(m.flight.from.x),Math.round(m.flight.from.y),Math.round(m.flight.height||0),ids.indexOf(m.flight.header?.player),m.flight.header?.outcome,Math.round(m.flight.curve||0),Math.round(m.flight.progress*100),ids.indexOf(m.flight.kicker),ids.indexOf(m.flight.keeper),m.flight.kind,m.flight.wall?{standing:m.flight.wall.standing.map(id=>ids.indexOf(id)+1),low:ids.indexOf(m.flight.wall.low)+1}:null]:null,
  ball:[x(m.ball.x),coord(m.ball.y)]};
}
// The blurred sticky header contains fixed descendants. Use the browser's top layer.
function StudioDialog({children,onClose}){
 const ref=useRef(null);
 React.useLayoutEffect(()=>{
  const dialog=ref.current;
  dialog.showModal();
  return ()=>dialog.close();
 },[]);
 return <dialog ref={ref} className="studio-dialog" role="dialog" aria-label="TERA TV · Transmissão" aria-modal="true" onCancel={e=>{e.preventDefault();onClose()}}>
  <div className="studio-title"><h3>TERA TV · Transmissão</h3><Btn onClick={onClose} aria-label="Fechar"><X size={18}/> Fechar</Btn></div>
  <div className="studio-scroll" tabIndex={0}>{children}</div>
 </dialog>
}
function StudioChat({chat,send}){
 const [text,Text]=useState('')
 const log=useRef(null)
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[chat.lines])
 return <details className="studio-chat" onToggle={()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight}}>
 <summary>Chat da torcida · {chat.paused?'Pausado':qtd(chat.lines.length,'mensagem','mensagens')}</summary>
 <div ref={log} role="log" aria-label="Mensagens do canal">
 {chat.lines.map(line=><p key={line.id}><b>{line.host?'★ Organização':line.nick}</b> {line.reply&&<small>↪ {line.reply.nick} · {line.reply.text}</small>} {line.text} {Object.entries(line.reactions||{}).map(([icon,n])=><span key={icon}>{icon} {n} </span>)}</p>)}
 </div>
 <form onSubmit={e=>{e.preventDefault();if(text.trim()&&send({type:'chat',text:text.trim()}))Text('')}}>
 <input aria-label="Mensagem da organização" value={text} maxLength={240} onChange={e=>Text(e.target.value)} placeholder="Escreva para a torcida" required/>
 <button>Enviar</button></form>
 <small role="status">{chat.error||'Visível para todos neste canal.'}</small>
 <div><button type="button" onClick={()=>send({type:'moderate',action:chat.paused?'resume':'pause'})}>{chat.paused?'Liberar chat':'Pausar chat'}</button>
 <button type="button" onClick={()=>{if(confirm('Apagar as mensagens do canal para todos?'))send({type:'moderate',action:'clear'})}}>Limpar chat</button></div>
 </details>
}
function SignalHistory({samples=[]}){
 const end=samples.at(-1)?.time??0,top=Math.max(50,...samples.map(s=>s.ms||0))
 const x=t=>240-(end-t)/250,y=ms=>37-34*ms/top
 return <svg className="signal-history" role="img" aria-label={'Últimos 60 segundos, pico '+top+' ms de escala'} viewBox="0 0 242 43" preserveAspectRatio="none">
 <path d="M0 37H242M0 20H242M60 0V37M120 0V37M180 0V37" stroke="#294463" fill="none"/>
 {samples.map((s,i)=>{const prev=samples[i-1];return s.ms==null?null:<g key={s.time}>
 {prev?.ms!=null&&s.time-prev.time<9000&&<line x1={x(prev.time)} y1={y(prev.ms)} x2={x(s.time)} y2={y(s.ms)} stroke="#54efd3" strokeWidth="2"/>}
 <circle cx={x(s.time)} cy={y(s.ms)} r="2" fill={s.ms>180?'#ffbd62':'#71f7df'}><title>{s.ms} ms</title></circle></g>})}
 </svg>
}
// Do not fetch the host tools on an ordinary visit. A previously connected
// host must resume immediately, including while browsing a different tab.
function StudioEntry(props){
 const [start,Start]=useState(()=>{
  try{return sessionStorage.getItem('tera-studio')?'resume':''}catch{return ''}
 })
 if(start)return <Studio {...props} initiallyOpen={start==='open'}/>
 return props.cupMode?<button type="button" className="studio-trigger" aria-label="Transmitir na TERA TV" aria-pressed="false" onClick={()=>Start('open')}><Radio size={16}/>TV</button>:null
}
function Studio({initiallyOpen=false,clubPhase,cupMode,onNext,canStart,past,settles,identify,session,step,paused,speed,radarState,teams,t,edition,tab,draw}){
 const official=session?.mode==='cup'&&session.kind==='friendly'&&session.timeline?session:session?.mode==='cup'&&session.kind==='cup'&&t?.games.some(g=>g.id===session.matchId&&(!session.done||g.result?.id===session.result.id))?session:null;

 const [open,Open]=useState(initiallyOpen),[secret,Key]=useState(()=>{try{return sessionStorage.getItem('tera-studio')||''}catch{return ''}}),[link,Link]=useState(''),[status,Status]=useState(''),[count,Count]=useState(0),[copied,Copied]=useState(false);
 const current=useRef(null),connection=useRef(null),allowDirect=useRef(null);
 if(allowDirect.current===null){
  allowDirect.current=true
  if(secret)try{allowDirect.current=sessionStorage.getItem('tera-studio-direct')!=='off'}catch{}
 }
 const [audience,Audience]=useState(null),[betting,Betting]=useState(null)
 const [storageWarning,warnStorage]=useState('')
 const rttLog=useRef(new Map())
 const [chat,Chat]=useState(null)
 function post(data){
  const ws=connection.current
  if(ws?.readyState!==1||ws.bufferedAmount>=64000){Chat(c=>c&&{...c,error:'Aguarde a reconexão.'});return false}
  sendStudio(ws,data);return true
 }
 const [health,Health]=useState('Medindo conexão…'),[timer,Timer]=useState(0),[seconds,Seconds]=useState(30);
 const schedule=useRef(null);
 function countdown(end){
  schedule.current=end?{end,game:nextReady(t,teams)?.id}:null;Timer(end);
  if(connection.current)sendStudio(connection.current,{type:'countdown',ms:Math.max(0,end-Date.now())})
 }
 useEffect(()=>{
  if(!timer)return;
  if(!canStart||!secret||schedule.current.game!==nextReady(t,teams)?.id){countdown(0);return}
  const job=setTimeout(()=>{countdown(0);if(connection.current?.readyState===1){Open(false);onNext()}},Math.max(0,timer-Date.now()));
  return ()=>clearTimeout(job)
 },[timer,canStart,secret,t,onNext]);
 current.current={session:official,step,paused,speed,radarState,teams,t,edition,tab,clubPhase,past,settles,identify,draw};
 useEffect(()=>{
  if(!secret)return;
  let closed=false,retry,ticker,stopHidden,ws,attempt=0,hostRtt=null;
  const peers=new Map()
  function disconnectPeers(){for(const peer of peers.values())peer.close();peers.clear()}
  function connect(){
   if(closed)return;
   let seq=0;
   Chat(null);hostRtt=null;rttLog.current.clear();Audience(null);Status('Conectando ao canal…');
   const viaPages=TV_ORIGIN==='https://tera-tv-tfy4.onrender.com'&&location.hostname==='copa-tera.pages.dev'&&attempt%2===1
   const endpoint=viaPages?location.origin:TV_ORIGIN
   if(viaPages)Status('Reconectando via Cloudflare…')
   Health('Medindo conexão…')
   const channel=new WebSocket(endpoint.replace(/^http/,'ws')+'/live')
   ws=channel
   const timeout=setTimeout(()=>{if(channel.readyState===WebSocket.CONNECTING)channel.close()},6000)
   connection.current=ws;
   // O servidor só abre apostas e paga prêmios para uma transmissão de administrador.
   ws.onopen=async()=>{
    clearTimeout(timeout)
    const token=await current.current.identify?.().catch(()=>null)
    if(closed||ws!==channel)return
    if(ws.readyState===WebSocket.OPEN)sendStudio(ws,{type:'host',secret,token})
   };
   ws.onmessage=e=>{
    const d=JSON.parse(e.data);
    if(d.type==='chatState'){Chat(d);return}
    if(d.type==='reaction'){Chat(c=>c&&{...c,lines:c.lines.map(line=>line.id===d.id?{...line,reactions:d.reactions}:line)});return}
    if(d.type==='chatLine'){Chat(c=>c&&{...c,error:'',lines:[...c.lines,d.line].slice(-50)});return}
    if(d.type==='chatError'){Chat(c=>c&&{...c,error:d.message});return}
    if(d.type==='leave'){peers.get(d.peer)?.close();peers.delete(d.peer);return}
    if(d.type==='peer'&&allowDirect.current&&peers.size<15&&window.RTCPeerConnection){
     try{
      const link=directLink(signal=>sendStudio(ws,{type:'rtc',peer:d.peer,signal}))
      peers.set(d.peer,link)
     }catch{/* The room socket remains the fallback. */}
     return
    }
    if(d.type==='rtc'){peers.get(d.peer)?.accept(d.signal);return}
    if(d.type==='count'){Count(d.count);return}
    if(d.type==='pong'){
     if(d.audience?.people){
      const now=performance.now(),recent=new Map()
      for(const person of d.audience.people){
       const samples=(rttLog.current.get(person.nick)||[]).filter(x=>now-x.time<=60000)
       samples.push({time:now,ms:person.ms})
       recent.set(person.nick,samples)
       person.samples=samples
      }
      rttLog.current=recent
     }
     Audience(d.audience||null);const rtt=Math.round(performance.now()-d.at);
     hostRtt=rtt;Health((rtt<180?'Boa':rtt<450?'Regular':'Lenta')+' · '+rtt+' ms até o servidor · fila '+Math.ceil((ws.bufferedAmount+d.queue)/1024)+' KB');return
    }
    if(d.type==='betting'){Betting(d.open);return}
    if(d.type!=='ready')return;
    // Saldos antigos, guardados neste navegador, deixaram de valer.
    try{for(const key of Object.keys(localStorage))if(key.startsWith('tera-wallet-'))localStorage.removeItem(key)}catch{}
    if(schedule.current)ws.send(JSON.stringify({type:'countdown',ms:Math.max(0,schedule.current.end-Date.now())}))
    const badges=new Map(),reports=new Set();let probe=-Infinity;
    attempt=0;Link((location.hostname.endsWith('.pages.dev')?location.origin+'/tv':TV_ORIGIN)+'/#'+d.id);Status(viaPages?'Canal conectado via Cloudflare':'Canal conectado');
    let basePose,nextPose=0,lastStep=-1,lastDraw,last='',lastFrame='',lastLive='',lastMoment=null,lastSettles,lastCup,lastMatch,lastTeams,lastStarted,lastPhase;
    function update(){
     const {session:s,step:i,paused:p,speed:v,radarState,teams,t,edition,tab,clubPhase,past,settles,draw}=current.current;
     const offAir=tab!=='live'&&!s?.done;
     const introSide=s?.opening?Number(document.querySelector('.match-intro')?.dataset.side)||0:0;
     const review=s?.done&&tab==='live'&&radarState.review?.current?.matchId==='replay-'+s.result.id?radarState.review.current:null;
     const introWave=s?.opening?Number(document.querySelector('.match-intro[data-wave]')?.dataset.wave??4):4
     const stamp=s?[!!review,introSide,introWave,s?.result.id,s?.opening,s?.done,Math.floor((i+1)/4),p,v,offAir].join('/'):'waiting-cup';
     if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>12288)return;
     if(performance.now()-probe>5000){probe=performance.now();sendStudio(ws,{type:'ping',at:probe})}
     const airing=offAir?null:s;
     if(lastPhase!==clubPhase||lastSettles!==settles||lastCup!==t||lastMatch!==airing?.result.id||lastTeams!==teams||lastStarted!==s?.result.id||lastDraw!==draw){
      lastStarted=s?.result.id;
      const cup=studioCup(t,teams,edition,s)
      lastDraw=draw;cup.draw=draw||undefined
      lastPhase=clubPhase;cup.clubPhase=clubPhase
      lastSettles=settles;cup.settles=settles;cup.past=studioPast(past);cup.ranking=publicRanking(cup.ranking,teams)
      for(const club of teams)if(!lastTeams||(badges.get(club.id)||null)!==(club.crestData||null)){
       ws.send(JSON.stringify({type:'badge',club:club.id,src:club.crestData||null}));badges.set(club.id,club.crestData)
      }
      ws.send(JSON.stringify(cup))
      for(const [n,g] of (t?.games||[]).entries())if(g.result&&!reports.has(g.result.id)){
       ws.send(JSON.stringify(studioReport(g.result,cup.games[n].key,teams)));reports.add(g.result.id)
      }
      lastCup=t;lastMatch=airing?.result.id;lastTeams=teams;last='';
     }
     const moment=airing?[airing.result.id,i,airing.opening,airing.done].join('/'):''
     if(moment!==lastMoment){
      const chance=JSON.stringify(studioLive(airing,i,edition))
      if(chance!==lastLive){ws.send(chance);lastLive=chance}
      lastMoment=moment
     }
     if(last!==stamp){
      const next=airing?.kind!=='friendly'&&t&&nextReady(t,teams),nextGame=next?{label:sides(next,t).map(id=>teamOf(teams,id)?.name).join(' × ')}:null;
      const info=studioInfo(airing,airing?i:0,airing?p:false,airing?v:1,nextGame,introSide);info.introWave=introWave;info.hostRtt=hostRtt;
      if(review)Object.assign(info,{review:true,finished:false,paused:false,speed:1});
      ws.send(JSON.stringify(info));last=stamp;lastFrame='';
     }
     if(offAir||!s||s.opening||(!review&&(!s.timeline||s.done)))return;
     // Cap outgoing poses at ~20 Hz before serialization. Never throttle scores or transitions.
     const now=performance.now(), poseStep=review?review.tv?.step:i;
     if(lastFrame&&lastStep===poseStep&&now<nextPose)return;
     const frame=review?studioFrame(s,review.tv?.step,{...review,matchId:s.result.id}):studioFrame(s,i,radarState.current);
     if(review&&frame)Object.assign(frame,{replay:true,banner:'REPLAY',action:'Melhores lances'});
     if(!frame)return;
     // Compare and send the same serialized frame. Sequence is transport metadata.
     const packet=JSON.stringify(frame);
     if(packet!==lastFrame){
      const payload=packet.slice(0,-1)+',"seq":'+(++seq)+'}'
      for(const peer of peers.values())peer.send(payload)
      // Unordered RTC packets stay independently decodable after loss.
      if(d.wire===1&&basePose&&basePose.match===frame.match&&seq%40!==0&&frame.xy.length===44&&basePose.xy.length===44){
       ws.send(JSON.stringify({...frame,seq,xy:undefined,base:seq-1,axes:axes(basePose.xy,frame.xy)}))
      }else ws.send(payload)
      basePose=frame;lastFrame=packet;lastStep=poseStep;nextPose=now+49
     }
    }
    update();ticker=setInterval(update,17);stopHidden=hiddenTick(update)
   };
   ws.onclose=event=>{
    clearTimeout(timeout);disconnectPeers();clearInterval(ticker);stopHidden?.();
    if(event.code===4001){Key('');Link('');Status('Canal em outra aba');return}
    if(!closed){Audience(null);Status('Reconectando…');retry=setTimeout(connect,Math.min(8000,500*2**attempt++))}
   };
  }
  connect();
  return ()=>{closed=true;disconnectPeers();clearTimeout(retry);clearInterval(ticker);stopHidden?.();ws?.close();connection.current=null}
 },[secret]);
 function start(){
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  const key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  try{sessionStorage.setItem('tera-studio-direct',allowDirect.current?'on':'off');sessionStorage.setItem('tera-studio',key);warnStorage('')}catch{warnStorage('Esta aba não pode guardar o canal. Se recarregar, você precisará gerar outro convite.')}
  Key(key);
 }
 function stop(){
  countdown(0);if(connection.current)sendStudio(connection.current,{type:'end'});
  try{sessionStorage.removeItem('tera-studio');warnStorage('')}catch{warnStorage('Canal encerrado. O navegador não conseguiu apagar a sessão desta aba.')}
  Chat(null);Key('');Link('');Count(0);Copied(false)
 }
 // Keep an existing Cup channel manageable even while the organizer is away.
 if(!cupMode&&!secret)return null;
 return <><button type="button" className="studio-trigger" aria-label="Transmitir na TERA TV" aria-pressed={!!secret} onClick={()=>Open(true)}><Radio size={16}/>{secret?count:'TV'}</button>
 {open&&<StudioDialog onClose={()=>Open(false)}>
 <section className="studio-card" data-air={!!secret&&status.startsWith('Canal conectado')}>{secret&&<div className="studio-monitor"  aria-hidden="true"><i/><i/></div>}{secret&&status.startsWith('Canal conectado')&&<span className="on-air">No ar</span>}<b>{secret?status:'Canal do espectador'}</b>
 <p>{secret?<><strong className="studio-audience">{count}</strong>{' assistindo · '}</>:null}{secret?(official?.done?'Partida encerrada':tab==='live'&&official?(official.kind==='friendly'?'Transmitindo amistoso':'Transmitindo a Copa'):'Aguardando Copa ou amistoso ao vivo'):'O mesmo link transmite a Copa e os amistosos ao vivo. Para um amistoso, abra Amistoso, escolha os clubes e clique em Iniciar amistoso. Não é preciso criar uma Copa.'}</p>
 {secret&&<><small className="block" role="status">{health}</small>{betting!==null&&<small className="block" role="status">{betting&&settles===false?'Apostas fechadas. Esta Copa não está ligada ao TeraClub.':betting?'Apostas abertas · pagamento automático no fim de cada jogo':'Apostas fechadas. Saia e entre de novo como administrador para abrir.'}</small>}
 {storageWarning&&<p role="alert" className="text-amber-300">{storageWarning}</p>}
 {chat&&<StudioChat chat={chat} send={post}/>}
 {status.includes('Reconectando')?<p className="text-amber-300">Pode trocar de aba. Deixe esta página aberta, sem suspensão e verifique a rede. O canal tenta reconectar automaticamente.</p>:health.startsWith('Lenta')||audience?.stalls>0||audience?.p95>450?<p className="text-amber-300">Sinal instável. Pause downloads e prefira cabo ou Wi-Fi próximo ao roteador. Se apenas um espectador travar, peça que confira a conexão dele.</p>:null}
 {count>0&&<div className="studio-reception rounded-lg border border-slate-700 p-3 text-sm">
 <b>Recepção dos espectadores</b>
 {audience?.sampled&&audience.total===count?<><p>{audience.sampled} de {count} medidos · {audience.p95} ms de ida e volta (p95) · fila de saída {Math.ceil(audience.queued/1024)} KB</p>
 <details className="viewer-rtt"><summary>Latência por espectador · ida e volta</summary>
 {audience.people?.map(v=><div key={v.nick} className="rtt-row"><div className="flex justify-between gap-2"><b>{v.nick}</b><span>{v.ms==null?'Medindo…':v.ms+' ms · '+(v.direct?'Direto':'Servidor')}{v.stall?' · sem quadros':''}</span></div><SignalHistory samples={v.samples}/><small>−60 s · pico {Math.max(0,...v.samples.map(s=>s.ms||0))} ms · agora</small></div>)}
 <small>Última medição do navegador. O tempo de exibição também depende do processamento dos quadros.</small></details>
 <span className={audience.stalls?'text-amber-300':'text-emerald-300'}>{audience.stalls?audience.stalls+' com mais de 3 s sem quadros':'Sem interrupções relatadas'}</span>
 <small className="block">Amostras dos últimos 12 s. Pausas, apresentações e abas ocultas não contam como interrupção.</small></>:<p>Coletando amostras…</p>}</div>}
 {canStart&&<div className="studio-time"><select aria-label="Contagem até o próximo jogo" value={seconds} onChange={e=>Seconds(+e.target.value)}>{[10,30,60,120].map(n=><option key={n} value={n}>{n} s</option>)}</select>
 <Btn onClick={()=>countdown(timer?0:Date.now()+seconds*1000)}>{timer?'Cancelar contagem':'Agendar próximo jogo'}</Btn></div>}
 <p>Os saldos em TeraCoins ficam guardados na conta de cada espectador.</p></>}
 {link&&<><label>Link do espectador<input className={cls.input} readOnly value={link} onFocus={e=>e.target.select()}/></label>
 <Btn gold onClick={async()=>{try{await navigator.clipboard.writeText(link);Copied(true)}catch{document.querySelector('.studio-card input[readonly]')?.select()}}}>{copied?'Link copiado':'Copiar link'}</Btn></>}
 {!secret&&<label className="direct-toggle"><input type="checkbox" defaultChecked={allowDirect.current} onChange={e=>allowDirect.current=e.target.checked}/> Modo direto (WebRTC) · até 15 espectadores. Compartilha seu IP com participantes diretos e usa STUN do Google.</label>}
 {secret?<Btn onClick={stop}>Encerrar canal</Btn>:<Btn gold onClick={start}>Criar transmissão</Btn>}
 </section>
 <p className="mt-4 text-sm text-zinc-300">Compartilhe o convite só com a turma. Quem tiver o link poderá ver os nomes dos jogadores, a partida e a chave da Copa. Pode fechar este painel. Pode trocar de aba. Deixe a página aberta em Ao Vivo. Se o navegador suspender a página ou o computador dormir, a transmissão vai parar. O mesmo link acompanha os próximos jogos até encerrar o canal ou fechar esta aba.</p>
 </StudioDialog>}</>
}

// Advance only when playback needs the next window. Do not revise frames already aired.
export function liveWindow(a,b,options){
 const radar=radarPlanner(a,b,true,createRadarStream)
 const game=playMinutes(a,b,{...options,radar,progressive:true})
 const rng=options.seed&&randomStream(options.seed)
 // Balance a short block of actual trajectories. Only expose one minute per request.
 const queue=[]
 let sent=0,finished=false,debt=0
 function fill(){
  const block=[]
  const first=sent/4
  // Share one budget across stoppage time, including minute 100 in finals.
  // The generator ends before shootout frames, which keep their own timing.
  const span=first===0&&options?.earlyOpening?5:23
  const stop=first<45?Math.min(first+span,45):Infinity
  do{
   const next=rng?withStream(rng,()=>game.next()):game.next(),r=next.value
   finished=next.done
   block.push(finished?r:{...r,events:r.events.slice(),stats:r.stats.map(p=>({...p}))})
  }while(!finished&&first+block.length<stop)
  const all=radar.finish(block.at(-1).penalties)
  const frames=all.slice(sent)
  const budgets=makePlaybackBudget(frames,block.map(r=>r.events.at(-1)),debt)
  debt+=budgets.reduce((sum,v,i)=>sum+frames[i].displayMs-v,0)
  block.forEach((result,i)=>{
   const complete=finished&&i===block.length-1
   queue.push({result,complete,timeline:frames.slice(4*i,complete?undefined:4*i+4),playbackBudget:budgets.slice(4*i,4*i+4)})
  })
  sent=all.length
 }
 return drain=>{
  if(!queue.length&&!finished)fill()
  if(drain){
   while(!finished)fill()
   const last=queue.at(-1),timeline=queue.flatMap(c=>c.timeline),playbackBudget=queue.flatMap(c=>c.playbackBudget)
   queue.length=0
   return {...last,timeline,playbackBudget}
  }
  return queue.shift()
 }
}
export function planLiveMatch(a,b,options){
 const radar=radarPlanner(a,b,true,createRadarStream);
 const result=simulate(a,b,{...options,radar});

 const timeline=radar.finish(result.penalties);
 return {result,timeline,playbackBudget:makePlaybackBudget(timeline,result.events)};
}
export function simulateLeague(a,b,options){
 return compactResult(simulate(a,b,options))
}
export default function CopaTera({createEngine,official,career,Organization}){
 if(!career?.store||!career.initial)throw Error("A carreira precisa ser carregada do Firebase.");
 const preparing=useRef(false),standby=useRef(null)
 function takeWorker(){
  const worker=standby.current||createEngine()
  standby.current=null
  return worker
 }
 function startStream(a,b,options){
  return new Promise((resolve,reject)=>{
   const worker=takeWorker()
   let pending=true,started=false,disposed=false,events=[]
   const stream={
    complete:false,skipping:false,ready:0,
    dispose(){disposed=true;worker.terminate()},
    pump(index){
     if(index<stream.ready||stream.complete)return true
     if(!pending&&!disposed){pending=true;worker.postMessage({drain:stream.skipping})}
     return false
    }
   }
   const fail=message=>{
    if(disposed)return
    stream.dispose()
    if(!started)return reject(Error(message))
    Session(old=>old?.stream===stream?null:old)
    Batch('');Paused(false);Tab('cup');Notice('A simulação foi interrompida. O jogo permanece em aberto. '+message)
   }
   worker.onerror=e=>fail(e.message)
   worker.onmessageerror=()=>fail('Falha na comunicação com o motor.')
   worker.onmessage=({data})=>{
    if(disposed)return
    if(data.error)return fail(data.error)
    if(data.eventOffset!==undefined){
     if(data.eventOffset!==events.length)return fail('Sequência de lances incompleta.')
     events=events.concat(data.result.events)
     data.result.events=events
    }
    pending=false;stream.complete=data.complete
    stream.ready+=data.timeline.length
    if(data.complete)worker.terminate()
    if(!started){started=true;resolve({...data,stream});return}
    Session(old=>old?.stream!==stream?old:{...old,result:data.result,
     timeline:old.timeline.concat(data.timeline),playbackBudget:old.playbackBudget.concat(data.playbackBudget)})
   }
   worker.postMessage({a,b,options:{...options,earlyOpening:true},progressive:true})
  })
 }
 async function prepare(a,b,options){
  if(!createEngine)return planLiveMatch(a,b,options);
  const worker=takeWorker();
  try{
   return await new Promise((resolve,reject)=>{
    worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
    worker.onerror=e=>reject(Error(e.message));
    worker.onmessageerror=()=>reject(Error('Falha ao receber partida'));
    worker.postMessage({a,b,options});
   });
  }finally{worker.terminate()}
 }
 const [reading,Reading]=useStoredFilter('reading-tools',{contrast:false,large:false,quiet:false})
 const [catalog,Catalog]=useStoredFilter('athlete-comparison',{});
const [cupDraw,ShowDraw]=useState(null);
const [ready,Ready]=useState(true),[data,rawSet]=useState(()=>career.initial),[mode,Mode]=useState('cup'),[tab,Tab]=useState(()=>({'#taticas':'teams','#mercado':'market','#almanaque':'records','#historico':'history'})[location.hash]||'cup'),[format,Format]=useState('thirteenDouble'),[setup,SetupOpen]=useState(false),[view,View]=useState('bracket'),[selected,Selected]=useState(''),[div,Div]=useState('D'),[round,Round]=useState(1),[speed,SpeedSet]=useState(1),[drama,Drama]=useState(true),[paused,Paused]=useState(false),[session,Session]=useState(null),[step,Step]=useState(0),[card,Card]=useState(null),[homeId,Home]=useState('KMK'),[awayId,Away]=useState('MBJ'),[friendlyPen,FriendlyPen]=useState(true),[friendlyResult,FriendlyResult]=useState(null),[settings,SettingsOpen]=useState(false),[status,Status]=useState('Firebase sincronizado'),[notice,Notice]=useState('');const dataRef=useRef(data),completeRef=useRef(null),phaseClock=useRef({key:null,remaining:0}),radarState=useRef(null);dataRef.current=data;
 // Warm the module only. No match or RNG is started on this screen.
 useEffect(()=>{
  if(!createEngine||!ready||!['friendly','cup'].includes(tab)||preparing.current||standby.current)return
  let worker
  try{worker=createEngine()}catch{return}
  standby.current=worker
  const release=()=>{
   if(standby.current!==worker)return
   standby.current=null
   worker.terminate()
  }
  worker.onerror=release
  return release
 },[tab,createEngine,ready])
 const setData=fn=>rawSet(old=>{const next=typeof fn==='function'?fn(old):fn;return next===old?old:{...(official||next.teams===old.teams?next:syncedCup(next)),updatedAt:Date.now()};});
 const [confirmed,confirmSave]=useState(career?.initial),[retrySave,retry]=useState(0),[saveError,saveFail]=useState('');
 useEffect(()=>{
  if(!career||data===confirmed)return
  let active=true
  const warn=e=>{e.preventDefault();e.returnValue=''}
  window.addEventListener('beforeunload',warn)
  Status('Salvando no Firebase…')
  const timer=setTimeout(()=>{
   career.store.write(data).then(()=>{
    confirmSave(data)
    if(active){window.removeEventListener('beforeunload',warn);Status('Firebase sincronizado');saveFail('')}
   }).catch(e=>{
    if(active){Status('Não salvo no Firebase');saveFail(e.message||'Falha ao gravar. Não feche a página.')}
   })
  },550)
  return()=>{active=false;clearTimeout(timer);window.removeEventListener('beforeunload',warn)}
 },[data,retrySave])
 const league=data.league;const isLeague=mode==='league';const frozen=official?.state?.phase==='running'&&official.state.run===data.clubRun&&data.frozenTeams
 const cupTeams=useMemo(()=>cupShirts(frozen||data.teams,official?.state?.clubs),[frozen,data.teams,official?.state?.clubs])
 const teams=isLeague?(league?.clubs||[]):cupTeams;const t=isLeague?league?.fixtures[div]:data.tournament;const allLeague=useMemo(()=>league?{games:DIVS.flatMap(d=>league.fixtures[d].games)}:null,[league]);const analytics=isLeague?allLeague:t;const current=t?.games.find(g=>g.id===selected&&!g.result)||t?.games.find(g=>!g.result&&sides(g,t).every(Boolean))||t?.games.find(g=>g.id===selected)||t?.games.at(-1);const played=t?.games.find(g=>g.id===selected&&g.result)||t?.games.filter(g=>g.result).at(-1);const lastResult=played&&played.id!==current?.id&&<LastResult g={played} ids={sides(played,t)} teams={teams} open={()=>OpenReport(played.result)}/>;const ids=sides(current,t);const [batch,Batch]=useState('');const busy=!!batch||!!session&&!session.done;
 useEffect(()=>{if(!batch)return;const warn=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[!!batch]);
 const shared=official?.state
 const [publishing,publish]=useState(false),[retrySync,retryReport]=useState(0)
 const rosterKey=shared?.clubs.map(c=>c.version).join('/')
 const synchronized=shared&&data.clubRoster===rosterKey&&(shared.editionAlignment!==EDITION_ALIGNMENT||data.editionAlignment===EDITION_ALIGNMENT)
 useEffect(()=>{
  if(!shared||ready!==true||busy||official.offline)return;
  let active=true;
  const synchronize=async()=>{
   if(!active)return;
   setData(d=>{
    const aligned=alignOfficialSave(d,shared),history=sharedHistory(aligned,shared);
    const edition=!aligned.tournament&&shared.phase!=='running'?shared.nextEdition||aligned.edition:aligned.edition;
    if(aligned===d&&edition===d.edition&&JSON.stringify(history)===JSON.stringify(d.history))return d;
    return {...aligned,edition,history};
   });
  };
  synchronize().catch(()=>{if(active)Notice('Não foi possível alinhar o histórico. Tente novamente antes de continuar.');});
  return()=>{active=false;};
 },[shared?.version,ready,busy,official?.offline,data.editionAlignment,data.history,data.tournament])
 useEffect(()=>{
  if(!shared||synchronized||ready!==true||busy||official.offline)return
  // Mirror by player ID, retaining the League's independent training and the Cup's local history.
  setData(d=>{
   const sourceClubs=shared.clubs.map(t=>({...teamOf(d.teams,t.id),...t}))
   const clubs=mirrorClubs(sourceClubs,d.teams).map(t=>{
    const source=shared.clubs.find(c=>c.id===t.id)
    if(!source)return t
    return {...t,players:t.players.map((p,i)=>{
     const updated=withDetails({...p,photo:undefined,...source.players[i]})
     return {...updated,skill:overallExact(updated.pos,updated.detail)}
    })}
   })
   return {...saveClubs(d,false,clubs),clubRoster:rosterKey,edition:!d.tournament&&shared.phase==='preparation'?shared.nextEdition||d.edition:d.edition}
  })
 },[rosterKey,ready,busy,official?.offline,data.clubRoster])
 function publicReport(t,edition,previous){
  const {games,ranking,format,table,champion,championId}=studioCup(t,cupTeams,edition,null)
  return {edition,format,ranking,table,champion,championId,games:games.map(({stage,names,score,pen,from,clubIds},i)=>({...(previous&&!previous.games[i]?.matchId?{}:{matchId:t.games[i].id}),stage,names,score,pen,from,...(t.games[i].result?.forfeit?{forfeit:t.games[i].result.forfeit}:{}),clubIds}))}
 }
 const finishedCount=data.tournament?.games.filter(g=>g.result).length||0
 const sync=useMemo(()=>shared?.phase==='running'&&data.clubRun===shared.run
  ?reconcileCup(data.tournament,data.edition,shared.report,shared.clubs,sides):'idle',
  [shared?.phase,shared?.run,shared?.report,shared?.clubs,data.clubRun,data.tournament,data.edition])
 const pendingResult=sync==='pending'
 const conflictResult=sync==='conflict'
 const saved=data===confirmed
 useEffect(()=>{
  if(!pendingResult||!saved||official.offline||!synchronized||ready!==true)return
  let alive=true
  const timer=setTimeout(()=>{
   const report=publicReport(data.tournament,data.edition,shared.report)
   const complete=report.games.every(g=>g.score)
   official.send({action:complete?'finish':'report',version:shared.version,run:shared.run,report,
    evolution:complete?data.teams.flatMap(t=>t.players.map(({id,detail})=>({id,detail}))):undefined
   }).catch(e=>{if(alive)Notice('Resultado pendente. '+e.message)})
  },100)
  return ()=>{alive=false;clearTimeout(timer)}
 },[pendingResult,saved,data,shared?.version,retrySync,official?.offline,synchronized,ready])
 async function command(payload){
  if(publishing||official.offline)return
  publish(true)
  try{return await official.send({...payload,version:shared?.version})}
  catch(e){Notice(e.message);return null}
  finally{publish(false)}
 }
 async function createCup(tt){
  const edition=official?(shared?.nextEdition||data.edition):data.tournament?.games.every(g=>g.result)?data.edition+1:data.edition
  let run
  if(official){
   SetupOpen(false)
   if(!saved||!synchronized||shared.phase!=='preparation')return Notice('Aguarde a preparação e a sincronização dos clubes.')
   const result=await command({action:'start',report:publicReport(tt,edition)})
   if(!result)return
   run=result.run
  }
  setData(d=>({...d,edition,cupArchive:saveCupArchive(d),tournament:tt,...(official?{clubRun:run,frozenTeams:cupShirts(d.teams,shared.clubs)}:{} )}))
  Selected('');SetupOpen(false)
 }
 const cupDone=!!data.tournament&&finishedCount===data.tournament.games.length
 // No Campeonato só entra o que trava a edição. O resto fica na aba Organização.
 const warning=!official?null:official.offline?<span>Sem conexão com o TeraClub. Reconectando…</span>
  :!shared?<><span>Publique os clubes para começar.</span><Btn gold disabled={publishing||official.offline} onClick={()=>command({action:'seed',clubs:data.teams.filter(t=>isOfficial(t.id)).map(({id,name,creator,coach,groundName,formation,color,bg,crestData,manualXI,shirtNumbers,strategy,gamePlans,players})=>({id,name,creator,coach,groundName,formation,color,bg,crestData,manualXI,shirtNumbers,strategy,gamePlans,players:players.map(({id,name,pos,detail,foot,heightCm,weightKg,photo})=>({id,name,pos,detail,foot,heightCm,weightKg,photo}))})),titles:data.history.map(({edition,champion,championId})=>({edition,champion,championId}))})}>Publicar 13 clubes</Btn></>
  :shared.phase==='closed'&&!cupDone?<><span>A última edição foi encerrada.</span><Btn disabled={publishing||official.offline} onClick={async()=>{
   if(await command({action:'reopen'}))setData(d=>({...d,edition:Math.max(d.edition,shared.report.edition+1),cupArchive:saveCupArchive(d),tournament:null,clubRun:null,frozenTeams:null}))
  }}>Reabrir preparação</Btn></>
  :conflictResult?<span role="alert">A chave ou o placar diverge do TeraClub. Próximo jogo bloqueado. Reabra a carreira e confira os resultados publicados.</span>
  :pendingResult&&!saved?<span>Aguardando a gravação da partida no Firebase…</span>
  :pendingResult?<><span>Enviando o último resultado…</span><Btn onClick={()=>retryReport(x=>x+1)}>Reenviar resultado pendente</Btn></>
  :shared.phase==='running'&&data.clubRun!==shared.run?<><span>Esta carreira não corresponde à edição em andamento. Reabra a Copa ou restaure o backup da organização.</span><Btn disabled={publishing||official.offline} onClick={()=>{if(window.confirm('Encerrar a edição sem campeão e arquivar somente os resultados já publicados?'))command({action:'abandon',run:shared.run})}}>Arquivar edição interrompida</Btn></>
  :null
 const alerts=warning&&<div className="cup-alert" role="status">{warning}</div>
 const organization=official&&<Panel className="p-5 org-page">
  <header><h1>Organização</h1><strong>TeraClub · {official.offline?'Reconectando…':({preparation:'Preparação',running:'Em andamento',closed:'Encerrado'})[shared?.phase]||'Configuração'}</strong>
  <a href="/club/" target="_blank" rel="noopener">Clubes e trocas ↗</a>
  <a href="/club/" target="_blank" rel="noopener">Histórico compartilhado ↗</a><Btn disabled={busy} onClick={official.logout}>Sair</Btn></header>
  {shared&&<div className="org-summary">
   <article className="org-ready"><small>Escalações confirmadas · {shared.clubs.filter(t=>t.confirmed).length}</small><strong>{shared.clubs.filter(t=>t.confirmed).length}<i> / {shared.clubs.length}</i></strong>
    <div>{shared.clubs.map(t=><span key={t.id} data-on={!!t.confirmed} title={t.name+(t.confirmed?' · confirmada':' · aguardando')}><TeamCrest team={t} size={30}/><em>{t.name}</em></span>)}</div></article>
   <article><small>Propostas em aberto</small><strong>{shared.offers?.filter(o=>o.status==='pending').length||0}</strong><p>{shared.frozen?'Preparação congelada':'Trocas liberadas na preparação'}</p></article>
   <article><small>Cópias pré-Copa</small><strong>{shared.archives?.length||0}</strong><p>Recupere em Backups e auditoria</p></article>
  </div>}
  {shared&&Organization&&<React.Suspense fallback={<p role="status">Abrindo organização…</p>}><Organization session={official}/></React.Suspense>}
 </Panel>
 function switchMode(m){if(busy)return;if(m!==mode){session?.stream?.dispose();Session(null);Step(0);Paused(false)}if(m==='league'&&!league)setData(d=>({...d,league:newLeague(d.teams)}));Mode(m);Selected('');Tab('cup');FriendlyResult(null);}
 function finish(s){if(!s||s.done||completeRef.current===s.result.id)return;
 if(s.stream&&!s.stream.complete){
  s.stream.skipping=true;Paused(true);Batch('Calculando lances restantes…');s.stream.pump(Infinity);return
 }
 if(s.stream?.skipping)Batch('')
 completeRef.current=s.result.id;s.stream?.dispose();const r=s.result;rememberField(s);Session({...s,done:true});Paused(false);if(s.kind==='demo')return;if(s.kind==='friendly'){FriendlyResult(r);setData(d=>{const lg=s.mode==='league'&&d.league;const e=develop(lg?d.league.clubs:d.teams,r,lg?d.league.news:d.news,'Amistoso');return {...d,...(lg?{league:{...d.league,clubs:e.clubs,news:e.news}}:{teams:e.clubs,news:e.news}),pool:closeFriendlyPool(d.pool,s.poolKey,d.friendlyDraft,r),friendlyDraft:uid(),friendlies:[{...compactResult(r),mode:s.mode},...d.friendlies]};});}else if(s.mode==='league'){setData(d=>{const e=develop(d.league.clubs,r,d.league.news,`Temporada ${d.league.season} • Série ${s.div} • ${r.stage.replace(/^Série . • /,'')}`);return {...d,pool:settlePool(d.pool,s.poolKey,r),league:{...d.league,clubs:e.clubs,news:e.news,fixtures:{...d.league.fixtures,[s.div]:applyResult(d.league.fixtures[s.div],s.matchId,compactResult(r))}}};});}else{setData(d=>{if(!d.tournament?.games.some(g=>g.id===s.matchId&&!g.result))return d;const e=develop(d.teams,r,d.news,`Copa #${d.edition} • ${r.stage}`);return finishEdition({...d,teams:e.clubs,news:e.news,pool:settlePool(d.pool,s.poolKey,r),tournament:applyResult(d.tournament,s.matchId,r)});});}}
 React.useLayoutEffect(()=>{
  if(!session||session.done||session.opening)return
  // A skip may race an already requested minute. Recheck on every committed
  // window, after pending has cleared. pump coalesces duplicate requests.
  if(session.stream?.skipping){
   if(session.stream.complete)finish(session)
   else session.stream.pump(Infinity)
   return
  }
  if(!paused&&session.stream&&step>=session.timeline.length-2)session.stream.pump(session.timeline.length)
  const main=session.result.events.length*4,total=main+session.result.penalties.length*3,key=session.result.id+':'+step;const clock=phaseClock.current;if(clock.key!==key){clock.remaining=phaseDuration(clock,key,matchStepBudget(session,step)+extraBroadcast(step,session.result.events[Math.floor(step/4)]),performance.now());clock.key=key;clock.frozen=false;clock.drawKey=null;}clock.running=false;if(paused)return;const start=performance.now();clock.startedAt=start;clock.rate=broadcastRate(speed);clock.due=start+clock.remaining/clock.rate;clock.nextKey=session.result.id+':'+(step+1);clock.running=true;let cancelled=false,nextTimer;const cancelPhase=gameDelay(()=>{if(clock.frozen)return;clock.remaining=0;clock.running=false;if(step>=total-1){if(!session.stream||session.stream.complete&&session.timeline.length===session.stream.ready)finish(session);else session.stream.pump(step+1)}else{const go=()=>{if(cancelled)return;if(session.stream&&!session.stream.pump(step+1,5)){nextTimer=setTimeout(go,0);return;}Step(x=>x+1);};go();}},Math.max(10,clock.remaining/clock.rate));return()=>{cancelled=true;cancelPhase();clearTimeout(nextTimer);if(clock.key===key&&!clock.frozen){clock.remaining=Math.max(0,clock.remaining-(performance.now()-start)*clock.rate);clock.running=false;}};},[session,step,speed,paused]);
 const cupBlocked=!!official&&!isLeague&&(!synchronized||shared.phase!=='running'||data.clubRun!==shared.run||pendingResult||conflictResult||!saved||official.offline)
 useEffect(()=>{if(!cupBlocked)Notice(n=>n.startsWith('Aguarde a sincronização')?'':n)},[cupBlocked])
 async function launch(a,b,g,quick,max,kind='cup'){if(cupBlocked&&kind==='cup')return Notice('Aguarde a sincronização da edição oficial.');
 if(preparing.current||busy||g?.result)return
 if(!validTeam(a)||!validTeam(b)||a.id===b.id||lineup(a).some(p=>lineup(b).some(q=>q.id===p.id)))return Notice('Confira as escalações. Cada time precisa de 11 atletas distintos, um goleiro e atributos válidos.')
 let options=fixtureOptions({id:uid(),stage:g?.stage||'Amistoso',edition:data.edition,final:g?.final,draw:kind==='friendly'?!friendlyPen:!!g?.draw,extraTime:shouldPlayExtraTime({kind,draw:kind==='friendly'?!friendlyPen:!!g?.draw,stage:g?.stage}),drama:max||drama,dramaMax:!!max});
 let r,timeline=null,playbackBudget=null,stream=null;
 {
  preparing.current=true;Batch('Preparando a partida…');
  try{
   if(official&&!isLeague&&kind==='cup'){
    if(g.simulation){
     options=g.simulation
     if(options.engineVersion!==engineVersion)throw Error('Versão do motor incompatível com a partida pendente.')
    }else{
     // Reserve the fixture under the career revision before revealing the kickoff.
     const reserved={...data,updatedAt:Date.now(),tournament:{...t,games:t.games.map(row=>row.id===g.id?{...row,simulation:options}:row)}}
     await career.store.write(reserved)
     if(dataRef.current!==data)throw Error('A carreira mudou. Reabra a Copa antes de continuar.')
     confirmSave(reserved);rawSet(reserved)
    }
   }
   ;({result:r,timeline,playbackBudget,stream=null}=await (quick||!createEngine?prepare(a,b,options):startStream(a,b,options)))}
  catch(err){console.error(err);Notice('Não foi possível preparar a partida. '+err.message);return}
  finally{preparing.current=false;Batch('')}
 }
 const s={result:r,timeline,playbackBudget,stream,kind,mode,div,matchId:g?.id,friendlyDraft:data.friendlyDraft,poolKey:kind==='friendly'?`friendly:${data.friendlyDraft}:${a.id}:${b.id}`:isLeague?`league:${league.season}:${div}:${g?.id}`:`cup:${data.edition}:${g?.id}`,home:a,away:b,opening:!quick&&kind!=='demo',done:false};completeRef.current=null;Session(s);Step(0);Paused(false);if(quick){finish(s);}else Tab('live');}
 async function batchLeague(all=false){if(!league||busy)return;const pending=DIVS.flatMap(k=>league.fixtures[k].games.filter(g=>!g.result));const first=Math.min(...pending.map(g=>g.round));const invalid=[...new Set(pending.filter(g=>all||g.round===first).flatMap(g=>g.slots).filter(id=>!validTeam(teamOf(league.clubs,id))))];if(invalid.length){Notice('Complete os elencos antes de simular: '+invalid.map(id=>teamOf(league.clubs,id)?.name||id).join(', '));return;}if(!pending.length)return;
 Batch('Preparando jogos…');
 let worker
 try{
 worker=createEngine?takeWorker():null
 function simulateRoundGame(a,b,options){
  if(!worker)return simulateLeague(a,b,options)
  return new Promise((resolve,reject)=>{
   worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.result)
   worker.onmessageerror=worker.onerror=()=>reject(Error('Falha no motor da Liga. Rodada não salva.'))
   worker.postMessage({batch:true,a,b,options})
  })
 }
 const fixtures={...league.fixtures};let pool=data.pool,clubs=league.clubs,news=league.news||[];
 let until=0;
 for(let rd=first;rd<=(all?38:first);rd++){
  Batch('Rodada '+rd+' de 38');
  for(const k of DIVS){
   const tt=fixtures[k],games=tt.games.slice();
   for(let i=0;i<games.length;i++){
    const g=games[i];if(g.result||g.round!==rd)continue;
    if(performance.now()>=until){await new Promise(resolve=>setTimeout(resolve,0));until=performance.now()+12;}
    const [a,b]=g.slots.map(id=>teamOf(clubs,id));
    const id=['league',league.season,k,g.id,a.id,b.id].join(':')
    const raw=await simulateRoundGame(a,b,{...fixtureOptions({id,stage:'Série '+k+' • '+g.stage,draw:true,drama,edition:league.season}),seed:id});
    const e=develop(clubs,raw,news,'Temporada '+league.season+' • Série '+k+' • R'+rd);
    clubs=e.clubs;news=e.news;const result=compactResult(raw);
    pool=settlePool(pool,'league:'+league.season+':'+k+':'+g.id,result);
    games[i]={...g,result};
   }
   fixtures[k]={...tt,games};
  }
 }
 const round=all?38:Math.min(38,first+1);
 if(dataRef.current!==data)throw Error('Dados alterados durante a simulação. Tente novamente.');
 setData({...data,pool,league:{...league,clubs,news,fixtures,round}});Round(round);Selected('');showLeague('table');
 }catch(err){Notice(err.message);}finally{worker?.terminate();Batch('');}
 }
 const next=nextReady(t,teams);const nextGame=next?{stage:next.stage,label:sides(next,t).map(id=>teamOf(teams,id)?.name).join(' × ')}:null;function playNext(){if(busy||!next)return;const [a,b]=sides(next,t).map(id=>teamOf(teams,id));Selected(next.id);if(isLeague&&next.round)Round(next.round);launch(a,b,next,false,false);}async function saveRoster(id,rows,formation,coach,groundName,uniform){if(busy)throw Error('Encerre a partida primeiro.');const updated=editRoster(teams,id,rows,formation,coach).map(t=>t.id===id?{...t,...uniform,groundName:groundName.trim().slice(0,55)}:t);if(official&&isOfficial(id)){
 const team=updated.find(t=>t.id===id),source=shared?.clubs.find(t=>t.id===id)
 if(!synchronized||isLeague)throw Error('Use o editor da Copa oficial na preparação.')
 await official.send({action:'edit',team:{...team,version:source.version,manualXI:team.formation===source.formation?team.manualXI:null}})
 return
 }
 setData(d=>saveClubs(d,isLeague,updated));}
 const choose=id=>{const g=t.games.find(x=>x.id===id);if(g?.result)return OpenReport(g.result);Selected(id);window.scrollTo({top:0,behavior:'smooth'})};const completed=!!t&&t.games.every(g=>g.result);const leagueDone=!!league&&DIVS.every(k=>league.fixtures[k].games.every(g=>g.result));const h=teamOf(teams,homeId),a=teamOf(teams,awayId);const friendlyMatch={stage:'Amistoso',result:friendlyResult&&friendlyResult.teams[0]===homeId&&friendlyResult.teams[1]===awayId?friendlyResult:null};
 const title=data.history.find(h=>Number(h.edition)===Number(data.edition))
 const [opened,OpenReport]=useState(null),[picking,Picking]=useState(null),[allFriendlies,AllFriendlies]=useState(false)
 const friendlies=data.friendlies.filter(r=>r.mode===mode)
 const cupSetup=<div className="one-bar"><select id="format" aria-label="Formato" className={cls.input} value={format} onChange={e=>Format(e.target.value)}>{Object.entries(FORMATS).map(([v,l])=><option key={v} value={v}>{l.replace(' • ',', ')}</option>)}</select><Btn gold disabled={busy||!!t&&(!completed||!title)||!!official&&(!synchronized||shared.phase!=='preparation'||official.offline||publishing)} onClick={()=>SetupOpen(true)}>{completed?'Nova edição':'Criar campeonato'}</Btn></div>
 function crown(){
  if(isLeague||busy||!completed)return
  const next=finishEdition(data),entry=next.history.find(h=>Number(h.edition)===Number(data.edition))
  if(!entry)return Notice('Confira o resultado da final antes de coroar.')
  if(!title)setData(next)
  Award({edition:entry.edition,label:'Copa Tera • Edição #'+entry.edition,team:teamOf(next.teams,entry.championId),awards:editionAwards(t),goals:goalLog(t),clips:goalLog(t,true),highlights:editionHighlights(t)})
 }
 // Fechar a cerimônia encerra a edição. Só depois de o servidor confirmar o campeão a página é limpa.
 const [closing,Closing]=useState(false)
 useEffect(()=>{
  if(!closing)return
  if(!completed||!title||isLeague){Closing(false);return}
  if(official&&(!shared||publishing||official.offline||shared.phase==='running'&&data.clubRun===shared.run))return
  Closing(false)
  const leave=async()=>{
   if(official&&shared.phase==='closed'&&Number(shared.report?.edition)===Number(data.edition)&&!await command({action:'reopen'}))return
   setData(d=>({...closeEdition(d),clubRun:null,frozenTeams:null}));Selected('')
   if(session?.kind==='cup'&&session.done){Session(null);Step(0)}
   Notice('Edição #'+title.edition+' encerrada. '+title.champion+' está no Hall da Fama.')
  }
  leave()
 },[closing,shared?.version,publishing,official?.offline,completed])
 async function endCurrentCup(){if(batch||isLeague||!data.tournament||completed||(busy&&(session?.kind!=='cup'||session.mode!=='cup')))return;if(!window.confirm('Encerrar a edição #'+data.edition+' sem campeão e iniciar uma nova? A chave atual será descartada. Os palpites pendentes serão reembolsados, e o progresso dos atletas e o Hall da Fama serão preservados.'))return;if(official&&(cupBlocked||!await command({action:'abandon',run:shared.run})))return;
 if(session?.mode==='cup'&&session.kind==='cup'){completeRef.current=session.result.id;session.stream?.dispose();Session(null);Paused(false);Step(0);}setData(cancelCup);Selected('');Tab('cup');SetupOpen(false);Notice('Campeonato encerrado sem campeão. Escolha o formato e clique em Criar campeonato para iniciar a próxima edição.');}
 function add(item){if(busy)return;setData(d=>saveClubs(d,false,item.kind==='club'?[...d.teams,item.team]:d.teams.map(t=>t.id===item.club?{...t,players:[...t.players,item.p]}:t)));Notice('Inscrição concluída.');}
 async function updateCrest(id,file){if(busy)return;try{let crestData=null;if(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Use PNG, JPG ou WEBP de até 10 MB.");const bm=await createImageBitmap(file),canvas=document.createElement("canvas");const scale=Math.min(1,256/Math.max(bm.width,bm.height));canvas.width=Math.max(1,Math.round(bm.width*scale));canvas.height=Math.max(1,Math.round(bm.height*scale));canvas.getContext("2d").drawImage(bm,0,0,canvas.width,canvas.height);bm.close();crestData=canvas.toDataURL("image/webp",.92);}if(official&&isOfficial(id)){
 if(!synchronized)throw Error('Aguarde a sincronização.')
 await official.send({action:'edit',team:{...teamOf(shared.clubs,id),crestData}})
 Notice('Escudo oficial salvo.');return
 }
 const patch=clubs=>clubs.map(t=>t.id===id?{...t,crestData}:t);setData(d=>saveClubs(d,isLeague,patch(isLeague?d.league.clubs:d.teams)));Notice((crestData?'Escudo atualizado':'Escudo restaurado')+(isOfficial(id)?' na Copa e na Liga.':isLeague?' na Liga Tera.':' na Copa tradicional.'));}catch(e){Notice(e.message||"Não foi possível abrir o escudo.");}}
 const [leagueView,showLeague]=useState('table');
 const resultPanel=useRef(null)
 const finalFriendly=session?.kind==='friendly'&&session.done&&
  (tab==='live'||tab==='friendly'&&friendlyMatch.result===session.result)?session.result:null
 useEffect(()=>{
  if(!finalFriendly)return
  const reveal=()=>{
   const node=resultPanel.current
   if(!node||document.fullscreenElement)return
   node.focus({preventScroll:true})
   node.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  const frame=requestAnimationFrame(reveal)
  document.addEventListener('fullscreenchange',reveal,{once:true})
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('fullscreenchange',reveal)}
 },[finalFriendly])
 function friendlyExit(r,quiet){
  const tournament=data.tournament
  const canStart=!tournament||!!title&&tournament.games.every(game=>game.result)
  const go=destination=>{
   if(busy)return
   More(false)
   if(destination==='friendly'){
    FriendlyResult(null)
    Tab('friendly')
   }else{
    if(destination==='league')showLeague('table')
    switchMode(destination)
    if(destination==='cup'&&canStart)SetupOpen(true)
   }
   window.scrollTo({top:0,behavior:'instant'})
  }
  return <section ref={resultPanel} tabIndex={-1} className="ft-after" data-quiet={!!quiet} aria-label="Depois do amistoso">
   {!quiet&&<div role="status"><small>Amistoso encerrado</small>
   <strong>{r.teamSnapshot?.[0]?.name||teamOf(teams,r.teams[0])?.name} {r.score.join(' × ')} {r.teamSnapshot?.[1]?.name||teamOf(teams,r.teams[1])?.name}</strong>
   {r.pen&&<span>Pênaltis {r.pen.join(' × ')}</span>}</div>}
   <Btn gold={!quiet} disabled={busy} onClick={()=>go('cup')}>{canStart?(tournament?'Nova edição da Copa':'Montar Copa'):'Voltar à Copa'}</Btn>
   <Btn disabled={busy} onClick={()=>go('league')}>Abrir Liga Tera</Btn>
   {!quiet&&<Btn disabled={busy} onClick={()=>go('friendly')}>Outro amistoso</Btn>}
  </section>
 }

 const [award,Award]=useState(null),lastTitle=useRef(null);
 useEffect(()=>{
  if(ready!==true)return;
  const cup=data.history[0],previous=lastTitle.current;
  if(previous&&cup&&cup.edition>previous.cup&&data.tournament?.games.every(g=>g.result))Award({edition:cup.edition,label:'Copa Tera • Edição #'+cup.edition,team:teamOf(data.teams,cup.championId),awards:editionAwards(data.tournament),goals:goalLog(data.tournament),clips:goalLog(data.tournament,true),highlights:editionHighlights(data.tournament)});
  if(previous&&leagueDone&&!previous.done&&league.season===previous.season)Award({label:'Série '+div+' • Temporada '+league.season,team:teamOf(league.clubs,standings(league.fixtures[div])[0].id),awards:editionAwards(league.fixtures[div]),goals:goalLog(league.fixtures[div]),clips:goalLog(league.fixtures[div],true),highlights:editionHighlights(league.fixtures[div])});
  lastTitle.current={cup:cup?.edition||0,season:league?.season,done:leagueDone};
 },[ready,data,leagueDone]);
 const [pins,Pins]=useState(()=>{try{const p=JSON.parse(localStorage.getItem('tera-pins'));if(Array.isArray(p)&&p.length===2&&new Set(p).size===2&&p.every(k=>TABS.slice(1).some(x=>x[0]===k)))return p}catch{}return ['friendly','live']});
 const [jump,Jump]=useState(null)
 const content=useRef(null)
 React.useLayoutEffect(()=>enter(content.current),[tab,mode,ready])
 useEffect(()=>{
  const key=e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('[role="dialog"],dialog[open]')&&ready===true&&!busy){
    e.preventDefault();Jump('')
   }
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[ready,busy])
 const nav=[TABS[0],...pins.map(k=>TABS.find(t=>t[0]===k)),...TABS.slice(1).filter(t=>!pins.includes(t[0])),...(official?[ORG_TAB]:[])];
 React.useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});More(false)},[tab,mode]);
 const [more,More]=useState(false);const [resetOpen,ResetOpen]=useState(()=>location.hash==='#reiniciar'),[resetError,ResetError]=useState('');
 function closeReset(){ResetOpen(false);if(location.hash==='#reiniciar')window.history.replaceState(null,'',location.pathname+location.search);}
 async function restart(){
  if(busy||ready!==true)return;
  Batch('Preparando nova temporada…');ResetError('');
  try{
   const clean=restartCompetitions(data);
   session?.stream?.dispose();Session(null);FriendlyResult(null);Selected('');Div('D');Round(1);Mode('league');Tab('cup');View('bracket');Step(0);Paused(false);
   rawSet(clean);closeReset();Notice('Liga reiniciada. A Copa começa na edição #6 com os cinco títulos históricos preservados.');
  }catch(e){ResetError('Falha ao reiniciar. Seu progresso foi mantido. '+e.message);}finally{Batch('');}
 }
 const onPlayer=(p,t)=>Card({p,t});
 if(!ready)return <div className="skeleton-screen min-h-screen bg-zinc-950 p-10 text-amber-400" role="status"><span>Carregando competições…</span><i/><i/><i/></div>;
 return <div data-contrast={!!reading?.contrast} data-large={!!reading?.large} data-quiet={!!reading?.quiet} data-tab={tab} data-series={isLeague?div:undefined} className="tera-shell min-h-screen bg-zinc-950 text-zinc-100 antialiased"><button className="v-skip" onClick={()=>content.current?.focus()}>Ir ao conteúdo</button>{batch&&<div className="fixed inset-0 z-[999] grid place-items-center bg-black/80 text-xl text-amber-300" role="status">Simulando • {batch}</div>}{jump!==null&&<Modal title="Ir para uma seção" onClose={()=>Jump(null)}><input autoFocus className={cls.input} type="search" placeholder="Buscar seção" aria-label="Buscar seção" onKeyDown={e=>{
 if(e.key==='Enter'||e.key==='ArrowDown'){
  const first=e.currentTarget.nextElementSibling?.querySelector('button')
  if(first){e.preventDefault();e.key==='Enter'?first.click():first.focus()}
 }
 }} value={jump} onChange={e=>Jump(e.target.value)}/>
 <div className="cv-jump" onKeyDown={e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 const buttons=[...e.currentTarget.children],i=buttons.indexOf(e.target)
 e.preventDefault()
 if(i===0&&e.key==='ArrowUp')e.currentTarget.previousElementSibling.focus()
 else buttons[(i+(e.key==='ArrowUp'?-1:1))%buttons.length]?.focus()
 }}>{nav.filter(([,l])=>l.toLowerCase().includes(jump.trim().toLowerCase())).map(([v,l,Icon])=><button key={v} type="button" onClick={()=>{Tab(v);Jump(null);More(false)}}><Icon size={16}/>{l}</button>)}</div></Modal>}<header className="tera-header sticky top-0 z-30">
 {career&&saveError&&<div role="alert" className="sticky top-0 z-50 flex flex-wrap items-center gap-3 bg-red-950 p-3 text-white">Alterações não salvas. {saveError}<Btn onClick={()=>retry(i=>i+1)}>Tentar novamente</Btn></div>}
 <div className="topline"><div className="flex items-center gap-2"><span className="tera-logo"><Trophy size={21}/></span><button type="button" className="tera-brand text-xl italic cv-brand" data-mode={isLeague?'league':tab==='friendly'?'friendly':'cup'} aria-keyshortcuts="Control+k Meta+k" aria-label="Ir para uma seção" title="Ir para uma seção · Ctrl K" onClick={()=>Jump('')}>{isLeague?'LIGA':'COPA'} <span>TERA</span></button>
</div>
 <div className="modes"><button aria-pressed={!isLeague} disabled={busy} onClick={()=>switchMode('cup')}><Trophy size={15}/>Copa tradicional</button><button aria-pressed={isLeague} disabled={busy} onClick={()=>switchMode('league')}><ChartNoAxesCombined size={16}/>Liga Tera</button></div>
 <div className="flex items-center justify-end gap-3"><span className="save-state" role="status">{status}</span><StudioEntry draw={cupDraw} cupMode={!isLeague} onNext={playNext} canStart={!!next&&!busy&&!isLeague&&!cupBlocked} session={isLeague?null:session} {...{step,paused,speed,radarState,tab}} teams={cupTeams} t={data.tournament} edition={data.edition} clubPhase={shared?.phase} past={data.cupArchive} settles={!!shared&&(shared.phase!=='running'||data.clubRun===shared.run)} identify={official?.identify}/><Btn onClick={()=>SettingsOpen(true)} aria-label="Configurações"><Settings size={17}/></Btn></div></div>
 <SiteNav {...{nav,tab,busy}} open={more} setOpen={More} go={v=>{Tab(v);More(false);window.scrollTo(0,0)}}/></header><main ref={content} tabIndex={-1} key={tab==='live'&&session?.kind==='demo'?'teams':tab} data-screen={tab} className="tera-main mx-auto max-w-[1500px] p-4 sm:p-6">{notice&&<div className="mb-4 flex items-center justify-between rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm"><span>{notice}</span><Btn onClick={()=>Notice('')}><X size={14}/></Btn></div>}
 {tab==='org'&&<>{alerts}{organization}</>}
 {tab==='cup'&&<>{!isLeague&&alerts}{isLeague&&league&&t?<>
  <div className="league-bar"><h2>Temporada {league.season}<small>Rodada {Math.min(38,next?.round||38)} de 38</small></h2>
   <div className="quick-path series-tabs" role="group" aria-label="Série">{DIVS.map(d=><button key={d} type="button" aria-pressed={div===d} onClick={()=>{Div(d);Selected('')}}>Série {d}</button>)}</div>
   <div className="quick-path view-tabs" role="group" aria-label="Ver">{[['table','Tabela'],['rounds','Rodadas'],['ratings','Notas']].map(([id,label])=><button key={id} type="button" aria-pressed={leagueView===id} onClick={()=>{showLeague(id);if(id==='rounds'&&next?.round)Round(next.round)}}>{label}</button>)}</div>
   {leagueDone?<Btn gold disabled={busy} onClick={()=>{setData(d=>({...d,league:admitNew(leagueNext(d.league),d.teams)}));Selected('');Round(1);showLeague('table')}}>Próxima temporada</Btn>:<Btn disabled={busy} onClick={()=>batchLeague(false)}><FastForward size={15}/>Simular rodada (4 séries)</Btn>}
   <MoreMenu label="Mais ações da Liga"><Btn disabled={busy||leagueDone} onClick={()=>{if(window.confirm('Simular todas as partidas restantes da temporada?'))batchLeague(true)}}>Simular temporada inteira</Btn><p>Quatro clubes sobem e quatro descem entre séries vizinhas. OVR inicial de 50 a 60 na D, 60 a 69 na C, 70 a 79 na B e 80 a 90 na A. A evolução depende dos jogos e treinos.</p></MoreMenu></div>
  <div id="match-area"/><Arena data={data} home={teamOf(teams,ids[0])} away={teamOf(teams,ids[1])} match={current} compact onStart={(q,m)=>{Selected(current.id);launch(teamOf(teams,ids[0]),teamOf(teams,ids[1]),current,q,m)}} onNext={next&&(()=>choose(next.id))} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}/>
  {leagueView==='rounds'?<Panel className="p-5"><RoundDesk key={div} {...{teams,t,round,Round,current,choose,div}}/></Panel>:leagueView==='ratings'?<LeagueRatings key={div+league.season+selected} t={t} current={current} teams={teams}/>:<><Panel className="p-5"><Standings key={div} t={t} teams={teams} div={div}/></Panel>
  <div className="league-drawers"><TableTrend key={div} {...{div,t,teams}}/><Forecast key={div+league.season+":"+t.games.filter(g=>g.result).length} {...{t,teams,div}}/><LeagueChanges league={league}/>{t.games.some(g=>g.result)&&<details className="ct-box"><summary>Destaques da campanha</summary><SeasonDigest {...{t,teams}}/></details>}<LeagueMoves {...{league,div,teams}}/></div></>}</>
 :<>{t?<><Arena data={data} home={teamOf(teams,ids[0])} away={teamOf(teams,ids[1])} match={current} onStart={(q,m)=>{Selected(current.id);launch(teamOf(teams,ids[0]),teamOf(teams,ids[1]),current,q,m)}} onNext={next&&(()=>choose(next.id))} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}
   action={completed&&<Btn gold disabled={busy||closing} onClick={crown}><Trophy size={18}/>{closing?'Encerrando a edição…':'Coroar campeão e encerrar'}</Btn>}
   head={<header className="duel-head"><h1>Edição #{data.edition}</h1><progress max={t.games.length||1} value={finishedCount} aria-label="Jogos concluídos"/><span>{finishedCount} de {t.games.length} jogos</span>
    <MoreMenu label="Mais ações da edição"><p><b>{FORMATS[t.format].replace(' • ',', ')}</b></p><p>Copa equilibrada: o desempenho individual conta e a força média dos titulares fica próxima entre os clubes.</p>{!completed&&<Btn className="text-red-300" disabled={!!batch||busy&&(session?.kind!=='cup'||session.mode!=='cup')} onClick={endCurrentCup}>Cancelar edição sem campeão</Btn>}</MoreMenu></header>}/>
  {completed&&title&&<section className="cup-start"><div><h2>Próxima edição</h2><p>{title.champion} já está no Hall da Fama.</p></div>{cupSetup}</section>}
  {lastResult}
  {t.format==='league'&&<Panel className="mb-5 p-5"><div id="cup-rank"><Standings t={t} teams={teams}/></div></Panel>}
  <Bracket t={t} teams={teams} selected={current?.id} onSelect={choose} view={view} setView={View}/>
  {finishedCount>0&&<details className="ct-box"><summary>Destaques da campanha</summary><SeasonDigest {...{t,teams}}/></details>}</>
 :<><section className="cup-start" data-first="true"><Scene draw={seasonStage}/><div><h1>Edição #{data.edition}</h1><p>{teams.length} clubes inscritos. Escolha o formato e monte a chave.</p></div>{cupSetup}</section><div className="overview">
 {data.history[0]&&<section className="champion"><div><small><Medal size={18}/>Campeão da edição #{data.history[0].edition}</small><h2>{data.history[0].champion}</h2><p>{data.history[0].creator||teamOf(teams,data.history[0].championId)?.creator}</p><button onClick={()=>Tab('hall')}>Hall da Fama</button></div><TeamCrest team={teamOf(teams,data.history[0].championId)} size={118}/></section>}
 <Panel className="p-5"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">Clubes inscritos</h3><button className="text-sm text-amber-300" onClick={()=>Tab('teams')}>Ver elencos</button></div><div className="clubs">{teams.map(team=><div key={team.id} style={{'--club':team.color}} title={team.name}><TeamCrest team={team} size={52}/><span>{team.name}</span><small>OVR {strength(team).ovr.toFixed(1)}</small></div>)}</div></Panel></div></>}
 {data.cancelledCups?.length>0&&<details className="ct-box"><summary>Edições encerradas sem campeão</summary>{data.cancelledCups.map(c=><p key={c.edition}>Edição #{c.edition}, {FORMATS[c.format].replace(' • ',', ')}, {c.played} de {c.total} partidas disputadas</p>)}</details>}</>}
 {opened&&<GameReport r={opened} teams={teams} onClose={()=>OpenReport(null)}/>}</>}
 {tab==='friendly'&&<>
  {h&&a&&h.id!==a.id?<div className="friendly-duel"><Arena past key={homeId+awayId} data={data} home={h} away={a} match={friendlyMatch} onPick={Picking} onStart={(q,m)=>launch(h,a,null,q,m,'friendly')} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}
   action={<Btn gold onClick={()=>FriendlyResult(null)}>Jogar de novo</Btn>}
   head={<header className="duel-head"><h1>Amistoso</h1><div className="one-bar"><Btn disabled={busy} onClick={()=>{const [x,y]=shuffle(teams.filter(validTeam));Home(x.id);Away(y.id);FriendlyResult(null)}}><Shuffle size={16}/> Sortear</Btn><Btn disabled={busy} onClick={()=>{Home(awayId);Away(homeId);FriendlyResult(null)}}>Inverter mando</Btn><FavoritePairs key={mode} {...{teams,mode,homeId,awayId,busy}} choose={(x,y)=>{Home(x);Away(y);FriendlyResult(null)}}/><label><input type="checkbox" checked={friendlyPen} onChange={e=>FriendlyPen(e.target.checked)}/> Pênaltis em caso de empate</label></div></header>}/></div>
  :<Panel className="p-5"><Empty icon={Swords} title="Escolha dois clubes diferentes" action={<div className="one-bar"><Btn onClick={()=>Picking(0)}>Escolher mandante</Btn><Btn onClick={()=>Picking(1)}>Escolher visitante</Btn></div>}/></Panel>}
  {friendlyMatch.result&&friendlyExit(friendlyMatch.result,true)}
  {picking!=null&&<ClubSheet teams={teams} groups={isLeague?league?.groups:null} title={picking?'Escolher visitante':'Escolher mandante'} value={picking?awayId:homeId} change={id=>{(picking?Away:Home)(id);FriendlyResult(null)}} onClose={()=>Picking(null)}/>}
  <section className="friendly-past"><h3>Últimos amistosos</h3>{friendlies.length?<div className="round-games">{friendlies.slice(0,allFriendlies?undefined:9).map(r=><button key={r.id} type="button" className="game-card" onClick={()=>OpenReport(r)}>{r.teamSnapshot.map((x,i)=>{const team=teamOf(teams,x.id)||x,won=winner(r);return <span key={i} data-lost={!!won&&won!==r.teams[i]} data-won={won===r.teams[i]} style={{'--club':brighten(team.color)}}><TeamCrest team={team} size={26}/><em>{x.name}</em><b>{r.score[i]}{r.pen&&<small>({r.pen[i]})</small>}</b></span>})}</button>)}</div>:<p>Nenhum amistoso por enquanto.</p>}{friendlies.length>9&&!allFriendlies&&<Btn onClick={()=>AllFriendlies(true)}>Ver todos os {friendlies.length}</Btn>}</section>
  {opened&&<GameReport r={opened} teams={teams} onClose={()=>OpenReport(null)}/>}</>}
 {tab==='live'&&session?.done&&session.kind==='friendly'&&friendlyExit(session.result)}
 {tab==='live'&&<Live data={data} navigate={Tab} session={session} onKickoff={()=>Session(prev=>prev===session?{...prev,opening:false}:prev)} teams={teams} speed={speed} setSpeed={SpeedSet} paused={paused} setPaused={Paused} onSkip={()=>finish(session)} liveStep={step} phaseClock={phaseClock} nextGame={session?.kind==='demo'||session?.kind==='friendly'?null:nextGame} onNext={playNext} radarState={radarState}/>}{tab==='live'&&session?.kind==='demo'&&<Btn onClick={()=>{if(!session.done)finish(session);Tab('teams');}}>Voltar às táticas</Btn>}{(tab==='teams'||session?.kind==='demo'&&tab==='live')&&<div hidden={tab!=='teams'}><TeamsEditor key={mode+(rosterKey||'')} teams={teams} groups={isLeague?league?.groups:null} busy={busy||!!official&&(isLeague||shared?.phase!=='preparation')} isLeague={isLeague} onSave={saveRoster} onCrest={updateCrest} crestBusy={busy||!!official&&shared?.phase!=='preparation'} onAdd={add} canAdd={!official&&!isLeague&&!busy} showCard={onPlayer} showAward={Award} test={(a,b)=>launch(a,b,{stage:'Teste tático',draw:true},false,false,'demo')}/></div>} {tab==='history'&&<MatchHistory go={()=>Tab('cup')} key={mode} data={data} initial={isLeague?'league':'cup'}/>}
 {tab==='records'&&<Records go={()=>Tab('cup')} data={data} leagueMode={isLeague} clubs={teams}/>}
 {tab==='market'&&official&&<TransferWall session={official}/>}{tab==='market'&&!official&&<Market key={mode} mode={isLeague?'Liga • T'+league.season:'Copa #'+data.edition} clubs={teams} busy={busy} log={(isLeague?league:data).transfers||[]} trade={(clubs,entry)=>setData(d=>{const transfers=[entry,...((isLeague?d.league:d).transfers||[])];const next=saveClubs(d,isLeague,clubs);return isLeague?{...next,league:{...next.league,transfers}}:{...next,transfers};})}/>} {tab==='players'&&<PlayerCatalog teams={teams} onPlayer={onPlayer} selection={catalog[mode]||{}} update={patch=>Catalog(c=>({...c,[mode]:{...c[mode],...patch}}))}/>} {tab==='impact'&&<Impact go={()=>Tab('cup')} t={analytics} teams={teams}/>} {tab==='press'&&<Press go={()=>Tab('cup')} division={isLeague?div:null} onDivision={k=>{Div(k);Selected('');}} scope={isLeague?'Temporada '+league.season+' • Série '+div:'Copa #'+data.edition} t={t} teams={teams} news={(isLeague?league?.news:data.news)||[]}/>} {tab==='hall'&&<>
 {missingTitles(data).map(x=><Btn key={x.edition} disabled={busy} gold onClick={()=>{if(window.confirm('Registrar '+x.champion+' no Hall da Fama sem reaplicar evolução?'))setData(d=>restoreTitle(d,x.edition))}}>Recuperar título da edição #{x.edition} · {x.champion}</Btn>)}
 <Hall history={data.history} league={league} teams={data.teams}/></>} {tab==='roster'&&<Roster go={()=>Tab('cup')} key={mode} fixtures={isLeague?league?.fixtures:null} teams={teams} t={analytics} goTeams={()=>Tab('teams')}/>}
 </main>{setup&&<Setup teams={teams} previous={data.history.slice().sort((a,b)=>b.edition-a.edition)[0]} previousGames={data.cupArchive} format={format} onClose={()=>SetupOpen(false)} onCreate={createCup} onDraw={ShowDraw}/>}{card&&<Modal title="Carta oficial do atleta" onClose={()=>Card(null)}><PlayerCard {...card}/></Modal>} {award&&<Podium award={award} teams={isLeague?league.clubs:data.teams} close={()=>{
 if(award.edition!=null&&Number(award.edition)===Number(data.edition))Closing(true)
 Award(null)
}}/>}{resetOpen&&<Modal title="Reiniciar competições" onClose={closeReset}>
 <div className="space-y-4 text-sm text-zinc-300">
 <div className="flex items-center gap-4 rounded-xl bg-zinc-950 p-4"><TeamCrest team={teamOf(data.teams,'KMK')} size={58}/><div><div className="text-xs font-bold uppercase tracking-wider text-amber-300">Títulos preservados • #1 a #5</div><strong className="text-lg text-white">Kamikaze (2), Red Eyes, Jalimrabei e Banhaball</strong></div></div>
 <p className="ct-box">Serão reiniciados {qtd(data.tournament?.games.filter(g=>g.result).length||0,'jogo','jogos')} da edição atual e {qtd(data.league?.archive?.length||0,'temporada concluída','temporadas concluídas')}, além da Liga em andamento.</p><p><b>Liga Tera</b> volta à temporada 1. As quatro séries terão 38 rodadas e os clubes oficiais vão começar na Série D com OVR de 50 a 60.</p>
 <p><b>Copa Tera</b> volta à edição #6. As cinco primeiras edições permanecem no histórico. Os elencos da Copa mantêm nomes e escudos e voltam ao OVR inicial.</p>
 <p>Os jogos e as notícias das competições removidas serão apagados. Os saldos da TERA TV são mantidos. Os amistosos ficam salvos.</p>
 {resetError&&<p role="alert" className="text-red-300">{resetError}</p>}
 <div className="flex flex-wrap gap-2"><Btn gold disabled={busy||ready!==true||(career && data!==confirmed)} onClick={restart}><RotateCcw size={16}/>Reiniciar competições</Btn><Btn onClick={closeReset}>Cancelar</Btn></div></div></Modal>}
 {settings&&<Modal title="Ajustes" onClose={()=>SettingsOpen(false)}><div className="save-hub tera-settings"><p className="settings-status" role="status">{status}</p><SettingsTabs panels={[
 ['Aparência',<><fieldset className="df-reader"><legend>Leitura e movimento</legend>
 <div className="imp-preview"><small>Prévia de leitura</small><b>Copa Tera · 2º tempo</b><span>45′ · Acréscimos de 3 minutos</span></div>
 {Object.entries({large:'Texto ampliado',contrast:'Alto contraste',quiet:'Reduzir animações da interface'}).map(([key,label])=>
 <label key={key}><input type="checkbox" checked={!!reading?.[key]} onChange={e=>Reading({...reading,[key]:e.target.checked})}/>{label}</label>)}
 <button type="button" onClick={()=>Reading({contrast:false,large:false,quiet:false})}>Restaurar aparência</button></fieldset><details><summary>Atalhos do menu</summary><small>Depois de Campeonato, escolha as duas abas fixas.</small>{pins.map((v,i)=><select key={i} className={cls.input} aria-label={'Atalho '+(i+1)} value={v} onChange={e=>{const a=pins.map((x,j)=>i===j?e.target.value:x);Pins(a);try{localStorage.setItem('tera-pins',JSON.stringify(a))}catch{}}}>{TABS.slice(1).map(([k,l])=><option key={k} disabled={pins[1-i]===k} value={k}>{l}</option>)}</select>)}</details></>],
 ['Progresso',<><p>{data.teams.length} clubes da Copa · {qtd(data.history.length,'edição concluída','edições concluídas')}</p><div className="ft-save-map">{[['Copa',data.tournament?.games||[]],['Liga',allLeague?.games||[]]].map(([label,games])=><div key={label}><strong>{label}</strong><progress max={games.length||1} value={games.filter(g=>g.result).length}/><small>{games.filter(g=>g.result).length} de {games.length} jogos</small></div>)}<div><strong>Arquivo</strong><b>{data.friendlies?.length||0}</b><small>amistosos</small></div></div></>],
 ['Conta',<><Btn disabled={busy||data!==confirmed} onClick={career.logout}>Sair da conta</Btn><details><summary>Continuar em outro computador</summary><p>Entre com qualquer conta de administrador em outro PC. Aguarde “Firebase sincronizado” antes de sair e reabra a página no outro computador. O progresso é compartilhado pelo Firebase.</p></details>{!official&&<div className="flex flex-wrap gap-4 text-amber-300"><a href="/?oficial">Copa presencial · Administrador</a><a href="/club/">TeraClub · Presidentes</a></div>}{!official&&<><details className="danger-box"><summary>Reiniciar competições</summary><p>Revise as opções antes de confirmar.</p><Btn disabled={busy} onClick={()=>{SettingsOpen(false);ResetOpen(true);}}><RotateCcw size={15}/>Reiniciar competições</Btn></details></>}</>]
]}/></div></Modal> }</div>;
}

function PagePick({pages,index,setPage}){
 if(pages>100)return <form key={index+'-'+pages} className="page-jump" onSubmit={e=>{
  e.preventDefault();setPage(clamp(Math.floor(+e.currentTarget.elements.page.value)-1,0,pages-1));window.scrollTo(0,0)
 }}><input aria-label="Ir à página" name="page" type="number" min="1" max={pages} required defaultValue={index+1}/> de {pages} <button>Ir</button></form>
 return <select aria-label="Ir à página" className="page-pick" value={index} onChange={e=>{setPage(+e.target.value);window.scrollTo(0,0)}}>
 {Array.from({length:pages},(_,i)=><option value={i} key={i}>{i+1} / {pages}</option>)}</select>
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

function Highlights({r,home,away,radarState,timeline}){
 const [selected,Pick]=useState(null),[run,Run]=useState(0),[filter,Filter]=useStoredFilter('replay-event','all'),[rate,Rate]=useState(1);
 const all=r.events.map((e,i)=>({...e,i})).filter(e=>['goal','post','save','penaltyMiss','var','yellow','red'].includes(e.type)||e.card);
 const clips=all.filter(e=>filter==='all'||(filter==='card'?e.card||['yellow','red'].includes(e.type):e.type===filter))
 const strip=useRef(null),index=clips.findIndex(e=>e.i===selected)
 useEffect(()=>{const n=strip.current,btn=n?.children[index];if(btn)n.scrollLeft=btn.offsetLeft-(n.clientWidth-btn.clientWidth)/2},[index])
 if(!all.length)return null;
 return <section className="ct-box"><strong>Replay · melhores lances</strong>
 <div className="replay-tools"><label>Tipo de lance<select value={filter} onChange={e=>{Filter(e.target.value);Pick(null)}}>{Object.entries({all:'Todos',goal:'Gols',post:'Traves',save:'Defesas',card:'Cartões',var:'VAR',penaltyMiss:'Pênaltis perdidos'}).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
 <label>Velocidade do replay<select value={rate} onChange={e=>Rate(Number(e.target.value))}>{[.5,.75,1,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}</select></label></div>
 {!clips.length&&<p>Nenhum lance deste tipo.</p>}
 {selected==null&&clips.length>0&&<p>Escolha um lance para transmitir o replay. Ao terminar, a TV volta ao placar final.</p>}
 <div className="clip-nav"><Btn disabled={index<=0} onClick={()=>Pick(clips[index-1].i)}>‹ Anterior</Btn><b>{index<0?"—":index+1} / {clips.length}</b><Btn disabled={index===clips.length-1} onClick={()=>Pick(clips[index+1].i)}>Próximo ›</Btn></div>
 <div ref={strip} className="moment-strip film-strip" aria-label="Linha do tempo dos lances">{clips.map(e=><button key={e.i} type="button" aria-pressed={selected===e.i} onClick={()=>Pick(e.i)} title={e.text}><svg viewBox="0 0 100 58" aria-hidden="true"><path d="M1 1h98v56H1zM50 1v56M1 14h15v30H1M99 14H84v30h15"/><circle cx="50" cy="29" r="9"/>{(e.target||e.to)&&<circle className="film-ball" cx={clamp((e.target||e.to).x,4,96)} cy={clamp((e.target||e.to).y,6,94)*.58} r="5" style={{fill:(e.side?away:home).color}}/>}</svg><span>{minuteLabel(e)} · {e.type==='red'?'🟥 Vermelho':e.type==='yellow'?'🟨 Amarelo':({goal:'⚽ Gol',save:'Defesa',post:'Trave',var:'VAR',penaltyMiss:'Pênalti perdido'})[e.type]||'Cartão'}{e.card&&!['yellow','red'].includes(e.type)?' · Cartão':''}</span><small>{e.name}</small></button>)}</div>
 <select className="sr-only" tabIndex={-1} aria-label="Rever lance" value={selected??''} onChange={e=>Pick(e.target.value===''?null:+e.target.value)}>
 <option value="">Escolha um lance</option>{clips.map(e=><option value={e.i} key={e.i}>{minuteLabel(e)} · {({goal:'Gol',post:'Trave',save:'Defesa',penaltyMiss:'Pênalti perdido',var:'VAR',yellow:'Amarelo',red:'Vermelho'})[e.type]||'Cartão'} · {e.name}</option>)}</select>
 {selected!=null&&<><ReplayPitch rate={rate} key={selected+'-'+run+'-'+rate} {...{r,home,away,selected,radarState,timeline}}/><Btn onClick={()=>Run(run+1)}>Repetir lance</Btn> <Btn onClick={()=>Pick(null)}>Fechar replay</Btn></>}</section>
}
function ReplayPitch({rate=1,r,home,away,selected,radarState,timeline}){
 const review=useRef(null);
 const [manual,Seek]=useState(null),[ended,End]=useState(false)
 // A análise quadro a quadro fica só no painel do organizador.
 useEffect(()=>{
  if(!radarState||manual!=null||ended)return;
  radarState.review=review;
  return ()=>{if(radarState.review===review)delete radarState.review}
 },[radarState,manual,ended]);
 const frames=useMemo(()=>timeline||buildRadarTimeline({...r,interval:true},home,away),[timeline,r,home,away]);
 const [phase,Phase]=useState(0),clock=useRef({}),id='replay-'+r.id
 const [focus,Focus]=useState('')
 const base=selected*4
 const lengths=useMemo(()=>frames.slice(base,base+4).map(f=>f.segments.reduce((n,s)=>n+s.samplesCount,0)),[frames,base])
 const size=lengths.reduce((a,b)=>a+b,0)
 const index=manual==null?phase:lengths.findIndex((_,i)=>manual<=lengths.slice(0,i+1).reduce((a,b)=>a+b,0))
 const step=base+index
 const roster=[home,away].flatMap(t=>Object.values(fieldPositions(t)).map(({player:p},j)=>({id:p.id,label:t.name+' · '+squadNo(t,p,j)+' · '+p.name})))
 const seek=delta=>{
  let pos=manual
  if(pos==null){
   const f=frames[step],elapsed=review.current?.elapsed||0
   let time=sampleRadarTime(f,elapsed,budgets[step])
   pos=lengths.slice(0,phase).reduce((a,b)=>a+b,0)
   for(const seg of f.segments){
    pos+=Math.round(seg.samplesCount*clamp(time/seg.duration,0,1))
    time-=seg.duration
   }
  }
  Seek(clamp(pos+delta,0,size))
 }
 const budgets=useMemo(()=>frames.map((f,i)=>[900,1400,1900,950][i%4]/rate),[frames,rate]);
 useEffect(()=>{
  const ms=budgets[step]
  if(manual!=null){
   const f=frames[step]
   let n=manual-lengths.slice(0,index).reduce((a,b)=>a+b,0),elapsed=0
   for(const seg of f.segments){
    elapsed+=seg.duration*clamp(n/seg.samplesCount,0,1)
    n-=seg.samplesCount
   }
   clock.current={key:id+':'+step,manual:true,raw:elapsed,remaining:ms+extraBroadcast(step,r.events[selected]),running:false}
   return
  }
  clock.current={key:id+':'+step,remaining:ms+extraBroadcast(step,r.events[selected]),running:true,startedAt:performance.now(),rate:1};
  if(phase<3){const timer=setTimeout(()=>Phase(phase+1),ms);return()=>clearTimeout(timer)}
  clock.current.running=false;clock.current.remaining=extraBroadcast(step,r.events[selected]);
  const finish=setTimeout(()=>End(true),ms)
  return ()=>clearTimeout(finish)
 },[phase,step,id,budgets,r,selected,manual,index,base,frames,lengths])
 return <><div className="frame-tools">
 <button aria-label="Quadro anterior" onClick={()=>seek(-1)} disabled={manual===0}>‹ Quadro anterior</button>
 <button aria-label="Próximo quadro" onClick={()=>seek(1)} disabled={manual===size}>Próximo quadro ›</button>
 <span>{manual==null?(ended?'Replay encerrado':'Reproduzindo'):manual+' / '+size}</span>
 <select aria-label="Identificar jogador" value={focus} onChange={e=>Focus(e.target.value)}><option value="">Destacar jogador</option>{roster.filter(p=>frames[step].segments[0].ids.includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select>
 <input aria-label="Quadro do replay" type="range" min="0" max={size} value={manual??lengths.slice(0,phase).reduce((a,b)=>a+b,0)} onChange={e=>Seek(+e.target.value)}/>
 </div><LivePitch onPick={Focus} highlight={focus} radarState={review} home={home} away={away} event={r.events[selected]} phase={index} speed={1} paused={manual!=null||phase===3} phaseClock={clock} liveStep={step} matchId={id} timeline={frames} playbackBudget={budgets}/></>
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



const NAV_GROUPS=[['Elencos',['players','market','roster']],['Estatísticas',['impact','records','press']],['Arquivo',['history','hall']]];
// Quatro destinos fixos à vista. O resto fica em três grupos, ou no Menu do celular.
const ORG_TAB=['org','Organização',List]
function SiteNav({nav,tab,busy,open,setOpen,go}){
 const [group,Group]=useState(''),root=useRef(null)
 const by=new Map(nav.map(x=>[x[0],x]))
 const main=[...new Set([...nav.slice(0,3).map(x=>x[0]),'cup','friendly','live','teams'])].slice(0,4)
 const current=main.includes(tab)?'':by.get(tab)?.[1],org=by.get('org')
 useEffect(()=>{
  if(!group)return
  const away=e=>{if(!root.current?.contains(e.target))Group('')}
  const key=e=>{if(e.key==='Escape')Group('')}
  document.addEventListener('pointerdown',away);document.addEventListener('keydown',key)
  return()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',key)}
 },[group])
 React.useLayoutEffect(()=>slideTab(root.current,root.current.querySelector('.nav-main>button[aria-current],.nav-label[data-current=true],.nav-org[aria-current]')),[tab,current])
 const item=v=>{const [id,label,Icon]=by.get(v);return <button key={id} type="button" aria-current={tab===id?'page':undefined} onClick={()=>{Group('');go(id)}}><Icon size={20}/><span>{label}</span>{id==='live'&&busy&&<i className="on-air"/>}</button>}
 const move=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  const buttons=[...e.currentTarget.querySelectorAll('button')].filter(x=>x.offsetWidth),at=buttons.indexOf(e.target)
  if(at<0)return
  e.preventDefault()
  buttons[({Home:0,End:buttons.length-1})[e.key]??(at+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+buttons.length)%buttons.length].focus()
 }
 return <nav ref={root} className="site-nav" data-open={open} aria-label="Seções" onKeyDown={move}>
  <div className="nav-main">{main.map(item)}<button type="button" className="nav-menu" data-current={!!current} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<List size={20}/>}<span>{open?'Fechar':current||'Menu'}</span></button></div>
  <div className="nav-groups">{NAV_GROUPS.map(([name,ids])=>{const inside=ids.includes(tab)&&!main.includes(tab);return <div key={name} className="nav-group" data-open={group===name}>
   <button type="button" className="nav-label" data-current={inside} aria-expanded={group===name} onClick={()=>Group(group===name?'':name)}><span>{name}</span><ChevronRight size={16}/></button>
   <div className="nav-pop"><small>{name}</small>{ids.map(item)}</div></div>})}
   {org&&<button type="button" className="nav-org" aria-current={tab==='org'?'page':undefined} onClick={()=>{Group('');go('org')}}>{org[1]}</button>}</div>
 </nav>
}
function useDesktop(){
 const [wide,resize]=useState(()=>window.innerWidth>=1024);
 useEffect(()=>{
  const media=window.matchMedia('(min-width:1024px)'),sync=()=>resize(media.matches);
  media.addEventListener('change',sync);sync();
  return()=>media.removeEventListener('change',sync);
 },[]);
 return wide;
}
function MatchPulse({events,home,away,possession}){
 const recent=events.slice(-10);
 const pressure=recent.map(e=>({
  ...e,weight:e.type==='goal'?5:['shot','save','post','block','var','penaltyMiss'].includes(e.type)?4:e.delivery||e.counter?3:e.type==='dribble'?2:1
 }));
 const shots=events.filter(e=>['goal','shot','save','post','block','penaltyMiss'].includes(e.type));
 const last=recent.at(-1);
 const idea={switch:'Inversão para o lado livre',reset:'Reciclagem da posse',run:'Passe na corrida',escape:'Saída sob pressão',link:'Apoio curto'};
 return <section className="match-pulse">
 {possession!=null&&<div className="possession" style={{'--share':possession/100,'--home':home.color,'--away':matchKits([home,away])[1].tint}}><b>{possession}%</b><span className="possession-track"><i/></span><b>{100-possession}%</b><small>Posse de bola estimada</small></div>}
 <div><b>Ritmo do jogo</b><span>Últimos 10 lances</span></div>
 <div className="pulse-chart" aria-label="Volume ofensivo por lance">{pressure.map((e,i)=><i key={i} className={e.side?'visitor':''} style={{height:e.weight*4+'px'}} title={minuteLabel(e)+' · '+(e.side?away:home).name+' · '+e.text}/>)}</div>
 <div><span>{last?.counter?'Contra-ataque':idea[last?.intent]||'Finalizações'}</span>
 <strong>{last?.counter||last?.intent?(last.side?away:home).name:shots.filter(x=>!x.side).length+' × '+shots.filter(x=>x.side).length}</strong></div>
 </section>
}
// Historical saves may contain only text. Never re-simulate a fixture to fill gaps.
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



function localOption(key,fallback){
 try{return JSON.parse(localStorage.getItem('tera-ui-'+key))??fallback}catch{return fallback}
}
function saveOption(key,value){
 try{localStorage.setItem('tera-ui-'+key,JSON.stringify(value))}catch{}
}
function FavoritePairs({teams,mode,homeId,awayId,busy,choose}){
 const key='pairs-'+mode,[pairs,Set]=useState(()=>localOption(key,[]));
 const valid=id=>teams.some(t=>t.id===id&&validTeam(t));
 const saved=pairs.filter(([a,b])=>valid(a)&&valid(b)),same=([a,b])=>a===homeId&&b===awayId,has=saved.some(same);
 function toggle(){
  const next=has?saved.filter(x=>!same(x)):[...saved,[homeId,awayId]];
  Set(next);saveOption(key,next)
 }
 return <div className="ct-row mb-3"><Btn disabled={busy||homeId===awayId||!valid(homeId)||!valid(awayId)} onClick={toggle}>{has?'★ Remover favorito':'☆ Salvar confronto'}</Btn>
 {saved.length>0&&<select className={cls.input} disabled={busy} aria-label="Confrontos favoritos" value="" onChange={e=>{if(e.target.value)choose(...saved[+e.target.value])}}><option value="">Confrontos favoritos ({saved.length})</option>{saved.map((p,i)=><option key={i} value={i}>{p.map(id=>teamOf(teams,id).name).join(' × ')}</option>)}</select>}</div>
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
function roundChanges(fixtures,rd,clubs){
 return {rd,rows:DIVS.map(div=>{
  const t=fixtures[div],rank=n=>standings({...t,games:t.games.filter(g=>g.round<=n)}),before=rank(rd-1),after=rank(rd)
  const names=id=>teamOf(clubs,id)?.name||id
  const rise=after.map((x,i)=>({name:names(x.id),delta:before.findIndex(y=>y.id===x.id)-i})).sort((a,b)=>b.delta-a.delta)[0]
  const games=t.games.filter(g=>g.round===rd&&g.result)
  return {div,leader:names(after[0].id),points:after[0].P,rise:rd>1&&rise.delta>0?rise:null,goals:games.reduce((n,g)=>n+g.result.score[0]+g.result.score[1],0)}
 })}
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
function DerbyForm({home,away,data}){
 const games=useMemo(()=>historyMatches(data).filter(e=>e.mode!=='friendly'&&e.result.teams.includes(home.id)&&e.result.teams.includes(away.id)).slice(0,5),[data,home.id,away.id])
 const wins=id=>games.filter(({result:r})=>r.score[r.teams.indexOf(id)]>r.score[1-r.teams.indexOf(id)]).length
 const a=wins(home.id),b=wins(away.id)
 return <p className="text-center text-sm text-amber-200">{games.length?(games.length>1?'Últimos '+games.length+' oficiais':'Último oficial')+' em tempo normal · '+home.name+' '+qtd(a,'vitória','vitórias')+' · '+qtd(games.length-a-b,'empate','empates')+' · '+away.name+' '+qtd(b,'vitória','vitórias'):'Primeiro clássico oficial registrado'}</p>
}

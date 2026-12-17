import {supportBeat} from '../tv/public/atmosphere.js';
import {drawRadar,shirtDesign,matchKits} from '../tv/public/pitch.js';
import {cloudSave} from './cloud-save.js';
import {gunzipSync} from 'fflate';
import { createRadarStream, createRadarPlayback } from './radar-worker.js';
import React, {useState,useEffect,useMemo,useRef,useId} from 'react';
import {Trophy, Swords, Radio, Users, ChartNoAxesCombined, Newspaper, Medal, Goal, Settings, Play, Pause, FastForward, Shuffle, ChevronRight, X, Search, Plus, Shield, Flame, Clock, Activity, Cloud, CircleAlert, Star, Check, ArrowUpRight, List, GitBranch, WifiOff, RotateCcw} from 'lucide-react';

/* COPA TERA — single-file React application. Tailwind CSS v3/v4 + lucide-react.
   Firebase is optional: anonymous Auth + private Firestore document per user. */
const RAW = [
 ['KMK','Kamikaze FC','STARK','Zico (ジーコ)','4-3-3','FUTEBOL • HONRA • SUPERAÇÃO','#c92539','#f4e5be','Muralha San:GOL:90|Kazu Lateru:LD:87|Ryu Antepipa:ZAG:89|Taka Carrinho:ZAG:90|Ken Quebra Galho:LE:87|Ken Desarmu:VOL:89|Shiro Passe:MC:94|Kazu Assistenzu:MEI:92|Naka Rede:PE:91|Sujiro Kimark:CA:93|Ryu Dribaru:PD:90'],
 ['MBJ','Banhaball Club','FERNANDÃO','Quem Aparecer','4-3-3','Fome de vitória','#f8bb52','#692711','Zeca Salgadinho:GOL|Peso Álvares Cabral:LD|Charlie Brownie:ZAG|Kong Fu Banha:ZAG|Mano Brownie:LE|Rock Balbanha:VOL|Tetanic:MC|Zumbi dos Jantares:MEI|Cordilheira dos Grandes:PD|Bola 8:CA|Inchado de Assis:PE'],
 ['REU','Red Eyes United','ARTHUR e ADRIEL','Maximillion Pegasus','4-3-2-1','The Shadow Dragon System • Pressão e destruição.','#eab949','#961a2d','Dark Hole:GOL:90|Magic Cylinder:LD:88|Trap Hole:ZAG:88|Mirror Force:ZAG:90|Sakuretsu Armor:LE:88|Pote da Ganância:VOL:91|Zinedine Zidane (C):MC:94|Guerreiro Elfo:MC:87|Dragão Negro:PE:92|Mago Negro:CA:93|Dragão Branco:PD:94'],
 ['CFC','Cancelados F.C.','LEONARDO','Ninguém (Todos Banidos)','4-3-3','O BAN É TEMPORÁRIO, A GLÓRIA É ETERNA','#d6ad50','#18181b','4lan Mãozinha:GOL:89|Kake Pede Foto:LD:86|Montanha Caloteiro:ZAG:89|paiTT Cadeirada:ZAG:90|Element Mãos de Pedra:LE:87|brTT Dono das Câmeras:MC:90|MiT Calças Largas:MC:88|Toboco do Osso:MEI:92|Daenerys Fresco:PE:89|Rakin:CA:93|Kami Nordestino:PD:91'],
 ['PAR','Paranauê Clube','RAMLOW','Mestre Bimba','4-3-3','O BERIMBAU TOCOU, A RODA FECHOU! 🤸','#f5f5f4','#12325f','Cata Vento:GOL:89|Mestre de Obra:LD:87|Zangão:ZAG:89|Moisés dos Palmares:ZAG:91|Saulo:LE:86|Chicote:VOL:89|Zum Zum Zum:MC:89|Berimbau:MEI:92|Dinelson:PE:89|Rabo de Arraia:CA:93|Meia Lua Pra Frente:PD:91'],
 ['JRF','Jalimrabei F.C.','FRANCISCO','Mister Caos','4-4-2','Imprevisível e letal em qualquer arena.','#d4a84e','#18181b','Cachorro do Goleiro Bruno:GOL:89|Elize Matsunaga:LD:86|Doca Urso:ZAG:88|Castor de Andrade:ZAG:88|Suzane von Richthofen:LE:86|Eric Harris:MC:87|Osama Bin Laden:MC:90|Greenwood:PD:89|Robinho:PE:90|Adriano da Nóbrega:CA:91|Ronnie Lessa:CA:92'],
 ['MLB','Milan B F.C.','GIOVANNI','Carlo Lanchelotti','4-2-3-1','Mais ou menos desde 2024 • Tradição Rossonera.','#e5bd57','#171717','Van der Saco:GOL:88|Castrado Junior:LD:85|Sérgio Rombo:ZAG:89|Virgem Viu Dick:ZAG:90|Ioio Estragado:LE:84|Pitbull Banguela:VOL:87|Casemilho:VOL:89|Luka Podríc:MEI:91|Triatleta de Paula:PE:87|Alexandre Quack:CA:91|Foden Doku:PD:89'],
 ['XPP','Zoios Azuis','MAYCON','Seu Madruga','4-3-3','Olhar de gelo, coração de fogo','#119ce4','#061632','Irmão do Giovanni:GOL:89|Pica Longa:LD:88|Pica Cor de Rosa:ZAG:89|Negão da Piroca:ZAG:91|Enzo Savi:LE:87|Victor Ramlow:VOL:88|Pantera Cor de Pau:MC:89|Pica-Sônica:MEI:92|Curupira:PE:90|Saci:CA:93|Enzo Amaral:PD:90'],
 ['SLF','Super Loucos F.C.','FERNANDO','Casimiro','4-3-3','Resenha máxima, receba e caixa!','#a3e635','#202026','Alanzoka:GOL:89|Luva de Pedreiro:LD:87|Balestrin:ZAG:89|Cariani:ZAG:88|Cocielo:LE:86|Igão:VOL:87|Felipe Neto:MEI:89|Coringa:MEI:90|Whindersson:PE:90|Fred Bruno:CA:91|Enaldinho:PD:88'],
 ['TTS','Tung Tung Sahurr FC','BRUNO','Luxemburgo','4-3-3','O pofexô mandou: ninguém segura o Sahurr!','#e9c45b','#065f46','Bolinha de Golfe:GOL:89|Claude:LD:89|Pablo Escobar:ZAG:92|Fubuki:ZAG:94|Sherex:LE:87|Fortune Dragon:VOL:88|Pantera Cor-de-Rosa:MEI:91|Spike Spiegel:VOL:89|Tung Tung Sahurr:PE:92|Cachorro Orelha:CA:93|Tralarero Tralala:PD:90'],
 ['IJU','Injustice United','A definir','Alexandre Luthor','3-5-2','O poder da união','#841e37','#f4d58a','Devorador:GOL|Doutor Perdição:ZAG|Apocalíptico:ZAG|Imparável:ZAG|Doutor Tentáculo:ME|Colosso Veneno:VOL|Mestre Magnético:VOL|Velocista Sombrio:MD|Palhaço do Caos:MEI|Senhor Ômega:ATA|Titã Cósmico:CA'],
 ['GDF','Green Devils F.C.','A definir','Pep Laricola','4-1-2-3','A equipe que viaja no jogo','#087048','#f7d474','São Marola:GOL|Cafumaça:LD|Thiago Seda:ZAG|Beckhambauer:ZAG|Roberto Carburador:LE|Dichavinho:VOL|Toni Kush:MC|Zinedine Zaza:MC|Garrincha de Prensado:PD|Ronaldo Laricômeno:CA|Neymarola:PE']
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
const clubFields=['name','coach','creator','formation','motto','color','bg','groundName','crestData'];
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
    return athlete(p.id,p.name,p.pos,out&&!active.has(out.id)?out.ovr:55,p.story);
   }
   if(prev.pos===p.pos&&prev.name===p.name)return prev;
   const updated={...prev,name:p.name,pos:p.pos,aura:AURAS[SECTOR(p.pos)]};
   if(prev.pos===p.pos)return updated;
   const rated=withDetails(updated);
   return {...rated,skill:overallExact(p.pos,rated.detail)};
  });
  return next;
 });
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
function migrateRatings(input){
 const d=migrateIdentity(migrateBanhaball(expandClubs(migrateClubs(upgradeAttributes(input)))));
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
const SHIRTS={MBJ:[1,2,3,4,6,5,8,10,7,9,11],IJU:[1,13,4,3,6,5,8,2,10,11,9],GDF:[1,2,3,4,6,5,8,10,7,9,11]};
function squadNo(t,p,i){
 const numbers=SHIRTS[t.id];
 if(!numbers)return i+1;
 const original=n=>playerPrefix(t.id)+n;
 const index=numbers.findIndex((_,j)=>original(j)===p.id);
 if(index>=0)return numbers[index];
 const missing=numbers.filter((_,j)=>!t.players.some(q=>q.id===original(j)));
 return missing[t.players.filter(q=>!q.id.startsWith(playerPrefix(t.id))).indexOf(p)]??i+1;
}
function captainSlot(team,slots){
 return (team.id==='IJU'&&slots.find(z=>z.player?.id==='IJU-8'))||slots.find(z=>z.pos==='ZAG')||slots[0];
}
function admitNew(l,teams){
 if(!l||DIVS.some(d=>l.fixtures[d].games.some(g=>g.result)))return l;
 const newcomers=teams.filter(t=>['IJU','GDF'].includes(t.id)&&!l.clubs.some(c=>c.id===t.id));
 if(!newcomers.length)return l;
 const available=l.groups.D.filter(id=>{
  const c=l.clubs.find(t=>t.id===id);
  return id.startsWith('GEN-')&&c?.players.length===11&&c.players.every(p=>p.id.startsWith(id+'-'))&&!c.inactivePlayers?.length;
 }).reverse();
 if(available.length<newcomers.length)return l;
 const replacements=new Map(newcomers.map((t,i)=>[available[i],{...t,players:t.players.map(p=>athlete(p.id,p.name,p.pos,55))}]));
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
const HISTORY=[{edition:7,champion:'Kamikaze FC',championId:'KMK',creator:'STARK'}];
function restartCompetitions(d){
 const saved=d.history.find(h=>Number(h.edition)===7);
 const teams=d.teams.map(t=>({...t,players:t.players.map(p=>athlete(p.id,p.name,p.pos,p.initialOvr??p.ovr,p.story))}));
 const cupArchive=(Number(d.edition)===7?saveCupArchive(d):d.cupArchive||[]).filter(x=>Number(x.edition)===7&&x.gameId!=='RESET');
 const removed=k=>k?.startsWith('league:')||k?.startsWith('cup:')&&!k.startsWith('cup:7:');
 const pool=resolveBetTickets(d.pool||emptyPool(),removed);
 return {...d,teams,league:newLeague(teams),tournament:null,edition:8,transfers:[],history:[{...saved,...HISTORY[0]}],cupArchive,cancelledCups:[],
 news:(d.news||[]).filter(n=>n.context==='Copa #7'),pool:{...pool,tickets:pool.tickets.filter(ticket=>!(ticket.legs||[ticket]).every(l=>removed(l.matchKey)))},updatedAt:Date.now()};
}
const FORMATS={double:'8 Times • Mata-Mata + Repescagem',ten:'10 Times • Escolha Manual da Preliminar',tenDouble:'10 Times • Preliminar + Repescagem',twelve:'12 Times • Preliminar + Mata-Mata',twelveDouble:'12 Times • Preliminar + Repescagem',league:'Pontos Corridos'};
const EMPTY=()=>({version:4,identityV2:true,banhaball:true,expanded12:true,sharedClubs:true,ratingModel:1,rules38:true,edition:8,teams:INITIAL_TEAMS(),history:HISTORY,tournament:null,friendlies:[],league:null,pool:emptyPool(),friendlyDraft:uid(),updatedAt:0});
const LOCAL='copa-tera-v4';const CLOUD='copa-tera-firebase-config';
// Read legacy saves once. Immutable 10-game blocks are compressed only when changed.
const blocks=new WeakMap();
async function encodeGames(rows){
 const result=[];
 for(let i=0;i<rows.length;i+=10){
  const part=rows.slice(i,i+10);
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
  for(const field of ['events','stats']){
   if(!Array.isArray(row.result[field]))continue;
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
 for(let i=0;i<seasons.length;i+=4){
  const batch=await Promise.all(seasons.slice(i,i+4).map(async a=>({...a,matches:await convert(a.matches||[])})));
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
  const games=await decodeGames(blocks,i>=4&&parts.length>14);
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
 if(key==='backup'){
  const data=await unpackSave(prev,cur);
  // Reuse the exact Blob references decoded from this transaction when swapping snapshots.
  if(cur?.packed)priorPack=cur;
  return data;
 }
 const data=await unpackSave(cur);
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
   }else store.delete('backup');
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
function Panel({children,className=''}){return <section className={`${cls.panel} ${className}`}>{children}</section>}
function Heading({icon:Icon,title,sub,right}){return <div className="section-intro mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="flex items-center gap-2"><Icon size={22} className="text-amber-400"/><h2 className="text-xl font-black tracking-tight sm:text-2xl">{title}</h2></div>{sub&&<p className="mt-1 text-sm text-zinc-400">{sub}</p>}</div>{right}</div>}
function Modal({title,onClose,children}){const box=useRef(null);useEffect(()=>{const fn=e=>{if(e.key==='Escape'&&!e.defaultPrevented&&box.current===Array.from(document.querySelectorAll('[role=dialog]')).at(-1)){e.preventDefault();onClose()}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[onClose]);return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div ref={box} role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl"><div className="modal-bar mb-5 flex items-center justify-between gap-3"><h3 className="text-lg font-black">{title}</h3><Btn onClick={onClose} aria-label="Fechar"><X size={18}/></Btn></div>{children}</div></div>}
const shieldPath='M12 12 Q60 1 108 12 L104 72 Q100 99 60 116 Q20 99 16 72Z';
function Ball({x=60,y=83,r=11}){return <g transform={`translate(${x} ${y})`}><circle r={r} fill="#f8fafc" stroke="#18181b" strokeWidth="1.5"/><path d={`M0 ${-r*.45} L${r*.45} ${-r*.14} L${r*.28} ${r*.4} L${-r*.28} ${r*.4} L${-r*.45} ${-r*.14}Z`} fill="#18181b"/><path d={`M0 ${-r*.45}V${-r} M${r*.45} ${-r*.14}L${r} ${-r*.35} M${r*.28} ${r*.4}L${r*.65} ${r*.8} M${-r*.28} ${r*.4}L${-r*.65} ${r*.8} M${-r*.45} ${-r*.14}L${-r} ${-r*.35}`} stroke="#18181b" strokeWidth="1"/></g>}
function CrestText({y=26,children,size=10,fill='#fff'}){return <text x="60" y={y} textAnchor="middle" fill={fill} fontFamily="Arial,sans-serif" fontWeight="900" fontSize={size}>{children}</text>}
function Stars({n=5,y=11,color='#f4c65b'}){return <g fill={color}>{Array.from({length:n},(_,i)=><text key={i} x={60+(i-(n-1)/2)*13} y={y} fontSize="12" textAnchor="middle">★</text>)}</g>}
function Laurels({color='#d6ad50'}){return <g fill={color}>{[0,1,2,3,4].map(i=><g key={i}><ellipse cx={19-i*.8} cy={48+i*9} rx="3" ry="7" transform={`rotate(${-35+i*5} ${19-i*.8} ${48+i*9})`}/><ellipse cx={101+i*.8} cy={48+i*9} rx="3" ry="7" transform={`rotate(${35-i*5} ${101+i*.8} ${48+i*9})`}/></g>)}</g>}
import OFFICIAL_CRESTS from './official-crests.js';
export function TeamCrest({team,size=56,className=''}){const clip=useId().replace(/:/g,'');if(!team)return <div style={{width:size,height:size}} className="grid shrink-0 place-items-center rounded-full border border-zinc-700 bg-zinc-800 text-zinc-500"><Shield size={size*.42}/></div>;if(team.crestData||OFFICIAL_CRESTS[team.id])return <img src={team.crestData||OFFICIAL_CRESTS[team.id]} alt={`Escudo ${team.name}`} width={size} height={size} style={{width:size,height:size,objectFit:"contain"}} className={`tera-crest shrink-0 ${className}`}/>;const {id,color,bg}=team;const shape=({KMK:'M10 14Q60 1 110 14L105 76Q95 100 60 117Q25 100 15 76Z',MBJ:'M10 14H110L106 72Q99 98 60 116Q21 98 14 72Z',REU:'M17 17Q60 4 103 17L106 58Q102 96 60 116Q18 96 14 58Z',CFC:'M14 17Q60 6 106 17L103 73Q94 101 60 116Q26 101 17 73Z',PAR:'M12 13H108L102 77Q88 105 60 116Q32 105 18 77Z',JRF:'M10 13H110L105 77Q94 100 60 119Q26 100 15 77Z',MLB:'M13 17Q60 8 107 17L105 70Q91 103 60 117Q29 103 15 70Z',XPP:'M11 17L60 10 109 17 106 73Q96 101 60 117Q24 101 14 73Z',SLF:'M11 17Q60 5 109 17L106 73Q93 102 60 117Q27 102 14 73Z',TTS:'M12 17Q60 5 108 17L103 76Q92 101 60 118Q28 101 17 76Z'}[id]||shieldPath);return <svg role="img" aria-label={`Escudo ${team.name}`} viewBox="0 -9 120 133" width={size} height={size} className={`shrink-0 ${className}`}><defs><linearGradient id={clip+"gold"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1aa"/><stop offset=".35" stopColor="#c89a3c"/><stop offset=".63" stopColor="#f5df91"/><stop offset="1" stopColor="#957027"/></linearGradient><clipPath id={clip}><path d={shape}/></clipPath></defs><path d={shape} fill={bg} stroke="#111827" strokeWidth="8"/><path d={shape} fill={bg} stroke={['CFC','JRF','MLB','XPP','SLF','TTS','REU'].includes(id)?`url(#${clip}gold)`:color} strokeWidth="4"/>{['MLB','XPP','SLF','TTS'].includes(id)&&<Stars y={6}/> }<g clipPath={`url(#${clip})`}>
{id==='KMK'&&<><circle cx="60" cy="44" r="24" fill="#c92539"/>{[0,45,90,135,180,225,270,315].map(a=><path key={a} d="M60 44 L47 -8 L73 -8Z" fill="#c92539" opacity=".27" transform={`rotate(${a} 60 44)`}/>)}<path d="M14 80L58 34 105 80" fill="#202128"/><path d="M39 54L58 34 79 56 65 51 58 57 50 50Z" fill="#fff"/><path d="M31 47H89M39 54H81M45 47V82M75 47V82" stroke="#c92539" strokeWidth="5"/><path d="M33 47Q60 42 87 47M36 50Q60 47 84 50" fill="none" stroke="#65151b" strokeWidth="2.5"/><g fill="#171717" stroke="#f4e5be" strokeWidth=".65"><path d="M60 30l4 17 26 9 2 5-27-3-2 9-3 4-3-4-2-9-27 3 2-5 26-9z"/><path d="M60 40v21M53 52h14" stroke="#a5a5a5"/></g>{[25,96].map(x=><text key={x} x={x} y="43" fill="#e77b9e" fontSize="16">✿</text>)}<Ball y={96}/><g transform="rotate(-18 60 76)"><rect x="0" y="66" width="120" height="20" fill="#151515"/><CrestText y={80} size={12}>KAMIKAZE FC</CrestText></g></>}
{id==='MBJ'&&<><path d="M0 20L120 83 120 107 0 44Z" fill="#eab308"/><Stars n={3} y={24}/><rect x="17" y="29" width="86" height="35" rx="3" fill="#172554"/><CrestText y={41} size={11}>BANHABALL</CrestText><CrestText y={51} size={6}>FOOTBALL CLUB</CrestText><CrestText y={60} size={7}>F.C.</CrestText><circle cx="60" cy="79" r="16" fill="#f7f5dd" stroke="#111" strokeWidth="2"/><path d="M57 64l6 0 4 7-7 4-7-4zM44 78l5-6 5 5-2 6-6 2zM76 78l-5-6-5 5 2 6 6 2zM53 92l7-4 7 4" fill="#26334c" opacity=".7"/><path d="M48 74l8 2m8 0 8-3m-20 12q10 6 16-2" stroke="#111" strokeWidth="2.5" fill="none"/><text x="26" y="77" fill="#fde047">★</text><text x="83" y="77" fill="#fde047">★</text><rect x="10" y="98" width="100" height="12" fill="#fff"/><CrestText y={106} size={5.8} fill="#172554">MAIS OU MENOS • EST. 2024</CrestText></>}
{id==='REU'&&<><path d="M15 25Q60 9 105 25V40H15Z" fill="#eab949"/><CrestText y={30} size={13} fill="#781522">RED EYES</CrestText><path d="M40 52h40l-8 8H48zM60 35v17M48 38v14M72 38v14M49 39l9 10h-9zM61 35l10 14H61zM73 39l7 10h-7z" fill="#f4c95d" stroke="#f4c95d"/><g stroke="#e4ba59" strokeWidth="1.2" strokeLinejoin="round"><path d="M40 94Q30 82 39 72L48 61 44 47 59 59 70 55 81 49 77 63 88 63 95 70 86 76 72 77 88 82 79 90 62 84 55 89 67 97Z" fill="#171717"/><path d="M44 90L51 77 58 68 72 64 84 67 91 70 76 74 64 72 56 80 59 89" fill="none"/><path d="M40 83l-7-3 5-8-5-5 13-6-5-10 12 8" fill="#222"/><path d="M49 89l5-4 3 5-4 5M45 82l4-4 4 3-4 5M57 75l5-4 5 3-5 5" fill="#454545"/><path d="M72 77l9 0-5 5-4-3M81 79l6 3-7 4" fill="#fff" stroke="none"/></g><path d="M68 65l12 1-6 5z" fill="#ff173c" stroke="#ff8b9b" strokeWidth=".8"/><path d="M70 79l10-2-5 5z" fill="#fff"/><Ball x={22} y={72} r={8}/><Ball x={98} y={72} r={8}/><rect x="20" y="99" width="80" height="13" rx="6" fill="#eab949"/><CrestText y={108} size={10} fill="#781522">UNITED</CrestText></>}
{id==='CFC'&&<><Laurels/><path d="M42 19l5 10h26l5-10-10 5-8-10-8 10z" fill={color}/><path d="M47 31H73" stroke="#fff2b3" strokeWidth="2"/><circle cx="42" cy="18" r="2.1" fill="#fff2b3"/><circle cx="60" cy="14" r="2.1" fill="#fff2b3"/><circle cx="78" cy="18" r="2.1" fill="#fff2b3"/><CrestText y={40} size={10} fill={color}>CANCELADOS</CrestText><circle cx="60" cy="65" r="23" fill="#991b1b" stroke={color} strokeWidth="2"/><CrestText y={78} size={36}>C</CrestText><g transform="rotate(-19 60 78)"><rect x="33" y="69" width="54" height="18" rx="2" fill="#18181b" stroke="#ef4444" strokeWidth="3"/><CrestText y={82} size={13} fill="#ef4444">BAN</CrestText></g><CrestText y={106} fill={color}>F.C.</CrestText></>}
{id==='PAR'&&<><path d="M0 18H60V118H0Z" fill="#a81e37"/><path d="M15 19H105V38H15Z" fill="#fff"/><CrestText y={29} size={11} fill="#172554">PARANAUÊ</CrestText><CrestText y={38} size={8} fill="#172554">Clube</CrestText><circle cx="63" cy="49" r="7" fill="#e3ae72"/><path d="M63 57l-10 16 19 3 10-9M55 64L39 51M65 60l20-12" stroke="#e3ae72" strokeWidth="7" strokeLinecap="round" fill="none"/><path d="M54 72l-17 15-16-2M70 76l12 12 15 2" stroke="#facc15" strokeWidth="10" strokeLinecap="round" fill="none"/><path d="M54 72l-9 9M70 76l10 10" stroke="#16a34a" strokeWidth="9"/><CrestText y={107} size={9}>BRASIL</CrestText></>}
{id==='JRF'&&<><path d="M14 67H106V120H14Z" fill="#a91d2d"/>{[31,61,91].map(x=><rect key={x} x={x} y="67" width="10" height="55" fill="#18181b"/>)}<path d="M22 19H98V64H22Z" fill="#111" stroke={color}/><g fill="none" stroke={color} strokeWidth="1.5"><path d="M24 23H96V62H24Z"/><path d="M30 26H90V59H30Z"/></g><text x="39" y="49" fill={color} fontSize="30" fontFamily="Georgia" fontWeight="bold" fontStyle="italic">JR</text><text x="55" y="55" fill={color} fontSize="25" fontFamily="Georgia" fontWeight="bold" fontStyle="italic">FC</text><path d="M60 69V110" stroke={color} strokeWidth="2"/></>}
{id==='MLB'&&<><Stars/><Laurels/><rect x="15" y="22" width="90" height="17" fill="#141414"/><CrestText y={34} size={12} fill={color}>MILAN B F.C.</CrestText><path d="M28 44H60V92H28Z" fill="#fff"/><path d="M44 44V92M28 61H60" stroke="#b91c1c" strokeWidth="7"/><path d="M60 44H91V92H60Z" fill="#b91c1c"/>{[65,78,91].map(x=><path key={x} d={`M${x} 44V92`} stroke="#111" strokeWidth="7"/>)}<text x="76" y="79" textAnchor="middle" fontSize="28" fontWeight="900" fill={color}>B</text><path d="M34 75l6-9 7 9-2 10H36zM34 70l-3-8m17 9 3-9M52 72v17m-4-15 4 4 4-4" fill="#8b1010" stroke="#8b1010" strokeWidth="2"/><Ball y={100} r={9}/></>}
{id==='XPP'&&<><Stars/><Laurels/><rect x="15" y="22" width="90" height="16" fill="#172554"/><CrestText y={34} size={12}>ZOIOS AZUIS</CrestText><Ball y={66} r={26}/><path d="M35 45l14-5 16 17 14-17 13 6-21 22 18 19-14 6-15-17-14 17-14-7 19-20z" fill="#36d5f2" stroke="#6d28d9" strokeWidth="2"/><CrestText y={79} size={36} fill="#172554">P</CrestText><CrestText y={96} size={9}>F.C.</CrestText><Ball y={103} r={5}/><CrestText y={113} size={5.5}>EST. 2026</CrestText></>}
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
  const available=len*t/(240+skill*1.9)-(.38-v.read*.0026);
  risk=Math.max(risk,clamp((available*v.speed+26-gap)/54,0,1));
 }
 return risk;
}
function readPlay(passer,side,positions,active,depth,tempo,minute,previous,margin=0,field=null){
 const point=(p,i)=>{
  if(field){const v=field.players[p.id];return {x:side?1000-v.x:v.x,y:v.y}}
  const z=positions[i][p.id],x=10*z.x+(i===side?depth-500:500-depth)*.26;
  return {x:i===side?x:1000-x,y:z.y*5.5+13*Math.sin(minute*.41+z.y)};
 };
 const a=point(passer,side),foes=active[1-side].map(p=>({...point(p,1-side),speed:55+.68*ability(p,"pace"),read:ability(p,"defend")}));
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
    followUp=Math.max(followUp,safe*(1+onward)*clamp((exit.gap-18)/35,0,1)*clamp((exit.space-25)/50,0,1));
    if(followUp>=1&&!field)break;
   }
  }
  const continuity=scan*(followUp*(pressure?16:9)-(trapped?20:0)*(1-followUp));
  const value=continuity+reset-recycle+urgency+reception-risk*(scan*16+protect*22+fatigue(passer)*9)+movement+(switchPlay?19:0)-risk*(protection?82:55)+space*.46+Math.min(gap,60)*.85+clamp(forward,-150,200)*(.24+.08*tempo)-dist*.14-Math.max(0,dist-320)*.34+ability(p,'dribble')*.5+(Math.random()-.5)*(122-vision);
  const intent=switchPlay?'switch':reset?'reset':run&&forward>80?'run':pressure?'escape':'link';
  return {p,dist,pressure,gap,value,risk,intent};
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
function tacticalLineup(t){if(!t)return [];const slots=t.id==='IJU'&&t.formation==='3-5-2'?
 [['GOL',7,50],['ZAG',23,24],['ZAG',20,50],['ZAG',23,76],['ME',48,12],['VOL',42,38],['VOL',42,62],['MD',48,88],['MEI',64,50],['ATA',77,30],['CA',85,61]]:
 TACTICS[t.formation]||TACTICS['4-3-3'],pool=[...(t.players||[])].sort((a,b)=>t.official?0:b.ovr-a.ovr),assigned=slots.map(([pos,x,y])=>({pos,x,y,player:null}));const take=(z,predicate)=>{const i=pool.findIndex(predicate);if(i>=0)z.player=pool.splice(i,1)[0];};for(const z of assigned)take(z,p=>p.pos===z.pos);const similar={ME:['PE','LE'],MD:['PD','LD'],PE:['ME'],PD:['MD'],LD:['MD'],LE:['ME'],CA:['ATA'],ATA:['CA','MEI'],MEI:['MC','ATA'],MC:['VOL','MEI'],VOL:['MC','ZAG']};for(const z of assigned)if(!z.player&&similar[z.pos])for(const pos of similar[z.pos]){if(!z.player)take(z,p=>p.pos===pos);}for(const z of assigned)if(!z.player&&z.pos!=='GOL')take(z,p=>p.pos!=='GOL'&&SECTOR(p.pos)===SECTOR(z.pos));for(const z of assigned)if(!z.player&&z.pos!=='GOL'){const order=['ZAG','MEI','ATA'];const sector=order.indexOf(SECTOR(z.pos));const candidates=pool.filter(p=>p.pos!=='GOL').sort((a,b)=>Math.abs(order.indexOf(SECTOR(a.pos))-sector)-Math.abs(order.indexOf(SECTOR(b.pos))-sector)||(t.official?0:b.ovr-a.ovr));if(candidates[0])take(z,p=>p.id===candidates[0].id);}return assigned;}
function lineup(t){return tacticalLineup(t).map(z=>z.player).filter(Boolean);}
// Overall, relevant attributes, fitness and morale influence individual actions.
function playerQuality(p,weights=[1,1,1,1,1,1]){const o=clamp(Number(p?.ovr)||50,25,99);const sum=weights.reduce((a,b)=>a+b,0);const attr=weights.reduce((n,w,i)=>n+w*(Number(p?.attrs?.[i])||o),0)/Math.max(1,sum);return clamp(o*.65+attr*.35+((p?.fitness??90)-90)*.12+((p?.morale??70)-70)*.06,25,99);}
const footballSkill={pace:[5,0,0,0,1,1],pass:[0,0,5,0,0,2],finish:[0,5,0,0,0,2],dribble:[3,0,2,0,1,2],defend:[0,0,0,5,2,1],keeper:[0,0,0,4,1,3]};
const ACTION_KEYS={pace:['acc','spd'],pass:['short','long','vis','cross','curve'],finish:['fin','att','pow','calm'],dribble:['dri','control','agi','bal','react'],defend:['mark','inter','tackle','slide','str'],keeper:['div','hand','ref','gpos']};
const ability=(p,k)=>{if(!p?.detail)return playerQuality(p,footballSkill[k]);return clamp(avg(ACTION_KEYS[k].map(key=>detailValue(p.detail,key)))+((p.fitness??90)-90)*.12+((p.morale??70)-70)*.06,10,99);};
const qualityWeight=(p,k)=>Math.exp((ability(p,k)-65)/19);
const duelChance=(attacker,defender)=>clamp(1/(1+Math.exp((ability(defender,'defend')-ability(attacker,'dribble'))/12)),.14,.86);
const passError=(p,pressure=false,distance=150)=>clamp(.27-(ability(p,'pass')-50)*.004+(pressure?.075:0)+Math.max(0,distance-180)*.00035,.035,.49);
const refereeBoundary=(point,lastTouchSide)=>{if(point.y<0||point.y>100)return {kind:'throw',awarded:1-lastTouchSide,lastTouchSide};if(point.x<0||point.x>100){const goalSide=point.x<0?0:1;if(point.y>=41.2&&point.y<=58.8)return {kind:'goalLine',goalSide,lastTouchSide};return {kind:lastTouchSide===goalSide?'corner':'goalkick',awarded:lastTouchSide===goalSide?1-goalSide:goalSide,lastTouchSide,goalSide};}return null;};
const refereeOffside=(side,ball,receiver,defenders)=>{const depth=p=>side===0?p.x:100-p.x,line=defenders.map(depth).sort((a,b)=>b-a)[1];return Number.isFinite(line)&&depth(receiver)>Math.max(50,depth(ball),line)+.0001;};
const strength=t=>{const slots=tacticalLineup(t).filter(z=>z.player);const group=(sectors,k)=>{const ps=slots.filter(z=>sectors.includes(SECTOR(z.pos)));return avg((ps.length?ps:slots).map(z=>ability(z.player,z.pos==='GOL'?'keeper':k)));};return {ovr:avg(slots.map(z=>z.player.ovr)),atk:group(['ATA'],'finish'),mid:group(['MEI'],'pass'),def:group(['GOL','ZAG'],'defend')};};
function penaltyFlight(chance,random=Math.random){
 // Direction is independent of accuracy. Split unsuccessful kicks into saves and misses.
 const sign=random()<.5?-1:1,roll=random();
 const outcome=roll<chance?'goal':roll<chance+(1-chance)*.65?'save':'wide';
 const offset=outcome==='wide'?54+random()*38:18+random()*21;
 const aimY=275+sign*offset;
 const diveY=outcome==='save'?aimY:275+(random()<.78?-sign*32:sign*(outcome==='goal'?3:32));
 return {outcome,aimY,diveY,success:outcome==='goal'};
}
const classic=(a,b)=>[a,b].includes('KMK')&&[a,b].includes('MBJ');
const teamOf=(teams,id)=>teams.find(t=>t.id===id);
const validTeam=t=>t&&lineup(t).length===11&&lineup(t).some(p=>p.pos==='GOL');
const winner=r=>!r?null:r.score[0]===r.score[1]?(r.pen?r.teams[r.pen[0]>r.pen[1]?0:1]:null):r.teams[r.score[0]>r.score[1]?0:1];
const loser=r=>winner(r)?r.teams.find(x=>x!==winner(r)):null;
const W=id=>({match:id,take:'winner'}),L=id=>({match:id,take:'loser'});
const game=(id,stage,a,b,opts={})=>({id,stage,slots:[a,b],...opts,result:null});
const cupSize=f=>({double:8,ten:10,tenDouble:10,twelve:12,twelveDouble:12})[f]||0;
const hasPrelim=f=>cupSize(f)>8;
const hasLower=f=>f==='double'||f==='tenDouble'||f==='twelveDouble';
function makeTournament(format,ids,pre=[]){
 ids=shuffle(ids);
 const n=cupSize(format),count=2*(n-8),g=[];
 let slots=ids;
 if(hasPrelim(format)){
  if(ids.length!==n||new Set(ids).size!==n||pre.length!==count||new Set(pre).size!==count||!pre.every(id=>ids.includes(id)))throw new Error('Selecione '+count+' clubes diferentes para a preliminar.');
  for(let i=0;i<count/2;i++)g.push(game('P'+(i+1),'Preliminar • Jogo '+(i+1),pre[2*i],pre[2*i+1],{col:'pre'}));
  const direct=ids.filter(x=>!pre.includes(x));
  slots=n===12?direct.flatMap((id,i)=>[id,W('P'+(i+1))]):[direct[0],W('P1'),direct[1],direct[2],direct[3],W('P2'),direct[4],direct[5]];
 }
 if(hasLower(format)){
 for(let i=0;i<4;i++)g.push(game('UQ'+(i+1),'Quartas • Superior',slots[i*2],slots[i*2+1],{col:'uq'}));
 g.push(game('US1','Semifinal Superior',W('UQ1'),W('UQ2'),{col:'us'}),game('US2','Semifinal Superior',W('UQ3'),W('UQ4'),{col:'us'}),game('UF','Final Superior',W('US1'),W('US2'),{col:'uf',final:true}));
 g.push(game('L1A','Repescagem R1',L('UQ1'),L('UQ2'),{col:'l1'}),game('L1B','Repescagem R1',L('UQ3'),L('UQ4'),{col:'l1'}),game('L2A','Repescagem R2',W('L1A'),L('US2'),{col:'l2'}),game('L2B','Repescagem R2',W('L1B'),L('US1'),{col:'l2'}),game('LS','Semi Repescagem',W('L2A'),W('L2B'),{col:'ls'}),game('LF','Final da Repescagem',W('LS'),L('UF'),{col:'lf',final:true}),game('GF','Grande Final',W('UF'),W('LF'),{col:'gf',final:true}));
 }else if(hasPrelim(format)){for(let i=0;i<4;i++)g.push(game('Q'+(i+1),'Quartas de Final',slots[i*2],slots[i*2+1],{col:'q'}));g.push(game('S1','Semifinal',W('Q1'),W('Q2'),{col:'s'}),game('S2','Semifinal',W('Q3'),W('Q4'),{col:'s'}),game('B','Disputa do Bronze',L('S1'),L('S2'),{col:'b'}),game('F','Grande Final',W('S1'),W('S2'),{col:'f',final:true}));
 }else{const r=[...ids];if(r.length%2)r.push(null);for(let round=0;round<r.length-1;round++){for(let i=0;i<r.length/2;i++){const a=r[i],b=r[r.length-1-i];if(a&&b)g.push(game(`R${round+1}-${i+1}`,`Rodada ${round+1}`,round%2?b:a,round%2?a:b,{round:round+1,draw:true}));}r.splice(1,0,r.pop());}}
 return {format,ids,games:g};}
function resolveSlot(slot,games){if(typeof slot==='string')return slot;const r=games.find(g=>g.id===slot?.match)?.result;return slot?.take==='loser'?loser(r):winner(r);}
function sides(g,t){return g?.slots.map(s=>resolveSlot(s,t?.games||[]))||[];}
function applyResult(t,id,result){let games=t.games.map(g=>g.id===id&&!g.result?{...g,result}:g);return {...t,games};}
function standings(t){const rows=Object.fromEntries((t?.ids||[]).map(id=>[id,{id,P:0,J:0,V:0,E:0,D:0,GP:0,GC:0,SG:0}]));for(const g of t?.games||[]){const r=g.result;if(!r)continue;const [a,b]=r.teams.map(id=>rows[id]);if(!a||!b)continue;const [x,y]=r.score;a.J++;b.J++;a.GP+=x;a.GC+=y;b.GP+=y;b.GC+=x;if(x===y){a.E++;b.E++;a.P++;b.P++;}else{const [w,l]=x>y?[a,b]:[b,a];w.V++;w.P+=3;l.D++;}}return Object.values(rows).map(r=>({...r,SG:r.GP-r.GC})).sort((a,b)=>b.P-a.P||b.SG-a.SG||b.GP-a.GP||b.V-a.V||a.id.localeCompare(b.id));}
function fieldPositions(team){return Object.fromEntries(tacticalLineup(team).filter(z=>z.player).map(z=>[z.player.id,{x:z.x,y:z.y,player:z.player,slot:z.pos}]));}
const GOAL_TYPES=['goal'];
const minuteLabel=m=>m>90?`90+${m-90}'`:`${m}'`;
function shootout(active,drama,random=Math.random,belief=()=>0){
 const pen=[0,0],penalties=[],keepers=active.map(a=>a.find(x=>x.pos==='GOL'));
 const n=Math.min(...active.map(a=>a.length));
 const order=active.map((a,i)=>[...shuffle(a.filter(x=>x.pos!=='GOL')).sort((a,b)=>ability(b,'finish')-ability(a,'finish')).slice(0,n-1),keepers[i]]);
 for(let round=1;;round++){
  for(const side of [0,1]){
   const p=order[side][(round-1)%n],keeper=keepers[1-side];
   const chance=clamp(.76+(belief(p)-belief(keeper))*.035+(ability(p,'finish')-ability(keeper,'keeper'))*.007+clamp((detailValue(p.detail,'calm')-60)/500,-.06,.06)*(round>=5?1:.5)+(trait(p)==='Decisivo'?.018:0)+(drama?(random()-.5)*.12:0),.52,.91);
   const flight=penaltyFlight(chance,random),success=flight.success;
   if(success)pen[side]++;
   penalties.push({side,round,name:p.name,player:p.id,keeper:keeper.name,...flight,score:[...pen]});
   if(round<=5&&(pen[0]>pen[1]+5-round+(side===0?1:0)||pen[1]>pen[0]+5-round))return {pen,penalties};
  }
  if(round>=5&&pen[0]!==pen[1])return {pen,penalties};
 }
}
function simulate(home,away,opts={}){const ts=[home,away],ps=ts.map(lineup),s=ts.map(strength);const drama=!!opts.drama;const added=opts.final?8+Math.floor(Math.random()*3):Math.floor(Math.random()*6);const end=90+added;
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
  return clamp(1.33*(1+.10*posture[i])*(1+.10*posture[1-i])*Math.exp(creation)*form()*(i===0?1.055:1),.12,9);
 });
 // Goals are independent per-minute opportunities, not selected from a fixed score list.
 const confidence=new Map(),belief=x=>confidence.get(x.id)||0;
 const learn=(x,delta)=>confidence.set(x.id,clamp(belief(x)*.92+delta,-1,1));
 let formations=ts.map(t=>t.formation),lastSwitch=[0,0];
 const ev=[],score=[0,0],active=ps.map(a=>[...a]),dismissed=[0,0];let prev=0,lastEvent=null;const stats=ps.flatMap((p,i)=>p.map(x=>({id:x.id,name:x.name,pos:x.pos,team:ts[i].id,ovr:x.ovr,g:0,a:0,aura:0,shots:0,saves:0,key:0,yellow:0,red:0,fouls:0,knocks:0,minutes:end,rating:6.0+Math.random()*.7,influence:0})));
 const stat=id=>stats.find(x=>x.id===id);const actionPlayer=(i,kind,minute)=>weighted(active[i],p=>{const sec=SECTOR(p.pos),nature=trait(p);if(kind==='goal'||kind==='shot'||kind==='post'||kind==='var'){if(sec==='GOL')return 0;return ({ZAG:p.pos==='ZAG'?0:.48,MEI:p.pos==='VOL'?1.05:3.25,ATA:4.4}[sec]||0)*qualityWeight(p,'finish')*(nature==='Decisivo'&&minute>=70?1.22:1);}if(kind==='assist'||kind==='pass'||kind==='cross')return (sec==='MEI'?5:sec==='ATA'?3:sec==='ZAG'?1:.04)*qualityWeight(p,'pass')*(nature==='Criativo'?1.17:1);if(kind==='dribble')return (sec==='GOL'?.03:sec==='ATA'?5:sec==='MEI'?3:1)*qualityWeight(p,'dribble')*(nature==='Ousado'?1.25:1);return (sec==='GOL'?.25:sec==='MEI'?3:2)*qualityWeight(p,'dribble');});
 for(let m=1;m<=end;m++){if(m===46)lastEvent=null;
 const field=m===46?null:opts.radar?.field;
 // Read the last ten minutes, including numerical disadvantage and shots conceded.
 const shifts=[0,1].map(i=>{
  const recent=ev.slice(-10).filter(e=>['goal','shot','save','block','post'].includes(e.type));
  const balance=recent.reduce((a,e)=>a+(e.side===i?1:-1),0);
  const respond=balance<=-3?(score[i]<score[1-i]?.3:-.32):balance>=3?.16:0;
  return clamp(adjustment(i,m,score)+respond-.16*dismissed[i]+.10*dismissed[1-i],-1,1);
 }),mind=posture.map((v,i)=>clamp(v+shifts[i],-1,1));
 const changes=[];
 if(m>=46&&m%5===0)for(const i of [0,1]){
  if(m-lastSwitch[i]<15)continue;
  const margin=score[i]-score[1-i];
  const next=margin<0&&m>=60&&dismissed[i]===0?'4-3-3 ofensivo':margin>0&&m>=70||dismissed[i]>dismissed[1-i]?'4-1-4-1':ts[i].formation;
  if(formations[i]===next||!TACTICS[next])continue;
  formations=[...formations];formations[i]=next;lastSwitch[i]=m;
  positions[i]=fieldPositions({...ts[i],players:ps[i],formation:next});
  changes.push(ts[i].name+' passa ao '+next);
 }
 for(const i of [0,1])if(formations[i]!==ts[i].formation)mind[i]=clamp(mind[i]+(formations[i]==='4-1-4-1'?-.25:.25),-1,1);
 const control=clamp(.5+(s[0].mid-s[1].mid-gap*(1-weight))*.009+(dismissed[1]-dismissed[0])*.055,.22,.78);let side=Math.random()<.58?prev:(Math.random()<control?0:1);if(lastEvent?.type==='goal'||lastEvent?.type==='tackle'||lastEvent?.type==='save'||lastEvent?.type==='clearance'||lastEvent?.type==='passMiss'||lastEvent?.type==='offside')side=1-lastEvent.side;else if(['foul','yellow','red','injury'].includes(lastEvent?.type))side=lastEvent.side;if(lastEvent?.loose)side=lastEvent.loose.side;const recovery=lastEvent&&['tackle','passMiss','save','clearance'].includes(lastEvent.type)&&side!==lastEvent.side;
 const transition=recovery&&Math.random()<clamp(.48+mind[side]*.1+mind[1-side]*.08+(s[side].atk-s[1-side].def)*.008,.22,.78);
 const candidates=[0,1].filter(i=>Math.random()<rates[i]/end*(transition?(i===side?1.24:.76):1)*(1+.12*shifts[i]+.055*shifts[1-i])*Math.pow(.72,dismissed[i])*Math.pow(1.26,dismissed[1-i]));let type,restartInfo=null,offsidePlan=null;const last=lastEvent,fieldDepth=last?.target?(side===0?last.target.x:100-last.target.x):50;if(m===46){side=1-ev[0].side;type='build';}else if(last&&['shot','penaltyMiss'].includes(last.type)){side=1-last.side;type='goalkick';const exit={x:last.side===0?101:-1,y:last.target?.y<50?25:75};restartInfo={...refereeBoundary(exit,last.side),lastTouch:last.player,alreadyOut:true,exit};}else if(last?.type==='offside'){side=1-last.side;type='build';restartInfo={kind:'indirect',awarded:side,lastTouchSide:last.side,foulMinute:last.minute};}else if(last&&['foul','yellow','red'].includes(last.type)){side=last.side;const depth=last.target?(side===0?last.target.x:100-last.target.x):50;type=depth>=60&&depth<=92?'freeKick':'build';restartInfo={kind:type==='freeKick'?'freeKick':'shortFreeKick',awarded:side,foulMinute:last.minute,offender:last.other};}else if(candidates.length){side=pick(candidates);type='goal';}else{const r=Math.random();type=r<.015?'var':r<.04?'post':r<.10?'save':r<.16+.014*mind[side]?'shot':r<.22?'tackle':r<.25?'aura':r<.32?'deflectionAttempt':r<.40?'foul':r<.44?'yellow':r<.4415?'red':r<.445?'penalty':r<.50?'throughPass':r<.55?'touchlineDuel':r<.59?'build':r<.605?'injury':r<.64+.006*mind[side]?'cross':r<.69?'dribble':r<.72?'block':r<.80?'pass':'build';}if(type==='deflectionAttempt'){
  // Only an attack into the opponent's half can produce this defensive clearance.
  if(!last||last.side!==side||fieldDepth<58||['goal','var','shot','penaltyMiss','offside','foul','yellow','red'].includes(last.type))type='pass';
  else{const touch=1-side,exit={x:side===0?101:-1,y:Math.random()<.5?15:85},decision=refereeBoundary(exit,touch);type=decision.kind;side=decision.awarded;restartInfo={...decision,alreadyOut:false,exit};}
 }
 if(type==='touchlineDuel'){const exit={x:clamp(last?.target?.x??50,5,95),y:(last?.target?.y??50)<50?-1:101},decision=refereeBoundary(exit,side);type=decision.kind;restartInfo={...decision,alreadyOut:false,exit};side=decision.awarded;}
 if(type==='throughPass'){
  const eligible=last&&last.side===side&&fieldDepth>=52&&fieldDepth<=84&&!['goal','var','throw','goalkick','shot','penaltyMiss','offside','foul','yellow','red'].includes(last.type)&&last.delivery?.kind!=='corner';
  if(eligible){const line=clamp(fieldDepth+13+(Math.random()-.5)*12,71,88),runner=clamp(line+(Math.random()-.52)*24,55,95),orient=d=>side===0?d:100-d,ball={x:orient(fieldDepth),y:last.target.y},receiver={x:orient(runner),y:clamp(last.target.y+(Math.random()-.5)*25,22,78)},defenders=[{x:orient(96),y:50},{x:orient(line),y:42},{x:orient(line-4),y:64}];if(refereeOffside(side,ball,receiver,defenders)){type='offside';offsidePlan={ball,receiver,line,defenders};}else type='pass';}else type='pass';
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
 const nerves=x=>belief(x)*.16+stress*((detailValue(x.detail,'calm')-60)/100+(trait(x)==='Decisivo'?.18:0));
 let choice=null,finishStyle=null,loose=null,rush=false;
 if(!restartInfo&&['build','pass','cross','dribble'].includes(type)&&carrier&&m>1&&m!==46){
  const depth=depthOf(ball),wide=Math.abs(ball.y-275)>118,style=trait(carrier);
  const box=own.filter(x=>x!==carrier&&x.pos!=='GOL'&&depthOf(at(x,side))>675&&Math.abs(at(x,side).y-275)<155);
  const space=distance(ball,at(nearestTo(ball),1-side));
  const options=[
   ['pass',.8+(style==='Criativo'?.7:0)+(space<52?.6:0)-mind[side]*.15],
   ['dribble',(.18+(style==='Ousado'?.57:0)+ability(carrier,'dribble')*.003+belief(carrier)*.12)*(space<38?.45:1)],
   ['cross',wide&&depth>585&&box.length?.85+detailValue(carrier.detail,'cross')*.008:0],
   ['shot',!wide&&depth>720&&carrier.pos!=='ZAG'?.4+mind[side]*.2+nerves(carrier):0],
   ['build',space>85?.95:.22]
  ];
  choice=weighted(options,x=>x[1])[0];
  if(type==='cross'||Math.random()<.54)type=choice;else choice=null;
 }
 if(type==='red'&&dismissed[1-side]>=2)type='foul';let delivery=null;const deliveryKind=['corner','cross','freeKick'].includes(type)?type:null;let p=actionPlayer(side,['save','penalty','block'].includes(type)?'shot':type,m);if(carrier&&choice&&choice!=='pass')p=carrier;
 if(field&&!restartInfo&&['build','aura','foul','yellow','red'].includes(type)){
  p=carrier||own.filter(x=>x.pos!=='GOL').sort((a,b)=>distance(at(a,side),ball)-distance(at(b,side),ball))[0];
 }
 if(!p){if(type==='penalty')p=weighted(active[side].filter(x=>x.pos!=='GOL'),x=>qualityWeight(x,'finish'));else{type='build';p=actionPlayer(side,type,m);}}let ap=(lastEvent?.side===side&&!['goal','shot','save','var','post','tackle','corner','foul','passMiss'].includes(lastEvent.type)&&lastEvent.player!==p.id&&active[side].find(x=>x.id===lastEvent.player))||weighted(active[side].filter(x=>x.id!==p.id),x=>({GOL:.02,ZAG:1,MEI:5,ATA:3}[SECTOR(x.pos)])*qualityWeight(x,'pass'));let route=null;
 if(type==='pass'&&!restartInfo){
  const owner=last?.side===side&&!['goal','var','post','red','shot','offside','passMiss'].includes(last.type)&&active[side].find(x=>x.id===last.player);
  if(carrier||owner)ap=carrier||owner;
  route=readPlay(ap,side,positions,active,fieldDepth*10,transition?1.6:mind[side],m,last,score[side]-score[1-side],field);
  if(route){
   p=route.p;
   if(route.gap<24&&route.pressure&&ap.pos!=='GOL'&&ability(ap,'dribble')>58&&Math.random()<.32){type='dribble';p=ap;}
  }
 }
 let other=type==='save'?ps[1-side].find(x=>x.pos==='GOL'):weighted(active[1-side].filter(x=>x.pos!=='GOL'),x=>(SECTOR(x.pos)==='ZAG'?5:SECTOR(x.pos)==='MEI'?2:1)*qualityWeight(x,'defend')*(['yellow','red','foul'].includes(type)&&stat(x.id).yellow?.45:1));
 if(type==='offside'){p=weighted(active[side].filter(x=>SECTOR(x.pos)==='ATA'||SECTOR(x.pos)==='MEI'),x=>(SECTOR(x.pos)==='ATA'?5:1)*qualityWeight(x,'pace'))||p;if(ap.id===p.id)ap=weighted(active[side].filter(x=>x.id!==p.id),x=>qualityWeight(x,'pass'));}if(restartInfo?.kind==='throw'){const lastPlayer=active[restartInfo.lastTouchSide].find(x=>x.id===last?.player);restartInfo.lastTouch=lastPlayer?.id||other.id;}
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
  const power=x=>detailValue(x.detail,'str')*.52+detailValue(x.detail,'bal')*.48;
  const advantage=ability(p,'dribble')-ability(other,'defend')+.55*(power(p)-power(other));
  type=Math.random()<clamp((type==='dribble'?.69:.26)+advantage*.006+nerves(p)*.15,.1,.89)?'dribble':'tackle';
  if(type==='tackle'&&Math.random()<.29)loose=race({x:clamp(at(p,side).x+(side?-50:50),65,935),y:clamp(at(p,side).y+45,55,495)});
 }
 if(['goal','save','shot','block','post'].includes(type)){
  const from=at(p,side),goal={x:side?25:975,y:275},path=lane(from,goal,foes);
  const depth=depthOf(from),angle=Math.abs(from.y-275),open=path.gap>39;
  const gk=at(keeper,1-side);
  rush=open&&depth>675&&angle<119&&distance(gk,from)<315;
  const finish=ability(p,'finish'),read=ability(keeper,'keeper');
  const quality=clamp((depth-625)/370+(path.gap-50)/140-angle/320+(finish-read)/75+nerves(p)+(Math.abs(gk.y-275)-24)/220,-1,1);
  finishStyle=rush&&detailValue(p.detail,'curve')>52&&Math.random()<.5?'cavadinha':angle>105?'colocada':detailValue(p.detail,'pow')>finish?'forte':'rasteira';
  if(!opts.radar&&type==='goal'&&Math.random()<clamp(.102-quality*.10+(rush&&finishStyle!=='cavadinha'?.06:0),.02,.33))type=open?'save':'block';
  else if(!opts.radar&&type==='save'&&p.pos!=='ZAG'&&Math.random()<clamp(.051+quality*.045,.003,.09))type='goal';
  else if(type==='shot'&&choice==='shot'&&Math.random()<.48)type='save';
  if(type==='save'){
   other=keeper;
   if(!opts.radar&&Math.random()<clamp(.23+(finish-read)*.004+(finishStyle==='forte'?.1:0),.08,.48))
    loose=race({x:side?180:820,y:275+(from.y>275?-1:1)*(62+Math.random()*64)});
  }else if(type==='block')other=nearestTo(from);
  
 }
 const directFreeKick=deliveryKind==='freeKick'&&
  Math.abs(last.target.y-50)<=24&&Math.abs(last.target.x-side*100)>=67&&Math.abs(last.target.x-side*100)<=84&&Math.random()<.55;
 if(directFreeKick){
  const skill=x=>avg(['curve','lng','pow'].map(k=>detailValue(x.detail,k)));
  p=weighted(active[side].filter(x=>x.pos!=='GOL'),x=>Math.exp((skill(x)-55)/10));
  ap=p;
  const keeper=active[1-side].find(x=>x.pos==='GOL'),distance=Math.abs(last.target.x-(1-side)*100);
  const chance=clamp(.092+(skill(p)-ability(keeper,'keeper'))*.0016+(24-distance)*.002-.0006*Math.abs(last.target.y-50),.035,.15);
  const roll=Math.random();
  type=roll<chance?'goal':roll<chance+.27?'save':roll<chance+.50?'block':'shot';
  if(type==='save')other=keeper;
 }else if(deliveryKind){
  const out=active[side].filter(x=>x.pos!=='GOL'),ownKeeper=active[side].find(x=>x.pos==='GOL'),keeperForward=deliveryKind==='corner'&&m>=Math.max(88,end-2)&&score[side]+1===score[1-side]&&!!ownKeeper&&Math.random()<.45,air=x=>avg([detailValue(x.detail,'jump'),detailValue(x.detail,'str'),detailValue(x.detail,'att'),ability(x,'finish')]);
  ap=weighted(out,x=>(['PE','PD','ME','MD','LD','LE','MEI','MC'].includes(x.pos)?3:1)*Math.exp((detailValue(x.detail,'cross')-65)/17));
  if(deliveryKind==='cross'&&carrier)ap=carrier;
  const aerialCandidates=[...out.filter(x=>x.id!==ap.id),...(keeperForward?[ownKeeper]:[])];p=weighted(aerialCandidates,x=>(x.pos==='GOL'?.65:SECTOR(x.pos)==='ATA'?3.7:SECTOR(x.pos)==='ZAG'?(deliveryKind==='corner'||deliveryKind==='freeKick'?3.4:.45):2.8)*Math.exp((air(x)-65)/19)*(deliveryKind==='cross'?Math.exp((depthOf(at(x,side))-700)/150):1));
  const marker=weighted(active[1-side].filter(x=>x.pos!=='GOL'),x=>(SECTOR(x.pos)==='ZAG'?4:1)*Math.exp((detailValue(x.detail,'jump')+ability(x,'defend')-130)/35));
  const keeper=active[1-side].find(x=>x.pos==='GOL'),duel=air(p)-(detailValue(marker.detail,'jump')+ability(marker,'defend'))/2,quality=detailValue(ap.detail,'cross');
  const goalChance=clamp((p.pos==='GOL'?.022:deliveryKind==='freeKick'?.095:.059)+duel*.0015+(quality-65)*.0008,.012,p.pos==='GOL'?.045:.15),win=clamp((deliveryKind==='freeKick'?.72:.48)+duel*.006+(quality-65)*.003,.24,.78),roll=Math.random();
  type=roll<goalChance?'goal':roll<goalChance+win*.36?'save':roll<goalChance+win*.71?'shot':'clearance';
  other=type==='save'?keeper:marker;delivery={routine:deliveryKind==='cross'?null:Math.random()<.5?'near':'far',kind:deliveryKind,taker:ap.id,receiver:p.id,marker:marker.id,outcome:type,keeperForward:keeperForward?ownKeeper.id:null};if(restartInfo?.kind==='corner')restartInfo.lastTouch=marker.id;
 }
 if(ap.id===p.id&&!directFreeKick)ap=own.find(x=>x.id!==p.id&&x.pos!=='GOL');
 const dir=side===0?1:-1,fx=x=>side===0?x:100-x;const isAttack=['goal','shot','save','post','var','corner'].includes(type);const y=clamp(50+(Math.random()-.5)*(isAttack?56:86),8,92);const restart=!lastEvent||lastEvent.type==='goal'||lastEvent.type==='var';const previous=lastEvent?.target;const from=restart?{x:50,y:50}:previous?{x:clamp(previous.x,6,94),y:clamp(previous.y,6,94)}:{x:fx(30+Math.random()*20),y:50};const progress=side===0?from.x:100-from.x;const to={x:fx(isAttack?clamp(Math.max(progress+10,68+Math.random()*18),65,92):clamp(progress+(Math.random()<.24?-10:8+Math.random()*17),8,90)),y:clamp(from.y+(Math.random()-.5)*42,8,92)};let target={x:clamp(to.x+dir*(type==='tackle'?-3:3+Math.random()*4),4,96),y:clamp(to.y+(Math.random()-.5)*8,5,95)};let assist=null,card=null,penaltyKick=false,penaltyPlan=null;let text='';const name=p.name,cl=ts[side].name,opp=ts[1-side].name; if(type==='penalty'){penaltyKick=true;stat(other.id).fouls++;const keeper=active[1-side].find(x=>x.pos==='GOL');
 penaltyPlan={...penaltyFlight(clamp(.75+(ability(p,'finish')-ability(keeper,'keeper'))*.006+nerves(p)*.14,.55,.88)),offender:other.id};
 type=penaltyPlan.outcome==='wide'?'penaltyMiss':penaltyPlan.outcome;
 if(type==='save')other=keeper;}
 const counter=!!transition&&side!==lastEvent.side&&!restartInfo&&!delivery&&!penaltyKick;
 const challenged=!!opts.radar&&['goal','shot','save','post','block'].includes(type)&&!penaltyKick;
 const setupPass=!directFreeKick&&!penaltyKick&&(!!delivery||((type==='goal'||challenged&&type==='save')&&Math.random()<.81));
 let contactRead;
 if(challenged){
  const draft={minute:m,formations,side,mind,counter,type,delivery,player:p.id,passer:ap.id,other:other?.id,from,to,target,assist:setupPass?ap.id:null,finishStyle,directFreeKick,restartInfo};
  opts.radar.advance(draft,(pose,play)=>{
   const point=pose.ball,def=defenders.map(x=>pose.players[x.id]),gloves=pose.players[keeper.id];
   const centre={x:side?25:975,y:275},corridor=lane(point,centre,def);
   const marker=defenders.reduce((a,b)=>distance(pose.players[a.id],point)<distance(pose.players[b.id],point)?a:b);
   const gap=distance(pose.players[marker.id],point),range=distance(point,centre);
   const read=ability(keeper,'keeper')+belief(keeper)*5,finish=ability(p,'finish')+belief(p)*5;
   const clean=corridor.gap>30,wide=Math.abs(point.y-275);
   rush=!delivery&&!directFreeKick&&clean&&range<235&&wide<112&&distance(gloves,point)<205&&range>76;
   const quality=clamp((208-range)/215+(corridor.gap-42)/140+(gap-58)/245-wide/320+(finish-read)/87+nerves(p)+(Math.abs(gloves.y-275)-23)/180-(rush?.17:0),-1,1);
   const before=type,roll=Math.random();
   if(!delivery&&!directFreeKick){
    finishStyle=rush&&detailValue(p.detail,'curve')+belief(p)*6>53&&Math.random()<.43?'cavadinha':wide>94?'colocada':detailValue(p.detail,'pow')>finish?'forte':'rasteira';
   }
   if(type==='goal'&&roll<clamp(.12-quality*.108+(rush&&finishStyle!=='cavadinha'?.045:0),.012,.32))type=clean||delivery?'save':'block';
   else if(type==='save'&&(p.pos!=='ZAG'||delivery||directFreeKick)&&roll<clamp(.046+quality*.053,.003,.108))type='goal';
   else if(type==='shot'&&quality>.12&&roll<.14*quality)type='save';
   else if(type==='shot'&&!delivery&&!clean&&roll<.18)type='block';
   if(type==='save'){
    other=keeper;
    if(!delivery&&!directFreeKick&&Math.random()<clamp(.20+(finish-read)*.004+(finishStyle==='forte'?.1:0)+Math.max(0,quality)*.1,.08,.46)){
     // Parry towards the wing where the closest defender has the biggest head start.
     const nearest=(list,v)=>Math.min(...list.filter(x=>x.pos!=='GOL').map(x=>distance(pose.players[x.id],v)));
     const zones=[-1,1].flatMap(sign=>[95,155].map(offset=>({x:side?166:834,y:275+sign*offset})));
     const safe=v=>nearest(own,v)-nearest(defenders,v)-distance(gloves,v)*.09;
     const dest=zones.sort((a,b)=>safe(b)-safe(a))[0];
     loose=race(dest,pose.players);
    }
   }else if(type==='block')other=marker;
   if(delivery)delivery.outcome=type;
   contactRead={x:point.x,y:point.y,gap:Math.round(gap),quality:+quality.toFixed(3),before};
   Object.assign(play,{type,finishStyle,rush,other:other?.id,loose});
  });
 }
 if(type==='goal'){score[side]++;stat(p.id).g++;stat(p.id).shots++;if(setupPass){assist=ap.id;stat(ap.id).a++;}target={x:side===0?98:2,y:46+Math.random()*8};text=SECTOR(p.pos)==='GOL'?`INACREDITÁVEL! ${name}, do ${cl}, sobe de cabeça nos acréscimos e marca!`:`GOOOOL DO ${cl}! ${name} ${penaltyKick?'converte o pênalti':'balança a rede'}!${assist?' Assistência de '+ap.name+'.':''}`;}
 else if(type==='var'){target={x:side===0?98:2,y:47};stat(p.id).shots++;text=`${name}, do ${cl}, chega a marcar, mas o VAR anula o lance!`;}else if(type==='post'){target={x:side===0?97:3,y:57};stat(p.id).shots++;text=`NA TRAVE! ${name}, do ${cl}, quase marca.`;}else if(type==='save'){target={x:side===0?94:6,y:50};stat(p.id).shots++;if(other)stat(other.id).saves++;text=`DEFESAÇA! ${other?.name||'O goleiro'}, do ${opp}, impede o chute de ${name}.`;}else if(type==='shot'){target={x:side===0?99:1,y:25+Math.random()*50};stat(p.id).shots++;text=`${name}, do ${cl}, finaliza, mas a bola sai pela linha de fundo.`;}else if(type==='clearance'){if(other)stat(other.id).key++;text=`${other.name}, do ${opp}, afasta a bola pelo alto antes da finalização de ${name}.`;}else if(type==='tackle'){text=`${other?.name||'A defesa'}, do ${opp}, faz o corte sobre ${name}.`;if(other)stat(other.id).key++;}else if(type==='aura'){stat(p.id).aura++;text=`AURA ATIVADA! ${name}, do ${cl} • ${p.aura}.`;}else if(type==='corner'){target={x:side===0?96:4,y:y<50?4:96};text=`Escanteio para ${cl}; ${name} força o desvio.`;}else if(['foul','yellow','red'].includes(type)){const offender=stat(other.id);offender.fouls++;if(type==='yellow'){offender.yellow++;card='yellow';if(offender.yellow>=2&&dismissed[1-side]<2){type='red';card='secondYellow';}else if(offender.yellow>=2){offender.yellow--;type='foul';card=null;}}if(type==='red'){offender.red=1;offender.minutes=m;dismissed[1-side]++;active[1-side]=active[1-side].filter(x=>x.id!==other.id);card=card||'red';}text=type==='red'?`🟥 ${other.name} expulso ${card==='secondYellow'?'pelo segundo amarelo':'com vermelho direto'}! ${opp} joga com ${active[1-side].length}.`:type==='yellow'?`🟨 ${other.name}, do ${opp}, recebe cartão amarelo por falta em ${name}.`:`Falta de ${other.name}, do ${opp}, em ${name}. Tiro livre para ${cl}.`;target={...to,x:fx(Math.min(79,fx(to.x)))};}else if(type==='penaltyMiss'){stat(p.id).shots++;target={x:side===0?99:1,y:34};text=`PÊNALTI! ${name}, do ${cl}, desperdiça a cobrança!`;}else if(type==='offside'){text=`Impedimento de ${name}, do ${cl}. O assistente levanta a bandeira.`;target={...to};}else if(type==='throw'){target={x:to.x,y:to.y<50?2:98};text=`${active[1-side].find(x=>x.id===restartInfo?.lastTouch)?.name||opp} toca por último. Arremesso lateral para ${cl}.`;}else if(type==='goalkick'){target={x:side===0?8:92,y:50};text=`Tiro de meta para ${cl}, após finalização para fora do ${opp}.`;}else if(type==='injury'){stat(p.id).knocks++;text=`${name}, do ${cl}, recebe atendimento após um choque com ${other.name}, do ${opp}. O atleta retorna ao campo.`;}else if(type==='cross'){target={x:fx(78+Math.random()*10),y:34+Math.random()*32};text=`${name}, do ${cl}, cruza para a área. A defesa acompanha a jogada.`;}else if(type==='dribble'){text=`${name}, do ${cl}, parte para cima da marcação e tenta o drible.`;}else if(type==='block'){stat(p.id).shots++;if(other)stat(other.id).key++;text=`${other?.name||'A defesa'}, do ${opp}, bloqueia a finalização de ${name}.`;}else if(restartInfo?.kind==='indirect'||restartInfo?.kind==='shortFreeKick'){text=`${restartInfo.kind==='indirect'?'Tiro livre indireto após impedimento':'Tiro livre após falta'} para ${cl}. ${ap.name} toca para ${name}.`;}else if(type==='pass'){if(Math.random()<clamp(passError(ap,route?.pressure,route?.dist||150)+.09*(route?.risk||0)+(route?.gap<22?.13:route?.gap>55?-.055:0),.025,.5)){type='passMiss';text=`${ap.name}, do ${cl}, erra o passe para ${name}. A bola fica em disputa.`;}else text=route?.intent==='switch'?ap.name+' inverte o jogo e encontra '+name+' do outro lado.':route?.intent==='reset'?ap.name+' volta em '+name+' para manter a posse.':route?.intent==='run'?ap.name+' aciona a corrida de '+name+' em profundidade.':route?.intent==='escape'?ap.name+' escapa da pressão com um toque para '+name+'.':cl+': '+ap.name+' encontra '+name+' com um passe preciso.';}else{text=`${cl} trabalha a posse. ${name} conduz a bola.`;}
 if(delivery){const origin=delivery.kind==='corner'?'Escanteio':delivery.kind==='freeKick'?'Cobrança de falta':'Cruzamento';const prefix=(delivery.kind==='corner'?`${active[1-side].find(x=>x.id===restartInfo?.lastTouch)?.name||'A defesa'}, do ${opp}, desvia pela linha de fundo. `:'')+`${origin} de ${ap.name}, do ${cl}, para a área. `;text=prefix+(type==='goal'?`GOOOOL! ${p.pos==='GOL'?'O goleiro ':''}${name} marca de cabeça! Assistência de ${ap.name}.`:type==='save'?`${name} cabeceia; ${other.name}, do ${opp}, defende!`:type==='shot'?`${name} cabeceia para fora.`:`${other.name}, do ${opp}, afasta de cabeça.`);}if(m===45)text+=' • Apita o árbitro: intervalo.';
 if(directFreeKick)text=type==='goal'?`GOOOOL DE FALTA! ${name}, do ${cl}, bate direto e marca!`:'Falta direta de '+name+'. '+text;
 if(penaltyPlan){
  target.y=(penaltyPlan.aimY-25)/5;
  if(type==='save')text='PÊNALTI! '+other.name+' defende a cobrança de '+name+'!';
 }
 if(field&&['foul','yellow','red'].includes(type)){
  const spot=at(p,side);
  const foulDepth=clamp(depthOf(spot)/10+5,8,81);
  target={x:side?100-foulDepth:foulDepth,y:clamp((spot.y-25)/5,8,92)};
 }
 if(loose){
  target={x:loose.point.x/10,y:(loose.point.y-25)/5};
  if(type==='save')text=other.name+' espalma a finalização de '+name+'!';
  text+=' '+loose.name+' fica com a sobra.';
 }
 if(counter)text='Contra-ataque! '+text;
 if(changes.length)text=changes.join('. ')+'. '+text;
 if(type==='goal'){learn(p,.32);learn(keeper,-.14);if(assist)learn(ap,.18)}
 else if(type==='save'){learn(p,-.06);learn(keeper,.18)}
 else if(['penaltyMiss','passMiss','shot','red'].includes(type))learn(p,type==='penaltyMiss'?-.28:-.08);
 else if(['pass','dribble'].includes(type))learn(p,.045);
 if(loose)learn(active[loose.side].find(x=>x.id===loose.id),.09);
 lastEvent={minute:m,formations,contactRead,setupPass,choice,finishStyle,rush,loose,intent:type==="pass"?route?.intent:undefined,mind,shifts,counter,type,side,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,dismissed:active.flatMap((a,i)=>ps[i].filter(x=>!a.some(y=>y.id===x.id)).map(x=>x.id)),player:p.id,name,passer:ap.id,passerName:ap.name,assist,assistName:assist?ap.name:null,other:other?.id||null,from,to,target,text:text.replace(/\.{2}(?=\s|$)/g,'.'),score:[...score]};ev.push(lastEvent);if(!challenged)opts.radar?.advance(lastEvent);}
 const {pen,penalties}=score[0]===score[1]&&!opts.draw?shootout(active,drama,Math.random,belief):{pen:null,penalties:[]};
 for(const p of stats){const i=ts.findIndex(t=>t.id===p.team);const win=score[i]>score[1-i]||(pen&&pen[i]>pen[1-i]);const clean=score[1-i]===0&&['GOL','ZAG'].includes(SECTOR(p.pos));p.rating=+clamp(p.rating+(ability(ps[i].find(x=>x.id===p.id),'dribble')-65)*.009+p.g*1.12+p.a*.72+p.aura*.35+p.saves*.23+p.key*.14-p.yellow*.18-p.red*1.1-p.knocks*.12+(win?.4:0)+(clean?.45:0)-(!win&&score[i]<score[1-i]?.18:0),3,10).toFixed(1);p.influence=Math.round(p.rating+p.g*8+p.a*5+p.aura*3+p.saves*2+p.key+(win?3:0));}
 const mvp=[...stats].sort((a,b)=>b.influence-a.influence||b.rating-a.rating)[0];return {id:opts.id||uid(),final:!!opts.final&&!/Superior|Repescagem/i.test(opts.stage||""),stage:opts.stage||'Amistoso',edition:opts.edition,teams:ts.map(t=>t.id),teamSnapshot:ts.map(t=>({id:t.id,name:t.name,formation:t.formation,creator:t.creator,color:t.color,bg:t.bg,groundName:venue(t).name})),score,pen,penalties,events:ev,added,end,stats,mvp,drama,date:new Date().toISOString()};}
function aggregate(t){const result={};for(const g of t?.games||[]){for(const p of g.result?.stats||[]){const a=result[p.id]||{id:p.id,name:p.name,team:p.team,pos:p.pos,j:0,g:0,a:0,aura:0,sum:0,influence:0};a.j++;a.g+=p.g;a.a+=p.a;a.aura+=p.aura;a.sum+=p.rating;a.influence+=p.influence;result[p.id]=a;}}return Object.values(result).map(a=>({...a,rating:a.sum/a.j})).sort((a,b)=>b.influence-a.influence);}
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
  const format=cancelled?.format||(rows.has('GF')?'double':'ten')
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
 return {...data,teams,history:[{evaluation:evaluation.summary,edition:data.edition,date:historical?(final?.date?new Date(final.date).toLocaleDateString('pt-BR'):'Arquivo'):new Date().toLocaleDateString('pt-BR'),champion:ct.name,championId:champ,unbeaten:t.games.filter(g=>g.result.teams.includes(champ)).every(({result:r})=>r.score[r.teams.indexOf(champ)]>=r.score[1-r.teams.indexOf(champ)]),creator:ct.creator,runner:teamOf(data.teams,runner)?.name||'—',bronze:teamOf(data.teams,bronze)?.name||'—',star:top?`${top.name} (${top.influence} pts)`:'—',mvp:final?.mvp?`${final.mvp.name} (${final.mvp.influence} pts)`:'Não se aplica (liga)',campaign},...data.history]};}

// The same timeline drives the scores, narration, player movement, pass trajectory and penalty animation.
function PitchBase({children}){return <svg viewBox="0 0 1000 550" className="block w-full" role="img" aria-label="Gramado tático animado"><defs><linearGradient id="grass" x2="1" y2="1"><stop stopColor="#356c2d"/><stop offset="1" stopColor="#1b4e2b"/></linearGradient></defs><rect width="1000" height="550" rx="8" fill="url(#grass)"/>{Array.from({length:10},(_,i)=><rect key={i} x={20+i*96} y="18" width="96" height="514" fill={i%2?'#ffffff':'#000000'} opacity={i%2?.045:.055}/>)}<g stroke="#e9f6dd" strokeWidth="2.5" opacity=".65" fill="none"><rect x="25" y="20" width="950" height="510" rx="2"/><path d="M500 20V530"/><circle cx="500" cy="275" r="71"/><path d="M25 120H170V430H25M975 120H830V430H975M25 210H80V340H25M975 210H920V340H975M25 230H7V320H25M975 230H993V320H975M170 221a72 72 0 0 1 0 108M830 221a72 72 0 0 0 0 108"/><path d="M25 36a16 16 0 0 0 16-16M959 20a16 16 0 0 0 16 16M25 514a16 16 0 0 1 16 16M959 530a16 16 0 0 1 16-16"/><circle cx="500" cy="275" r="3" fill="white"/><circle cx="124" cy="275" r="3" fill="white"/><circle cx="876" cy="275" r="3" fill="white"/></g>{children}</svg>}
const screenPos=p=>({x:25+p.x*9.5,y:20+p.y*5.1});
const LIVE_PHASE_MS=[1500,1250,850,800];
const LIVE_MINUTE_MS=LIVE_PHASE_MS.reduce((a,b)=>a+b,0);
function pitchClock(seconds){const t=Math.max(0,Math.floor(seconds+1e-6)),n=t>5400?t-5400:t;return (t>5400?'90+':'')+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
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
 const specs=[home,away].flatMap((t,i)=>Object.values(fieldPositions(t)).map((z,j)=>({id:z.player.id,p:z.player,i,j,slot:z.slot,base:screenPos({x:i===0?z.x*.78:100-z.x*.78,y:z.y})})));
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
 function shape(b,side,focus,k,overrides={},restart=false){
  const ps=clone(state.players),d=dir(side),progress=clamp(attackDepth(b.x,side)/1000,0,1),outfield=active().filter(z=>z.p.pos!=='GOL');
  const rank=arr=>[...arr].filter(z=>z.id!==focus&&z.p.pos!=='GOL').sort((a,b2)=>radarDistance(state.players[a.id],b)-radarDistance(state.players[b2.id],b));
  const breaking=side===counterSide&&!restart,intent=breaking?1:currentMind[side],block=currentMind[1-side];
  const line=clamp(253+(500-attackDepth(b.x,side))*.32+block*34-(breaking?60:0),106,410);
  const counterPress=breaking&&progress<.68&&block>=0;
  const press=rank(team(1-side)).sort((u,v)=>{
   const cost=z=>radarDistance(state.players[z.id],b)/(55+.45*ability(z.p,'pace'))+(100-ability(z.p,'defend'))*.004+(SECTOR(z.slot)==='ZAG'&&progress<.65?.35:0);
   return cost(u)-cost(v);
  }).filter(z=>Math.abs(z.base.x-b.x)<225+block*35+(counterPress?65:0)&&radarDistance(state.players[z.id],b)<240+block*30+(counterPress?55:0)).slice(0,block<0&&progress<.6?1:2);
  const support=rank(team(side)).filter(z=>SECTOR(z.slot||z.p.pos)!=='ZAG'&&Math.abs(z.base.x-b.x)<285&&radarDistance(state.players[z.id],b)<300).slice(0,2);
  const pair=progress>.5&&!restart?rank(team(side)).filter(z=>SECTOR(z.slot||z.p.pos)==='ATA').slice(0,2):[];
  const supportTargets=[];
  const nearby=team(1-side).map(q=>state.players[q.id]);
  const flank=b.y<275?-1:1,fullbacks=team(side).filter(z=>['LD','LE'].includes(z.slot||z.p.pos)),overlap=progress>.49&&progress<.9&&Math.floor(k/4)%(intent>0?3:intent<0?9:5)===2?fullbacks.sort((a,b2)=>Math.abs(a.base.y-b.y)-Math.abs(b2.base.y-b.y))[0]:null;
  // Assign distinct opponents to defenders, prioritizing attackers and proximity to their zone.
  const marks={};for(const i of [0,1]){const used=new Set();const defending=team(i).filter(z=>z.p.pos!=='GOL'&&z.id!==press[0]?.id&&z.id!==press[1]?.id&&(i!==side||SECTOR(z.slot||z.p.pos)==='ZAG'));defending.sort((a,b2)=>attackDepth(a.base.x,i)-attackDepth(b2.base.x,i));for(const z of defending){const role=SECTOR(z.slot||z.p.pos),v=state.players[z.id],candidates=team(1-i).filter(q=>q.p.pos!=='GOL'&&!used.has(q.id)).map(q=>({q,p:state.players[q.id]})).filter(({p})=>Math.abs(p.x-z.base.x)<(role==='ZAG'?180:230)&&radarDistance(v,p)<(role==='ZAG'?210:255)).sort((a,b2)=>radarDistance(v,a.p)-radarDistance(v,b2.p)+(SECTOR(a.q.slot||a.q.p.pos)==='ATA'?-25:0)-(SECTOR(b2.q.slot||b2.q.p.pos)==='ATA'?-25:0));if(candidates[0]){marks[z.id]=candidates[0].q;used.add(candidates[0].q.id);}}}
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
    const lead=clamp((b.y-state.ball.y)*reading*.10,-9,9);
    y=clamp(275+(b.y-275)*angle+lead,231,319);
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
     const offset=si===0?28+ability(z.p,"pace")*.57+intent*18:-54;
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
   let x=z.i===0?depth:1000-depth;
   if(marks[z.id]&&role!=='GOL'&&z.id!==overlap?.id){const q=state.players[marks[z.id].id],mx=q.x-own*30,my=q.y;const mix=clamp((role==='ZAG'?.58:.42)+(ability(z.p,'defend')-65)*.003,.30,.68);x=lerpRadar(x,mx,mix);y=lerpRadar(y,my,mix);if(role==='ZAG')x=z.i===0?clamp(x,90,445):clamp(x,555,910);}
   if(pi>=0){
    const anticipation=clamp((ability(z.p,'defend')-40)/55,0,1);
    if(pi===0){x=b.x+d*((counterPress?36:44)-16*anticipation);y=b.y+Math.sign(v.y-b.y||1)*17;}
    else{
     const threat=team(side).filter(q=>q.id!==focus&&q.p.pos!=='GOL'&&(state.players[q.id].x-b.x)*d>35).map(q=>{
      const dest=state.players[q.id],open=lane(b,dest,nearby);
      const danger=attackDepth(dest.x,side)*.26-Math.abs(dest.y-275)*.28+open.space*.42+ability(q.p,'finish')*.7-radarDistance(dest,b)*.34;
      return {id:q.id,danger};
     }).sort((a,c)=>c.danger-a.danger)[0];
     const target=threat?state.players[threat.id]:{x:b.x+d*180,y:275};
     x=b.x+d*clamp((target.x-b.x)*d*.56,78,155);y=lerpRadar(b.y,target.y,.55);
    }
    limit=83+anticipation*23;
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
    const fatigue=Math.max(0,k/4-55)/45*(1-clamp((z.p.fitness??90)/120,.35,.9));
    limit*=clamp(.77+ability(z.p,'pace')*.0036-fatigue*.32,.72,1.14);
   }
   if(!restart&&duelPreview&&side===duelPreview.side&&z.id===duelPreview.opponent){const at=focus===duelPreview.victim?b:state.players[duelPreview.victim],dx=v.x-at.x,dy=v.y-at.y,dist=Math.max(1,Math.hypot(dx,dy));x=at.x+dx/dist*55;y=at.y+dy/dist*55;limit=145;}
   if(restart){x=z.i===0?Math.min(z.base.x,465):Math.max(z.base.x,535);y=z.base.y;if(z.i!==side&&radarDistance({x,y},{x:500,y:275})<95)y=y<275?175:375;limit=650;}
   // One runner draws the line towards the wing while the other attacks the far channel.
   if(pair.length===2&&attacking&&pair.includes(z)&&!overrides[z.id]){
    const lead=z===pair[0],laneY=275+flank*(lead?115:-85);
    const aim=bound(b.x+d*(lead?64:126),laneY);
    if(lane(b,aim,nearby).space>40){
     x=lerpRadar(x,aim.x,.46);y=lerpRadar(y,laneY,.56);
    }
   }
   const g=bound(x,y),dist=radarDistance(v,g);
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
    x=lerpRadar(x,tx,.48);y=lerpRadar(y,ty,.48);
   }
   if(!restart&&!duelPreview&&z.id!==focus&&role!=='GOL'&&!overrides[z.id]){
    const prior=listTail?.[z.id];
    if(prior&&dist>1){
     const dx=v.x-prior.x,dy=v.y-prior.y,speed=Math.hypot(dx,dy);
     const align=((g.x-v.x)*dx+(g.y-v.y)*dy)/(Math.max(1,speed)*dist);
     limit*=1-.32*clamp(-align,0,1)*clamp(speed/55,0,1);
     if(dist<45)limit=Math.min(limit,dist*.78);
    }
   }
   // Keep the block compact between touches. Preserve planned contacts and restarts.
   if(!restart&&z.id!==focus&&!overrides[z.id]&&z.id!==duelPreview?.opponent){
    limit*=role==='GOL'?.30:.135;
    limit=Math.min(limit,dist*.42);
   }
   const t=dist>limit?limit/dist:1;ps[z.id]={x:lerpRadar(v.x,g.x,t),y:lerpRadar(v.y,g.y,t)};
  }
  for(const [id,v] of Object.entries(overrides))if(ps[id])ps[id]=bound(v.x,v.y);
  return spreadRadar(ps,active().map(z=>z.id),sides,Object.keys(overrides),49,8);
 }
 function add(list,players,ball,owner,label,kind,min=350,keepPositions=false){
  const ids=active().map(z=>z.id);if(!keepPositions)spreadRadar(players,ids,sides,[owner],49,12);const start={players:clone(state.players),ball:{...state.ball},owner:state.owner},end={players,ball:{...ball},owner};
  let move=0;for(const z of active())move=Math.max(move,radarDistance(start.players[z.id],players[z.id]));
  const distance=radarDistance(start.ball,ball),duration=Math.max(min,move/.10,distance/(kind==='carry'?.135:kind==='reset'?.48:.52));
  list.push({start,end,duration,label,kind,ids});listTail=kind==="reset"?null:state.players;state=end;
 }
 function phase(list,min){const sum=list.reduce((n,f)=>n+f.duration,0),duration=Math.max(min,Math.ceil(sum));list[list.length-1].duration+=duration-sum;frames.push({segments:list,duration});}
 function carry(list,side,id,b,label,k,min=350){const ps=shape(b,side,id,k,{[id]:contact(b,id)});add(list,ps,foot(id,ps),id,label,'carry',min);}
 function pass(list,side,id,b,label,k,min=450,kind='pass'){
  if(state.owner===id){carry(list,side,id,state.ball,'Domínio • '+byId[id].p.name,k,min);return;}
  const receiver=state.players[id];
  if(kind==='pass'&&byId[state.owner]&&byId[id].p.pos!=='GOL'){
   const skill=ability(byId[state.owner].p,'pass'),pace=ability(byId[id].p,'pace');
   const foes=team(1-side).map(z=>({...state.players[z.id],speed:55+.68*ability(z.p,'pace'),read:ability(z.p,'defend')}));
   const line=foes.map(v=>attackDepth(v.x,side)).sort((a,b)=>b-a)[1]??950;
   const maxDepth=Math.max(500,line,attackDepth(state.ball.x,side));
   const options=[b,...[-1,0,1].map(i=>bound(receiver.x+dir(side)*(i?10:24),receiver.y+22*i)),receiver];
   let best=-Infinity;
   for(const q of options){
    const gain=(q.x-receiver.x)*dir(side);
    if(gain>0&&attackDepth(q.x,side)>maxDepth)continue;
    const open=lane(state.ball,q,foes);
    const score=open.space*.32+Math.min(60,open.gap)*.46+gain*pace*.006-interceptionRisk(state.ball,q,foes,skill)*52;
    if(score>best){b=q;best=score;}
   }
  }
  const dx=b.x-receiver.x,dy=b.y-receiver.y,dist=Math.hypot(dx,dy),lead=Math.min(kind==="pass"?24:18,dist),ratio=dist?lead/dist:0;
  const receive=bound(receiver.x+dx*ratio,receiver.y+dy*ratio),point=radarFoot(receive,side),ps=shape(point,side,id,k,{[id]:receive});
  const passer=state.owner&&byId[state.owner];if(passer&&passer.id!==id){const v=state.players[passer.id];ps[passer.id]=bound(v.x+dir(side)*9,v.y+clamp(receive.y-v.y,-9,9));}
  const text=(kind==='cross'?'Cruzamento de ':'Passe de ')+(passer?.p.name||'')+' para '+byId[id].p.name;
  add(list,ps,point,id,text+' • '+(side===0?home.name:away.name),kind,min);
 }
 function forward(list,side,id,depth,y,k){const d=dir(side);let n=0;while(attackDepth(state.ball.x,side)<depth-12&&n<8){const p=state.ball,dep=attackDepth(p.x,side);carry(list,side,id,bound(p.x+d*Math.min(118,depth-dep),p.y+clamp(y-p.y,-90,90)),'Avanço de '+byId[id].p.name+' • '+(side===0?home.name:away.name),k+n*.17,500);n++;}if(Math.abs(state.ball.y-y)>30){const p=state.ball;carry(list,side,id,bound(p.x,p.y+clamp(y-p.y,-110,110)),'Condução • '+byId[id].p.name,k+1,500);}}
 function receiveFrom(list,side,id,k,direct=false){if(state.owner===id)return;const d=dir(side),seen=new Set([state.owner,id]);if(!direct){for(let n=0;n<1;n++){const p=state.players[id],gap=radarDistance(state.ball,p);if(gap<410)break;const option=team(side).filter(z=>!seen.has(z.id)&&z.p.pos!=='GOL').map(z=>({z,v:state.players[z.id]})).filter(({v})=>radarDistance(v,state.ball)<310&&radarDistance(v,p)<gap-90).map(o=>{const free=lane(state.ball,o.v,team(1-side).map(q=>state.players[q.id]));return {...o,cost:radarDistance(o.v,p)-free.gap*.84-free.space*.56-ability(o.z.p,'pass')*.45};}).sort((a,b)=>a.cost-b.cost)[0];if(!option)break;seen.add(option.z.id);pass(list,side,option.z.id,bound(option.v.x+d*12,option.v.y),'Passe de apoio',k+n*.11,380);}}const p=state.players[id];pass(list,side,id,bound(p.x+d*15,p.y),'Passe',k+.4,420);}
 function deadBall(list,side,id,spot,label,k){const ps=shape(spot,side,id,k,{[id]:contact(spot,id)});add(list,ps,spot,id,label,'reset',850);}
 function missPass(list,side,id,k){const q=state.players[id],d=dir(side),from=byId[state.owner];const target=bound(q.x+d*55,q.y+(q.y<275?75:-75));const ps=shape(target,side,id,k);if(from)ps[from.id]={...state.players[from.id]};add(list,ps,target,null,'Passe errado de '+(from?.p.name||'')+' • bola em disputa','miss',650);}

 function acquire(list,side,id,k){if(state.owner&&state.owner!==id&&byId[state.owner]?.i===side&&!removed.has(state.owner)){receiveFrom(list,side,id,k);return;}const b={...state.ball},ps=shape(b,side,id,k,{[id]:contact(b,id)});if(state.owner&&state.owner!==id&&!removed.has(state.owner))ps[state.owner]={...state.players[state.owner]};add(list,ps,b,id,state.owner&&byId[state.owner]?.i!==side?'Recuperação • '+byId[id].p.name:'Domínio • '+byId[id].p.name,'contact',450);}
 function challenge(list,side,victim,opponent,type,k){const v=state.players[victim],o=state.players[opponent],dx=o.x-v.x,dy=o.y-v.y,angle=Math.hypot(dx,dy)>.01?Math.atan2(dy,dx):0,goal=bound(v.x+Math.cos(angle)*24,v.y+Math.sin(angle)*24),ps=shape(state.ball,side,victim,k,{[victim]:v,[opponent]:goal});const a=byId[victim].p.name,b=byId[opponent].p.name;add(list,ps,state.ball,victim,'Disputa entre '+a+' e '+b,'challenge',700);list.at(-1).challenge={victim,opponent,type,label:type==='injury'?'Choque entre '+a+' e '+b:type==='penalty'?'Falta na área de '+b+' sobre '+a:'Falta de '+b+' em '+a};duelPreview=null;}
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
   const end=bound(p.x+dir(side)*26,p.y+flank*12);
   const ps=shape(end,side,taker,k,{...targets,[taker]:contact(end,taker)});
   add(list,ps,foot(taker,ps),taker,'Avanço pela ponta • '+byId[taker].p.name,'carry',500);
   list.at(-1).positionReady={kind,targets,side,receiver,marker,runners:[receiver],markers:[marker]};
   return;
  }
  const attack=team(side).filter(z=>z.id!==taker&&z.p.pos!=='GOL'),defend=team(1-side).filter(z=>z.p.pos!=='GOL');
  const rank=z=>(SECTOR(z.slot||z.p.pos)==='ATA'?100:SECTOR(z.slot||z.p.pos)==='MEI'?60:kind==='corner'||kind==='freeKick'?75:0)+detailValue(z.p.detail,'jump')*.35;
  const runners=[byId[receiver],...(keeperForward&&keeperForward!==receiver?[byId[keeperForward]]:[]),...attack.filter(z=>z.id!==receiver).sort((a,b)=>rank(b)-rank(a))].slice(0,5);
  const zones=routine==='near'?[[882,212],[865,302],[865,392],[928,350],[931,154]]:[[883,339],[866,239],[866,149],[927,204],[927,404]],positions={[taker]:state.players[taker]},ready={};
  runners.forEach((z,j)=>{const [x,y]=zones[j];positions[z.id]=orient(x,flank<0?y:550-y);ready[z.id]=positions[z.id];});
  const marks=[byId[marker],...defend.filter(z=>z.id!==marker).sort((a,b)=>Number(SECTOR(b.slot||b.p.pos)==='ZAG')-Number(SECTOR(a.slot||a.p.pos)==='ZAG'))].slice(0,runners.length);
  marks.forEach((z,j)=>{if(!z)return;const [x,y]=zones[j];positions[z.id]=orient(Math.min(940,x+25),flank<0?y+8:542-y);ready[z.id]=positions[z.id];});
  const keeper=team(1-side).find(z=>z.p.pos==='GOL');if(keeper)positions[keeper.id]=orient(956,275);
  const ps=shape(p,side,taker,k,positions);add(list,ps,p,taker,kind==='corner'?'Escanteio • '+(keeperForward?'goleiro também vai à área':'atacantes e defensores entram na área'):'Cobrança de falta • jogadores se posicionam na área','hold',1000);
  list.at(-1).label+=routine==='near'?' • Desvio no primeiro pau':' • Infiltração no segundo pau';
  list.at(-1).positionReady={targets:ready,kind,side,receiver,marker,runners:runners.map(z=>z.id),markers:marks.map(z=>z.id)};
 }
 function aerial(list,side,e,k,resolve){
  const q=e.delivery,taker=q.taker,receiver=q.receiver,marker=q.marker,winner=e.type==='clearance'?marker:receiver,club=side===0?home.name:away.name;
  const ps=clone(state.players),point=foot(winner,ps);add(list,ps,point,winner,(q.kind==='corner'?'Escanteio cobrado por ':q.kind==='freeKick'?'Falta levantada por ':'Cruzamento de ')+byId[taker].p.name+' • '+club,'cross',750);
  list.at(-1).aerial={...q,side,winner};
  if(resolve){
   // Resolve the header from the actual end of the cross, then join both parts for replay.
   if(stream){
    const crossing=list.splice(0);
    phase(crossing,750);resolve(settle(),e);
    const lead=frames.pop();prepared--;e.crossFrame=lead;
   }else resolve(state,e);
  }
  const finish=clone(state.players),keeper=team(1-side).find(z=>z.p.pos==='GOL'),aim={x:side===0?988:12,y:275+(e.minute%3-1)*18};
  if(e.type==='clearance'){const target=bound(side===0?610:390,clamp(state.ball.y+(e.minute%2?100:-100),45,505));add(list,finish,target,null,'Corte da defesa • '+byId[marker].p.name+' • '+(side===0?away.name:home.name),'clear',750);}
  else if(e.type==='save'&&keeper){const saved={x:side===0?943:57,y:aim.y};finish[keeper.id]=contact(saved,keeper.id);add(list,finish,foot(keeper.id,finish),keeper.id,'Cabeceio de '+byId[receiver].p.name+' • defesa de '+keeper.p.name,'shot',750);}
  else{if(e.type==='shot')aim.y=e.minute%2?192:358;if(keeper)finish[keeper.id]=bound(side===0?951:49,aim.y+(e.minute%2?35:-35));add(list,finish,aim,null,'Cabeceio de '+byId[receiver].p.name,'shot',750);}
  list.at(-1).diver=keeper?.id;list.at(-1).header={player:winner,kind:q.kind,outcome:e.type};
  if(e.type==='save'&&keeper)add(list,clone(finish),foot(keeper.id,finish),keeper.id,keeper.p.name+' segura o cabeceio','hold',360,true);
 }
 function offsideSetup(list,side,passer,receiver,k,plan){
  const orient=(depth,y)=>bound(side===0?depth:1000-depth,y),p=state.ball;
  const defenders=team(1-side),keeper=defenders.find(z=>z.p.pos==='GOL'),out=defenders.filter(z=>z.p.pos!=='GOL');
  const runner=plan?attackDepth(plan.receiver.x*10,side):920,line=plan?plan.line*10:855,positions={[passer]:state.players[passer],[receiver]:orient(runner,plan?plan.receiver.y*5.1+20:230+(k%3)*45)},targets={[receiver]:positions[receiver]};
  if(keeper)positions[keeper.id]=orient(952,275);
  out.forEach(z=>{const v=state.players[z.id],depth=Math.min(line,attackDepth(v.x,side));positions[z.id]=orient(depth,v.y);targets[z.id]=positions[z.id];});
  const ps=shape(p,side,passer,k,positions);add(list,ps,p,passer,'Atacante se movimenta nas costas da defesa','hold',700);list.at(-1).positionReady={targets,kind:'offside',side,receiver,passer,runnerDepth:runner,lineDepth:line};
 }
 function restart(list,side,k){const b={x:500,y:275},id=pick(side,null,b).id,ps=shape(b,side,id,k,{[id]:contact(b,id)},true);add(list,ps,b,id,'Reposição no centro • '+(side===0?home.name:away.name),'reset',1500);}
 let shapeIds=[home.formation,away.formation];
 function advance(e,resolve){
  if(e.minute===46&&interval&&stream){settle();batch=[];stream=compile(batch)}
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
  if(e.minute===46&&interval){
   const id=pick(e.side,e.passer,{x:500,y:275}).id;
   listTail=null;state={players:Object.fromEntries(specs.map(z=>[z.id,{...z.base}])),ball:{x:500,y:275},owner:id};
   state.players=shape(state.ball,e.side,id,0,{[id]:contact(state.ball,id)},true);
  }
  const side=e.side,d=dir(side),k=e.minute*4,shot=['goal','save','shot','post','var','penaltyMiss','block'].includes(e.type),cross=e.type==='cross',actor=pick(side,e.player,state.ball),passer=pick(side,e.passer,state.ball),first=state.owner&&byId[state.owner]?.i===side&&!removed.has(state.owner)?byId[state.owner]:pick(side,null,state.ball);
  const delivery=e.delivery,offside=e.type==='offside',physical=['foul','yellow','red','injury'].includes(e.type),duelOpponent=e.penaltyPlan?.offender||((physical||e.penaltyKick)&&byId[e.other]&&!removed.has(e.other)?e.other:null);duelPreview=duelOpponent?{side,victim:actor.id,opponent:duelOpponent}:null;
  const a=[],club=side===0?home.name:away.name;
  if(['freeKick','indirect','shortFreeKick'].includes(e.restartInfo?.kind)){const p=state.ball;deadBall(a,side,delivery?.taker||passer.id,p,(e.restartInfo.kind==='indirect'?'Tiro livre indireto':'Tiro livre')+' para '+club,k);}
  else if(e.restartInfo?.kind==='goalkick'&&e.restartInfo.alreadyOut){const keeper=team(side).find(z=>z.p.pos==='GOL')||actor;deadBall(a,side,keeper.id,{x:side===0?70:930,y:275},'Tiro de meta para '+club,k);}
  else if(e.restartInfo?.kind==='throw'){const touch=pick(e.restartInfo.lastTouchSide,e.restartInfo.lastTouch,state.ball);if(state.owner!==touch.id)acquire(a,e.restartInfo.lastTouchSide,touch.id,k);else carry(a,e.restartInfo.lastTouchSide,touch.id,state.ball,'Bola disputada junto à lateral',k);}
  else if(state.owner!==first.id)acquire(a,side,first.id,k);else{const p=state.ball;carry(a,side,first.id,bound(p.x+d*18,p.y+Math.sin(k*.71)*12),'Construção • '+first.p.name+' • '+club,k);}
  if(e.counter&&a.length)a[0].label='Contra-ataque • '+club;
  if(!e.counter&&!e.restartInfo&&attackDepth(state.ball.x,side)<365&&e.minute%7===0&&SECTOR(first.slot||first.p.pos)!=='ZAG'){const back=team(side).filter(z=>SECTOR(z.slot||z.p.pos)==='ZAG'&&z.id!==first.id&&radarDistance(state.players[z.id],state.ball)<170).sort((x,y)=>radarDistance(state.players[x.id],state.ball)-radarDistance(state.players[y.id],state.ball))[0];if(back)receiveFrom(a,side,back.id,k+.2);}
  // Bring the victim to the simulated foul zone before contact. The restart stays at contact.
  if(physical&&duelOpponent&&e.type!=='injury'){
   const spot=bound(e.target.x*10-d*42,25+e.target.y*5);
   if(state.owner===actor.id&&(radarDistance(state.ball,spot)>100||attackDepth(state.ball.x,side)>795))receiveFrom(a,side,passer.id,k+.2,true);
   if(state.owner!==actor.id){
    const ps=shape(spot,side,actor.id,k+.5,{[actor.id]:contact(spot,actor.id)});
    add(a,ps,foot(actor.id,ps),actor.id,'Passe para '+actor.p.name+' • '+club,'pass',650);
    a.at(-1).positionReady={kind:'support',side,receiver:actor.id,targets:{[actor.id]:ps[actor.id]}};
   }
  }else if(!e.restartInfo&&(offside||duelOpponent||e.assist||e.setupPass||e.type==='pass'||e.type==='passMiss'))receiveFrom(a,side,duelOpponent?actor.id:passer.id,k+.5);
  phase(a,LIVE_PHASE_MS[0]);
  const b=[],old=state.ball,depth=attackDepth(old.x,side),y=shot?275+(e.minute%3-1)*48:cross?(old.y<275?100:450):clamp(old.y+((e.to?.y??50)-50)*1.1,50,500);
  if(e.directFreeKick){
   const spot=state.ball,ps=clone(state.players);
   const wall=team(1-side).filter(z=>z.p.pos!=='GOL').sort((a,b)=>radarDistance(ps[a.id],spot)-radarDistance(ps[b.id],spot)).slice(0,3);
   wall.forEach((z,i)=>{ps[z.id]=bound(spot.x+d*84,spot.y+(275-spot.y)*.32+(i-1)*35)});
   add(b,ps,spot,actor.id,'Falta direta • '+actor.p.name+' prepara a cobrança','hold',950);
  }else if(delivery){if(delivery.kind==='corner'){const y=e.minute%2?75:475;receiveFrom(b,side,delivery.taker,k+.8);forward(b,side,delivery.taker,820,y,k+1);exitBall(b,side,e.restartInfo,{x:side===0?988:12,y:e.restartInfo.exit?.y<50?90:460},k+1.2);deadBall(b,side,delivery.taker,{x:side===0?968:32,y:e.restartInfo.exit?.y<50?25:525},'Escanteio para '+club,k+1.4);}else if(delivery.kind!=='freeKick'){receiveFrom(b,side,delivery.taker,k+1);forward(b,side,delivery.taker,790,e.minute%2?66:484,k+1.1);}boxSetup(b,side,delivery.taker,delivery.receiver,delivery.marker,delivery.kind,k+1.5,delivery.keeperForward,delivery.routine);}
  else if(e.restartInfo?.kind==='shortFreeKick'){
    const p=state.ball,target=bound(p.x+d*102,p.y+(p.y<275?64:-64));
    const ps=shape(p,side,passer.id,k+1,{[passer.id]:state.players[passer.id],[actor.id]:contact(target,actor.id)});
    add(b,ps,p,passer.id,'Apoio à frente • '+actor.p.name,'hold',850);
    b.at(-1).positionReady={kind:'support',side,receiver:actor.id,targets:{[actor.id]:ps[actor.id]}};
  }
  else if(e.restartInfo?.kind==='indirect'){const p=state.ball;carry(b,side,passer.id,p,'Preparação do tiro livre • '+club,k+1,450);}
  else if(offside){const p=state.ball,runner=e.offsidePlan?attackDepth(e.offsidePlan.receiver.x*10,side):920,limit=Math.min(770,runner-65);if(attackDepth(p.x,side)>limit){const dest=bound(side===0?limit-20:1020-limit,p.y),ps=shape(dest,side,passer.id,k+1,{[passer.id]:contact(dest,passer.id)});add(b,ps,foot(passer.id,ps),passer.id,'Meia recua para procurar uma linha de passe','carry',650);b.at(-1).allowRetreat=true;}offsideSetup(b,side,passer.id,actor.id,k+1.5,e.offsidePlan);}
  else if(e.penaltyKick){if(duelOpponent){forward(b,side,actor.id,825,275,k+1);challenge(b,side,actor.id,duelOpponent,'penalty',k+1.2);}deadBall(b,side,actor.id,{x:side===0?875:125,y:275},'Pênalti para '+club,k+1.5);}
  else if(physical&&duelOpponent){if(attackDepth(e.target.x*10,side)>=600)forward(b,side,actor.id,attackDepth(e.target.x*10,side)-30,y,k+.7);const p=state.ball;carry(b,side,actor.id,bound(p.x+d*28,p.y+clamp(y-p.y,-32,32)),'Disputa pela bola • '+actor.p.name+' • '+club,k+1,650);}
  else if(e.type==='pass'||e.type==='passMiss'){const p=state.ball;carry(b,side,passer.id,bound(p.x+d*16,p.y+Math.sin(k)*10),({switch:'Inversão',reset:'Apoio atrás',run:'Ataque ao espaço',escape:'Saída da pressão'}[e.intent]||'Condução')+' • '+passer.p.name+' • '+club,k+1,450);}
  else if(e.type==='throw'){const p=state.ball;exitBall(b,side,e.restartInfo,{x:clamp(p.x,45,955),y:e.restartInfo.exit?.y<0?10:540},k+1);deadBall(b,side,actor.id,{x:clamp(p.x,45,955),y:e.restartInfo.exit?.y<0?25:525},'Lateral para '+club,k+1.3);}
  else if(e.type==='goalkick'){const keeper=team(side).find(z=>z.p.pos==='GOL')||actor;const p=state.ball;carry(b,side,keeper.id,p,'Goleiro prepara o tiro de meta • '+club,k+1,450);}
  else{
   if((shot||cross)&&depth<470&&actor.id!==passer.id&&!e.assist&&!e.setupPass){const option=team(side).filter(z=>z.id!==state.owner&&z.id!==actor.id&&z.p.pos!=='GOL').map(z=>({z,v:state.players[z.id]})).filter(({v})=>attackDepth(v.x,side)>depth+40&&radarDistance(v,old)<290).sort((a,b)=>Math.abs(attackDepth(a.v.x,side)-Math.min(depth+130,550))-Math.abs(attackDepth(b.v.x,side)-Math.min(depth+130,550)))[0];if(option)receiveFrom(b,side,option.z.id,k+.8);}
   if((e.assist||e.setupPass)&&actor.id!==passer.id){receiveFrom(b,side,passer.id,k+.9);const receiverDepth=attackDepth(state.players[actor.id].x,side);if(receiverDepth<590&&attackDepth(state.ball.x,side)<590)forward(b,side,passer.id,Math.min(600,receiverDepth+95),y,k+1);}
   receiveFrom(b,side,actor.id,k+1.2,!!(e.assist||e.setupPass));
   if(shot||cross)forward(b,side,actor.id,shot?Math.max(675,Math.min(835,attackDepth(state.ball.x,side)+45)):Math.max(690,Math.min(845,attackDepth(state.ball.x,side)+45)),y,k+1.4);
   else{const p=state.ball;carry(b,side,actor.id,bound(p.x+d*38,p.y+clamp(y-p.y,-45,45)),'Condução • '+actor.p.name+' • '+club,k+1.4,450);}
  }if(!b.length)add(b,clone(state.players),state.ball,state.owner,'Prepara o chute • '+actor.p.name,'hold',390,true);phase(b,LIVE_PHASE_MS[1]);
  const c=[];
  if(resolve&&!delivery)resolve(settle(),e);
  if(delivery){aerial(c,side,e,k+2,resolve);}
  else if(offside){const ps=clone(state.players);add(c,ps,foot(actor.id,ps),actor.id,'Passe em profundidade de '+passer.p.name,'pass',700);c.at(-1).offside={receiver:actor.id,passer:passer.id,side};}
  else if(e.restartInfo?.kind==='shortFreeKick'){
   const ps=clone(state.players);
   add(c,ps,foot(actor.id,ps),actor.id,'Falta curta • '+passer.p.name+' para '+actor.p.name,'pass',550);
   c.at(-1).shortRestart=true;
  }
  else if(e.restartInfo?.kind==='indirect'){receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Tiro livre cobrado • '+club,k+2,450);}
  else if(e.type==='pass'){receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Domínio • '+actor.p.name,k+2,450);}
  else if(e.type==='passMiss'){missPass(c,side,actor.id,k+2);}
  else if(e.type==='corner'){const p=state.ball;deadBall(c,side,actor.id,{x:side===0?968:32,y:p.y<275?25:525},'Escanteio para '+club,k+2);}
  else if(e.type==='throw'){receiveFrom(c,side,passer.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Lateral cobrado • '+club,k+2);}
  else if(e.type==='goalkick'){receiveFrom(c,side,actor.id,k+2,true);if(!c.length)carry(c,side,actor.id,state.ball,'Tiro de meta cobrado • '+club,k+2);}
  else if(shot){const keeper=team(1-side).find(z=>z.p.pos==='GOL'),aim={x:side===0?988:12,y:275+(e.minute%5-2)*11};if(e.type==='shot'||e.type==='penaltyMiss')aim.y=e.minute%2?155:395;if(e.penaltyPlan)aim.y=e.penaltyPlan.aimY;if(e.type==='post'){aim.x=side===0?974:26;aim.y=230;}
   const ps=shape(aim,side,actor.id,k+2);ps[actor.id]={...state.players[actor.id]};
   if(e.type==='save'&&keeper){const saved={x:e.rush?(side?126:874):(side?70:930),y:e.loose?275+Math.sign(e.loose.point.y-275)*27:aim.y};ps[keeper.id]=contact(saved,keeper.id);add(c,ps,foot(keeper.id,ps),keeper.id,'Finalização • defesa de '+keeper.p.name,'shot',750);
    if(e.loose)c.at(-1).label='Espalma '+keeper.p.name;
    else add(c,clone(ps),foot(keeper.id,ps),keeper.id,keeper.p.name+' segura a bola','hold',Math.round(525-ability(keeper.p,'keeper')*2),true);}
   else if(e.type==='block'&&byId[e.other]&&!removed.has(e.other)){const p=bound(state.ball.x+d*65,state.ball.y+18);ps[e.other]=contact(p,e.other);add(c,ps,foot(e.other,ps),e.other,'Finalização bloqueada','shot',650);}
   else {if(keeper)ps[keeper.id]=bound(e.rush?(side?118:882):(side===0?938:62),e.penaltyPlan?.diveY??(e.type==='goal'?aim.y+(e.minute%2?1:-1)*(47-ability(keeper.p,'keeper')*.22):clamp(aim.y,220,330)));add(c,ps,aim,null,'Finalização de '+actor.p.name,'shot',850);}
  for(const seg of c)if(seg.kind==='shot')seg.diver=keeper?.id;
  }else if(e.type==='tackle'&&byId[e.other]&&!removed.has(e.other))acquire(c,1-side,e.other,k+2);
  else if(cross){const target={x:side===0?840:160,y:275};const z=nearest(team(side).filter(z=>z.id!==actor.id&&z.p.pos!=='GOL'&&SECTOR(z.slot||z.p.pos)==='ATA'),target)||nearest(team(side).filter(z=>z.id!==actor.id&&z.p.pos!=='GOL'),target);if(z){const p=state.players[z.id],ready=bound(p.x+clamp(target.x-p.x,-105,105),p.y+clamp(target.y-p.y,-100,100)),ps=shape(state.ball,side,actor.id,k+2,{[actor.id]:state.players[actor.id],[z.id]:ready});add(c,ps,state.ball,actor.id,'Atacantes se posicionam para o cruzamento • '+club,'hold',500);pass(c,side,z.id,target,'Cruzamento para a área',k+2.2,550,'cross');}else carry(c,side,actor.id,state.ball,'Condução',k+2);}
  else if(e.type==='dribble'){const p=state.ball,foes=team(1-side).map(q=>state.players[q.id]);
   const routes=[-48,0,48].map(dy=>{const end=bound(p.x+d*(dy?55:74),p.y+dy),free=lane(p,end,foes);return {end,value:free.gap+free.space-Math.abs(end.y-275)*.07};});
   carry(c,side,actor.id,routes.sort((a,b)=>b.value-a.value)[0].end,'Drible de '+actor.p.name,k+2,650);}
  else if(physical&&duelOpponent){challenge(c,side,actor.id,duelOpponent,e.type,k+2);}
  else if(['foul','yellow','red','offside','injury'].includes(e.type)){const ps=shape(state.ball,side,actor.id,k+2,{[actor.id]:contact(state.ball,actor.id)});add(c,ps,state.ball,null,e.type==='offside'?'Impedimento':'Jogo interrompido','contact',450);}
  else {const p=state.ball;carry(c,side,actor.id,bound(p.x+d*40,p.y),'Condução • '+actor.p.name,k+2,450);}if(e.finishStyle)for(const seg of c)if(seg.kind==='shot'){
    seg.finishStyle=e.finishStyle;
    seg.label+=(e.rush?' • Saída do goleiro':'')+' • '+e.finishStyle;
   }
   phase(c,LIVE_PHASE_MS[2]);
   if(e.crossFrame){
    settle();
    const tail=frames.at(-1);
    tail.segments.unshift(...e.crossFrame.segments);tail.duration+=e.crossFrame.duration;
    delete e.crossFrame;
   }
  const z=[];if(e.type==='goal'||e.type==='var'){add(z,clone(state.players),state.ball,null,e.type==='goal'?'Gol confirmado':'Gol anulado pelo VAR','hold',650);restart(z,1-side,k+3);}
  else if(e.loose){
   const {id,point,name,side:winner}=e.loose;
   const ps=shape(point,winner,id,k+3,{[id]:contact(point,id)});
   add(z,ps,foot(id,ps),id,(e.type==='save'?'Rebote • ':'Segunda bola • ')+name,'clear',590);
  }
  else {const labels={clearance:'Defesa afasta a bola',save:'Defesa confirmada',post:'Bola na trave',shot:'Bola para fora',penaltyMiss:'Pênalti perdido',block:'Chute bloqueado',tackle:'Desarme concluído',cross:'Cruzamento concluído',dribble:'Drible concluído',red:'Cartão vermelho',yellow:'Cartão amarelo',foul:'Falta',offside:'Impedimento',corner:'Escanteio',throw:'Lateral',goalkick:'Tiro de meta',injury:'Atendimento',aura:'Aura ativada',pass:'Passe completo',passMiss:'Passe errado • bola solta',build:'Posse de bola'};const ps=shape(state.ball,side,state.owner,k+3,state.owner?{[state.owner]:state.players[state.owner]}:{});if(offside){add(z,ps,state.ball,null,'Impedimento de '+actor.p.name+' • tiro livre para o adversário','contact',550);z.at(-1).offsideWhistle=true;}else add(z,ps,state.ball,state.owner,labels[e.type]||'Bola em jogo','hold',550);if(physical&&duelOpponent)z.at(-1).aftermath={victim:actor.id,opponent:duelOpponent,type:e.type};}phase(z,LIVE_PHASE_MS[3]);duelPreview=null;for(const id of e.dismissed||[])removed.add(id);
 }
 function finish(penalties){
 for(const p of penalties||[]){
  const side=p.side,id=pick(side,p.player,state.ball).id,spot={x:875,y:275},keeper=team(1-side).find(z=>z.p.pos==='GOL'),ownKeeper=team(side).find(z=>z.p.pos==='GOL'),a=[],b=[],c=[],ps=clone(state.players),targets={};
  const waiting=active().filter(z=>z.id!==id&&z.id!==keeper?.id&&z.id!==ownKeeper?.id);
  for(const i of [0,1]){const group=team(i).filter(z=>z.p.pos!=='GOL').sort((a,b)=>a.id.localeCompare(b.id));group.forEach((z,j)=>{if(z.id===id)return;targets[z.id]={x:500+(i===0?-1:1)*(14+28*(j%2)),y:275+(Math.floor(j/2)-2)*27};});}
  targets[id]={x:859,y:271};if(keeper)targets[keeper.id]={x:954,y:275};if(ownKeeper&&ownKeeper.id!==id)targets[ownKeeper.id]={x:955,y:95};Object.assign(ps,clone(targets));
  const shootout={side,goalEnd:0,taker:id,keeper:keeper?.id,otherKeeper:ownKeeper?.id===id?null:ownKeeper?.id,waiting:waiting.map(z=>z.id)};
  add(a,ps,spot,id,'Preparação da cobrança • demais atletas no círculo central','reset',1500,true);a.at(-1).positionReady={kind:'shootout',targets,side,receiver:id,...shootout};phase(a,2250);
  const saved=p.outcome==='save'&&keeper,aim={x:988,y:p.aimY??275+(p.round%2?1:-1)*(p.success?30:66)},next=clone(state.players);
  if(keeper)next[keeper.id]={x:950,y:p.diveY??275};
  add(b,next,saved?foot(keeper.id,next):aim,saved?keeper.id:null,'Cobrança de '+byId[id].p.name,'shot',1000,true);b.at(-1).diver=keeper.id;b.at(-1).shootout=shootout;phase(b,1200);
  add(c,clone(state.players),state.ball,saved?keeper.id:null,p.success?'Gol confirmado':saved?'Defesa de '+p.keeper:'Para fora','hold',800,true);c.at(-1).shootout=shootout;phase(c,1300);
 }
 if(stream){settle();return frames}
 return prepareRadarCurves(frames,sides);
 }
 return {advance,finish,get field(){return state}};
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
  if(flying&&u<.999999){
   const high=seg.kind==='cross'||seg.kind==='clear',power=clamp(radarDistance(start,end)/300,0,1);
   const curve=Math.sin(Math.PI*t)*power*(high?13:seg.finishStyle==='colocada'?21:seg.kind==='shot'?5:2);
   const arc=x=>4*x*(1-x);
   const bounce=high?arc(u):u<.67?arc(u/.67):u<.9?.23*arc((u-.67)/.23):.045*arc((u-.9)/.1);
   const shift=curve*(start.y<275?1:-1);
   result.flight={from:start,progress:u,kicker:seg.start.owner,keeper:seg.diver,kind:seg.kind,header:seg.header,height:seg.finishStyle==='cavadinha'?arc(u)*27:seg.finishStyle==='rasteira'?bounce*1.4:power*(high?22:seg.kind==='shot'?5:3)*bounce,curve:shift};
  }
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
function makePlaybackBudget(timeline,events){
 if(!timeline)return null;const weights=[],minimums=[];
 for(let i=0;i<events.length;i++){const e=events[i],physical=['foul','yellow','red','injury'].includes(e.type);for(let p=0;p<4;p++){const f=timeline[i*4+p],contact=f.segments?.some(z=>z.challenge),floor=e.delivery&&p===2?1650:e.delivery&&p===1?1200:e.restartInfo?.kind==='shortFreeKick'&&p===1?1180:e.restartInfo?.kind==='shortFreeKick'&&p===2?550:contact?1350:p===3&&(physical||e.type==='goal'||e.type==='var')?440:p===2?260:200;const map=radarPlaybackMap(f,1000),work=map.parts?.reduce((v,s)=>v+s.weight,0)||f.duration;
  delete f.playbackMap;
  weights.push(work);
  minimums.push(Math.max(contact?540:Math.round(floor*.38),work*.16+(contact?180:0)));}}
 const reg=Math.min(90,events.length)*4,regTime=Math.round(Math.min(90,events.length)*REAL_MINUTE_MS),extraTime=Math.round(Math.max(0,events.length-90)*REAL_MINUTE_MS);
 const budgets=[...allocatePlayback(weights.slice(0,Math.min(180,reg)),minimums.slice(0,Math.min(180,reg)),Math.min(45*REAL_MINUTE_MS,regTime)),...allocatePlayback(weights.slice(180,reg),minimums.slice(180,reg),Math.max(0,regTime-45*REAL_MINUTE_MS)),...allocatePlayback(weights.slice(reg),minimums.slice(reg),extraTime)];
 return budgets;

}
// Contact confirmation receives at least 180 ms at 1x without changing the phase deadline.
function radarPlaybackMap(frame,budget){
 if(frame.playbackMap?.budget===budget)return frame.playbackMap;
 const parts=[];
 let start=0;
 for(const seg of frame.segments){
  const d=seg.duration,contact=seg.challengeConfirmed&&Number.isFinite(seg.challengeAt)&&seg.challengeAt<1;
  const approach=contact?d*seg.challengeAt:d;
  const travel=seg.ballStart&&seg.ballEnd?radarDistance(seg.ballStart,seg.ballEnd):0;
  const flight=['pass','clear','miss'].includes(seg.kind)?travel/d:0;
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
   const rate=samples?Math.sqrt(peak)*count/d:0;
   const weight=duration*Math.max(.27,rate*10,flight/.65);
   parts.push({from:start+approach*k/end,duration,weight});
  }
  if(contact)parts.push({from:start+approach,duration:d-approach,hold:true,weight:0});
  start+=d;
 }
 const holds=parts.filter(p=>p.hold).length,reserve=holds?Math.min(180,budget*.6/holds):0;
 const free=budget-reserve*holds,weight=parts.reduce((n,p)=>n+p.weight,0);
 if(!weight)return frame.playbackMap={budget,parts:null};
 for(const p of parts)p.play=p.hold?reserve:p.weight/weight*free;
 parts.at(-1).play+=budget-parts.reduce((n,p)=>n+p.play,0);
 return frame.playbackMap={budget,parts};
}
function sampleRadarPlayback(frame,elapsed,budget){if(!frame)return null;const time=clamp(elapsed,0,budget),map=radarPlaybackMap(frame,budget);if(!map.parts)return sampleRadar(frame,frame.duration*clamp(time/budget,0,1));let t=time;for(let i=0;i<map.parts.length;i++){const p=map.parts[i];if(t<=p.play||i===map.parts.length-1){return sampleRadar(frame,p.from+p.duration*clamp(t/Math.max(.0001,p.play),0,1));}t-=p.play;}return sampleRadar(frame,frame.duration);}
function matchStepBudget(session,step){return session.playbackBudget?.[step]??session.timeline?.[step]?.duration??(step>=session.result.events.length*4?([2250,1200,1300][(step-session.result.events.length*4)%3]):LIVE_PHASE_MS[step%4]);}
function splitPlayback(frames,worker){
 const halves=[frames.slice(0,180),frames.slice(180)],jobs=halves.map(h=>createRadarPlayback(h,worker));
 let copied=[-1,-1];
 function pump(index,ms){
  for(let h=0;h<2;h++){
   const end=Math.min(index-h*180,halves[h].length-1);if(end<0)break;
   if(!jobs[h].pump(end,ms))return false;
   while(copied[h]<end){const i=++copied[h];frames[h*180+i]=halves[h][i];}
  }
  return true;
 }
 pump(0,5);return {pump,dispose:()=>jobs.forEach(j=>j.dispose())};
}
function goalHold(step,type){return step%4===3&&type==='goal'?6000:0;}
function extraBroadcast(step,type){
 return goalHold(step,type)+(step===179?4000:0)+(step%4===3&&['goal','post','penaltyMiss'].includes(type)?4000:0);
}
function replaySample(frames,step,elapsed){
 // Stretch the strike across the last 2.9 seconds of a replay.
 const start=elapsed<1100;
 return sampleRadarPlayback(frames[step-(start?2:1)],start?elapsed:elapsed-1100,start?1100:2900);
}
function drawBroadcast(canvas,m,c){
 if(c.minute<=45)return drawRadar(canvas,m,c);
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

function LivePitch({zoom,home,away,event,phase=0,penalty,penPhase=0,speed=1,finished=false,paused=false,phaseClock,liveStep=0,endMinute=90,matchId,radarState,timeline,playbackBudget,onAction}){
 const positions=useMemo(()=>[fieldPositions(home),fieldPositions(away)],[home,away]);
 const overlay=useRef(null),canvasNode=useRef(null),clockNode=useRef(null),actionNode=useRef(null),footerAction=useRef(null),goalBanner=useRef(null),localMotion=useRef(null),settings=useRef(null);const motion=radarState||localMotion;if(!motion.current||motion.current.matchId!==matchId)motion.current={matchId,players:{},ball:{x:500,y:275,vx:0,vy:0},last:0,elapsed:0,identity:null,motionTime:0,rotation:0,formationBall:{x:500,y:275},trailStart:{x:500,y:275},owner:null,flight:null,lastShot:null,visualAction:'Aguardando domínio'};
 const side=penalty?.side??event?.side??0,dir=side===0?1:-1,flip=p=>side===1?{x:100-p.x,y:p.y}:p;
 const from=penalty?flip({x:83,y:50}):event?.from||{x:50,y:50},to=penalty?from:event?.to||from,target=penalty?flip({x:penalty.outcome==='save'?94:99,y:((penalty.aimY??275)-25)/5}):event?.target||to;
 const approach={x:clamp(from.x+(to.x-from.x)*.16,4,96),y:clamp(from.y+(to.y-from.y)*.16,4,96)};const isShot=['goal','shot','save','post','var','penaltyMiss','block'].includes(event?.type),ballTarget=penalty?(penPhase?target:from):phase===0?approach:phase===1?to:target;
 const outcome=penalty?penPhase===2:phase===3,isGoal=outcome&&(penalty?penalty.success:event?.type==='goal');
 const kits=matchKits([home,away]);const actor=penalty?penalty.player:phase===0?event?.passer:event?.player;
 const removed=new Set((penalty||finished)?event?.dismissed||[]:(event?.dismissed||[]).filter(id=>!(event?.type==='red'&&id===event.other)));const specs=positions.flatMap((group,i)=>Object.values(group).map((base,j)=>{const p=base.player;const own=i===0?1:-1;let point={x:i===0?base.x*.78:100-base.x*.78,y:base.y};
  if(p.pos==='GOL'){point.x=i===0?5:95;point.y=clamp(50+(ballTarget.y-50)*.16,39,61);}
  else {point.x=clamp(point.x+(ballTarget.x-50)*.39+own*(i===side?5:-2),7,93);point.y=clamp(point.y+(ballTarget.y-50)*.25,6,94);}
  if(event&&!penalty){if(p.id===event.passer){point={x:clamp(approach.x-dir*1.2,4,96),y:approach.y};}if(p.id===event.player){const receive=phase>=2&&!isShot?target:to;point={x:clamp(receive.x-dir*(phase===0?4:1.1),4,96),y:receive.y};}if(p.id===event.other){point=p.pos==='GOL'?{x:side===0?95:5,y:phase>=2&&event.type==='save'?target.y:clamp(to.y,42,58)}:{x:clamp(to.x+dir*3.4,5,95),y:clamp(to.y+3,5,95)};}}
  if(penalty){if(p.id===penalty.player)point=flip({x:penPhase?82:80,y:50});else if(i!==side&&p.pos==='GOL')point=flip({x:96,y:penPhase?((penalty.diveY??275)-25)/5:50});else point={x:i===0?43:57,y:9+j*8};}
  return {id:p.id,p,j,i,number:squadNo(i===0?home:away,p,j),slot:base.slot,base:screenPos({x:i===0?base.x*.78:100-base.x*.78,y:base.y}),point:screenPos(point),active:p.id===actor,special:penalty||p.id===event?.passer||p.id===event?.player||p.id===event?.other};})).filter(z=>!removed.has(z.id));
 const identity=penalty?`p${penalty.round}-${side}-${penPhase}`:`${event?.minute||0}-${phase}`;
 settings.current={zoom,kits,ground:matchGround(home,matchId),score:event?.score,away:away.id,timeline,playbackBudget,liveStep,onAction,eventType:event?.type,specs,byId:Object.fromEntries(specs.map(z=>[z.id,z])),sides:[specs.filter(z=>z.i===0),specs.filter(z=>z.i===1)],goal:screenPos(ballTarget),shotTarget:screenPos(target),actor:penalty?.player||event?.player,passer:event?.passer,identity,speed,paused,finished,phase,penalty,penPhase,isShot,side,minute:event?.minute||1,endMinute,phaseClock,clockKey:matchId+':'+liveStep,reset:!penalty&&phase===0&&from.x===50&&from.y===50&&event?.minute>1};
 useEffect(()=>{let frame,lastDraw,frames=0,slow=0,light=false;
  const canvas=canvasNode.current;
  const fit=()=>{
   if(!canvas?.clientWidth)return;
   const scale=light?1:Math.min(2,Math.max(1.4,window.devicePixelRatio||1));
   const width=20*Math.round(clamp(canvas.clientWidth*scale,light?640:760,light?980:1500)/20);
   if(canvas.width!==width){canvas.width=width;canvas.height=width*11/20;lastDraw=null}
  };
  fit();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;
  if(canvas)observer?.observe(canvas);
  motion.current.last=0;const animate=now=>{const m=motion.current,c=settings.current;if(!c){frame=requestAnimationFrame(animate);return;}if((c.paused||c.finished)&&lastDraw===c&&(!c.zoom||m.cameraSettled)){frame=requestAnimationFrame(animate);return}
  if(!c.paused&&!c.finished&&m.last&&now-m.last<120){
   if(now-m.last>26)slow++;
   if(++frames===80){
    if(!light&&slow>40){light=true;fit()}
    else if(light&&slow<6){light=false;fit()}
    frames=slow=0;
   }
  }
  lastDraw=c;const dt=m.last?Math.min(34,Math.max(0,now-m.last)):0;m.last=now;
  const budget=c.playbackBudget?.[c.liveStep]??c.timeline?.[c.liveStep]?.duration??(c.penalty?([2250,1200,1300][c.penPhase]||1300):LIVE_PHASE_MS[c.phase]),clock=c.phaseClock?.current,synced=clock?.key===c.clockKey;
  const extra=extraBroadcast(c.liveStep,c.eventType),total=budget+extra;
  const elapsedAll=synced&&!c.finished?clamp(total-clock.remaining+(clock.running?Math.max(0,now-clock.startedAt)*clock.rate:0),0,total):0;
  const party=goalHold(c.liveStep,c.eventType),celebrating=party>0&&elapsedAll<party;
  // Replay a goal before the restart so the ball never jumps from midfield back to the net.
  const replayStart=party||budget,interval=c.liveStep===179&&elapsedAll>=total-4000;
  const replay=extra>(party+(c.liveStep===179?4000:0))&&elapsedAll>=replayStart&&elapsedAll<replayStart+4000;
  const phaseElapsed=synced?clamp(elapsedAll-(party?party+4000:0),0,budget):null;
  if(overlay.current){const label=interval?'INTERVALO  •  45:00  •  Troca de campo':replay?'REPLAY  •  CÂMERA LENTA':'';if(overlay.current.textContent!==label){overlay.current.textContent=label;overlay.current.className=interval?'break-screen':'replay-label';}}
  if(m.identity!==c.identity){m.identity=c.identity;m.elapsed=0;m.trailStart={x:m.ball.x,y:m.ball.y};}
  if(c.timeline?.length){const frame=c.timeline[Math.min(c.liveStep,c.timeline.length-1)],elapsed=c.finished?budget:phaseElapsed??m.elapsed,sample=replay?replaySample(c.timeline,c.liveStep,elapsedAll-replayStart):sampleRadarPlayback(frame,elapsed,budget);if(sample){m.rotation=(m.rotation+radarDistance(m.ball,sample.ball)*4)%360;Object.assign(m,sample);m.elapsed=elapsed;}}else if(!c.paused&&!c.finished){m.elapsed=phaseElapsed??(m.elapsed+dt*c.speed);radarTick(m,c,dt);}if(goalBanner.current)goalBanner.current.style.opacity=!c.finished&&!interval&&(celebrating||c.penalty&&c.penPhase===2)?'1':'0';
  const labelAction=celebrating?'Gol confirmado':interval?'Intervalo':replay?'Replay do lance':c.finished?'Encerrado':c.paused?'Pausado':m.visualAction||'Bola em jogo';if(m.lastAnnounced!==labelAction){m.lastAnnounced=labelAction;c.onAction?.(labelAction);}if(actionNode.current&&actionNode.current.textContent!==labelAction)actionNode.current.textContent=labelAction;if(footerAction.current&&footerAction.current.textContent!==labelAction)footerAction.current.textContent=labelAction;
  if(clockNode.current){
   if(m.clockStep!==c.liveStep||m.clockBudget!==c.playbackBudget){
    m.clockStep=c.liveStep;m.clockBudget=c.playbackBudget;
    const start=c.liveStep-c.phase;
    m.prior=c.playbackBudget?c.playbackBudget.slice(start,c.liveStep).reduce((a,b)=>a+b,0):LIVE_PHASE_MS.slice(0,c.phase).reduce((a,b)=>a+b,0);
    m.minuteBudget=c.playbackBudget?c.playbackBudget.slice(start,start+4).reduce((a,b)=>a+b,0):LIVE_MINUTE_MS;
   }
   const elapsed=phaseElapsed??m.elapsed,prior=m.prior,minuteBudget=m.minuteBudget,secs=c.finished||c.penalty?c.endMinute*60:(c.minute-1)*60+60*clamp((prior+elapsed)/Math.max(1,minuteBudget),0,1),label=c.penalty&&!c.finished?'PÊNALTIS':pitchClock(secs);m.sync={seconds:secs,rate:!c.paused&&!c.finished&&!c.penalty&&!replay&&!interval&&!celebrating&&phaseElapsed<budget?60000*(clock?.rate||1)/Math.max(1,minuteBudget):0};
   if(clockNode.current.textContent!==label)clockNode.current.textContent=label;}
  const delta=(c.score?.[c.side]||0)-(c.score?.[1-c.side]||0);
  const level=delta===0&&c.minute>=85?'EMPATE NO FIM':delta===0?'EMPATE':delta===1&&c.minute>=80?'GOL DECISIVO':delta===1?'NA FRENTE':'GOL';
  const score=[...(c.score||[0,0])];
  if(c.eventType==='goal'&&c.phase<3&&!c.penalty)score[c.side]--;
  m.tv={step:c.liveStep,away:c.away,score,replayZoom:replay||String(matchId).startsWith('replay-'),beat:elapsedAll*.006+c.liveStep*4,
   party:celebrating?{level,side:c.byId[c.actor]?.i,number:c.byId[c.actor]?.j,progress:elapsedAll/party,scorer:c.byId[c.actor]?.p.name}:null,clock:clockNode.current?.textContent,half:c.minute<=45?1:2,replay,action:labelAction,
   banner:interval?'INTERVALO':celebrating?'GOL!':c.paused?'PAUSADO':replay?'REPLAY':''};
  drawBroadcast(canvasNode.current,m,c);
  const camera=canvasNode.current;
  if(camera&&m.ball){
   const active=c.zoom&&!replay&&!celebrating&&!interval&&!c.penalty;
   if(active){
    const x=clamp(c.minute<=45?m.ball.x:1000-m.ball.x,0,1000)/10,y=clamp(m.ball.y,0,550)/5.5;
    // Track fast switches more quickly than small touches near the ball.
    const travel=Math.hypot(x-(m.camX??x),y-(m.camY??y));
    const blend=1-Math.exp(-dt/(travel>20?90:155));
    m.camX=(m.camX??x)+(x-(m.camX??x))*blend;m.camY=(m.camY??y)+(y-(m.camY??y))*blend;
    m.cameraSettled=travel<.1;
    const origin=m.camX.toFixed(2)+'% '+m.camY.toFixed(2)+'%';
    if(m.lastOrigin!==origin){camera.style.transformOrigin=origin;m.lastOrigin=origin}
   }
   if(m.zoomed!==active){camera.style.transform=active?'scale(1.22)':'none';m.zoomed=active}
  }
  if(c.penalty&&c.penPhase===0&&c.timeline?.[c.liveStep]?.sceneCut&&canvasNode.current){const alpha=1-clamp((phaseElapsed??m.elapsed)/Math.min(240,budget*.22),0,1);if(alpha>0){const ctx=canvasNode.current.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(11,19,27,'+alpha+')';ctx.fillRect(0,0,canvasNode.current.width,canvasNode.current.height);ctx.restore();}}
  frame=requestAnimationFrame(animate);};frame=requestAnimationFrame(animate);return()=>{cancelAnimationFrame(frame);observer?.disconnect();if(motion.current)motion.current.last=0;};},[]);
 const action=penalty?(penPhase===2?'Cobrança realizada':penPhase===1?'Batedor finaliza':'Batedor se prepara'):finished?'Fim de jogo':phase===0?'Construção • domínio da bola':phase===1?'Passe em movimento':phase===2?(isShot?'Finalização em curso':'Disputa pela posse'):({goal:event?.penaltyKick?'Pênalti convertido':'Gol confirmado',save:'Defesa do goleiro',post:'Bola na trave',var:'VAR • Anulado',shot:'Chute para fora',tackle:'Desarme',aura:'Aura ativada',corner:'Escanteio',foul:'Falta',yellow:'🟨 Cartão amarelo',red:'🟥 Expulsão',offside:'Impedimento',throw:'Lateral',goalkick:'Tiro de meta',injury:'Atendimento médico',cross:'Cruzamento',dribble:'Drible',block:'Chute bloqueado',penaltyMiss:'Pênalti perdido',pass:'Passe completo',passMiss:'Passe errado • bola solta',build:'Posse de bola'}[event?.type]||'Bola em jogo');
 return <div className="pitch-wrap mx-auto my-3 w-full overflow-hidden rounded-xl border border-emerald-900/80 bg-[#1b4e2b] shadow-lg" style={{maxWidth:'min(740px, 108vh)'}}><div className="grid grid-cols-3 items-center gap-2 bg-[#0b131b] px-3 py-2 text-[10px] font-bold uppercase sm:text-xs"><span className="text-zinc-400"><span className={finished?'text-zinc-500':'text-red-400'}>●</span> Radar Tera</span><div className="radar-clock flex justify-center"><span ref={clockNode} className="rounded-md border border-emerald-500/30 bg-emerald-950/60 px-2 py-1 font-mono text-base font-black tabular-nums tracking-tight text-emerald-300 sm:text-lg" aria-label="Relógio da partida">{finished?pitchClock(endMinute*60):penalty?'PÊNALTIS':pitchClock(Math.max(0,(event?.minute||1)-1)*60)}</span></div><span ref={actionNode} className="text-right text-emerald-300">{finished?'Encerrado':paused?'Pausado':action}</span></div><div className="relative overflow-hidden"><div ref={overlay} className="replay-label"/><canvas ref={canvasNode} width={1500} height={825} className="block h-auto w-full" role="img" aria-label="Radar de futebol animado com jogadores e bola"/>{isGoal&&!finished&&<div ref={goalBanner} className="goal-party goal-lower pointer-events-none absolute inset-0 grid place-items-center" style={{opacity:0,transition:"opacity 120ms"}}><Confetti/><GoalStamp club={(penalty?.side??event?.side)===1?away:home} scorer={penalty?.name||event?.name}/></div>}</div><div className="flex items-center justify-between gap-2 bg-zinc-950/90 px-3 py-2 text-xs"><span><i style={{color:kits[0].tint,WebkitTextStroke:"1px "+kits[0].trim}}>●</i> {home.name}</span><span ref={footerAction} className="hidden sm:block text-zinc-300">{action}</span><span><i style={{color:kits[1].tint,WebkitTextStroke:"1px "+kits[1].trim}}>●</i> {away.name}</span></div></div>;
}
function TacticalPitch({team,onPlayer}){const ps=fieldPositions(team);return <div className="lineup-field overflow-x-auto rounded-xl border border-emerald-900"><PitchBase>{Object.values(ps).map(({x,y,player:p,slot})=>{const q=screenPos({x,y});return <g key={p.id} transform={`translate(${q.x} ${q.y})`} role="button" aria-label={p.name+' · '+p.pos} tabIndex={0} onClick={()=>onPlayer(p,team)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onPlayer(p,team)}}} style={{cursor:'pointer'}}><circle r="23" fill="#111827" stroke="#fbbf24" strokeWidth="2"/><text y="-2" textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="900">{p.ovr}</text><text y="12" textAnchor="middle" fill="white" fontSize="11">{slot||p.pos}</text><rect x="-48" y="29" width="96" height="19" rx="5" fill="#101814" opacity=".84"/><text y="43" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">{p.name.length>16?p.name.slice(0,15)+'…':p.name}</text><title>{p.name}</title></g>})}</PitchBase></div>}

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
function newLeague(official){const clubs=official.filter(t=>RAW.some(r=>r[0]===t.id)).map(t=>{const players=t.players;let values=players.map(()=>55);for(let i=0;i<100&&players.length;i++){const trial=players.map(()=>50+Math.floor(Math.random()*11));if(Math.abs(avg(trial)-55)<=.5){values=trial;break;}}return {...t,players:players.map((p,i)=>athlete(p.id,p.name,p.pos,values[i]))};});const officialIds=clubs.map(t=>t.id);const groups={};let n=0;for(const div of DIVS){groups[div]=div==='D'?[...officialIds]:[];while(groups[div].length<20){const t=genTeam(div,groups[div].length,n++);clubs.push(t);groups[div].push(t.id);}}return {season:1,clubs,groups,fixtures:Object.fromEntries(DIVS.map(d=>[d,returnLeg(makeTournament('league',groups[d]))])),archive:[],round:1};}
// Keep batch results compact; individual live matches keep full replay while the current season runs.
function compactResult(r){if(r.compact)return r;return {...r,compact:true,events:r.events.filter(e=>['goal','red','yellow','penaltyMiss','offside','injury','var','foul','corner','throw','goalkick','shot','save','post','block','clearance'].includes(e.type)||e.delivery).map(({minute,type,side,name,assistName,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,text,to,target})=>({minute,type,side,name,assistName,card,penaltyKick,penaltyPlan,directFreeKick,delivery,restartInfo,offsidePlan,text,...(["goal","post","save","shot","var","penaltyMiss"].includes(type)&&to&&target?{path:[to.x,to.y,target.x,target.y].map(Math.round)}:{})})),teamSnapshot:r.teamSnapshot,penalties:r.penalties||[],stats:r.stats.map(({id,name,pos,team,ovr,g,a,aura,rating,influence,yellow,red,knocks,saves,key,shots,minutes,fouls})=>({id,name,pos,team,ovr,g,a,aura,rating,influence,yellow,red,knocks,saves,key,shots,minutes,fouls}))};}
// Initial division ranges are not progression targets. Each avatar develops independently.
const FICTIONAL_ALIASES=new Set(['Muralha San','Kazu Lateru','Ryu Antepipa','Taka Carrinho','Ken Quebra Galho','Ken Desarmu','Shiro Passe','Kazu Assistenzu','Naka Rede','Sujiro Kimark','Ryu Dribaru','Jão sem Sobrenome','Pote da Ganância','Dark Hole','Magic Cylinder','Trap Hole','Mirror Force','Sakuretsu Armor','Rabo de Arraia','Meia Lua Pra Frente','Cata Vento','Casemilho','Van der Saco','Alexandre Quack','Tung Tung Sahurr','Tralarero Tralala','Cachorro Orelha']);
function develop(clubs,r,news=[],context=''){const byId=new Map(r.stats.map(p=>[p.id,p]));const headlines=[];const date=r.date||new Date().toISOString();const add=(team,type,text)=>headlines.push({id:uid(),team:team.id,type,text,date,context});const next=clubs.map(t=>{if(!r.teams.includes(t.id))return t;const side=r.teams.indexOf(t.id),won=r.score[side]>r.score[1-side]||(r.pen&&r.pen[side]>r.pen[1-side]),lost=r.score[side]<r.score[1-side]||(r.pen&&r.pen[side]<r.pen[1-side]);const candidates=t.players.filter(p=>byId.has(p.id));const fictional=candidates.filter(p=>FICTIONAL_ALIASES.has(p.name));const roll=Math.random(),subject=pick(roll<.14?fictional:candidates);let event=null;
 if(subject){if(roll<.045)event={kind:'Bastidores',text:`${subject.name}, personagem fictício, é cobrado por torcedores ao sair de uma festa. O clube pede foco nos treinos.`,mod:-.35,morale:-10};else if(roll<.085)event={kind:'Bastidores',text:`${subject.name}, personagem fictício, encontra torcedores na saída de um motel. A diretoria cobra profissionalismo na coletiva.`,mod:-.25,morale:-8};else if(roll<.14)event={kind:'Disciplina',text:`${subject.name}, personagem fictício, chega atrasado ao treino e recebe advertência interna.`,mod:-.35,morale:-6};else if(roll<.26)event={kind:'Treinamento',text:`${subject.name} se destaca no coletivo e recebe elogios da comissão técnica.`,mod:.55,morale:8};else if(roll<.34)event={kind:'Torcida',text:`A torcida de ${t.name} prepara uma recepção especial antes do próximo confronto.`,mod:.15,morale:7};else if(roll<.40)event={kind:'Preparação',text:`${t.name} realiza sessão de recuperação e trabalho físico após a partida.`,mod:.12,morale:4};else if(roll<.47)event={kind:'Coletiva',text:`A comissão técnica de ${t.name} cobra evolução do coletivo e anuncia treino tático extra.`,mod:.18,morale:2};else if(roll<.52)event={kind:'Treinamento',text:`${subject.name} enfrenta dificuldades em um exercício tático e recebe orientação individual.`,mod:-.24,morale:-3};else if(roll<.57)event={kind:'Treinamento',text:`${subject.name} melhora o aproveitamento em exercícios de sua posição.`,mod:.35,morale:5};else if(roll<.61)event={kind:'Torcida',text:`Torcedores de ${t.name} comparecem ao treino aberto para apoiar o elenco.`,mod:.12,morale:5};if(event)add(t,event.kind,event.text);}
 const players=t.players.map(p=>{const st=byId.get(p.id);if(!st)return p;const initial=p.initialOvr??p.ovr,oldExact=p.skill??p.ovr;const cup=context.startsWith('Copa #'),training=(Math.random()-.40)*.42*(trait(p)==='Regular'?.5:1);const match=clamp((st.rating-6.5)*.22,-.65,.65)+(st.g||0)*.045+(st.a||0)*.035-(st.red||0)*.18;const extra=subject?.id===p.id&&event?event.mod:0;const merit=cup?clamp(.16+(st.rating-6.5)*.18+(won?.07:0)-(st.red||0)*.18,0,.65):0;
 const delta=training+match+extra+merit,profile=withDetails(p),weights=OVR_WEIGHTS[p.pos]||OVR_WEIGHTS.MC,detail=profile.detail.map((a,i)=>{const w=weights[DETAIL_KEYS[i]]||0;const relevant=w?(.65+w/20):.18;const bonus=(st.g||0)&&['fin','att','pow'].includes(DETAIL_KEYS[i])?.04*(st.g||0):(st.a||0)&&['vis','short','cross'].includes(DETAIL_KEYS[i])?.04*(st.a||0):(st.saves||0)&&['ref','hand','div'].includes(DETAIL_KEYS[i])?.025*(st.saves||0):0;return +clamp(a+(delta*relevant+bonus)*(delta*relevant+bonus>0?growthFactor(p.ovr):1),10,99).toFixed(3);});const skill=overallExact(p.pos,detail),value=calculateOverall(p.pos,detail);const morale=clamp((p.morale??70)+(won?3:lost?-4:0)+(st.rating-6.5)*2+(subject?.id===p.id&&event?event.morale:0),25,100);const fitness=clamp((p.fitness??90)*.4+60-(st.knocks||0)*8+Math.random()*5,55,100);if(value!==p.ovr&&((Math.abs(value-p.ovr)>1)||st.rating>=8.5||st.rating<=5.5))add(t,'Evolução',`${p.name}: OVR ${p.ovr} → ${value} após avaliação de campo e treino.`);return {...p,initialOvr:initial,skill,ovr:value,detail,attrs:derivedAttrs(detail),morale:Math.round(morale),fitness:Math.round(fitness),lastRating:st.rating,lastMerit:+merit.toFixed(2),lastContext:context,lastChange:value-p.ovr,lastTraining:+training.toFixed(2),lastPerformance:+match.toFixed(2),careerGames:(p.careerGames||0)+1,development:[{game:(p.careerGames||0)+1,ovr:value,rating:st.rating,training:+training.toFixed(2),performance:+match.toFixed(2),extra:+extra.toFixed(2)},...(p.development||[])].slice(0,12)};});return {...t,players};});return {clubs:next,news:[...headlines.reverse(),...news].slice(0,240)};}
function leagueNext(l){if(!DIVS.every(d=>l.fixtures[d].games.every(g=>g.result)))return l;const ranked=Object.fromEntries(DIVS.map(d=>[d,standings(l.fixtures[d])]));const groups={};const changes={};DIVS.forEach((d,i)=>{const rows=ranked[d];rows.forEach((r,j)=>{const dest=j<4&&i>0?DIVS[i-1]:j>=16&&i<3?DIVS[i+1]:d;changes[r.id]={from:d,to:dest,rank:j+1};});groups[d]=[];});l.clubs.forEach(t=>groups[changes[t.id].to].push(t.id));const evaluation=championshipBoost(l.clubs,DIVS.flatMap(d=>l.fixtures[d].games),'Liga • Temporada '+l.season),clubs=evaluation.clubs;return {...l,season:l.season+1,round:1,clubs,groups,fixtures:Object.fromEntries(DIVS.map(d=>[d,returnLeg(makeTournament('league',groups[d]))])),archive:[{evaluation:evaluation.summary,season:l.season,champions:Object.fromEntries(DIVS.map(d=>[d,ranked[d][0].id])),changes,ranked,matches:DIVS.flatMap(div=>archiveMatches(l.fixtures[div],{mode:'league',edition:l.season,div}))},...l.archive]};}
function ScoreLine({r,home,away,events}){const goals=(events||r?.events||[]).filter(e=>e.type==='goal');return <div className="grid grid-cols-[1fr_20px_1fr] gap-2 border-t border-zinc-800 pt-3 text-xs sm:text-sm">{[0,1].map(i=><React.Fragment key={i}>{i===1&&<div className="text-center text-zinc-600">•</div>}<div className={i?'text-right':'text-left'}>{goals.filter(e=>e.side===i).map((e,j)=><div key={j} className="mb-2"><span className="font-bold text-emerald-300">⚽ {e.name} {minuteLabel(e.minute)}</span>{e.assistName&&<div className="text-zinc-400">↳ {e.assistName}</div>}</div>)}{!goals.some(e=>e.side===i)&&<span className="text-zinc-600">{r?.score?.[i]&&!r.events?.length?'Gols registrados nas estatísticas':'—'}</span>}</div></React.Fragment>)}</div>}
function MatchScore({home,away,score=[0,0],pen,label}){return <div style={{'--home':home?.color||'#026b85','--away':away?.color||'#2259ae'}} className="tera-score grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-4 text-center sm:gap-6"><div className="flex min-w-0 flex-col items-center gap-1"><TeamCrest team={home} size={74}/><div className="text-sm font-black sm:text-lg">{home?.name||'A definir'}</div><div className="text-xs text-zinc-400">{home?.creator}</div><span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-amber-300">OVR {strength(home).ovr.toFixed(1)}</span></div><div><div className="text-xs font-bold uppercase tracking-widest text-amber-400">{label}</div><div className="tera-digits whitespace-nowrap font-black tabular-nums text-4xl sm:text-6xl">{score[0]} <span className="text-zinc-600">:</span> {score[1]}</div>{pen&&<div className="text-sm font-bold text-amber-400">Pênaltis {pen.join(' × ')}</div>}</div><div className="flex min-w-0 flex-col items-center gap-1"><TeamCrest team={away} size={74}/><div className="text-sm font-black sm:text-lg">{away?.name||'A definir'}</div><div className="text-xs text-zinc-400">{away?.creator}</div><span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-amber-300">OVR {strength(away).ovr.toFixed(1)}</span></div></div>}
function Speed({speed,setSpeed}){return <div className="speed-options flex flex-wrap gap-1">{[.5,1,2,4].map((v,i)=><Btn key={v} className={speed===v?'!border-amber-500 !text-amber-300':''} onClick={()=>setSpeed(v)}>{['0.5x Drama','1x Normal','2x Rápido','4x Turbo'][i]}</Btn>)}</div>}
function collectiveStats(events){const rows=[["Finalizações",e=>["goal","shot","save","post","var","penaltyMiss","block"].includes(e.type),false],["Escanteios",e=>e.type==="corner"||e.delivery?.kind==="corner",false],["Cruzamentos",e=>e.type==="cross"||e.delivery?.kind==="cross",false],["Cobranças de falta",e=>e.directFreeKick||e.delivery?.kind==="freeKick",false],["Impedimentos",e=>e.type==="offside",false],["Faltas",e=>["foul","yellow","red"].includes(e.type)||e.penaltyKick,true],["Amarelos",e=>e.card==="yellow"||e.card==="secondYellow",true],["Vermelhos",e=>e.type==="red",true],["Defesas",e=>e.type==="save",true]];return rows.map(([name,fn,reverse])=>{
 const counts=[0,0];for(const e of events)if(fn(e))counts[reverse?1-e.side:e.side]++;
 return [name,counts];
})}
function MatchStats({events=[]}){const rows=collectiveStats(events);return <div className="match-stats my-3 rounded-xl border border-zinc-800 p-3"><h3 className="mb-2 text-center text-xs font-black uppercase text-zinc-400">Estatísticas da partida</h3><section className="conversion"><b>Conversão de finalizações</b>{rows[0][1].map((shots,i)=>{
 const pct=shots?Math.round(100*events.filter(e=>e.type==='goal'&&e.side===i).length/shots):0
 return <label key={i}>{i?'Visitante':'Mandante'}<meter min="0" max="100" value={pct}/>{shots?pct+'%':'—'}</label>
 })}</section>{rows.map(([name,counts])=>{return <div key={name} className="grid grid-cols-[1fr_2fr_1fr] items-center border-t border-zinc-800 py-1 text-center text-xs"><b className="text-sky-300">{counts[0]}</b><span className="text-zinc-400">{name}</span><b className="text-rose-300">{counts[1]}</b><span aria-hidden="true" className="stat-track" style={{'--split':counts[0]+counts[1]?100*counts[0]/(counts[0]+counts[1])+'%':'50%',opacity:counts[0]+counts[1]?1:.18}}/></div>})}</div>}
function Discipline({events=[]}){const rows=events.filter(e=>['yellow','red','penaltyMiss','offside','injury','var'].includes(e.type)||e.penaltyKick);return <div className="my-3 rounded-lg border border-zinc-800 p-3 text-xs"><div className="font-bold text-zinc-300">Arbitragem e ocorrências • 🟨 {events.filter(e=>e.card==='yellow'||e.card==='secondYellow').length} • 🟥 {events.filter(e=>e.type==='red').length}</div>{rows.slice(-12).map((e,i)=><div key={i} className="mt-1 text-zinc-400">{minuteLabel(e.minute)} • {e.text||e.type}</div>)}</div>}
function ResultDetails({r,hideRatings}){return <><MatchStats events={r.events}/><Discipline events={r.events}/>{!hideRatings&&<PlayerRatings r={r}/>}</>}
function PlayerRatings({r}){return <><div className="my-4 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4"><Medal className="text-amber-400" size={32}/><div><div className="text-xs font-bold uppercase text-amber-400">Craque MVP da partida</div><div className="text-lg font-black">{r.mvp?.name}</div><div className="text-xs text-zinc-300">Nota {r.mvp?.rating} • {r.mvp?.influence} pts de influência</div></div></div><div className="report-grid max-h-80 overflow-auto" tabIndex={0} role="region" aria-label="Notas dos atletas"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-zinc-900 text-zinc-400"><tr>{['Atleta','Clube','G','A','🟨','🟥','Nota'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{[...r.stats].sort((a,b)=>b.rating-a.rating).map(p=><tr key={p.id} className="border-t border-zinc-800"><td className="p-2">{p.name}</td><td>{p.team}</td><td>{p.g}</td><td>{p.a}</td><td>{p.yellow||0}</td><td>{p.red||0}</td><td className="font-bold text-emerald-400">{p.rating.toFixed(1)}</td></tr>)}</tbody></table></div></>}
// Recreational prediction pool. No money, deposits, purchases, transfers or redemption.
const emptyPool=()=>({people:[],tickets:[]});
function legOutcome(leg,r){const [h,a]=r.score,total=h+a,out=h>a?'H':h<a?'A':'D';switch(leg.market||'result'){case 'result':return leg.pick===out;case 'double':return leg.pick.includes(out);case 'total':return leg.pick==='O'?total>2.5:total<2.5;case 'btts':return leg.pick==='Y'?h>0&&a>0:!(h>0&&a>0);case 'qualify':return winner(r)===r.teams[leg.pick==='H'?0:1];default:return false;}}
function resolveBetTickets(pool,predicate,result=null){if(!pool)return pool;const credits={};const tickets=pool.tickets.map(ticket=>{if(ticket.status!=='pending')return ticket;const original=ticket.legs||[{matchKey:ticket.matchKey,pick:ticket.pick,market:'result',odds:ticket.odds,status:'pending'}];let changed=false;const legs=original.map(l=>{if(l.status!=='pending'||!predicate(l.matchKey))return l;changed=true;return {...l,status:result?(legOutcome(l,result)?'won':'lost'):'void',...(result?{score:result.score}:{})};});if(!changed)return ticket;const lost=legs.some(l=>l.status==='lost'),pending=legs.some(l=>l.status==='pending'),allVoid=legs.every(l=>l.status==='void');const status=lost?'lost':pending?'pending':allVoid?'void':'won';const actualOdds=legs.reduce((n,l)=>n*(l.status==='void'?1:l.odds),1);const credit=status==='won'?Math.round(ticket.stake*actualOdds):status==='void'?ticket.stake:0;if(status!=='pending')credits[ticket.person]=(credits[ticket.person]||0)+credit;return {...ticket,legs,status,credit,...(result&&legs.length===1?{score:result.score}:{})};});return {...pool,tickets,people:pool.people.map(p=>({...p,balance:p.balance+(credits[p.id]||0)}))};}
function settlePool(pool,key,result){return key?resolveBetTickets(pool,k=>k===key,result):pool;}

function archiveMatches(t,meta){return (t?.games||[]).filter(g=>g.result).map(g=>({...meta,gameId:g.id,result:compactResult(g.result)}));}
function saveCupArchive(d){return d.tournament?[...(d.cupArchive||[]),...archiveMatches(d.tournament,{mode:'cup',edition:d.edition})]:d.cupArchive||[];}
const matchIndex=new WeakMap();
function historyMatches(d){if(matchIndex.has(d))return matchIndex.get(d);const entries=[...(d.cupArchive||[]),...archiveMatches(d.tournament,{mode:'cup',edition:d.edition}),...(d.league?.archive||[]).flatMap(a=>a.matches||[]),...DIVS.flatMap(div=>archiveMatches(d.league?.fixtures?.[div],{mode:'league',edition:d.league?.season,div})),...d.friendlies.map(result=>({mode:'friendly',edition:result.edition,sourceMode:result.mode,result}))];const unique=new Map();for(const entry of entries)unique.set(entry.result.id,entry);
 const sorted=Array.from(unique.values()).sort((a,b)=>String(b.result.date||'').localeCompare(String(a.result.date||'')));matchIndex.set(d,sorted);return sorted;}
function nextReady(t,teams){return (t?.games||[]).find(g=>!g.result&&sides(g,t).length===2&&sides(g,t).every(id=>id&&validTeam(teamOf(teams,id))));}
function editRoster(clubs,clubId,rows,formation,coach){if(formation&&!TACTICS[formation])throw Error('Formação inválida.');const club=teamOf(clubs,clubId);if(!club)return clubs;const existing=new Map(club.players.map(p=>[p.id,p]));const players=rows.map(row=>{const old=existing.get(row.id),name=row.name.trim(),pos=row.pos;if(!name||!POS.includes(pos))throw Error('Preencha nome e posição.');const detail=row.detail||detailProfile(pos,Number(row.ovr)||55,row.id);if(detail.length!==DETAIL_KEYS.length||detail.some(v=>!Number.isFinite(v)||v<10||v>99))throw Error('Atributos devem estar entre 10 e 99.');const value=calculateOverall(pos,detail);const base=old||athlete(row.id,name,pos,value);return {...base,name,pos,detail:[...detail],ovr:value,attrs:derivedAttrs(detail),skill:overallExact(pos,detail),aura:AURAS[SECTOR(pos)]};});if(new Set(players.map(p=>p.id)).size!==players.length)throw Error('Não é possível salvar atletas duplicados.');return clubs.map(t=>t.id===clubId?{...t,players,formation:formation||t.formation,coach:typeof coach==='string'?coach.trim().slice(0,100):t.coach}:t);}
function cancelCup(data){const t=data.tournament;if(!t||t.games.every(g=>g.result))return data;const pool=resolveBetTickets(data.pool||emptyPool(),k=>k.startsWith('cup:'+data.edition+':'));return {...data,cupArchive:saveCupArchive(data),tournament:null,edition:data.edition+1,pool,cancelledCups:[{edition:data.edition,format:t.format,date:new Date().toISOString(),played:t.games.filter(g=>g.result).length,total:t.games.length},...(data.cancelledCups||[])]};}
function closeFriendlyPool(pool,key,draft,result){return resolveBetTickets(settlePool(pool,key,result),k=>k.startsWith('friendly:'+draft+':'));}
function poolOdds(home,away){const [a,d,b]=matchForecast(home,away);return [a,d,b].map(p=>+(1/Math.max(.01,p)).toFixed(2));}
function betMarkets(home,away,knockout){const odds=poolOdds(home,away),[h,d,a]=odds.map(x=>1/x),sum=h+d+a;const hp=h/sum,dp=d/sum,ap=a/sum;const g=clamp(2.35+(strength(home).atk+strength(away).atk-strength(home).def-strength(away).def)*.025,1.2,4.5);const under=Math.exp(-g)*(1+g+g*g/2),both=(1-Math.exp(-g*hp/(hp+ap)))*(1-Math.exp(-g*ap/(hp+ap)));const o=p=>+Math.max(1.05,1/Math.max(.06,p)*.96).toFixed(2);const make=(market,title,choices)=>({market,title,choices:choices.map(([pick,label,prob])=>({pick,label,odds:o(prob)}))});return [make('result','Resultado • 90 min',[['H','1 • '+home.name,hp],['D','X • Empate',dp],['A','2 • '+away.name,ap]]),make('double','Dupla chance',[['HD','1X',hp+dp],['HA','12',hp+ap],['DA','X2',dp+ap]]),make('total','Total de gols',[['O','Mais de 2,5',1-under],['U','Menos de 2,5',under]]),make('btts','Ambas marcam',[['Y','Sim',both],['N','Não',1-both]]),...(knockout?[make('qualify','Classificação / vencedor',[['H',home.name,hp+dp/2],['A',away.name,ap+dp/2]])]:[])];}
const GROUNDS={
 KMK:['Arena do Sol Nascente','#e63646','#ffcd70',0],
 MBJ:['Arena Chapa Quente','#692711','#f8bb52',10,'Bonde da Chapa','Banhaball, fome de gol!'],
 REU:['Estádio do Olhar Rubro','#bc163b','#fc8377',2],
 CFC:['Arena do Último Aviso','#e88d18','#ffe889',3],
 PAR:['Estádio Roda de Capoeira','#0d9c64','#ffd154',4],
 JRF:['Caldeirão do Jalimba','#8f2543','#c8edfa',5],
 MLB:['San Siro B','#c12635','#d9dce6',6],
 XPP:['Estádio Olho do Dragão','#061632','#35ceff',11,'Dragões Azuis','Abre o olho, o dragão acordou!'],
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
 const {name,color,trim,style,stand}=venue(team),id=useId().replace(/:/g,'');
 const rise=style%3*9;
 // Skyline silhouettes behind the home stand.
 const roof=[
 'M0 48 L48 22 96 48 M8 36L48 12 88 36 M48 12V0',
 'M0 50V20H20V28H42V36H68V44H96',
 'M0 48L16 10 35 39 48 16 61 39 80 10 96 48',
 'M0 45V16H96V45 M0 30H96',
 'M0 50Q48 -30 96 50 M8 50Q48 -16 88 50',
 'M0 40L24 12V42L48 4V42L72 12V42L96 25',
 'M0 46V13H96V46 M8 10V46 M88 10V46 M30 14V45 M66 14V45',
 'M0 48L36 12 56 32 76 12 96 32 M22 48L42 28 62 48',
 'M0 44Q12 -16 24 44Q36 -16 48 44Q60 -16 72 44Q84 -16 96 44',
 'M0 45V12Q48 -3 96 12V45 M0 12L16 46 32 12 48 46 64 12 80 46 96 12',
 'M0 39Q0 9 48 9T96 39Z M2 45H94 M6 50Q48 59 90 50 M30 19l4 1 M48 16l4 1 M65 21l3 -1',
 'M0 27Q48 -11 96 27Q48 68 0 27Z M48 10L55 27 48 44 41 27Z M8 21L0 7 28 13 M88 21L96 7 68 13',
 'M0 50V12H9V21H18V12H27V34H36V8L48 0 60 8V34H69V12H78V21H87V12H96V50 M41 50V38Q48 28 55 38V50',
 'M0 3Q0 43 48 44Q96 43 96 3L75 25 48 7 21 25Z M40 15L48 0 56 15 M48 9V56 M15 46Q48 59 81 46'
 ][style];
 return <section className="home-ground" style={{overflowWrap:'anywhere','--stands':color,'--edge':trim}}>
 <svg viewBox="0 0 760 160" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor="#07102d"/><stop offset=".62" stopColor={color}/><stop offset="1" stopColor="#101e36"/></linearGradient>
 <pattern className="ct-stands" id={id+'seats'} width="42" height="14" patternUnits="userSpaceOnUse">{Array.from({length:18},(_,i)=><rect key={i} x={i%6*7+(i%3)} y={Math.floor(i/6)*4.6} width="4.7" height="3.2" rx="1" fill={[color,'#091626',trim,color,'#effcff','#223355'][(i*7+Math.floor(i/4)+style)%6]}/>)}</pattern>
 <linearGradient id={id+'light'} x2="0" y2="1"><stop stopColor="#dcffff" stopOpacity=".65"/><stop offset="1" stopColor="#d9ffff" stopOpacity="0"/></linearGradient>
 </defs>
 <rect width="760" height="160" fill={'url(#'+id+'sky)'}/>
 <circle cx="533" cy="57" r={style===0?40:23} fill={trim} opacity=".84"/>
 {Array.from({length:38},(_,i)=><rect key={i} x={i*20} y={44+(i*31+style*17)%29} width={14+i%7} height="70" fill="#0d1832"/>)}
 <g transform="translate(410 11)" fill="none" strokeLinejoin="round"><path d={roof} stroke="#091629" strokeWidth="7"/><path d={roof} stroke={trim} strokeWidth="2"/></g>
 {Array.from({length:13},(_,i)=><g key={i} transform={'translate('+(i*62)+' '+(65-Math.abs(i-6)*5)+')'}><path d="M0 0 V-21" stroke="#b3cdd9"/><path d="M1 -21l19 3 -2 10 -17 -3Z" fill={i%2?trim:color}/></g>)}
 <path d={'M0 22 Q380 '+(128+rise)+' 760 22 V160H0Z'} fill="#081326"/>
 <path d={'M0 37 Q380 '+(144+rise)+' 760 37 V160H0Z'} fill={'url(#'+id+'seats)'} />
 <path d={'M0 27 Q380 '+(130+rise)+' 760 27'} stroke={trim} strokeWidth="3" fill="none"/>
 <path d="M0 79Q380 158 760 79" fill="none" stroke="#142338" strokeWidth="10"/>
 <path d="M0 79Q380 158 760 79" fill="none" stroke={color} strokeWidth="6" strokeDasharray="51 3"/>
 {[120,640].map(x=><g key={x} transform={'translate('+x+' 18)'}><path d="M-21 0H21L103 131H-96Z" fill={'url(#'+id+'light)'}/><rect x="-25" y="-6" width="50" height="13" rx="3" fill="#c4eeff"/><path d="M-22 -3H22M-22 3H22" stroke="white" strokeWidth="4" strokeDasharray="4 2"/></g>)}
 <path d="M0 121Q380 175 760 121V160H0Z" fill="#0c664b"/><path d="M0 116Q380 172 760 116" fill="none" stroke={trim} strokeWidth="3"/>
 </svg><div><small>Estádio do mandante</small><h3>{name}</h3><p>{team?.name}{stand&&<> · Torcida {stand}</>}</p></div></section>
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
 if(e.directFreeKick||e.penaltyPlan?.outcome==='save')return e.text;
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
const voiceVariants={offside:3,pass:3,save:5,build:3,shot:4,cross:3,corner:3,post:2,foul:2,block:2,dribble:2,tackle:3,pen:3,miss:3,passMiss:3,clearance:3,yellow:2,goalkick:2};
function voiceClip(key,event,r,home,away,counters){
 if(key==='start'&&!r.final){
  if(/semi/i.test(r.stage||''))return 'semiStart';
  if(classic(home.id,away.id))return 'derbyStart';
 }
 if(event&&['save','post','corner','shot','clearance','pass','red'].includes(key)){
  const diff=event.score[event.side]-event.score[1-event.side];
  if(key==='save'&&event.delivery)return 'saveHeader';
  if(key==='save'&&event.minute>=80&&diff===-1)return 'saveLead';
  if(key==='corner'&&event.minute>=88)return 'cornerLate';
  if(key==='shot'&&event.minute>=85&&diff===-1)return 'shotLate';
  if(key==='post'&&!diff&&event.minute<85)return 'postLevel';
  if(key==='red'&&event.minute>=80)return 'lateRed';
  if(key==='clearance'&&event.delivery)return 'headerClear';
  if(key==='pass'&&event.counter&&event.minute%3!==0)return 'passCounter';
 }
 if(key==='pass'&&event.intent){
  const call={switch:'switchBall',reset:'resetBall',run:'runBall',escape:'exitBall'}[event.intent];
  if(call&&counters.lastPass!==call){counters.lastPass=call;return call}
  counters.lastPass=null;
 }
 if(key==='post'&&event.minute>=85)return 'postLate';
 if(key==='save'&&event.minute>=85&&event.score[0]===event.score[1])return 'lateStop';
 if(r.final&&key==='start')return 'finalStart';
 if(r.final&&key==='end')return 'finalEnd';
 if(r.final&&key==='miss')return 'finalMiss';
 if(key==='end'&&r.pen)return 'penWin';
 if(key==='end')return r.pen?'penEnd':r.score[0]===r.score[1]?'drawEnd':'end';
 if(key==='start'&&!GROUNDS[home.id]?.[4]&&Object.hasOwn(GROUNDS,home.id)&&!home.groundName)return 'start-'+home.id;
 if(key==='goal'){
  const club=[home,away][event.side],d=event.score[event.side]-event.score[1-event.side];
  if(event.penaltyKick)return r.final?'penGoalFinal':'penaltyGoal';
  if(!d&&event.minute>=85)return 'lateEqual';
  if(r.final&&!d)return 'finalEqual';
  if(r.final&&!counters.finalGoal){counters.finalGoal=1;return 'finalGoal'}
  
  if(d===0)return 'equal';
  if(d===1&&r.events.slice(0,event.minute-1).some(e=>e.score[event.side]<e.score[1-event.side]))return event.minute>=85?'turnLate':'turn';
  if(event.minute>90&&d===1)return 'goalStoppage';
  if(d===1&&event.minute>=85)return event.minute>=90?'leadLate':'late';
  if(event.minute<=5)return 'goalEarly';
  if(event.counter)return 'goalCounter';
  if(classic(home.id,away.id)&&!counters.derby){counters.derby=true;return 'goalDerby'}
  if(d>=2&&event.minute%2===0)return 'goalExtend';
  if(event.delivery)return 'header';
  if(!GROUNDS[club.id]?.[4]&&Object.hasOwn(GROUNDS,club.id)&&event.minute%2)return 'goal-'+club.id;
  if(event.score[0]+event.score[1]===1)return 'goalFirst';
  return d===1?'winner':event.minute%3===0?'goalBurst':event.minute%2?'goal':'goal2';
 }
 const n=voiceVariants[key]||1;
 // Vary the opening call on each fixture, then rotate without repeats.
 const index=(counters[key]??(Array.from(String(r.id)).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)+(event?.minute||0)))%n;
 counters[key]=index+1;
 return index?key+(index+1):key;
}
function VoicePanel({home,away,r,step,event,phase,penalty,pp,paused,done,speed}){
 const synth=typeof window!=='undefined'&&window.speechSynthesis,available=!!synth&&typeof SpeechSynthesisUtterance!=='undefined';
 const counts=useRef({}),pending=useRef(null);
 const [voices,Voices]=useState([]),[enabled,Enable]=useState(false),[warning,Warn]=useState(''),[volume,Volume]=useState(.8),[choice,Choice]=useState('builtin');
 const [sample,Sample]=useState('finalStart');
 const samples={derbyStart:['Clássico','É clássico! A rivalidade entra em campo.'],semiStart:['Semifinal','Começa a semifinal! Vale uma vaga na decisão.'],saveHeader:['Cabeceio defendido','Subiu de cabeça, e o goleiro segurou!'],goalStoppage:['Gol nos acréscimos','Gol nos acréscimos! Muda tudo no fim!'],turnLate:['Virada no fim','Virou o jogo no fim!'],lateStop:['Defesa no fim','Defendeu! Continua tudo igual!'],runBall:['Passe em profundidade','Olha o passe nas costas da defesa!'],goalFirst:['Primeiro gol','É gol! Tá aberto o placar!'],finalStart:['Final','Vai começar a grande final!'],goal2:['Gol','É gol! Balançou a rede!'],turn:['Virada','Virou o jogo!'],save2:['Defesa','Que defesa do goleiro!'],lateEqual:['Empate','Tudo igual nos minutos finais!'],penWin:['Pênaltis','Vitória nos pênaltis!']};
 const [duration,Duration]=useState(0);const [playing,Playing]=useState(false);
 const [highlights,Highlights]=useState(false),[expanded,Expand]=useState(false);const last=useRef(''),current=useRef(null),player=useRef(null);
 function stop(){pending.current=null;player.current?.pause();if(current.current){current.current=null;synth?.cancel();}}
 useEffect(()=>{
  if(!available)return ()=>stop();
  const refresh=()=>Voices(synth.getVoices().filter(v=>/^pt([-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(/br/i.test(b.lang))-Number(/br/i.test(a.lang))));
  refresh();synth.addEventListener('voiceschanged',refresh);return()=>{stop();synth.removeEventListener('voiceschanged',refresh);};
 },[]);
 function playClip(key){
  const el=player.current;if(!el)return;
  if(['end','second'].includes(key)&&!el.paused&&!el.ended){
   pending.current=()=>playClip(key);return;
  }
  pending.current=null;
  const file=voiceClip(key,event,r,home,away,counts.current);
  if(key===event?.type&&['pass','save','post','corner','shot','clearance','red'].includes(key)){
   if(counts.current.lastCall===file&&event.minute-counts.current.calledAt<5)return;
   counts.current.lastCall=file;counts.current.calledAt=event.minute;
  }
  el.preservesPitch=true;
  el.src=new URL('voz/'+file+'.mp3',document.baseURI).href;el.volume=volume;el.playbackRate=speed>1?1.08:key==='goal'?(r.final?1.06:event.minute>=85?1.04:1):key==='build'?.97:1;
  el.play().catch(err=>{if(err.name!=='AbortError'&&player.current===el){Enable(false);Warn('Áudio indisponível. Confira a permissão de som do site.');}});
 }
 function speak(text,priority=false,clip=event?.type){
  if(!text||!volume)return;
  if(!available||!selected){if(priority||player.current?.paused)playClip(clip);return;}
  if(current.current&&!priority&&synth.speaking)return;
  stop();
  const msg=new SpeechSynthesisUtterance(text),voice=selected;
  if(voice)msg.voice=voice;msg.lang=voice?.lang||'pt-BR';msg.rate=speed>1?1.12:clip==='goal'?1.08:clip==='build'?.96:event?.counter?1.09:event?.minute>=80?1.05:1.01;msg.pitch=clip==='goal'?(r.final?1.27:1.08+(event?.minute%4||0)*.035):clip==='end'?.93:['post','save'].includes(clip)?1.14:event?.counter?1.07:1;msg.volume=volume;
  msg.onerror=()=>{if(current.current===msg){current.current=null;Choice('builtin');playClip(clip);}};
  msg.onend=()=>{if(current.current===msg)current.current=null;};
  current.current=msg;try{synth.speak(msg);}catch{msg.onerror();}
 }
 useEffect(()=>{
  if(!enabled||paused){stop();return;}
  const key=r.id+'-'+step+'-'+done;if(last.current===key)return;
  last.current=key;
  if(done){speak('Fim de jogo! '+home.name+' '+r.score[0]+', '+away.name+' '+r.score[1]+(r.pen?'. Nos pênaltis, '+r.pen.join(' a '):''),true,'end');return;}
  if(penalty){if(pp===0&&speed<=1&&penalty.side===0&&[1,6].includes(penalty.round))speak(penalty.round===1?'Agora é nos pênaltis!':'Cobranças alternadas!',true,penalty.round===1?'penStart':'penSudden');if(pp===2)speak(penalty.success?'Gol de '+penalty.name:penalty.outcome==='save'?'Defendeu '+penalty.keeper:'Perdeu '+penalty.name,true,penalty.success?'pen':penalty.outcome==='save'?'save':'miss');return;}
  if(step===180&&speed<=1){speak('Começa o segundo tempo!',true,'second');return;}
  if(step===179&&speed<=1&&!['goal','red','var','penaltyMiss'].includes(event.type)){speak('Apita o árbitro. Intervalo!',true,'half');return;}
  if(phase===0&&event?.counter&&speed<=1&&!highlights&&event.minute%3===0)speak('Olha o contra-ataque!',false,event.minute%2?'counter1':'counter2');
  if(phase!==3)return;
  let line=commentaryLine(event,[home,away],speed>1||highlights);
  if(selected&&event.type==='goal'){
   const i=event.side,turn=event.score[i]-event.score[1-i]===1&&r.events.slice(0,event.minute-1).some(e=>e.score[i]<e.score[1-i]);
   line=(turn?'Virou o jogo! ':r.final?'É gol na final! ':event.minute>=88?'No fim do jogo! ':'')+line;
  }
  if(selected&&speed===1&&!highlights&&!line&&event.minute>=75&&event.minute%7===0){
   const [a,b]=event.score;
   line=a===b?'Tudo em aberto. O próximo gol pode decidir.':Math.abs(a-b)===1?'Só um gol de diferença. '+[home,away][a<b?0:1].name+' precisa reagir.':'Vantagem de '+Math.abs(a-b)+' gols para '+[home,away][a>b?0:1].name+'.';
  }
  if(selected&&speed===1&&!highlights&&!line&&event.minute%6===0){
   line=event.score[0]===event.score[1]?'Tudo igual por aqui. Quem vai desempatar?':('Na frente, '+[home,away][event.score[0]>event.score[1]?0:1].name+'. '+event.score.join(' a '));
  }
  speak(line,['goal','red','var','post','penaltyMiss'].includes(event?.type));
 },[enabled,paused,step,done,r.id]);
 const selected=choice==='builtin'?null:voices.find(v=>v.voiceURI===choice);
 return <div className="voice-controls">
 <audio onLoadedMetadata={e=>Duration(e.currentTarget.duration)} ref={player} preload="none" onError={()=>{if(enabled){Enable(false);Warn('Áudio indisponível. Selecione outra voz ou confira os arquivos da transmissão.');}}} onPlaying={()=>Playing(true)} onPause={()=>Playing(false)} onEnded={()=>{Playing(false);const next=pending.current;pending.current=null;next?.();}} hidden/><Btn gold={enabled} aria-pressed={enabled} onClick={()=>{Warn('');stop();Enable(!enabled);last.current=r.id+'-'+step+'-'+done;if(!enabled&&done)speak("Fim de jogo!",true,"end");else if(!enabled&&!paused&&step<4)speak('Tera TV. '+venue(home).name+'. '+home.name+' contra '+away.name+'!',true,'start');}}><Radio size={15}/>{enabled?'Desligar narração':'Ativar narração'}</Btn>
 <button type="button" className="voice-options" aria-label="Ajustes da narração" aria-expanded={expanded} onClick={()=>Expand(!expanded)}><Settings size={16}/> Áudio</button>
 {expanded&&<><select aria-label="Voz da narração" className={cls.input} value={selected?.voiceURI||'builtin'} onChange={e=>{stop();Choice(e.target.value);Warn('');}}><option value="builtin">Tera TV • Brasil (neural)</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} • {v.localService?'Local':'Online'}</option>)}</select>
 {voices.some(v=>v.localService)&&<Btn onClick={()=>{stop();Choice(voices.find(v=>v.localService).voiceURI)}}>Narrar nomes • voz local</Btn>}{!paused&&!done&&<Btn disabled={!volume} onClick={()=>speak('Você está na Tera TV. Tudo pronto para a bola rolar!',true,'test')}>Ouvir amostra</Btn>}<small>{selected?selected.localService?'Voz instalada':'Voz online':playing&&duration?'Clipe · '+duration.toFixed(1)+' s':voices.length?'Voz do jogo e opções do navegador':'Voz do jogo · nenhuma voz pt-BR detectada'}</small>
 <label><input type="checkbox" checked={highlights||speed>1} disabled={speed>1} onChange={e=>Highlights(e.target.checked)}/>Só lances decisivos</label>
 {(paused||done)&&<><select className={cls.input} aria-label="Amostra da narração" value={sample} onChange={e=>{stop();Sample(e.target.value)}}>{Object.entries(samples).map(([id,[label]])=><option key={id} value={id}>{label}</option>)}</select>
 <Btn disabled={!volume} onClick={()=>{stop();Warn('');speak(samples[sample][1],true,sample)}}>Ouvir amostra</Btn></>}
 <label>Volume {Math.round(volume*100)}%<input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{Volume(+e.target.value);if(player.current)player.current.volume=+e.target.value;if(+e.target.value===0)stop();}}/></label></>}
 {(warning||expanded&&(!selected||speed>1||selected?.localService===false))&&<small>{warning||(!selected?(playing?'Reproduzindo • Tera TV':'Voz brasileira pré-gravada • reprodução local. '):'')+(selected?.localService===false?'Voz online do navegador. ':'')+(speed>1?'Em velocidade acelerada, apenas lances decisivos.':'')}</small>}
 </div>
}

// Broadcast elements remain local to each match.
function MatchPreview({data,home,away,onKickoff,stage}){
 const [open,setOpen]=useState(false),[side,choose]=useState(0),clubs=[home,away],t=clubs[side];
 const auto=!!onKickoff;
 const [hold,setHold]=useState(()=>auto&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const kickoff=useRef(onKickoff);
 useEffect(()=>{kickoff.current=onKickoff;},[onKickoff]);
 useEffect(()=>{
  if(!auto||hold)return;
  const timer=setTimeout(()=>{if(side===0)choose(1);else kickoff.current();},16000);
  return ()=>clearTimeout(timer);
 },[auto,hold,side]);
 const derby=classic(home.id,away.id),final=/grande final|^final$/i.test(stage||''),semi=/semi/i.test(stage||'');
 return <div className={'match-intro '+(final?'cup-final':semi?'cup-semi':derby?'cup-derby':'')} data-side={side}>
 {(derby||final||semi)&&<div className="big-stage" style={{backgroundImage:'linear-gradient(105deg,'+home.color+'85,#071225 48%,'+away.color+'85)'}}><TeamCrest team={home} size={32}/><small>{home.formation}</small><Trophy size={23}/><b>{final?'GRANDE FINAL':semi?'SEMIFINAL':'CLÁSSICO'}</b><span>{derby?home.name+' × '+away.name:final?'Uma partida pela taça':'Vale uma vaga na decisão'}</span><small>{away.formation}</small><TeamCrest team={away} size={32}/></div>}
 {derby&&data&&<DerbyForm {...{data,home,away}}/>}
 {auto?<div className="intro-actions">
  <strong>TERA TV <span>• {side+1}/2</span></strong>
  <button type="button" onClick={()=>setHold(v=>!v)}>{hold?'Continuar':'Pausar'}</button>
  <button type="button" onClick={onKickoff}>Pular <ChevronRight size={16}/></button>
 </div>:<button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}><Users size={16}/><b>{home.formation}</b><span>{open?'Fechar apresentação':'Apresentar titulares'}</span><b>{away.formation}</b><ChevronRight size={16}/></button>}
 {(auto||open)&&<div className="squad-stage" style={{'--strip':t.color||'#60cbff'}}>
 {(/\bfinal\b/i.test(stage||'')||classic(home.id,away.id))&&<div className="big-night">{/\bfinal\b/i.test(stage||'')?'★ '+stage:'Clássico oficial'} · {venue(home).name}</div>}<div className="squad-sides">{clubs.map((club,i)=><button key={club.id} type="button" aria-pressed={side===i} onClick={()=>{choose(i);if(auto)setHold(true);}}><TeamCrest team={club} size={32}/><span><small>{i?'Visitante':'Mandante'}</small>{club.name}</span></button>)}</div>
 <div className="squad-id" aria-live="polite"><TeamCrest team={t} size={56}/><div><small>{venue(home).name} · Titulares</small><h3>{t.name}</h3><p>Técnico · {t.coach||'A definir'}</p></div><b>{t.formation}</b></div>
 <div className="opening-card" key={'intro'+side}>
 <small>{stage||'Apresentação'} · {side?'Visitante':'Mandante'}</small>
 <div>{clubs.map(club=><div key={club.id}><TeamCrest team={club} size={48}/><b>{club.name}</b><small>{club.formation}</small></div>)}</div>
 <p>{venue(home).name}</p>
 <strong>Em destaque · {tacticalLineup(t).map(z=>z.player).filter(Boolean).sort((a,b)=>b.ovr-a.ovr)[0]?.name}</strong>
 </div>
 <IntroFormation key={t.id} team={t} onBrowse={()=>{if(auto)setHold(true)}}/>
 <details><summary>Ver movimentação no campo</summary><LineupBoard key={t.id} team={t}/></details>
 <button type="button" className="squad-next" onClick={()=>auto&&side===1?onKickoff():choose(1-side)}>{auto&&side===1?'Começar partida':'Ver '+clubs[1-side].name}<ChevronRight size={16}/></button>
 </div>}</div>
}
const chants={KMK:'Nasce o sol, balança a rede!',REU:'O dragão acordou!',CFC:'Esse gol ninguém cancela!',PAR:'A roda fechou!',JRF:'Explode o caldeirão!',MLB:'Forza, Milan B!',SLF:'É loucura na arquibancada!',TTS:'Bate o tambor!'};
function GoalStamp({club,scorer}){
 const {color,trim,style,chant}=venue(club);
 return <div className={'goal-stamp theme-'+style%3} style={{'--stands':color,'--edge':trim,'--tilt':(style*14-65)+'deg'}}>
 <div className="crest-burst"><TeamCrest team={club} size={58}/></div><div><small>{club.name}</small><strong>GOL! {scorer}</strong><span>{chant||chants[club.id]||'A torcida vai ao delírio!'}</span></div></div>
}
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
 <details><summary>Consultar por partida</summary>{rows.map(x=><p key={x.game}>Jogo {x.game} · OVR {x.ovr} · Nota {x.rating} · treino {x.training} · desempenho {x.performance} · extra {x.extra}</p>)}</details><small>{rows[0].game===1?'Estreia':'Jogo '+rows[0].game} até o jogo {rows.at(-1).game} · mínimo {lo+1} · máximo {hi-1}</small></section>
}
function ComparePlayers({pair}){
 const [a,b]=pair;if(!a||!b)return <p className="plot-empty">Escolha um atleta de cada clube para comparar os atributos.</p>;
 const labels=['Ritmo','Chute','Passe','Defesa','Físico','Mental'];const role=p=>({ZAG:4,ATA:2,MEI:3,GOL:6})[SECTOR(p.pos)];
 const vals=pair.map(p=>derivedAttrs(withDetails(p).detail));
 return <section className="trade-graph"><small>★ Funções em destaque · {a.pos} × {b.pos}</small>
 {[a,b].map(p=>{const w=OVR_WEIGHTS[p.pos]||OVR_WEIGHTS.MC;const keys=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,3);return <p className="ct-compact" key={p.id}>{p.name} · {keys.map(k=>DETAIL_GROUPS.flatMap(g=>g[1]).find(x=>x[0]===k)?.[1]+' '+Math.round(detailValue(withDetails(p).detail,k))).join(' · ')}</p>})}<div className="flex justify-between gap-2"><b className="text-sky-300">{a.name}</b><b className="text-amber-300">{b.name}</b></div>
 {['OVR',...labels].map((l,i)=>{const [x,y]=i?vals.map(v=>Math.round(v[i-1])):[a.ovr,b.ovr];return <div key={l} className="bars"><b>{x}</b><i><span style={{width:x+'%'}}/></i><small>{[role(a),role(b)].includes(i)?'★ ':''}{l}</small><i><span style={{width:y+'%'}}/></i><b>{y}</b></div>})}</section>
}
function TrophyRoom({teams,history,league}){
 const [id,choose]=useState('');
 const list=[...new Map([...(league?.clubs||[]),...teams].map(t=>[t.id,t])).values()];
 const club=teamOf(list,id||history[0]?.championId)||list[0];if(!club)return null;
 const wins=history.filter(h=>h.championId?h.championId===club.id:h.champion===club.name);
 const medals=(league?.archive||[]).flatMap(a=>DIVS.filter(d=>a.champions?.[d]===club.id).map(d=>({season:a.season,div:d})));
 return <section className="trophy-room gallery"><div className="gallery-title"><Trophy/> Galeria de campeões · {history.length} edições</div><div className="trophy-top"><TeamCrest team={club} size={68}/><div><small>Sala de troféus</small><h3>{club.name}</h3>
 <span>{wins.length} na Copa · {medals.length} na Liga</span></div>
 <select aria-label="Clube da sala de troféus" className={cls.input} value={club.id} onChange={e=>choose(e.target.value)}>{list.map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></div>
 <div className="shelf ct-trophies">{wins.map(h=><div key={h.edition}><CupIcon/>Copa #{h.edition}</div>)}{medals.map(x=><div key={x.season+'-'+x.div}><CupIcon div={x.div}/>Série {x.div} · T{x.season}</div>)}
 {!medals.length&&!wins.length&&<small>O primeiro título deste clube ainda está em disputa.</small>}</div></section>
}
function Stages({t,teams,selected,onSelect,cols}){
 const stages=useRef(null)
 return <div className="stages" ref={stages}>
 <label className="jump-stage">Ir para fase<select className={cls.input} value="" onChange={e=>{
 const target=stages.current.querySelectorAll('details')[Number(e.target.value)]
 if(target){target.open=true;target.scrollIntoView({block:'center'})}
 }}><option disabled value="">Escolha uma fase</option>{cols.flatMap((row,i)=>row.filter(([col])=>t.games.some(g=>g.col===col)).map(([col,label])=>[col,(i?'Repescagem · ':'')+label])).map(([col,label],i)=><option key={col} value={i}>{label}</option>)}</select></label>{cols.map((row,i)=><section key={i}><h3>{hasLower(t.format)?i?'Repescagem':'Chave superior':'Mata-mata'}</h3>
 {row.map(([col,label])=>{const games=t.games.filter(g=>g.col===col);if(!games.length)return null;
 return <details key={col} open={games.some(g=>g.id===selected)||(!selected&&games.some(g=>!g.result))}><summary>{label}<small>{games.filter(g=>g.result).length}/{games.length}</small></summary>
 {games.map(g=><div key={g.id}><MatchCard {...{g,t,teams,selected,onSelect}}/><NextStage g={g} t={t}/></div>)}</details>})}</section>)}</div>
}
function GameList({t,teams,selected,onSelect}){
 const [filter,F]=useState(''),[search,Q]=useState('');
 const games=t.games.filter(g=>(!filter||(filter==='done'?g.result:!g.result))&&[g.stage,...sides(g,t).map(id=>teamOf(teams,id)?.name)].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 return <><div className="fixture-filter"><input className={cls.input} aria-label="Buscar fase ou clube" placeholder="Buscar fase ou clube" value={search} onChange={e=>Q(e.target.value)}/><select aria-label="Situação do jogo" className={cls.input} value={filter} onChange={e=>F(e.target.value)}><option value="">Todos os jogos</option><option value="done">Encerrados</option><option value="pending">A disputar</option></select></div>
 {!games.length&&<p>Nenhum jogo corresponde aos filtros.</p>}{[...new Set(games.map(g=>g.stage))].map(stage=><details key={stage} className="ct-box short-stage" open={Boolean(filter||search||(games.find(g=>g.id===selected)||games[0]).stage===stage)}><summary>{stage} · {games.filter(g=>g.stage===stage&&g.result).length}/{games.filter(g=>g.stage===stage).length}</summary><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{games.filter(g=>g.stage===stage).map(g=><MatchCard key={g.id} {...{g,t,teams,selected,onSelect}}/>)}</div></details>)}</>
}

function Arena({data,leagueGame,home,away,match,onStart,speed,setSpeed,drama,setDrama,busy}){if(!home||!away)return <Panel className="p-7 text-center text-zinc-400">Selecione um confronto com os dois clubes definidos.</Panel>;const r=match?.result;if(!r&&(!validTeam(home)||!validTeam(away)))return <Panel className="p-5 text-amber-300">Elenco incompleto: {[home,away].filter(t=>!validTeam(t)).map(t=>t.name).join(' e ')}. Complete a escalação na aba Times antes de iniciar a partida.</Panel>;return <Panel className="mb-5 overflow-hidden p-4 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 text-sm font-bold text-amber-400"><Goal size={18}/> MANDO DE CAMPO • {match?.stage||'Amistoso'}</span>{classic(home.id,away.id)&&<span className="rounded bg-red-500/15 px-3 py-1 text-xs font-black text-red-400">🔥 CLÁSSICO OFICIAL</span>}</div><Stadium team={home}/><MatchScore home={home} away={away} score={r?.score} pen={r?.pen} label={r?'Fim de jogo':'Pré-jogo'}/>{!r&&validTeam(home)&&validTeam(away)&&<PreviewStats a={home} b={away}/>}{!r&&<MatchPreview data={data} stage={match?.stage} key={home.id+away.id} home={home} away={away}/>}<ScoreLine r={r} home={home} away={away}/>{r?<ResultDetails r={r} hideRatings={leagueGame}/>:<><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Speed speed={speed} setSpeed={setSpeed}/><Btn onClick={()=>setDrama(!drama)}>Drama Imprevisível: {drama?'ON':'OFF'}</Btn></div><div className="start-match mt-3 flex flex-wrap gap-2"><Btn gold disabled={busy} onClick={()=>onStart(false,false)}><Play size={16}/> Rodar Jogo Ao Vivo</Btn><Btn disabled={busy} onClick={()=>onStart(false,true)}><Flame size={16}/> Jogo com Drama Máximo (0.5x)</Btn><Btn disabled={busy} onClick={()=>onStart(true,false)}><FastForward size={16}/> Resultado Rápido</Btn></div></>}</Panel>}
function fullCommentary(text,clubs){let out=text||'';for(const t of clubs||[]){if(!t?.id||!t.name||t.id===t.name)continue;for(const [before,after] of [['GOOOOL DO ','!'],['Escanteio para ',';'],['',' joga com '],['Tiro livre para ','.'],['Arremesso lateral para ','.'],['Tiro de meta para ','.'],['',' trabalha a posse.']])out=out.split(before+t.id+after).join(before+t.name+after);}return out.replace(/\.{2}(?=\s|$)/g,'.');}
const liveEventLabels={goal:['⚽','Gol'],red:['🟥','Expulsão'],yellow:['🟨','Cartão amarelo'],save:['🧤','Defesa'],shot:['↗','Finalização'],post:['⚽','Na trave'],var:['VAR','Revisão'],penaltyMiss:['⚽','Pênalti perdido'],foul:['!','Falta'],offside:['⚑','Impedimento'],corner:['⚑','Escanteio'],injury:['+','Atendimento'],aura:['✦','Aura'],block:['◆','Bloqueio'],tackle:['◆','Desarme'],cross:['↗','Cruzamento'],clearance:['◆','Corte aéreo'],dribble:['↝','Drible'],pass:['↔','Passe'],passMiss:['↔','Passe errado'],build:['●','Posse'],throw:['↔','Lateral'],goalkick:['↗','Tiro de meta']};
const majorLiveEvents=new Set(['goal','red','yellow','save','shot','post','var','penaltyMiss','foul','offside','corner','injury','aura','block','clearance']);
function LiveCommentary({events,home,away,done,paused,penalties=[],currentAction}){const [filter,F]=useState('all');const clubs=[home,away];const list=events.filter(e=>filter==='all'||majorLiveEvents.has(e.type));return <Panel className="flex h-full min-h-0 flex-col overflow-hidden p-3 sm:p-4"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-black"><Radio size={17} className="text-red-400"/> Lance a lance</h3><span className="text-xs text-zinc-400">{done?'Encerrado':paused?'Pausado':'● Ao vivo'}</span></div><div className="mb-2 flex items-center gap-1 border-b border-zinc-700 pb-2"><Btn gold={filter==='all'} onClick={()=>F('all')}>Todos</Btn><Btn gold={filter==='highlights'} onClick={()=>F('highlights')}>Destaques</Btn><span className="ml-auto text-xs text-zinc-400">{list.length+penalties.length} {list.length+penalties.length===1?'lance':'lances'}</span></div>{!done&&<div className="mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2"><div className="text-[10px] font-bold uppercase text-emerald-300">Lance em execução</div><div className="text-sm">{currentAction||"Saída de bola"}</div></div>}<div className="min-h-[200px] max-h-[390px] flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-1 xl:min-h-0 xl:max-h-none" aria-label="Narração em ordem do lance mais recente"><div className="space-y-1.5">{[...penalties].reverse().map((p,i)=><div key={'pen-'+p.round+'-'+p.side} className="rounded-lg border border-zinc-700 bg-zinc-950/50 p-2 text-sm"><div className="mb-1 flex items-center gap-2 text-xs"><b className="font-mono text-amber-300">PÊN.</b><b className={p.success?'text-emerald-300':'text-red-300'}>{p.success?'⚽ Convertido':p.outcome==='save'?'🧤 Defesa':'Para fora'}</b><span className="ml-auto text-zinc-400">{p.score.join(' × ')}</span></div><p>{p.name} • {clubs[p.side]?.name}</p></div>)}{[...list].reverse().map((e,i)=>{const [symbol,label]=liveEventLabels[e.type]||['●','Lance'];const tint=e.type==='goal'?'border-emerald-500/40 bg-emerald-500/10 text-emerald-200':e.type==='red'?'border-red-500/40 bg-red-500/10 text-red-200':e.type==='yellow'?'border-amber-500/40 bg-amber-500/10 text-amber-200':e.type==='save'||e.type==='var'?'border-sky-500/30 bg-sky-500/5 text-sky-200':'border-zinc-700/60 bg-zinc-950/35 text-zinc-200';const club=clubs[['red','yellow','foul','save','block','tackle'].includes(e.type)?1-e.side:e.side];return <div key={e.minute+'-'+e.type} className={'rounded-lg border p-2 '+tint}><div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"><b className="font-mono tabular-nums text-amber-300">{minuteLabel(e.minute)}</b><span className="font-bold">{symbol} {label}</span><span className="ml-auto text-[10px] text-zinc-400">{club?.name}</span></div><p className="text-[13px] leading-relaxed">{fullCommentary(e.text,clubs)}</p>{e.type==='goal'&&e.assistName&&<div className="mt-1 text-xs text-emerald-300">Assistência: {e.assistName}</div>}</div>})}</div>{!list.length&&!penalties.length&&<p className="py-5 text-center text-sm text-zinc-400">{filter==='all'?'Aguardando os primeiros lances...':'Nenhum destaque registrado até o momento.'}</p>}</div></Panel>;}
function Live({data,navigate,session,onKickoff,teams,speed,setSpeed,paused,setPaused,onSkip,liveStep,phaseClock,nextGame,onNext,radarState}){const root=useRef(null);React.useLayoutEffect(()=>{if(session&&!session.opening&&!session.done&&window.innerWidth>=1024)window.scrollTo(0,0)},[session?.result.id,session?.opening]);const [zoom,Zoom]=useState(false),[floating,Float]=useState(false),[action,SetAction]=useState(null);useEffect(()=>SetAction(null),[session?.result.id]);const nextButton=nextGame&&<div className="my-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3"><div><div className="text-xs font-bold uppercase text-amber-300">Próximo jogo • {nextGame.stage}</div><div className="font-bold">{nextGame.label}</div></div><Btn gold onClick={onNext}><Play size={16}/> Iniciar próximo jogo <ChevronRight size={16}/></Btn></div>;if(!session)return <Panel className="p-5 text-center text-zinc-400">{nextButton||<><h2 className="text-lg text-white font-bold">Escolha a próxima transmissão</h2><div className="flex justify-center gap-3 mt-4"><Btn gold onClick={()=>navigate('cup')}>Campeonato</Btn><Btn onClick={()=>navigate('friendly')}>Amistoso</Btn></div></>}</Panel>;const r=session.result;const home=session.home||teamOf(teams,r.teams[0]),away=session.away||teamOf(teams,r.teams[1]);if(session.opening&&!session.done)return <MatchPreview data={data} stage={r.stage} key={r.id} home={home} away={away} onKickoff={onKickoff}/>;
 const done=session.done;const main=r.events.length*4;const inPen=!done&&liveStep>=main;const idx=done?r.events.length-1:Math.min(r.events.length-1,Math.floor(liveStep/4));const phase=done?3:liveStep%4;const event=r.events[idx];const visible=done?r.events:r.events.slice(0,Math.max(0,idx+(phase===3||inPen?1:0)));const pi=Math.max(0,Math.floor((liveStep-main)/3));const pp=(liveStep-main)%3;const penalty=inPen?r.penalties[pi]:null;const revealed=done?r.penalties:inPen?r.penalties.slice(0,pi+(pp===2?1:0)):[];const score=done?r.score:visible.at(-1)?.score||[0,0];const pen=done?r.pen:inPen?revealed.at(-1)?.score||[0,0]:null;const minute=done?r.end:liveStep===0?0:event?.minute||0;return <div ref={root} className="broadcast space-y-4"><Panel className={"tv-panel p-4 sm:p-6 "+(done?"finished-tv":"playing-tv")}><div className="tv-bar"><strong><Radio size={17}/> TERA TV</strong><span className="font-black text-red-400">{done?'● TRANSMISSÃO ENCERRADA':'● AO VIVO'} • {session.mode==='league'?(session.kind==='friendly'?'Liga':'Liga · Série '+session.div):'Copa'} • {r.stage}</span><span className="font-mono text-emerald-400">{inPen?'PÊNALTIS':done?'Fim • '+minuteLabel(minute):(minute>45?'2º tempo • ':'1º tempo • ')+minuteLabel(minute)}</span></div><div className="venue-live"><Stadium team={home}/></div><div className="sound-deck"><span className="ground-caption">{venue(home).name} · {matchGround(home,r.id).night?"Noite":"Dia"} · {matchGround(home,r.id).weather} · {home.formation} × {away.formation}</span><FieldTools root={root} clubId={((inPen?penalty?.side:event?.type==='goal'?event.side:0)===1?away:home).id} goal={inPen?pp===2&&penalty?.success:phase===3&&event?.type==='goal'} paused={paused} done={done}/><VoicePanel key={r.id} home={home} away={away} r={r} event={event} step={liveStep} phase={phase} penalty={penalty} pp={pp} paused={paused} done={done} speed={speed}/></div><div className="tv-plans">{[home,away].map((team,i)=><span key={team.id}>{team.formation} {event?.shifts?.[i]===1?' • Busca o empate':event?.shifts?.[i]===-1?' • Protege a vantagem':''} {(i===0)===(event?.minute<=45)?'→':'←'}</span>)}</div><div className="score-live"><MatchScore home={home} away={away} score={score} pen={pen} label={done?'Encerrado':paused?'Pausa':'Em jogo'}/></div><div className="feed-line"><MiniFeed events={visible} penalty={penalty} pp={pp}/></div>{done&&<><MatchDigest r={r}/><Highlights key={r.id} timeline={session.timeline} {...{r,home,away,radarState}}/></>}<div className="match-grid grid items-stretch gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"><div className="min-w-0">{!done&&<div className="field-strip"><b><TeamCrest team={home} size={27}/>{home.name}</b><strong>{score.join(' × ')}{inPen&&pen?' · Pên. '+pen.join(' × '):''}</strong><b>{away.name}<TeamCrest team={away} size={27}/></b></div>}{!done&&<LivePitch zoom={zoom} key={r.id} home={home} away={away} event={event} phase={phase} penalty={penalty} penPhase={pp} speed={speed} finished={done} paused={paused} phaseClock={phaseClock} liveStep={liveStep} endMinute={r.end} matchId={r.id} radarState={radarState} timeline={session.timeline} playbackBudget={session.playbackBudget} onAction={SetAction}/>}{!done&&<div className={'live-buttons my-3 flex flex-wrap gap-2 '+(floating&&!done?'ct-float':'')}><select aria-label="Velocidade da partida" className="air-speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.5,1,2,4].map(v=><option key={v} value={v}>{v}x</option>)}</select>
 <details className="air-options"><summary>Câmera e controles</summary>{!done&&<Btn onClick={()=>Zoom(!zoom)}>{zoom?'Campo inteiro':'Seguir bola'}</Btn>}{!done&&<Btn onClick={()=>Float(!floating)}>{floating?'Soltar':'Fixar controles'}</Btn>}</details><Btn disabled={done} onClick={()=>setPaused(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'Continuar':'Pausar'}</Btn><Btn disabled={done} onClick={onSkip}><FastForward size={16}/> Pular p/ Fim</Btn></div>}{done&&(nextButton||<div className="my-3 text-sm text-zinc-400">Nenhum próximo jogo disponível nesta competição.</div>)}</div><div className={done?'finished-feed':'min-w-0 xl:relative xl:min-h-0'}><div className={done?'':'tv-rail xl:absolute xl:inset-0'}>{!done&&<MatchPulse events={visible} home={home} away={away}/>}<LiveCommentary key={r.id} events={visible} home={home} away={away} done={done} paused={paused} penalties={revealed} currentAction={action}/></div></div></div>{minute>=90&&<div className="my-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm font-bold text-amber-300">AVISO OFICIAL DO 4º ÁRBITRO • {r.added?`+${r.added} minutos de acréscimo`:'Fim aos 90 minutos'}</div>}<ScoreLine r={done?r:null} events={visible} home={home} away={away}/>{(inPen||done&&r.pen)&&<div className="mt-4 rounded-xl border border-amber-500/30 p-4"><h3 className="font-black text-amber-400">Drama máximo • Pênaltis</h3>{penalty&&<div className="my-3 text-lg font-bold">{penalty.name} x {penalty.keeper} • {pp===0?'Respira fundo...':pp===1?'Partiu para a bola...':penalty.success?'🟢 GOL':penalty.outcome==='save'?'🧤 DEFENDEU':'🔴 FORA'}</div>}<div className="grid grid-cols-2 gap-3">{[0,1].map(i=><div key={i}><div className="mb-2 font-bold">{i?away.name:home.name}</div>{revealed.filter(p=>p.side===i).map((p,j)=><div key={j} className="border-t border-zinc-800 py-1 text-xs">{j+1}. {p.name} • {p.success?'🟢 GOL':p.outcome==='save'?'🧤 DEFENDEU':'🔴 FORA'} <span className="text-zinc-500">{p.score.join('×')}</span></div>)}</div>)}</div></div>}{!done&&<><MatchStats events={visible}/><Discipline events={visible.map(e=>({...e,text:fullCommentary(e.text,[home,away])}))}/></>}{done&&<><button type="button" className="return-score" onClick={()=>root.current?.querySelector('.tera-score')?.scrollIntoView({block:'center'})}>Voltar ao placar ↑</button><details className="ct-box"><summary>Estatísticas, disciplina e notas</summary><ResultDetails r={r}/></details></>}</Panel></div>}
function LeagueRatings({t,current,teams}){
 const played=t.games.filter(g=>g.result).reverse();
 const [id,select]=useState(current?.result?current.id:'');
 const game=played.find(g=>g.id===id)||played[0];
 return <Panel className="p-4">{game?<><label>Partida concluída<select className={cls.input} value={game.id} onChange={e=>select(e.target.value)}>
 {played.map(g=><option key={g.id} value={g.id}>Rodada {g.round} · {sides(g,t).map(x=>teamOf(teams,x)?.name).join(' × ')} · {g.result.score.join('–')}</option>)}</select></label><PlayerRatings r={game.result}/></>:<p>As notas dos atletas aparecem após o primeiro jogo desta série.</p>}</Panel>
}
function Standings({t,teams,div}){const [column,Column]=useState("SG");const [full,Full]=useState(false);return <>{div&&<TableTrend key={div} {...{div,t,teams}}/>}<button type="button" className="rank-toggle" aria-pressed={full} onClick={()=>Full(!full)}>{full?'Resumo da tabela':'Todas as colunas →'}</button>{!full&&<label className="column-choice">Coluna extra<select value={column} onChange={e=>Column(e.target.value)}>{['SG','V','E','D','GP','GC'].map(k=><option key={k}>{k}</option>)}</select></label>}<div className={'rank-table overflow-x-auto '+(full?'':'rank-mini')} tabIndex={0} role="region" aria-label="Classificação, deslize para ver todas as colunas"><table className="w-full whitespace-nowrap text-left text-sm"><thead className="text-xs text-zinc-500"><tr>{['#','Clube','OVR','P','J','V','E','D','GP','GC','SG'].map(x=><th key={x} className="p-2">{!full&&x==='SG'?<><span className="sm-stat">{column}</span><span className="wide-stat">SG</span></>:x}</th>)}</tr></thead><tbody>{standings(t).map((r,i)=>{const team=teamOf(teams,r.id);return <tr key={r.id} className={`border-t border-zinc-800 ${div&&i<4&&div!=='A'?'bg-emerald-500/5':div&&i>=16&&div!=='D'?'bg-red-500/5':''}`}><td className={`p-2 font-bold ${div&&i<4&&div!=='A'?'text-emerald-400':div&&i>=16&&div!=='D'?'text-red-400':'text-zinc-400'}`}>{i+1}{div&&i===0&&r.J>0&&<span title="Líder"> ★</span>}</td><td className="p-2"><div className="flex items-center gap-2"><TeamCrest team={team} size={div?44:27} className={div?"league-badge":""}/><span className={RAW.some(x=>x[0]===r.id)?'font-bold text-amber-300':'text-zinc-300'}>{team?.name||r.id}</span>{div&&<FormDots t={t} id={r.id}/>}</div></td><td className="text-zinc-400">{strength(team).ovr.toFixed(1)}</td>{['P','J','V','E','D','GP','GC','SG'].map(k=><td key={k} className={`p-2 ${k==='P'?'font-black text-amber-300':''}`}>{!full&&k==='SG'?<><span className="sm-stat">{r[column]}</span><span className="wide-stat">{r.SG}</span></>:r[k]}</td>)}</tr>})}</tbody></table></div></>}
function MatchCard({g,t,teams,selected,onSelect}){const ids=sides(g,t);return <button type="button" onClick={()=>onSelect(g.id)} className={`tera-fixture relative w-full min-w-[180px] rounded-xl border p-3 text-left ${selected===g.id?'border-amber-500 bg-amber-500/10':'border-zinc-700 bg-zinc-950 hover:border-zinc-500'}`}><div className="mb-2 flex justify-between text-[10px] uppercase text-zinc-400"><span>{g.stage}</span><span className={g.result?'text-emerald-400':''}>{g.result?'FT':ids.every(Boolean)?'PRONTO':'A DEFINIR'}</span></div>{classic(...ids)&&<div className="mb-1 text-[10px] font-bold text-red-400">🔥 CLÁSSICO</div>}{ids.map((id,i)=><div key={i} className="flex items-center gap-2 py-1 text-sm"><TeamCrest team={teamOf(teams,id)} size={28}/><span className={`flex-1 ${g.result&&winner(g.result)===id?'font-bold text-emerald-300':''}`}>{teamOf(teams,id)?.name||'A definir'}</span><b>{g.result?.score[i]??'—'}</b></div>)}{g.result?.pen&&<div className="text-right text-xs text-amber-300">Pên. {g.result.pen.join(' × ')}</div>}</button>}
function Bracket({t,teams,selected,onSelect,view}){if(!t)return null;const cols=hasLower(t.format)?[[...(hasPrelim(t.format)?[['pre','Preliminar']]:[]),['uq','Quartas'],['us','Semifinais'],['uf','Final Superior'],['gf','Grande Final']],[['l1','Repescagem R1'],['l2','R2'],['ls','Semi Repescagem'],['lf','Final Repescagem']]]:[[['pre','Preliminar'],['q','Quartas'],['s','Semifinais'],['f','Grande Final'],['b','Bronze']]];if(view==='list'||t.format==='league')return <GameList {...{t,teams,selected,onSelect}}/>;return <><Stages {...{t,teams,selected,onSelect,cols}}/><div className="wide-tree space-y-5">{cols.map((row,i)=><Panel key={i} className="overflow-x-auto p-4"><div className="mb-4 text-xs font-black uppercase tracking-widest text-amber-400">{hasLower(t.format)?(i?'Lower Bracket • Repescagem':'Upper Bracket • Caminho da glória'):'Chave eliminatória'}</div><div className="flex min-w-max gap-8">{row.map(([col,title],j)=><div key={col} className="relative flex w-52 flex-col"><div className="mb-3 text-center text-sm font-bold text-zinc-400">{title}</div><div className="flex flex-1 flex-col justify-around gap-5">{t.games.filter(g=>g.col===col).map(g=><div key={g.id} className="relative"><MatchCard {...{g,t,teams,selected,onSelect}}/>{j<row.length-1&&<div className="absolute left-full top-1/2 h-px w-8 bg-zinc-600"><ChevronRight size={15} className="absolute right-0 -top-[7px] text-zinc-500"/></div>}</div>)}</div></div>)}</div></Panel>)}</div></>}
function PlayerCard({p,t}){
 const change=p.ovr-(p.initialOvr??p.ovr);
 return <div className="athlete-view"><div style={{'--club':t.color,borderColor:p.ovr>=85?'#87f8ff':p.ovr>=75?'#facc64':p.ovr>=65?'#cbd5e1':'#d59c78'}} className="player-pass relative overflow-hidden rounded-2xl border p-5" >
 <div className="card-ribbon"><span> {p.ovr>=85?'Diamante':p.ovr>=75?'Ouro':p.ovr>=65?'Prata':'Bronze'} • {p.pos}</span><span>{trait(p)}</span></div>
 <div className="flex justify-between items-center"><div className="kit-mark" aria-hidden="true"><Kit club={t} keep={p.pos==='GOL'} number={squadNo(t,p,Math.max(0,tacticalLineup(t).findIndex(x=>x.player?.id===p.id)))}/></div><div><div className="text-5xl font-black text-amber-300">{p.ovr}</div><div className="font-bold">{p.pos}</div></div><TeamCrest team={t} size={78}/></div><div className="mt-3 text-2xl font-black">{p.name}</div><div className="text-sm text-zinc-400">{t.name}</div><div className="mt-3 rounded bg-amber-500/10 p-2 text-sm text-amber-300">✦ {p.aura}{p.competitionDevelopment?.some(x=>x.average>=8)&&<strong className="block">★ Destaque • média 8+</strong>}{p.careerGames>=50&&<strong className="block">◆ Veterano • {p.careerGames} jogos</strong>}</div><div className="mt-4 grid grid-cols-3 gap-2">{(p.pos==='GOL'?[['ELA','div'],['MAN','hand'],['REP','kick'],['REF','ref'],['POS','gpos'],['RIT','acc']].map(([a,k])=>[a,Math.round(detailValue(withDetails(p).detail,k))]):['RIT','CHU','PAS','DRI','DEF','FÍS'].map((a,i)=>[a,groupRatings(withDetails(p).detail)[i]])).map(([a,v])=><div key={a} className="rounded bg-black/30 p-2 text-center"><div className="text-xs text-zinc-400">{a}</div><div className="text-xl font-black">{v}</div><progress value={v} max="99" aria-label={a}/></div>)}</div></div>
 <GrowthPlot p={p}/>{p.collective!=null&&<small>Último ajuste coletivo de atributos · {p.collective>0?'+':''}{p.collective.toFixed(2)}</small>}<div className="growth-strip"><span>OVR inicial <b>{p.initialOvr??p.ovr}</b></span><strong>{change>0?'+':''}{change} OVR</strong><span>Atual <b>{p.ovr}</b></span></div>
 <Panel className="p-4"><p className="mb-3 text-sm text-zinc-300"><b>{trait(p)}</b> • {({Decisivo:'Busca mais finalizações após os 70 minutos.',Criativo:'Participa mais dos passes e cruzamentos.',Ousado:'Assume mais dribles.',Regular:'Menor variação nos treinos.'})[trait(p)]}</p><h3 className="mb-2 font-black text-amber-300">Desenvolvimento individual</h3><div className="grid grid-cols-2 gap-2 text-sm"><span>OVR inicial: {p.initialOvr??p.ovr}</span><span>Variação total: {p.ovr-(p.initialOvr??p.ovr)>=0?'+':''}{p.ovr-(p.initialOvr??p.ovr)}</span><span>Moral: {p.morale??70}/100</span><span>Condição: {p.fitness??90}/100</span><span>Última nota: {p.lastRating??'—'}</span><span>Jogos: {p.careerGames||0}</span><span>Treino: {p.lastTraining??'—'}</span><span>Desempenho: {p.lastPerformance??'—'}</span>{p.lastContext?.startsWith('Copa #')&&<span className="col-span-2 text-emerald-300">{p.lastContext} • Mérito +{p.lastMerit} antes dos pesos e do ajuste por OVR</span>}</div>{p.competitionDevelopment?.length>0&&<div className="mt-4 rounded-lg border border-amber-500/25 p-3"><h4 className="mb-2 font-bold text-amber-300">Avaliações de fim de campeonato</h4>{p.competitionDevelopment.map((x,i)=><div key={i} className="mb-2 border-b border-zinc-800 pb-2 text-xs"><b>{x.context}</b> • {x.games} jogos • Nota média {x.average.toFixed(2)}<div>Gols: {x.goals} • Assistências: {x.assists} • Bônus de atributos: +{x.bonus.toFixed(2)} • OVR {x.before} → {x.after}</div></div>)}</div>}{p.development?.length>0&&<div className="mt-4 overflow-auto"><h4 className="mb-2 text-xs font-bold uppercase text-zinc-400">Últimas avaliações</h4><table className="w-full text-left text-xs"><thead className="text-zinc-400"><tr>{["Jogo","OVR","Nota","Treino","Campo","Extra"].map(x=><th key={x} className="p-1">{x}</th>)}</tr></thead><tbody>{p.development.map(x=><tr key={x.game} className="border-t border-zinc-800"><td>{x.game}</td><td>{x.ovr}</td><td>{x.rating}</td><td>{x.training}</td><td>{x.performance}</td><td>{x.extra}</td></tr>)}</tbody></table></div>}</Panel><p className="text-sm leading-relaxed text-zinc-300">{p.story}</p></div>}
function PlayerCatalog({teams,onPlayer,selection,update}){
 const {size=100,pair=['','']}=selection;
 const Size=size=>update({size}),Pair=pair=>update({pair});
 const desk=useDesktop(),limit=desk?size:20;const [sort,Sort]=useState('ovr');const rating=p=>sort==='ovr'?p.ovr:ability(p,sort);const [page,setPage]=useState(0);const [q,Q]=useState(''),[club,C]=useState(''),[sec,S]=useState('');const list=useMemo(()=>teams.flatMap(t=>t.players.map(p=>({p,t}))).filter(({p,t})=>(!club||t.id===club)&&(!sec||SECTOR(p.pos)===sec)&&p.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>rating(b.p)-rating(a.p)),[teams,q,club,sec,sort]);const pages=Math.ceil(list.length/limit),index=Math.max(0,Math.min(page,pages-1));
 useEffect(()=>setPage(0),[q,club,sec,sort,limit]);
 const controls=pages>1&&<div className="flex items-center justify-between my-3 gap-2 text-xs text-zinc-300"><Btn disabled={!index} onClick={()=>{setPage(index-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick {...{pages,setPage,index}}/><Btn disabled={index+1>=pages} onClick={()=>{setPage(index+1);window.scrollTo(0,0)}}>Próxima</Btn></div>;
 return <><Heading icon={Users} title="Jogadores" sub={`${list.length} atletas encontrados`}/><div className="catalog-search mb-4"><input className={cls.input} aria-label="Buscar atleta" placeholder="Buscar atleta..." value={q} onChange={e=>Q(e.target.value)}/><details className="ct-box"><summary>Filtros e ordem {club||sec||sort!=='ovr'?'· ativos':''}</summary><div className="grid gap-2 sm:grid-cols-3"><select className={cls.input} value={club} onChange={e=>C(e.target.value)}><option value="">Todos os clubes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select><select className={cls.input} value={sec} onChange={e=>S(e.target.value)}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Ordenar por" className={cls.input} value={sort} onChange={e=>Sort(e.target.value)}>{Object.entries({ovr:'OVR',pace:'Ritmo',finish:'Finalização',pass:'Passe',defend:'Defesa',dribble:'Drible',keeper:'Goleiro'}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></details></div>{desk&&<PageSize size={size} Size={Size} count={list.length}/>}<Comparison teams={teams} picks={pair} change={Pair}/>{controls}{!list.length&&<Panel className="p-5">Nenhum atleta encontrado. <Btn onClick={()=>{C('');Q('');S('')}}>Limpar filtros</Btn></Panel>}<div key={index+"-"+q+club+sec+sort+limit} className="cards-grid grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{list.slice(index*limit,(index+1)*limit).map(({p,t})=><div key={p.id} className="pick-card"><button onClick={()=>onPlayer(p,t)} className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-left hover:border-amber-500"><div className="flex items-center justify-between"><span className="text-xl font-black text-amber-300">{p.ovr}</span><TeamCrest team={t} size={34}/></div><div className="mt-2 font-bold">{p.name}</div><div className="text-xs text-zinc-400">{p.pos} • {t.name}{sort!=='ovr'&&' · '+rating(p).toFixed(1)}</div></button><button aria-pressed={pair.includes(p.id)} onClick={()=>{const ids=pair.filter(x=>x&&x!==p.id);if(!pair.includes(p.id))ids.push(p.id);const n=ids.slice(-2);Pair([n[0]||'',n[1]||'']);if(n.length===2)window.scrollTo(0,0)}}>{pair.includes(p.id)?'✓ Selecionado':'+ Comparar'}</button></div>)}</div>{controls}</>}
function MatchLink({r,teams,label='Ver súmula'}){
 const [open,Open]=useState(false);
 if(!r)return null;
 const names=r.teams.map((id,i)=>r.teamSnapshot?.[i]?.name||teamOf(teams,id)?.name||id);
 return <><button type="button" className="report-link" onClick={()=>Open(true)}>{label}</button>
 {open&&<Modal title={r.stage||'Súmula'} onClose={()=>Open(false)}><h3 className="text-lg font-bold">{names.join(' × ')}</h3>
 <ScoreLine r={r}/><ArchiveReplay r={r} names={names}/><ResultDetails r={r}/></Modal>}</>
}
function AthleteMatches({player,t,teams}){
 const [open,Open]=useState(false);
 return <><button type="button" className="report-link" onClick={()=>Open(true)}>{player.name}</button>
 {open&&<Modal title={player.name+' · '+player.j+' jogos'} onClose={()=>Open(false)}>
 {t.games.map(g=>{
  const r=g.result,p=r?.stats?.find(x=>x.id===player.id);
  if(!p)return null;
  return <div className="ct-box" key={r.id}><MatchLink r={r} teams={teams} label={r.stage+' · '+r.teams.map(id=>teamOf(teams,id)?.name||id).join(' × ')}/>
   <p>{p.g} G · {p.a} A · Nota {p.rating.toFixed(1)} · Influência {p.influence}</p></div>
 })}</Modal>}</>
}
function Impact({t,teams}){
 const [minimum,Minimum]=useState('1');const [size,Size]=useState(100),desk=useDesktop(),limit=desk?size:12,[search,Search]=useState(''),[metric,Metric]=useState('influence');const [page,setPage]=useState(0);const [sector,S]=useState('');const [club,C]=useState('');const rows=useMemo(()=>aggregate(t).filter(p=>p.j>=Math.max(1,Number(minimum))&&(!sector||SECTOR(p.pos)===sector)&&(!club||p.team===club)&&(p.name.toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>b[metric]-a[metric]||b.rating-a.rating),[t,club,sector,minimum,search,metric,desk]);const pages=Math.ceil(rows.length/limit),idx=Math.max(0,Math.min(page,pages-1)),slice=rows.slice(idx*limit,(idx+1)*limit);
 useEffect(()=>setPage(0),[club,sector,minimum,search,metric,limit]);
 const pagination=pages>1&&<div className="flex items-center justify-between my-3 gap-2 text-xs"><Btn disabled={!idx} onClick={()=>{setPage(idx-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick {...{pages,setPage}} index={idx}/><Btn disabled={idx+1>=pages} onClick={()=>{setPage(idx+1);window.scrollTo(0,0)}}>Próxima</Btn></div>;
 return <><Heading icon={ChartNoAxesCombined} title="Impacto & Dados" sub="Rede de informações • desempenho acumulado"/><details className="filter-drawer"><summary>Filtros avançados e cálculo da influência{club||sector||+minimum>1?' · ativos':''}</summary><p>Somamos a nota, 8 por gol, 5 por assistência, 3 por aura, 2 por defesa, 1 por passe-chave e 3 pela vitória. Arredondamos por partida e somamos a campanha.</p><div className="data-filters"><label>Mínimo de jogos<input aria-label="Mínimo de jogos" type="number" className={cls.input} min="1" value={minimum} onChange={e=>Minimum(e.target.value)}/></label><select className={cls.input} aria-label="Posição em campo" value={sector} onChange={e=>S(e.target.value)}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(x=><option key={x}>{x}</option>)}</select><select className={cls.input} value={club} onChange={e=>C(e.target.value)}><option value="">Todos os clubes</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div></details><div className="exchange"><input className={cls.input} value={search} aria-label="Buscar em Impacto" placeholder="Buscar atleta…" onChange={e=>Search(e.target.value)}/><select className={cls.input} aria-label="Classificar por" value={metric} onChange={e=>Metric(e.target.value)}>{Object.entries({influence:'Influência',rating:'Nota média',g:'Gols',a:'Assistências',aura:'Auras',j:'Jogos'}).map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></div>{desk&&<PageSize {...{size,Size}} count={rows.length}/>}<Panel className="mt-3 overflow-x-auto p-3">
 {pagination}<div className="md:hidden">{slice.map(p=><article className="impact-row" key={p.id}><div className="flex items-center gap-2"><TeamCrest team={teamOf(teams,p.team)} size={32}/><div className="flex-1"><AthleteMatches player={p} t={t} teams={teams}/><div className="text-xs text-zinc-400">{teamOf(teams,p.team)?.name}</div></div><div className="text-right"><strong className="text-emerald-300">{p.influence}</strong><div className="text-xs text-zinc-400">Influência</div></div></div>
 <dl>{[['Jogos',p.j],['Gols',p.g],['Assist.',p.a],['Auras',p.aura],['Nota',p.rating.toFixed(2)]].map(([l,v])=><div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl></article>)}</div>
 <div className="impact-view" data-sort={metric} key={[idx,metric,search,club,sector,limit].join("-")}><table className="hidden md:table w-full whitespace-nowrap text-left text-sm"><thead className="text-zinc-400"><tr>{['Atleta','Clube','J','G','A','Auras','Nota média','Influência'].map((x,i)=>{const active=desk&&['','','j','g','a','aura','rating','influence'][i]===metric;return <th key={x} aria-sort={active?'descending':undefined} className="p-2">{x}{active?' ↓':''}</th>})}</tr></thead><tbody>{slice.map(p=><tr key={p.id} className="border-t border-zinc-800"><td className="p-2 font-bold"><AthleteMatches player={p} t={t} teams={teams}/></td><td>{teamOf(teams,p.team)?.name||p.team}</td><td>{p.j}</td><td>{p.g}</td><td>{p.a}</td><td>{p.aura}</td><td>{p.rating.toFixed(2)}</td><td className="font-black text-amber-400">{p.influence}</td></tr>)}</tbody></table></div>{!rows.length&&<p className="p-4 text-zinc-400">{search||club||sector||Number(minimum)>1?'Nenhum atleta com esses filtros.':'As estatísticas serão liberadas após o primeiro jogo.'}</p>}{pagination}</Panel>{rows.length>0&&<ImpactGraph {...{rows,t}}/>}</>}
function Press({t,teams,scope,division,onDivision,news:feed=[]}){
 const [topic,Topic]=useState(''),items=feed.filter(n=>n.context===scope||n.context?.startsWith(scope+' • '));
 const news=items.filter(n=>!topic||n.type===topic);
 useEffect(()=>Topic(''),[scope]);const games=t?.games||[];const done=games.filter(g=>g.result);const next=games.filter(g=>!g.result&&sides(g,t).every(Boolean)).slice(0,10);return <><Heading icon={Newspaper} title="Imprensa Tera" sub={scope}/>{division&&<div className="mb-4 flex flex-wrap gap-2">{DIVS.map(k=><Btn key={k} gold={k===division} onClick={()=>onDivision(k)}>Série {k}</Btn>)}</div>}<Editorial {...{done,teams,scope,next,t}}/><RoundEdition key={scope} {...{games,t,teams}}/><div className="news-layout"><Panel className="mb-4 p-4"><h3 className="mb-2 font-black text-amber-300">Bastidores • Central de notícias</h3>{!!items.length&&<select aria-label="Tema das notícias" className={cls.input+' mb-3'} value={topic} onChange={e=>Topic(e.target.value)}><option value="">Todos os temas</option>{[...new Set(items.map(n=>n.type))].map(x=><option key={x}>{x}</option>)}</select>}<p className="mb-3 text-xs text-zinc-500">Histórias e acontecimentos inteiramente fictícios da simulação. Não são fatos sobre pessoas reais.</p><div className="news-feed">{groupNews(news.slice(0,60)).map(([stage,entries])=><section key={stage}><h4 className="font-bold text-emerald-300">{stage} · {entries.length}</h4>{entries.map(n=><div key={n.id} className="border-t border-zinc-800 py-3"><div className="text-xs font-bold text-sky-400">{n.type} • {n.team} • {n.context}</div><p className="mt-1 text-sm">{n.text}</p></div>)}</section>)}{!news.length&&<p className="text-sm text-zinc-400">Os primeiros acontecimentos surgem depois das partidas.</p>}</div></Panel><div><details className="ct-box"><summary>Palpites dos jornalistas · {next.length}</summary>{next.map(g=>{const [a,b]=sides(g,t).map(id=>teamOf(teams,id));const f=strength(a).ovr>=strength(b).ovr?a:b;return <details key={g.id} className="round-note"><summary>{a.name} × {b.name}</summary><PressDesk {...{a,b,f,g,done}}/></details>})}{!next.length&&<p className="text-zinc-400">Nenhum confronto definido.</p>}</details><details className="ct-box"><summary>Craques em destaque • pós-jogo</summary>{done.slice(-12).reverse().map(g=><div key={g.id} className="border-t border-zinc-800 py-3 text-sm"><b>{g.result.teams.map(id=>teamOf(teams,id)?.name||id).join(' × ')} • {g.result.score.join(' × ')}</b><p className="text-emerald-300">{g.result.mvp?.name} foi o destaque, nota {g.result.mvp?.rating}.</p><p className="text-zinc-400">Destaque em números · {g.result.mvp?.g||0} gols · {g.result.mvp?.a||0} assistências · {g.result.mvp?.saves||0} defesas</p></div>)}{!done.length&&<p className="text-zinc-400">Aguardando partidas encerradas.</p>}</details></div></div></>}
function ChampionshipEvaluation({evaluation}){if(!evaluation)return null;return <div className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-xs"><b className="text-amber-300">Avaliação final • {evaluation.context}</b><div className="mt-1 grid grid-cols-2 gap-1"><span>Partidas: {evaluation.games}</span><span>Atletas avaliados: {evaluation.players}</span><span>Nota média: {evaluation.meanRating.toFixed(2)}</span><span>Bônus médio: +{evaluation.meanBoost.toFixed(2)}</span><span>OVR subiu: {evaluation.improved} atletas</span></div>{evaluation.clubs&&<details><summary>OVR antes e depois do bônus coletivo</summary>{evaluation.clubs.map((t,i)=><p key={i}>{t.name} · {t.before.toFixed(1)} → {t.after.toFixed(1)}</p>)}</details>}{evaluation.top?.slice(0,5).map(p=><div key={p.team+':'+p.id} className="mt-1 flex justify-between"><span>{p.name} • {p.games}J • {p.average.toFixed(2)}</span><span className="text-emerald-300">+{p.bonus.toFixed(2)}</span></div>)}</div>;}
function Hall({history,league,teams}){const [visible,More]=useState(8),[filter,Filter]=useState('');return <><Heading icon={Trophy} title="Hall da Fama" sub="Títulos da Copa e da Liga Tera"/><ClubHonors {...{teams,history,league}} id={filter} Select={Filter}/>{!filter&&<><TitleTimeline {...{history,league,teams}}/><HonourBoard {...{history,league,teams}}/><TrophyRoom teams={teams} history={history} league={league}/><h3 className="season-title">Campeões por edição</h3><div className="hall-cards grid gap-4 md:grid-cols-2">{history.slice(0,visible).map(h=><Panel key={h.edition} className="p-5"><div className="flex items-center justify-between"><div className="text-sm font-black text-amber-400">EDIÇÃO #{h.edition}</div><span className="text-xs text-zinc-400">{h.date||'Histórico oficial'}</span></div><div className="my-4 flex items-center gap-4"><TeamCrest team={teamOf(teams,h.championId)} size={82}/><div><div className="text-xs uppercase text-amber-300">Campeão</div><h3 className="text-xl font-black">{h.champion}</h3>{h.unbeaten&&<strong className="text-emerald-300">Invicto no tempo normal</strong>}<p className="text-zinc-400">{h.creator}</p></div></div><div className="space-y-1 text-sm">{h.runner&&<p>🥈 {h.runner}</p>}{h.bronze&&<p>🥉 {h.bronze}</p>}{h.star&&<p>⭐ Craque • {h.star}</p>}{h.mvp&&<p>🏅 MVP da final • {h.mvp}</p>}</div><ChampionshipEvaluation evaluation={h.evaluation}/>{h.campaign&&<div className="mt-3 space-y-1 border-t border-zinc-800 pt-3 text-xs text-zinc-400">{h.campaign.map(x=><div key={x}>{x}</div>)}</div>}</Panel>)}</div>{league?.archive?.length>0&&<><h3 className="my-4 text-lg font-black">Histórico • Liga Tera</h3>{league.archive.slice(0,visible).map(a=><Panel key={a.season} className="mb-3 p-4"><b>Temporada {a.season}</b><div className="mt-2 grid gap-2 sm:grid-cols-4">{DIVS.map(d=><div key={d} className="rounded bg-zinc-950 p-3"><span className="text-amber-400">Série {d}</span><div>{teamOf(league.clubs,a.champions[d])?.name}</div></div>)}</div><ChampionshipEvaluation evaluation={a.evaluation}/></Panel>)}</>}{Math.max(history.length,league?.archive?.length||0)>visible&&<Btn onClick={()=>More(visible+8)}>Ver mais edições</Btn>}</>}</>}
function Roster({teams,t,onPlayer,onAdd,canAdd,onCrest,busy}){const [sub,S]=useState('rank'),[club,C]=useState(teams[0]?.id||''),[kind,K]=useState('player');const [name,N]=useState(''),[creator,Cr]=useState(''),[coach,Co]=useState(''),[pos,P]=useState('CA'),[ovr,O]=useState(55),[story,St]=useState('');const current=teamOf(teams,club)||teams[0];const [sector,Sector]=useState('');const [metric,Metric]=useState('g');const ranks=aggregate(t).filter(p=>!sector||SECTOR(p.pos)===sector);const submit=e=>{e.preventDefault();if(!name.trim())return;if(kind==='player'){if(!current)return;onAdd({kind,club:current.id,p:athlete(uid(),name.trim(),pos,clamp(+ovr,50,99),story)});}else{onAdd({kind,team:{id:'CUSTOM-'+uid().slice(0,6),name:name.trim(),creator:creator||'Personalizado',coach:coach||'A definir',formation:'4-3-3',motto:story||'Futebol e união',color:'#fbbf24',bg:'#27272a',players:[]}});}N('');St('');};return <><Heading icon={Goal} title="Artilharia & Elencos"/><div className="roster-menu mb-4 flex flex-wrap gap-2">{[['rank','Artilharia & Garçons'],['club','Clubes & Campinho Tático (11)'],['add','Inscrever Jogador / Clube']].map(([v,l])=><Btn className={v==='add'?'md:ml-auto':''} key={v} gold={sub===v} onClick={()=>S(v)}>{l}</Btn>)}</div>{sub==='rank'&&<select aria-label="Setor do ranking" className={cls.input} value={sector} onChange={e=>Sector(e.target.value)}><option value="">Todos os setores</option>{['GOL','ZAG','MEI','ATA'].map(v=><option key={v}>{v}</option>)}</select>}{sub==='rank'&&<div className="rankings"><div className="quick-path">{[['g','Gols'],['a','Assistências'],['rating','Notas']].map(([v,l])=><button key={v} aria-pressed={metric===v} onClick={()=>Metric(v)}>{l}</button>)}</div>{[['g','Top 10 Gols'],['a','Top 10 Assistências'],['rating','Top 10 por nota média']].filter(([v])=>metric===v).map(([k,label])=><Panel key={k} className="p-4"><h3 id={'rank-'+k} className="mb-3 font-black text-amber-400">{label}</h3>{!ranks.some(x=>x[k]>0)&&<p className="plot-empty">Aguardando o primeiro registro da competição.</p>}{[...ranks].filter(p=>p[k]>0).sort((a,b)=>b[k]-a[k]||b.influence-a.influence).slice(0,10).map((p,i)=><div key={p.id} className="flex items-center gap-2 border-t border-zinc-800 py-3"><span className="text-zinc-500">{['🥇','🥈','🥉'][i]||i+1}</span><TeamCrest team={teamOf(teams,p.team)} size={32}/><div className="flex-1"><b>{p.name}</b><div className="text-xs text-zinc-400">{p.team} · {p.j} jogos {k!=='rating'&&' · '+(p[k]/p.j).toFixed(2)+'/jogo'}</div></div><b className="text-emerald-400">{k==='rating'?p[k].toFixed(2):p[k]}</b></div>)}{!ranks.length&&<p className="text-zinc-400">Nenhum jogo disputado.</p>}</Panel>)}</div>}{(sub==='club'||sub==='add')&&<select className={cls.input} value={current?.id||''} onChange={e=>C(e.target.value)}>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>}{sub==='club'&&current&&<Panel className="mt-4 p-4"><div className="mb-4 flex items-center gap-4"><TeamCrest team={current} size={88}/><div><h3 className="text-xl font-black">{current.name}</h3><p className="text-sm text-zinc-400">{current.coach} • {current.formation}</p><p className="text-sm text-amber-300">{current.motto}</p></div></div><div className="mb-4 flex flex-wrap items-center gap-2"><label className={`${cls.btn} cursor-pointer`}>Enviar escudo original<input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)onCrest(current.id,f);e.target.value="";}}/></label>{current.crestData&&<Btn disabled={busy} onClick={()=>onCrest(current.id,null)}>Restaurar SVG</Btn>}<span className="text-xs text-zinc-400">PNG, JPG ou WEBP • 1 escudo por arquivo</span></div><div className="mb-4 grid grid-cols-4 gap-2">{Object.entries(strength(current)).map(([k,v])=><div key={k} className="rounded bg-zinc-950 p-3 text-center"><div className="text-xs uppercase text-zinc-400">{{ovr:'OVR',atk:'ATA',mid:'MEI',def:'DEF'}[k]}</div><b className="text-xl text-amber-300">{v.toFixed(1)}</b></div>)}</div><TacticalPitch team={current} onPlayer={onPlayer}/><div className="mt-3 grid gap-2 sm:grid-cols-2">{current.players.map(p=><button key={p.id} onClick={()=>onPlayer(p,current)} className="flex items-center justify-between rounded bg-zinc-950 p-2 text-left text-sm"><span>{p.pos} • {p.name}</span><b className="text-amber-300">{p.ovr}</b></button>)}</div></Panel>}{sub==='add'&&<Panel className="mt-4 p-4">{!canAdd?<p className="text-zinc-400">Inscrições manuais disponíveis na Copa tradicional. A Liga mantém 80 clubes fixos.</p>:<form onSubmit={submit} className="space-y-3 registration"><strong>Central de inscrições</strong><p>{kind==='player'?'Confira a posição e o OVR antes de inscrever o atleta.':'Defina o nome e a identidade do clube.'}</p><div className="flex gap-2"><Btn gold={kind==='player'} onClick={()=>K('player')}>Novo atleta</Btn><Btn gold={kind==='club'} onClick={()=>K('club')}>Novo clube</Btn></div><label className="register-label"><BadgePreview {...{kind,current,name,pos,ovr,creator}}/>Nome<input required className={cls.input} placeholder="Nome" value={name} onChange={e=>N(e.target.value)}/></label>{kind==='player'?<><label className="register-label">Posição<select className={cls.input} value={pos} onChange={e=>P(e.target.value)}>{POS.map(p=><option key={p}>{p}</option>)}</select></label><label className="block text-sm">OVR <input type="number" min="50" max="99" value={ovr} onChange={e=>O(e.target.value)} className={cls.input}/></label></>:<><label className="register-label">Criador<input className={cls.input} placeholder="Criador" value={creator} onChange={e=>Cr(e.target.value)}/></label><label className="register-label">Técnico<input className={cls.input} placeholder="Técnico" value={coach} onChange={e=>Co(e.target.value)}/></label></>}<label className="register-label">{kind==='player'?'História':'Lema'}<textarea className={cls.input} placeholder={kind==='player'?'História':'Lema'} value={story} onChange={e=>St(e.target.value)}/></label><button className={cls.gold} type="submit"><Plus size={16}/> Inscrever</button></form>}</Panel>}</>}
function PlanInfo({team}){
 const m=mentality(team),adapted=tacticalLineup(team).filter(z=>z.player&&z.pos!==z.player.pos);
 return <div className="plan-box" data-plan={m}>
 <div className="flex flex-wrap items-center justify-between gap-2"><strong>{m>0?'Ofensiva':m<0?'Defensiva':'Equilibrada'}</strong><span>{adapted.length?adapted.length+' adaptações':'Posições naturais'}</span></div>
 <p>{plans[team.formation]?.[1]}</p>
 <div className="plan-bars">{['Pressão','Apoio','Cobertura'].map((label,i)=><div key={label}>{label}<div>{[1,2,3,4,5].map(n=><i key={n} className={n<=3+(i===2?-m:m)?'fill':''}/>)}</div></div>)}</div>
 {adapted.length>0&&<details><summary>Ver adaptações</summary>{adapted.map(z=><p key={z.player.id}>{z.player.name} • {z.player.pos} → {z.pos}</p>)}</details>}
 </div>
}
function Confetti(){return <div className="rain" aria-hidden="true">{Array.from({length:46},(_,i)=><i key={i} style={{left:(i*37%100)+'%',background:['#ffcf57','#51ffdc','#fff','#7eb4ff'][i%4],animationDelay:(i%13)*.085+'s',animationDuration:1.6+(i%7)*.19+'s'}}/>)}</div>}
function Podium({award,close}){
 const [index,show]=useState(0),items=award.awards||[],p=items[index]
 return <Modal title={award.label} onClose={close}><div className="podium" style={{background:'radial-gradient(ellipse at top,'+award.team?.color+',#091328 70%)'}}><Confetti/><div className="lift-cup"><CupIcon div={award.label.match(/Série ([ABCD])/)?.[1]}/></div><p>{chants[award.team?.id]||award.team?.motto}</p><strong>CAMPEÃO</strong><TeamCrest team={award.team} size={100}/><h2>{award.team?.name}</h2><p>{award.team?.creator}</p>
 {p&&<div className="laureate">
 <button aria-label="Premiado anterior" onClick={()=>show((index+items.length-1)%items.length)}>‹</button>
 <div key={index} aria-live="polite"><small>{p.label} · {index+1}/{items.length}</small><b>{p.name}</b>{p.team} · {p.value}</div>
 <button aria-label="Próximo premiado" onClick={()=>show((index+1)%items.length)}>›</button></div>}
 {award.highlights&&<div className="trophy-record">{award.highlights.slice(0,p?2:undefined).map(x=><b key={x}>{x}</b>)}</div>}<Btn gold onClick={close}>Continuar</Btn></div></Modal>
}
function SkillField({label,weight,value,save}){
 const [draft,Draft]=useState(null);
 const set=n=>{Draft(null);save(clamp(n,10,99))};
 return <div className="skill-field"><span>{label}{weight>0&&<small> · {weight}%</small>}</span>
 <button type="button" aria-label={'Reduzir '+label} disabled={value<=10} onClick={()=>set(value-1)}>−</button>
 <input inputMode="numeric" aria-label={label} value={draft??value} onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,'').slice(0,2);Draft(v);if(+v>=10)save(+v)}} onBlur={()=>draft?set(+draft):Draft(null)} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}/>
 <button type="button" disabled={value>=99} aria-label={'Aumentar '+label} onClick={()=>set(value+1)}>+</button></div>
}
function TeamsEditor({teams,busy,isLeague,onSave,test,showCard,showAward}){
 const [needle,findClub]=useState('');
 const normalize=name=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const matches=teams.filter(team=>normalize(team.name).includes(normalize(needle)));
 const [skill,Skill]=useState(0);const [section,Section]=useState(0);const [group,Group]=useState(''),[uniform,Uniform]=useState(null);const [opponent,Opponent]=useState(''),[club,C]=useState(teams[0]?.id||''),[rows,R]=useState(null),[shape,S]=useState(null),[groundDraft,GroundDraft]=useState(null),[coachDraft,CoachDraft]=useState(null),[attributeId,AttrId]=useState(null),[message,M]=useState('');const t=teamOf(teams,club)||teams[0];const draft=rows||t?.players||[],formation=shape||t?.formation||'4-3-3',coach=coachDraft??t?.coach??'',groundName=groundDraft??t?.groundName??'',preview={...t,...uniform,players:draft,formation,coach,groundName};const rival=teams.find(x=>x.id===opponent&&x.id!==club)||teams.find(x=>x.id!==club);const dirty=!!uniform||!!rows||!!shape||coachDraft!==null||groundDraft!==null;const change=(id,k,v)=>{R(draft.map(p=>p.id===id?withDetails(k==='pos'&&p.inherited!=null?{id:p.id,name:p.name,pos:v,ovr:p.inherited,inherited:p.inherited}:{...p,[k]:v}):p));M('');};const editAttribute=(id,i,v)=>{R(draft.map(p=>{if(p.id!==id)return p;const d=[...withDetails(p).detail];d[i]=clamp(Number(v)||10,10,99);return withDetails({...p,inherited:null,detail:d});}));M('');};const editing=draft.find(p=>p.id===attributeId);const save=()=>{try{const name=(preview.name||'').trim();if(!name)throw Error('Informe o nome do clube.');onSave(t.id,draft,formation,coach,groundName,{...uniform,name});R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');M(validTeam(preview)?'Elenco salvo. As próximas partidas usarão a nova escalação.':'Elenco salvo. Complete a escalação antes de jogar.');}catch(e){M(e.message);}};return <><Heading icon={Shield} title="Central de Times" sub={isLeague?'Elencos da Liga Tera • evolução independente':'Elencos da Copa tradicional'}/><Panel className="p-4 sm:p-6"><div className="club-search">{teams.length>12&&<label className="text-xs text-zinc-300">Buscar clube · {matches.length} encontrados<input className={cls.input} type="search" placeholder="Nome do clube" value={needle} onChange={e=>findClub(e.target.value)}/></label>}<label className="text-xs text-zinc-300">Clube em edição<select className={cls.input} value={t?.id||''} disabled={busy} onChange={e=>{if(dirty&&!window.confirm('Descartar alterações não salvas?'))return;C(e.target.value);findClub('');R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');AttrId(null);M('');}} >{teams.filter(team=>team.id===t?.id||matches.includes(team)).map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select></label></div>{t&&<><div className="quick-path">{['Identidade','Tática','Elenco'].map((x,i)=><button key={x} aria-pressed={section===i} onClick={()=>Section(i)}>{x}</button>)}</div>{section===0&&<><Stadium team={preview}/>{isOfficial(t.id)&&<p className="my-3 text-sm text-sky-200">Cadastro e escalação compartilhados entre Copa e Liga. OVR e evolução independentes.</p>}
 <label className="block mb-3 text-sm font-bold">Nome do time<input className={cls.input+' mt-1'} maxLength={55} disabled={busy} value={preview.name} onChange={e=>{Uniform({...uniform,name:e.target.value});M('')}}/></label><details className="ct-box"><summary>Uniforme do clube</summary><div className="ct-row">
 <div style={{width:154,position:'relative'}}><Kit club={preview}/><span style={{position:'absolute',left:'59%',top:'26%',filter:'drop-shadow(0 1px 2px black)'}}><TeamCrest team={preview} size={18}/></span></div>
 {['color','bg'].map((k,i)=><label key={k}>{i?'Detalhe':'Camisa'} <input type="color" disabled={busy} value={preview[k]||'#244876'} onChange={e=>Uniform({...uniform,[k]:e.target.value})}/></label>)}
 <div style={{maxWidth:110}}><Kit club={preview} keep number={1}/></div></div><small>As cores acompanham o time também no placar.</small></details>
 <label className="block mb-3 text-sm font-bold">Nome do estádio
 <input className={cls.input+' mt-1'} maxLength={55} disabled={busy} value={groundName} placeholder={venue({...t,groundName:''}).name} onChange={e=>{GroundDraft(e.target.value);M('');}}/>
 <small className="text-zinc-400 font-normal">Deixe em branco para usar o nome original.</small></label></>}{section===1&&<><div className="my-4 flex items-center gap-4"><TeamCrest team={t} size={76}/><div><h3 className="text-xl font-black">{t.name}</h3><p className="text-sm text-zinc-400">{coach||'Sem técnico'} • {formation} • {draft.length} atletas</p></div></div><div className="mb-4 grid items-start gap-3 rounded-xl border border-zinc-700 bg-zinc-950/40 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"><div><label className="mb-3 block"><span className="mb-1 block font-black text-amber-300">Técnico</span><input className={cls.input} maxLength={100} placeholder="Nome do técnico" disabled={busy} value={coach} onChange={e=>{CoachDraft(e.target.value);M('');}}/></label><h3 className="mb-2 font-black text-amber-300">Formação tática</h3><select className={cls.input} disabled={busy} value={formation} onChange={e=>{S(e.target.value);M('');}}>{Object.keys(plans).map(f=><option key={f} value={f}>{f==='4-3-3'?'4-3-3 equilibrado':f}</option>)}</select><PlanInfo team={preview}/><ComparePlans team={preview} plans={plans}/><details className="ct-box"><summary>Movimentos por fase</summary><LineupBoard team={preview}/></details><p className="mt-2 text-xs text-zinc-400">Os 11 titulares são distribuídos pela formação escolhida. Prioriza posições naturais e depois adapta jogadores de linha. As mudanças valem para os próximos jogos.</p><div className="mt-2 text-xs text-zinc-300">{tacticalLineup(preview).filter(z=>z.player).length}/11 posições preenchidas</div></div><div className="mx-auto w-full max-w-[520px]"><TacticalPitch team={preview} onPlayer={showCard}/>
 <p className="my-2 text-xs text-zinc-400">Toque em um jogador para ver a carta. Teste a formação sem alterar o histórico ou os atributos.</p>
 <select className={cls.input} aria-label="Adversário do teste" disabled={busy} value={rival?.id||''} onChange={e=>Opponent(e.target.value)}>{teams.filter(x=>x.id!==club).map(x=><option value={x.id} key={x.id}>{x.name} • {x.formation}</option>)}</select>
 <div className="mt-2 flex flex-wrap gap-2"><Btn gold disabled={busy||!validTeam(preview)||!validTeam(rival)} onClick={()=>test(preview,rival)}><Play size={15}/>Testar ao vivo</Btn><Btn onClick={()=>showAward({team:preview,label:'Prévia • Festa do título'})}><Trophy size={16}/>Ver festa do título</Btn></div></div></div><p className="mb-3 text-xs text-zinc-400">Edite os dados do atleta para manter sua carreira, ou use Substituir para cadastrar uma nova identidade. Os resultados passados não mudam. Alterações valem no modo de competição selecionado.</p>{!validTeam(preview)&&<div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">Elenco incompleto: {draft.length} atletas cadastrados. Você pode salvar assim, mas para disputar partidas precisará de 11 titulares em posições compatíveis, incluindo goleiro.</div>}{busy&&<p className="mb-3 text-amber-300">Encerre a partida para editar o elenco.</p>}{validTeam(preview)&&validTeam(rival)&&<Trial key={JSON.stringify([formation,draft.map(p=>p.ovr),club,rival.id])} team={preview} rival={rival}/>}</>}
 {section===2&&<details open className="ct-box"><summary>Editar elenco · {draft.length} atletas {dirty?'• Alterações pendentes':''}</summary>
 <div className="edit-heading"><b>Editar elenco</b><small>{draft.length} atletas · Salve para aplicar as alterações</small></div><div className="ct-row">{['','GOL','ZAG','MEI','ATA'].map(x=><button type="button" key={x} aria-pressed={group===x} onClick={()=>Group(x)}>{x||'Todos'}</button>)}</div><label className="squad-jump">Ir para atleta<select className={cls.input} value="" onChange={e=>document.getElementById('squad-'+e.target.value)?.scrollIntoView({block:'center'})}><option value="">Escolher atleta</option>{draft.map((p,i)=>(!group||group===SECTOR(p.pos))&&<option key={p.id} value={i}>{i+1} · {p.name}</option>)}</select></label><div className="overflow-x-auto"><table className="squad-table w-full min-w-[560px] text-left text-sm"><thead><tr>{['#','Nome do atleta','Posição','OVR','Ações'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{draft.map((p,i)=><tr className={group&&SECTOR(p.pos)!==group?'ct-hide':''} id={'squad-'+i} key={p.id}><td className="p-2 text-zinc-400">{i+1}</td><td className="p-1"><input aria-label={'Nome '+(i+1)} className={cls.input} disabled={busy} value={p.name} onChange={e=>change(p.id,'name',e.target.value)}/></td><td className="p-1"><select aria-label={'Posição '+(i+1)} className={cls.input} disabled={busy} value={p.pos} onChange={e=>change(p.id,'pos',e.target.value)}>{POS.map(x=><option key={x}>{x}</option>)}</select></td><td className="w-24 p-1"><div className="text-center font-black text-amber-300">{withDetails(p).ovr}</div><div className="text-center text-[10px] text-zinc-500">Calculado</div></td><td className="p-1"><div className="flex gap-1"><Btn disabled={busy} onClick={()=>AttrId(p.id)}>Atributos</Btn><Btn disabled={busy} onClick={()=>{R(draft.map(x=>x.id===p.id?withDetails({id:uid(),name:'',pos:p.pos,ovr:p.ovr,inherited:p.ovr}):x));AttrId(null);M('Novo atleta com OVR '+p.ovr+' herdado. Digite o nome e escolha a posição.');}}>Substituir</Btn><Btn className="border-red-500/40 text-red-300 hover:bg-red-950" disabled={busy} onClick={()=>{if(!window.confirm('Remover '+(p.name||'este atleta')+' do elenco? Os resultados anteriores serão preservados.'))return;R(draft.filter(x=>x.id!==p.id));M('Atleta removido da lista. Clique em Salvar elenco para confirmar.');}} aria-label={'Remover '+p.name}><X size={15}/> Remover</Btn></div></td></tr>)}</tbody></table></div></details>}<div className={dirty?'save-dock':'mt-4 flex flex-wrap gap-2'}>{section===2&&<Btn disabled={busy} onClick={e=>{Group('');const block=e.currentTarget.parentElement.previousElementSibling;if(block?.tagName==='DETAILS')block.open=true;R([...draft,withDetails({id:uid(),name:'',pos:'CA',ovr:55})]);M('');}}><Plus size={16}/> Adicionar atleta</Btn>}{dirty&&<div className="w-full text-sm">Antes de salvar · {t.formation} → {formation} · {coach||'Sem técnico'} · {draft.length} atletas</div>}{dirty&&<Btn gold disabled={busy||!dirty} onClick={save}><Check size={16}/> Salvar alterações</Btn>}{dirty&&<Btn disabled={busy||!dirty} onClick={()=>{R(null);S(null);CoachDraft(null);GroundDraft(null);Uniform(null);Group('');AttrId(null);M('Alterações descartadas.');}}>Cancelar alterações</Btn>}{message&&<span role="status" className="text-sm text-amber-300">{message}</span>}</div></>}</Panel>{editing&&<Modal title={'Atributos • '+(editing.name||'Novo atleta')} onClose={()=>AttrId(null)}><div className="edit-rating mb-3 flex items-center justify-between"><span className="text-sm text-zinc-400">{editing.pos} • OVR calculado pela função</span><b className="text-3xl text-amber-300">{t.players.find(q=>q.id===editing.id)?.ovr??'—'} → {withDetails(editing).ovr}</b></div><div className="skill-tabs">{DETAIL_GROUPS.map(([group],i)=><button key={group} type="button" onClick={()=>Skill(i)} aria-pressed={skill===i}>{group}</button>)}</div>
 <div className="skill-group" key={skill}>{DETAIL_GROUPS[skill][1].map(([key,label])=>{
 const i=DETAIL_KEYS.indexOf(key),weight=OVR_WEIGHTS[editing.pos]?.[key]||0;
 return <SkillField key={key} label={label} weight={weight} value={Math.round(withDetails(editing).detail[i])} save={v=>editAttribute(editing.id,i,v)}/>
 })}</div><Btn gold className="mt-3 w-full" onClick={()=>AttrId(null)}>Concluir edição</Btn><p className="mt-2 text-xs text-zinc-400">Use Salvar elenco e formação para aplicar. Os pesos indicam a importância para a posição atual.</p></Modal>}</>;}
function swapPlayers(clubs,a,b,x,y){
 const left=teamOf(clubs,a),right=teamOf(clubs,b),p=left?.players.find(z=>z.id===x),q=right?.players.find(z=>z.id===y);
 if(!p||!q||a===b||x===y)return null;
 const next=clubs.map(t=>t===left||t===right?{...t,players:t.players.map(z=>z===p?q:z===q?p:z)}:t);
 if(![a,b].every(id=>validTeam(teamOf(next,id))))return null;
 return next;
}
function SigningPreview({club,incoming}){
 const slot=tacticalLineup(club).find(z=>z.player?.id===incoming.id);
 const fit=!slot?'Reserva':slot.pos===incoming.pos?'Titular em '+slot.pos:'Improvisado em '+slot.pos;
 return <div className="arrival" data-fit={!slot?'bench':slot.pos===incoming.pos?'natural':'adapt'}>
  <div><small>Chega ao clube</small><b>{incoming.name}</b></div>
  <strong>{fit}</strong>
 </div>
}
function Market({clubs,busy,log,trade,mode}){
 const [chosen,Set]=useState([clubs[0]?.id,clubs[1]?.id]),[ids,Pick]=useState(['','']);
 const tc=chosen.map(id=>teamOf(clubs,id)),pc=tc.map((t,i)=>t?.players.find(p=>p.id===ids[i]));
 const next=swapPlayers(clubs,...chosen,...ids);
 const scope=tc.every(t=>isOfficial(t.id))?'A troca atualiza os elencos da Copa e da Liga. Cada modo mantém seus próprios OVRs.':tc.some(t=>isOfficial(t.id))?'O elenco do clube oficial muda na Copa e na Liga. O clube exclusivo só muda neste modo.':'A troca vale apenas neste modo.';
 return <><Heading icon={Shuffle} title="Mercado de trocas" sub={mode+' • Cada atleta leva seu OVR, seus atributos e sua trajetória para o novo clube.'}/>
 <Panel className="p-4"><div className="exchange quoted">{tc.map((t,i)=><section key={i} style={{"--team-tone":t.color}}><small>{i?"RECEBE EM TROCA":"OFERECE"}</small>
 <select aria-label={'Clube '+(i+1)} className={cls.input} value={chosen[i]} onChange={e=>{Set(chosen.map((a,j)=>i===j?e.target.value:a));Pick(ids.map((a,j)=>i===j?'':a));}}>{clubs.map(o=><option disabled={o.id===chosen[1-i]} key={o.id} value={o.id}>{o.name}</option>)}</select>
 <div className="flex items-center gap-4 py-4"><TeamCrest team={t} size={54}/><div><strong>{pc[i]?.name||'Selecione o atleta'}</strong><p>{pc[i]?pc[i].pos+' • '+trait(pc[i])+' • OVR '+pc[i].ovr:t?.formation}</p></div></div>
 <select className={cls.input} aria-label={'Atleta '+(i+1)} value={ids[i]} onChange={e=>Pick(ids.map((a,j)=>i===j?e.target.value:a))}><option value="">Escolher jogador</option>{t?.players.map(p=><option value={p.id} key={p.id}>{p.name} • {p.pos} • {p.ovr}</option>)}</select>
 {next&&<SigningPreview club={teamOf(next,t.id)} incoming={pc[1-i]}/>}
 {next&&<p className="mt-3 text-sm text-slate-200">OVR titular {strength(t).ovr.toFixed(1)} → {strength(teamOf(next,t.id)).ovr.toFixed(1)}</p>}</section>)}</div>
 {next&&<div className="ct-row trade-diff">{tc.map(t=>{const old=strength(t),current=strength(teamOf(next,t.id));return <div key={t.id}><strong>{t.name}</strong>{['atk','mid','def'].map((k,i)=>{const delta=+(current[k]-old[k]).toFixed(1),max=Math.max(...['atk','mid','def'].map(f=>Math.abs(+(current[f]-old[f]).toFixed(1))));return <p key={k} className={max&&Math.abs(delta)===max?'sector-focus':''}><span>{['Ataque','Meio','Defesa'][i]}</span><span>{old[k].toFixed(1)} → {current[k].toFixed(1)}</span><b className={delta>0?'text-emerald-300':delta<0?'text-rose-300':'text-slate-400'}>{delta>0?'+':''}{delta.toFixed(1)}</b></p>})}</div>})}</div>}<div className="trade-review"><div>{pc.every(Boolean)?<ComparePlayers pair={pc}/>:<div className="swap-preview"><strong>Força atual dos titulares</strong>{tc.map((team,i)=>{const power=strength(team);return <div key={i}><span>{team.name}</span><meter min="0" max="100" value={power.ovr}/><b>{power.ovr.toFixed(1)}</b></div>})}<small>Escolha um atleta de cada lado para ver o efeito da troca.</small></div>}</div><div>{next&&<div className="trade-note">{tc.map(t=>{const after=teamOf(next,t.id),diff=strength(after).ovr-strength(t).ovr;return <p key={t.id}><b>{t.name}</b> · OVR {diff>0?"+":""}{diff.toFixed(1)} · {tacticalLineup(after).filter(z=>z.player&&z.pos!==z.player.pos).length} improvisações</p>})}</div>}<div className="mt-4 flex flex-wrap items-center gap-3"><Btn gold disabled={!next||busy} onClick={()=>{if(window.confirm('Confirmar a troca de '+pc[0].name+' por '+pc[1].name+' em '+mode+'?\n'+scope)){trade(next,{id:uid(),date:new Date().toLocaleDateString('pt-BR'),mode,clubs:tc.map(t=>t.name),players:pc.map(p=>p.name)});Pick(['','']);}}}><Shuffle size={16}/>Confirmar troca</Btn><span className="text-sm text-zinc-400">{ids.every(Boolean)&&!next?'A troca deixaria um clube sem 11 titulares válidos ou sem goleiro.':scope+' Resultados anteriores ficam preservados.'}</span></div></div></div></Panel>
 <Panel className="mt-4 p-4"><h3 className="font-bold">Últimas negociações</h3>{!log.length&&<p className="mt-2 text-sm text-zinc-400">Nenhuma troca registrada.</p>}{log.slice(0,30).map(x=><div className="archive-line" key={x.id}><small>{x.mode} · {x.date}</small><b>{x.players[0]} → {x.clubs[1]}</b><b>{x.players[1]} → {x.clubs[0]}</b></div>)}</Panel></>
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
function GoldenBall({season,clubs,finished,title}){
 if(!season)return null;
 const min=Math.max(1,Math.ceil(Math.max(...season.games.values())*.5));
 const podium=[...season.players.values()].filter(p=>p.j>=min).map(p=>({...p,points:7*p.notes/p.j+1.5*p.impact/p.j+10*Math.min(1,p.j/Math.max(1,season.games.get(p.team)||1))})).sort((a,b)=>b.points-a.points||b.g-a.g).slice(0,3);
 return <section className="gold-award"><div className="flex items-center gap-3"><Medal size={32}/><div><small>{title} • {finished?'Resultado final':'Disputa em andamento'}</small><h3>Bola de Ouro</h3></div></div>
 {finished&&podium.length>0&&<AwardReveal key={title} podium={podium}/>}{podium.map((p,i)=><div className="award-row" key={p.id}><b>{i+1}º</b><TeamCrest team={teamOf(clubs,p.team)} size={34}/><div><strong>{p.name}</strong><p>{p.j} jogos · Nota {(p.notes/p.j).toFixed(2)} · {p.g} G · {p.a} A</p></div><b>{p.points.toFixed(1)} pts</b></div>)}
 <details><summary>Critérios da votação</summary>Nota média × 7, influência média × 1,5 e até 10 pontos por participação. Mínimo de {min} jogos. Gols decidem empates.</details></section>
}
function Records({data,leagueMode,clubs,go}){
 const summary=useMemo(()=>honors(historyMatches(data).filter(e=>e.mode===(leagueMode?'league':'cup'))),[data,leagueMode]);
 const {scorer,assist,wins,attack,biggest,rivals,seasons}=summary,club=id=>teamOf(clubs,id)?.name||id;
 const [chosen,Choose]=useState(''),available=[...seasons.keys()].sort((a,b)=>b-a),edition=available.find(x=>String(x)===chosen)??available[0];
 const finished=leagueMode?edition<data.league.season||DIVS.every(k=>data.league.fixtures[k].games.every(g=>g.result)):data.history.some(h=>h.edition===edition);
 return <><Heading title="Almanaque" icon={Medal} sub={(leagueMode?'Liga Tera • Todas as séries':'Copa tradicional')+' • Apenas partidas oficiais com dados salvos'}/>
 {!biggest?<Panel className="record-empty"><Trophy size={42}/><h3>A disputa começa em campo</h3><p>Após o primeiro jogo oficial você poderá acompanhar os recordes e a corrida pela Bola de Ouro.</p><Btn gold onClick={go}>{leagueMode?'Ver a rodada':'Ir ao campeonato'}<ChevronRight size={15}/></Btn></Panel>:<>
 <EditionDuel {...{data,leagueMode,available}}/><SeasonRecords {...{data,clubs,leagueMode}}/><Streaks {...{data,clubs,leagueMode}}/><ClubSeasons {...{data,clubs,leagueMode}}/><div className="rec-grid">{[['Artilheiro',scorer?.name,scorer?.g],['Assistências',assist?.name,assist?.a],['Vitórias',club(wins.id),wins.w],['Gols do clube',club(attack.id),attack.g]].map(([l,n,v])=><section key={l}><small>{l}</small><strong>{v||0}</strong><span>{v?n:'Em aberto'}</span></section>)}</div>
 <div className="exchange"><div><select className={cls.input+' mb-3'} aria-label="Edição do prêmio" value={edition} onChange={e=>Choose(e.target.value)}>{available.map(x=><option value={x} key={x}>{leagueMode?'Temporada ':'Edição #'}{x}</option>)}</select><GoldenBall season={seasons.get(edition)} clubs={clubs} finished={finished} title={leagueMode?'Liga Tera':'Copa Tera'}/></div>
 <Panel className="p-4"><h3 className="font-bold">Maior diferença de gols</h3><p className="my-3 text-emerald-300">{club(biggest.a)} {biggest.x} × {biggest.y} {club(biggest.b)}</p>
 <h3 className="mt-6 font-bold">Rivalidades em ascensão</h3><p className="my-2 text-xs text-zinc-400">A partir do segundo confronto, jogos apertados e vitórias dos dois lados aumentam a rivalidade.</p>
 {!rivals.length&&<p className="text-sm text-slate-300">Aguardando o segundo encontro entre dois clubes.</p>}
 {rivals.slice(0,6).map(r=>{
  const left=teamOf(clubs,r.a),right=teamOf(clubs,r.b);
  return <section className="duel-history" key={r.a+'|'+r.b}>
   <small>{classic(r.a,r.b)?'Clássico oficial · ':''}{r.games} jogos · {r.close} com diferença de até um gol</small>
   <div>{[left,null,right].map((team,i)=><div key={i}>
    {team&&<TeamCrest team={team} size={38}/>}
    <b>{[club(r.a),'Empates',club(r.b)][i]}</b><strong>{[r.wins,r.draws,r.losses][i]}</strong>
    {i!==1&&<small>{[r.wins,0,r.losses][i]===1?'vitória':'vitórias'}</small>}
   </div>)}</div>
   <div aria-hidden="true">{[r.wins,r.draws,r.losses].map((n,i)=><i key={i} style={{flex:n,background:[left?.color||'#55bbff','#8392a7',right?.color||'#ffa868'][i]}}/>)}</div>
  </section>
 })}</Panel></div></>}</>
}
function MatchHistory({data,initial}){const [preferences]=useState(()=>localOption('history-'+initial,{}));const [round,Round]=useState(preferences.round||'');const [season,Season]=useState(preferences.season||''),[division,Division]=useState(preferences.division||''),[special,Special]=useState(preferences.special||''),[filter,F]=useState(preferences.filter||initial),[query,Q]=useState(preferences.query||''),[open,O]=useState(null),[page,P]=useState(0);useEffect(()=>{saveOption('history-'+initial,{round,season,division,special,filter,query})},[round,season,division,special,filter,query,initial]);const all=useMemo(()=>historyMatches(data),[data]);const clubName=(r,i)=>r.teamSnapshot?.[i]?.name||teamOf([...data.teams,...(data.league?.clubs||[])],r.teams[i])?.name||r.teams[i];const context=e=>e.mode==='league'?'Liga • Temporada '+e.edition+' • Série '+e.div:e.mode==='cup'?'Copa • Edição #'+e.edition:'Amistoso';const rounds=useMemo(()=>[...new Set(all.filter(e=>(filter==='all'||e.mode===filter)&&(!season||String(e.edition)===season)&&(!division||division===e.div)).map(e=>e.result.stage))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true})),[all,filter,season,division]);const editions=useMemo(()=>[...new Set(all.filter(e=>e.mode===filter).map(e=>e.edition))].sort((a,b)=>b-a),[all,filter]);
 const filtered=useMemo(()=>all.filter(e=>(!round||e.result.stage===round)&&(filter==='all'||filter===e.mode)&&(!season||String(e.edition)===season)&&(!division||e.div===division)&&(!special||(special==='pen'?e.result.pen:special==='draw'?e.result.score[0]===e.result.score[1]&&!e.result.pen:Math.abs(e.result.score[0]-e.result.score[1])>=3))&&(!query||[context(e),e.result.stage,clubName(e.result,0),clubName(e.result,1)].join(' ').toLowerCase().includes(query.toLowerCase()))),[all,round,filter,season,division,special,query]);const selected=open&&all.find(e=>e.result.id===open);return <><Heading icon={Clock} title="Histórico de Partidas" sub="Reviva cada partida e consulte a ficha completa"/><details className="filter-drawer"><summary>Filtrar partidas{(round||query||season||special||division)?' • filtros ativos':''}</summary><div className="history-controls"><Btn onClick={()=>{Round("");Season("");Division("");Special("");F(initial);Q("");P(0)}}>Limpar filtros</Btn>
 <select aria-label="Competição" className={cls.input} value={filter} onChange={e=>{F(e.target.value);P(0);Round("");Season('');Division('');}}><option value="all">Todas as competições</option><option value="cup">Copa tradicional</option><option value="league">Liga Tera</option><option value="friendly">Amistosos</option></select><input className={cls.input} value={query} placeholder="Clube, edição ou fase" onChange={e=>{Q(e.target.value);P(0);}}/>
 {['cup','league'].includes(filter)&&<select aria-label="Temporada ou edição" className={cls.input} value={season} onChange={e=>{Round("");Season(e.target.value);P(0);}}><option value="">{filter==='league'?'Todas as temporadas':'Todas as edições'}</option>{editions.map(x=><option key={x} value={x}>#{x}</option>)}</select>}
 {filter==='league'&&<select aria-label="Divisão" className={cls.input} value={division} onChange={e=>{Round("");Division(e.target.value);P(0);}}><option value="">Todas as séries</option>{DIVS.map(k=><option key={k} value={k}>Série {k}</option>)}</select>}
 {filter!=='friendly'&&<select className={cls.input} aria-label="Rodada ou fase" value={round} onChange={e=>{Round(e.target.value);P(0)}}><option value="">Todas as rodadas e fases</option>{rounds.map(x=><option key={x}>{x}</option>)}</select>}<select aria-label="Tipo de placar" className={cls.input} value={special} onChange={e=>{Special(e.target.value);P(0);}}><option value="">Todos os placares</option><option value="draw">Empates</option><option value="pen">Pênaltis</option><option value="big">Goleadas • 3+ de diferença</option></select></div></details>
 <HeadToHead entries={filtered}/><div className="history-numbers"><b>{filtered.length} jogos</b><span>{filtered.reduce((n,e)=>n+e.result.score[0]+e.result.score[1],0)} gols</span><span>{filtered.filter(e=>e.result.pen).length} decisões por pênaltis</span></div>
 <Panel className="p-4">{filtered.slice(page*10,(page+1)*10).map((e,i,part)=>{const r=e.result,group=x=>context(x)+' · '+(x.result.stage||'Partida').replace('Série '+x.div+' • ','');return <React.Fragment key={r.id}>{(!i||group(part[i-1])!==group(e))&&<h4 className="history-group">{group(e)}</h4>}<button key={r.id} onClick={()=>O(r.id)} className="history-game"><small className="sr-only">{context(e)} · {r.stage}</small><div>{clubName(r,0)}<TeamCrest team={teamOf(e.mode==='league'?data.league?.clubs||[]:data.teams,r.teams[0])} size={36}/></div><strong>{r.score.join(' × ')}{r.pen&&<small>{r.pen.join(' × ')} pên.</small>}</strong><div><TeamCrest team={teamOf(e.mode==='league'?data.league?.clubs||[]:data.teams,r.teams[1])} size={36}/>{clubName(r,1)}</div><span>{r.mvp?.name?'Craque • '+r.mvp.name:'Ficha da partida'} <ChevronRight size={14}/></span></button></React.Fragment>})}{!filtered.length&&<p className="p-6 text-center text-zinc-400">{all.length?<span>Nenhum resultado para estes filtros. <Btn onClick={()=>{Round('');Season('');Division('');Special('');F('all');Q('');P(0)}}>Mostrar todas as partidas</Btn></span>:'Seu histórico começa ao concluir a primeira partida.'}</p>}<div className="mt-3 flex items-center justify-between"><Btn disabled={page===0} onClick={()=>{P(x=>x-1);window.scrollTo(0,0)}}>Anterior</Btn><PagePick index={page} pages={Math.max(1,Math.ceil(filtered.length/10))} setPage={P}/><Btn disabled={(page+1)*10>=filtered.length} onClick={()=>{P(x=>x+1);window.scrollTo(0,0)}}>Próxima</Btn></div></Panel>{selected&&<Modal title={context(selected)+' • '+(selected.result.stage||'Partida').replace('Série '+selected.div+' • ','')} onClose={()=>O(null)}><Stadium team={selected.result.teamSnapshot?.[0]||teamOf(selected.mode==='league'?data.league?.clubs||[]:data.teams,selected.result.teams[0])}/><div className="mb-4 text-center"><div className="text-lg font-black">{clubName(selected.result,0)} × {clubName(selected.result,1)}</div><div className="tera-digits text-5xl">{selected.result.score.join(' : ')}</div>{selected.result.pen&&<p className="text-amber-300">Pênaltis {selected.result.pen.join(' × ')}</p>}</div>{selected.result.date&&<p className="text-center text-sm">{new Date(selected.result.date).toLocaleDateString("pt-BR")}</p>}<div className="quick-path">{['Resumo','Notas','Lances'].map((v,i)=><button key={v} onClick={e=>e.currentTarget.closest('[role=dialog]').querySelector(['.summary-start','.report-grid','.report-events'][i])?.scrollIntoView({block:'center'})}>{v}</button>)}</div><div className="summary-start"/><ArchiveReplay key={selected.result.id} r={selected.result} names={[clubName(selected.result,0),clubName(selected.result,1)]}/><ScoreLine r={selected.result}/><MatchDigest r={selected.result}/><ResultDetails r={selected.result}/>{selected.result.penalties?.length>0&&<div className="my-3 rounded border border-zinc-700 p-3"><b>Disputa de pênaltis</b>{selected.result.penalties.map((p,i)=><div key={i} className="text-xs py-1">{p.name} • {p.success?'GOL':p.outcome==='save'?'DEFESA':'ERROU'} • {p.score.join('×')}</div>)}</div>}<h3 className="report-events mt-4 font-bold">Lances registrados</h3><div className="max-h-64 overflow-auto">{(selected.result.events||[]).map((e,i)=><div key={i} className="border-b border-zinc-800 py-2 text-xs">{minuteLabel(e.minute)} • {fullCommentary(e.text,selected.result.teams.map((id,i)=>({id,name:clubName(selected.result,i)})))}</div>)}</div></Modal>}</>;}

function MatchBanner({league,number,detail}){
 const points=(r,offset=0)=>Array.from({length:5},(_,i)=>{const a=(i*72+offset-90)*Math.PI/180;return [r*Math.cos(a),r*Math.sin(a)]});
 return <section className={'match-banner'+(league?' league':'')}>
 <div><div className="season-tag"><span/>{league?'Liga Tera':'Copa tradicional'}</div>
 <h1>{league?'Temporada ':'Edição '}<em>#{number}</em></h1>
 <p>{detail}</p></div>
 <svg className="ball-art" aria-hidden="true" viewBox="0 0 540 220">
 <defs>
 <radialGradient id="ball-shade" cx=".31" cy=".24" r=".79"><stop stopColor="#fff"/><stop offset=".5" stopColor="#e2fcff"/><stop offset=".8" stopColor="#78c3ff"/><stop offset="1" stopColor="#183885"/></radialGradient>
 <linearGradient id="leather" x2=".65" y2="1"><stop stopColor="#215498"/><stop offset="1" stopColor="#050f31"/></linearGradient>
 <pattern id="halftone" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.3" fill="#fff" opacity=".3"/></pattern>
 </defs>
 <path fill="url(#halftone)" d="M20 220 208 32h94L114 220zm370-15L550 45v160z"/>
 <g transform="skewX(-37)" fill="currentColor"><path opacity=".2" d="M390 -30h65v300h-65zM560 -20h94v290h-94z"/><path d="M330 -10h9v246h-9zM534 -20h14v290h-14zM262 40h3v200h-3z"/><path fill="#fff" opacity=".7" d="M352 -10h2v246h-2zM666 -20h2v290h-2z"/></g>
 <g transform="translate(346 110) rotate(-21)">
 <g stroke="currentColor" fill="none"><circle r="118" opacity=".5"/><circle r="129" strokeDasharray="1 8" strokeWidth="6"/><ellipse rx="218" ry="57" strokeWidth="2"/></g>
 <g className="match-ball"><circle r="89" fill="url(#ball-shade)" stroke="#d2ffff" strokeWidth="2"/>
 {points(1).map((_,i)=><g key={i} transform={'rotate('+72*i+')'} stroke="#122e64" strokeLinejoin="round">
 <path d="M0 -34L0 -62M-27 -80Q-45 -73 -68 -50" fill="none" strokeWidth="1.8"/>
 <path d="M0 -60L-27 -79L-17 -87Q0 -90 17 -87L27 -79Z" fill="url(#leather)"/>
 <path d="M0 -35L0 -60L27 -79L66 -48L33 -11Z" fill="#fff" opacity=".12"/>
 </g>)}
 <polygon points={points(35).join(' ')} fill="url(#leather)"/></g>
 <path d="M-218 0C-218 72 218 72 218 0" stroke="currentColor" strokeWidth="3" fill="none"/>
 <path d="M-180 29Q-95 65 46 56" stroke="white" strokeWidth="1.5" fill="none"/>
 </g>
 </svg></section>
}

// Painéis da central de competição
function matchForecast(a,b){
 const gap=strength(a).ovr-strength(b).ovr;
 const anchors=[[0,.38,.24],[1,.387,.24],[2,.394,.24],[3,.403,.24],[4,.415,.24],[5,.43,.238],[8,.475,.23],[10,.52,.22],[15,.63,.19],[20,.74,.14],[27,.845,.095],[35,.914,.055],[50,.96,.03],[75,.976,.016]];
 const i=Math.max(1,anchors.findIndex(x=>x[0]>=Math.abs(gap))),[lo,w,d]=anchors[i-1],[hi,v,e]=anchors[i],k=clamp((Math.abs(gap)-lo)/(hi-lo),0,1);
 const win=w+(v-w)*k,draw=d+(e-d)*k,home=gap<0?1-win-draw:win;
 const boost=Math.min(.011,(1-draw-home)*.24);
 return [home+boost,draw,1-draw-home-boost];
}
const pct=x=>(100*x).toFixed(1).replace('.',',')+'%';
function PreviewStats({a,b}){
 const x=strength(a),y=strength(b),pr=matchForecast(a,b);
 return <details className="ct-box"><summary>Raio-X • {a.name} × {b.name}</summary>
 <div className="ct-row">{[a.name,'Empate',b.name].map((name,i)=><div key={i}>{name}<b>{pct(pr[i])}</b></div>)}</div>
 <small>Estimativa por OVR e mando em 90 minutos. Forma, estratégia e expulsões podem mudar o jogo.</small>
 {['atk','mid','def'].map((k,i)=><div className="ct-bar" key={k}><b>{x[k].toFixed(1)}</b><div>{['Ataque','Meio','Defesa'][i]}<div style={{background:b.color}}><i style={{background:a.color,width:pctCSS(x[k],x[k]+y[k])}}/></div></div><b>{y[k].toFixed(1)}</b></div>)}</details>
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
function KitDeck({team}){
 const slots=tacticalLineup(team).filter(x=>x.player),star=slots.reduce((a,b)=>!a||b.player.ovr>a.player.ovr?b:a,null);
 const cap=captainSlot(team,slots);
 return <ol className="squad-deck" key={team.id}>{slots.map(({player:p,pos},i)=><li key={p.id} className={p===star.player?'ct-star':''} style={{'--delay':i*45+'ms'}}>
 <div><strong>{p.ovr}</strong><span>{pos}</span></div><Kit club={team} number={squadNo(team,p,i)} keep={pos==='GOL'} captain={p===cap.player}/>
 <small>{p===cap.player?'© ':''}{p===star.player?'Craque · ':''}{'★'.repeat(clamp(Math.floor((p.ovr-25)/14)+1,1,5))}</small><b>{p.name}</b></li>)}
 <li className="squad-club"><TeamCrest team={team} size={44}/><small>Força média</small><strong>{strength(team).ovr.toFixed(1)}</strong></li></ol>
}
function Road({t,teams}){
 const [id,Pick]=useState('');
 const games=id?t.games.filter(g=>sides(g,t).includes(id)):[];
 return <div className="ct-box"><label>Caminho do clube<select className={cls.input} value={id} onChange={e=>Pick(e.target.value)}><option value="">Escolher participante</option>{teams.filter(a=>t.ids.includes(a.id)).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
 {games.map(g=><p key={g.id}>{g.stage} · {sides(g,t).map(x=>teamOf(teams,x)?.name||'A definir').join(' × ')} · {g.result?g.result.score.join('–'):'A disputar'}</p>)}</div>
}
function Campaign({t,teams,league,div,go}){
 const done=t.games.filter(g=>g.result),next=nextReady(t,teams);
 const prev=league?.archive?.find(a=>a.season===league.season-1);
 return <section className={league?"ct-box":"ct-box cup-strip"}><div className="ct-split"><strong>{league?'Temporada '+league.season+' · Série '+div:'Caminho até a taça'}</strong><span>{done.length} de {t.games.length} jogos · {done.reduce((n,g)=>n+g.result.score[0]+g.result.score[1],0)} gols</span></div>
 <progress aria-label="Jogos concluídos" value={done.length} max={t.games.length||1}/>
 {done.length>0&&<details><summary>Destaques da campanha</summary><SeasonDigest {...{t,teams}}/></details>}{next&&<button className="ct-link" onClick={()=>go(next)}>Próximo · {next.stage} · {sides(next,t).map(x=>teamOf(teams,x)?.name).join(' × ')} →</button>}
 {prev&&<details><summary>Movimentações da temporada {prev.season}</summary>{Object.entries(prev.changes||{}).filter(([,x])=>x.from!==x.to&&[x.from,x.to].includes(div)).map(([id,x])=><div className="ct-move" key={id}>{x.from>x.to?'↑ Acesso':'↓ Rebaixamento'} · {teamOf(teams,id)?.name} · {x.from} → {x.to}</div>)}</details>}
 </section>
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
  const v=byYear.get(edition)||[0,0,0];v[0]++;v[1]+=r.score[i];v[2]+=winner(r)===club.id;byYear.set(edition,v)
 }
 return <details className="ct-box"><summary>Comparar campanhas</summary>
 <select className={cls.input} aria-label="Campanhas do clube" value={club.id} onChange={e=>Pick(e.target.value)}>{clubs.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
 {!byYear.size?'Sem jogos registrados para este clube.':<Trends title="Gols por jogo" rows={[...byYear].sort((a,b)=>b[0]-a[0]).map(([yr,[n,g,v]])=>{
 const p=leagueMode&&data.league?.archive.find(a=>a.season===yr)?.changes?.[club.id];
 return [(leagueMode?'T':'#')+yr,g/n,(p?p.rank+'º da '+p.from+' · ':'')+v+' vitórias em '+n]})}/>}</details>
}
function HeadToHead({entries}){
 const [key,Pick]=useState('');
 const pairs=useMemo(()=>{
 const out=new Map();
 for(const {result:r} of entries){
 const ids=[...r.teams].sort(),k=ids.join('|');
 if(!out.has(k))out.set(k,{title:ids.map(id=>r.teamSnapshot?.find(c=>c.id===id)?.name||id).join(' × '),wins:[0,0,0],recent:[],count:0});
 const d=out.get(k),w=winner(r);d.wins[w===ids[0]?0:w===ids[1]?2:1]++;
 d.count++;if(d.recent.length<8)d.recent.push({score:(r.teams[0]===ids[0]?r.score:[...r.score].reverse()).join('–')+(r.pen?' pen.':''),stage:r.stage,date:r.date})
 }
 return [...out.entries()].sort((a,b)=>b[1].count-a[1].count)
 },[entries]);
 const pair=pairs.find(x=>x[0]===key)||pairs[0];if(!pair)return null;
 const d=pair[1];
 return <details className="ct-box"><summary>Retrospecto dos confrontos</summary>
 <select aria-label="Duelo" className={cls.input} value={pair[0]} onChange={e=>Pick(e.target.value)}>{pairs.map(([id,x])=><option key={id} value={id}>{x.title}</option>)}</select>
 <div className="ct-row">{d.wins.map((v,i)=><div key={i}>{i===1?'Empates':'Vitórias do '+(i===0?'primeiro':'segundo')}<b>{v}</b></div>)}</div>
 <small>Vitórias incluem as decisões por pênaltis. Placares na ordem acima.</small>{[...d.recent].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,8).map((r,i)=><p key={i}>{r.stage} · {r.score}</p>)}</details>
}
function MatchDigest({r}){
 const m=r.mvp||[...(r.stats||[])].sort((a,b)=>b.rating-a.rating)[0];
 return <div className="ct-box"><div className="ct-split"><b>★ {m?.name} · {m?.rating}</b><span>{r.stats?.reduce((a,p)=>a+(p.shots||0),0)} finalizações</span></div>
 <details><summary>Momentos decisivos</summary>{(r.events||[]).filter(e=>['goal','penaltyMiss','red','var','post','save'].includes(e.type)).map((e,i)=><p key={i}><b>{e.minute}′ </b>{e.text}</p>)}</details></div>
}
function MiniFeed({events,penalty,pp}){
 return <div className="ct-row ct-mini">{[0,1].map(i=>{
 const a=events.filter(e=>e.side===i),cards=events.filter(e=>e.side!==i);
 return <span key={i}>{a.filter(e=>['goal','save','shot','post'].includes(e.type)).length} chutes · 🟨 {cards.filter(e=>e.type==='yellow'||e.card==='secondYellow').length} 🟥 {cards.filter(e=>e.type==='red').length}</span>
 })}{penalty?<b className="ct-pulse">{penalty.round}ª · {penalty.name} · {pp===2?(penalty.success?'Gol!':penalty.outcome==='save'?'Defendeu!':'Para fora!'):pp?'Na bola…':'Preparando…'}</b>:<small>{events.at(-1)?.text}</small>}</div>
}
function Editorial({done,teams,scope,next,t}){
 const recent=done.slice().sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date));
 const pick=recent.find(g=>g.result.pen||g.result.events?.some(e=>e.minute>=85&&e.type==='goal'))||recent[0];
 const r=pick?.result,club=id=>teamOf(teams,id)?.name||id;
 const first=next[0]&&sides(next[0],t).map(club);
 if(!r&&!first)return null;
 const top=r&&Math.max(...r.score),diff=r&&Math.abs(r.score[0]-r.score[1]);
 const pair=r?.teams.map(id=>teamOf(teams,id)),underdog=r&&winner(r)&&pair.every(Boolean)&&strength(teamOf(teams,winner(r))).ovr+4<strength(pair.find(x=>x.id!==winner(r))).ovr;
 const title=underdog?'Zebra! '+club(winner(r))+' derruba o favorito':r&&(r.pen?'Decisão na marca da cal':!diff?top>1?'Chuva de gols e um ponto para cada lado':'Equilíbrio até o apito':diff>=3?'Goleada de '+club(winner(r)):r.events?.some(e=>e.type==='goal'&&e.minute>=85)?'Emoção nos minutos finais':'Vitória de '+club(winner(r)));
 return <article className="ct-paper story" style={{borderTop:'4px solid '+(pair?.[0]?.color||'#ffca64'),backgroundImage:'linear-gradient(110deg,'+(pair?.[0]?.color||'#046885')+'30, transparent 55%,'+(pair?.[1]?.color||'#813a44')+'40)'}}><small>{underdog?'ZEBRA DA RODADA':r?.pen?'DECISÃO • PÊNALTIS':diff>=3?'GOLEADA':r?'PÓS-JOGO':'AGENDA'} · {scope}</small>
 {r?.mvp&&<p>Em destaque · {r.mvp.name} · Nota {r.mvp.rating}</p>}
 {r&&<><div className="front-score">{pair[0]&&<TeamCrest team={pair[0]} size={52}/>}<strong>{r.score.join(' × ')}</strong>{pair[1]&&<TeamCrest team={pair[1]} size={52}/>}</div><h2>{classic(...r.teams)?'Clássico · ':''}{title}</h2><p>{club(r.teams[0])} × {club(r.teams[1])} {r.pen&&'· Pênaltis '+r.pen.join(' × ')} · {r.stage}</p><MatchLink r={r} teams={teams}/></>}
 {first&&<p>Na agenda · {first.join(' × ')}</p>}
 {t?.format==='league'&&done.length>0&&<p>Liderança · {club(standings(t)[0]?.id)} com {standings(t)[0]?.P} pontos</p>}</article>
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
function Comparison({teams,picks,change}){
 const [show,Show]=useState(false);
 const list=show?teams.flatMap(t=>t.players.map(p=>({...p,club:t.name}))):[];
 const ref=useRef(null);const [local,update]=useState(['','']);const ids=picks||local,Set=change||update;useEffect(()=>{if(picks?.some(Boolean))ref.current.open=true},[picks]);
 return <details ref={ref} className="ct-box" onToggle={e=>Show(e.currentTarget.open)}><summary>Comparar atletas</summary><div className="ct-row">{ids.map((id,i)=><select key={i} className={cls.input} aria-label={'Atleta '+(i+1)} value={id} onChange={e=>Set(ids.map((v,j)=>i===j?e.target.value:v))}><option value="">Escolha o {i+1}º atleta</option>{list.map(p=><option key={p.id} value={p.id} disabled={p.id===ids[1-i]}>{p.name} · {p.club}</option>)}</select>)}</div><ComparePlayers pair={ids.map(id=>list.find(p=>p.id===id))}/></details>
}
function AwardReveal({podium}){
 const [count,Set]=useState(0);
 useEffect(()=>{if(count&&count<podium.length){const t=setTimeout(()=>Set(count+1),1700);return()=>clearTimeout(t)}},[count,podium.length]);
 return <div><button className="ct-link" onClick={()=>Set(count===podium.length?0:1)}>{count===podium.length?'Fechar cerimônia':'Revelar finalistas'}</button>
 {count>0&&<div className="ct-paper">{count===podium.length&&<Confetti/>}{[...podium].reverse().slice(0,count).map((p,i)=><h3 key={p.id} className="ct-move">{podium.length-i}º · {p.name}</h3>)}</div>}</div>
}
function SavePanel({restore,busy}){
 const progress=useRef(null);
 const [quota,Quota]=useState(null);
 useEffect(()=>{navigator.storage?.estimate?.().then(Quota).catch(()=>{})},[]);
 const [info,Info]=useState({}),[err,Err]=useState('');
 useEffect(()=>{writes.then(async()=>{
 const db=await localDB();
 const get=k=>new Promise((resolve,reject)=>{const req=db.transaction('saves').objectStore('saves').get(k);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
 const [d,backup]=await Promise.all([get('current'),get('backup')]);
 const size=saveBytes;
 Info({now:d?.summary,previous:backup?.summary,size:size(d),current:d?.updatedAt,backup:backup?.updatedAt,bytes:size(backup)})
 }).catch(()=>Err('Armazenamento indisponível. Exporte uma cópia.'))},[]);
 return <div className="ct-box"><b>Save local · {info.size==null?'Calculando…':(info.size/1048576).toFixed(2)+' MB'}</b>{quota?.quota>0&&<><progress aria-label="Uso do armazenamento do site" max={quota.quota} value={quota.usage||0}/><small>Este site usa {pct((quota.usage||0)/quota.quota)} da cota estimada do navegador. {quota.usage>quota.quota*.8?'Pouco espaço. Exporte um backup.':''}</small></>}
 <p>{info.backup!=null?'Cópia anterior · '+new Date(info.backup).toLocaleString('pt-BR')+' · '+(info.bytes/1048576).toFixed(2)+' MB':'A próxima alteração preservará a versão anterior.'}</p>{info.now&&<p>Atual · {info.now}</p>}{info.previous&&<p>Anterior · {info.previous}</p>}
 <button disabled={info.backup==null||busy} className="ct-link" onClick={async()=>{
 if(!window.confirm('Restaurar a cópia anterior? O progresso atual será salvo como cópia de recuperação.'))return;
 const dialog=progress.current;
 const warn=e=>{e.preventDefault();e.returnValue=''};
 dialog.showModal();
 window.addEventListener('beforeunload',warn);
 Err('');
 try{
  await writes;
  const d=await readSave('backup');
  if(!d?.teams?.length||d.version!==4||d.updatedAt!==info.backup)throw Error();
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
function IntroFormation({team,onBrowse}){
 const [cards,Cards]=useState(false);
 const slots=tacticalLineup(team),captain=captainSlot(team,slots);
 return <><button type="button" className="ct-link tv-toggle" onClick={()=>{Cards(!cards);onBrowse()}}>{cards?'Ver formação em campo':'Ver cartas dos titulares'}</button>
 {cards?<KitDeck team={team}/>:<div className="tv-grass" aria-label={'Formação '+team.formation}>
 <svg viewBox="0 0 360 450" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="white" strokeWidth="1.5">
 <path d="M10 225H350M10 10H350V440H10Z M78 10V78H282V10 M132 10V34H228V10 M78 440V372H282V440 M132 440V416H228V440 M149 78Q180 106 211 78 M149 372Q180 344 211 372"/>
 <circle cx="180" cy="225" r="43"/><circle cx="180" cy="225" r="2" fill="white"/></svg>
 {slots.map((z,i)=>z.player&&<div key={z.player.id} className="tv-shirt" title={z.pos+' · '+z.player.name} style={{left:z.y+'%',top:clamp(100-z.x,8,91)+'%',animationDelay:i*45+'ms'}}>
 <Kit club={team} number={squadNo(team,z.player,i)} keep={z.pos==='GOL'} captain={z===captain}/><b>{z.player.name}</b></div>)}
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

const layoutCSS=`
.tera-shell{background:#0b0e13;color:#f2f4f8;--line:#272e39;--gold:#ffc660;--width:1440px}
.tera-shell .tera-header{background:#10141bf7;border-bottom:1px solid var(--line);box-shadow:none;backdrop-filter:blur(18px)}
.topline,.tera-header .tera-nav,.tera-shell .tera-main{width:100%;max-width:var(--width);margin:auto;padding-inline:clamp(14px,3vw,38px)}
.topline{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;padding-block:14px}
.tera-header .tera-logo{background:var(--gold);display:grid;place-items:center;border-radius:11px;width:36px;height:36px;color:#19160d;box-shadow:none}
.modes{display:flex;padding:4px;background:#080b10;border:1px solid var(--line);border-radius:13px}
.modes button,.champion button{display:flex;align-items:center;justify-content:center;gap:7px;font-size:13px;font-weight:700}
.modes button{flex:auto;padding:9px 18px;border-radius:9px;color:#a6afbf;white-space:nowrap}
.modes [aria-pressed=true]{color:var(--gold);background:#28251f}
.save-state{font-size:12px;color:#a7b3c4;overflow-wrap:anywhere}
.tera-header .tera-nav{display:flex;justify-content:space-between;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#333b47 transparent;padding-top:0}
.tera-header .tera-nav button{font-size:13px;gap:6px;padding:13px 9px;font-weight:600}
.tera-header .tera-nav [aria-current]{background:none;box-shadow:none;color:var(--gold)}
.tera-shell .tera-panel,.tera-shell [role=dialog],.tera-shell .tera-fixture{background:#131820;border:1px solid var(--line);box-shadow:none;min-width:0}
.tera-shell .tera-panel{border-radius:16px}
.tera-shell .tera-btn,.tera-shell .tera-gold,.tera-shell .tera-input{background:#1d2430;border-color:#303947;box-shadow:none;border-radius:10px;min-height:40px;font-size:13px}
.tera-shell .tera-input{background:#0d1118;min-width:0}
.tera-shell .tera-gold{background:var(--gold);color:#191508}
.tera-shell .tera-main{padding-block:clamp(18px,3vw,34px) 64px}
.tera-main h2{letter-spacing:-.035em}
.tera-main :is(h2,h3,p){overflow-wrap:anywhere}
.tera-main .grid>*:not(svg){min-width:0}
.overview,.league-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:18px}
.champion{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:clamp(20px,2.4vw,36px);border:1px solid #53442b;border-radius:16px;background:radial-gradient(circle at 90% 35%,#62492055,transparent 59%),linear-gradient(110deg,#211f1c,#17191e)}
.champion:before{content:"";position:absolute;inset:-95px -125px auto auto;width:390px;height:390px;border-radius:50%;border:1px solid #ffc66023;box-shadow:0 0 0 28px #ffc66008,0 0 0 65px #ffc66008,0 0 0 105px #ffc66008;z-index:-1}
.champion small{font-size:10px;text-transform:uppercase;letter-spacing:.14em;font-weight:800;color:var(--gold)}
.champion h2{font-size:clamp(23px,2.25vw,36px);font-weight:850;line-height:1.1;margin:14px 0 7px}
.champion p{font-size:13px;color:#bdb7ae}.champion button{margin-top:28px;color:var(--gold)}
.champion>:last-child{max-width:38%;height:auto;filter:drop-shadow(0 8px 12px #0006)}
.clubs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 8px;margin-top:20px}
.clubs>div{display:grid;justify-items:center;align-content:start;gap:7px;font-weight:600;text-align:center;font-size:12px;color:#ced5df;overflow-wrap:anywhere}
.league-grid{grid-template-columns:minmax(0,1fr) minmax(320px,31%);align-items:start}
.fixtures{display:grid;gap:9px}.tera-shell .tera-fixture{background:#0e131a}
.tera-shell .tera-fixture:is(:hover,.border-amber-500){border-color:#bd9147;background:#28231a}
.rank-table td:nth-child(4){font-weight:800;color:white}.rank-table td:nth-child(2){min-width:145px}
.tera-shell .tera-score{background:radial-gradient(ellipse at bottom,#182733,#0d1219 75%);border-color:var(--line);box-shadow:none;padding-block:16px}
.tera-score:after,.tera-score:before{display:none}
.tera-shell .tera-digits,.rank-table{font-variant-numeric:tabular-nums}
@media(max-width:1090px){.league-grid{grid-template-columns:minmax(0,1fr)}.fixtures{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}.tera-header .tera-nav button{flex-direction:column;padding-block:9px;font-size:12px}}
@media(max-width:850px){.overview{grid-template-columns:minmax(0,1fr)}.topline{grid-template-columns:auto 1fr;padding-block:9px;gap:8px}.modes{grid-row:2;grid-column:1/-1}.modes button{padding:8px}.save-state{font-size:10px;text-align:right}.tera-header .tera-nav{gap:0}.tera-header .tera-nav button{padding:10px;font-size:12px}.tera-shell .tera-header{position:relative}.tera-main .series{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));width:100%;gap:5px}.series button{padding:6px 2px}.tera-main button{min-height:40px}}
@media(max-width:580px){.tera-shell .tera-panel{padding:13px}.tera-shell .tera-score{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px;padding:15px 4px}.tera-score .tera-digits{font-size:clamp(22px,7vw,34px)}.tera-score>div>:is(img,svg){max-width:54px;height:auto}.tera-score>div{font-size:12px;overflow-wrap:anywhere}.tera-score>div:nth-child(2){max-width:86px}.tera-score .tracking-widest{letter-spacing:0;font-size:10px}.tera-main .tera-input{font-size:16px}.clubs{grid-template-columns:repeat(2,minmax(0,1fr))}.rank-table td,.rank-table th{font-size:12px;padding:7px}.rank-table td:nth-child(2){white-space:normal}.champion{padding:18px}.tera-main .tera-panel>.flex.flex-wrap>button{flex:auto}.tera-main table{max-width:none}.tera-shell [role=dialog]{padding:16px}.topline .tera-brand{font-size:17px}}
.tera-nav .menu-more{display:none}
@media(max-width:760px){
 .tera-header .tera-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible;padding-inline:6px}
 .tera-header .tera-nav button{display:flex;align-items:center;text-align:center;white-space:normal;justify-content:center;font-size:11px;padding:8px 1px;line-height:1.15;min-height:54px}
 .tera-header .tera-nav:not(.more-open) button:nth-child(n+4):not(.menu-more){display:none}
 .tera-header .tera-nav:not(.more-open):has([aria-current]:nth-child(n+4)) .menu-more{color:var(--gold)}
}
.tera-shell{--line:#273e60;--gold:#ffca55;--mint:#4ef4d6;background:radial-gradient(ellipse at 0 10%,#07385266,transparent 55%),radial-gradient(ellipse at 100% 15%,#172e7666,transparent 45%),#070f20;color:#eef6ff}
.tera-shell .tera-header{background:#09152bf7;border-bottom-color:#1a3857}
.tera-header .tera-brand span,.tera-header .tera-nav [aria-current],.tera-shell .tera-main .text-amber-400,.tera-shell .modes [aria-pressed=true]{color:var(--mint)}
.tera-header .tera-logo,.tera-shell .tera-gold{background:linear-gradient(112deg,#ffdf79,#ffb837);color:#201607}
.tera-shell .modes{background:#051024}.tera-shell .modes [aria-pressed=true]{background:#103850}
.tera-header .tera-nav [aria-current]{border-color:var(--mint);background:linear-gradient(transparent,#0dbfa71c)}
.tera-header .tera-nav button:hover{color:white;background:#183353}
.tera-shell .tera-panel,.tera-shell [role=dialog]{background:linear-gradient(120deg,#122643,#0c1c36);border-color:var(--line)}
.tera-shell .tera-btn{background:#1a3456;border-color:#325178}
.tera-shell .tera-btn:hover:not(:disabled){background:#214369;border-color:#39cabb}
.tera-shell .tera-input,.tera-shell thead{background:#081831;border-color:#34527b;color:#dfedff}
.tera-shell .text-zinc-400{color:#abbdd5}.tera-shell .text-zinc-500{color:#9db0ce}
.tera-shell :is(button,input,select,summary,a):focus-visible{outline:2px solid var(--mint);outline-offset:-2px}
.match-banner{isolation:isolate;position:relative;overflow:hidden;border-radius:22px;margin-bottom:16px;padding:clamp(22px,2.7vw,40px);background:radial-gradient(ellipse at 84% 110%,#008fa5,transparent 44%),linear-gradient(112deg,#132f65 10%,#164dd1 65%,#152a8e);border:1px solid #4778bc}
.match-banner.league{background:radial-gradient(ellipse at 85% 120%,#087791,transparent 50%),linear-gradient(116deg,#05364a,#04645f 42%,#0b4094);border-color:#228280}
.match-banner:before{content:"";position:absolute;z-index:-1;inset:0;background:repeating-linear-gradient(125deg,transparent 0 52px,#ffffff08 52px 53px);mask-image:linear-gradient(90deg,transparent,black)}
.season-tag,.champion small,.cup-tools label{display:flex;align-items:center;gap:9px;font-weight:800}
.season-tag{font-size:12px;text-transform:uppercase;letter-spacing:.17em;color:#80ffea}
.season-tag span{width:23px;height:13px;background:repeating-linear-gradient(90deg,currentColor 0 5px,transparent 5px 8px);transform:skew(-23deg)}
.match-banner h1{font-size:clamp(35px,4.2vw,62px);font-weight:950;letter-spacing:-.055em;line-height:1.07;margin:9px 0 12px;font-style:italic}
.match-banner em{color:#ffda71}.match-banner p{color:#deebff;font-weight:500;font-size:14px}
.match-banner>div{max-width:57%}.ball-art{position:absolute;right:1%;top:50%;transform:translateY(-50%);width:49%;max-height:110%;color:#53f8df;z-index:-1}
.match-ball{filter:drop-shadow(0 12px 10px #02155166);animation:float-ball 7s ease-in-out infinite}
@keyframes float-ball{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(9deg)}}
.cup-tools>div{align-items:center}.cup-tools label{font-size:14px;margin-inline:6px 14px}.cup-tools label svg{color:var(--mint)}
.cup-tools .tera-input{flex:1 1 255px;max-width:none}.cup-tools button{min-height:44px}
.tera-shell .champion{background:radial-gradient(circle at 82% 43%,#db853054,transparent 54%),linear-gradient(130deg,#452232,#291a39 65%,#1f1d43);border-color:#a76040;flex-direction:column-reverse;justify-content:center;text-align:center;gap:22px}
.champion:before{inset:-102px auto auto 50%;transform:translateX(-50%);border-color:#ffb34742;box-shadow:0 0 0 25px #ffc6600c,0 0 0 50px #ffc6600a,0 0 0 80px #ffc66008}
.champion small,.champion button{justify-content:center;margin-inline:auto}.champion button{margin-top:16px;border:1px solid #f3ac553d;background:#ffbf4012;padding:9px 16px;border-radius:10px}
.champion h2{margin:9px 0}.champion p{color:#e1cbd7;letter-spacing:.18em;font-weight:600}
.tera-shell .overview{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}
.clubs{gap:10px}.clubs>div{background:#0e1d36;background:linear-gradient(165deg,color-mix(in srgb,var(--club) 22%,#10213c),#091932 80%);border:1px solid #ffffff12;border-radius:13px;padding:14px 5px;align-content:center;transition:transform .2s,border-color .2s;color:#f4f8ff;font-size:13px}
.clubs small{font-size:11px;color:#71e8da;letter-spacing:.06em;font-variant-numeric:tabular-nums}
.clubs :is(img,svg){filter:drop-shadow(0 5px 5px #0006)}
@media(hover:hover){.clubs>div:hover{transform:translateY(-3px);border-color:#74e2e699}}
.tera-shell .tera-score{background:radial-gradient(ellipse 48% 140% at 3% 10%,color-mix(in srgb,var(--home) 36%,transparent),transparent),radial-gradient(ellipse 48% 140% at 97% 10%,color-mix(in srgb,var(--away) 36%,transparent),transparent),#071731}
.tera-shell .tera-fixture{background:#0b1a33}.tera-shell .tera-fixture:is(:hover,.border-amber-500){background:#12384a;border-color:#2bd1bb}
.tera-shell .rank-table th{color:#a2cbed}.rank-table td:nth-child(4){color:var(--mint)}
.tera-shell .rank-table tbody tr:hover{background:#16b6c416}
.tera-shell progress{appearance:none;border:0;border-radius:8px;overflow:hidden;background:#294263}
.tera-shell progress::-webkit-progress-bar{background:#294263}
.tera-shell progress::-webkit-progress-value{background:linear-gradient(90deg,#19becc,#59f4d7)}
.tera-shell progress::-moz-progress-bar{background:#59f4d7}
@media(min-width:1050px),(min-width:740px) and (max-width:970px){.clubs:has(>div:nth-child(10)){grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(min-width:761px) and (max-width:1320px){.tera-header .tera-nav button{flex-direction:column;font-size:12px;padding:9px 5px}}
@media(max-width:970px){.tera-shell .overview{grid-template-columns:1fr}.tera-shell .champion{flex-direction:row;justify-content:space-between;text-align:left;padding:22px 6%}.champion small,.champion button{margin-inline:0;justify-content:flex-start}.champion:before{left:86%}.ball-art{right:-3%;width:56%}}
@media(max-width:680px){
 .match-banner{border-radius:16px;padding:21px 17px}.match-banner>div{max-width:66%}.match-banner h1{font-size:clamp(26px,7.4vw,39px)}.match-banner p{font-size:12px}.season-tag{font-size:10px;letter-spacing:.1em}
 .ball-art{right:-12%;width:70%}.cup-tools label{width:100%;margin:0}.cup-tools .tera-input,.cup-tools button{flex-basis:100%;width:100%}
 .tera-shell .series button,.tera-shell .tera-btn,.tera-shell .tera-gold{min-height:44px}
 .tera-shell .champion{gap:10px}.champion>:last-child{max-width:30%;height:auto!important}
 .rank-table{isolation:isolate;scrollbar-width:thin}.rank-table :is(td,th):nth-child(2){position:sticky;left:0;background:#10223e;box-shadow:4px 0 7px #02091c55;z-index:1;min-width:126px;white-space:normal;max-width:145px;overflow-wrap:anywhere}
 .rank-table td:nth-child(2) div{width:116px;font-size:11px}
 .tera-main :is(input,select,textarea){max-width:100%}.tera-shell .tera-main .tera-score>div>:is(img,svg){height:auto!important;max-width:min(15vw,60px)}
 .tera-shell .tera-nav:not(.more-open):has([aria-current]:nth-child(n+4)) .menu-more{border-bottom:2px solid var(--mint);color:var(--mint)}
 .tera-shell .tera-nav button{min-height:56px}
}
@media(max-width:390px){.season-tag span{display:none}.match-banner p{max-width:160px}.champion small{font-size:9px;letter-spacing:.07em}.topline{gap:6px}.tera-header .tera-logo{width:29px;height:29px}.modes button{padding-inline:4px}.topline>div:last-child{gap:5px}}
.tera-shell[data-series=A]{--division:#ffd461;--tone:#755021}
.tera-shell[data-series=B]{--division:#7ecbff;--tone:#1449ad}
.tera-shell[data-series=C]{--division:#c5a5ff;--tone:#632993}
.tera-shell[data-series=D]{--division:#56f7ce;--tone:#05665f}
.tera-shell[data-series] .match-banner.league{background:linear-gradient(109deg,#0a203e,var(--tone) 65%,#111e49);border-color:var(--division)}
.tera-shell[data-series] :is(.match-banner em,.ball-art,.season-tag){color:var(--division)}
.tera-shell[data-series] .series .tera-gold{background:var(--division);color:#091626}
.tera-main{animation:tab-in .24s ease-out}
@keyframes tab-in{from{opacity:.35;transform:translateY(5px)}to{opacity:1;transform:none}}
.plan-box{--accent:#5af7de;border-radius:14px;padding:15px;margin-top:12px;background:#09192f;border:1px solid #294762;font-size:13px}
.plan-box[data-plan="1"]{--accent:#ff997e}.plan-box[data-plan="-1"]{--accent:#70c5ff}
.plan-box strong,.plan-box summary{color:var(--accent)}.plan-box p{margin:9px 0;color:#c1cfe3;line-height:1.55}.plan-box summary{cursor:pointer;margin-top:12px}
.plan-bars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;font-size:12px}
.plan-bars>div>div{display:flex;gap:3px;margin-top:6px}.plan-bars i{height:5px;border-radius:2px;flex:1;background:#253b59}.plan-bars .fill{background:var(--accent)}
.tera-shell .tv-panel{background:linear-gradient(105deg,#11294d,#081526 68%);overflow:hidden}
.tv-bar,.tv-bar strong,.tv-plans{display:flex;align-items:center;gap:9px;justify-content:space-between}
.tv-bar{flex-wrap:wrap;text-transform:uppercase;font-size:13px;letter-spacing:.04em}
.tv-bar strong{background:#52f7de;color:#04152e;padding:6px 18px 6px 12px;clip-path:polygon(0 0,100% 0,89% 100%,0 100%);font-style:italic;font-weight:1000}
.tv-bar span:last-child{background:#042039;padding:5px 12px;border-radius:8px;font-weight:800}
.tv-plans{font-size:12px;color:#c8ddfa;margin-top:15px}.tv-plans span:last-child{text-align:right}
.tv-panel .tera-score{margin-top:6px}
.tera-shell .player-pass{max-width:415px;margin:auto;border:2px solid #ebc474;border-radius:28px 7px 28px 7px;isolation:isolate;background:repeating-linear-gradient(125deg,transparent 0 12px,#ffffff08 12px 13px),radial-gradient(circle at 75% 0%,var(--club),transparent 68%),linear-gradient(125deg,#19395a,#071125);box-shadow:inset 0 0 0 5px #09142699}
.player-pass:before{content:"";position:absolute;inset:-160% -70%;z-index:-1;transform:translateX(-65%);background:linear-gradient(115deg,transparent 45%,#ffffff26,transparent 55%);animation:shine 1.5s ease-out}
@keyframes shine{to{transform:translateX(65%)}}
.podium{position:relative;overflow:hidden;text-align:center;display:flex;align-items:center;flex-direction:column;padding:30px 12px;border-radius:16px;background:radial-gradient(ellipse at 50% 5%,#986930,transparent 55%),repeating-conic-gradient(from 3deg at 50% 25%,#1b2b45 0 10deg,#12243c 10deg 20deg)}
.podium>svg:first-of-type{color:#ffde83;filter:drop-shadow(0 5px 18px #ffce5a88);animation:lift .95s cubic-bezier(.2,.85,.4,1.3)}
@keyframes lift{from{transform:translateY(60px) scale(.55);opacity:0}}
.podium strong{margin:14px 0;font-size:clamp(25px,6vw,44px);font-weight:1000;letter-spacing:.1em;color:#ffe399;font-style:italic}
.podium h2{font-size:24px;font-weight:900;margin-top:12px}.podium p{margin-bottom:18px;color:#a6f4f2}
.rain{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.rain i{position:absolute;width:6px;height:12px;top:-15px;animation:confetti linear both}
@keyframes confetti{from{transform:translate(0,0) rotate(0)}to{transform:translate(38px,590px) rotate(660deg)}}
.goal-party>div:last-child{background:linear-gradient(120deg,#0f408a,#047566);border-color:#7dfff1;transform:skew(-6deg);animation:goal-pop .4s ease-out}
@keyframes goal-pop{from{transform:translateX(-30%) scale(.75);opacity:0}}
@media(max-width:580px){.plan-bars{font-size:10px;gap:6px}.plan-box{padding:10px}.tv-bar{font-size:11px}.tv-bar span:nth-child(2){order:3;width:100%}.tv-plans{font-size:11px}.podium{padding:18px 6px}}
.tera-shell{--accent:var(--division,#54f1db)}
.tera-shell[data-tab=market],.tera-shell[data-tab=bets]{--accent:#6bf7af}
.tera-shell[data-tab=records],.tera-shell[data-tab=hall]{--accent:#ffd575}
.tera-shell[data-tab=press],.tera-shell[data-tab=history]{--accent:#9ecaff}
.tera-shell[data-tab=players],.tera-shell[data-tab=teams]{--accent:#bea8ff}
.tera-shell .tera-header .tera-nav{justify-content:space-between;gap:1px;scrollbar-width:thin}
.tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:12px;padding-inline:6px}
.tera-shell .tera-header .tera-nav [aria-current]{color:var(--accent);border-color:var(--accent)}
.section-intro{background:linear-gradient(105deg,#0d2143,#0c1c35 66%,color-mix(in srgb,var(--accent) 19%,#0c1d35));padding:18px clamp(15px,2vw,26px);border:1px solid #2b4162;border-left:4px solid var(--accent);border-radius:16px}
.section-intro svg{color:var(--accent)!important}.section-intro p{font-size:13px}
.tera-main .tera-panel :is(h3,h4){line-height:1.35}.tera-main .tera-panel .border-zinc-800{border-color:#263c59}
.tera-main .tera-panel table tr:nth-child(even){background:#67b6fa06}
.tera-main .tera-panel table th{padding-block:11px}.tera-shell .tera-panel .bg-zinc-950{background:#081931}
.tera-main .tera-panel input:not([type=checkbox]):not([type=range]),.tera-main .tera-panel select{min-height:40px}
.tera-shell :is(.exchange,.history-controls,.rec-grid){display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.tera-shell .exchange>section:not(.tera-panel),.rec-grid section{background:linear-gradient(127deg,#132c4e,#091a32);padding:clamp(12px,1.8vw,22px);border-radius:15px;border:1px solid #294563;overflow-wrap:anywhere}
.exchange p,.archive-line small,.gold-award p,.gold-award details{font-size:12px;color:#b7cbe0}
.archive-line{padding:12px 0;border-top:1px solid #304764;display:grid;gap:4px;font-size:14px;overflow-wrap:anywhere}
.tera-shell .rec-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:18px}.rec-grid section{display:grid;gap:6px;font-size:14px}.rec-grid strong{font-size:28px;color:var(--accent)}
.gold-award{background:radial-gradient(ellipse at top left,#6f4326,#2b2030 60%,#111931);border:1px solid #997244;border-radius:16px;padding:18px}
.gold-award h3{font-size:25px;font-weight:900}.gold-award :is(svg,small,summary),.award-row>b{color:#ffdb89}
.award-row{display:grid;align-items:center;grid-template-columns:auto auto minmax(0,1fr) auto;gap:10px;border-top:1px solid #ffffff22;padding:14px 0;font-size:14px;overflow-wrap:anywhere}
.gold-award>div:first-child{margin-bottom:14px}.gold-award summary{cursor:pointer}
.tera-shell .history-controls{grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr))}
.history-numbers{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;color:#93ebdf;font-size:13px}.history-numbers>*{background:#123345;padding:6px 11px;border-radius:8px}
.history-game{display:grid;width:100%;align-items:center;text-align:center;grid-template-columns:1fr auto 1fr;gap:8px 18px;padding:15px 8px;border-bottom:1px solid #304564;transition:background .15s}
.history-game:hover{background:#1c3353}.history-game>small,.history-game>span{grid-column:1/-1;color:#b7cbe0;font-size:12px}
.history-game>div,.history-game>span{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0;overflow-wrap:anywhere}
.history-game>div:first-of-type{justify-content:flex-end}.history-game>span{justify-content:center;color:#67e4dc}
.history-game strong{color:#ffdc8c;background:#071326;padding:6px 13px;border-radius:11px;font-weight:900;font-size:21px}.history-game strong small{display:block;font-size:11px}
.athlete-view{display:grid;gap:14px}.athlete-view>*{min-width:0}
.tera-shell .athlete-view .player-pass{width:100%;max-width:405px;border-radius:26px 26px 46px 46px;border-color:#ffd87e;padding:22px;background:radial-gradient(ellipse at 70% 0%,color-mix(in srgb,var(--club) 84%,#284486),transparent 65%),repeating-linear-gradient(130deg,transparent 0 16px,#ffffff0a 16px 17px),linear-gradient(155deg,#17396b,#061226 85%);box-shadow:0 10px 25px #02081866,inset 0 0 0 5px #04081866;text-align:center}
.card-ribbon,.growth-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.09em;font-weight:800;color:#ffe4a0;margin-bottom:14px;text-transform:uppercase}
.kit-mark{position:absolute;left:50%;transform:translateX(-50%) rotate(-8deg);width:27%;filter:drop-shadow(0 5px 7px #0007)}
.player-pass .text-5xl{font-size:clamp(40px,7vw,58px);line-height:1}.player-pass .text-2xl{letter-spacing:-.035em;overflow-wrap:anywhere}
.player-pass .grid>div{border-radius:10px;background:#041027a8;border:1px solid #ffffff14;padding:6px}
.player-pass progress{display:block;width:82%;height:4px;margin:4px auto}
.growth-strip{padding:10px;background:#0a1c34;margin:0;border-radius:10px;letter-spacing:0;color:#b6c8dc}.growth-strip strong{color:#5af7d7;font-size:16px}
.break-screen,.replay-label{position:absolute;z-index:5;pointer-events:none;font-weight:900}
.break-screen{inset:0;background:#071325df;display:grid;place-items:center;color:#ffe095;text-align:center;font-size:clamp(14px,2vw,24px)}
.replay-label:not(:empty){top:5%;left:4%;color:#062039;background:#60f6d8;padding:5px 12px;font-size:12px;border-radius:6px}
@media(min-width:761px) and (max-width:1480px){.tera-shell .tera-header .tera-nav button{flex-direction:column;padding-block:8px}}
@media(max-width:760px){
 .tera-shell .exchange{grid-template-columns:minmax(0,1fr)}.tera-shell .rec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:11px;padding-inline:2px}
 .tera-shell .tera-main .flex.flex-wrap>*{max-width:100%}
 .history-game{gap:8px;font-size:12px;padding-inline:0}.history-game>div{flex-direction:column;justify-content:center}.history-game>div:first-of-type{flex-direction:column-reverse}
 .history-game strong{padding:6px;font-size:17px}.award-row{font-size:12px;gap:7px}
 .tera-main .tera-panel .overflow-x-auto,.tera-main .tera-panel .overflow-auto{max-width:100%;overscroll-behavior-x:contain}
 .athlete-view .grid-cols-2{font-size:12px}.tera-shell .athlete-view .player-pass{padding:17px}.player-pass .tera-crest{max-width:26%;height:auto!important}
}

.home-ground{border-radius:14px;isolation:isolate;position:relative;margin:12px 0;min-height:112px;display:flex;align-items:center;overflow:hidden;border:1px solid #ffffff2c;background:#09182e}
.home-ground svg,.home-ground:before{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.home-ground:before{content:"";z-index:-1;background:linear-gradient(95deg,#040d20fa 0%,#071228df 23%,#08142a78 51%,transparent 78%)}
.home-ground>div{padding:15px 20px;border-left:4px solid var(--stands);max-width:75%}
.home-ground small{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#d4edff;font-weight:800}
.home-ground h3{font-weight:900;font-size:clamp(19px,2.2vw,29px);letter-spacing:-.035em;text-shadow:0 2px 8px #000}
.home-ground p{font-size:12px;color:#fff}
.tv-panel .home-ground{min-height:82px}
.tv-panel .home-ground>div{padding:9px 16px}
.tv-panel .home-ground h3{font-size:20px}
.tv-panel .home-ground p{display:none}
.voice-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.voice-controls .tera-input{flex:1 1 215px;max-width:340px}
.voice-controls label{font-size:12px;display:flex;align-items:center;gap:8px;color:#c4d8ef;white-space:nowrap}
.voice-controls input{accent-color:#4df1d6;max-width:115px}
.voice-controls small{width:100%;color:#b8cbe6}
@media(max-width:640px){.voice-controls>button,.voice-controls .tera-input,.voice-controls label{width:100%;max-width:none;justify-content:center}.voice-controls input{flex:1;max-width:65%;min-height:32px}.home-ground>div{padding:12px;max-width:89%}.home-ground:before{background:linear-gradient(90deg,#04132bf7,#04132b90 75%,#04132b30)}}

@media(prefers-reduced-motion:reduce){.tera-main,.player-pass:before,.podium>svg:first-of-type,.goal-party>div:last-child{animation:none}.rain{display:none}}

.tera-shell{--accent:var(--division,#54f1db)}
.tera-shell[data-tab=market],.tera-shell[data-tab=bets]{--accent:#6bf7af}
.tera-shell[data-tab=records],.tera-shell[data-tab=hall]{--accent:#ffd575}
.tera-shell[data-tab=press],.tera-shell[data-tab=history]{--accent:#9ecaff}
.tera-shell[data-tab=players],.tera-shell[data-tab=teams]{--accent:#bea8ff}
.tera-shell .tera-header .tera-nav{justify-content:space-between;gap:1px;scrollbar-width:thin}
.tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:12px;padding-inline:6px}
.tera-shell .tera-header .tera-nav [aria-current]{color:var(--accent);border-color:var(--accent)}
.section-intro{background:linear-gradient(105deg,#0d2143,#0c1c35 66%,color-mix(in srgb,var(--accent) 19%,#0c1d35));padding:18px clamp(15px,2vw,26px);border:1px solid #2b4162;border-left:4px solid var(--accent);border-radius:16px}
.section-intro svg{color:var(--accent)!important}.section-intro p{font-size:13px}
.tera-main .tera-panel :is(h3,h4){line-height:1.35}.tera-main .tera-panel .border-zinc-800{border-color:#263c59}
.tera-main .tera-panel table tr:nth-child(even){background:#67b6fa06}
.tera-main .tera-panel table th{padding-block:11px}.tera-shell .tera-panel .bg-zinc-950{background:#081931}
.tera-main .tera-panel input:not([type=checkbox]):not([type=range]),.tera-main .tera-panel select{min-height:40px}
.tera-shell :is(.exchange,.history-controls,.rec-grid){display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.tera-shell .exchange>section:not(.tera-panel),.rec-grid section{background:linear-gradient(127deg,#132c4e,#091a32);padding:clamp(12px,1.8vw,22px);border-radius:15px;border:1px solid #294563;overflow-wrap:anywhere}
.exchange p,.archive-line small,.gold-award p,.gold-award details{font-size:12px;color:#b7cbe0}
.archive-line{padding:12px 0;border-top:1px solid #304764;display:grid;gap:4px;font-size:14px;overflow-wrap:anywhere}
.tera-shell .rec-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:18px}.rec-grid section{display:grid;gap:6px;font-size:14px}.rec-grid strong{font-size:28px;color:var(--accent)}
.gold-award{background:radial-gradient(ellipse at top left,#6f4326,#2b2030 60%,#111931);border:1px solid #997244;border-radius:16px;padding:18px}
.gold-award h3{font-size:25px;font-weight:900}.gold-award :is(svg,small,summary),.award-row>b{color:#ffdb89}
.award-row{display:grid;align-items:center;grid-template-columns:auto auto minmax(0,1fr) auto;gap:10px;border-top:1px solid #ffffff22;padding:14px 0;font-size:14px;overflow-wrap:anywhere}
.gold-award>div:first-child{margin-bottom:14px}.gold-award summary{cursor:pointer}
.tera-shell .history-controls{grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr))}
.history-numbers{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;color:#93ebdf;font-size:13px}.history-numbers>*{background:#123345;padding:6px 11px;border-radius:8px}
.history-game{display:grid;width:100%;align-items:center;text-align:center;grid-template-columns:1fr auto 1fr;gap:8px 18px;padding:15px 8px;border-bottom:1px solid #304564;transition:background .15s}
.history-game:hover{background:#1c3353}.history-game>small,.history-game>span{grid-column:1/-1;color:#b7cbe0;font-size:12px}
.history-game>div,.history-game>span{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0;overflow-wrap:anywhere}
.history-game>div:first-of-type{justify-content:flex-end}.history-game>span{justify-content:center;color:#67e4dc}
.history-game strong{color:#ffdc8c;background:#071326;padding:6px 13px;border-radius:11px;font-weight:900;font-size:21px}.history-game strong small{display:block;font-size:11px}
.athlete-view{display:grid;gap:14px}.athlete-view>*{min-width:0}
.tera-shell .athlete-view .player-pass{width:100%;max-width:405px;border-radius:26px 26px 46px 46px;border-color:#ffd87e;padding:22px;background:radial-gradient(ellipse at 70% 0%,color-mix(in srgb,var(--club) 84%,#284486),transparent 65%),repeating-linear-gradient(130deg,transparent 0 16px,#ffffff0a 16px 17px),linear-gradient(155deg,#17396b,#061226 85%);box-shadow:0 10px 25px #02081866,inset 0 0 0 5px #04081866;text-align:center}
.card-ribbon,.growth-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.09em;font-weight:800;color:#ffe4a0;margin-bottom:14px;text-transform:uppercase}
.kit-mark{position:absolute;left:50%;transform:translateX(-50%) rotate(-8deg);width:27%;filter:drop-shadow(0 5px 7px #0007)}
.player-pass .text-5xl{font-size:clamp(40px,7vw,58px);line-height:1}.player-pass .text-2xl{letter-spacing:-.035em;overflow-wrap:anywhere}
.player-pass .grid>div{border-radius:10px;background:#041027a8;border:1px solid #ffffff14;padding:6px}
.player-pass progress{display:block;width:82%;height:4px;margin:4px auto}
.growth-strip{padding:10px;background:#0a1c34;margin:0;border-radius:10px;letter-spacing:0;color:#b6c8dc}.growth-strip strong{color:#5af7d7;font-size:16px}
.break-screen,.replay-label{position:absolute;z-index:5;pointer-events:none;font-weight:900}
.break-screen{inset:0;background:#071325df;display:grid;place-items:center;color:#ffe095;text-align:center;font-size:clamp(14px,2vw,24px)}
.replay-label:not(:empty){top:5%;left:4%;color:#062039;background:#60f6d8;padding:5px 12px;font-size:12px;border-radius:6px}
@media(min-width:761px) and (max-width:1480px){.tera-shell .tera-header .tera-nav button{flex-direction:column;padding-block:8px}}
@media(max-width:760px){
 .tera-shell .exchange{grid-template-columns:minmax(0,1fr)}.tera-shell .rec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:11px;padding-inline:2px}
 .tera-shell .tera-main .flex.flex-wrap>*{max-width:100%}
 .history-game{gap:8px;font-size:12px;padding-inline:0}.history-game>div{flex-direction:column;justify-content:center}.history-game>div:first-of-type{flex-direction:column-reverse}
 .history-game strong{padding:6px;font-size:17px}.award-row{font-size:12px;gap:7px}
 .tera-main .tera-panel .overflow-x-auto,.tera-main .tera-panel .overflow-auto{max-width:100%;overscroll-behavior-x:contain}
 .athlete-view .grid-cols-2{font-size:12px}.tera-shell .athlete-view .player-pass{padding:17px}.player-pass .tera-crest{max-width:26%;height:auto!important}
}

.home-ground{border-radius:14px;isolation:isolate;position:relative;margin:12px 0;min-height:112px;display:flex;align-items:center;overflow:hidden;border:1px solid #ffffff2c;background:#09182e}
.home-ground svg,.home-ground:before{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.home-ground:before{content:"";z-index:-1;background:linear-gradient(95deg,#040d20fa 0%,#071228df 23%,#08142a78 51%,transparent 78%)}
.home-ground>div{padding:15px 20px;border-left:4px solid var(--stands);max-width:75%}
.home-ground small{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#d4edff;font-weight:800}
.home-ground h3{font-weight:900;font-size:clamp(19px,2.2vw,29px);letter-spacing:-.035em;text-shadow:0 2px 8px #000}
.home-ground p{font-size:12px;color:#fff}
.tv-panel .home-ground{min-height:82px}
.tv-panel .home-ground>div{padding:9px 16px}
.tv-panel .home-ground h3{font-size:20px}
.tv-panel .home-ground p{display:none}
.voice-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.voice-controls .tera-input{flex:1 1 215px;max-width:340px}
.voice-controls label{font-size:12px;display:flex;align-items:center;gap:8px;color:#c4d8ef;white-space:nowrap}
.voice-controls input{accent-color:#4df1d6;max-width:115px}
.voice-controls small{width:100%;color:#b8cbe6}
@media(max-width:640px){.voice-controls>button,.voice-controls .tera-input,.voice-controls label{width:100%;max-width:none;justify-content:center}.voice-controls input{flex:1;max-width:65%;min-height:32px}.home-ground>div{padding:12px;max-width:89%}.home-ground:before{background:linear-gradient(90deg,#04132bf7,#04132b90 75%,#04132b30)}}

@media(prefers-reduced-motion:reduce){.match-ball{animation:none}}

.tera-shell[data-series=A]{--division:#ffd461;--tone:#755021}
.tera-shell[data-series=B]{--division:#7ecbff;--tone:#1449ad}
.tera-shell[data-series=C]{--division:#c5a5ff;--tone:#632993}
.tera-shell[data-series=D]{--division:#56f7ce;--tone:#05665f}
.tera-shell[data-series] .match-banner.league{background:linear-gradient(109deg,#0a203e,var(--tone) 65%,#111e49);border-color:var(--division)}
.tera-shell[data-series] :is(.match-banner em,.ball-art,.season-tag){color:var(--division)}
.tera-shell[data-series] .series .tera-gold{background:var(--division);color:#091626}
.tera-main{animation:tab-in .24s ease-out}
@keyframes tab-in{from{opacity:.35;transform:translateY(5px)}to{opacity:1;transform:none}}
.plan-box{--accent:#5af7de;border-radius:14px;padding:15px;margin-top:12px;background:#09192f;border:1px solid #294762;font-size:13px}
.plan-box[data-plan="1"]{--accent:#ff997e}.plan-box[data-plan="-1"]{--accent:#70c5ff}
.plan-box strong,.plan-box summary{color:var(--accent)}.plan-box p{margin:9px 0;color:#c1cfe3;line-height:1.55}.plan-box summary{cursor:pointer;margin-top:12px}
.plan-bars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;font-size:12px}
.plan-bars>div>div{display:flex;gap:3px;margin-top:6px}.plan-bars i{height:5px;border-radius:2px;flex:1;background:#253b59}.plan-bars .fill{background:var(--accent)}
.tera-shell .tv-panel{background:linear-gradient(105deg,#11294d,#081526 68%);overflow:hidden}
.tv-bar,.tv-bar strong,.tv-plans{display:flex;align-items:center;gap:9px;justify-content:space-between}
.tv-bar{flex-wrap:wrap;text-transform:uppercase;font-size:13px;letter-spacing:.04em}
.tv-bar strong{background:#52f7de;color:#04152e;padding:6px 18px 6px 12px;clip-path:polygon(0 0,100% 0,89% 100%,0 100%);font-style:italic;font-weight:1000}
.tv-bar span:last-child{background:#042039;padding:5px 12px;border-radius:8px;font-weight:800}
.tv-plans{font-size:12px;color:#c8ddfa;margin-top:15px}.tv-plans span:last-child{text-align:right}
.tv-panel .tera-score{margin-top:6px}
.tera-shell .player-pass{max-width:415px;margin:auto;border:2px solid #ebc474;border-radius:28px 7px 28px 7px;isolation:isolate;background:repeating-linear-gradient(125deg,transparent 0 12px,#ffffff08 12px 13px),radial-gradient(circle at 75% 0%,var(--club),transparent 68%),linear-gradient(125deg,#19395a,#071125);box-shadow:inset 0 0 0 5px #09142699}
.player-pass:before{content:"";position:absolute;inset:-160% -70%;z-index:-1;transform:translateX(-65%);background:linear-gradient(115deg,transparent 45%,#ffffff26,transparent 55%);animation:shine 1.5s ease-out}
@keyframes shine{to{transform:translateX(65%)}}
.podium{position:relative;overflow:hidden;text-align:center;display:flex;align-items:center;flex-direction:column;padding:30px 12px;border-radius:16px;background:radial-gradient(ellipse at 50% 5%,#986930,transparent 55%),repeating-conic-gradient(from 3deg at 50% 25%,#1b2b45 0 10deg,#12243c 10deg 20deg)}
.podium>svg:first-of-type{color:#ffde83;filter:drop-shadow(0 5px 18px #ffce5a88);animation:lift .95s cubic-bezier(.2,.85,.4,1.3)}
@keyframes lift{from{transform:translateY(60px) scale(.55);opacity:0}}
.podium strong{margin:14px 0;font-size:clamp(25px,6vw,44px);font-weight:1000;letter-spacing:.1em;color:#ffe399;font-style:italic}
.podium h2{font-size:24px;font-weight:900;margin-top:12px}.podium p{margin-bottom:18px;color:#a6f4f2}
.rain{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.rain i{position:absolute;width:6px;height:12px;top:-15px;animation:confetti linear both}
@keyframes confetti{from{transform:translate(0,0) rotate(0)}to{transform:translate(38px,590px) rotate(660deg)}}
.goal-party>div:last-child{background:linear-gradient(120deg,#0f408a,#047566);border-color:#7dfff1;transform:skew(-6deg);animation:goal-pop .4s ease-out}
@keyframes goal-pop{from{transform:translateX(-30%) scale(.75);opacity:0}}
@media(max-width:580px){.plan-bars{font-size:10px;gap:6px}.plan-box{padding:10px}.tv-bar{font-size:11px}.tv-bar span:nth-child(2){order:3;width:100%}.tv-plans{font-size:11px}.podium{padding:18px 6px}}
.tera-shell{--accent:var(--division,#54f1db)}
.tera-shell[data-tab=market],.tera-shell[data-tab=bets]{--accent:#6bf7af}
.tera-shell[data-tab=records],.tera-shell[data-tab=hall]{--accent:#ffd575}
.tera-shell[data-tab=press],.tera-shell[data-tab=history]{--accent:#9ecaff}
.tera-shell[data-tab=players],.tera-shell[data-tab=teams]{--accent:#bea8ff}
.tera-shell .tera-header .tera-nav{justify-content:space-between;gap:1px;scrollbar-width:thin}
.tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:12px;padding-inline:6px}
.tera-shell .tera-header .tera-nav [aria-current]{color:var(--accent);border-color:var(--accent)}
.section-intro{background:linear-gradient(105deg,#0d2143,#0c1c35 66%,color-mix(in srgb,var(--accent) 19%,#0c1d35));padding:18px clamp(15px,2vw,26px);border:1px solid #2b4162;border-left:4px solid var(--accent);border-radius:16px}
.section-intro svg{color:var(--accent)!important}.section-intro p{font-size:13px}
.tera-main .tera-panel :is(h3,h4){line-height:1.35}.tera-main .tera-panel .border-zinc-800{border-color:#263c59}
.tera-main .tera-panel table tr:nth-child(even){background:#67b6fa06}
.tera-main .tera-panel table th{padding-block:11px}.tera-shell .tera-panel .bg-zinc-950{background:#081931}
.tera-main .tera-panel input:not([type=checkbox]):not([type=range]),.tera-main .tera-panel select{min-height:40px}
.tera-shell :is(.exchange,.history-controls,.rec-grid){display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.tera-shell .exchange>section:not(.tera-panel),.rec-grid section{background:linear-gradient(127deg,#132c4e,#091a32);padding:clamp(12px,1.8vw,22px);border-radius:15px;border:1px solid #294563;overflow-wrap:anywhere}
.exchange p,.archive-line small,.gold-award p,.gold-award details{font-size:12px;color:#b7cbe0}
.archive-line{padding:12px 0;border-top:1px solid #304764;display:grid;gap:4px;font-size:14px;overflow-wrap:anywhere}
.tera-shell .rec-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:18px}.rec-grid section{display:grid;gap:6px;font-size:14px}.rec-grid strong{font-size:28px;color:var(--accent)}
.gold-award{background:radial-gradient(ellipse at top left,#6f4326,#2b2030 60%,#111931);border:1px solid #997244;border-radius:16px;padding:18px}
.gold-award h3{font-size:25px;font-weight:900}.gold-award :is(svg,small,summary),.award-row>b{color:#ffdb89}
.award-row{display:grid;align-items:center;grid-template-columns:auto auto minmax(0,1fr) auto;gap:10px;border-top:1px solid #ffffff22;padding:14px 0;font-size:14px;overflow-wrap:anywhere}
.gold-award>div:first-child{margin-bottom:14px}.gold-award summary{cursor:pointer}
.tera-shell .history-controls{grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr))}
.history-numbers{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;color:#93ebdf;font-size:13px}.history-numbers>*{background:#123345;padding:6px 11px;border-radius:8px}
.history-game{display:grid;width:100%;align-items:center;text-align:center;grid-template-columns:1fr auto 1fr;gap:8px 18px;padding:15px 8px;border-bottom:1px solid #304564;transition:background .15s}
.history-game:hover{background:#1c3353}.history-game>small,.history-game>span{grid-column:1/-1;color:#b7cbe0;font-size:12px}
.history-game>div,.history-game>span{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0;overflow-wrap:anywhere}
.history-game>div:first-of-type{justify-content:flex-end}.history-game>span{justify-content:center;color:#67e4dc}
.history-game strong{color:#ffdc8c;background:#071326;padding:6px 13px;border-radius:11px;font-weight:900;font-size:21px}.history-game strong small{display:block;font-size:11px}
.athlete-view{display:grid;gap:14px}.athlete-view>*{min-width:0}
.tera-shell .athlete-view .player-pass{width:100%;max-width:405px;border-radius:26px 26px 46px 46px;border-color:#ffd87e;padding:22px;background:radial-gradient(ellipse at 70% 0%,color-mix(in srgb,var(--club) 84%,#284486),transparent 65%),repeating-linear-gradient(130deg,transparent 0 16px,#ffffff0a 16px 17px),linear-gradient(155deg,#17396b,#061226 85%);box-shadow:0 10px 25px #02081866,inset 0 0 0 5px #04081866;text-align:center}
.card-ribbon,.growth-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.09em;font-weight:800;color:#ffe4a0;margin-bottom:14px;text-transform:uppercase}
.kit-mark{position:absolute;left:50%;transform:translateX(-50%) rotate(-8deg);width:27%;filter:drop-shadow(0 5px 7px #0007)}
.player-pass .text-5xl{font-size:clamp(40px,7vw,58px);line-height:1}.player-pass .text-2xl{letter-spacing:-.035em;overflow-wrap:anywhere}
.player-pass .grid>div{border-radius:10px;background:#041027a8;border:1px solid #ffffff14;padding:6px}
.player-pass progress{display:block;width:82%;height:4px;margin:4px auto}
.growth-strip{padding:10px;background:#0a1c34;margin:0;border-radius:10px;letter-spacing:0;color:#b6c8dc}.growth-strip strong{color:#5af7d7;font-size:16px}
.break-screen,.replay-label{position:absolute;z-index:5;pointer-events:none;font-weight:900}
.break-screen{inset:0;background:#071325df;display:grid;place-items:center;color:#ffe095;text-align:center;font-size:clamp(14px,2vw,24px)}
.replay-label:not(:empty){top:5%;left:4%;color:#062039;background:#60f6d8;padding:5px 12px;font-size:12px;border-radius:6px}
@media(min-width:761px) and (max-width:1480px){.tera-shell .tera-header .tera-nav button{flex-direction:column;padding-block:8px}}
@media(max-width:760px){
 .tera-shell .exchange{grid-template-columns:minmax(0,1fr)}.tera-shell .rec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:11px;padding-inline:2px}
 .tera-shell .tera-main .flex.flex-wrap>*{max-width:100%}
 .history-game{gap:8px;font-size:12px;padding-inline:0}.history-game>div{flex-direction:column;justify-content:center}.history-game>div:first-of-type{flex-direction:column-reverse}
 .history-game strong{padding:6px;font-size:17px}.award-row{font-size:12px;gap:7px}
 .tera-main .tera-panel .overflow-x-auto,.tera-main .tera-panel .overflow-auto{max-width:100%;overscroll-behavior-x:contain}
 .athlete-view .grid-cols-2{font-size:12px}.tera-shell .athlete-view .player-pass{padding:17px}.player-pass .tera-crest{max-width:26%;height:auto!important}
}

.home-ground{border-radius:14px;isolation:isolate;position:relative;margin:12px 0;min-height:112px;display:flex;align-items:center;overflow:hidden;border:1px solid #ffffff2c;background:#09182e}
.home-ground svg,.home-ground:before{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.home-ground:before{content:"";z-index:-1;background:linear-gradient(95deg,#040d20fa 0%,#071228df 23%,#08142a78 51%,transparent 78%)}
.home-ground>div{padding:15px 20px;border-left:4px solid var(--stands);max-width:75%}
.home-ground small{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#d4edff;font-weight:800}
.home-ground h3{font-weight:900;font-size:clamp(19px,2.2vw,29px);letter-spacing:-.035em;text-shadow:0 2px 8px #000}
.home-ground p{font-size:12px;color:#fff}
.tv-panel .home-ground{min-height:82px}
.tv-panel .home-ground>div{padding:9px 16px}
.tv-panel .home-ground h3{font-size:20px}
.tv-panel .home-ground p{display:none}
.voice-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.voice-controls .tera-input{flex:1 1 215px;max-width:340px}
.voice-controls label{font-size:12px;display:flex;align-items:center;gap:8px;color:#c4d8ef;white-space:nowrap}
.voice-controls input{accent-color:#4df1d6;max-width:115px}
.voice-controls small{width:100%;color:#b8cbe6}
@media(max-width:640px){.voice-controls>button,.voice-controls .tera-input,.voice-controls label{width:100%;max-width:none;justify-content:center}.voice-controls input{flex:1;max-width:65%;min-height:32px}.home-ground>div{padding:12px;max-width:89%}.home-ground:before{background:linear-gradient(90deg,#04132bf7,#04132b90 75%,#04132b30)}}

@media(prefers-reduced-motion:reduce){.tera-main,.player-pass:before,.podium>svg:first-of-type,.goal-party>div:last-child{animation:none}.rain{display:none}}

.tera-shell{--accent:var(--division,#54f1db)}
.tera-shell[data-tab=market],.tera-shell[data-tab=bets]{--accent:#6bf7af}
.tera-shell[data-tab=records],.tera-shell[data-tab=hall]{--accent:#ffd575}
.tera-shell[data-tab=press],.tera-shell[data-tab=history]{--accent:#9ecaff}
.tera-shell[data-tab=players],.tera-shell[data-tab=teams]{--accent:#bea8ff}
.tera-shell .tera-header .tera-nav{justify-content:space-between;gap:1px;scrollbar-width:thin}
.tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:12px;padding-inline:6px}
.tera-shell .tera-header .tera-nav [aria-current]{color:var(--accent);border-color:var(--accent)}
.section-intro{background:linear-gradient(105deg,#0d2143,#0c1c35 66%,color-mix(in srgb,var(--accent) 19%,#0c1d35));padding:18px clamp(15px,2vw,26px);border:1px solid #2b4162;border-left:4px solid var(--accent);border-radius:16px}
.section-intro svg{color:var(--accent)!important}.section-intro p{font-size:13px}
.tera-main .tera-panel :is(h3,h4){line-height:1.35}.tera-main .tera-panel .border-zinc-800{border-color:#263c59}
.tera-main .tera-panel table tr:nth-child(even){background:#67b6fa06}
.tera-main .tera-panel table th{padding-block:11px}.tera-shell .tera-panel .bg-zinc-950{background:#081931}
.tera-main .tera-panel input:not([type=checkbox]):not([type=range]),.tera-main .tera-panel select{min-height:40px}
.tera-shell :is(.exchange,.history-controls,.rec-grid){display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.tera-shell .exchange>section:not(.tera-panel),.rec-grid section{background:linear-gradient(127deg,#132c4e,#091a32);padding:clamp(12px,1.8vw,22px);border-radius:15px;border:1px solid #294563;overflow-wrap:anywhere}
.exchange p,.archive-line small,.gold-award p,.gold-award details{font-size:12px;color:#b7cbe0}
.archive-line{padding:12px 0;border-top:1px solid #304764;display:grid;gap:4px;font-size:14px;overflow-wrap:anywhere}
.tera-shell .rec-grid{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:18px}.rec-grid section{display:grid;gap:6px;font-size:14px}.rec-grid strong{font-size:28px;color:var(--accent)}
.gold-award{background:radial-gradient(ellipse at top left,#6f4326,#2b2030 60%,#111931);border:1px solid #997244;border-radius:16px;padding:18px}
.gold-award h3{font-size:25px;font-weight:900}.gold-award :is(svg,small,summary),.award-row>b{color:#ffdb89}
.award-row{display:grid;align-items:center;grid-template-columns:auto auto minmax(0,1fr) auto;gap:10px;border-top:1px solid #ffffff22;padding:14px 0;font-size:14px;overflow-wrap:anywhere}
.gold-award>div:first-child{margin-bottom:14px}.gold-award summary{cursor:pointer}
.tera-shell .history-controls{grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr))}
.history-numbers{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;color:#93ebdf;font-size:13px}.history-numbers>*{background:#123345;padding:6px 11px;border-radius:8px}
.history-game{display:grid;width:100%;align-items:center;text-align:center;grid-template-columns:1fr auto 1fr;gap:8px 18px;padding:15px 8px;border-bottom:1px solid #304564;transition:background .15s}
.history-game:hover{background:#1c3353}.history-game>small,.history-game>span{grid-column:1/-1;color:#b7cbe0;font-size:12px}
.history-game>div,.history-game>span{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0;overflow-wrap:anywhere}
.history-game>div:first-of-type{justify-content:flex-end}.history-game>span{justify-content:center;color:#67e4dc}
.history-game strong{color:#ffdc8c;background:#071326;padding:6px 13px;border-radius:11px;font-weight:900;font-size:21px}.history-game strong small{display:block;font-size:11px}
.athlete-view{display:grid;gap:14px}.athlete-view>*{min-width:0}
.tera-shell .athlete-view .player-pass{width:100%;max-width:405px;border-radius:26px 26px 46px 46px;border-color:#ffd87e;padding:22px;background:radial-gradient(ellipse at 70% 0%,color-mix(in srgb,var(--club) 84%,#284486),transparent 65%),repeating-linear-gradient(130deg,transparent 0 16px,#ffffff0a 16px 17px),linear-gradient(155deg,#17396b,#061226 85%);box-shadow:0 10px 25px #02081866,inset 0 0 0 5px #04081866;text-align:center}
.card-ribbon,.growth-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.09em;font-weight:800;color:#ffe4a0;margin-bottom:14px;text-transform:uppercase}
.kit-mark{position:absolute;left:50%;transform:translateX(-50%) rotate(-8deg);width:27%;filter:drop-shadow(0 5px 7px #0007)}
.player-pass .text-5xl{font-size:clamp(40px,7vw,58px);line-height:1}.player-pass .text-2xl{letter-spacing:-.035em;overflow-wrap:anywhere}
.player-pass .grid>div{border-radius:10px;background:#041027a8;border:1px solid #ffffff14;padding:6px}
.player-pass progress{display:block;width:82%;height:4px;margin:4px auto}
.growth-strip{padding:10px;background:#0a1c34;margin:0;border-radius:10px;letter-spacing:0;color:#b6c8dc}.growth-strip strong{color:#5af7d7;font-size:16px}
.break-screen,.replay-label{position:absolute;z-index:5;pointer-events:none;font-weight:900}
.break-screen{inset:0;background:#071325df;display:grid;place-items:center;color:#ffe095;text-align:center;font-size:clamp(14px,2vw,24px)}
.replay-label:not(:empty){top:5%;left:4%;color:#062039;background:#60f6d8;padding:5px 12px;font-size:12px;border-radius:6px}
@media(min-width:761px) and (max-width:1480px){.tera-shell .tera-header .tera-nav button{flex-direction:column;padding-block:8px}}
@media(max-width:760px){
 .tera-shell .exchange{grid-template-columns:minmax(0,1fr)}.tera-shell .rec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tera-shell .tera-header .tera-nav button:not(.menu-more){font-size:11px;padding-inline:2px}
 .tera-shell .tera-main .flex.flex-wrap>*{max-width:100%}
 .history-game{gap:8px;font-size:12px;padding-inline:0}.history-game>div{flex-direction:column;justify-content:center}.history-game>div:first-of-type{flex-direction:column-reverse}
 .history-game strong{padding:6px;font-size:17px}.award-row{font-size:12px;gap:7px}
 .tera-main .tera-panel .overflow-x-auto,.tera-main .tera-panel .overflow-auto{max-width:100%;overscroll-behavior-x:contain}
 .athlete-view .grid-cols-2{font-size:12px}.tera-shell .athlete-view .player-pass{padding:17px}.player-pass .tera-crest{max-width:26%;height:auto!important}
}

.home-ground{border-radius:14px;isolation:isolate;position:relative;margin:12px 0;min-height:112px;display:flex;align-items:center;overflow:hidden;border:1px solid #ffffff2c;background:#09182e}
.home-ground svg,.home-ground:before{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.home-ground:before{content:"";z-index:-1;background:linear-gradient(95deg,#040d20fa 0%,#071228df 23%,#08142a78 51%,transparent 78%)}
.home-ground>div{padding:15px 20px;border-left:4px solid var(--stands);max-width:75%}
.home-ground small{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#d4edff;font-weight:800}
.home-ground h3{font-weight:900;font-size:clamp(19px,2.2vw,29px);letter-spacing:-.035em;text-shadow:0 2px 8px #000}
.home-ground p{font-size:12px;color:#fff}
.tv-panel .home-ground{min-height:82px}
.tv-panel .home-ground>div{padding:9px 16px}
.tv-panel .home-ground h3{font-size:20px}
.tv-panel .home-ground p{display:none}
.voice-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.voice-controls .tera-input{flex:1 1 215px;max-width:340px}
.voice-controls label{font-size:12px;display:flex;align-items:center;gap:8px;color:#c4d8ef;white-space:nowrap}
.voice-controls input{accent-color:#4df1d6;max-width:115px}
.voice-controls small{width:100%;color:#b8cbe6}
@media(max-width:640px){.voice-controls>button,.voice-controls .tera-input,.voice-controls label{width:100%;max-width:none;justify-content:center}.voice-controls input{flex:1;max-width:65%;min-height:32px}.home-ground>div{padding:12px;max-width:89%}.home-ground:before{background:linear-gradient(90deg,#04132bf7,#04132b90 75%,#04132b30)}}

.voice-controls .voice-options{border:1px solid #415877;color:#cde1f5;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;min-height:42px;font-weight:700;font-size:13px}
.voice-controls .voice-options[aria-expanded=true]{border-color:#4df1d6;color:#4df1d6}
.voice-controls input[type=checkbox]{width:18px;height:18px;min-height:18px;flex:none}
@media(max-width:640px){.live-buttons>button{flex:1}.tera-shell .speed-options{display:grid;width:100%;grid-template-columns:repeat(4,minmax(0,1fr))}.tera-shell .speed-options .tera-btn{font-size:11px;padding:4px 1px;white-space:normal;min-height:42px}.voice-controls>button:first-of-type{width:auto;flex:1;padding:0 4px;font-size:12px;min-height:42px}.voice-controls .voice-options{width:auto}.tv-panel .home-ground{min-height:68px;margin:7px 0}.tv-panel .home-ground>div{padding:6px 12px}.tv-panel .home-ground h3{font-size:17px}}
.tera-main:has([role=dialog]){isolation:auto;animation:none}
body:has(.tera-shell [role=dialog]){overflow:hidden}
@media(max-width:767px){
 .squad-table,.squad-table tbody{display:block;min-width:0;width:100%}
 .squad-table thead{display:none}
 .squad-table tr{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:6px;padding:9px 0;border-bottom:1px solid #314869}
 .squad-table td{padding:0;min-width:0;width:auto}
 .squad-table td:first-child{display:none}
 .squad-table td:nth-child(2),.squad-table td:last-child{grid-column:1/-1}
 .squad-table td:nth-child(4)>div:first-child:before{content:"OVR "}
 .squad-table td:nth-child(4)>div:last-child{display:none}
 .squad-table td:last-child>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
 .tera-shell .squad-table button{font-size:12px;padding:4px 0;gap:0}
 .squad-table button svg{display:none}
}
.bank-create{display:grid;gap:10px;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}
.bank-create>*{min-width:0}
.hall-cards>section:first-child{background:radial-gradient(ellipse at 90% 5%,#f5af2924,transparent 65%),linear-gradient(115deg,#2f2330,#111d34);border-color:#957540}
.hall-cards>section:only-child{grid-column:1/-1}
.hall-cards>section:only-child h3{font-size:clamp(20px,3vw,35px);line-height:1.18}
.market-name,.fixture-head,.impact-row,.tera-score{overflow-wrap:anywhere}
.modal-bar{position:sticky;top:-20px;z-index:12;margin:-20px -20px 16px;padding:14px 18px;background:#0f203a;border-bottom:1px solid #324969}
.tera-shell :is(button,select,input,textarea):focus-visible{outline:2px solid #55ead8;outline-offset:2px}
@media(max-width:767px){
 .bank-create{grid-template-columns:minmax(0,1fr)}
 .fixture-head{display:grid;grid-template-columns:30px 30px minmax(0,1fr)}
 .fixture-head>button{grid-column:1/-1}
 .impact-row{padding:12px 2px;font-size:14px;border-bottom:1px solid #31435a}
 .impact-row dl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:#08172a;padding:8px 0;border-radius:9px;text-align:center;margin-top:10px;font-size:11px;color:#b9cee2}
 .impact-row dd{font-weight:750;color:white;font-size:13px}
 .tera-shell .roster-menu button{width:100%}
 .tera-shell .tera-input{font-size:16px}
 .tera-shell .tera-btn,.tera-shell .tera-gold,.tera-shell .tera-input{min-height:42px}
 .tera-shell .tera-nav button{overflow-wrap:anywhere}
}
@media(max-width:359px){.radar-clock span{font-size:12px;padding-inline:2px}.tera-shell .live-buttons>button{padding-inline:4px}}
/* Navigation, controls and match coverage */
.tera-shell{--ice:#55e7d3;--soft:#b5c8df;--rail:#2b4663}
.tera-shell .tera-main .text-zinc-500,.tera-shell [role=dialog] .text-zinc-500{color:#a6bad1}
.tera-shell .tera-input::placeholder{color:#a6bad1}
.tera-shell .tera-main .section-intro{border:1px solid #294263;border-left:4px solid var(--ice);background:radial-gradient(ellipse at top right,#22578166,transparent 60%),linear-gradient(110deg,#102441,#0c1b32);padding:18px 22px}
.tera-shell .section-intro h2{letter-spacing:-.035em}
.tera-shell [data-screen=hall] .section-intro,.tera-shell [data-screen=records] .section-intro{border-left-color:#efbc53}
.tera-shell [data-screen=teams] .section-intro,.tera-shell [data-screen=market] .section-intro{border-left-color:#93a7ff}
.tera-shell .section-intro p{color:#bacde3;max-width:68ch}
.tera-shell .tera-btn,.tera-shell .tera-gold,.tera-shell .tera-input{min-height:42px}
.tera-shell .tera-nav button{position:relative}
.tera-nav .menu-more small{display:block;font-size:10px;max-width:75px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tera-main summary,.save-hub summary{cursor:pointer;min-height:44px;padding:12px 2px;color:#d6e6fb;font-weight:700;font-size:14px}
.tera-main summary:focus-visible,.tera-shell [role=dialog] summary:focus-visible{outline:2px solid #45dcca}
.tera-shell [role=dialog]{overscroll-behavior:contain;scroll-padding-top:72px}
.setup-submit{position:sticky;bottom:-20px;background:linear-gradient(0deg,#0f2039 84%,transparent);padding:18px 0}
.save-hub h3,.season-title{font-weight:850;font-size:18px;margin:15px 0 8px}
.save-hub p,.plot-empty,.record-empty p{font-size:14px;color:var(--soft);line-height:1.55;margin:10px 0}
.save-hub details,.round-note{border-top:1px solid var(--rail);padding:3px 0;font-size:14px}
.save-hub details:last-child summary,.save-hub details:last-child button{color:#ffafae}
.backup-row,.fixture-filter,.eleven,.attr-shortcuts{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));margin:14px 0}
.backup-row label{cursor:pointer}
.backup-row label:focus-within{outline:2px solid var(--ice)}
.match-intro>button,.rank-toggle,.ticket-jump,.return-score,.attr-shortcuts button,.field-tools button{display:flex;align-items:center;justify-content:center;gap:8px;background:#112a46;color:#d6edff;border-radius:10px;border:1px solid #345472;min-height:42px;padding:7px 12px;font-weight:720;font-size:13px}
.match-intro>button{width:100%;margin-bottom:12px;background:#09192e}
.match-intro>button b{color:var(--ice);flex:1;font-variant-numeric:tabular-nums}
.match-intro>button[aria-expanded=true] svg:last-child{transform:rotate(90deg)}
.eleven section,.skill-plot,.trade-graph,.trophy-room,.stages section{background:#0a1a30;border:1px solid var(--rail);padding:16px;border-radius:15px}
.eleven small,.skill-plot small,.trophy-room span{color:var(--soft);font-size:13px}
.line-player{display:grid;grid-template-columns:36px 1fr auto;gap:6px;align-items:center;padding:7px 0;border-top:1px solid #1b334d;font-size:13px}
.line-player span{font-weight:800;color:var(--ice);font-size:11px}.line-player strong{color:#ffd069}
.tera-shell .start-match button{flex:1}
.tera-shell .start-match .tera-gold{box-shadow:0 4px 16px #ffbf3620}
.sound-deck,.field-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sound-deck{justify-content:space-between;margin:8px 0}
.sound-deck .voice-controls{margin:0}
.field-tools button[aria-pressed=true]{border-color:var(--ice);color:var(--ice)}
.tera-shell .tv-panel .tera-score{padding-block:10px;margin:8px 0 14px}
.tera-shell .tv-panel .tera-score>div>:is(img,svg){width:52px!important;height:52px!important}
.tera-shell .tv-panel .tera-digits{font-size:clamp(30px,4vw,52px)}
.tera-shell .tv-panel .home-ground{min-height:54px;margin:8px 0}
.tera-shell .tv-panel .home-ground>div{display:flex;align-items:center;gap:14px;max-width:88%}
.tera-shell .tv-panel .home-ground h3{font-size:17px}
.tera-main:has(.stadium-view){animation:none;isolation:auto}
body:has(.stadium-view){overflow:hidden}
.broadcast.stadium-view{position:fixed;inset:0;z-index:1000;padding:8px;background:#040f1e;height:100dvh;overflow-y:auto;overscroll-behavior:contain}
.broadcast.stadium-view .tv-panel{padding:6px 10px;max-width:1640px;margin:auto}
.broadcast.stadium-view .home-ground,.broadcast.stadium-view .tv-plans,.broadcast.stadium-view .tv-bar,.broadcast.stadium-view .tera-score>div>span{display:none}
.broadcast.stadium-view .sound-deck{position:sticky;top:-8px;z-index:30;background:#09182d;padding-block:5px}
.broadcast.stadium-view .tera-score{padding:4px;margin-block:4px}
.broadcast.stadium-view .tera-score>div{flex-direction:row;justify-content:center}
.broadcast.stadium-view .tera-score>div>div.text-xs{display:none}
.broadcast.stadium-view .match-grid{grid-template-columns:minmax(0,1fr) minmax(260px,27%)}
.broadcast.stadium-view .match-grid>div:last-child{position:relative}
.broadcast.stadium-view .match-grid>div:last-child>div{position:absolute;inset:0}
.broadcast.stadium-view canvas{width:100%;max-height:calc(100dvh - 294px);min-height:160px;object-fit:contain}
.broadcast.stadium-view .live-buttons{margin:6px 0}
.goal-stamp{display:flex;gap:16px;align-items:center;text-align:left;background:linear-gradient(var(--tilt),var(--stands),#071225 66%);border:2px solid var(--edge);border-radius:18px;padding:14px 26px;max-width:94%;box-shadow:0 0 0 8px #05132480;animation:crest-enter .32s ease-out both}
.goal-stamp strong,.goal-stamp span,.goal-stamp small{display:block;line-height:1.2;color:#fff;text-shadow:0 1px 5px #000}
.goal-stamp small{letter-spacing:.1em;text-transform:uppercase;font-size:11px;font-weight:800}
.goal-stamp strong{font-size:clamp(17px,2vw,32px);font-style:italic;overflow-wrap:anywhere}
.goal-stamp span{font-size:13px;color:var(--edge);font-weight:800}
.goal-stamp.theme-1{border-radius:36px 5px;animation-name:slide-goal}
.goal-stamp.theme-2{border-radius:4px;border-block-width:5px;animation-name:rise-goal}
@keyframes crest-enter{from{transform:scale(.72) rotate(-4deg);opacity:0}}
@keyframes slide-goal{from{transform:translateX(-35%);opacity:0}}
@keyframes rise-goal{from{transform:translateY(44%);opacity:0}}
.stat-track{grid-column:1/-1;margin:4px 4% 2px;height:3px;background:linear-gradient(90deg,#4cc0ff var(--split),#ff859d var(--split));border-radius:8px}
.report-grid td,.report-grid th{padding:8px;font-variant-numeric:tabular-nums}
.report-grid td:first-child,.report-grid th:first-child{position:sticky;left:0;background:#102440;min-width:100px}
.return-score{margin:12px auto}
.stages,.rank-toggle,.ticket-jump,.squad-jump{display:none}
.tera-shell .tera-fixture{transition:border-color .14s,background .14s}
.tera-shell .tera-fixture:hover,.tera-shell .cards-grid button:hover,.tera-shell .history-game:hover{border-color:#51ddcd;background:#163655}
.cards-grid>button{display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;overflow-wrap:anywhere;gap:4px}
.cards-grid>button>div:nth-child(2){flex-grow:1}
.skill-plot,.trade-graph{margin:14px 0;background:linear-gradient(120deg,#102c44,#08162b)}
.skill-plot svg{width:100%;max-height:144px}
.skill-plot span{color:var(--ice);font-weight:800}
.trade-graph{max-width:930px;margin:18px auto}
.bars{display:grid;grid-template-columns:26px 1fr 60px 1fr 26px;align-items:center;text-align:center;gap:8px;font-size:14px;margin:10px 0;font-variant-numeric:tabular-nums}
.bars i{height:7px;background:#263a53;border-radius:10px}
.bars i span{height:100%;display:block;background:#5dc3f7;margin-left:auto;border-radius:10px}
.bars i:last-of-type span{background:#f3c55e;margin-left:0}
.bars small{font-weight:700;color:var(--soft)}
.trophy-room{background:radial-gradient(circle at top right,#79582344,transparent 55%),linear-gradient(145deg,#172842,#0b1729);border-color:#776443;padding:22px}
.trophy-top{display:grid;grid-template-columns:auto 1fr minmax(170px,28%);align-items:center;gap:18px}
.trophy-top small,.story-title,.lead-story small{font-weight:850;letter-spacing:.13em;text-transform:uppercase;color:#ffd579;font-size:11px}
.trophy-top h3{font-size:clamp(20px,2.1vw,32px);font-weight:900;letter-spacing:-.03em}
.shelf{display:flex;gap:10px;overflow-x:auto;margin-top:20px;box-shadow:0 3px 0 #856637;padding-bottom:5px}
.shelf>div{min-width:115px;text-align:center;border:1px solid #91734655;background:linear-gradient(#f9ba431a,#10182b);font-size:13px;font-weight:800;border-radius:12px 12px 0 0;padding:15px 7px}
.shelf svg{width:34px;height:34px;margin:0 auto 6px;color:#ffcb55;filter:drop-shadow(0 5px 8px #fdc85452)}
.shelf small{padding:8px 0;color:#c4d7e9}
.tera-shell .lead-story{background:radial-gradient(ellipse at 50% 100%,#17505f,#0f203b 70%);text-align:center}
.story-title{display:block;letter-spacing:0;text-transform:none;color:white;font-size:clamp(19px,2.2vw,30px);margin:9px 0}
.news-feed{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:10px;max-height:370px;overflow-y:auto}
.news-feed>div{border-radius:10px;background:#081a31;padding:14px;border-left:3px solid #42d2be}
.round-note p{margin:6px 0;line-height:1.5}
.round-note summary{list-style-position:inside}
.tera-shell .record-empty{text-align:center;padding:44px 15px;background:radial-gradient(ellipse at top,#62472e66,#0e2038 70%)}
.record-empty h3{font-size:22px;font-weight:850}
.record-empty svg:first-child{color:#ffce6a;margin:0 auto 12px}
.record-empty p{max-width:50ch;margin:12px auto 20px}
.filter-drawer{padding:0 14px;background:#0f233e;border:1px solid var(--rail);border-radius:12px}
.filter-drawer[open]{padding-bottom:14px}
.register-label{display:grid;gap:6px;font-size:14px;font-weight:700;color:#c6d9ef}
.register-preview{display:flex;align-items:center;gap:12px;background:linear-gradient(100deg,#13355b,#133344);border-radius:12px;padding:12px;overflow-wrap:anywhere}
.register-preview span{flex:1;color:white}.register-preview b{color:var(--ice);font-size:12px;max-width:43%}
.attr-shortcuts{display:flex;flex-wrap:wrap;gap:6px}
.attr-shortcuts button{font-size:12px;flex:1;white-space:nowrap}
.tera-shell .rankings h3{scroll-margin-top:158px}
.rankings section:first-child>div:first-of-type,.rankings section:last-child>div:first-of-type{padding-inline:9px;background:#f8bd3912;border-radius:12px}
.tera-shell .rank-table tbody tr:hover{background:#153755}
@media(max-width:1199px){
 .ticket-jump{display:flex;margin:12px 0;width:100%;position:sticky;top:5px;z-index:4;box-shadow:0 6px 10px #0004}
 .wide-tree{display:none}.stages{display:grid;gap:12px}
 .stages h3{font-weight:850;color:var(--ice);font-size:16px;margin-bottom:10px}
 .stages details{padding:5px 0;border-top:1px solid var(--rail)}
 .stages summary small{float:right;color:#a8bad2}
 .stages .tera-fixture{margin-bottom:6px}
 .broadcast.stadium-view .match-grid{grid-template-columns:minmax(0,1fr)}
 .broadcast.stadium-view .match-grid>div:last-child>div{position:static}
 .broadcast.stadium-view canvas{max-height:none}
}
@media(max-width:767px){
 .tera-shell .section-intro{margin-bottom:12px}
 .tera-shell .tera-main .section-intro{padding:13px 14px}
 .backup-row,.fixture-filter,.eleven{grid-template-columns:minmax(0,1fr);gap:8px}
 .tera-shell .start-match button{flex:1 1 100%;min-height:46px}
 .tera-shell .start-match{gap:7px}
 .match-intro>button{gap:5px;font-size:12px;padding-inline:6px}
 .sound-deck,.field-tools{display:grid;grid-template-columns:1fr 1fr;width:100%;gap:6px}
 .sound-deck{grid-template-columns:minmax(0,1fr)}
 .field-tools button{font-size:12px;padding:5px 4px}
 .voice-controls .voice-options{min-height:42px}
 .tera-shell .tv-panel .home-ground small{display:none}
 .tera-shell .tv-panel .home-ground h3{font-size:15px}
 .tera-shell .tv-panel .tera-score>div>:is(img,svg){width:38px!important;height:38px!important}
 .tera-shell .tv-panel .tera-score>div>div.text-xs:not(.uppercase){display:none}
 .tera-shell .tv-panel .tera-score>div>span{display:none}
 .tera-shell .tv-panel .tera-score{padding:7px 4px}
 .broadcast.stadium-view .tera-score>div{flex-direction:column}
 .broadcast.stadium-view .tera-score>div>:is(img,svg){display:none}
 .broadcast.stadium-view .sound-deck{position:static}
 .goal-stamp{padding:8px;gap:8px}.goal-stamp img{max-width:38px}.goal-stamp small{font-size:10px}.goal-stamp span{font-size:11px}
 .rank-toggle{display:flex;width:100%;margin:8px 0}
 .rank-mini :is(td,th):not(:nth-child(1),:nth-child(2),:nth-child(4),:nth-child(5),:nth-child(11)){display:none}
 .tera-shell .rank-mini table{min-width:0!important;width:100%;table-layout:fixed}
 .tera-shell .rank-mini :is(td,th){width:30px!important;padding:7px 2px!important;font-size:11px!important}
 .tera-shell .rank-mini :is(td,th):nth-child(2){width:auto!important;min-width:0!important;white-space:normal;overflow-wrap:anywhere}
 .rank-mini td:nth-child(2)>div{gap:4px}.rank-mini td:nth-child(2) img{width:22px!important;height:22px!important}
 .squad-jump{display:block;margin:12px 0;font-size:13px;color:#cbd9e9}
 .trophy-room{padding:14px}.trophy-top{grid-template-columns:auto 1fr;gap:10px}.trophy-top select{grid-column:1/-1}
 .bars{gap:3px;grid-template-columns:22px 1fr 48px 1fr 22px}
 .trade-graph{padding:10px}.lead-story .gap-6{gap:12px}
 .rankings h3{margin:0}.tera-shell .rankings h3{scroll-margin-top:8px}
 .lineup-field svg g[role=button] text{font-size:17px}
 .lineup-field svg g[role=button] text:last-of-type{font-size:13px}
 .tera-shell .menu-more small{line-height:1}
 .tera-shell .history-game{padding:12px 5px}
}
@media(max-height:550px) and (orientation:landscape){
 .broadcast.stadium-view .sound-deck{display:flex;position:static;padding:0;margin:0}
 .broadcast.stadium-view .field-tools{display:flex;width:auto}
 .broadcast.stadium-view .voice-controls{display:none}
 .broadcast.stadium-view .tera-score>div>:is(img,svg),.broadcast.stadium-view .tera-score>div>span{display:none}
 .broadcast.stadium-view .tera-score{position:absolute;right:18px;top:12px;max-width:47%;z-index:3;padding:2px}
 .broadcast.stadium-view .tera-score .tera-digits{font-size:20px}
 .broadcast.stadium-view .tera-score>div>div{font-size:11px}
 .broadcast.stadium-view canvas{max-height:calc(100dvh - 174px);min-height:110px}
 .broadcast.stadium-view .live-buttons .speed-options{width:auto}
 .broadcast.stadium-view .live-buttons button{min-height:32px}
}
@media(prefers-reduced-motion:reduce){.goal-stamp,.rain,.rain *{animation:none!important}}

@media(prefers-reduced-motion:reduce){.tera-shell *{transition:none!important;scroll-behavior:auto!important}}
.intro-actions{display:flex;align-items:center;gap:6px;padding:8px 0;flex-wrap:wrap}
.intro-actions strong{font-size:clamp(11px,2vw,15px);margin-right:auto;color:#f4faff}
.intro-actions strong span{color:#64e2ca}
.intro-actions button{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:12px;background:#112a46;border:1px solid #355472;padding:6px 12px;font-weight:750;font-size:13px}
.intro-actions button:last-child{background:#72efcf;color:#061c26}
.match-intro{max-width:1080px;margin-inline:auto}
.squad-sides button,.squad-id>div{min-width:0}
.squad-deck{list-style:none;padding:0;margin:0}
.squad-stage{container-type:inline-size;border:1px solid #36516b;border-radius:18px;padding:clamp(7px,1.4vw,18px);background:radial-gradient(ellipse at top,color-mix(in srgb,var(--strip) 22%,transparent),transparent 75%),#061324;margin-bottom:16px;overflow-wrap:anywhere}
.squad-sides{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.squad-sides button,.squad-next{background:#101f35;display:flex;align-items:center;gap:8px;border:1px solid #364d69;border-radius:10px;font-size:13px;font-weight:750;text-align:left;line-height:1.2;padding:10px}
.squad-sides button[aria-pressed=true]{background:#e4f6ff;color:#061a30}
.squad-stage small{display:block;font-size:10px;letter-spacing:.1em;text-transform:uppercase;font-weight:750;opacity:.85}
.squad-id{display:flex;align-items:center;gap:12px;padding:18px 4px;line-height:1.25}
.squad-id h3{font-size:clamp(16px,4cqw,24px);font-weight:900}
.squad-id p{font-size:13px;color:#d3e4fb}.squad-id>b{margin-left:auto;color:#ffdd92;white-space:nowrap}
.squad-deck{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(5px,1cqw,14px)}
.squad-deck li{background:linear-gradient(135deg,#ffffff1a,transparent 42%),linear-gradient(165deg,color-mix(in srgb,var(--strip) 32%,#102038),#0c1b33 70%);border:1px solid #d6b977;border-radius:15px 5px 15px 5px;position:relative;display:flex;flex-direction:column;align-items:center;padding:8px 4px;animation:deal .34s var(--delay) both}
.squad-deck li>div{position:absolute;left:7%;top:5%;text-align:center;font-weight:800;line-height:1.1}
.squad-deck strong{font-size:clamp(17px,3cqw,25px);color:#ffe3a4}.squad-deck span{display:block;font-size:10px}
.squad-deck li:not(.squad-club)>svg{width:62%;margin:6% 0 8% 23%;filter:drop-shadow(0 3px 4px #0007)}
.squad-deck b{margin:auto 0;text-align:center;font-size:clamp(11px,2cqw,14px);line-height:1.15}
.squad-deck .squad-club{justify-content:center;background:#081323;text-align:center;gap:4px}
.squad-next{margin-top:12px;justify-content:center;width:100%;min-height:44px}
@keyframes deal{from{opacity:0;transform:translateY(10px) rotateY(45deg)}to{opacity:1;transform:none}}
@container(max-width:630px){.squad-deck{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container(max-width:355px){.squad-sides button{padding:6px 3px;font-size:11px;gap:3px}.squad-stage small{font-size:9px;letter-spacing:0}.squad-id{gap:5px}.squad-id>b{font-size:12px}.squad-deck li:not(.squad-club)>svg{margin-top:20%}.squad-deck li{padding-inline:2px}}
@media(prefers-reduced-motion:reduce){.squad-deck li{animation:none}}
@media(max-height:550px) and (orientation:landscape) and (min-width:550px){
 .broadcast.stadium-view{padding:0}
 .broadcast.stadium-view .tv-panel{padding:4px 8px}
 .broadcast.stadium-view .tera-score{top:2px;right:8px;gap:4px;max-width:45%}
 .broadcast.stadium-view .field-tools button{font-size:12px;min-height:38px;padding:4px 6px}
 .broadcast.stadium-view .match-grid>div:first-child{display:grid;grid-template-columns:minmax(0,1fr) 138px;gap:6px;align-items:center}
 .broadcast.stadium-view .match-grid>div:first-child>*:nth-child(n+3){grid-column:1/-1}
 .broadcast.stadium-view .pitch-wrap{margin-block:4px;max-width:calc((100dvh - 95px)*1.818)!important}
 .broadcast.stadium-view .pitch-wrap>div:last-child{display:none}
 .broadcast.stadium-view .pitch-wrap>div:first-child{height:34px;padding:1px;line-height:1.1;font-size:10px}
 .broadcast.stadium-view .pitch-wrap>div:first-child>span:last-child{overflow:hidden;max-height:32px}
 .broadcast.stadium-view canvas{max-height:none}
 .broadcast.stadium-view .live-buttons,.broadcast.stadium-view .live-buttons .speed-options{display:grid;grid-template-columns:1fr;width:100%;gap:4px}
 .broadcast.stadium-view .live-buttons .tera-btn{width:100%;min-height:clamp(32px,10dvh,44px);padding:3px 1px;font-size:12px}
}
/* Central de competição */
.ct-box,.ct-paper{background:linear-gradient(120deg,#112746,#0a182e);border:1px solid #294969;border-radius:16px;margin:12px 0;padding:clamp(10px,1.5vw,20px);color:#d9ebfc;overflow-wrap:anywhere;min-width:0}
.ct-box summary,.squad-stage summary{font-weight:760;font-size:14px;cursor:pointer;padding:5px 1px;line-height:1.45;color:#dbf4ff}
.ct-box[open]>summary,.ct-box details[open]>summary{color:#6bf4d7;margin-bottom:9px}
.ct-box small,.ct-box p,.ct-hint,.ct-compact,.ct-board small{display:block;font-size:13px;color:#bfd2e8;margin:7px 0}
.ct-box progress{display:block;width:100%;height:6px;accent-color:#6bf4d7;margin:10px 0}
.ct-row,.ct-split,.ct-stat,.ct-bar{display:flex;gap:8px;align-items:center;min-width:0;flex-wrap:wrap;margin:10px 0}
.ct-split{justify-content:space-between}
.ct-row>*{flex:1 1 85px;text-align:center;min-width:0;overflow-wrap:anywhere}
.ct-row>div,.ct-row button,.ct-link,.ct-close{padding:10px;background:#0a1a30;border-radius:10px;border:1px solid #345478;font-size:13px;color:#d4e3f7}
.ct-row button,.ct-link,.ct-close{min-height:42px;font-weight:750}
.ct-link{margin:8px 0;color:#69edd9;display:block;width:100%}
.ct-row b{display:block;font-size:16px;color:#ffe098}
.ct-row button[aria-pressed=true],.ct-row button:hover,.ct-link:hover{color:#08192b;background:#7cebd9}
.ct-bar{text-align:center;font-size:12px}.ct-bar>div{flex:1}.ct-bar i,.ct-bar>div>div{height:7px;border-radius:5px;display:block}.ct-bar>div>div{border:1px solid #fff4;box-sizing:content-box}
.ct-stat>*{flex:1 1 64px;min-width:0}.ct-stat b{flex:0 0 45px;color:#ffda77}.ct-stat{font-size:13px}
.ct-form{display:flex;gap:3px;font-size:10px}.ct-form i{font-style:normal;font-weight:800}
.rank-table{max-height:72vh}.rank-table th{position:sticky;top:0;background:#112541;z-index:1}
.ct-paper{background:radial-gradient(ellipse at right,#174964,transparent 70%),#101e34;position:relative;overflow:hidden;border-left:4px solid #60ebd2}
.ct-paper h2,.ct-paper h3{font-weight:900;font-size:clamp(20px,2.7vw,36px);line-height:1.12;margin:12px 0;letter-spacing:-.03em}
.ct-paper small{color:#64ead5;letter-spacing:.08em;font-weight:800}
.ct-board{max-width:680px;margin:auto}.ct-grass{position:relative;aspect-ratio:1.87;background:repeating-linear-gradient(90deg,#116352 0 10%,#0b5749 10% 20%);box-shadow:inset 0 0 0 2px #edffff61;border-radius:10px;overflow:hidden}
.ct-grass:before{content:"";position:absolute;left:50%;height:100%;border-left:2px solid #fff6}
.ct-grass:after{content:"";position:absolute;inset:34% 41%;border:2px solid #fff6;border-radius:50%}
.ct-grass>div{position:absolute;transform:translate(-50%,-50%);width:clamp(19px,3vw,34px);aspect-ratio:1;display:grid;place-items:center;border-radius:100%;border:2px solid #fff;color:white;font-size:clamp(10px,1.25vw,15px);text-shadow:0 1px 3px #000,0 0 4px #000;font-weight:850;z-index:1;transition:top .65s,left .65s;animation:deal .38s}
.ct-grass span{position:absolute;top:97%;font-size:10px;line-height:1.2;background:#001d21;border-radius:4px;padding:1px 4px}
.squad-deck .ct-star{border:2px solid #ffe099;box-shadow:inset 0 0 26px #ffba3444}
.squad-deck li>small{color:#ffdb76;text-align:center;font-size:10px;letter-spacing:0}
.ct-mini{font-size:12px;color:#c2d7ec}.ct-mini small,.ct-mini b{flex-basis:100%;font-size:13px}
.ct-pulse{animation:ctpulse .85s infinite alternate}.ct-move{animation:ctmove .52s both}
@keyframes ctpulse{to{opacity:.65;transform:scale(.98)}}
@keyframes ctmove{from{opacity:0;translate:0 12px}}
.ct-stands rect:nth-child(3n){animation:ctcrowd .86s alternate infinite}.ct-stands rect:nth-child(4n){animation:ctcrowd .64s -.4s alternate infinite}
@keyframes ctcrowd{to{transform:translateY(-2px);opacity:.5}}
.ct-trophies svg{width:52px;height:54px;margin:auto}.podium>svg{width:108px;height:108px}
.ct-float{position:fixed!important;bottom:calc(12px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(94vw,740px);background:#09172cfa;box-shadow:0 4px 35px #0009;z-index:90;padding:10px;border-radius:17px;justify-content:center}
.ct-hide,.ct-close{display:none!important}
.tera-shell .squad-table tr.ct-hide{display:none!important}
.history-game{position:relative}.history-game:before{content:"";width:4px;height:52%;position:absolute;left:0;top:24%;background:#57d9ca;border-radius:6px}
.tera-shell .kit-mark svg{max-height:105px}
.tera-shell .ct-box select{margin-block:6px}
@media(max-width:800px){
 .ct-row{gap:5px}.ct-row>button{flex-basis:45px;padding:5px}
 .ct-form{display:none}.ct-box{border-radius:12px}
 .tera-shell .ticket-jump{display:flex;position:fixed;top:auto;bottom:calc(8px + env(safe-area-inset-bottom));left:5%;width:90%;z-index:34;background:#80ebd5;color:#071b27}
 .tera-shell[data-tab=bets] main{padding-bottom:88px}
 .tera-shell .bet-ticket:not(.ct-open){display:none}
 .tera-shell .bet-ticket.ct-open{position:fixed;inset:auto 0 0;z-index:80;max-height:76dvh;overflow-y:auto;border-radius:20px 20px 0 0;background:#091932;box-shadow:0 -16px 0 100vh #02081799}
 .ct-close{display:block!important;margin:0 0 10px auto;color:#7effe3}
 .lineup-field>svg{min-width:660px}
 .ct-row>select{flex-basis:100%}.ct-stat small{flex-basis:100%;margin:0}
 .ct-board .ct-row>button{font-size:12px}
 .ct-bar{font-size:11px}
}
@media(max-height:560px) and (orientation:landscape){
 .broadcast.stadium-view .ct-mini{display:none}
 .broadcast.stadium-view .tv-bar{font-size:10px}
 .broadcast.stadium-view .match-grid{gap:4px}
 .broadcast.stadium-view .live-buttons{margin:2px!important}
 .broadcast.stadium-view .tv-panel{overflow:auto;max-height:100dvh}
}
@media(prefers-reduced-motion:reduce){.ct-stands rect,.ct-grass>div,.ct-move,.ct-pulse{animation:none!important;transition:none}}

`;

const TABS=[['cup','Campeonato',Trophy],['friendly','Amistoso',Swords],['live','Ao Vivo',Radio],['players','Jogadores',Users],['teams','Times',Shield],['market','Mercado',Shuffle],['history','Histórico',Clock],['records','Almanaque',Trophy],['impact','Impacto & Dados',Activity],['press','Imprensa',Newspaper],['hall','Hall da Fama',Medal],['roster','Artilharia & Elencos',Goal]];
function Setup({teams,format,onCreate,onClose}){const eligible=teams.filter(validTeam);const need=cupSize(format),count=Math.max(0,2*(need-8));const [ids,I]=useState(eligible.slice(0,need||eligible.length).map(t=>t.id));const [pre,P]=useState(()=>need===12&&ids.length===need?shuffle([...ids]).slice(0,count):Array(count).fill(''));const toggle=id=>{if(ids.includes(id)){I(old=>old.filter(x=>x!==id));P(old=>old.map(x=>x===id?'':x));}else if(!need||ids.length<need){I(old=>[...old,id]);}};const valid=need?ids.length===need:ids.length>=2;const prelim=pre.every(x=>ids.includes(x))&&new Set(pre).size===count;return <Modal title={FORMATS[format]} onClose={onClose}><div className="ct-box">{format==='league'?'Todos contra todos • classificação por pontos':(hasPrelim(format)?'Preliminar → ':'')+'Quartas → Semis → Final'+(hasLower(format)?' • Com repescagem':'')}</div><p className="mb-3 text-sm text-zinc-400">Selecione {need||'pelo menos 2'} clubes completos ({ids.length} selecionados).</p><div className="grid gap-2 sm:grid-cols-2">{eligible.map(t=><button key={t.id} onClick={()=>toggle(t.id)} className={`flex items-center gap-2 rounded border p-2 text-left text-sm ${ids.includes(t.id)?'border-amber-500 bg-amber-500/10':'border-zinc-700'}`}><TeamCrest team={t} size={32}/><span className="flex-1">{t.name}</span>{ids.includes(t.id)&&<Check size={16}/>}</button>)}</div>{hasPrelim(format)&&<div className="mt-4 space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"><div className="flex items-center gap-2 font-bold text-amber-300"><GitBranch size={18}/> Escolha manual da fase preliminar</div><p className="text-sm text-zinc-400">Escolha {count} clubes diferentes para {count/2} confrontos. Os outros {need-count} vão diretamente às quartas de final. {hasLower(format)&&'Os derrotados da preliminar são eliminados; a repescagem começa nas quartas.'}</p><Btn disabled={!valid} onClick={()=>P(shuffle([...ids]).slice(0,count))}>Sortear preliminar</Btn> <Btn onClick={()=>P(Array(count).fill(''))}>Limpar confrontos</Btn>{Array.from({length:count/2},(_,i)=><div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-2"><div className="col-span-full text-xs font-bold uppercase tracking-wide text-zinc-400">Preliminar • Jogo {i+1}</div>{[i*2,i*2+1].map(j=><label key={j} className="space-y-1"><span className="text-xs text-zinc-400">{j%2===0?'Mandante':'Visitante'}</span><select className={cls.input} value={pre[j]} onChange={e=>P(old=>old.map((x,k)=>k===j?e.target.value:x))}><option value="">Escolha o clube</option>{ids.filter(x=>x===pre[j]||!pre.includes(x)).map(x=><option key={x} value={x}>{teamOf(teams,x).name}</option>)}</select></label>)}</div>)}<div className="text-xs text-zinc-400">{pre.filter(Boolean).length}/{count} clubes definidos{prelim?' • Preliminar pronta':''}</div></div>}<div className="setup-submit mt-4 flex justify-end"><Btn gold disabled={!valid||(hasPrelim(format)&&!prelim)} onClick={()=>onCreate(makeTournament(format,ids,pre))}>Criar campeonato</Btn></div></Modal>}
// Optional cloud persistence via Firebase modular SDK loaded only when configured.
async function connectCloud(config){const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,auth,db]=await Promise.all([import(/* @vite-ignore */ (base+'firebase-app.js')),import(/* @vite-ignore */ (base+'firebase-auth.js')),import(/* @vite-ignore */ (base+'firebase-firestore.js'))]);const name='copa-tera';
 const old=app.getApps().find(a=>a.name===name);
 if(old&&(old.options.projectId!==config.projectId||old.options.appId!==config.appId))throw Error('Recarregue em modo local antes de trocar o projeto do Firebase.');
 const instance=old||app.initializeApp(config,name);
 const au=auth.getAuth(instance);
 if(au.authStateReady)await au.authStateReady();
 const user=au.currentUser||(await auth.signInAnonymously(au)).user;
 return cloudSave(db,db.getFirestore(instance),user.uid);
}
// Only the current broadcast crosses the socket. Never serialize a session, save or future event.
const TV_ORIGIN=import.meta.env.DEV?'http://127.0.0.1:8899':'https://tera-tv.onrender.com';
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
 return [games.length+' jogos',goals+' gols',award('Artilharia','g')||(top&&'Artilharia · '+top.name+' ('+top.total+')'),award('Assistências','a'),award('Defesas','saves'),award('Craque por influência','points')].filter(Boolean);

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
  return {key:[edition,g.id,...clubs].join(':'),markets,num:ids.get(g.id),clubIds:clubs,stage:g.stage,col:g.col||String(g.round),names,from:g.slots.map(slot=>ids.get(slot?.match)||0),
   score:r?.score,pen:r?.pen,win:r?clubs.indexOf(winner(r)):-1,
   state:r?'done':g.id===session?.matchId?'live':g.id===next?.id?'next':'waiting'};
 });
 const ranked=t?.format==='league'?standings(t):[],table=ranked.map(row=>[name(row.id),row.P]);
 const final=games.find(g=>g.id==='GF'||g.id==='F');
 const championId=games.length&&games.every(g=>g.result)?(ranked[0]?.id||winner(final?.result)):null;
 const champion=championId?name(championId):null;
 const rank=new Map();
 for(const g of games)for(const p of g.result?.stats||[]){
  const x=rank.get(p.id)||{name:p.name,team:p.team,g:0,a:0,j:0};
  x.j++;x.g+=p.g;x.a+=p.a;rank.set(p.id,x)
 }
 return {type:'cup',ranking:[...rank.values()].filter(x=>x.g||x.a),edition,clubs:teams.map(({id,name})=>[id,name]),awards:champion?editionAwards(t):[],highlights:champion?editionHighlights(t):[],format:FORMATS[t?.format],games:rows,table,champion,championId};
}
function publicStats(players){
 return (players||[]).map(({team,name,pos,g,a,saves,shots,yellow,red,rating})=>({team,name,pos,g,a,saves,shots,yellow,red,rating}))
}
function studioReport(r,key){
 return {type:'report',key,players:publicStats(r.stats),mvp:r.mvp?.name,stats:collectiveStats(r.events),
  lines:r.events.filter(e=>majorLiveEvents.has(e.type)).map(e=>minuteLabel(e.minute)+' '+e.text.slice(0,240))}
}
function studioInfo(session,step,paused,speed,nextGame,introSide){
 if(!session||session.mode!=='cup'||!['cup','friendly'].includes(session.kind))return {type:'info',match:null};
 const {home,away,result:r,opening,done}=session,clubs=[home,away];
 const visible=done?r.events:r.events.slice(0,opening?0:Math.floor((step+1)/4));
 const lines=visible.slice(-18).reverse().map(e=>({
  voice:commentaryLine(e,clubs,speed>1),minute:minuteLabel(e.minute),text:fullCommentary(e.text,clubs).slice(0,270),goal:e.type==='goal'
 }));
 const stats=collectiveStats(visible);

 return {type:'info',match:r.id,stage:r.stage,score:done?r.score:visible.at(-1)?.score||[0,0],pen:done?r.pen:null,
  classic:classic(home.id,away.id),final:r.final,mvp:done?r.mvp?.name:null,star:done&&r.mvp?publicStats([r.mvp])[0]:null,individual:done?publicStats(r.stats):clubs.flatMap(t=>tacticalLineup(t).filter(z=>z.player).map(({player:p,pos})=>({
   name:p.name,pos,team:t.id,g:visible.filter(e=>e.player===p.id&&e.type==='goal').length,a:visible.filter(e=>e.assist===p.id).length,
   saves:visible.filter(e=>e.other===p.id&&e.type==='save').length,shots:visible.filter(e=>e.player===p.id&&['goal','save','post','shot','block','var','penaltyMiss'].includes(e.type)).length
  }))),
  halves:[collectiveStats(visible.slice(0,45)),collectiveStats(visible.slice(45))],secondStarted:visible.length>45,
  introSide,ground:matchGround(home,r.id),stats,clock:done?'Fim':pitchClock(visible.length*60),paused,speed,intro:opening&&!done,finished:done,
  shots:stats[0][1],
  lines,next:done?nextGame?.label:null,
  teams:clubs.map((team,i)=>({id:team.id,color:team.color,bg:team.bg,coach:team.coach,name:team.name,formation:visible.at(-1)?.formations?.[i]||team.formation,players:tacticalLineup(team).filter(z=>z.player).map((z,i)=>({number:squadNo(team,z.player,i),captain:team.id==='IJU'&&z.player.id==='IJU-8',name:z.player.name,pos:z.pos,x:z.x,y:z.y}))}))
 };
}
function studioFrame(s,step,m){
 if(!m?.tv||m.matchId!==s.result.id||m.tv.step!==step||!m.players)return null;
 const {half,clock,banner,replay,action,party,beat}=m.tv,xy=[],ids=[];
 const x=v=>Math.round(half===2?1000-v:v);
 for(const team of [s.home,s.away]){
  for(const slot of tacticalLineup(team)){
   ids.push(slot.player?.id);const p=m.players[slot.player?.id];
   if(p)xy.push(x(p.x),Math.round(p.y));else xy.push(-1,-1);
  }
 }
 const index=step-s.result.events.length*4;
 const pen=index<0?null:s.result.penalties[Math.floor((index+1)/3)-1]?.score||[0,0];
 const kick=index>=0?s.result.penalties[Math.floor(index/3)]:null;
 return {type:'frame',sync:m.sync,match:s.result.id,clock,banner:kick&&index%3===2?(kick.success?'GOL! '+kick.name:kick.outcome==='save'?'DEFESA! '+kick.keeper:'PARA FORA!'):banner,replay,action,half,pen,xy,party,
  beat:+beat.toFixed(2),rotation:Math.round(m.rotation),owner:ids.indexOf(m.owner),
  contact:m.contact?[ids.indexOf(m.contact.victim),ids.indexOf(m.contact.opponent)]:null,
  flight:m.flight?.from?[x(m.flight.from.x),Math.round(m.flight.from.y),Math.round(m.flight.height||0),ids.indexOf(m.flight.header?.player),m.flight.header?.outcome,Math.round(m.flight.curve||0),Math.round(m.flight.progress*100),ids.indexOf(m.flight.kicker),ids.indexOf(m.flight.keeper),m.flight.kind]:null,
  ball:[x(m.ball.x),Math.round(m.ball.y)]};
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
function Studio({cupMode,onNext,canStart,session,step,paused,speed,radarState,teams,t,edition,tab}){
 const official=session?.mode==='cup'&&session.kind==='friendly'&&session.timeline?session:session?.mode==='cup'&&session.kind==='cup'&&t?.games.some(g=>g.id===session.matchId&&(!session.done||g.result?.id===session.result.id))?session:null;

 const [open,Open]=useState(false),[secret,Key]=useState(()=>{try{return sessionStorage.getItem('tera-studio')||''}catch{return ''}}),[link,Link]=useState(''),[status,Status]=useState(''),[count,Count]=useState(0),[copied,Copied]=useState(false);
 const current=useRef(null),connection=useRef(null);
 const [audience,Audience]=useState(null);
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
 current.current={session:official,step,paused,speed,radarState,teams,t,edition,tab};
 useEffect(()=>{
  if(!secret)return;
  let closed=false,retry,ticker,ws,attempt=0,hostRtt=null;
  function connect(){
   if(closed)return;
   hostRtt=null;Audience(null);Status('Conectando ao canal…');
   ws=new WebSocket(TV_ORIGIN.replace(/^http/,'ws')+'/live');
   connection.current=ws;
   ws.onopen=()=>sendStudio(ws,{type:'host',secret});
   ws.onmessage=e=>{
    const d=JSON.parse(e.data);
    if(d.type==='count'){Count(d.count);return}
    if(d.type==='pong'){
     Audience(d.audience||null);const rtt=Math.round(performance.now()-d.at);
     hostRtt=rtt;Health((rtt<180?'Boa':rtt<450?'Regular':'Lenta')+' · '+rtt+' ms até o servidor · fila '+Math.ceil((ws.bufferedAmount+d.queue)/1024)+' KB');return
    }
    if(d.type==='account'){
     try{localStorage.setItem('tera-wallet-'+d.key,JSON.stringify(d.user))}catch{Health('Sem espaço para salvar saldos neste navegador')}
     return
    }
    if(d.type!=='ready')return;
    try{for(const key of Object.keys(localStorage).filter(k=>k.startsWith('tera-wallet-')).slice(0,100)){
     ws.send(JSON.stringify({type:'restore',key:key.slice(12),user:JSON.parse(localStorage.getItem(key))}))
    }}catch{Health('Não foi possível recuperar os saldos')}
    if(schedule.current)ws.send(JSON.stringify({type:'countdown',ms:Math.max(0,schedule.current.end-Date.now())}))
    const badges=new Map(),reports=new Set();let probe=-Infinity;
    attempt=0;Link(TV_ORIGIN+'/#'+d.id);Status('Canal conectado');
    let last='',lastFrame='',lastCup,lastMatch,lastTeams,lastStarted;
    function update(){
     const {session:s,step:i,paused:p,speed:v,radarState,teams,t,edition,tab}=current.current;
     const offAir=tab!=='live'&&!s?.done;
     const introSide=s?.opening?Number(document.querySelector('.match-intro')?.dataset.side)||0:0;
     const review=s?.done&&tab==='live'&&radarState.review?.current?.matchId==='replay-'+s.result.id?radarState.review.current:null;
     const stamp=s?[!!review,introSide,s?.result.id,s?.opening,s?.done,Math.floor((i+1)/4),p,v,offAir].join('/'):'waiting-cup';
     if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>12288)return;
     if(performance.now()-probe>5000){probe=performance.now();sendStudio(ws,{type:'ping',at:probe})}
     const airing=offAir?null:s;
     if(lastCup!==t||lastMatch!==airing?.result.id||lastTeams!==teams||lastStarted!==s?.result.id){
      lastStarted=s?.result.id;
      const cup=studioCup(t,teams,edition,s)
      for(const club of teams)if(!lastTeams||(badges.get(club.id)||null)!==(club.crestData||null)){
       ws.send(JSON.stringify({type:'badge',club:club.id,src:club.crestData||null}));badges.set(club.id,club.crestData)
      }
      ws.send(JSON.stringify(cup))
      for(const [n,g] of (t?.games||[]).entries())if(g.result&&!reports.has(g.result.id)){
       ws.send(JSON.stringify(studioReport(g.result,cup.games[n].key)));reports.add(g.result.id)
      }
      lastCup=t;lastMatch=airing?.result.id;lastTeams=teams;last='';
     }
     if(last!==stamp){
      const next=airing?.kind!=='friendly'&&t&&nextReady(t,teams),nextGame=next?{label:sides(next,t).map(id=>teamOf(teams,id)?.name).join(' × ')}:null;
      const info=studioInfo(airing,airing?i:0,airing?p:false,airing?v:1,nextGame,introSide);info.hostRtt=hostRtt;
      if(review)Object.assign(info,{review:true,finished:false,paused:false,speed:1});
      ws.send(JSON.stringify(info));last=stamp;lastFrame='';
     }
     if(offAir||!s||s.opening||(!review&&(!s.timeline||s.done)))return;
     const frame=review?studioFrame(s,review.tv?.step,{...review,matchId:s.result.id}):studioFrame(s,i,radarState.current);
     if(review&&frame)Object.assign(frame,{replay:true,banner:'REPLAY',action:'Melhores lances'});
     if(!frame)return;
     const packet=JSON.stringify(frame);
     if(packet!==lastFrame){ws.send(packet);lastFrame=packet}
    }
    update();ticker=setInterval(update,25)
   };
   ws.onclose=event=>{
    clearInterval(ticker);
    if(event.code===4001){Key('');Link('');Status('Canal em outra aba');return}
    if(!closed){Audience(null);Status('Reconectando…');retry=setTimeout(connect,Math.min(8000,500*2**attempt++))}
   };
  }
  connect();
  return ()=>{closed=true;clearTimeout(retry);clearInterval(ticker);ws?.close();connection.current=null}
 },[secret]);
 function start(){
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  const key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  try{sessionStorage.setItem('tera-studio',key)}catch{}
  Key(key);
 }
 function stop(){
  countdown(0);if(connection.current)sendStudio(connection.current,{type:'end'});
  try{sessionStorage.removeItem('tera-studio')}catch{}
  Key('');Link('');Count(0);Copied(false)
 }
 // Keep an existing Cup channel manageable even while the organizer is away.
 if(!cupMode&&!secret)return null;
 return <><button type="button" className="studio-trigger" aria-label="Transmitir na TERA TV" aria-pressed={!!secret} onClick={()=>Open(true)}><Radio size={16}/>{secret?count:'TV'}</button>
 {open&&<StudioDialog onClose={()=>Open(false)}>
 <section className="studio-card"><b>{secret?status:'Canal do espectador'}</b>
 <p>{secret?count+' assistindo · '+(official?.done?'Partida encerrada':tab==='live'&&official?(official.kind==='friendly'?'Transmitindo amistoso':'Transmitindo a Copa'):'Aguardando Copa ou amistoso ao vivo'):'O mesmo link transmite a Copa e os amistosos ao vivo. Para um amistoso, abra Amistoso, escolha os clubes e clique em Iniciar amistoso. Não é preciso criar uma Copa.'}</p>
 {secret&&<><small role="status">{health}</small>
 {status.includes('Reconectando')?<p className="text-amber-300">Mantenha esta aba aberta e verifique a rede. O canal tenta reconectar automaticamente.</p>:health.startsWith('Lenta')||audience?.stalls>0||audience?.p95>450?<p className="text-amber-300">Sinal instável. Pause downloads e prefira cabo ou Wi-Fi próximo ao roteador. Se apenas um espectador travar, peça que confira a conexão dele.</p>:null}
 {count>0&&<div className="studio-reception rounded-lg border border-slate-700 p-3 text-sm">
 <b>Recepção dos espectadores</b>
 {audience?.sampled&&audience.total===count?<><p>{audience.sampled} de {count} medidos · {audience.p95} ms de ida e volta (p95) · fila de saída {Math.ceil(audience.queued/1024)} KB</p>
 <span className={audience.stalls?'text-amber-300':'text-emerald-300'}>{audience.stalls?audience.stalls+' com mais de 3 s sem quadros':'Sem interrupções relatadas'}</span>
 <small className="block">Amostras dos últimos 12 s. Pausas, apresentações e abas ocultas não contam como interrupção.</small></>:<p>Coletando amostras…</p>}</div>}
 {canStart&&<div className="studio-time"><select aria-label="Contagem até o próximo jogo" value={seconds} onChange={e=>Seconds(+e.target.value)}>{[10,30,60,120].map(n=><option key={n} value={n}>{n} s</option>)}</select>
 <Btn onClick={()=>countdown(timer?0:Date.now()+seconds*1000)}>{timer?'Cancelar contagem':'Agendar próximo jogo'}</Btn></div>}
 <p>Os saldos em TeraCoins ficam neste navegador. O espectador pode salvar uma cópia protegida do perfil em Apostas.</p></>}
 {link&&<><label>Link do espectador<input className={cls.input} readOnly value={link} onFocus={e=>e.target.select()}/></label>
 <Btn gold onClick={async()=>{try{await navigator.clipboard.writeText(link);Copied(true)}catch{document.querySelector('.studio-card input')?.select()}}}>{copied?'Link copiado':'Copiar link'}</Btn></>}
 {secret?<Btn onClick={stop}>Encerrar canal</Btn>:<Btn gold onClick={start}>Criar transmissão</Btn>}
 </section>
 <p className="mt-4 text-sm text-zinc-300">Compartilhe o convite só com a turma. Quem tiver o link poderá ver os nomes dos jogadores, a partida e a chave da Copa. Pode fechar este painel. Mantenha a aba do navegador aberta em Ao Vivo. O mesmo link acompanha os próximos jogos até encerrar o canal ou fechar esta aba.</p>
 </StudioDialog>}</>
}

export function planLiveMatch(a,b,options){
 const radar=radarPlanner(a,b,true,createRadarStream);
 const result=simulate(a,b,{...options,radar});
 const timeline=radar.finish(result.penalties);
 return {result,timeline,playbackBudget:makePlaybackBudget(timeline,result.events)};
}
export default function CopaTera({createEngine}){
 const preparing=useRef(false);
 async function prepare(a,b,options){
  if(!createEngine)return planLiveMatch(a,b,options);
  const worker=createEngine();
  try{
   return await new Promise((resolve,reject)=>{
    worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
    worker.onerror=e=>reject(Error(e.message));
    worker.onmessageerror=()=>reject(Error('Falha ao receber partida'));
    worker.postMessage({a,b,options});
   });
  }finally{worker.terminate()}
 }
 const [catalog,Catalog]=useState({});
const [ready,Ready]=useState(false),[data,rawSet]=useState(load),[mode,Mode]=useState('cup'),[tab,Tab]=useState(()=>({'#taticas':'teams','#mercado':'market','#almanaque':'records','#historico':'history'})[location.hash]||'cup'),[format,Format]=useState('twelveDouble'),[setup,SetupOpen]=useState(false),[view,View]=useState('bracket'),[selected,Selected]=useState(''),[div,Div]=useState('D'),[round,Round]=useState(1),[speed,SpeedSet]=useState(1),[drama,Drama]=useState(true),[paused,Paused]=useState(false),[session,Session]=useState(null),[step,Step]=useState(0),[card,Card]=useState(null),[homeId,Home]=useState('KMK'),[awayId,Away]=useState('MBJ'),[friendlyPen,FriendlyPen]=useState(true),[friendlyResult,FriendlyResult]=useState(null),[settings,SettingsOpen]=useState(false),[config,Config]=useState(()=>{try{return localStorage.getItem(CLOUD)||''}catch{return ''}}),[status,Status]=useState('Modo local'),[notice,Notice]=useState('');const cloud=useRef(null),dataRef=useRef(data),completeRef=useRef(null),phaseClock=useRef({key:null,remaining:0}),radarState=useRef(null);dataRef.current=data;
 const restored=useRef(null);
 const setData=fn=>rawSet(old=>{const next=typeof fn==='function'?fn(old):fn;return next===old?old:{...(next.teams===old.teams?next:syncedCup(next)),updatedAt:Date.now()};});
 useEffect(()=>{
  let alive=true;
  readSave().then(saved=>{
   if(!alive)return;
   if(saved&&(saved.updatedAt||0)>=(dataRef.current.updatedAt||0))rawSet(syncedCup(saved));else rawSet(syncedCup(dataRef.current));
   if((saved||dataRef.current).legacyError)Notice('Não foi possível abrir o save antigo. Ele foi preservado. Importe um backup.');
   Ready(true);
  }).catch(()=>{if(alive){Ready('error');SettingsOpen(true);Status('Falha ao abrir o armazenamento • verifique a cópia anterior');}});
  return()=>{alive=false;};
 },[]);
 useEffect(()=>{
  if(ready!==true)return;
  if(restored.current===data){restored.current=null;Status('Salvo neste navegador');return}
  let alive=true;
  const warn=e=>{e.preventDefault();e.returnValue='';};
  window.addEventListener('beforeunload',warn);
  if(!cloud.current)Status('Salvando…');
  writes=writes.then(()=>persist(data)).then(ok=>{if(alive&&!cloud.current)Status(ok?'Salvo neste navegador':'Salvo • pouco espaço');if(!ok&&alive)Notice('Progresso salvo. Sem espaço para a cópia anterior.');}).catch(()=>{
   if(alive){Status('Falha ao salvar • exporte o backup');Notice('O navegador não conseguiu salvar. Exporte o backup antes de sair.');}
  }).finally(()=>window.removeEventListener('beforeunload',warn));
  return()=>{alive=false;};
 },[ready,data]);
 useEffect(()=>{if(!ready)return;if(cloud.current){const target=cloud.current;
 const timer=setTimeout(()=>target.write(data).then(()=>{if(target===cloud.current&&data===dataRef.current)Status('Firebase sincronizado')}).catch(e=>{if(target===cloud.current&&data===dataRef.current){Status('Firebase indisponível • modo local');Notice(e.message)}}),900);return()=>clearTimeout(timer);}},[data]);
 const cloudRequest=useRef(0);
 async function enableCloud(txt){const token=++cloudRequest.current;try{let cfg;try{cfg=JSON.parse(txt)}catch{Notice('JSON inválido. Confira aspas e vírgulas.');return}if(!cfg?.apiKey||!cfg?.projectId||!cfg?.appId){Notice('Informe apiKey, projectId e appId.');return}Status('Conectando Firebase...');const c=await connectCloud(cfg);const remote=await c.read();if(token!==cloudRequest.current)return;if(remote?.version===4&&remote.updatedAt>dataRef.current.updatedAt)rawSet(syncedCup(migrateRatings({...remote,pool:remote.pool||emptyPool(),friendlyDraft:remote.friendlyDraft||uid()})));else if(!remote||remote.updatedAt<dataRef.current.updatedAt)await c.write(dataRef.current);if(token!==cloudRequest.current)return;cloud.current=c;localStorage.setItem(CLOUD,txt);Status('Firebase sincronizado');}catch(e){if(token!==cloudRequest.current)return;cloud.current=null;Status('Firebase indisponível • modo local');Notice(String(e.message||e));}}
 useEffect(()=>{if(ready===true&&config)enableCloud(config);},[ready]);
 const league=data.league;const isLeague=mode==='league';const teams=isLeague?(league?.clubs||[]):data.teams;const t=isLeague?league?.fixtures[div]:data.tournament;const allLeague=useMemo(()=>league?{games:DIVS.flatMap(d=>league.fixtures[d].games)}:null,[league]);const analytics=isLeague?allLeague:t;const current= t?.games.find(g=>g.id===selected)||t?.games.find(g=>!g.result&&sides(g,t).every(Boolean))||t?.games.at(-1);const ids=sides(current,t);const [batch,Batch]=useState('');const busy=!!batch||!!session&&!session.done;
 useEffect(()=>{if(!batch)return;const warn=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[!!batch]);
 function switchMode(m){if(busy)return;if(m!==mode){session?.stream?.dispose();Session(null);Step(0);Paused(false)}if(m==='league'&&!league)setData(d=>({...d,league:newLeague(d.teams)}));Mode(m);Selected('');Tab('cup');FriendlyResult(null);}
 function finish(s){if(!s||s.done||completeRef.current===s.result.id)return;completeRef.current=s.result.id;s.stream?.dispose();const r=s.result;Session({...s,done:true});Paused(false);if(s.kind==='demo')return;if(s.kind==='friendly'){FriendlyResult(r);setData(d=>{const lg=s.mode==='league'&&d.league;const e=develop(lg?d.league.clubs:d.teams,r,lg?d.league.news:d.news,'Amistoso');return {...d,...(lg?{league:{...d.league,clubs:e.clubs,news:e.news}}:{teams:e.clubs,news:e.news}),pool:closeFriendlyPool(d.pool,s.poolKey,d.friendlyDraft,r),friendlyDraft:uid(),friendlies:[{...compactResult(r),mode:s.mode},...d.friendlies]};});}else if(s.mode==='league'){setData(d=>{const e=develop(d.league.clubs,r,d.league.news,`Temporada ${d.league.season} • Série ${s.div} • ${r.stage.replace(/^Série . • /,'')}`);return {...d,pool:settlePool(d.pool,s.poolKey,r),league:{...d.league,clubs:e.clubs,news:e.news,fixtures:{...d.league.fixtures,[s.div]:applyResult(d.league.fixtures[s.div],s.matchId,compactResult(r))}}};});}else{setData(d=>{const e=develop(d.teams,r,d.news,`Copa #${d.edition} • ${r.stage}`);return finishEdition({...d,teams:e.clubs,news:e.news,pool:settlePool(d.pool,s.poolKey,r),tournament:applyResult(d.tournament,s.matchId,r)});});}}
 useEffect(()=>{if(!session||session.done||session.opening)return;const main=session.result.events.length*4,total=main+session.result.penalties.length*3,key=session.result.id+':'+step;const clock=phaseClock.current;if(clock.key!==key){clock.key=key;clock.remaining=Math.max(10,matchStepBudget(session,step)+extraBroadcast(step,session.result.events[Math.floor(step/4)]?.type)-(clock.nextKey===key?clamp((performance.now()-clock.due)*clock.rate,0,65):0));}clock.running=false;if(paused)return;const start=performance.now();clock.startedAt=start;clock.rate=speed;clock.due=start+clock.remaining/speed;clock.nextKey=session.result.id+':'+(step+1);clock.running=true;let cancelled=false,nextTimer;const timer=setTimeout(()=>{clock.remaining=0;clock.running=false;if(step>=total-1)finish(session);else{const go=()=>{if(cancelled)return;if(session.stream&&!session.stream.pump(step+1,5)){nextTimer=setTimeout(go,0);return;}Step(x=>x+1);};go();}},Math.max(10,clock.remaining/speed));return()=>{cancelled=true;clearTimeout(timer);clearTimeout(nextTimer);if(clock.key===key){clock.remaining=Math.max(0,clock.remaining-(performance.now()-start)*speed);clock.running=false;}};},[session,step,speed,paused]);
 useEffect(()=>{if(!session?.stream||session.done)return;let cancelled=false,timer;const fill=()=>{if(cancelled)return;const target=Math.min(session.timeline.length-1,step+10);if(!session.stream.pump(target,5))timer=setTimeout(fill,12);};timer=setTimeout(fill,12);return()=>{cancelled=true;clearTimeout(timer);};},[session,step]);
 async function launch(a,b,g,quick,max,kind='cup'){if(preparing.current||busy||g?.result||!validTeam(a)||!validTeam(b)||a.id===b.id)return;const options={id:uid(),stage:g?.stage||'Amistoso',edition:data.edition,final:g?.final,draw:kind==='friendly'?!friendlyPen:!!g?.draw,drama:max||drama};
 let r,timeline=null,playbackBudget=null,stream=null;
 if(quick)r=simulate(a,b,options);
 else{
  preparing.current=true;Batch('Preparando a partida…');
  try{({result:r,timeline,playbackBudget}=await prepare(a,b,options))}
  catch(err){console.error(err);Notice('Não foi possível preparar a partida. Tente novamente.');return}
  finally{preparing.current=false;Batch('')}
 }
 const s={result:r,timeline,playbackBudget,stream,kind,mode,div,matchId:g?.id,friendlyDraft:data.friendlyDraft,poolKey:kind==='friendly'?`friendly:${data.friendlyDraft}:${a.id}:${b.id}`:isLeague?`league:${league.season}:${div}:${g?.id}`:`cup:${data.edition}:${g?.id}`,home:a,away:b,opening:!quick&&kind!=='demo',done:false};completeRef.current=null;Session(s);Step(0);Paused(false);if(max){SpeedSet(.5);Drama(true);}if(quick){finish(s);}else Tab('live');}
 async function batchLeague(all=false){if(!league||busy)return;const pending=DIVS.flatMap(k=>league.fixtures[k].games.filter(g=>!g.result));const first=Math.min(...pending.map(g=>g.round));const invalid=[...new Set(pending.filter(g=>all||g.round===first).flatMap(g=>g.slots).filter(id=>!validTeam(teamOf(league.clubs,id))))];if(invalid.length){Notice('Complete os elencos antes de simular: '+invalid.map(id=>teamOf(league.clubs,id)?.name||id).join(', '));return;}if(!pending.length)return;
 Batch('Preparando jogos…');
 try{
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
    const raw=simulate(a,b,{stage:'Série '+k+' • '+g.stage,draw:true,drama,edition:league.season});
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
 }catch(err){Notice(err.message);}finally{Batch('');}
 }
 const next=nextReady(t,teams);const nextGame=next?{stage:next.stage,label:sides(next,t).map(id=>teamOf(teams,id)?.name).join(' × ')}:null;function playNext(){if(busy||!next)return;const [a,b]=sides(next,t).map(id=>teamOf(teams,id));Selected(next.id);if(isLeague&&next.round)Round(next.round);launch(a,b,next,false,false);}function saveRoster(id,rows,formation,coach,groundName,uniform){if(busy)throw Error('Encerre a partida primeiro.');const updated=editRoster(teams,id,rows,formation,coach).map(t=>t.id===id?{...t,...uniform,groundName:groundName.trim().slice(0,55)}:t);setData(d=>saveClubs(d,isLeague,updated));}
 const choose=id=>{Selected(id);if(isLeague)showLeague('match');if(isLeague&&window.innerWidth>=1024)requestAnimationFrame(()=>document.getElementById("match-area")?.scrollIntoView({block:'start',behavior:'smooth'}))};const completed=!!t&&t.games.every(g=>g.result);const leagueDone=!!league&&DIVS.every(k=>league.fixtures[k].games.every(g=>g.result));const h=teamOf(teams,homeId),a=teamOf(teams,awayId);const friendlyMatch={stage:'Amistoso',result:friendlyResult&&friendlyResult.teams[0]===homeId&&friendlyResult.teams[1]===awayId?friendlyResult:null};
 const title=data.history.find(h=>Number(h.edition)===Number(data.edition))
 function crown(){
  if(isLeague||busy||!completed)return
  const next=finishEdition(data),entry=next.history.find(h=>Number(h.edition)===Number(data.edition))
  if(!entry)return Notice('Confira o resultado da final antes de coroar.')
  if(!title)setData(next)
  Award({label:'Copa Tera • Edição #'+entry.edition,team:teamOf(next.teams,entry.championId),awards:editionAwards(t),highlights:editionHighlights(t)})
 }
 function endCurrentCup(){if(batch||isLeague||!data.tournament||completed||(busy&&(session?.kind!=='cup'||session.mode!=='cup')))return;if(!window.confirm('Encerrar a edição #'+data.edition+' sem campeão e iniciar uma nova? A chave atual será descartada. Os palpites pendentes serão reembolsados, e o progresso dos atletas e o Hall da Fama serão preservados.'))return;if(session?.mode==='cup'&&session.kind==='cup'){completeRef.current=session.result.id;session.stream?.dispose();Session(null);Paused(false);Step(0);}setData(cancelCup);Selected('');Tab('cup');SetupOpen(false);Notice('Campeonato encerrado sem campeão. Escolha o formato e clique em Criar campeonato para iniciar a próxima edição.');}
 function add(item){if(busy)return;setData(d=>saveClubs(d,false,item.kind==='club'?[...d.teams,item.team]:d.teams.map(t=>t.id===item.club?{...t,players:[...t.players,item.p]}:t)));Notice('Inscrição concluída.');}
 async function updateCrest(id,file){if(busy)return;try{let crestData=null;if(file){if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Use PNG, JPG ou WEBP de até 10 MB.");const bm=await createImageBitmap(file),canvas=document.createElement("canvas");const scale=Math.min(1,256/Math.max(bm.width,bm.height));canvas.width=Math.max(1,Math.round(bm.width*scale));canvas.height=Math.max(1,Math.round(bm.height*scale));canvas.getContext("2d").drawImage(bm,0,0,canvas.width,canvas.height);bm.close();crestData=canvas.toDataURL("image/webp",.92);}const patch=clubs=>clubs.map(t=>t.id===id?{...t,crestData}:t);setData(d=>saveClubs(d,isLeague,patch(isLeague?d.league.clubs:d.teams)));Notice((crestData?'Escudo atualizado':'Escudo restaurado')+(isOfficial(id)?' na Copa e na Liga.':isLeague?' na Liga Tera.':' na Copa tradicional.'));}catch(e){Notice(e.message||"Não foi possível abrir o escudo.");}}
 function backup(){const blob=new Blob([JSON.stringify(data)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='copa-tera-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const [leagueView,showLeague]=useState('match');
 const [award,Award]=useState(null),lastTitle=useRef(null);
 useEffect(()=>{
  if(ready!==true)return;
  const cup=data.history[0],previous=lastTitle.current;
  if(previous&&cup&&cup.edition>previous.cup&&data.tournament?.games.every(g=>g.result))Award({label:'Copa Tera • Edição #'+cup.edition,team:teamOf(data.teams,cup.championId),awards:editionAwards(data.tournament),highlights:editionHighlights(data.tournament)});
  if(previous&&leagueDone&&!previous.done&&league.season===previous.season)Award({label:'Série '+div+' • Temporada '+league.season,team:teamOf(league.clubs,standings(league.fixtures[div])[0].id),awards:editionAwards(league.fixtures[div]),highlights:editionHighlights(league.fixtures[div])});
  lastTitle.current={cup:cup?.edition||0,season:league?.season,done:leagueDone};
 },[ready,data,leagueDone]);
 const [pins,Pins]=useState(()=>{try{const p=JSON.parse(localStorage.getItem('tera-pins'));if(Array.isArray(p)&&p.length===2&&new Set(p).size===2&&p.every(k=>TABS.slice(1).some(x=>x[0]===k)))return p}catch{}return ['friendly','live']});
 const nav=[TABS[0],...pins.map(k=>TABS.find(t=>t[0]===k)),...TABS.slice(1).filter(t=>!pins.includes(t[0]))];
 React.useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});More(false)},[tab,mode]);
 const [more,More]=useState(false);const [resetOpen,ResetOpen]=useState(()=>location.hash==='#reiniciar'),[resetError,ResetError]=useState('');
 function closeReset(){ResetOpen(false);if(location.hash==='#reiniciar')window.history.replaceState(null,'',location.pathname+location.search);}
 async function restart(){
  if(busy||ready!==true)return;
  Batch('Preparando nova temporada…');ResetError('');
  try{
   backup();const clean=restartCompetitions(data);
   await writes;await persist(clean);
   session?.stream?.dispose();Session(null);FriendlyResult(null);Selected('');Div('D');Round(1);Mode('league');Tab('cup');View('bracket');Step(0);Paused(false);
   rawSet(clean);closeReset();Notice('Liga reiniciada. A Copa começa na edição #8 com o título do Kamikaze FC registrado na #7.');
  }catch(e){ResetError('Falha ao reiniciar. Seu progresso foi mantido. '+e.message);}finally{Batch('');}
 }
 const onPlayer=(p,t)=>Card({p,t});
 if(!ready)return <div className="min-h-screen bg-zinc-950 p-10 text-amber-400">Carregando competições…</div>;
 return <div data-tab={tab} data-series={isLeague?div:undefined} className="tera-shell min-h-screen bg-zinc-950 text-zinc-100 antialiased">{batch&&<div className="fixed inset-0 z-[999] grid place-items-center bg-black/80 text-xl text-amber-300" role="status">Simulando • {batch}</div>}<style>{layoutCSS}</style><style>{upgradeCSS}</style><style>{desktopCSS}</style><header className="tera-header sticky top-0 z-30">
 <div className="topline"><div className="flex items-center gap-2"><span className="tera-logo"><Trophy size={21}/></span><div className="tera-brand text-xl italic">COPA <span>TERA</span></div></div>
 <div className="modes"><button aria-pressed={!isLeague} disabled={busy} onClick={()=>switchMode('cup')}><Trophy size={15}/>Copa tradicional</button><button aria-pressed={isLeague} disabled={busy} onClick={()=>switchMode('league')}><ChartNoAxesCombined size={16}/>Liga Tera</button></div>
 <div className="flex items-center justify-end gap-3"><span className="save-state" role="status">{status}</span><Studio cupMode={!isLeague} onNext={playNext} canStart={!!next&&!busy&&!isLeague} session={isLeague?null:session} {...{step,paused,speed,radarState,tab}} teams={data.teams} t={data.tournament} edition={data.edition}/><Btn onClick={()=>SettingsOpen(true)} aria-label="Configurações"><Settings size={17}/></Btn></div></div>
 <nav aria-label="Seções" className={more?"tera-nav more-open":"tera-nav"}>{nav.map(([v,l,Icon])=><button key={v} aria-current={tab===v?"page":undefined} onClick={e=>{Tab(v);More(false);e.currentTarget.scrollIntoView({block:"nearest",inline:"center"});window.scrollTo(0,0);}} className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-bold ${tab===v?'border-amber-400 text-amber-400':'border-transparent text-zinc-400 hover:text-white'}`}><Icon size={16}/>{l}{v==='live'&&busy&&<span className="h-2 w-2 animate-pulse rounded-full bg-red-500"/>}</button>)}<button className="menu-more" title={TABS.find(x=>x[0]===tab)?.[1]} aria-expanded={more} onClick={()=>More(!more)}>{more?<X size={16}/>:<List size={16}/>}{more?'Fechar':'Mais'}{!more&&nav.slice(3).some(x=>x[0]===tab)&&<small aria-hidden="true">{TABS.find(x=>x[0]===tab)[1]}</small>}</button></nav></header><main key={tab==='live'&&session?.kind==='demo'?'teams':tab} data-screen={tab} className="tera-main mx-auto max-w-[1500px] p-4 sm:p-6">{notice&&<div className="mb-4 flex items-center justify-between rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm"><span>{notice}</span><Btn onClick={()=>Notice('')}><X size={14}/></Btn></div>}
 {tab==='cup'&&<>{nextGame&&!busy&&<NextShortcut {...{nextGame,playNext}}/>}{(!isLeague||!league||!t||leagueView==='match')?<><MatchBanner league={isLeague} number={isLeague?league?.season||1:data.edition} detail={isLeague?'4 séries  ·  80 clubes  ·  38 rodadas':t?FORMATS[t.format]:teams.length+' clubes inscritos  ·  Escolha o formato da competição'}/>{t&&<Campaign t={t} teams={teams} league={isLeague?league:null} div={div} go={g=>{Selected(g.id);if(isLeague){showLeague('match');Round(g.round)}requestAnimationFrame(()=>document.querySelector('.home-ground')?.scrollIntoView({block:'center'}))}}/>}</>:<div className="league-status">
 <strong>Temporada {league.season} · Série {div}</strong>
 <span>{t.games.filter(g=>g.result).length} de {t.games.length} jogos</span></div>}
 {t&&<div className="quick-path">{(isLeague?[['Jogo','match-area'],['Tabela','table'],['Rodadas','rounds'],['Notas do jogo','ratings']]:[['Jogo','match-area'],[t.format==='league'?'Tabela':'Chave',t.format==='league'?'cup-rank':'cup-path','bracket'],['Lista','cup-path','list']]).map(([label,id,v])=><button key={id+label} aria-pressed={isLeague?leagueView===(id==='match-area'?'match':id):undefined} onClick={()=>{if(isLeague){showLeague(id==='match-area'?'match':id);return}if(v)View(v);requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}))}}>{label}</button>)}</div>}{!isLeague&&<details className="ct-hint"><summary>Copa equilibrada · evolução coletiva</summary>O desempenho individual conta e a força média dos titulares fica próxima entre os clubes.</details>}{isLeague&&league?<><LeagueChanges league={league}/><Panel className="mb-4 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="series flex gap-2">{DIVS.map(d=><Btn key={d} gold={div===d} onClick={()=>{Div(d);Selected('');}}>Série {d}</Btn>)}</div><div className="flex flex-wrap gap-2"><Btn gold disabled={busy||leagueDone} onClick={()=>batchLeague(false)}><FastForward size={15}/>Simular rodada (4 séries)</Btn>{leagueView==='match'&&<><Btn className="border-red-400/50 text-red-200" disabled={busy||leagueDone} onClick={()=>{if(window.confirm('Simular todas as partidas restantes da temporada?'))batchLeague(true);}}>Simular temporada</Btn><Btn gold disabled={busy||!leagueDone} onClick={()=>{setData(d=>({...d,league:admitNew(leagueNext(d.league),d.teams)}));Selected('');Round(1);showLeague('match');}}>Próxima temporada</Btn></>}</div></div>{leagueView==='match'&&<><details className="mt-3 text-xs text-zinc-400"><summary className="cursor-pointer">Acesso, rebaixamento e OVR</summary><p className="mt-2">Quatro clubes sobem e quatro descem entre séries vizinhas. OVR inicial de 50–60 na D, 60–69 na C, 70–79 na B e 80–90 na A. A evolução depende dos jogos e treinos.</p></details>{league.archive[0]&&<div className="mt-3 text-xs text-emerald-300">Último acesso dos clubes oficiais: {Object.entries(league.archive[0].changes).filter(([id,c])=>RAW.some(r=>r[0]===id)&&c.from!==c.to).map(([id,c])=>`${id} ${c.from}→${c.to}`).join(' • ')||'Sem alterações'}</div>}</>}</Panel>{leagueView==='match'&&<><div id="match-area" className="match-fold"/><Arena data={data} leagueGame home={teamOf(teams,ids[0])} away={teamOf(teams,ids[1])} match={current} onStart={(q,m)=>launch(teamOf(teams,ids[0]),teamOf(teams,ids[1]),current,q,m)} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}/></>}{leagueView==='ratings'&&<LeagueRatings key={div+league.season+selected} t={t} current={current} teams={teams}/>}{leagueView==='table'&&<div id="table-area" className="desktop-league"><Panel className="mb-4 p-4"><h3 className="mb-3 text-lg font-black">Classificação • Série {div}</h3><Standings t={t} teams={teams} div={div}/><Forecast key={div+league.season+":"+t.games.filter(g=>g.result).length} {...{t,teams,div}}/></Panel></div>}{leagueView==='rounds'&&<div className="desktop-league"><Panel className="p-4"><div className="mb-3 flex items-center justify-between gap-3"><h3 id="round-area" className="font-black shrink-0">Jogos</h3><select aria-label="Rodada da liga" style={{maxWidth:"min(65%, 11rem)"}} className={cls.input} value={round} onChange={e=>Round(+e.target.value)}>{Array.from({length:38},(_,i)=><option key={i} value={i+1}>Rodada {i+1}</option>)}</select></div><div className="ct-row"><Btn disabled={round<=1} onClick={()=>Round(round-1)}>← Anterior</Btn><Btn disabled={round>=38} onClick={()=>Round(round+1)}>Próxima →</Btn></div><div className="fixtures fixtures-compact">{t.games.filter(g=>g.round===round).map(g=><MatchCard key={g.id} {...{g,t,teams,selected:current?.id,onSelect:choose}}/>)}</div></Panel></div>}</>:<><Panel className="cup-tools mb-4 p-4"><div className="flex flex-wrap gap-2"><label htmlFor="format"><GitBranch size={18}/>Formato</label><select id="format" className={cls.input+' max-w-lg'} value={format} onChange={e=>Format(e.target.value)}>{Object.entries(FORMATS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><Btn gold disabled={busy||!!t&&(!completed||!title)} onClick={()=>SetupOpen(true)}><Play size={16} fill="currentColor"/>{completed?'Nova edição':'Criar campeonato'}</Btn>{t&&<div className="crown-action"><Btn gold disabled={busy||!completed} onClick={crown}><Trophy size={17}/>Finalizar e coroar campeão</Btn><small>{title?'No Hall da Fama · '+title.champion+' · Rever cerimônia':completed?'Salvar título no Hall da Fama':'Partidas pendentes · '+t.games.filter(g=>!g.result).length}</small></div>}{t&&!completed&&<><Btn className="border-red-500/50 text-red-300 hover:bg-red-950" disabled={!!batch||busy&&(session?.kind!=='cup'||session.mode!=='cup')} onClick={endCurrentCup}><X size={16}/> Cancelar edição sem campeão</Btn><span className="self-center text-xs text-zinc-400">Formato em andamento: {FORMATS[t.format]}</span></>}</div></Panel>{t&&<><div id="match-area"/><Arena data={data} home={teamOf(teams,ids[0])} away={teamOf(teams,ids[1])} match={current} onStart={(q,m)=>launch(teamOf(teams,ids[0]),teamOf(teams,ids[1]),current,q,m)} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}/>{t.format==='league'&&<Panel className="mb-4 p-4"><div id="cup-rank"><Standings t={t} teams={teams}/></div></Panel>}<div id="cup-path" className="mb-3 flex gap-2"><Btn gold={view==='bracket'} onClick={()=>View('bracket')}><GitBranch size={16}/> Chave</Btn><Btn gold={view==='list'} onClick={()=>View('list')}><List size={16}/> Lista de jogos</Btn></div>{t.format!=='league'&&<Road t={t} teams={teams}/>}<Bracket t={t} teams={teams} selected={current?.id} onSelect={choose} view={view}/></>}{!t&&<div className="overview">
 {data.history[0]&&<section className="champion"><div><small><Medal size={18}/>Campeão • Edição #{data.history[0].edition}</small><h2>{data.history[0].champion}</h2><p>{data.history[0].creator}</p><button onClick={()=>Tab('hall')}>Hall da Fama <ArrowUpRight size={15}/></button></div><TeamCrest team={teamOf(teams,data.history[0].championId)} size={118}/></section>}
 <Panel className="p-5"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">Clubes inscritos</h3><button className="text-sm text-amber-300" onClick={()=>Tab('teams')}>Ver elencos <ArrowUpRight size={15} className="inline"/></button></div><div className="clubs">{teams.map(team=><div key={team.id} style={{'--club':team.color}} title={team.name}><TeamCrest team={team} size={52}/><span>{team.name}</span><small>OVR {strength(team).ovr.toFixed(1)}</small></div>)}</div></Panel></div>}{data.cancelledCups?.length>0&&<Panel className="mt-4 p-4"><h3 className="mb-2 text-sm font-bold text-zinc-300">Edições encerradas sem campeão</h3>{data.cancelledCups.map(c=><div key={c.edition} className="border-t border-zinc-800 py-2 text-xs text-zinc-400">Edição #{c.edition} • {FORMATS[c.format]} • {c.played}/{c.total} partidas disputadas</div>)}</Panel>}</>}</>}
 {tab==='friendly'&&<><Heading icon={Swords} title="Amistosos"/><FavoritePairs key={mode} {...{teams,mode,homeId,awayId,busy}} choose={(x,y)=>{Home(x);Away(y);FriendlyResult(null)}}/><Panel className="friendly-choice mb-2 grid gap-3 p-3 sm:grid-cols-2"><select className={cls.input} value={homeId} onChange={e=>{Home(e.target.value);FriendlyResult(null)}}>{teams.filter(validTeam).map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select><select className={cls.input} value={awayId} onChange={e=>{Away(e.target.value);FriendlyResult(null)}}>{teams.filter(validTeam).map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select><Btn disabled={busy} onClick={()=>{Home(awayId);Away(homeId);FriendlyResult(null)}}>⇄ Inverter mando</Btn><Btn onClick={()=>{const [x,y]=shuffle(teams.filter(validTeam));Home(x.id);Away(y.id);FriendlyResult(null);}}><Shuffle size={16}/> Sortear confronto</Btn><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={friendlyPen} onChange={e=>FriendlyPen(e.target.checked)}/> Pênaltis em caso de empate</label>{h&&a&&h.id!==a.id&&!friendlyMatch.result&&<Btn gold disabled={busy} onClick={()=>launch(h,a,null,false,false,'friendly')}>Iniciar amistoso</Btn>}</Panel>{h&&a&&h.id!==a.id&&<FriendlyForm home={h} away={a} data={data} mode={mode}/>}{homeId===awayId?<p className="text-red-400">Escolha dois clubes diferentes.</p>:<Arena data={data} home={h} away={a} match={friendlyMatch} onStart={(q,m)=>launch(h,a,null,q,m,'friendly')} {...{speed,setSpeed:SpeedSet,drama,setDrama:Drama,busy}}/>}{friendlyMatch.result&&<Btn onClick={()=>FriendlyResult(null)}>Revanche / novo jogo</Btn>}<Panel className="mt-4 p-4"><h3 className="mb-3 font-black">Histórico de amistosos</h3>{data.friendlies.filter(r=>r.mode===mode).map(r=><button key={r.id} className="block w-full border-t border-zinc-800 py-2 text-left text-sm" onClick={()=>{if(busy)return;Home(r.teams[0]);Away(r.teams[1]);FriendlyResult(r)}}>{r.teamSnapshot.map(t=>t.name).join(' × ')} • <b>{r.score.join(' × ')}</b>{r.pen&&` (${r.pen.join(' × ')} pên.)`}</button>)}</Panel></>}
 {tab==='live'&&<Live data={data} navigate={Tab} session={session} onKickoff={()=>Session(prev=>prev===session?{...prev,opening:false}:prev)} teams={teams} speed={speed} setSpeed={SpeedSet} paused={paused} setPaused={Paused} onSkip={()=>finish(session)} liveStep={step} phaseClock={phaseClock} nextGame={session?.kind==='demo'?null:nextGame} onNext={playNext} radarState={radarState}/>}{tab==='live'&&session?.kind==='demo'&&<Btn onClick={()=>{if(!session.done)finish(session);Tab('teams');}}>Voltar às táticas</Btn>}{(tab==='teams'||session?.kind==='demo'&&tab==='live')&&<div hidden={tab!=='teams'}><TeamsEditor key={mode} teams={teams} busy={busy} isLeague={isLeague} onSave={saveRoster} showCard={onPlayer} showAward={Award} test={(a,b)=>launch(a,b,{stage:'Teste tático',draw:true},false,false,'demo')}/></div>} {tab==='history'&&<MatchHistory key={mode} data={data} initial={isLeague?'league':'cup'}/>}
 {tab==='records'&&<Records go={()=>Tab('cup')} data={data} leagueMode={isLeague} clubs={teams}/>}
 {tab==='market'&&<Market key={mode} mode={isLeague?'Liga • T'+league.season:'Copa #'+data.edition} clubs={teams} busy={busy} log={(isLeague?league:data).transfers||[]} trade={(clubs,entry)=>setData(d=>{const transfers=[entry,...((isLeague?d.league:d).transfers||[])];const next=saveClubs(d,isLeague,clubs);return isLeague?{...next,league:{...next.league,transfers}}:{...next,transfers};})}/>} {tab==='players'&&<PlayerCatalog teams={teams} onPlayer={onPlayer} selection={catalog[mode]||{}} update={patch=>Catalog(c=>({...c,[mode]:{...c[mode],...patch}}))}/>} {tab==='impact'&&<Impact t={analytics} teams={teams}/>} {tab==='press'&&<Press division={isLeague?div:null} onDivision={k=>{Div(k);Selected('');}} scope={isLeague?'Temporada '+league.season+' • Série '+div:'Copa #'+data.edition} t={t} teams={teams} news={(isLeague?league?.news:data.news)||[]}/>} {tab==='hall'&&<>
 {data.history[0]&&<div className="title-card"><Trophy/>{'Copa #'+data.history[0].edition+' · '+data.history[0].champion}</div>}
 {missingTitles(data).map(x=><Btn key={x.edition} disabled={busy} gold onClick={()=>{if(window.confirm('Registrar '+x.champion+' no Hall da Fama sem reaplicar evolução?'))setData(d=>restoreTitle(d,x.edition))}}>Recuperar título da edição #{x.edition} · {x.champion}</Btn>)}
 <Hall history={data.history} league={league} teams={data.teams}/></>} {tab==='roster'&&<Roster teams={teams} t={analytics} onPlayer={onPlayer} onAdd={add} canAdd={!isLeague&&!busy} onCrest={updateCrest} busy={busy}/>}
 </main>{setup&&<Setup teams={teams} format={format} onClose={()=>SetupOpen(false)} onCreate={tt=>{setData(d=>({...d,edition:d.tournament?.games.every(g=>g.result)?d.edition+1:d.edition,cupArchive:saveCupArchive(d),tournament:tt}));Selected('');SetupOpen(false);}}/>}{card&&<Modal title="Carta oficial do atleta" onClose={()=>Card(null)}><PlayerCard {...card}/></Modal>} {award&&<Podium award={award} close={()=>Award(null)}/>}{resetOpen&&<Modal title="Reiniciar competições" onClose={closeReset}>
 <div className="space-y-4 text-sm text-zinc-300">
 <div className="flex items-center gap-4 rounded-xl bg-zinc-950 p-4"><TeamCrest team={teamOf(data.teams,'KMK')} size={58}/><div><div className="text-xs font-bold uppercase tracking-wider text-amber-300">Título preservado • #7</div><strong className="text-lg text-white">Kamikaze FC</strong></div></div>
 <p className="ct-box">Serão reiniciados {data.tournament?.games.filter(g=>g.result).length||0} jogos da edição atual e {data.league?.archive?.length||0} temporadas concluídas, além da Liga em andamento.</p><p><b>Liga Tera</b> volta à temporada 1. As quatro séries terão 38 rodadas e os clubes oficiais vão começar na Série D com OVR de 50 a 60.</p>
 <p><b>Copa Tera</b> volta à edição #8. Só a #7 permanece no histórico. Os elencos da Copa mantêm nomes e escudos e voltam ao OVR inicial.</p>
 <p>Os jogos e as notícias das competições removidas serão apagados. Os saldos da TERA TV são mantidos. Antes disso, o navegador vai baixar um backup. Os amistosos ficam salvos.</p>
 {resetError&&<p role="alert" className="text-red-300">{resetError}</p>}
 <div className="flex flex-wrap gap-2"><Btn gold disabled={busy||ready!==true||status==='Conectando Firebase...'} onClick={restart}><RotateCcw size={16}/>Baixar backup e reiniciar</Btn><Btn onClick={closeReset}>Cancelar</Btn></div></div></Modal>}
 {settings&&<Modal title="Configurações e persistência" onClose={()=>SettingsOpen(false)}><div className="save-hub"><h3>Dados e cópias de segurança</h3><p>O progresso fica salvo neste navegador. Exporte uma cópia antes de mudar de dispositivo.</p><SavePanel busy={busy||!!cloud.current} restore={d=>{restored.current=d;rawSet(d);Ready(true);Mode('cup');Tab('cup');Selected('');Session(null);FriendlyResult(null);SettingsOpen(false);Notice('Cópia recuperada neste navegador.')}}/>
 <button className="ct-link" onClick={async()=>{try{Status(await navigator.storage.persist()?'Armazenamento persistente concedido.':'O navegador manteve o armazenamento padrão.')}catch{Status('Persistência indisponível neste navegador.')}}}>Pedir proteção contra limpeza automática</button>
 <details><summary>Atalhos do celular</summary><small>Depois de Campeonato, escolha as duas abas fixas.</small>{pins.map((v,i)=><select key={i} className={cls.input} aria-label={'Atalho '+(i+1)} value={v} onChange={e=>{const a=pins.map((x,j)=>i===j?e.target.value:x);Pins(a);try{localStorage.setItem('tera-pins',JSON.stringify(a))}catch{}}}>{TABS.slice(1).map(([k,l])=><option key={k} disabled={pins[1-i]===k} value={k}>{l}</option>)}</select>)}</details><div className="backup-row"><Btn onClick={backup}>Exportar backup</Btn><label className={cls.btn}>Importar backup<input className="sr-only" type="file" accept="application/json" onChange={async e=>{try{if(busy)throw Error('Encerre a partida antes de importar.');const d=JSON.parse(await e.target.files[0].text());if(d.version!==4||!Array.isArray(d.teams))throw Error('Backup incompatível');if(window.confirm('Substituir os dados atuais?')){setData(migrateRatings(d));Session(null);Selected('');Notice('Backup importado.');SettingsOpen(false);}}catch(err){Notice(err.message);}}}/></label></div><details><summary>Sincronização avançada • Firebase</summary><p className="mb-3 text-sm text-zinc-400">Modo local automático. Para sincronizar, configure Firebase Auth anônimo e Firestore com regras privadas por UID.</p><p>Copie somente o objeto de configuração do app web. Não cole chaves privadas.</p><label>Configuração do app</label><textarea aria-label="Configuração do Firebase" className={cls.input+' min-h-40 font-mono'} placeholder={'{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}'} value={config} onChange={e=>Config(e.target.value)}/><div className="mt-3 flex flex-wrap gap-2"><Btn gold onClick={()=>enableCloud(config)}><Cloud size={16}/> Conectar Firebase</Btn><Btn onClick={()=>{cloudRequest.current++;cloud.current=null;localStorage.removeItem(CLOUD);Config('');Status('Modo local');}}>Usar somente local</Btn></div></details><details><summary>Reiniciar competições</summary><p>Revise as opções antes de confirmar.</p><Btn disabled={busy} onClick={()=>{SettingsOpen(false);ResetOpen(true);}}><RotateCcw size={15}/>Reiniciar competições</Btn></details></div><p className="mt-3 text-xs text-zinc-400">{status}</p></Modal> }</div>;
}

function PagePick({pages,index,setPage}){
 return <select aria-label="Ir à página" className="page-pick" value={index} onChange={e=>{setPage(+e.target.value);window.scrollTo(0,0)}}>
 {Array.from({length:pages},(_,i)=><option value={i} key={i}>{i+1} / {pages}</option>)}</select>
}

function Race({rows,teams,div}){
 const [id,Pick]=useState('');
 const row=rows.find(r=>r.id===id)||rows[0],pos=rows.indexOf(row)+1;
 const max=r=>r.P+3*(38-r.J);
 return <details className="ct-box"><summary>Disputa por título, acesso e permanência</summary>
 <select className={cls.input} aria-label="Cenário do clube" value={row.id} onChange={e=>Pick(e.target.value)}>{rows.map((r,i)=><option key={r.id} value={r.id}>{i+1}º · {teamOf(teams,r.id)?.name}</option>)}</select>
 <p className="my-3">{pos}º · {row.P} pts · {38-row.J} jogos restantes · máximo de {max(row)} pontos</p>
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
 const [selected,Pick]=useState(null),[run,Run]=useState(0);
 const clips=r.events.map((e,i)=>({...e,i})).filter(e=>['goal','post','save','penaltyMiss','var','yellow','red'].includes(e.type)||e.card);
 const strip=useRef(null),index=clips.findIndex(e=>e.i===selected)
 useEffect(()=>{const n=strip.current,btn=n?.children[index];if(btn)n.scrollLeft=btn.offsetLeft-(n.clientWidth-btn.clientWidth)/2},[index])
 if(!clips.length)return null;
 return <section className="ct-box"><strong>Replay · melhores lances</strong>
 <div className="clip-nav"><Btn disabled={index<=0} onClick={()=>Pick(clips[index-1].i)}>‹ Anterior</Btn><b>{index+1} / {clips.length}</b><Btn disabled={index===clips.length-1} onClick={()=>Pick(clips[index+1].i)}>Próximo ›</Btn></div>
 <div ref={strip} className="moment-strip" aria-label="Linha do tempo dos lances">{clips.map(e=><button key={e.i} type="button" aria-pressed={selected===e.i} onClick={()=>Pick(e.i)} title={e.text}>{minuteLabel(e.minute)} · {e.type==='red'?'🟥 Vermelho':e.type==='yellow'?'🟨 Amarelo':({goal:'⚽ Gol',save:'Defesa',post:'Trave',var:'VAR',penaltyMiss:'Pênalti perdido'})[e.type]||'Cartão'}{e.card&&!['yellow','red'].includes(e.type)?' · Cartão':''}</button>)}</div>
 <select className={cls.input} aria-label="Rever lance" value={selected??''} onChange={e=>Pick(e.target.value===''?null:+e.target.value)}>
 <option value="">Escolha um lance</option>{clips.map(e=><option value={e.i} key={e.i}>{minuteLabel(e.minute)} · {({goal:'Gol',post:'Trave',save:'Defesa',penaltyMiss:'Pênalti perdido',var:'VAR',yellow:'Amarelo',red:'Vermelho'})[e.type]||'Cartão'} · {e.name}</option>)}</select>
 {selected!=null&&<><ReplayPitch key={selected+'-'+run} {...{r,home,away,selected,radarState,timeline}}/><Btn onClick={()=>Run(run+1)}>Repetir lance</Btn> <Btn onClick={()=>Pick(null)}>Fechar replay</Btn></>}</section>
}
function ReplayPitch({r,home,away,selected,radarState,timeline}){
 const review=useRef(null);
 useEffect(()=>{
  if(!radarState)return;
  radarState.review=review;
  return ()=>{if(radarState.review===review)delete radarState.review}
 },[radarState]);
 const frames=useMemo(()=>timeline||buildRadarTimeline({...r,interval:true},home,away),[timeline,r,home,away]);
 const [phase,Phase]=useState(0),clock=useRef({}),id='replay-'+r.id,step=selected*4+phase;
 const budgets=useMemo(()=>frames.map((f,i)=>[900,1400,1900,950][i%4]),[frames]);
 useEffect(()=>{
  const ms=budgets[step];
  clock.current={key:id+':'+step,remaining:ms+extraBroadcast(step,r.events[selected].type),running:true,startedAt:performance.now(),rate:1};
  if(phase<3){const timer=setTimeout(()=>Phase(phase+1),ms);return()=>clearTimeout(timer)}
  clock.current.running=false;clock.current.remaining=extraBroadcast(step,r.events[selected].type);
 },[phase,step,id,budgets,r,selected]);
 return <LivePitch radarState={review} home={home} away={away} event={r.events[selected]} phase={phase} speed={1} paused={phase===3} phaseClock={clock} liveStep={step} matchId={id} timeline={frames} playbackBudget={budgets}/>
}

function HonourBoard({history,league,teams}){
 const clubs=[...new Map([...(league?.clubs||[]),...teams].map(x=>[x.id,x])).values()];
 const list=clubs.map(t=>{
  const medals=history.filter(h=>h.championId?h.championId===t.id:h.champion===t.name).map(h=>'Copa #'+h.edition);
  for(const a of league?.archive||[])for(const d of DIVS)if(a.champions?.[d]===t.id)medals.push('Série '+d+' · T'+a.season);
  return {t,medals};
 }).filter(z=>z.medals.length).sort((a,b)=>b.medals.length-a.medals.length);
 if(!list.length)return null;
 return <details className="ct-box"><summary>Ranking de títulos · Copa e todas as séries</summary>
 {list.map(({t,medals},i)=><div className="medals" key={t.id}><TeamCrest team={t} size={38}/><div><b>{i+1}º · {t.name}</b><p>{medals.join(' / ')}</p></div><strong>{medals.length}</strong></div>)}</details>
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
 return <details className="ct-box"><summary>Maiores sequências · tempo normal</summary>
 {best.map(({id,count},i)=><p key={i}>{i?'Sem perder':'Vitórias seguidas'} · {teamOf(clubs,id)?.name||id||'—'} · {count}</p>)}
 <small>Ordem dos jogos registrados entre edições. Pênaltis contam como empate.</small></details>
}

function FriendlyForm({home,away,data,mode}){
 const last=data.friendlies.filter(r=>(r.mode||'cup')===mode&&r.teams.includes(home.id)&&r.teams.includes(away.id));
 const diff=strength(home).ovr-strength(away).ovr;
 return <details className="ct-box"><summary>{Math.abs(diff)<2?'Confronto equilibrado':'Maior OVR · '+(diff>0?home:away).name} · {last.length} {last.length===1?'amistoso':'amistosos'}</summary>
 {last.slice(0,5).map(r=>{const i=r.teams.indexOf(home.id);return <p key={r.id}>{home.name} {r.score[i]} × {r.score[1-i]} {away.name}{r.pen&&' · Pên. '+r.pen[i]+' × '+r.pen[1-i]}</p>})}
 {!last.length&&<p>Primeiro amistoso entre os clubes neste modo.</p>}</details>
}
function SeasonDigest({t,teams}){
 const stats=aggregate(t),top=[...stats].sort((x,y)=>y.g-x.g)[0];
 const last=t.games.filter(g=>g.result).sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date))[0]?.result;
 return <div className="trade-note">{top?.g>0&&<p>Artilharia · {top.name} · {top.g} gols</p>}
 {last?.mvp&&<p>Craque do último jogo · {last.mvp.name} · {last.mvp.rating}</p>}
 {last&&<p>{last.teams.map(id=>teamOf(teams,id)?.name).join(' × ')} · {last.score.join(' × ')}</p>}</div>
}

function NextStage({g,t}){
 const paths=t.games.flatMap(x=>x.slots.filter(s=>s?.match===g.id).map(s=>(s.take==='loser'?'Perdedor':'Vencedor')+' → '+x.stage));
 return paths.length?<p className="py-2 text-xs text-slate-300">{paths.join(' · ')}</p>:null;
}
function RoundEdition({games,t,teams}){
 const [id,Pick]=useState('');
 const recent=games.filter(g=>g.result&&(!id||g.result.teams.includes(id))).sort((a,b)=>Date.parse(b.result.date)-Date.parse(a.result.date));
 const round=recent[0]?.round;
 const next=games.find(g=>!g.result&&sides(g,t).every(Boolean)&&(!id||sides(g,t).includes(id)));
 const name=k=>teamOf(teams,k)?.name||k;
 const sample=recent.slice(0,3);
 const slump=id&&sample.length===3&&sample.every(g=>winner(g.result)&&winner(g.result)!==id);
 return <details className="ct-box"><summary>Giro dos clubes · resultados e agenda</summary>
 <select aria-label="Clube na imprensa" className={cls.input} value={id} onChange={e=>Pick(e.target.value)}><option value="">Toda a competição</option>
 {t?.ids?.map(k=><option value={k} key={k}>{name(k)}</option>)}</select>
 {slump&&<p className="text-amber-300">Pressão sobre {name(id)} após três derrotas seguidas.</p>}
 {next&&<p className="trade-note">A seguir · {sides(next,t).map(name).join(' × ')}</p>}
 {(id?recent.slice(0,5):recent.filter(g=>g.round===round).slice(0,10)).map(({result:r})=><p className="py-1 text-sm" key={r.id}>{r.stage} · {name(r.teams[0])} {r.score.join(' × ')} {name(r.teams[1])}{r.pen&&' · pên. '+r.pen.join(' × ')}</p>)}
 {!recent.length&&<p>Sem resultados registrados.</p>}</details>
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
 return <details className="ct-box insight"><summary>Gols e goleadas por {leagueMode?'temporada':'edição'}</summary>
 {delta!=null&&newest.max>previousMax&&<p className="text-amber-300">Nova maior goleada entre as edições salvas · {teamOf(clubs,newest.id)?.name||newest.id} venceu por {newest.max} gols de diferença (antes, {previousMax}).</p>}
 {delta!=null&&<p>Variação na média mais recente · {delta>0?'+':''}{delta.toFixed(2)} gol por jogo</p>}
 <select className={cls.input} value={metric} aria-label="Indicador por edição" onChange={e=>Metric(e.target.value)}><option value="avg">Gols por jogo</option><option value="total">Total de gols</option><option value="max">Maior diferença</option></select>
 {rows.slice(0,limit).map(([n,v])=><div className="my-3" key={n}><b>#{n} · {value(v).toFixed(metric==='avg'?2:0)}</b> · {v.n} jogos
 <progress aria-label={'Edição '+n} className="block w-full accent-teal-300" value={value(v)} max={high}/>
 <MatchLink r={v.record} teams={clubs} label={'Maior diferença · '+v.record.teams.map(id=>teamOf(clubs,id)?.name||id).join(' × ')+' · '+v.record.score.join('–')}/></div>)}
 {limit<rows.length&&<Btn onClick={()=>Limit(limit+10)}>Mais edições</Btn>}</details>
}

function PressDesk({a,b,f,g,done}){
 const [x,y]=[strength(a),strength(b)],gap=x.ovr-y.ovr;
 const duels=done.filter(h=>h.result.teams.includes(a.id)&&h.result.teams.includes(b.id));
 const prior=duels.sort((u,v)=>Date.parse(v.result.date)-Date.parse(u.result.date))[0]?.result;
 const threat=x.atk-y.def>=y.atk-x.def?a:b,mark=threat===a?b:a;
 const key=lineup(threat).filter(p=>SECTOR(p.pos)==='ATA').sort((u,v)=>v.ovr-u.ovr)[0];
 const odds=matchForecast(a,b);
 const lastFive=done.filter(h=>h.result.teams.includes(a.id)).sort((x,y)=>Date.parse(y.result.date)-Date.parse(x.result.date)).slice(0,5);
 const scored=lastFive.reduce((sum,{result})=>sum+result.score[result.teams.indexOf(a.id)],0);
 return <div className="desk">
 {lastFive.length>0&&<p><b>Fase do mandante</b>{a.name} marcou {scored} {scored===1?'gol':'gols'} em {lastFive.length} {lastFive.length===1?'jogo':'jogos'} recentes desta competição.</p>}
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

const upgradeCSS=`
.quick-path,.bank-line,.field-strip,.front-score,.medals,.save-dock{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0}
.quick-path button,.page-pick,.pick-card button+button{border:1px solid #345477;border-radius:10px;background:#10243d;color:#d5e9ff;min-height:42px;padding:8px;font-size:13px;font-weight:700}
.quick-path button{flex:1}
.quick-path button[aria-pressed=true],.pick-card button[aria-pressed=true],.quick-path button:hover{background:#66edd1;color:#061e2b}
.page-pick{max-width:105px;min-width:0}
.pick-card{display:flex;flex-direction:column;min-width:0}
.pick-card button:first-child{flex:1;overflow-wrap:anywhere}
.pick-card button+button{font-size:11px;color:#81ecd4}
.save-dock{position:sticky;bottom:0;z-index:5;background:#08192df7;border-top:1px solid #407aaa;padding:10px}
.history-group,.bank-line,.trade-note{color:#87ead9;font-size:12px;font-weight:700;padding:10px 0}
.tera-shell .history-game>strong small{display:block;font-size:10px;color:#f7c34a}
.tera-shell .history-game{grid-template-areas:none;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:6px;padding:9px 0}
.tera-shell .history-game>span{display:none}
.tera-shell .history-game>div,.tera-shell .history-game>strong{grid-area:auto;overflow-wrap:anywhere;min-width:0}
.front-score,.big-night{color:#ffdc7b;font-weight:900;letter-spacing:.05em;font-size:24px}
.big-night{background:linear-gradient(95deg,#663e13,#172339);padding:14px;border-radius:12px;font-size:15px;text-align:center}
.news-layout{display:grid;gap:14px;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
.medals{justify-content:flex-start;border-bottom:1px solid #354763;padding:8px}
.medals div{flex:1}.medals strong{color:#ffda73;font-size:24px}
.medals p{font-size:12px;color:#bcd6ec}
#table-area,#round-area,#cup-rank,#cup-path,#match-area{scroll-margin-top:148px}
.field-strip{background:#06182e;border-top:2px solid #57d9cc;padding:6px 9px;border-radius:10px;font-size:12px;display:grid;grid-template-columns:1fr auto 1fr;margin-bottom:4px}
.field-strip b:last-child{text-align:right}.field-strip strong{color:#ffdf89;font-size:17px}
@media(max-width:850px){
 .news-layout{grid-template-columns:minmax(0,1fr)}
 .tera-shell .ticket-jump{position:static;width:100%;margin:8px 0;transform:none}
 .tera-shell .ticket-jump.has-pick{position:sticky;top:4px;bottom:auto;z-index:6}
 .tera-shell .history-game>div{font-size:12px;flex-direction:column;align-items:center;text-align:center;gap:4px}
 .tera-shell .history-game>div img,.tera-shell .history-game>div svg{width:25px;height:25px;order:-1}
 .tera-shell .history-game>strong{font-size:16px}
 .tera-shell .history-game{min-height:0}
 .tera-shell .playing-tv{padding:8px}
 .playing-tv .tv-plans,.playing-tv .tera-score{display:none}
 .tera-shell .playing-tv .live-buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .playing-tv .live-buttons>div{grid-column:1/-1}
 .tera-shell .league-grid .fixtures{max-height:55dvh;overflow:auto}
 .tera-shell .page-pick{max-width:82px;padding:5px}
 .quick-path{gap:4px}.quick-path button{padding:7px 4px;font-size:12px}
 .tera-shell .save-dock button{font-size:12px;padding:8px}
 .tera-shell .squad-deck li{animation-delay:0s}
}

.finished-tv .finished-feed{max-height:320px;overflow:auto}
.finished-tv .finished-feed>div{position:static!important}
.stadium-view .field-strip,.column-choice,.sm-stat{display:none}
.tera-nav .menu-more small{white-space:normal;max-width:100%;font-size:9px}
.edit-rating{position:sticky;top:58px;background:#0b182e;z-index:2;padding:6px}
.crest-burst{position:relative;flex-shrink:0}
.crest-burst:before,.crest-burst:after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid var(--edge);animation:crest-pulse 1.1s ease-out infinite;pointer-events:none}
.crest-burst:after{animation-delay:.35s}
@keyframes crest-pulse{from{transform:scale(.7);opacity:.95}to{transform:scale(1.65);opacity:0}}
@media(prefers-reduced-motion:reduce){.crest-burst:before,.crest-burst:after{animation:none;display:none}}
@media(max-width:760px){
.column-choice{display:flex;align-items:center;gap:12px;margin:6px 0;font-size:12px}
.column-choice select{background:#112746;padding:10px;border-radius:8px}
.sm-stat{display:inline}.wide-stat{display:none}
.short-stage .tera-fixture{padding:6px 10px}
.short-stage .tera-fixture>div:first-child span:first-child{display:none}
.short-stage .tera-fixture>div:first-child{justify-content:flex-end;margin:0}
.short-stage .tera-fixture>div:not(:first-child){padding:2px}
.tera-shell .history-game>strong{max-width:74px}
.tera-shell .bank-line{justify-content:space-between;font-size:11px}
.tera-shell .ct-box.short-stage{padding:6px 10px;margin:5px 0}
.tera-shell .ct-box.short-stage summary{min-height:40px;padding:8px 0}
.tera-shell .news-feed{max-height:38dvh;overflow:auto}
.tera-shell .quick-path+.ct-hint{margin:6px 0}
}

.desk p{font-size:14px;color:#d5e5f6;margin-top:10px}.desk b{display:block;color:#77e5dc;font-size:12px}
.desk p:nth-child(2) b{color:#ffdf87}.desk p:nth-child(3) b{color:#eda7bc}
.quick-path button:disabled{opacity:.4}
`;

function useDesktop(){
 const [wide,resize]=useState(()=>window.innerWidth>=1024);
 useEffect(()=>{
  const media=window.matchMedia('(min-width:1024px)'),sync=()=>resize(media.matches);
  media.addEventListener('change',sync);sync();
  return()=>media.removeEventListener('change',sync);
 },[]);
 return wide;
}
function PageSize({size,Size,count}){
 return <div className="desk-size"><strong>{count} atletas</strong><label>Por página
 <select aria-label="Atletas por página" value={size} onChange={e=>Size(+e.target.value)}>
 {[25,50,100,200,1000000].map(n=><option key={n} value={n}>{n===1000000?'Todos':n}</option>)}</select></label></div>
}
function MatchPulse({events,home,away}){
 const recent=events.slice(-10);
 const pressure=recent.map(e=>({
  ...e,weight:e.type==='goal'?5:['shot','save','post','block','var','penaltyMiss'].includes(e.type)?4:e.delivery||e.counter?3:e.type==='dribble'?2:1
 }));
 const shots=events.filter(e=>['goal','shot','save','post','block','penaltyMiss'].includes(e.type));
 const last=recent.at(-1);
 const idea={switch:'Inversão para o lado livre',reset:'Reciclagem da posse',run:'Passe na corrida',escape:'Saída sob pressão',link:'Apoio curto'};
 return <section className="match-pulse">
 <div><b>Ritmo do jogo</b><span>Últimos 10 lances</span></div>
 <div className="pulse-chart" aria-label="Volume ofensivo por lance">{pressure.map((e,i)=><i key={i} className={e.side?'visitor':''} style={{height:e.weight*4+'px'}} title={minuteLabel(e.minute)+' · '+(e.side?away:home).name+' · '+e.text}/>)}</div>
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
   return {...e,score:[...score],clock:minuteLabel(e.minute)};
  });
  const valid=score.every((v,j)=>v===r.score[j]);
  if(!valid)for(const e of rows)e.score=null;
  for(const p of r.penalties||[])rows.push({type:'pen',side:p.side,clock:'Pên. '+p.round,score:r.score,pen:p.score,text:p.name+(p.success?' converte a cobrança.':p.outcome==='save'?' para em '+p.keeper+'.':' manda para fora.')});
  if(rows.length)rows.push({type:'end',clock:'Fim',score:r.score,pen:r.pen,text:'Fim de jogo.'});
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
 <button type="button" className="ct-link" aria-expanded={open} onClick={()=>{Open(!open);Play(false)}}>{open?'Fechar replay':'Rever partida'} · {steps.length-1} lances registrados</button>
 {open&&<div className="recap">
 <div className="replay-board"><b>{names[0]}</b><strong>{e.score?e.score.join(' × '):'—'}{e.pen&&<small>Pênaltis {e.pen.join(' × ')}</small>}</strong><b>{names[1]}</b></div>
 <p className="replay-caption"><strong>{e.clock}</strong> {e.text}</p>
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

const desktopCSS=`
.moment-strip{display:flex;gap:6px;overflow-x:auto;padding:10px 0;scrollbar-width:thin}
.moment-strip button,.jump-next{white-space:nowrap;font-size:12px;font-weight:700;padding:8px 12px;border-radius:10px;background:#13314d;border:1px solid #416584}
.moment-strip button[aria-pressed=true],.jump-next{background:#66efd6;color:#052239}
.jump-next{position:fixed;z-index:23;bottom:16px;right:20px;max-width:65vw;white-space:normal;box-shadow:0 6px 24px #0008}
body:has([role=dialog]) .jump-next{display:none}
.tera-shell .sector-focus{background:#27517555;outline:1px solid #60c2dd77;border-radius:6px;padding-inline:7px}
.duel{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr));gap:12px;margin-block:12px}
.duel>div{min-width:0;padding:12px;border:1px solid #30506c;border-radius:14px;background:#0b223d}
.duel strong{color:#72ebd5}
.duel p{margin-top:5px;font-size:13px}

.tera-shell .studio-dialog{position:fixed;inset:0;margin:auto;padding:0;width:min(672px,94vw);max-width:none;max-height:92vh;max-height:92dvh;color:#f4f7ff;border-radius:16px;overflow:hidden;text-align:left;white-space:normal}
.studio-dialog[open]{display:flex;flex-direction:column}
.studio-dialog::backdrop{background:#010614cf}
.studio-title{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid #324969;font-size:18px;font-weight:800}
.studio-scroll{overflow:auto;overscroll-behavior:contain;padding:clamp(10px,2vw,20px);min-height:0;overflow-wrap:anywhere}
.studio-card input{width:100%;min-width:0}
.studio-trigger{display:flex;align-items:center;gap:5px;color:#70ead3;border:1px solid #385371;padding:9px 10px;border-radius:10px;font-size:12px;font-weight:800;min-height:40px}
.studio-trigger[aria-pressed=true]{color:#ffb6c7;background:#481933;border-color:#ff769c}
.studio-card{padding:16px;background:linear-gradient(120deg,#12294c,#0f3941);border-radius:16px}
.studio-card>b{font-size:22px;color:#71f2d2}
.studio-card p{margin:10px 0}
.studio-card label{display:block;width:100%;font-size:13px}
.studio-card input{display:block;margin-top:6px}
.studio-card button{margin:12px 8px 0 0}
@media(max-width:630px){.topline .save-state{display:none}}

.report-link{color:#74eed9;text-align:left;font-weight:700;min-height:35px;text-decoration:underline;text-underline-offset:3px}
.race-line,.skill-field{display:flex;align-items:center;justify-content:space-between;gap:6px;border-bottom:1px solid #28415e;padding:8px 0;font-size:14px}
.race-line span{text-align:right;color:#a6ebdc}
.skill-tabs{display:flex;flex-wrap:wrap;gap:5px;padding:10px 0}
.skill-tabs button,.skill-field button,.skill-field input{border:1px solid #385577;background:#102540;border-radius:10px;text-align:center;min-height:44px;min-width:42px;font-weight:700}
.skill-tabs button{flex:1;padding:6px 9px;font-size:13px}
.skill-tabs [aria-pressed=true]{background:#67efcf;color:#062034}
.skill-field span{flex:1;min-width:0;overflow-wrap:anywhere}
.skill-field small{color:#ffd474}
.skill-field input{width:48px;font-size:16px}
.skill-field button{font-size:20px;color:#66e3cc}
@media(max-width:520px){
 [role=dialog]:has(.skill-tabs){padding:12px;max-height:94dvh}
 [role=dialog]:has(.skill-tabs) .modal-bar{position:static;margin:-12px -12px 8px}
 [role=dialog]:has(.skill-tabs) .edit-rating{top:-12px}
 .skill-field{font-size:13px;gap:3px}
 .tera-main .data-filters{display:grid;grid-template-columns:1fr 1fr}
 .tera-main .data-filters>*{min-width:0}
}

.league-status{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;font-size:13px;color:#c0d3ea}
.league-status strong{color:#69ebd3}
@media(max-width:510px){
 .tera-shell[data-series] .series{display:grid;grid-template-columns:repeat(4,1fr);width:100%;gap:4px}
 .tera-shell[data-series] .series button{padding:5px 2px;font-size:12px}
 .tera-shell[data-series] .league-status+.quick-path{margin:8px 0}
}
.tv-grass{position:relative;margin:auto;width:min(100%,clamp(312px,48vh,475px));aspect-ratio:4/5;border-radius:14px;background:radial-gradient(ellipse,#24967744,#041f2c60),repeating-linear-gradient(#12614e 0 10%,#155945 10% 20%);box-shadow:inset 0 0 45px #041f2c88,0 8px 22px #0004;container-type:inline-size}
.tv-grass>svg{position:absolute;width:100%;height:100%;opacity:.5}
.tv-shirt{position:absolute;transform:translate(-50%,-50%);width:20%;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;animation:shirt-entry .34s ease-out backwards}
.tv-shirt svg{width:12cqw;filter:drop-shadow(0 3px 3px #001b24aa)}
.tv-shirt b{font-size:clamp(9px,2.75cqw,13px);background:#061627eb;color:white;border-radius:5px;padding:2px 4px;max-width:100%;overflow:hidden;text-align:center;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.1}
.tv-toggle{display:block;margin:0 auto 9px}
@keyframes shirt-entry{from{opacity:0;transform:translate(-50%,-30%)}}
@media(prefers-reduced-motion:reduce){.tv-shirt{animation:none}}
.tera-shell .desktop-league .rank-table .league-badge{width:44px!important;height:44px!important;max-width:none!important}
@media(max-width:640px){
 .tera-shell .desktop-league .rank-table .league-badge{width:35px!important;height:35px!important}
 .tera-shell .desktop-league .rank-table td:nth-child(2) span{white-space:normal;overflow-wrap:anywhere}
 .tera-shell[data-series] .quick-path{display:grid;grid-template-columns:1fr 1fr}
}
@media(max-width:899px){
 .tera-shell:has(.intro-actions) .tera-header .tera-nav button{min-height:38px;padding:4px}
 .tera-shell:has(.intro-actions) .tera-header .tera-nav svg,.match-intro:has(.intro-actions) .big-night,.match-intro:has(.intro-actions) .squad-id small,.match-intro:has(.intro-actions) .squad-id>img{display:none}
 .tera-shell .match-intro .squad-id{padding:5px;margin:0}
 .match-intro .tv-grass{width:min(100%,max(240px,calc((100dvh - 360px)*.8)))}
 .match-intro .tv-toggle{margin-bottom:4px;font-size:13px}
 .match-intro .intro-actions{padding:2px 0 6px}
 .match-intro .squad-sides button{padding:4px}
}
@media(min-width:900px){
 .squad-stage:has(.tv-grass){display:grid;grid-template-columns:1fr 1fr;align-content:center;align-items:center;gap:8px}
 .squad-stage:has(.tv-grass)>:not(.tv-grass){grid-column:1}
 .squad-stage>.tv-grass{grid-column:2;grid-row:1/8}
 .squad-stage:has(details[open]){display:block}
 .squad-stage:has(.tv-grass) .squad-id{padding:5px 4px}
}

@media(min-width:1024px){
 .tera-shell[data-series] .quick-path button[aria-pressed=true]{color:#062430;background:#67efdf;border-color:#67efdf;font-weight:800}
 .tera-shell[data-series] .match-banner{min-height:0;padding:12px 22px;margin-bottom:10px}
 .tera-shell[data-series] .match-banner h1{font-size:32px;margin:0}
 .tera-shell[data-series] .match-banner p{margin:0}
 .tera-shell[data-series] .quick-path+.tera-panel{padding-block:10px}
}

.archive-box{margin:14px 0;border:1px solid #32637a;background:#081932;padding:12px;border-radius:14px}
.replay-board,.recap-actions,.desk-size,.match-pulse>div{display:flex;align-items:center;justify-content:space-between;gap:10px}
.replay-board{display:grid;grid-template-columns:1fr auto 1fr;margin:10px 0}
.replay-board b:last-child{text-align:right}.replay-board strong{font-size:22px;text-align:center;color:#ffda7b}
.replay-board small{display:block;font-size:12px}
.replay-caption{min-height:52px;padding:12px;background:#15314c;border-radius:10px;font-size:14px}
.replay-caption strong{color:#65ecd9;margin-right:6px}
.recap-actions{flex-wrap:wrap;justify-content:center;margin-bottom:12px}
.recap input{width:100%;accent-color:#5ce7ce;margin:12px 0}
.recap small{display:block;color:#abc2d8;margin:8px 0}
.shot-map{background:repeating-linear-gradient(90deg,#114930 0 10%,#144f36 10% 20%);width:100%;max-height:156px;fill:none;stroke:#ffffff85;margin-top:10px;border-radius:8px}
.recap-actions select,.desk-size select{background:#142e48;border-radius:8px;color:#e3f1ff;padding:9px;margin-left:6px}
.match-pulse,.ground-caption,.field-strip b>svg,.field-strip b>img{display:none}
@media(min-width:1024px){
 .desk-size{font-size:13px;color:#c6d9ee;margin:10px 0}
 .data-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
 .tera-shell .cards-grid,.impact-view{max-height:55vh;overflow:auto;overscroll-behavior:contain;scrollbar-color:#3e6882 #0c1d35;padding-right:8px}
 .tera-shell .cards-grid{grid-template-columns:repeat(auto-fill,minmax(184px,1fr))}
 .cards-grid .pick-card{content-visibility:auto;contain-intrinsic-size:auto 153px}
 .impact-view thead{position:sticky;top:0;background:#102744;z-index:2}
 .impact-view tr:hover{background:#1e3f5c}
 .desktop-league .fixtures-compact{max-height:58vh;overflow:auto;display:grid;grid-template-columns:1fr;gap:7px}
 .desktop-league .fixtures-compact .tera-fixture{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:9px;gap:4px}
 .desktop-league .tera-fixture>div:first-child,.desktop-league .tera-fixture>div.text-red-400{grid-column:1/-1;margin-bottom:1px}
 .desktop-league .tera-fixture>div{font-size:12px;gap:4px;min-width:0}
 .desktop-league .tera-fixture>div span{overflow-wrap:anywhere}
 .desktop-league .rank-table{max-height:58vh}
 .desktop-league{grid-template-columns:minmax(0,1.65fr) minmax(355px,1fr)}
 .tera-shell[data-series] .match-fold+.tera-panel{padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;align-items:center}
 .tera-shell[data-series] .match-fold+.tera-panel>*{grid-column:1/-1;min-width:0}
 .tera-shell[data-series] .match-fold+.tera-panel>.home-ground{grid-column:1;grid-row:2;margin:0;height:100%}
 .tera-shell[data-series] .match-fold+.tera-panel>.tera-score{grid-column:2;grid-row:2;margin:0}
 .tera-shell[data-series] .match-fold+.tera-panel>.ct-box,.tera-shell[data-series] .match-fold+.tera-panel>.match-intro{margin:0}
 .trade-review{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(310px,1fr);gap:22px;align-items:start}
 .trade-review>div:last-child{position:sticky;top:145px;margin-top:12px;padding:16px;background:#0a213a;border-radius:14px;border:1px solid #275372}
 .trade-review button{width:100%}
 .tera-shell .match-intro .squad-stage{padding:12px}
 .tera-shell .squad-stage .squad-deck{grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
 .tera-shell .squad-stage .squad-deck li{padding:6px;min-height:0;animation-duration:.23s}
 .tera-shell .squad-stage .squad-deck li:not(.squad-club)>svg{margin:0 0 2px 18%;width:auto;height:clamp(48px,8vh,86px)}
 .tera-shell .squad-stage .squad-deck b{line-height:1.12;overflow-wrap:anywhere}
 .tera-shell .squad-id{margin:7px 0}
 .tera-shell .big-night{padding:6px 12px;font-size:13px}
 .tera-shell .playing-tv{padding:12px 16px}
 .playing-tv .venue-live,.playing-tv .score-live,.playing-tv .tv-plans,.playing-tv .feed-line{display:none}
 .playing-tv .ground-caption{display:block;color:#c1d4ef;font-size:12px;margin-right:auto}
 .playing-tv .sound-deck{gap:10px;margin:6px 0}
 .playing-tv .field-strip{margin:0 0 5px;padding:6px 14px;background:linear-gradient(90deg,#123b5a,#08172d 48%,#442035)}
 .playing-tv .field-strip b{display:flex;gap:10px;align-items:center;font-size:15px}
 .playing-tv .field-strip b>svg,.playing-tv .field-strip b>img{display:block}
 .playing-tv .field-strip b:last-child{justify-content:end}
 .playing-tv .field-strip strong{font-size:22px;font-variant-numeric:tabular-nums}
 .playing-tv .pitch-wrap{margin-block:4px;max-width:min(920px,calc((100vh - 392px)*1.81 + 96px))!important;min-width:min(100%,480px)}
 .playing-tv .live-buttons{margin-block:7px;justify-content:center;gap:6px}
 .playing-tv .live-buttons button{font-size:12px;padding:7px 9px}
 .broadcast:not(.stadium-view) .playing-tv .match-grid{grid-template-columns:minmax(0,1.9fr) minmax(320px,1fr);gap:14px}
 .playing-tv .match-grid>div:nth-child(2){position:relative;min-height:0}
 .playing-tv .tv-rail{display:flex;flex-direction:column;gap:8px;position:absolute;inset:0}
 .playing-tv .tv-rail>.tera-panel{flex:1;min-height:0;padding:11px}
 .match-pulse{display:block;padding:10px 14px;background:#07192e;border:1px solid #264860;border-radius:14px;font-size:12px;color:#aac0d9}
 .match-pulse b{color:#ebf5ff;font-size:13px}.match-pulse strong{color:#7de8d3;text-align:right}
 .match-pulse .pulse-chart{position:relative;height:42px;gap:5px;margin:3px 0;justify-content:start;background:linear-gradient(transparent 49%,#436179 49% 51%,transparent 51%)}
 .pulse-chart i{width:calc(10% - 4.5px);position:relative;align-self:flex-end;bottom:50%;background:#54c8f4;border-radius:3px 3px 0 0}
 .pulse-chart .visitor{align-self:flex-start;top:50%;background:#fb8195;border-radius:0 0 3px 3px}
 .broadcast.stadium-view .playing-tv .pitch-wrap{max-width:min(100%,calc((100vh - 245px)*1.81))!important}
 .tera-shell[data-series] .match-banner.league{padding:14px 24px;margin-bottom:10px}
 .match-banner.league h1{font-size:34px;margin:3px 0}
 .match-banner.league+.ct-box{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;padding:12px 18px;margin-block:8px;align-items:center}
 .match-banner.league+.ct-box progress{grid-column:1;margin:0}
 .match-banner.league+.ct-box .ct-link{grid-column:2;grid-row:1/3;margin:0}
 .match-banner.league+.ct-box details{grid-column:1/-1;margin:0}
 .tera-shell:has(.playing-tv,.intro-actions) .tera-header .tera-nav button{flex-direction:row;padding-block:7px;min-height:34px;gap:4px}
 .tera-shell:has(.playing-tv,.intro-actions) .tera-nav button svg{display:none}
 .tera-shell:has(.playing-tv,.intro-actions) main{padding-top:8px}
 .tera-shell .broadcast:not(.stadium-view) .playing-tv .live-buttons button{font-size:12px;padding:6px 7px;min-height:32px}
 .tera-shell .broadcast:not(.stadium-view) .playing-tv .pitch-wrap{max-width:min(920px,calc((100vh - 381px)*1.81))!important}
 .playing-tv .pitch-wrap>div:last-child{display:none}
 .broadcast.stadium-view .playing-tv .field-strip{display:grid}
 .tera-shell .playing-tv .pitch-wrap>div:first-child{padding-block:3px}
 .tera-shell .playing-tv .field-strip{padding-block:3px}
 .tera-shell .playing-tv .tv-bar{margin:0}
 .playing-tv .pulse-chart:empty:after{content:"Aguardando o primeiro lance";font-size:11px;background:#07192e;padding-right:8px}
 @media(max-width:1199px){.playing-tv .ground-caption{display:none}.broadcast:not(.stadium-view) .playing-tv .match-grid{grid-template-columns:minmax(0,2fr) minmax(285px,1fr)}}

 .tera-shell .match-intro .intro-actions{padding-block:3px;margin-bottom:4px}
}
.club-search{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px}
.club-search label{flex:1 1 240px}
.club-search label>*{display:block;margin-top:5px;width:100%}
.swap-preview{margin-top:12px;padding:15px;background:#091b31;border-radius:14px}
.swap-preview>div{display:grid;grid-template-columns:minmax(100px,1fr) minmax(60px,1fr) auto;align-items:center;gap:14px;margin:12px 0;font-size:14px}
.swap-preview meter{width:100%}
.swap-preview small{color:#afc7df}
@media(min-width:1024px){
 .tera-shell[data-tab="bets"] .section-intro,.tera-shell[data-tab="friendly"] .section-intro{margin-bottom:10px;padding:12px 18px}
 .tera-shell[data-tab="bets"] .section-intro p{max-width:none}
 .tera-shell .bank-compact details[open]{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}
 .tera-shell .bank-compact summary,.tera-shell .bank-compact .bank-create{margin:0}
 .tera-shell .bank-compact .bank-line{grid-column:1/-1}
 .tera-shell[data-tab="bets"] .fixture-head+div{margin-top:4px}
 .tera-shell[data-tab="bets"] .tera-panel:has(>.fixture-head){padding-block:8px}
 .tera-shell .bet-games{max-height:clamp(350px,54vh,760px);overflow:auto;padding-right:6px;scrollbar-color:#3e6882 #0c1d35}
 .tera-shell .bet-games .market-name{overflow-wrap:anywhere}
 .tera-shell .bet-games .fixture-head+div button{display:flex;align-items:center;justify-content:space-between;gap:6px}
 .tera-shell[data-tab="friendly"] .match-intro{width:100%;grid-column:1/-1!important}
 .tera-shell .match-intro>button b{white-space:nowrap}
 .tera-shell .friendly-choice{grid-template-columns:1fr 1fr auto;align-items:center}
 .friendly-choice>button:last-child{grid-column:2/4}
 .tera-shell[data-tab="friendly"] .tera-panel:has(>.home-ground){display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:10px 16px;padding:14px}
 .tera-shell[data-tab="friendly"] .tera-panel:has(>.home-ground)>*{grid-column:1/-1;min-width:0}
 .tera-shell[data-tab="friendly"] .tera-panel>.home-ground,.tera-shell[data-tab="friendly"] .tera-panel>.tera-score{grid-column:auto;margin:0}
 .tera-shell .catalog-search{display:grid;grid-template-columns:minmax(240px,1fr) auto;align-items:center;gap:12px;margin-bottom:6px}
 .catalog-search .ct-box{margin:0}
 .catalog-search:has(details[open]){grid-template-columns:1fr}
 .tera-shell .catalog-search:not(:has(details[open])){position:sticky;top:140px;z-index:5;background:#08172b;padding:6px 0}
 .impact-view th[aria-sort]{color:#6bffe0;background:#143b4c}
 .impact-view[data-sort="j"] td:nth-child(3),.impact-view[data-sort="g"] td:nth-child(4),.impact-view[data-sort="a"] td:nth-child(5),.impact-view[data-sort="aura"] td:nth-child(6),.impact-view[data-sort="rating"] td:nth-child(7),.impact-view[data-sort="influence"] td:nth-child(8){color:#6bffe0;background:#0e64552b;font-weight:800}
}
@media(min-width:1024px) and (max-height:820px){
 .tera-shell .match-banner{padding:14px 24px;min-height:0;margin-bottom:10px}
 .tera-shell .match-banner h1{font-size:36px;margin-block:3px}
 .tera-shell .match-banner p{margin:0}
}
@media(prefers-reduced-motion:no-preference){
 .goal-stamp .crest-burst{animation:club-salute .65s ease-out both;filter:drop-shadow(0 0 9px var(--edge))}
 .goal-stamp.theme-1 .crest-burst{animation-name:club-wave}
 .goal-stamp.theme-2 .crest-burst{animation-name:club-leap}
}
@keyframes club-salute{from{transform:scale(.6)}55%{transform:scale(1.16)}to{transform:scale(1)}}
@keyframes club-wave{from{transform:translateX(-20px) rotate(-14deg)}60%{transform:rotate(8deg)}to{transform:none}}
@keyframes club-leap{from{transform:translateY(15px)}55%{transform:translateY(-8px)}to{transform:none}}
`;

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
function NextShortcut({nextGame,playNext}){
 const [visible,Show]=useState(false)
 useEffect(()=>{
  const sync=()=>Show(window.scrollY>window.innerHeight*.52)
  sync();window.addEventListener('scroll',sync,{passive:true})
  return()=>window.removeEventListener('scroll',sync)
 },[])
 return visible?<button type="button" className="jump-next" onClick={playNext}>▶ Jogar próximo · {nextGame.label}</button>:null
}
function groupNews(news){
 const groups=new Map()
 for(const n of news){
  const part=n.context?.split(' • ').at(-1)||'Outras notícias'
  const key=/^R\d+$/.test(part)?'Rodada '+part.slice(1):part
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(n)
 }
 return [...groups]
}
function ComparePlans({team,plans}){
 const [choice,Pick]=useState('')
 const options=Object.keys(plans).filter(f=>f!==team.formation)
 const other=options.includes(choice)?choice:options[0]
 return <details className="ct-box"><summary>Comparar formações</summary>
 <select className={cls.input} aria-label="Formação alternativa" value={other} onChange={e=>Pick(e.target.value)}>{options.map(f=><option key={f}>{f}</option>)}</select>
 <div className="duel">{[team.formation,other].map(formation=>{
  const alt={...team,formation},line=tacticalLineup(alt).filter(z=>z.player),p=strength(alt)
  return <div key={formation}><strong>{formation}</strong><p>{line.length} titulares · {line.filter(z=>z.pos!==z.player.pos).length} improvisados</p>
  {['atk','mid','def'].map((k,i)=><p key={k}>{['Ataque','Meio','Defesa'][i]} · {p[k].toFixed(1)}</p>)}
  <p>{line.map(z=>z.player.name).join(' · ')}</p></div>
 })}</div></details>
}
function ClubHonors({history,league,teams,id,Select}){
 const clubs=[...new Map([...teams,...(league?.clubs||[])].map(t=>[t.id,t.name])).entries()]
 const titles=history.filter(h=>h.championId?h.championId===id:h.champion===teamOf(teams,id)?.name).map(h=>'Copa #'+h.edition)
 for(const a of league?.archive||[])for(const d of DIVS)if(a.champions?.[d]===id)titles.push('Série '+d+' · Temporada '+a.season)
 return <section className="ct-box"><select className={cls.input} aria-label="Conquistas por clube" value={id} onChange={e=>Select(e.target.value)}><option value="">Consultar conquistas por clube</option>{clubs.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 {id&&<p className="trade-note">{titles.length?titles.length+' título(s) · '+titles.join(' / '):'Nenhum título registrado.'}</p>}</section>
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
 if(available.length<2)return <p className="trade-note">A comparação fica disponível após jogos em duas edições.</p>
 const left=available.find(x=>String(x)===a)??available[0],right=available.find(x=>String(x)===b&&x!==left)??available.find(x=>x!==left)
 return <details className="ct-box"><summary>Comparar edições</summary><div className="duel">{[left,right].map((id,i)=>{
  const v=totals.get(id)
  return <div key={i}><select className={cls.input} aria-label={'Comparar edição '+(i+1)} value={id} onChange={e=>{if(!i&&e.target.value===String(right))B(String(left));(i?B:A)(e.target.value)}}>{available.map(x=><option key={x} disabled={!!i&&x===left} value={x}>{leagueMode?'Temporada ':'Copa #'}{x}</option>)}</select>
  {v&&<><p>{v.games} partidas · {v.goals} gols</p><strong>{(v.goals/v.games).toFixed(2)} gols por jogo</strong><p>{v.draw} empates · {v.pen} decisões por pênaltis</p></>}</div>
 })}</div></details>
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
 <select className={cls.input} aria-label="Rodada do resumo" value={rd} onChange={e=>Choose(league.season+'/'+complete[0]+'/'+e.target.value)}>{complete.map(x=><option value={x} key={x}>Rodada {x}</option>)}</select><div className="duel">{report.rows.map(x=><div key={x.div}><strong>Série {x.div} · {x.goals} gols</strong><p>Líder · {x.leader} ({x.points} pts)</p><p>{x.rise?x.rise.name+' subiu '+x.rise.delta+' posição(ões)':report.rd===1?'Classificação inicial':'Sem subida na tabela'}</p></div>)}</div></details>
}
function DerbyForm({home,away,data}){
 const games=useMemo(()=>historyMatches(data).filter(e=>e.mode!=='friendly'&&e.result.teams.includes(home.id)&&e.result.teams.includes(away.id)).slice(0,5),[data,home.id,away.id])
 const wins=id=>games.filter(({result:r})=>r.score[r.teams.indexOf(id)]>r.score[1-r.teams.indexOf(id)]).length
 const a=wins(home.id),b=wins(away.id)
 return <p className="text-center text-sm text-amber-200">{games.length?'Últimos '+games.length+' oficiais em tempo normal · '+home.name+' '+a+' vitórias · '+(games.length-a-b)+' empates · '+away.name+' '+b+' vitórias':'Primeiro clássico oficial registrado'}</p>
}

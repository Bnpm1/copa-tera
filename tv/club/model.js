// Generated with node scripts/club-model.mjs from src/App.jsx
export const ids=["KMK","MBJ","REU","CFC","PAR","JRF","MLB","XPP","SLF","TTS","IJU","GDF","LIM"]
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

export const portraitNames={"KMK":["Muralha San","Kazu Lateru","Ryu Antepipa","Taka Carrinho","Ken Quebra Galho","Ken Desarmu","Shiro Passe","Kazu Assistenzu","Naka Rede","Sujiro Kimark","Ryu Dribaru"],"MBJ":["Zeca Salgadinho","Peso Álvares Cabral","Charlie Brownie","Kong Fu Banha","Mano Brownie","Rock Balbanha","Tetanic","Zumbi dos Jantares","Cordilheira dos Grandes","Bola 8","Inchado de Assis"],"REU":["Dark Hole","Magic Cylinder","Trap Hole","Mirror Force","Sakuretsu Armor","Pote da Ganância","Zinedine Zidane","Guerreiro Elfo","Dragão Negro","Mago Negro","Dragão Branco"],"CFC":["Caça Detento","Mata Gordo","Fuma Charrados","Caça Cancelado","Matador de Desenho","Caça Zequinha","Mata Paranista","Brainrot Killer","Mata Japa","Caça Dragão","Pega Ladrão"],"PAR":["Cata Vento","Mestre de Obra","Zangão","Moisés dos Palmares","Saulo","Chicote","Zum Zum Zum","Berimbau","Dinelson","Rabo de Arraia","Meia Lua Pra Frente"],"JRF":["Cachorro do Goleiro Bruno","Elize Matsunaga","Doca Urso","Caveirão do BOPE","Daniel Alves","Eric Harris","Ronaldinho Gaúcho","P. Diddy","Robinho","Adriano da Nóbrega","Ronnie Lessa"],"MLB":["Peter Chester","Articuno Mendes","William Salibunda","Bagriel Gamalhães","Achraf Hakitico","Toni Krocs","Belligordo","Luka Podrić","Pastel Nedved","Vitor Nhoque","Foden Doku"],"XPP":["Musculoso","Pairulito","Coragem","Johnny Bravo","Enzo Savi do Infinito","Pé de Pano","Pantera Cor de Pau","Pica-Sônica","Mordecai","Urso Polar","Rigby"],"SLF":["Saitama","Zoro","Vegeta","All Might","Ichigo","Naruto Uzumaki","Gojo Satoru","Goku","Pica-Pau Biruta","Luffy Gear 5","Arale Norimaki"],"TTS":["Bolinha de Golfe","Claude","Pablo Escobar","Fubuki","Sharex","Fortune Dragon","Pantera Cor-de-Rosa","Spike Spiegel","Elgato Sahur","Cachorro Orelha","Tralalero Tralala"],"IJU":["Aracnídeo","Doutor Perdição","Golias Esmeralda","Relâmpago Escarlate","Garras de Aço","Cavaleiro das Sombras","Mestre Magnético","Velocista Sombrio","Palhaço do Caos","Homem de Aço","Titã Cósmico"],"GDF":["São Marola","Cafumaça","Thiago Seda","Beckhambauer","Roberto Carburador","Dichavinho","Toni Kush","Zinedine Zaza","Garrincha de Prensado","Ronaldo Laricômeno","Neymarola"],"LIM":["Magali","Xaveco","Capitão Feio","Anjinho","Milena","Chico Bento","Cascão","Floquinho","Cebolinha","Sansão","Mônica"]}
export const stadiumNames={"LIM":"Arena do Limoeiro","KMK":"Arena do Sol Nascente","MBJ":"Arena Chapa Quente","REU":"Estádio do Olhar Rubro","CFC":"Arena dos Assassins","PAR":"Estádio Roda de Capoeira","JRF":"Caldeirão do Jalimba","MLB":"San Siro B","XPP":"Arena Cartoon","IJU":"Fortaleza Rubra","GDF":"Caldeirão Esmeralda","SLF":"Hospício da Fiel Loucura","TTS":"Arena do Tamborzão"}
export const stadiumLooks={"LIM":["#196741","#f3e794",14],"KMK":["#e63646","#ffcd70",0],"MBJ":["#692711","#f8bb52",10],"REU":["#bc163b","#fc8377",2],"CFC":["#072544","#6bc9ff",3],"PAR":["#0d9c64","#ffd154",4],"JRF":["#8f2543","#c8edfa",5],"MLB":["#c12635","#d9dce6",6],"XPP":["#101326","#fc4398",11],"IJU":["#68172c","#f4d58a",12],"GDF":["#06452e","#f7d474",13],"SLF":["#6538cf","#b8ef57",8],"TTS":["#ce3e26","#ffaf48",9]}
export {squadNo,originalShirt,transferShirt}
const POS=['GOL','LD','ZAG','LE','VOL','MC','MEI','ME','MD','PE','PD','CA','ATA'];
const SECTOR=p=>p==='GOL'?'GOL':['LD','LE','ZAG'].includes(p)?'ZAG':['VOL','MC','MEI','ME','MD'].includes(p)?'MEI':'ATA';
const AURAS={GOL:'Muralha lendária',ZAG:'Corte salvador',MEI:'Visão de jogo',ATA:'Instinto de artilheiro'};
const ATTR=['RIT','CHU','PAS','DEF','FÍS','MEN'];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)); const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;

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

function groupRatings(d){return DETAIL_GROUPS.map(g=>Math.round(avg(g[1].map(([k])=>detailValue(d,k)))));}
function derivedAttrs(d){const g=groupRatings(d);return [g[0],g[1],g[2],g[4],g[5],Math.round(avg(['react','calm','vis','att'].map(k=>detailValue(d,k))))];}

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

export {POSTERS,SHIRTS,playerPrefix,POS,DETAIL_GROUPS,DETAIL_KEYS,OVR_WEIGHTS,calculateOverall,derivedAttrs,TACTICS,plans,mentality,tacticalLineup,lineupCoordinates}

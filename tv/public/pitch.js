// The organizer and the spectator draw the same home shirts and keeper kits.
const designs={
 MBJ:['M24 20Q44 12 64 20V26Q44 18 24 26ZM24 52H64V56H24ZM24 59H64V63H24Z','#0b5361','#ffdf92'],
 CFC:['M24 9L44 23 64 9V16L44 30 24 16Z','#f59439','#0f2135'],
 XPP:['M24 10L44 22 64 10V19L44 29 24 19ZM24 51L44 59 64 51V58L44 65 24 58Z','#e35c24','#101c36'],
 IJU:['M25 12L30 9V56L44 62 58 56V9L63 12V59L44 65 25 59ZM35 29L55 13 48 24 54 23 39 35 43 27Z','#5251a5','#ffe7a5'],
 GDF:['M25 12L33 25 41 25 44 11 47 25 55 25 63 12 60 24 54 30 34 30 28 24ZM41 51H47V65H41Z','#622890','#a1ffbe']
}
const patterns=['M25 8L64 50V63L24 21Z','M26 12H34V64H26ZM54 12H62V64H54Z','M24 25H64V36H24ZM24 48H64V58H24Z','M44 12L61 9 64 16V64H44Z']
export function shirtDesign(team,keep=false){
 const design=designs[team.id]
 const pattern=design?.[0]||patterns[Array.from(team.id||'').reduce((a,c)=>a+c.charCodeAt(0),0)%4]
 if(keep)return {tint:design?.[1]||'#0f9473',trim:design?.[2]||'#adffd4',pattern:design?pattern:'M24 19L44 27 64 19V27L44 35 24 27Z'}
 return {tint:team.color||'#295a86',trim:team.bg||'#112542',pattern}
}
const shorts={MBJ:'BAN',XPP:'CAR',CFC:'ASC'}
const ink=color=>parseInt(color.slice(1,3),16)*.3+parseInt(color.slice(3,5),16)*.59+parseInt(color.slice(5),16)*.11>145?'#111827':'#fff'
// Cor de clube legível sobre fundo escuro: clareia só as que somem.
export function brighten(hex){
 if(!/^#[0-9a-f]{6}$/i.test(hex||''))return '#8fb0ff'
 let rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 const light=()=>.2126*(rgb[0]/255)**2.2+.7152*(rgb[1]/255)**2.2+.0722*(rgb[2]/255)**2.2
 for(let i=0;i<20&&light()<.19;i++)rgb=rgb.map(v=>v+(255-v)*.08)
 return '#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')
}
// Dois tons próximos ou dois neutros confundem as barras: o segundo vira azul ou laranja.
export function apart([a,b]){
 const rgb=[a,b].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
 const close=Math.hypot(...rgb[0].map((v,i)=>v-rgb[1][i]))<95||rgb.every(c=>Math.max(...c)-Math.min(...c)<32)
 return [a,close?rgb[0][2]>rgb[0][0]+40?'#ffb35c':'#6ea8ff':b]
}
export function matchKits(teams){
 const kits=teams.map((team,i)=>{
  const {tint,trim}=/^#[0-9a-f]{6}$/i.test(team.color||'')?shirtDesign(team):{tint:i?'#fb7185':'#38bdf8',trim:'#e2e8f0'}
  const keeper=designs[team.id]?shirtDesign(team,true).tint:'#facc15'
  return {tint,trim,keeper,ink:ink(tint),keeperInk:ink(keeper)}
 })
 // Keep the visitor visible against similar shirts, including user-selected colors.
 const distance=(a,b)=>Math.hypot(...[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16)))
 if(distance(kits[0].tint,kits[1].tint)<95){
  const away=kits[1],base=away.tint
  away.tint=distance(kits[0].tint,away.trim)>=100?away.trim:ink(kits[0].tint)==='#fff'?'#ffffff':'#111827'
  away.trim=base
  away.ink=ink(away.tint)
 }
 return kits
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// The match world keeps its 1000 × 550 coordinates. It is drawn smaller inside
// the same canvas, which leaves room for terraces with real depth around it.
export const ARENA={k:.86,x:70,y:38.5}
const sceneX=x=>ARENA.x+ARENA.k*x,sceneY=y=>ARENA.y+ARENA.k*y
// Decoration only. Never consume the match RNG.
const hash=n=>{let v=Math.imul((n|0)^0x2c1b3c6d,0x297a2d39);v^=v>>>15;v=Math.imul(v,0x85ebca6b);return (v^(v>>>13))>>>0}
const DISPLAY="'Tera Display','Tera Sport','Arial Narrow',system-ui,sans-serif"
const SPORT="'Tera Sport','Arial Narrow',system-ui,sans-serif"
// The arena is baked again once the display face arrives.
if(typeof document!=='undefined')document.fonts?.load("700 10px 'Tera Display'").catch(()=>{})
const layer=(w,h,scale)=>{
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
 const ctx=canvas.getContext('2d');ctx.scale(scale,scale)
 return [canvas,ctx]
}
const poly=(p,points)=>{p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath()}
const chamfer=(p,x,y,w,h,c)=>poly(p,[[x+c,y],[x+w,y],[x+w,y+h-c],[x+w-c,y+h],[x,y+h],[x,y+c]])

// Stand rectangles in canvas units. "depth" grows from the back row to the pitch.
const STANDS={
 top:{x:0,y:0,w:1000,h:31},bottom:{x:0,y:519,w:1000,h:31},
 left:{x:0,y:31,w:53,h:488},right:{x:947,y:31,w:53,h:488}
}
const GROUPS=3,PAD=7
function paintCrowd(scale,ground,away){
 const home=ground.color||'#2e8b6a',trim=ground.trim||'#e8f4ff',occupancy=ground.occupancy??88
 const sprites=[]
 let seed=(ground.style||0)*97+11
 for(const [side,box] of Object.entries(STANDS)){
  const groups=Array.from({length:GROUPS},()=>layer(box.w,box.h+PAD,scale))
  const flat=side==='top'||side==='bottom'
  const length=flat?box.w:box.h,depth=flat?box.h:box.w
  const rows=flat?3:4,step=depth/rows
  for(let row=0;row<rows;row++){
   // Row 0 is the back: smaller, darker figures. The front row catches the light.
   const near=row/(rows-1),r=2.7+near*1.1,gap=r*2.5
   for(let i=0,at=4+(row%2)*gap/2;at<length-3;i++,at+=gap){
    const n=hash(seed++)
    // Aisles split the terrace into sectors.
    if(Math.floor((at+(flat?0:40))%124)<7)continue
    if(n%100>=occupancy)continue
    const visitor=side==='right'||side==='bottom'&&at>790
    // Sectors read as blocks of colour, with a few odd shirts among them.
    const sector=Math.floor((at+(flat?0:40))/124)
    const block=visitor?away:sector%3===1?trim:home
    const dress=n%11<8?block:n%11===8?'#f4f7ff':visitor?'#2a3550':trim
    const inward=side==='top'||side==='left'?row:rows-1-row
    const across=(inward+.55)*step+((n>>>8)%3-1)*.5
    const x=flat?at:across,y=(flat?across:at)+PAD
    const p=groups[(n>>>12)%GROUPS][1]
    p.globalAlpha=.52+near*.48
    p.fillStyle=dress
    p.beginPath();p.ellipse(x,y+r*.95,r*1.18,r*.95,0,Math.PI,0);p.fill()
    p.fillStyle=['#e9b98e','#c98d62','#8d5b3e','#f3cda4'][(n>>>16)%4]
    p.beginPath();p.arc(x,y-r*.45,r*.66,0,Math.PI*2);p.fill()
    // A few scarves and raised flags break the repetition.
    if((n>>>20)%19===0){p.strokeStyle=visitor?away:trim;p.lineWidth=1.4;p.lineCap='round';p.beginPath();p.moveTo(x-r,y-r*1.2);p.lineTo(x+r,y-r*1.5);p.stroke()}
   }
  }
  for(const [,p] of groups){
   p.globalAlpha=1;p.globalCompositeOperation='source-atop';p.fillStyle=shade(p,ground.night,box.x,box.y-PAD);p.fillRect(0,0,box.w,box.h+PAD)
  }
  groups.forEach(([img],g)=>sprites.push({img,side,g,x:box.x,y:box.y-PAD,w:img.width/scale,h:img.height/scale}))
 }
 return sprites
}

function paintLines(p){
 p.strokeStyle='#f2fff6e6';p.lineWidth=2.6;p.shadowColor='#d9fff0';p.shadowBlur=7
 p.strokeRect(25,20,950,510)
 p.beginPath();p.moveTo(500,20);p.lineTo(500,530);p.stroke()
 p.beginPath();p.arc(500,275,71,0,Math.PI*2);p.stroke()
 for(const x of [25,975]){
  const d=x===25?1:-1
  p.strokeRect(Math.min(x,x+d*145),120,145,310);p.strokeRect(Math.min(x,x+d*55),210,55,130)
  p.beginPath();p.arc(x+d*145,275,54,x===25?-Math.PI/2:Math.PI/2,x===25?Math.PI/2:Math.PI*1.5);p.stroke()
  for(const y of [20,530]){p.beginPath();p.arc(x,y,12,y===20?(d>0?0:Math.PI/2):(d>0?-Math.PI/2:Math.PI),y===20?(d>0?Math.PI/2:Math.PI):(d>0?0:Math.PI*1.5));p.stroke()}
 }
 p.fillStyle='#f2fff6'
 for(const x of [124,500,876]){p.beginPath();p.arc(x,275,3.8,0,Math.PI*2);p.fill()}
 p.shadowBlur=0
}

function paintBoards(p,ground){
 const home=ground.color||'#2e8b6a',trim=ground.trim||'#e8f4ff'
 const words=[ground.name,'COPA TERA',ground.stand||ground.chant||ground.club,'TERA TV','FUTEBOL ARCADE'].filter(Boolean).map(w=>String(w).toLocaleUpperCase('pt-BR'))
 p.textAlign='center';p.textBaseline='middle'
 const board=(x,y,w,h,i,vertical)=>{
  const lead=[home,'#0b1226','#ffc93c','#0b1226',home][i%5],ink=i%5===2?'#161006':'#fff'
  p.shadowColor=i%5===2?'#ffc93c':i%2?'#2ef2c2':home;p.shadowBlur=9
  chamfer(p,x,y,w,h,4);p.fillStyle=lead;p.fill();p.shadowBlur=0
  p.fillStyle=trim;p.fillRect(x+(vertical?0:3),y+(vertical?3:h-1.4),vertical?1.4:w-6,vertical?h-6:1.4)
  p.save();p.translate(x+w/2,y+h/2);if(vertical)p.rotate(-Math.PI/2)
  p.fillStyle=ink;p.font=`700 11px ${DISPLAY}`
  p.fillText(words[i%words.length],0,.3,(vertical?h:w)-10)
  p.restore()
 }
 for(let i=0;i<4;i++){
  board(55+i*223,31,220,12.5,i,false)
  board(55+i*223,506.5,220,12.5,i+2,false)
 }
 for(let i=0;i<3;i++){
  board(53,44+i*154.3,12,152,i+1,true)
  board(935,44+i*154.3,12,152,i+3,true)
 }
}

function paintArena(width,ground,away){
 const scale=width/1000,[base,p]=layer(1000,550,scale)
 const night=!!ground.night,clear=ground.weather==='Céu aberto'
 p.fillStyle='#070a14';p.fillRect(0,0,1000,550)
 // Concrete steps: dark at the back, lit beside the pitch.
 const tones=['#0a0f1e','#111a30','#1a2746']
 for(let i=0;i<3;i++){
  p.fillStyle=tones[i]
  p.fillRect(0,i*10.4,1000,10.4);p.fillRect(0,550-(i+1)*10.4,1000,10.4)
  p.fillRect(i*17.7,31,17.7,488);p.fillRect(1000-(i+1)*17.7,31,17.7,488)
  p.fillStyle='#ffffff14'
  p.fillRect(0,(i+1)*10.4-.8,1000,.8);p.fillRect(0,550-(i+1)*10.4,1000,.8)
  p.fillRect((i+1)*17.7-.8,31,.8,488);p.fillRect(1000-(i+1)*17.7,31,.8,488)
 }
 // Turf and run-off.
 p.save();p.beginPath();p.rect(64.5,42.5,871,465);p.clip()
 const turf=p.createLinearGradient(0,42,0,508)
 turf.addColorStop(0,night?'#0d6b47':'#1f7d4b');turf.addColorStop(.5,night?'#14865a':'#279258');turf.addColorStop(1,night?'#0c6143':'#1b7045')
 p.fillStyle=turf;p.fillRect(64.5,42.5,871,465)
 p.translate(ARENA.x,ARENA.y);p.scale(ARENA.k,ARENA.k)
 // Each club keeps its own mowing direction.
 const cuts={LIM:0,KMK:45,MBJ:-32,REU:90,CFC:23,PAR:-45,JRF:65,MLB:0,XPP:-21,IJU:90,GDF:-63,SLF:37,TTS:15}
 p.save();p.translate(500,275);p.rotate((cuts[ground.club]||0)*Math.PI/180)
 for(let j=-12;j<12;j++){
  p.fillStyle=j%2?'#eaffd814':'#00201a22'
  p.fillRect(j*68,-650,68,1300)
 }
 p.restore()
 for(let i=0;i<1900;i++){
  const n=hash(i)
  p.fillStyle=i%2?'#ffffff10':'#062a1f20'
  p.fillRect(n%960+20,(n>>>11)%520+15,1.2,3.4)
 }
 // Centre seal in the home colours.
 p.save();p.translate(500,275)
 p.globalAlpha=.2;p.fillStyle=ground.color||'#2ef2c2'
 poly(p,[[0,-54],[47,-27],[47,27],[0,54],[-47,27],[-47,-27]]);p.fill()
 p.globalAlpha=.34;p.strokeStyle=ground.trim||'#fff';p.lineWidth=3;p.stroke()
 p.font=`700 44px ${DISPLAY}`;p.textAlign='center';p.textBaseline='middle';p.fillStyle=ground.trim||'#fff'
 p.fillText(String(ground.club||'TERA').slice(0,3),0,3,80)
 p.restore()
 paintLines(p)
 p.restore()
 // Light follows the weather: hard floodlit contrast at night, flat by day.
 p.save();p.beginPath();p.rect(64.5,42.5,871,465);p.clip()
 if(night){
  p.fillStyle=clear?'#03082438':'#0711283a';p.fillRect(0,0,1000,550)
 }else if(!clear){p.fillStyle='#8fa4c226';p.fillRect(0,0,1000,550)}
 p.globalCompositeOperation='lighter'
 const power=night?(clear?.3:.2):clear?.09:.05
 for(const [x,y] of [[40,20],[960,20],[40,530],[960,530]]){
  const aim=Math.atan2(275-y,500-x),reach=470
  const beam=p.createRadialGradient(x,y,0,x,y,reach)
  beam.addColorStop(0,`rgba(205,235,255,${power})`);beam.addColorStop(1,'rgba(205,235,255,0)')
  p.fillStyle=beam;p.filter='blur(16px)'
  poly(p,[[x,y],[x+Math.cos(aim-.3)*reach,y+Math.sin(aim-.3)*reach],[x+Math.cos(aim+.3)*reach,y+Math.sin(aim+.3)*reach]]);p.fill();p.filter='none'
  p.beginPath();p.arc(x,y,night?190:240,0,Math.PI*2)
  const pool=p.createRadialGradient(x,y,0,x,y,night?190:240)
  pool.addColorStop(0,`rgba(220,244,255,${power*.8})`);pool.addColorStop(1,'rgba(220,244,255,0)')
  p.fillStyle=pool;p.fill()
 }
 p.restore()
 paintBoards(p,ground)
 p.fillStyle=shade(p,night);p.fillRect(0,0,1000,550)
 return base
}

// Stadium vignette, baked into whatever layer it is painted on.
function shade(p,night,x=0,y=0){
 const dark=p.createRadialGradient(500-x,275-y,300,500-x,275-y,620)
 dark.addColorStop(0,'#03050d00');dark.addColorStop(1,night?'#03050db8':'#03050d70')
 return dark
}
// Floodlight heads in the four corners.
function paintLamp(scale,night){
 const [lamp,p]=layer(120,120,scale)
 const halo=p.createRadialGradient(60,60,0,60,60,night?60:34)
 halo.addColorStop(0,night?'#eaf8ffcc':'#eaf8ff55');halo.addColorStop(1,'#eaf8ff00')
 p.fillStyle=halo;p.fillRect(0,0,120,120)
 p.fillStyle=night?'#fff':'#b9c9df'
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){p.beginPath();p.arc(60+i*6,57+j*6,2,0,Math.PI*2);p.fill()}
 return lamp
}
const LAMPS=[[24,15],[976,15],[24,535],[976,535]]

const arenas=new WeakMap()
export function arenaFor(canvas,ground,away){
 const width=clamp(canvas.width||1000,760,1500)
 const fonts=!document.fonts||document.fonts.check(`700 10px 'Tera Display'`)
 const key=[width,fonts,away,ground.club,ground.style,ground.color,ground.trim,ground.weather,ground.night,ground.occupancy,ground.name,ground.stand,ground.chant].join('|')
 let arena=arenas.get(canvas)
 if(arena?.key!==key){
  arena={key,base:paintArena(width,ground,away),crowd:paintCrowd(width/1000,ground,away),lamp:paintLamp(width/1000,!!ground.night),scale:width/1000}
  arenas.set(canvas,arena)
 }
 return arena
}

// Idle sway, synchronized jumps after a goal and a Mexican wave on danger.
// Only pre-painted strips move, so this costs a few dozen image copies.
function drawCrowd(ctx,arena,t,{jump=0,wave=null,still=false}){
 const snap=v=>Math.round(v*arena.scale)/arena.scale
 for(const s of arena.crowd){
  const sway=still?0:Math.sin(t/430+s.g*1.7+(s.side==='left'||s.side==='right'?1:0))*.8
  const hop=jump?-Math.abs(Math.sin(t/105+s.g*.55))*5.5*jump:0
  if(wave===null||still){ctx.drawImage(s.img,snap(s.x),snap(s.y+sway+hop),s.w,s.h);continue}
  const flat=s.side==='top'||s.side==='bottom',slices=flat?20:10
  for(let i=0;i<slices;i++){
   const size=(flat?s.w:s.h)/slices,at=((flat?s.x:s.y)+size*(i+.5))/(flat?1000:550)
   const crest=Math.max(0,1-Math.abs((flat?at:1-at)-wave)*6)
   const lift=sway+hop-crest*6.5
   if(flat)ctx.drawImage(s.img,i*s.img.width/slices,0,s.img.width/slices,s.img.height,s.x+i*size,s.y+lift,size+.3,s.h)
   else ctx.drawImage(s.img,0,i*s.img.height/slices,s.img.width,s.img.height/slices,s.x,s.y+i*size+lift,s.w,size+.3)
  }
 }
}

// Occasional camera flashes, derived from the clock.
function drawFlashes(ctx,t,busy){
 const slot=Math.floor(t/110)
 ctx.save();ctx.fillStyle='#fff'
 for(let i=0;i<(busy?9:2);i++){
  const n=hash(slot*13+i)
  if(!busy&&n%4)continue
  const side=(n>>>4)%4,u=(n>>>7)%1000/1000,v=(n>>>17)%100/100
  const x=side<2?u*1000:side===2?5+v*40:955+v*40
  const y=side===0?4+v*22:side===1?523+v*22:35+u*480
  ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill()
  ctx.globalAlpha=1;ctx.fillRect(x-7,y-.6,14,1.2);ctx.fillRect(x-.6,y-7,1.2,14)
  ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}

// Goal nets live in world coordinates and ripple when the ball arrives.
const netHits=new WeakMap()
function drawNets(ctx,canvas,ball,t,still,height=0,goal=false){
 let hits=netHits.get(canvas)
 if(!hits)netHits.set(canvas,hits=[{at:-1e9,inside:false},{at:-1e9,inside:false}])
 ;[4,975].forEach((x,side)=>{
  const state=hits[side],inside=goal&&ball.y>230&&ball.y<320&&height<24.4&&(side?ball.x>975&&ball.x<996:ball.x<25&&ball.x>4)
  if(inside&&!state.inside){state.at=t;state.y=ball.y}
  state.inside=inside
  const age=t-state.at,power=!goal||still||age>1100?0:Math.exp(-age/390)*12
  const bulge=(px,py)=>{
   const d=(py-(state.y??275))/34
   const back=side?(px-x)/21:1-(px-x)/21
   return (side?1:-1)*power*Math.cos((age-Math.abs(d)*55)/48)*Math.exp(-d*d)*back
  }
  ctx.save()
  ctx.fillStyle='#04101c8c';ctx.fillRect(x,228,21,94)
  ctx.beginPath()
  for(let k=0;k<=21;k+=5.25)for(let y=228,first=true;y<=322;y+=6.7,first=false){
   const px=x+k+bulge(x+k,y);first?ctx.moveTo(px,y):ctx.lineTo(px,y)
  }
  for(let y=228;y<=322;y+=6.7)for(let k=0,first=true;k<=21;k+=5.25,first=false){
   const px=x+k+bulge(x+k,y);first?ctx.moveTo(px,y):ctx.lineTo(px,y)
  }
  ctx.strokeStyle=power>1?'#ffffffee':'#dcefff80';ctx.lineWidth=.9;ctx.stroke()
  // Posts and bar.
  const mouth=side?975:25
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(mouth,228);ctx.lineTo(mouth,322)
  ctx.strokeStyle='#bfeaff40';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=3.6;ctx.stroke()
  for(const y of [228,322]){ctx.beginPath();ctx.arc(mouth,y,3,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill()}
  ctx.restore()
 })
}

// Broadcast scorebug, fixed to the frame so it survives replays and PiP.
function drawScorebug(ctx,ground,kits,score,away){
 const home=(shorts[ground.club]||ground.club||'CASA'),guest=(shorts[away]||away||'VIS')
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle'
 chamfer(ctx,388,2,224,27,8);ctx.fillStyle='#070a14f2';ctx.fill()
 ctx.strokeStyle='#ffc93c';ctx.lineWidth=1.2;ctx.stroke()
 for(const [i,x] of [[0,393],[1,542]]){
  poly(ctx,[[x+(i?8:0),5],[x+65,5],[x+(i?65:57),26],[x,26]])
  ctx.fillStyle=kits[i].tint;ctx.fill()
  ctx.fillStyle=kits[i].ink;ctx.font=`800 15px ${SPORT}`;ctx.fillText(i?guest:home,x+32.5,16,52)
 }
 ctx.fillStyle='#fff';ctx.font=`700 18px ${DISPLAY}`
 ctx.fillText(score.join(' : '),500,16.5,76)
 ctx.restore()
}

const strides=new WeakMap(),labelPlacement=new WeakMap(),replayCamera=new WeakMap()
function camera(canvas,m){
 const ball={x:sceneX(m.ball.x),y:sceneY(m.ball.y)}
 const t=performance.now(),prev=replayCamera.get(canvas)
 const mix=prev?1-Math.exp(-clamp(t-prev.t,0,120)/117):1
 const target=m.flight?.save?.spectacular?1.78:m.flight?.kind==='shot'?1.36+.22*clamp(m.flight.progress||0,0,1):1.24
 const zoom=prev?prev.zoom+(target-prev.zoom)*mix:1.14
 const path=m.flight?.from&&{x:sceneX(m.flight.from.x),y:sceneY(m.flight.from.y)}
 const ahead=path?clamp((ball.x-path.x)*.46,-78,78):0
 const leadY=path?clamp((ball.y-path.y)*.32,-42,42):0
 const toX=clamp((ball.x+ahead)*zoom-500,0,1000*(zoom-1))
 const toY=clamp((ball.y+leadY)*zoom-275,0,550*(zoom-1))
 const x=clamp(prev?prev.x+(toX-prev.x)*mix:toX,0,1000*(zoom-1))
 const y=clamp(prev?prev.y+(toY-prev.y)*mix:toY,0,550*(zoom-1))
 const view={x,y,zoom,t}
 // Cut cleanly when seeking to a different replay.
 if(ball.x*zoom-x<22||ball.x*zoom-x>978||ball.y*zoom-y<18||ball.y*zoom-y>532){view.x=toX;view.y=toY}
 replayCamera.set(canvas,view)
 return view
}
function labelY(canvas,id,x,y,radius,offset,compact,positions,ids,m){
 const prev=labelPlacement.get(canvas),height=compact?17:12
 const bx=m.ball.x,by=m.ball.y+(m.flight?.curve||0)-(m.flight?.height||0)
 const overlaps=(px,py,cy,r)=>Math.abs(px-x)<radius+r&&Math.abs(py-cy)<height+r
 let best=Infinity,result,slot
 for(const [i,dy] of [-offset,offset,-offset-34,offset+34].entries()){
  const cy=y+dy
  if(cy<height+4||cy>546-height)continue
  let cost=i*.6+(prev?.id===id&&prev.slot===i&&prev.compact===compact?-4:0)
  if(overlaps(bx,by,cy,16))cost+=90
  if(cy<height+23&&Math.abs(x-500)<radius+106)cost+=18
  for(const key of ids){
   const p=positions[key]
   if(key!==id&&overlaps(p.x,p.y,cy,12))cost+=3
  }
  if(cost<best){best=cost;result=cy;slot=i}
 }
 labelPlacement.set(canvas,{id,slot,compact})
 return result??clamp(y-offset,22,528)
}
// Reuse the number and kit at 3x resolution for replay zoom. Bound memory
// for a long TV session and let detached match canvases be collected.
const shirtSheets=new WeakMap(),displayBuffers=new WeakMap()
function shirtSprite(canvas,dye,kit,ink,number){
 let sheet=shirtSheets.get(canvas)
 if(!sheet){sheet={shirts:new Map(),numbers:new Map()};shirtSheets.set(canvas,sheet)}
 // The shirt rotates independently of the number. Reuse each texture across
 // the lineup, including players sharing a number color on opposing teams.
 const kitKey=dye+'|'+kit.trim,numberKey=ink+'|'+number
 let badge=sheet.shirts.get(kitKey),digits=sheet.numbers.get(numberKey)
 if(!badge){
  badge=document.createElement('canvas')
  badge.width=badge.height=144
  const ctx=badge.getContext('2d')
  ctx.translate(72,72);ctx.scale(4,4)
  ctx.save();ctx.rotate(Math.PI/2);ctx.lineJoin='round'
  const shirt=()=>{ctx.beginPath();ctx.moveTo(-5,-11);ctx.lineTo(-11,-9);ctx.lineTo(-15,-3);ctx.lineTo(-11,1);ctx.lineTo(-9,0);ctx.lineTo(-9,10);ctx.quadraticCurveTo(0,12,9,10);ctx.lineTo(9,0);ctx.lineTo(11,1);ctx.lineTo(15,-3);ctx.lineTo(11,-9);ctx.lineTo(5,-11);ctx.quadraticCurveTo(0,-8,-5,-11);ctx.closePath()}
  // Heavy ink outline, then the fabric with a lit shoulder and a shaded flank.
  shirt();ctx.strokeStyle='#05080f';ctx.lineWidth=3.6;ctx.stroke()
  ctx.fillStyle=dye;ctx.fill()
  ctx.save();shirt();ctx.clip()
  const cloth=ctx.createLinearGradient(-13,-11,13,11)
  cloth.addColorStop(0,'#ffffff66');cloth.addColorStop(.38,'#ffffff00');cloth.addColorStop(.62,'#00000000');cloth.addColorStop(1,'#00000070')
  ctx.fillStyle=cloth;ctx.fillRect(-16,-13,32,26)
  ctx.fillStyle=kit.trim;ctx.fillRect(-10,7.6,20,2.4)
  ctx.beginPath();ctx.moveTo(-15,-4);ctx.lineTo(-10,2);ctx.lineTo(-12,3);ctx.lineTo(-17,-3);ctx.fill()
  ctx.beginPath();ctx.moveTo(15,-4);ctx.lineTo(10,2);ctx.lineTo(12,3);ctx.lineTo(17,-3);ctx.fill()
  ctx.restore()
  shirt();ctx.strokeStyle=kit.trim;ctx.lineWidth=1.1;ctx.stroke()
  ctx.beginPath();ctx.moveTo(-4.5,-10.6);ctx.lineTo(0,-6.6);ctx.lineTo(4.5,-10.6);ctx.stroke()
  ctx.restore()
  if(sheet.shirts.size>=32)sheet.shirts.clear()
  sheet.shirts.set(kitKey,badge)
 }
 if(!digits){
  digits=document.createElement('canvas')
  digits.width=digits.height=96
  const type=digits.getContext('2d')
  type.translate(48,48);type.scale(4,4)
  type.font=`800 14.5px ${SPORT}`;type.textAlign='center';type.textBaseline='middle';type.lineJoin='round'
  type.strokeStyle=ink==='#fff'?'#05080f':'#ffffff';type.lineWidth=2.6;type.strokeText(number,0,.8,18)
  type.fillStyle=ink;type.fillText(number,0,.8,18)
  if(sheet.numbers.size>=224)sheet.numbers.clear()
  sheet.numbers.set(numberKey,digits)
 }
 return {badge,digits}
}
let reducedMotion
// A short history of the drawn ball. Only fast flights leave a trail, and any
// cut (replay, restart, change of ends or a stalled tab) starts it again.
const ballTrails=new WeakMap()
function drawTrail(ctx,canvas,x,y,flight){
 const t=performance.now()
 let trail=ballTrails.get(canvas)
 if(!trail)ballTrails.set(canvas,trail=[])
 const last=trail.at(-1)
 if(last&&(t-last.t>120||Math.hypot(x-last.x,y-last.y)>90))trail.length=0
 trail.push({x,y,t})
 while(trail.length>1&&(t-trail[0].t>220||trail.length>18))trail.shift()
 if(!flight||trail.length<3)return
 const tail=trail[0],length=Math.hypot(x-tail.x,y-tail.y)
 // Pitch units per second. Carries and short touches stay clean.
 if(length/Math.max(16,t-tail.t)*1000<230)return
 const shot=flight.kind==='shot'
 ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='lighter'
 // Outer flame first, then the white core.
 for(const [wide,rgb,alpha] of [[shot?17:12,shot?'255,116,30':'46,242,194',.42],[shot?8:6,shot?'255,201,60':'150,235,255',.72],[2.6,'255,255,255',.9]]){
  for(let i=1;i<trail.length;i++){
   const k=i/(trail.length-1)
   ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y)
   ctx.strokeStyle=`rgba(${rgb},${(k*alpha).toFixed(3)})`;ctx.lineWidth=1+k*wide;ctx.stroke()
  }
 }
 if(shot)for(let i=2;i<trail.length;i+=2){
  const n=hash(Math.floor(t/50)+i*31)
  ctx.fillStyle='#ffe59b';ctx.beginPath();ctx.arc(trail[i].x+n%17-8,trail[i].y+(n>>>6)%17-8,1.4,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
// Impact sparks for tackles and saves. One burst per new contact.
const sparks=new WeakMap()
function drawSparks(ctx,canvas,key,at,color){
 const t=performance.now()
 let state=sparks.get(canvas)
 if(!state)sparks.set(canvas,state={key:null,at:-1e9,list:[]})
 if(key&&key!==state.key&&at&&t-state.at>260){state.at=t;state.x=at.x;state.y=at.y;state.color=color;state.seed=hash(Math.round(at.x*7+at.y*13+t))}
 state.key=key
 const age=(t-state.at)/340
 if(age>=1)return
 ctx.save();ctx.translate(state.x,state.y);ctx.lineCap='round';ctx.globalAlpha=1-age*age
 if(age<.35){ctx.fillStyle='#fff';poly(ctx,Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,r=i%2?5:19*(1-age);return [Math.cos(a)*r,Math.sin(a)*r]}));ctx.fill()}
 for(let i=0;i<11;i++){
  const n=hash(state.seed+i*97),a=i*Math.PI*2/11+(n%60)/100,far=12+age*(26+n%22)
  ctx.strokeStyle=i%3?'#ffd75a':state.color;ctx.lineWidth=2.4*(1-age)+.6
  ctx.beginPath();ctx.moveTo(Math.cos(a)*far*.62,Math.sin(a)*far*.62);ctx.lineTo(Math.cos(a)*far,Math.sin(a)*far);ctx.stroke()
 }
 ctx.restore()
}
// The carrier stands on a pulsing ring in their club colour.
function possessionRing(ctx,x,y,color,radius,t,still){
 const pulse=still?0:Math.sin(t/150)
 const glow=ctx.createRadialGradient(x,y,radius*.6,x,y,radius*2.4)
 glow.addColorStop(0,'#ffffffb0');glow.addColorStop(.4,color);glow.addColorStop(1,'#ffffff00')
 ctx.save();ctx.globalAlpha=.5+pulse*.12;ctx.fillStyle=glow
 ctx.beginPath();ctx.arc(x,y,radius*2.4,0,Math.PI*2);ctx.fill()
 ctx.translate(x,y+2);ctx.globalAlpha=1;ctx.lineCap='round'
 const r=radius+6+pulse*1.8
 ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()
 ctx.rotate(still?0:t/380);ctx.strokeStyle=color;ctx.lineWidth=4
 for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,r+3.6,i*2.09,i*2.09+1);ctx.stroke()}
 ctx.restore()
}
export const AURA_STYLES={GOL:['#4fd8ff','#e8fbff'],ZAG:['#3ee68a','#eafff2'],MEI:['#9b5cff','#f0e6ff'],ATA:['#ff6a2b','#ffe08a']}
export const auraSector=pos=>pos==='GOL'?'GOL':['ZAG','LD','LE'].includes(pos)?'ZAG':['VOL','MC','MEI','ME','MD'].includes(pos)?'MEI':'ATA'
// Energy around the shirt while an Aura is active: lightning for keepers,
// a shield for defenders, a spiral for midfielders and flames for attackers.
function drawAura(ctx,x,y,sector,radius,t,still){
 const [color,core]=AURA_STYLES[sector]||AURA_STYLES.MEI
 const r=radius*1.75,spin=still?0:t/260,beat=still?0:Math.sin(t/90)
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round'
 const glow=ctx.createRadialGradient(0,0,radius*.5,0,0,r*1.9)
 glow.addColorStop(0,color+'cc');glow.addColorStop(1,color+'00')
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*1.9,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle=color;ctx.lineWidth=3.5
 for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,r+beat,spin+i*2.09,spin+i*2.09+1.25);ctx.stroke()}
 ctx.strokeStyle=core;ctx.lineWidth=1.8
 if(sector==='ATA'){
  ctx.fillStyle=color+'d0'
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9-spin*.6,tall=r+8+(hash(Math.floor(t/80)+i)%13)
   poly(ctx,[[Math.cos(a-.22)*r,Math.sin(a-.22)*r],[Math.cos(a+.1)*tall,Math.sin(a+.1)*tall],[Math.cos(a+.24)*r,Math.sin(a+.24)*r]]);ctx.fill()
  }
 }else if(sector==='GOL'){
  for(let i=0;i<5;i++){
   const n=hash(Math.floor(t/70)*7+i),a=i*1.256+(n%100)/100
   ctx.beginPath();ctx.moveTo(Math.cos(a)*radius,Math.sin(a)*radius)
   for(let j=1;j<=3;j++){const d=radius+j*7,b=a+((n>>>(j*5))%9-4)*.08;ctx.lineTo(Math.cos(b)*d,Math.sin(b)*d)}
   ctx.stroke()
  }
 }else if(sector==='ZAG'){
  ctx.rotate(spin*.35)
  for(const d of [r+5,r+11]){poly(ctx,Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*(d+beat*1.5),Math.sin(i*Math.PI/3)*(d+beat*1.5)]));ctx.stroke()}
 }else{
  for(let arm=0;arm<3;arm++){
   ctx.beginPath()
   for(let j=0;j<=12;j++){const a=spin*1.5+arm*2.09+j*.22,d=radius+j*1.8;j?ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d):ctx.moveTo(Math.cos(a)*d,Math.sin(a)*d)}
   ctx.stroke()
  }
 }
 ctx.restore()
}
export function drawRadar(canvas,m,c){if(!canvas)return;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;const w=canvas.width,h=canvas.height;ctx.setTransform(w/1000,0,0,h/550,0,0)
 const ground=c.ground||{club:'TERA',color:'#2e8b6a',trim:'#e8f4ff',style:0},away=c.kits[1].tint
 const arena=arenaFor(canvas,ground,away);m.pitchTexture=arena.base
 const quiet=document.documentElement.classList.contains('quiet-view')||!!canvas.closest?.('[data-quiet="true"]')||(reducedMotion??=matchMedia('(prefers-reduced-motion: reduce)')).matches
 if(quiet&&m.tv)m={...m,tv:{...m.tv,party:null,beat:0,replayZoom:false}}
 const party=m.tv?.party
 const reaction=!quiet&&!party&&m.tv?.reaction
 const celebration=party?Array.from(party.scorer||'').reduce((v,ch)=>(31*v+ch.charCodeAt(0))>>>0,0)%3:0
 const tempo=m.tv?.beat||0;

 ctx.save();
 if(m.tv?.replayZoom&&!party){
  const view=camera(canvas,m)
  ctx.translate(-view.x,-view.y);ctx.scale(view.zoom,view.zoom)
 }else replayCamera.delete(canvas)
 let positions=m.players;
 if(party){
  const t=clamp(party.progress*1.6,0,1),ease=t*t*(3-2*t);
  const scorer=c.specs.find(z=>z.i===party.side&&z.j===party.number),origin=scorer&&positions[scorer.id];
  if(origin){
   const decisive=party.level==='GOL DECISIVO',late=party.level==='EMPATE NO FIM',equal=party.level==='EMPATE'||late
   const x=equal?500:origin.x<500?135:865,y=equal?275:origin.y<275?135:415;
   const group=c.specs.filter(z=>z!==scorer&&z.i===party.side&&z.p.pos!=='GOL'&&positions[z.id])
    .sort((a,b)=>distance(a)-distance(b)).slice(0,decisive?9:late?6:equal?3:5);
   function distance(z){return Math.hypot(positions[z.id].x-x,positions[z.id].y-y)}
   positions={...positions};
   [scorer,...group].forEach((z,i)=>{
    const p=positions[z.id],angle=i*2*Math.PI/Math.max(1,group.length),k=clamp((party.progress-(i?.18+i*.035:0))*1.42,0,1),f=k*k*(3-2*k);
    positions[z.id]={x:p.x+f*(x+(i?(decisive?54:38)*Math.cos(angle):0)-p.x),y:p.y+f*(y+(i?(decisive?54:38)*Math.sin(angle):0)-p.y-Math.abs(Math.sin(24*k+party.progress*22+i))*6)};
   });
   const lead=positions[scorer.id]
   if(celebration===1)lead.y-=Math.max(0,Math.sin((party.progress-.42)*12))*17
   if(celebration===2)lead.x+=Math.sin(ease*Math.PI)*(x<500?34:-34)
   const zoom=1+ease*(decisive?1.36:late?1.16:equal?.68:1.05);
   ctx.translate(-clamp(sceneX(positions[scorer.id].x)*zoom-500,0,1000*(zoom-1)),-clamp(sceneY(positions[scorer.id].y)*zoom-275,0,550*(zoom-1)));
   ctx.scale(zoom,zoom);
  }
 }
 const clockNow=performance.now(),still=quiet||!!c.light
 // A dangerous attack sends one wave around the ground.
 const surge=surges.get(canvas),waveAge=surge?(clockNow-surge)/1600:2
 ctx.drawImage(arena.base,0,0,1000,550)
 drawCrowd(ctx,arena,clockNow,{still,jump:party&&!quiet?Math.min(1,party.progress*5):0,
  wave:waveAge<1?waveAge*1.3-.15:party&&!quiet?(party.progress*2.4)%1.3-.15:null})
 for(const [x,y] of LAMPS)ctx.drawImage(arena.lamp,x-60,y-60,120,120)
 if(!still)drawFlashes(ctx,clockNow,!!party||waveAge<1)
 ctx.save();ctx.translate(ARENA.x,ARENA.y);ctx.scale(ARENA.k,ARENA.k)
 drawNets(ctx,canvas,m.ball,clockNow,quiet,m.flight?.height||0,m.tv?.goal)
 // Use already visible poses. Replay traces stop at the current sample.
 if(!party&&(c.highlight||m.tv?.replayZoom)){
  const id=c.highlight||m.owner||m.flight?.kicker,p=m.players[id],actor=c.byId?.[id]
  const mirror=(m.tv?.half?m.tv.half===2:c.minute>(c.firstEnd??45))?-1:1
  if(actor&&p){
   const face=m.angles?.[id]?.head??(actor.i?Math.PI:0)
   const heading=Math.atan2(Math.sin(face),mirror*Math.cos(face))
   const half=.91+(actor.p.vis??actor.p.ovr??65)*.009
   ctx.save();ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.arc(p.x,p.y,170,heading-half,heading+half);ctx.closePath()
   ctx.fillStyle='#a8ffdc25';ctx.fill();ctx.strokeStyle='#adffdb88';ctx.lineWidth=1.4;ctx.stroke()
   if(m.tv?.replayZoom||m.owner===id||c.highlight){
    // A player can close a long lane before the ball arrives. Mark the
    // interception point, not the defender's feet. Only use the visible frame.
    const routes=[],cos=Math.cos(heading),sin=Math.sin(heading),limit=Math.cos(half)
    for(const z of c.specs){
     const q=m.players[z.id]
     if(z.i!==actor.i||z.id===id||!q)continue
     const dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy
     if(!d2||d2>=320*320)continue
     const d=Math.sqrt(d2)
     if((dx*cos+dy*sin)<d*limit)continue
     let gap=Infinity,cut
     for(const rival of c.specs){
      const v=m.players[rival.id]
      if(rival.i===actor.i||!v)continue
      const t=clamp(((v.x-p.x)*dx+(v.y-p.y)*dy)/d2,0,1)
      const x=p.x+t*dx,y=p.y+t*dy
      // Decimetres. Allow 180 ms to react to a 22 m/s pass.
      const reach=Math.max(0,t*d/220-.18)*(46+.35*(rival.p?.pace??65))
      const clear=Math.hypot(v.x-x,v.y-y)-reach
      if(clear<gap){gap=clear;cut={x,y}}
     }
     routes.push({q,gap,cut})
    }
    routes.sort((a,b)=>b.gap-a.gap)
    for(const r of routes.slice(0,3)){
     const risky=r.gap<12
     ctx.setLineDash(risky?[6,6]:[]);ctx.lineWidth=risky?2:3
     ctx.strokeStyle=risky?'#ffcf75':'#a2ffe8'
     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(r.q.x,r.q.y);ctx.stroke()
     if(risky){
      const {x,y}=r.cut
      ctx.setLineDash([]);ctx.lineWidth=3;ctx.beginPath()
      ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y-5);ctx.lineTo(x-5,y+5);ctx.stroke()
     }
    }
   }
   ctx.restore()
  }
  if(m.pathView){
   const {trace,from,to,progress}=m.pathView,X=x=>mirror===1?x:1000-x
   ctx.save();ctx.strokeStyle='#ffe39b';ctx.lineWidth=3;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(X(from.x),from.y);ctx.lineTo(X(to.x),to.y);ctx.stroke()
   ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(X(from.x),from.y)
   for(let j=1;j<=Math.floor(progress*12);j++)ctx.lineTo(X(trace[j][0]),trace[j][1])
   ctx.lineTo(m.ball.x,m.ball.y);ctx.strokeStyle='#9afbec';ctx.stroke();ctx.restore()
  }
 }

 if(party&&!quiet){
  ctx.save();ctx.scale(1/ARENA.k,1/ARENA.k);ctx.translate(-ARENA.x,-ARENA.y)
  const confetti=c.ground?.color||'#fcd34d'
  for(let i=0;i<76;i++){
   const t=(party.progress*1.4+i/76)%1
   ctx.fillStyle=i%2?'#fff':confetti
   ctx.globalAlpha=(1-t)*.85
   ctx.fillRect((i*191+Math.sin(t*12+i)*21)%1000,i%2?6+t*74:542-t*74,4,3+i%6)
  }
  ctx.restore()

  const scorer=c.specs.find(z=>z.i===party.side&&z.j===party.number)
  const p=scorer&&positions[scorer.id],t=clamp(party.progress*2,0,1)
  if(p&&t<1){
   ctx.save();ctx.globalAlpha=.8*(1-t);ctx.strokeStyle='#fff4ac';ctx.lineWidth=4
   ctx.beginPath();ctx.arc(p.x,p.y,22+120*t,0,Math.PI*2);ctx.stroke();ctx.restore()
  }
 }
 if(['Chuva','Garoa'].includes(ground.weather)){
  ctx.save();ctx.strokeStyle='#cae5ff66';ctx.lineWidth=1.2;ctx.beginPath()
  for(let i=0;i<(ground.weather==='Chuva'?(c.light?60:180):(c.light?24:65));i++){
   const y=(i*213+tempo*77)%550,x=(i*127+1100-y*.18)%1000
   ctx.moveTo(x,y);ctx.lineTo(x-3,y+13)
  }
  ctx.stroke();ctx.restore()
 }
 // Separate only the display positions. Preserve the actual contact and the carrier's foot.
 // Scratch points are separate from the timeline. Keep only the active roster.
 let buf=displayBuffers.get(canvas)
 if(!buf||buf.specs!==c.specs){
  buf={specs:c.specs,ids:[],dots:[],points:Object.create(null)}
  displayBuffers.set(canvas,buf)
 }
 const {ids,dots,points}=buf
 ids.length=dots.length=0
 for(const {id} of c.specs){
  const src=positions[id]
  if(!src){delete points[id];continue}
  const dot=points[id]??={x:0,y:0}
  dot.x=src.x;dot.y=src.y
  ids.push(id);dots.push(dot)
 }
 positions=points
 const smallPitch=(c.displayWidth||canvas.clientWidth)<520,gap=smallPitch?31:25
 for(let k=0;k<6;k++){
 let separated=false
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=dots[i],b=dots[j],dx=b.x-a.x,dy=b.y-a.y
  if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)continue
  const dist=Math.sqrt(dx*dx+dy*dy);if(dist>=gap-.02)continue
  const x=(gap-dist)*(dist?dx/dist:1),y=(gap-dist)*(dist?dy/dist:0)
  separated=true
  const share=m.owner===ids[i]?0:m.owner===ids[j]?1:.5
  if(share){a.x=clamp(a.x-x*share,16,984);a.y=clamp(a.y-y*share,16,534)}
  if(share<1){b.x=clamp(b.x+x*(1-share),16,984);b.y=clamp(b.y+y*(1-share),16,534)}
 }
 if(!separated)break
 }
 const circle=(x,y,r,fill,stroke,line=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}};
 const calm=quiet||c.light
 if(m.flight&&calm){const b=m.ball,dx=b.x-m.flight.from.x,dy=b.y-m.flight.from.y,len=Math.hypot(dx,dy);if(len>5){const f=Math.max(0,1-64/len);ctx.beginPath();ctx.setLineDash([7,8]);ctx.moveTo(m.flight.from.x+dx*f,m.flight.from.y+dy*f);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);}}
 if(c.selectable)canvas.targets=positions
 const auraId=c.aura&&positions[c.aura.id]?c.aura.id:null
 if(!party){
  const holder=m.owner&&c.byId?.[m.owner],at=holder&&positions[m.owner]
  if(at)possessionRing(ctx,at.x,at.y,c.kits[holder.i].tint,smallPitch?17:13.5,clockNow,calm)
  if(auraId)drawAura(ctx,positions[auraId].x,positions[auraId].y,c.aura.sector,smallPitch?17:13.5,clockNow,calm)
 }
 // Project the ball and its trail identically on the studio and spectator canvas.
 if(reaction?.exit&&!m.tv.goal){
  const {x,y,kind}=reaction.exit
  ctx.save();ctx.translate(m.tv.half===2?1000-x:x,y)
  ctx.globalAlpha=clamp((1-reaction.progress)*4,0,1)
  ctx.strokeStyle='#ffca56';ctx.lineWidth=4;ctx.lineCap='round'
  ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.stroke()
  ctx.beginPath()
  if(kind==='over'){ctx.moveTo(-8,-21);ctx.lineTo(0,-30);ctx.lineTo(8,-21)}
  else{const d=y<275?-1:1;ctx.moveTo(-6,d*21);ctx.lineTo(6,d*33);ctx.moveTo(6,d*21);ctx.lineTo(-6,d*33)}
  ctx.stroke();ctx.restore()
 }
 const ball=m.ball
 let lift=m.flight?.height||0
 if(m.flight?.kind==='shot'&&lift<24.4&&ball.y>230&&ball.y<320){
  const near=clamp((140-Math.abs((ball.x>500?975:25)-ball.x))/110,0,1)
  lift-=near*Math.max(0,lift-Math.max(0,ball.y-236))
 }
 if(!calm&&!party)drawTrail(ctx,canvas,ball.x,ball.y+(m.flight?.curve||0)-lift,m.flight)
 else ballTrails.delete(canvas)
 if(!calm&&!party){const x=m.ball.x,y=m.ball.y,glow=ctx.createRadialGradient(x,y,10,x,y,150);glow.addColorStop(0,'#eafff52e');glow.addColorStop(1,'#eafff500');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,150,0,Math.PI*2);ctx.fill()}
 let gait=strides.get(canvas)
 if(!gait||gait.size>48){gait=new Map();strides.set(canvas,gait)}
 const stamp=performance.now()
 let active=null;for(const z of c.specs){if(c.timeline&&!m.players[z.id])continue;const v=positions[z.id]||z.base;const selected=(c.highlight||m.owner||m.flight?.header?.player)===z.id,waiting=c.penalty&&z.p.pos!=='GOL'&&z.id!==c.penalty.player,r=waiting?9.5:smallPitch?18:15.5;ctx.beginPath();ctx.ellipse(v.x+3,v.y+6,r+1.5,r*.82,0,0,Math.PI*2);ctx.fillStyle='#02140c40';ctx.fill();ctx.beginPath();ctx.ellipse(v.x+2,v.y+4,r*.82,r*.66,0,0,Math.PI*2);ctx.fillStyle='#02140c4d';ctx.fill();if(!waiting){ctx.beginPath();ctx.ellipse(v.x,v.y+7,r+7,r*.86,0,0,Math.PI*2);ctx.strokeStyle=c.kits[z.i].tint;ctx.globalAlpha=.8;ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1}const kit=c.kits[z.i],keeper=z.p.pos==='GOL'
 const saluting=party&&z.i===party.side&&z.j===party.number
 const disappointed=reaction&&z.i===reaction.side&&z.j===reaction.number
 if(saluting||disappointed){
  const t=saluting?party.progress:reaction.progress
  const lift=saluting?clamp(t*6,0,1):Math.sin(Math.PI*t)
  ctx.save();ctx.translate(v.x,v.y);ctx.lineCap='round'
  for(const sign of [-1,1]){
   const raised=saluting&&celebration===1&&sign<0
   const reach=disappointed?6:celebration===0?27:raised?19:13
   const y=disappointed?-17:celebration===0?-3:raised?8:-24
   ctx.strokeStyle=kit.tint;ctx.lineWidth=6
   ctx.beginPath();ctx.moveTo(sign*7,0);ctx.lineTo(sign*19,y*lift*.45)
   ctx.lineTo(sign*reach,y*lift);ctx.stroke()
   circle(sign*reach,y*lift,3.7,'#ffd2a7','#192235')
  }
  ctx.restore()
 }
 const f=m.flight,u=f?.progress
 const jump=f?.jump?.ids?.includes(z.id)||f?.header?.player===z.id||f?.wall?.standing?.includes(z.id),dive=keeper&&f?.keeper===z.id,kick=!jump&&(f?.kind==='shot'||f?.kind==='pass'||f?.kind==='cross')&&u<.49&&f.kicker===z.id
 const slide=f?.wall?.low===z.id||f?.kind==='slide'&&f.kicker===z.id
 const moving=(jump||kick||dive||slide)&&Number.isFinite(u)
 const rising=m.rising?.id===z.id?m.rising.amount:0
 const angle=m.angles?.[z.id],mirror=(m.tv?.half?m.tv.half===2:c.minute>(c.firstEnd??45))?-1:1
 const step=gait.get(z.id)||{x:v.x,y:v.y,t:stamp,phase:z.j*.87,dir:z.i?Math.PI:0}
 const dx=v.x-step.x,dy=v.y-step.y,travel=Math.hypot(dx,dy)
 const running=!quiet&&!waiting&&!moving&&stamp-step.t<150&&travel>.08&&travel<24
 if(running){
  step.phase=(step.phase+travel*clamp(.176-(step.speed??105)*.00015,.137,.176))%(Math.PI*2)
  const turn=Math.atan2(dy,dx)-step.dir
  const maxTurn=clamp((stamp-step.t)*.018,.12,1.35)
  const arc=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-maxTurn,maxTurn)
  step.bank=(step.bank||0)*.6+arc*.4
  step.dir+=arc
 }else if(travel>=24)step.dir=angle?.run??(z.i?Math.PI:0)
 const paceNow=running?travel*1000/Math.max(6,stamp-step.t):0
 step.speed=(step.speed??paceNow)*.64+paceNow*.36
 step.x=v.x;step.y=v.y;step.t=stamp;gait.set(z.id,step)
 if(running&&(!c.light||selected||Math.abs(v.x-m.ball.x)<250)&&m.stride?.id!==z.id){
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(step.dir);ctx.lineCap='round'
  const pace=clamp(step.speed/105,.4,1)
  const swing=Math.sin(step.phase)
  const lean=clamp((paceNow-step.speed)/80,-1,1)
  if(!calm&&step.speed>62)for(let k=1;k<=3;k++){ctx.fillStyle='#d9ffc8';ctx.globalAlpha=.4/k;ctx.beginPath();ctx.arc(-r-k*6,Math.sin(step.phase*2+k*2)*4,3.4-k*.6,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
  ctx.translate(lean*1.7,(step.bank||0)*pace*3+Math.sin(2*step.phase)*pace*.68)
  for(let sign=-1;sign<=1;sign+=2){
   ctx.lineWidth=4.5;ctx.strokeStyle=kit.trim
   ctx.beginPath();ctx.moveTo(-2,sign*4);const lift=Math.max(0,-sign*Math.cos(step.phase))
   // The foot folds under the thigh on return, then extends to plant.
   const outside=clamp(-sign*(step.bank||0),-.6,.6)
   const toe=sign*swing*(7+8*pace+outside*4)-3-lift*(4+4*pace)-lean*2
   ctx.lineTo(sign*swing*7+lift*4,sign*(6+outside*3));ctx.lineTo(toe,sign*(6+lift*3));ctx.stroke()
   ctx.fillStyle=kit.ink;ctx.fillRect(toe-2,sign*(6+lift*3)-2,6,4)
   ctx.lineWidth=3.5;ctx.strokeStyle=kit.ink
   ctx.beginPath();ctx.moveTo(0,sign*7);ctx.lineTo(-sign*swing*(3+4*pace)-3,sign*12);ctx.lineTo(-sign*swing*(6+6*pace)+2,sign*(14-3*pace));ctx.stroke()
  }
  ctx.restore()
 }
 if(m.stride?.id===z.id&&!waiting){
  const stride=m.stride,dir=angle?.run??(z.i?Math.PI:0)
  ctx.save();ctx.translate(v.x,v.y)
  ctx.rotate(stride.reach?Math.atan2(m.ball.y-v.y,m.ball.x-v.x):Math.atan2(Math.sin(dir),mirror*Math.cos(dir)))
  ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle=kit.trim
  for(const sign of [-1,1]){
   const phase=(sign>0?stride.left:stride.right)||0
   ctx.beginPath();ctx.moveTo(0,sign*4);ctx.lineTo(r+2+phase*5+(sign>0?(stride.reach||0)*8:0),sign*5);ctx.stroke()
  }
  ctx.restore()
 }
 if(!running&&!moving&&angle&&!waiting){
  const limb=(a,len,width,ink)=>{
   ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(v.x+mirror*Math.cos(a)*len,v.y+Math.sin(a)*len)
   ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
  }
  ctx.save();ctx.lineCap='round'
  for(const sign of [-1,1])limb(angle.torso+sign*Math.PI/2,r+1.7,4,kit.trim)
  limb(angle.head,r+2,3,'#ffe0af')
  ctx.restore()
 }
 if(rising&&!moving){
  const brace=clamp(rising,0,1)
  ctx.save();ctx.translate(v.x,v.y);ctx.lineCap='round';ctx.strokeStyle=kit.keeper;ctx.lineWidth=5
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(7,9);ctx.lineTo(8+9*brace,12);ctx.stroke()
  circle(8+9*brace,12,3.5,'white','#132137');ctx.restore()
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(rising*.92);ctx.scale(1+rising*.62,1-rising*.31);ctx.translate(-v.x,-v.y)
 }
 if(moving){
  const stretch=f?.jump?.ids?.includes(z.id)?f.jump.lift:f?.header?.player===z.id?Math.max(0,1-u*3):f?.wall?.low===z.id?1:f?.wall?.standing?.includes(z.id)?Math.sin(Math.PI*Math.max(0,Math.min(1,(u-.06)/.53))):slide?Math.sin(Math.PI*u*.73):Math.sin(Math.PI*(dive?u*.78:Math.min(1,u*1.5)))
  const plan=dive&&f.save?.wristPlan
  const aim=plan?0:Math.atan2(m.ball.y-v.y,m.ball.x-v.x)
  ctx.save();ctx.translate(v.x,v.y-(jump?12*stretch:0));ctx.rotate(aim)
  ctx.lineCap='round'
  const limb=(x,y,jx,jy,ex,ey,ink)=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(jx,jy);ctx.lineTo(ex,ey)
   ctx.lineWidth=6;ctx.strokeStyle=ink;ctx.stroke();circle(ex,ey,3.8,dive?'#fff':kit.trim,'#132137')
  }
  for(const sign of [-1,1]){
   if(plan){
    const hand=plan.hands?.[sign===-1?0:1]||plan
    const phase=clamp(((f.elapsed??u*(plan.duration||800))-hand.begin)/hand.reachMs,0,1)
    const t=phase*phase*(3-2*phase)
    const reach=mirror*hand.push*(.22+.78*t)
    const y=sign*6+hand.shift*t
    limb(0,sign*7,reach*.5,sign*13+hand.shift*t*.5,reach,y,kit.keeper)
    continue
   }
   const part=f.save?.part
   const reach=dive?(part==='corpo'?7:part==='pés'?5:part==='ponta dos dedos'?(sign>0?30:12):part==='alta'?26:f.save?.style==='espalmada'?25:21)*stretch:4
   limb(0,sign*7,reach*.5-3,sign*14,reach+3,sign*(18+(jump?5:-10)*stretch),keeper?kit.keeper:kit.tint)
  }
  if(slide||dive){
   const reach=(slide||f?.save?.part==='pés'?25:-19)*stretch
   limb(0,4,reach*.5,8,reach,5,kit.ink)
   limb(-2,-5,-12,-13,-18,-6,kit.ink)
  }
  if(kick){
   // A locked ankle drives a shot. A pass opens the hip and presents the instep.
   const shot=f.kind==='shot',cross=f.kind==='cross'
   const t=clamp(u/.49,0,1),swing=Math.sin(Math.PI*Math.sqrt(t)),plant=1-t*t
   const placed=f.technique==='colocada',acrobatic=['voleio','bicicleta'].includes(f.technique)
   const angle=(shot?2.38:1.84)-(acrobatic?3.7:placed?2.4:shot?2.93:cross?2.32:1.8)*swing
   const knee=6+7*swing,side=shot?6:9
   limb(2,5,knee,side,knee+13*Math.cos(angle),side+11*Math.sin(angle),kit.ink)
   limb(-3,-4,-2,-9,-6+plant*9,-11,kit.ink)
   limb(0,-6,-6,-12,-12*swing,-12-6*plant,kit.trim)
  }
  if(jump){
   for(const side of [-1,1])limb(-2,side*4,3,side*9,-8-6*stretch,side*10,kit.ink)
   circle(11+stretch*3,0,6,kit.trim,'#0b1425')
  }
  const lean=dive?({corpo:.12,'pés':.49,alta:.7,'ponta dos dedos':1.36}[f.save?.part]??1.08):
   f.technique==='bicicleta'?-2.45:f.technique==='voleio'?-.95:f.technique==='colocada'?-.21:-.38
  ctx.rotate(-aim);ctx.rotate((slide?1.2:jump?.18:lean)*stretch);ctx.translate(-v.x,-v.y)
 }
 const dye=keeper?kit.keeper:kit.tint,ink=keeper?kit.keeperInk:kit.ink
 const number=String(z.number??z.p?.number??z.j+1)
 if(waiting){
  circle(v.x,v.y,r,dye,kit.trim,1.8)
  ctx.fillStyle=ink;ctx.font='900 8px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(number,v.x,v.y+.6,1.52*r)
 }else{
  const orientation=running?step.dir:Number.isFinite(angle?.torso)?Math.atan2(Math.sin(angle.torso),mirror*Math.cos(angle.torso)):step.dir
  const {badge,digits}=shirtSprite(canvas,dye,kit,ink,number)
  const size=3*r
  const turn=orientation-(step.torso??orientation)
  step.torso=orientation-clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-Math.PI,Math.PI)*(running?.36:0)
  ctx.save()
  ctx.translate(v.x,v.y)
  ctx.rotate(step.torso)
  ctx.drawImage(badge,-size/2,-size/2,size,size)
  ctx.restore()
  ctx.drawImage(digits,v.x-r,v.y-r,2*r,2*r)
  {
   const head=angle?.head,dir=Number.isFinite(head)?Math.atan2(Math.sin(head),mirror*Math.cos(head)):step.dir
   const length=r+(jump?3:dive?1:0)
   const hx=v.x+Math.cos(dir)*length,hy=v.y+Math.sin(dir)*length
   circle(hx,hy,4.35,'#edbf91','#172031',1.3)
   circle(hx-Math.cos(dir)*1.7,hy-Math.sin(dir)*1.7,3.5,'#302521')
  }
 }
 if(selected){ctx.beginPath();ctx.arc(v.x,v.y,16,0,Math.PI*2);ctx.strokeStyle='#fef08a';ctx.lineWidth=2.6;ctx.stroke();active={z,v};}if(moving||rising)ctx.restore()}
 if(m.contact){for(const id of [m.contact.victim,m.contact.opponent]){const p=positions[id];if(p&&c.byId[id]){ctx.beginPath();ctx.arc(p.x,p.y,17,0,Math.PI*2);ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.stroke();}}}
 if(active&&!party){const compact=smallPitch;
 const touch=c.highlight?null:m.flight?.header;
 const name=(touch?(touch.outcome==='clearance'?'CORTE · ':'CABEÇADA · '):'')+active.z.p.name;
 ctx.font=compact?'bold 26px system-ui, sans-serif':'bold 16px system-ui, sans-serif';
 const radius=Math.min(220,ctx.measureText(name).width/2)+6;
 const nameX=clamp(active.v.x,radius,1000-radius)
 const aerial=!!touch||m.flight?.jump?.ids?.includes(active.z.id)
 const nameY=labelY(canvas,active.z.id,nameX,active.v.y,radius,aerial?(compact?66:54):(compact?36:28),compact,positions,ids,m)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.fillStyle='#03182deb';ctx.fillRect(nameX-radius,nameY-(compact?16:12),radius*2,compact?32:24)
 ctx.fillStyle=c.kits[active.z.i].trim;ctx.fillRect(nameX-radius,nameY-(compact?16:12),3,compact?32:24);ctx.fillStyle='#fff';ctx.fillText(name,nameX,nameY,440);}
 ctx.save();ctx.translate(ball.x,ball.y+(m.flight?.curve||0));ctx.beginPath();ctx.ellipse(0,7,8,3.5,0,0,Math.PI*2);ctx.fillStyle='#00000050';ctx.fill();ctx.translate(0,-lift);ctx.scale(1+lift/85,1+lift/85);ctx.rotate(m.rotation*Math.PI/180);if(['Chuva','Garoa'].includes(c.ground?.weather)){circle(0,0,11,'#07162a','#ffef6a',2)}circle(0,0,8,'#f8fafc','#17221c',.9);ctx.fillStyle='#20252b';ctx.beginPath();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;const x=Math.cos(t)*3.2,y=Math.sin(t)*3.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;ctx.save();ctx.rotate(t);ctx.beginPath();ctx.moveTo(5.2,-1.8);ctx.lineTo(7.7,-1.3);ctx.lineTo(7.7,1.3);ctx.lineTo(5.2,1.8);ctx.lineTo(4.4,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();
 if(!calm&&!party){
  const hit=m.contact?'c'+m.contact.victim+'/'+m.contact.opponent:null
  const keeper=m.flight?.kind==='shot'&&positions[m.flight.keeper]
  const saved=keeper&&Math.hypot(keeper.x-ball.x,keeper.y-ball.y)<26?'s'+m.flight.keeper:null
  drawSparks(ctx,canvas,saved||hit,saved?ball:hit&&positions[m.contact.victim],saved?'#4fd8ff':'#ff3b52')
 }
 ctx.restore();ctx.restore();
 // Onde há um placar fora do campo (c.boardClock), o mini placar do campo seria repetido.
 if(c.ground&&c.bug!==false&&!c.boardClock)drawScorebug(ctx,ground,c.kits,m.tv?.score||[0,0],m.tv?.away)
}
// Ask for a crowd wave on the next frames of this pitch.
const surges=new WeakMap()
export function crowdSurge(canvas){if(canvas)surges.set(canvas,performance.now())}

// Only action locations are counted. Each column of pressure covers five minutes.
export function drawTrends(canvas,{heat,pressure}){
 const c=canvas.getContext('2d'),colors=['#62ead0','#ffc876']
 c.fillStyle='#0a192b';c.fillRect(0,0,600,310)
 c.font='bold 20px system-ui'
 const peak=Math.max(1,...heat.flat()),scale=Math.max(1,...pressure.flat())
 const summary=[]
 heat.forEach((cells,i)=>{
  const x=14+294*i,team=i?'Visitante ←':'Mandante →'
  c.fillStyle=colors[i];c.fillText(team,x,28)
  for(let j=0;j<cells.length;j++){
   c.globalAlpha=.07+.9*cells[j]/peak
   c.fillRect(x+j%8*35,41+Math.floor(j/8)*26,34,25)
  }
  c.globalAlpha=1;c.strokeStyle='#ffffff70';c.strokeRect(x,41,280,130)
  c.strokeRect(x,73,40,66);c.strokeRect(x+240,73,40,66)
  c.beginPath();c.arc(x+140,106,22,0,2*Math.PI);c.moveTo(x+140,41);c.lineTo(x+140,171);c.stroke()
  const width=570/pressure.length
  pressure.forEach((pair,j)=>c.fillRect(15+j*width,244,width-3,(i?1:-1)*42*pair[i]/scale))
  summary.push(team+' · '+cells.reduce((a,b)=>a+b,0)+' ações, '+pressure.reduce((a,b)=>a+b[i],0)+' no terço final')
 })
 c.fillStyle='#d4e4f4';c.font='17px system-ui';c.fillText('Pressão por 5 min  ·  ações no terço final',14,195)
 c.fillRect(14,244,570,1);c.fillText('0′',14,305);c.fillText('45′',14+570*9/pressure.length,305);c.fillText(pressure.length>18?'90+′':'90′',544,305)
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',summary.join('. '))
 canvas.style.width='100%';canvas.style.borderRadius='12px'
}

// Mapas em SVG para a aba Estatísticas: nítidos em qualquer tamanho de tela.
export function actionMap(cells,peak){
 const zones=cells.map((n,i)=>+n?`<rect x="${i%8*40+1}" y="${Math.floor(i/8)*40+1}" width="38" height="38" fill="currentColor" opacity="${(.14+.8*n/peak).toFixed(2)}"/>`:'').join('')
 return `<svg viewBox="-2 -2 324 204" role="img" aria-label="${cells.reduce((a,b)=>a+ +b,0)} ações no mapa">${zones}<path fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.5" d="M0 0H320V200H0ZM160 0V200M0 50H48V150H0M320 50H272V150H320M188 100a28 28 0 1 1-56 0 28 28 0 0 1 56 0"/></svg>`
}
export function pressureMap(pressure){
 const step=600/pressure.length,peak=Math.max(1,...pressure.flat())
 const bars=pressure.map((pair,j)=>pair.map((n,i)=>+n?`<rect class="side-${i}" x="${(j*step+2).toFixed(1)}" width="${(step-4).toFixed(1)}" y="${i?61:59-54*n/peak}" height="${54*n/peak}"/>`:'').join('')).join('')
 return `<svg viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label="Ações no terço final a cada cinco minutos">${bars}<path stroke="#fff" stroke-opacity=".42" d="M0 60H600"/></svg>`
}
// Mini-pitches use the radar's fixed coordinates, with the home side on the left.
function miniPitch(canvas){
 const c=canvas.getContext('2d')
 c.fillStyle='#0e443e';c.fillRect(0,0,1000,550)
 c.lineWidth=3;c.strokeStyle='#c3ffed88'
 c.strokeRect(25,25,950,500);c.strokeRect(25,140,160,270);c.strokeRect(815,140,160,270)
 c.beginPath();c.moveTo(500,25);c.lineTo(500,525);c.stroke()
 c.beginPath();c.arc(500,275,70,0,2*Math.PI);c.stroke()
 return c
}
export function zoneMap(canvas,cells,sharedPeak=0){
 const c=miniPitch(canvas),peak=Math.max(1,sharedPeak,...cells)
 cells.forEach((n,i)=>{
  if(!n)return
  const x=62.5+125*(i%8),y=55+110*Math.floor(i/8)
  const g=c.createRadialGradient(x,y,4,x,y,122)
  g.addColorStop(0,n/peak>.6?'#ff9b44':'#fbea62');g.addColorStop(1,'#c4f15f00')
  c.globalAlpha=Math.sqrt(n/peak);c.fillStyle=g;c.fillRect(x-122,y-122,244,244)
 })
 c.globalAlpha=1
 canvas.setAttribute('aria-label','Mapa de ocupação com '+cells.reduce((a,b)=>a+b,0)+' amostras')
}
export function goalPath(canvas,clip,frame=null){
 const meta=clip
 if(typeof meta?.data==='string'){
  let bytes
  try{bytes=atob(meta.data)}catch{return}
  if(bytes.length!==26*46)return
  clip=Array.from({length:26},(_,k)=>Array.from({length:46},(_,j)=>(bytes.charCodeAt(k*46+j)-1)*(j%2?2.25:4)))
 }
 if(!Array.isArray(clip)||!clip.length)return
 const start=performance.now()
 let job
 function draw(now){
  if(!canvas.isConnected)return
  const c=miniPitch(canvas)
  const p=frame??Math.max(0,Math.min(1,(now-start)/3200))*(clip.length-1)
  const i=Math.floor(p),a=clip[i],b=clip[i+1]||a
  const point=j=>a[j]+(b[j]-a[j])*(p-i)
  c.beginPath()
  for(let k=0;k<=i;k++)c.lineTo(clip[k][0],clip[k][1])
  c.lineTo(point(0),point(1));c.strokeStyle='#ffc453';c.lineWidth=6;c.stroke()
  const dots=meta.data?Array.from({length:22},(_,k)=>[2+k*2,k===meta.player?'#66f1cf':k===meta.keeper?'#ff759c':k<11?'#70c6ff':'#ff9949']):[[2,'#66f1cf'],[4,'#ff759c']]
  for(const [j,color] of [...dots,[0,'white']]){
   if(a[j]<0||b[j]<0)continue
   c.fillStyle=color;c.beginPath();c.arc(point(j),point(j+1),j?(color==="#ff759c"||color==="#66f1cf"?16:12):9,0,Math.PI*2);c.fill()
   c.strokeStyle='#061c30';c.lineWidth=3;c.stroke()
  }
  if(frame==null&&i<clip.length-1)job=requestAnimationFrame(draw)
 }
 if(frame!=null||document.documentElement.classList.contains('quiet-view')||(reducedMotion??=matchMedia('(prefers-reduced-motion: reduce)')).matches)draw(start+3200)
 else job=requestAnimationFrame(draw)
 return ()=>cancelAnimationFrame(job)
}

// Two nearest outlets in the next line, using the same slot coordinates on both screens.
export function formationLinks(slots){
 return slots.flatMap(a=>slots.filter(b=>b.wave===a.wave+1&&b.cy<a.cy)
  .map(b=>({b,d:Math.hypot(a.cx-b.cx,(a.cy-b.cy)*1.25)}))
  .sort((x,y)=>x.d-y.d).slice(0,2)
  .map(({b})=>'M'+a.cx+' '+a.cy+'L'+b.cx+' '+b.cy)).join(' ')
}

// The order comes from the tactical slots. A winger can play in a line of three behind a lone striker.
export function openingRows(formation){
 const counts=String(formation).split(' ')[0].split('-').map(Number)
 const lines=counts.length>=3&&counts.every(n=>Number.isInteger(n)&&n>0)&&counts.reduce((n,v)=>n+v,0)===10?counts:[4,3,3]
 const sizes=[1,...lines]
 const labels=sizes.map((n,i)=>i===0?'Goleiro':i===1?'Defesa':i===lines.length?'Ataque':lines.length===3?'Meio':i===2?'Base do meio':'Meio ofensivo')
 return {labels,waves:sizes.flatMap((n,i)=>Array(n).fill(i))}
}

// Keep the enlarged edition outside clipped pitch and broadcast containers.
export function inspectCard(element){
 const source=element.querySelector('.player-foil')
 if(!source)return
 const dialog=document.createElement('dialog'),close=document.createElement('button')
 dialog.className='foil-zoom'
 dialog.setAttribute('aria-label',element.title||source.textContent)
 close.type='button';close.textContent='Fechar carta'
 close.onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>dialog.remove()
 dialog.append(source.cloneNode(true),close)
 document.body.append(dialog);dialog.showModal()
}

// Keep a compact side view during play so that the pitch remains visible.
export function tacticalStrip(formation){
 const strip=document.createElement('span')
 strip.className='tactical-strip';strip.setAttribute('aria-label',formation)
 const {waves,labels}=openingRows(formation)
 labels.forEach((_,i)=>{
  const column=document.createElement('i')
  column.style.animationDelay=i*125+'ms'
  for(const wave of waves)if(wave===i)column.append(document.createElement('u'))
  strip.append(column)
 })
 return strip
}

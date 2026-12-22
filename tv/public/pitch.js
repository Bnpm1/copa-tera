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
function stadiumPitch(p,ground){
 const {color,trim,style}=ground;
 // Roof shadows and light pools are baked into each stadium texture.
 p.save()
 p.beginPath();p.rect(25,20,950,510);p.clip()
 // Different mowing patterns are drawn once in the stadium texture.
 const cuts={LIM:[0,62],KMK:[45,85],MBJ:[-32,75],REU:[90,52],CFC:[23,58],PAR:[-45,88],
  JRF:[65,76],MLB:[0,112],XPP:[-21,50],IJU:[90,94],GDF:[-63,69],SLF:[37,104],TTS:[15,92]}
 const [tilt,pitch]=cuts[ground.club]||[0,84]
 p.save();p.translate(500,275);p.rotate(tilt*Math.PI/180)
 for(let j=-14;j<14;j++){
  p.fillStyle=j%2?'#d7ffbd12':'#002b291c'
  p.fillRect(j*pitch,-610,pitch,1220)
 }
 p.restore()
 // Roof bays, overhang, projection, arch and floodlight positions.
 const roofs={
  LIM:[7,64,34,22,[160,500,840]],KMK:[12,87,-24,0,[100,900]],
  MBJ:[5,110,48,-26,[225,775]],REU:[10,55,-55,14,[90,355,645,910]],
  CFC:[4,104,26,36,[125,875]],PAR:[8,70,-18,49,[210,500,790]],
  JRF:[14,97,54,-12,[80,920]],MLB:[3,72,14,0,[190,810]],
  XPP:[6,92,-47,39,[100,370,630,900]],IJU:[11,116,30,-32,[250,750]],
  GDF:[9,80,65,17,[120,500,880]],SLF:[15,58,-36,32,[285,715]],
  TTS:[5,90,76,42,[110,320,680,890]]
 }
 const [bays,depth,slant,arch,lights]=roofs[ground.club]||[8,75,51,12,[105,895]]
 const bay=950/bays
 p.fillStyle=ground.night?'#0615261c':'#051e2d38'
 for(let i=-1;i<=bays;i++){
  const x=25+i*bay
  p.beginPath();p.moveTo(x,20);p.lineTo(x+bay-2,20)
  p.lineTo(x+bay+slant-2,depth)
  p.quadraticCurveTo(x+bay*.5+slant,depth+arch,x+slant,depth)
  p.closePath();p.fill()
 }
 for(const x of lights){
  const y=style%2?60:490
  const light=p.createRadialGradient(x,y,4,x,y,380)
  light.addColorStop(0,'#fffce825');light.addColorStop(1,'#fffce800')
  p.fillStyle=light;p.fillRect(25,20,950,510)
 }
 p.restore()
 // The club's crest colours run through the centre seal and both end stands.
 p.save()
 p.globalAlpha=.14;p.translate(500,275);p.rotate((style%8)*Math.PI/12)
 p.strokeStyle=trim;p.lineWidth=4
 const sides=5+style%4
 p.beginPath()
 for(let j=0;j<sides;j++)p.lineTo(Math.cos(j*2*Math.PI/sides)*52,Math.sin(j*2*Math.PI/sides)*52)
 p.closePath();p.stroke()
 p.fillStyle=color
 for(let j=-2;j<=2;j++)p.fillRect(j*14-5,-22,10,44)
 p.restore()
 // Supporters and banners are baked into the ground, independent of simulation time.
 for(const y of [0,530]){
  p.fillStyle='#101b28';p.fillRect(0,y,1000,20)
  for(let row=0;row<3;row++)for(let i=0;i<165;i++){
   const n=(i*37+row*67+style*19+y)%103
   if(n>(ground.occupancy??88))continue
   p.fillStyle=n%7<3?color:n%7<6?trim:'#c6cfdd'
   p.fillRect(i*6+(row%2)*3,y+row*6+1,4,4)
  }
  for(let i=0;i<4;i++){
   const x=42+239*i
   p.fillStyle=i%2?color:trim;p.fillRect(x,y+3,173,14)
   p.fillStyle=i%2?trim:color
   for(let j=0;j<8;j++)p.fillRect(x+j*22+6,y+3,7,14)
  }
 }
 // Banners and a supporters' mosaic use only stadium identity, never gameplay RNG.
 for(const y of [1,531]){
  const title=(y===1?ground.name:ground.stand||ground.chant||ground.name)||''
  if(!title)continue
  p.fillStyle='#071421';p.fillRect(375,y,250,18)
  p.fillStyle=color;p.fillRect(375,y,12,18);p.fillRect(613,y,12,18)
  p.fillStyle='#fff';p.textAlign='center';p.textBaseline='middle';p.font='bold 12px system-ui'
  p.fillText(title.toLocaleUpperCase('pt-BR'),500,y+9,212)
  for(const x of [215,785]){
   for(let j=-8;j<=8;j++){
    p.fillStyle=(j+style)%3===0?trim:color
    p.fillRect(x+j*5,y+2+Math.abs(j)%4,4,12)
   }
  }
 }
 for(const x of [0,980])for(let i=0;i<44;i++){
  if(i>=18&&i<=25)continue
  p.fillStyle=(i+style)%6<3?color:trim
  p.fillRect(x,12*i+12,20,10)
 }
 p.save();p.beginPath();p.rect(25,20,950,510);p.clip();p.fillStyle='#e5ffea0c';
 if(style%4===0){for(let r=65;r<610;r+=110){p.beginPath();p.arc(500,275,r,0,Math.PI*2);p.lineWidth=52;p.strokeStyle='#e5ffea0c';p.stroke();}}
 else if(style%4===1){for(let j=0;j<8;j+=2)p.fillRect(0,j*69,1000,69);}
 else if(style%4===2){p.save();p.rotate(-.38);for(let x=-400;x<1150;x+=130)p.fillRect(x,0,65,1000);p.restore();}
 else for(let y=0;y<6;y++)for(let x=y%2;x<10;x+=2)p.fillRect(20+x*96,18+y*86,96,86);
 for(const x of [0,1000])for(const y of [0,550]){
  const light=p.createRadialGradient(x,y,5,x,y,315);
  light.addColorStop(0,'#f4ffcf42');light.addColorStop(1,'#fff0');
  p.fillStyle=light;p.fillRect(0,0,1000,550);
 }
 if(ground.weather){
  p.fillStyle=ground.night?'#04153d42':ground.weather==='Céu aberto'?'#ffe78517':'#4755692a'
  p.fillRect(0,0,1000,550)
  if(ground.night)for(const x of [70,930])for(const y of [25,525]){
   const lamp=p.createRadialGradient(x,y,0,x,y,215)
   lamp.addColorStop(0,'#e0f2ff66');lamp.addColorStop(1,'#e0f2ff00')
   p.fillStyle=lamp;p.fillRect(0,0,1000,550)
  }
 }
 p.restore();
 for(const x of [0,979])for(const y of [0,320]){
  p.fillStyle='#081628';p.fillRect(x,y,21,230);
  for(let i=0;i<4;i++)for(let j=0;j<45;j++){
   p.fillStyle=[color,trim,'#e6eeff','#29384b'][(i*7+j*11+Math.floor(j/7))%4];p.fillRect(x+5*i,y+5*j,3,3)
  }
 }
 for(const y of [0,534]){p.fillStyle='#071428';p.fillRect(0,y,1000,16);
 const block=6+style%7;
 for(let i=0;i<200;i++){
  const sector=Math.floor(i/block);
  if(i%block===0)continue;
  for(let j=0;j<3;j++){
   const band=(sector+(style%3===0?j:0)+(y?1:0))%2;
   p.fillStyle=(i*7+j*11+style)%9===0?'#f0f6ff':band?color:trim;
   p.fillRect(i*5,y+j*5,4,3);
  }
 }
 p.fillStyle=color;p.fillRect(0,y?531:16,1000,3);}
}

const strides=new WeakMap(),labelPlacement=new WeakMap(),replayCamera=new WeakMap()
function camera(canvas,m){
 const t=performance.now(),prev=replayCamera.get(canvas)
 const mix=prev?1-Math.exp(-clamp(t-prev.t,0,120)/117):1
 const target=m.flight?.kind==='shot'?1.49:1.24
 const zoom=prev?prev.zoom+(target-prev.zoom)*mix:1.14
 const path=m.flight?.from
 const ahead=path?clamp((m.ball.x-path.x)*.46,-78,78):0
 const leadY=path?clamp((m.ball.y-path.y)*.32,-42,42):0
 const toX=clamp((m.ball.x+ahead)*zoom-500,0,1000*(zoom-1))
 const toY=clamp((m.ball.y+leadY)*zoom-275,0,550*(zoom-1))
 const x=clamp(prev?prev.x+(toX-prev.x)*mix:toX,0,1000*(zoom-1))
 const y=clamp(prev?prev.y+(toY-prev.y)*mix:toY,0,550*(zoom-1))
 const view={x,y,zoom,t}
 // Cut cleanly when seeking to a different replay.
 if(m.ball.x*zoom-x<22||m.ball.x*zoom-x>978||m.ball.y*zoom-y<18||m.ball.y*zoom-y>532){view.x=toX;view.y=toY}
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
const stadiumTextures=new WeakMap(),shirtSheets=new WeakMap(),displayBuffers=new WeakMap()
function shirtSprite(canvas,dye,kit,ink,number){
 let sheet=shirtSheets.get(canvas)
 if(!sheet){sheet={shirts:new Map(),numbers:new Map()};shirtSheets.set(canvas,sheet)}
 // The shirt rotates independently of the number. Reuse each texture across
 // the lineup, including players sharing a number color on opposing teams.
 const kitKey=dye+'|'+kit.trim,numberKey=ink+'|'+number
 let badge=sheet.shirts.get(kitKey),digits=sheet.numbers.get(numberKey)
 if(!badge){
  badge=document.createElement('canvas')
  badge.width=badge.height=72
  const ctx=badge.getContext('2d')
  ctx.translate(36,36);ctx.scale(2,2)
  ctx.save();ctx.rotate(Math.PI/2)
   ctx.fillStyle='#04142480';ctx.fillRect(-9,8,18,6)
   ctx.fillStyle=dye;ctx.strokeStyle=kit.trim;ctx.lineWidth=1.5;ctx.lineJoin='round'
   ctx.beginPath();ctx.moveTo(-5,-11);ctx.lineTo(-11,-9);ctx.lineTo(-15,-3);ctx.lineTo(-11,1);ctx.lineTo(-9,0);ctx.lineTo(-9,10);ctx.lineTo(9,10);ctx.lineTo(9,0);ctx.lineTo(11,1);ctx.lineTo(15,-3);ctx.lineTo(11,-9);ctx.lineTo(5,-11);ctx.closePath();ctx.fill();ctx.stroke()
   ctx.fillStyle=kit.trim;ctx.fillRect(-8,8,16,2)
   ctx.beginPath();ctx.moveTo(-4,-11);ctx.lineTo(0,-7);ctx.lineTo(4,-11);ctx.stroke()
  ctx.fillStyle='#ffffff1c';ctx.fillRect(-8,-7,6,14)
  ctx.fillStyle='#09142633';ctx.fillRect(5,-7,3,14)
  ctx.restore()
  if(sheet.shirts.size>=32)sheet.shirts.clear()
  sheet.shirts.set(kitKey,badge)
 }
 if(!digits){
  digits=document.createElement('canvas')
  digits.width=digits.height=48
  const type=digits.getContext('2d')
  type.translate(24,24);type.scale(2,2)
  type.fillStyle=ink;type.font='900 12.48px system-ui';type.textAlign='center';type.textBaseline='middle'
  type.fillText(number,0,.6,18.24)
  if(sheet.numbers.size>=224)sheet.numbers.clear()
  sheet.numbers.set(numberKey,digits)
 }
 return {badge,digits}
}
let reducedMotion
// A short history of the drawn ball. Only fast flights leave a trail, and any
// cut (replay, restart, change of ends or a stalled tab) starts it again.
const ballTrails=new WeakMap()
function drawTrail(ctx,canvas,x,y,flying){
 const t=performance.now()
 let trail=ballTrails.get(canvas)
 if(!trail)ballTrails.set(canvas,trail=[])
 const last=trail.at(-1)
 if(last&&(t-last.t>120||Math.hypot(x-last.x,y-last.y)>90))trail.length=0
 trail.push({x,y,t})
 while(trail.length>1&&(t-trail[0].t>150||trail.length>12))trail.shift()
 if(!flying||trail.length<3)return
 const tail=trail[0],length=Math.hypot(x-tail.x,y-tail.y)
 // Pitch units per second. Carries and short touches stay clean.
 if(length/Math.max(16,t-tail.t)*1000<230)return
 ctx.save();ctx.lineCap='butt'
 for(let i=1;i<trail.length;i++){
  const k=i/(trail.length-1)
  ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y)
  ctx.strokeStyle='rgba(255,244,190,'+(k*.6).toFixed(3)+')';ctx.lineWidth=2+k*7;ctx.stroke()
 }
 ctx.restore()
}
// The carrier stands on a pool of their club colour.
function possessionGlow(ctx,x,y,color,radius){
 const glow=ctx.createRadialGradient(x,y,radius*.5,x,y,radius*2.6)
 glow.addColorStop(0,'#ffffffaa');glow.addColorStop(.35,color);glow.addColorStop(1,'#ffffff00')
 ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=glow
 ctx.beginPath();ctx.arc(x,y,radius*2.6,0,Math.PI*2);ctx.fill();ctx.restore()
}
export function drawRadar(canvas,m,c){if(!canvas)return;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;const w=canvas.width,h=canvas.height;ctx.setTransform(w/1000,0,0,h/550,0,0);const ground=c.ground
 const groundKey=ground?[ground.club,ground.style,ground.color,ground.trim,ground.weather,ground.night,ground.occupancy,ground.name,ground.stand,ground.chant].join('|'):'plain'
 const cached=stadiumTextures.get(canvas)
 if(cached?.key===groundKey)m.pitchTexture=cached.texture
 else {const bg=document.createElement('canvas');bg.width=1000;bg.height=550;const p=bg.getContext('2d'),grad=p.createLinearGradient(0,0,1000,550);grad.addColorStop(0,'#228461');grad.addColorStop(.52,'#167454');grad.addColorStop(1,'#0a533e');p.fillStyle=grad;p.fillRect(0,0,1000,550);for(let i=0;i<10;i++){p.fillStyle=i%2?'#ffffff0b':'#0000000e';p.fillRect(20+i*96,18,96,514);}if(c.ground)stadiumPitch(p,c.ground);
 // Mowing stripes and goal nets are painted once per pitch.
 if(!ground)for(let j=0;j<14;j++){
  p.fillStyle=j%2?'#faffb511':'#01191813'
  p.fillRect(25+j*950/14,20,950/14,510)
 }
 for(const x of [4,975]){
  p.fillStyle='#0e2732';p.fillRect(x,228,21,94)
  p.beginPath()
  for(let k=0;k<22;k+=5){p.moveTo(x+k,228);p.lineTo(x+k,322)}
  for(let k=0;k<95;k+=6){p.moveTo(x,228+k);p.quadraticCurveTo(x+10,231+k,x+21,228+k)}
  p.strokeStyle='#e2f7ff88';p.lineWidth=1;p.stroke()
 }
 // Cache lighting with the turf. Do not consume the match RNG.
 const light=p.createLinearGradient(0,0,0,550)
 light.addColorStop(0,'#07192738');light.addColorStop(.36,'#e5ffae0b')
 light.addColorStop(.73,'#d0ff9806');light.addColorStop(1,'#06192546')
 p.fillStyle=light;p.fillRect(0,0,1000,550)
 for(let i=0;i<2500;i++){
  p.fillStyle=i%2?'#ffffff0d':'#082b2217'
  p.fillRect(25+(i*577)%950,20+((i*337+Math.floor(i/17)*37)%510),2,1)
 }
 p.strokeStyle='#e9f6ddaa';p.lineWidth=2.5;p.strokeRect(25,20,950,510);p.beginPath();p.moveTo(500,20);p.lineTo(500,530);p.stroke();p.beginPath();p.arc(500,275,71,0,Math.PI*2);p.stroke();for(const x of [25,975]){const d=x===25?1:-1;p.strokeRect(Math.min(x,x+d*145),120,145,310);p.strokeRect(Math.min(x,x+d*55),210,55,130);p.strokeRect(Math.min(x,x-d*18),230,18,90);p.beginPath();p.arc(x+d*145,275,54,x===25?-Math.PI/2:Math.PI/2,x===25?Math.PI/2:Math.PI*1.5);p.stroke();}p.fillStyle='#e9f6ddaa';for(const x of [124,500,876]){p.beginPath();p.arc(x,275,3.5,0,Math.PI*2);p.fill();}m.pitchTexture=bg;stadiumTextures.set(canvas,{key:groundKey,texture:bg})}
 const quiet=document.documentElement.classList.contains('quiet-view')||(reducedMotion??=matchMedia('(prefers-reduced-motion: reduce)')).matches
 if(quiet&&m.tv)m={...m,tv:{...m.tv,party:null,beat:0,replayZoom:false}}
 const party=m.tv?.party;
 const venue=c.ground;
 const names=['SOL NASCENTE','','RED EYES','SEM AVISO','A RODA GIRA','CALDEIRÃO','FORZA MILAN','','FIEL LOUCURA','TAMBORZÃO'];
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
    const p=positions[z.id],angle=i*2*Math.PI/Math.max(1,group.length),k=clamp((party.progress-i*.035)*1.42,0,1),f=k*k*(3-2*k);
    positions[z.id]={x:p.x+f*(x+(i?(decisive?54:38)*Math.cos(angle):0)-p.x),y:p.y+f*(y+(i?(decisive?54:38)*Math.sin(angle):0)-p.y-Math.abs(Math.sin(24*k+party.progress*22+i))*6)};
   });
   const zoom=1+ease*(decisive?1.36:late?1.16:equal?.68:1.05);
   ctx.translate(-clamp(positions[scorer.id].x*zoom-500,0,1000*(zoom-1)),-clamp(positions[scorer.id].y*zoom-275,0,550*(zoom-1)));
   ctx.scale(zoom,zoom);
  }
 }
 // Scale the static field only once at the actual backing-store resolution.
 // Camera cuts and goal celebrations sample the original texture directly.
 if(!party&&!m.tv?.replayZoom&&w&&h&&w<=1500&&h<=825&&(w!==1000||h!==550)){
  const entry=stadiumTextures.get(canvas)
  let scaled=entry.scaled
  if(!scaled||scaled.width!==w||scaled.height!==h){
   scaled=document.createElement('canvas')
   scaled.width=w;scaled.height=h
   const field=scaled.getContext('2d',{alpha:false})
   field.setTransform(w/1000,0,0,h/550,0,0)
   field.drawImage(entry.texture,0,0)
   entry.scaled=scaled
  }
  ctx.resetTransform()
  ctx.drawImage(scaled,0,0)
  ctx.setTransform(w/1000,0,0,h/550,0,0)
 }else ctx.drawImage(m.pitchTexture,0,0);
 // Use already visible poses. Replay traces stop at the current sample.
 if(!party&&(c.highlight||m.tv?.replayZoom)){
  const id=c.highlight||m.owner||m.flight?.kicker,p=m.players[id],actor=c.byId?.[id]
  const mirror=(m.tv?.half===2||c.minute>(c.firstEnd??45))?-1:1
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
  ctx.save()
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
 // Waving flags along both terraces.
 for(let j=0;j<14;j++){
  const surge=party?Math.sin(Math.PI*clamp(party.progress,0,1))*(party.level==='GOL DECISIVO'?1.6:party.level==='EMPATE NO FIM'?1.32:1):0
  const x=38+j*70,wave=Math.sin((m.tv?.beat||0)+j*2+(party?.progress||0)*21)
  const y=(j%2?542:7)+(j%2?-1:1)*surge*(6+5*wave)
  if(surge){
   ctx.fillStyle=j%2?'#ffd56d':'#d6fdf5'
   for(let k=0;k<6;k++)ctx.fillRect(x+k*7,y+(j%2?-1:1)*(7+4*Math.sin(k+wave*3)),3,4)
  }
  ctx.fillStyle=j%3?c.ground?.color||'#67f4cd':'#fff';
  ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+20,y-5+wave*3);ctx.lineTo(x+20,y+4+wave*3);ctx.lineTo(x,y+4);ctx.fill()
 }
 if(venue){
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px system-ui'
  for(const [x,y] of [[165,0],[665,533]]){
   ctx.fillStyle=venue.color;ctx.fillRect(x,y,172,17)
   ctx.fillStyle=venue.trim;ctx.fillRect(x,y,10,17);ctx.fillRect(x+162,y,10,17)
   ctx.fillStyle='#04132fc9';ctx.fillRect(x+10,y,152,17)
   ctx.fillStyle='#fff';ctx.fillText(venue.stand?.toUpperCase()||names[venue.style]||venue.club||'TERA',x+86,y+8,148)
  }
  ctx.fillStyle='#061025';ctx.fillRect(394,0,212,20);ctx.fillStyle='#ffde62';ctx.font='bold 16px monospace'
  ctx.fillText((shorts[venue.club]||venue.club||'CASA')+'  '+(m.tv?.score||[0,0]).join(' : ')+'  '+(shorts[m.tv?.away]||m.tv?.away||'VIS'),500,10,200)
  if(['Chuva','Garoa'].includes(venue.weather)){
   ctx.strokeStyle='#cae5ff55';ctx.lineWidth=1;ctx.beginPath()
   for(let i=0;i<(venue.weather==='Chuva'?(c.light?60:180):(c.light?24:65));i++){
    const y=(i*213+tempo*77)%550,x=(i*127+110-y*.18)%1000
    ctx.moveTo(x,y);ctx.lineTo(x-2,y+10)
   }
   ctx.stroke()
  }
  ctx.restore()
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
 if(!calm&&!party){
  const holder=m.owner&&c.byId?.[m.owner],at=holder&&positions[m.owner]
  if(at)possessionGlow(ctx,at.x,at.y,c.kits[holder.i].tint,smallPitch?15:12)
  drawTrail(ctx,canvas,m.ball.x,m.ball.y+(m.flight?.curve||0)-(m.flight?.height||0),!!m.flight)
 }else ballTrails.delete(canvas)
 let gait=strides.get(canvas)
 if(!gait||gait.size>48){gait=new Map();strides.set(canvas,gait)}
 const stamp=performance.now()
 let active=null;for(const z of c.specs){if(c.timeline&&!m.players[z.id])continue;const v=positions[z.id]||z.base;const selected=(c.highlight||m.owner||m.flight?.header?.player)===z.id,waiting=c.penalty&&z.p.pos!=='GOL'&&z.id!==c.penalty.player,r=waiting?8.5:smallPitch?15:12;circle(v.x,v.y+3,r+1,'#00000035');const kit=c.kits[z.i],keeper=z.p.pos==='GOL'
 const f=m.flight,u=f?.progress
 const jump=f?.jump?.ids?.includes(z.id)||f?.header?.player===z.id||f?.wall?.standing?.includes(z.id),dive=keeper&&f?.keeper===z.id,kick=!jump&&(f?.kind==='shot'||f?.kind==='pass'||f?.kind==='cross')&&u<.49&&f.kicker===z.id
 const slide=f?.wall?.low===z.id||f?.kind==='slide'&&f.kicker===z.id
 const moving=(jump||kick||dive||slide)&&Number.isFinite(u)
 const rising=m.rising?.id===z.id?m.rising.amount:0
 const angle=m.angles?.[z.id],mirror=(m.tv?.half===2||c.minute>(c.firstEnd??45))?-1:1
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
   const reach=dive?(f.save?.part==='corpo'?7:f.save?.part==='pés'?5:f.save?.style==='ponta dos dedos'?28:23)*stretch:4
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
   const angle=(shot?2.38:1.84)-(shot?2.93:cross?2.32:1.8)*swing
   const knee=6+7*swing,side=shot?6:9
   limb(2,5,knee,side,knee+13*Math.cos(angle),side+11*Math.sin(angle),kit.ink)
   limb(-3,-4,-2,-9,-6+plant*9,-11,kit.ink)
   limb(0,-6,-6,-12,-12*swing,-12-6*plant,kit.trim)
  }
  if(jump){
   for(const side of [-1,1])limb(-2,side*4,3,side*9,-8-6*stretch,side*10,kit.ink)
   circle(11+stretch*3,0,6,kit.trim,'#0b1425')
  }
  ctx.rotate(-aim);ctx.rotate((slide?1.2:dive?1.08:jump?.18:-.38)*stretch);ctx.translate(-v.x,-v.y)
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
 const ball=m.ball,lift=m.flight?.height||0;ctx.save();ctx.translate(ball.x,ball.y+(m.flight?.curve||0));ctx.beginPath();ctx.ellipse(0,7,8,3.5,0,0,Math.PI*2);ctx.fillStyle='#00000050';ctx.fill();ctx.translate(0,-lift);ctx.scale(1+lift/85,1+lift/85);ctx.rotate(m.rotation*Math.PI/180);if(['Chuva','Garoa'].includes(c.ground?.weather)){circle(0,0,11,'#07162a','#ffef6a',2)}circle(0,0,8,'#f8fafc','#17221c',.9);ctx.fillStyle='#20252b';ctx.beginPath();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;const x=Math.cos(t)*3.2,y=Math.sin(t)*3.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;ctx.save();ctx.rotate(t);ctx.beginPath();ctx.moveTo(5.2,-1.8);ctx.lineTo(7.7,-1.3);ctx.lineTo(7.7,1.3);ctx.lineTo(5.2,1.8);ctx.lineTo(4.4,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();ctx.restore();
}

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

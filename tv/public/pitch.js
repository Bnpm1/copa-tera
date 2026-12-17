const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function stadiumPitch(p,ground){
 const {color,trim,style}=ground;
 p.save();p.beginPath();p.rect(25,20,950,510);p.clip();p.fillStyle='#e5ffea0c';
 if(style%4===0){for(let r=65;r<610;r+=110){p.beginPath();p.arc(500,275,r,0,Math.PI*2);p.lineWidth=52;p.strokeStyle='#e5ffea0c';p.stroke();}}
 else if(style%4===1){for(let j=0;j<8;j+=2)p.fillRect(0,j*69,1000,69);}
 else if(style%4===2){p.rotate(-.38);for(let x=-400;x<1150;x+=130)p.fillRect(x,0,65,1000);}
 else for(let y=0;y<6;y++)for(let x=y%2;x<10;x+=2)p.fillRect(20+x*96,18+y*86,96,86);
 for(const x of [0,1000])for(const y of [0,550]){
  const light=p.createRadialGradient(x,y,5,x,y,315);
  light.addColorStop(0,'#f4ffcf42');light.addColorStop(1,'#fff0');
  p.fillStyle=light;p.fillRect(0,0,1000,550);
 }
 p.restore();
 for(const x of [0,979])for(const y of [0,320]){
  p.fillStyle='#081628';p.fillRect(x,y,21,230);
  for(let i=0;i<4;i++)for(let j=0;j<45;j++){
   p.fillStyle=[color,trim,'#e6eeff','#29384b'][(i*7+j*11+Math.floor(j/7))%4];p.fillRect(x+5*i,y+5*j,3,3)
  }
 }
 for(const y of [0,534]){p.fillStyle='#071428';p.fillRect(0,y,1000,16);
 for(let i=0;i<200;i++){for(let j=0;j<3;j++){p.fillStyle=[color,trim,'#ffffff',color,'#182639'][(i*7+j*11+Math.floor(i/9)+style)%5];p.fillRect(i*5,y+j*5,4,3);}}
 p.fillStyle=color;p.fillRect(0,y?531:16,1000,3);}
}

export function drawRadar(canvas,m,c){if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;const w=canvas.width,h=canvas.height;ctx.setTransform(w/1000,0,0,h/550,0,0);if(!m.pitchTexture){const bg=document.createElement('canvas');bg.width=1000;bg.height=550;const p=bg.getContext('2d'),grad=p.createLinearGradient(0,0,1000,550);grad.addColorStop(0,'#356c2d');grad.addColorStop(1,'#1b4e2b');p.fillStyle=grad;p.fillRect(0,0,1000,550);for(let i=0;i<10;i++){p.fillStyle=i%2?'#ffffff0b':'#0000000e';p.fillRect(20+i*96,18,96,514);}if(c.ground)stadiumPitch(p,c.ground);p.strokeStyle='#e9f6ddaa';p.lineWidth=2.5;p.strokeRect(25,20,950,510);p.beginPath();p.moveTo(500,20);p.lineTo(500,530);p.stroke();p.beginPath();p.arc(500,275,71,0,Math.PI*2);p.stroke();for(const x of [25,975]){const d=x===25?1:-1;p.strokeRect(Math.min(x,x+d*145),120,145,310);p.strokeRect(Math.min(x,x+d*55),210,55,130);p.strokeRect(Math.min(x,x-d*18),230,18,90);p.beginPath();p.arc(x+d*145,275,54,x===25?-Math.PI/2:Math.PI/2,x===25?Math.PI/2:Math.PI*1.5);p.stroke();}p.fillStyle='#e9f6ddaa';for(const x of [124,500,876]){p.beginPath();p.arc(x,275,3.5,0,Math.PI*2);p.fill();}m.pitchTexture=bg;}
 const party=m.tv?.party;
 ctx.save();
 let positions=m.players;
 if(party){
  const t=clamp(party.progress*1.6,0,1),ease=t*t*(3-2*t);
  const scorer=c.specs.find(z=>z.i===party.side&&z.j===party.number),origin=scorer&&positions[scorer.id];
  if(origin){
   const x=origin.x<500?135:865,y=origin.y<275?135:415;
   const group=c.specs.filter(z=>z!==scorer&&z.i===party.side&&z.p.pos!=='GOL'&&positions[z.id])
    .sort((a,b)=>distance(a)-distance(b)).slice(0,5);
   function distance(z){return Math.hypot(positions[z.id].x-x,positions[z.id].y-y)}
   positions={...positions};
   [scorer,...group].forEach((z,i)=>{
    const p=positions[z.id],angle=i*1.257,k=clamp((party.progress-i*.035)*1.42,0,1),f=k*k*(3-2*k);
    positions[z.id]={x:p.x+f*(x+(i?38*Math.cos(angle):0)-p.x),y:p.y+f*(y+(i?38*Math.sin(angle):0)-p.y-Math.abs(Math.sin(24*k+party.progress*22+i))*6)};
   });
   const zoom=1+ease*1.05;
   ctx.translate(-clamp(positions[scorer.id].x*zoom-500,0,1000*(zoom-1)),-clamp(positions[scorer.id].y*zoom-275,0,550*(zoom-1)));
   ctx.scale(zoom,zoom);
  }
 }
 ctx.drawImage(m.pitchTexture,0,0);
 // Waving flags along both terraces.
 for(let j=0;j<14;j++){
  const y=j%2?542:7,x=38+j*70,wave=Math.sin((m.tv?.beat||0)+j*2);
  ctx.fillStyle=j%3?c.ground?.color||'#67f4cd':'#fff';
  ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+20,y-5+wave*3);ctx.lineTo(x+20,y+4+wave*3);ctx.lineTo(x,y+4);ctx.fill()
 }
 const circle=(x,y,r,fill,stroke,line=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}};
 if(m.flight){const b=m.ball,dx=b.x-m.flight.from.x,dy=b.y-m.flight.from.y,len=Math.hypot(dx,dy);if(len>5){const f=Math.max(0,1-64/len);ctx.beginPath();ctx.setLineDash([7,8]);ctx.moveTo(m.flight.from.x+dx*f,m.flight.from.y+dy*f);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);}}
 let active=null;for(const z of c.specs){if(c.timeline&&!m.players[z.id])continue;const v=positions[z.id]||z.base;const selected=(m.owner||m.flight?.header?.player)===z.id,waiting=c.penalty&&z.p.pos!=='GOL'&&z.id!==c.penalty.player,r=waiting?8.5:canvas.clientWidth<520?15:12;circle(v.x,v.y+3,r+1,'#00000035');circle(v.x,v.y,r,z.p.pos==='GOL'?'#facc15':z.i===0?'#38bdf8':'#fb7185','#e2e8f0',1.5);ctx.fillStyle='#111827';ctx.font='bold '+(waiting?8:r*1.32)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(z.j+1),v.x,v.y+.8);if(selected){ctx.beginPath();ctx.arc(v.x,v.y,16,0,Math.PI*2);ctx.strokeStyle='#fef08a';ctx.lineWidth=2;ctx.stroke();active={z,v};}}
 if(m.contact){for(const id of [m.contact.victim,m.contact.opponent]){const p=m.players[id];if(p&&c.byId[id]){ctx.beginPath();ctx.arc(p.x,p.y,17,0,Math.PI*2);ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.stroke();}}}
 if(active&&!party){const compact=canvas.clientWidth<520;
 const touch=m.flight?.header;
 const name=(touch?(touch.outcome==='clearance'?'CORTE · ':'CABEÇADA · '):'')+active.z.p.name;
 ctx.font=compact?'bold 26px system-ui, sans-serif':'bold 16px system-ui, sans-serif';
 const radius=Math.min(220,ctx.measureText(name).width/2)+6;
 const nameX=clamp(active.v.x,radius,1000-radius),nameY=active.v.y<(compact?66:48)?active.v.y+34:active.v.y-(compact?32:24);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#142a19';ctx.lineWidth=4;ctx.strokeText(name,nameX,nameY,440);ctx.fillStyle='#fff';ctx.fillText(name,nameX,nameY,440);}
 const ball=m.ball;ctx.save();ctx.translate(ball.x,ball.y-(m.flight?.height||0));ctx.beginPath();ctx.ellipse(0,7,8,3.5,0,0,Math.PI*2);ctx.fillStyle='#00000050';ctx.fill();ctx.rotate(m.rotation*Math.PI/180);circle(0,0,8,'#f8fafc','#17221c',.9);ctx.fillStyle='#20252b';ctx.beginPath();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;const x=Math.cos(t)*3.2,y=Math.sin(t)*3.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){const t=-Math.PI/2+i*Math.PI*2/5;ctx.save();ctx.rotate(t);ctx.beginPath();ctx.moveTo(5.2,-1.8);ctx.lineTo(7.7,-1.3);ctx.lineTo(7.7,1.3);ctx.lineTo(5.2,1.8);ctx.lineTo(4.4,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();ctx.restore();
}

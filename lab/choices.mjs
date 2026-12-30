// Continuous biases, recalculated on changes of role, fatigue or active aura.
export function profile(p){
 const s=p.s
 return {
  target:(p.height-179)*.05+(s.physical+s.jump-130)*.021,
  run:(s.pace+s.anticipation-130)*.033,
  creator:(s.pass+s.vision-130)*.032,
  carrier:(s.dribble-65)*.05,
  striker:(s.finish-65)*.035,
  wing:(s.cross-65)*.04
 }
}
export function setPiece(team,spot,distance,r){
 const quality=p=>p.s.curve*.41+p.s.finish*.32+p.s.longShot*.27-p.load*6
 const taker=team.slice(1).reduce((a,b)=>quality(a)>quality(b)?a:b)
 const wide=Math.abs(spot.y-34)
 const direct=distance<=28&&wide<13
 const choice=r()
 const style=!direct?(distance<=44?'levantamento':'curta'):
  choice<.12?'ensaiada':choice<.34&&distance<24?'rasteira':
  choice<.70+(taker.s.curve-65)*.003?'curva':'colocada'
 return {taker,style,direct}
}
export function arrangeWall(defenders,spot,goalX){
 const dx=goalX-spot.x,dy=34-spot.y,length=Math.hypot(dx,dy)
 const near=spot.y<34?-1:1
 const wall=defenders.slice(1).sort((a,b)=>b.height-a.height).slice(0,length<23?4:3)
 const step=Math.min(9.15,length-.6)
 const place=(p,x,y)=>{
  Object.assign(p,{x,y,tx:x,ty:y,vx:0,vy:0,action:'barreira'})
 }
 wall.forEach((p,i)=>{
  const offset=(i-(wall.length-1)/2)*.88+near*.92
  place(p,spot.x+(dx*step-dy*offset)/length,spot.y+(dy*step+dx*offset)/length)
 })
 place(defenders[0],goalX-Math.sign(dx)*1.15,34-near*1.18)
 return wall
}
export function aerialStyle(p,ball,r){
 const back=p.vx*(p.side?-1:1)<1.8||Math.abs(p.vy)>3
 const skill=(p.s.dribble+p.s.finish)/130
 const draw=r()
 if(back&&Math.abs(ball.y-34)<9&&draw<.13*skill)return 'bicicleta'
 return draw<.25*skill?'voleio':'cabeçada'
}
export function closingPlan(period,remaining,lead){
 const late=period%2===0&&remaining<=180
 return {keeper:late&&lead===-1&&remaining<=120,hold:late&&lead===1,
  push:period%2===0&&remaining<=900&&lead!==0 ? -Math.sign(lead)*.32 : 0}
}

// Original poster coordinates in shirt order. Keep the uploaded artwork intact.
const poster = new URL('./limoeiro.webp',import.meta.url).href
export const limBadge = new URL('./lim-escudo.webp',import.meta.url).href
const portraits = [[606,580],[264,461],[472,494],[741,494],[948,461],[466,364],
 [747,364],[373,240],[606,297],[841,240],[607,168]]
const cartoon=new URL('./cartoon.webp',import.meta.url).href
function crop(x,y,size){
 return {backgroundImage:'url("'+cartoon+'")',backgroundSize:94400/size+'% '+91000/size+'%',
  backgroundPosition:(x-size/2)*100/(944-size)+'% '+(y-size/2)*100/(910-size)+'%'}
}
export const cartoonStyle={...crop(150,146,266),clipPath:'polygon(14% 7%,50% 0,86% 7%,86% 20%,90% 20%,90% 64%,96% 63%,92% 72%,96% 80%,70% 86%,50% 100%,30% 86%,4% 80%,8% 72%,4% 63%,12% 64%,11% 36%,14% 27%)'}
const faces=[[385,167],[580,145],[814,164],[388,370],[590,374],[796,370],[310,576],[490,585],[687,585],[852,577],[590,782]]
export function portraitStyle(column,row){
 if(row===13)return crop(...faces[column],105)
 if(row!==12)return {backgroundPosition:column*10+'% '+row*100/11+'%'}
 const [x,y]=portraits[column]||portraits[0]
 const size=82
 return {backgroundImage:'url("'+poster+'")',backgroundSize:1292*100/size+'% '+727*100/size+'%',
  backgroundPosition:x*100/(1292-size)+'% '+y*100/(727-size)+'%'}
}

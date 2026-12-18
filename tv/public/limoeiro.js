// Original poster coordinates in shirt order. Keep the uploaded artwork intact.
const poster = new URL('./limoeiro.webp',import.meta.url).href
export const limBadge = new URL('./lim-escudo.webp',import.meta.url).href
const portraits = [[606,580],[264,461],[472,494],[741,494],[948,461],[466,364],
 [747,364],[373,240],[606,297],[841,240],[607,168]]
export function portraitStyle(column,row){
 if(row!==12)return {backgroundPosition:column*10+'% '+row*100/11+'%'}
 const [x,y]=portraits[column]||portraits[0]
 const size=82
 return {backgroundImage:'url("'+poster+'")',backgroundSize:1292*100/size+'% '+727*100/size+'%',
  backgroundPosition:x*100/(1292-size)+'% '+y*100/(727-size)+'%'}
}

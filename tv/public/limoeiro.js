export const limBadge = new URL('./lim-escudo.webp',import.meta.url).href
const cartoon=new URL('./cartoon.webp',import.meta.url).href
function crop(x,y,size){
 return {backgroundImage:'url("'+cartoon+'")',backgroundSize:94400/size+'% '+91000/size+'%',
  backgroundPosition:(x-size/2)*100/(944-size)+'% '+(y-size/2)*100/(910-size)+'%'}
}
export const cartoonStyle={...crop(150,146,266),clipPath:'polygon(14% 7%,50% 0,86% 7%,86% 20%,90% 20%,90% 64%,96% 63%,92% 72%,96% 80%,70% 86%,50% 100%,30% 86%,4% 80%,8% 72%,4% 63%,12% 64%,11% 36%,14% 27%)'}
// Uma arte de 720 px por atleta: linha do clube no pôster e coluna do número.
// Layer the original card under a remote portrait. A failed upload request
// must not leave a blank card during the lineup, goal scene or highlights.
export function faceStyle(src,art){
 const fallback=art?portraitStyle(...art).backgroundImage:null
 const backgroundImage=[src&&'url("'+src+'")',fallback].filter(Boolean).join(',')
 return {backgroundImage,backgroundSize:'cover',backgroundPosition:'center'}
}
export function portraitStyle(column,row){
 const art=new URL(`./cartas/${row}-${column}.webp`,import.meta.url).href
 return {backgroundImage:'url("'+art+'")',backgroundSize:'cover',backgroundPosition:'center'}
}

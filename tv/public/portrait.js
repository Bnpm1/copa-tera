// Rosto genérico do atleta sem foto. Usado pelas cartas da Copa, do TeraClub
// e pela animação de gol dos dois players.
export function genericFace(id,pos,color){
 const n=Array.from(String(id)).reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7)
 const skin=['#995539','#edb28c','#c07b52','#714131','#e7a16f'][n%5]
 const hair=['#241d24','#463332','#161724','#865739'][(n>>>5)%4]
 // A cor chega pela rede na Tera TV e entra em marcação.
 const shirt=pos==='GOL'?'#078666':/^#[0-9a-f]{3,8}$/i.test(color)?color:'#24315a'
 const cut=['M21 30Q12 0 42 3q29-3 20 27l-5-13-30 1Z','M21 31Q12 20 22 10L18 3q8 5 22 0 30-5 22 27l-7-16q-11 8-28 5Z','M22 30Q6 17 19 11 19 0 33 4 42-4 51 4 68 2 66 16q7 6-4 15l-6-13-29 1Z','M21 27Q19 4 42 5T63 27L54 14H30Z'][(n>>>8)%4]
 return `<path fill="${skin}" d="M33 48h18v18H33z"/>
  <path fill="${shirt}" d="M1 82l4-13q2-6 26-12l11 8 11-8q24 6 26 12l4 13"/>
  <path fill="none" stroke="#fff" stroke-width="3" d="M29 58l13 10 13-10M8 68l12-5m44 0 12 5"/>
  <path fill="${skin}" d="M22 28Q18 6 42 6t20 22q7-2 1 10l-3 1q-3 13-18 17-15-4-18-17l-3-1q-6-12 1-10"/>
  <path fill="${hair}" d="${cut}"/>
  <path stroke="#261e21" stroke-width="2.3" stroke-linecap="round" fill="none" d="M29 27l8 1m10 0 8-1M33 32v1m18-1v1"/>
  <path fill="#421f19" opacity=".4" d="M42 31l-4 9h7zM24 37q7 13 18 13t18-13q-3 16-18 19-15-3-18-19"/>
  <path d="M36 44q6 4 12 0" fill="none" stroke="#542929" stroke-width="1.6"/>`
}

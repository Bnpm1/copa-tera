// Check opaque foreground/background pairs inspected on the mobile screenshots.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const css = readFileSync('club/plus.css','utf8')
function luminance(hex) {
  assert(css.includes('#'+hex) || hex==='ffffff' && css.includes('color:white'))
  return hex.match(/../g).reduce((sum,pair,i)=>{
    const v=parseInt(pair,16)/255
    return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  },0)
}
for(const [label,fg,bg,limit] of [
  ['Ganho','a7ffdd','0c3935',4.5],['Perda','ffcecc','432839',4.5],
  ['Edição atual','71efcc','273e53',3],['Edição anterior','ffda84','273e53',3],
  ['Lista','ffffff','112c42',4.5],['Seleção','ffffff','11423f',4.5],
  ['OVR','ffe09c','11423f',4.5],['Resumo','93ffe2','081d31',4.5],
  ['Carta selecionada','ffffff','042c32',4.5],['Destino','041828','ffe19a',4.5],
  ['Histórico','d7eaf7','071c2e',4.5],['Barra','71efcc','273e53',3],
  ['OCR','d8ffef','061b29',4.5],
]){
  const [hi,lo]=[luminance(fg),luminance(bg)].sort((a,b)=>b-a)
  const ratio=(hi+.05)/(lo+.05)
  console.log(label,fg,bg,ratio.toFixed(2),limit)
  assert(ratio>=limit)
}

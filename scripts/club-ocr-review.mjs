import assert from 'node:assert/strict'
import { review } from '../club/ocr-review.js'

const tsv = (text, confidence=95) => text.split('\n').flatMap((line,index)=>
  line.split(' ').map((word,i)=>[5,1,1,1,index,i,0,0,0,0,confidence,word].join('\t'))).join('\n')
const row = review(tsv('Íris voL 68 ?'),tsv('iris VOL 68 2'))
assert.equal(row,'⚠ [Íris / iris] VOL 68 [? / 2]')
assert.equal(review(tsv('LD 72'),tsv('LD 72')),'LD 72')
assert.equal(review(tsv('LD 72',35),tsv('LD 72')),'⚠ LD 72')
assert.equal(review(tsv('LD 71'),tsv('LD 77')),'⚠ LD [71 / 77]')
assert.equal(review(tsv('CA —'),tsv('CA —')),'⚠ CA —')
assert.equal(review(tsv('MC 75'),tsv('MC\n75')),'⚠ MC 75\n\n⚠ MC\n⚠ 75')
assert.equal(review('', ''),'Nenhum texto legível.')
console.log('OCR · acento, posição, ausências, divergências numéricas, confiança, linhas e recorte vazio OK')

const table=(tokens,scale)=>[
  [['POS',5],['NOME',55],['SPD',210],['ACC',260],['OVR',310]],
  tokens,
].flatMap((line,i)=>line.map(([word,x],j)=>[5,1,1,1,i,j,x*scale,30*i*scale,20*scale,14*scale,97,word].join('\t'))).join('\n')
const partial=[['PE',5],['Íris',55],['do',91],['Sul',119],['72',210],['78',310]]
const full=[...partial.slice(0,-1),['68',260],['78',310]]
assert.equal(review(table(partial,1),table(full,2),[1,2]).split('\n')[1], '⚠ PE · Íris do Sul · 72 · [∅ / 68] · 78')
assert.equal(review(table(full,1),table(full,2),[1,2]).split('\n')[1], 'PE · Íris do Sul · 72 · 68 · 78')
assert.equal(review(tsv('MC 74',60),tsv('MC 74',95)), 'MC 74')
console.log('Colunas reordenadas, célula vazia, escalas, nome composto e concordância OK')

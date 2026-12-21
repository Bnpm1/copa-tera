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

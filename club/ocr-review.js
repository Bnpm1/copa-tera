import { POS } from '../tv/club/model.js'

const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase()
const number = s => /^\d{1,2}$/.test(s)
const missing = s => !s || /[?—–]/.test(s) || s === '-'
const headers = new Set(['NOME','POS','OVR','ACC','SPD','FIN','PAS','DEF','FIS','DRI','PAC','SHO'])

function rows(tsv, scale) {
  const lines = new Map()
  for (const line of tsv.split('\n')) {
    const f = line.split('\t'), word = f[11]?.trim()
    if (f[0] !== '5' || !word || word === '|') continue
    const id = f.slice(1,5).join('/')
    if (!lines.has(id)) lines.set(id,[])
    lines.get(id).push({word, confidence:Number(f[10]), x:Number(f[6])/scale, middle:(Number(f[6])+Number(f[8])/2)/scale, y:(Number(f[7])+Number(f[9])/2)/scale})
  }
  return [...lines.values()]
}

function compare(a,b,label='') {
  const x=a.word, y=b.word, upper=fold(x)
  if (missing(x) || missing(y)) {
    const options=[x||'∅',y||'∅']
    if (!missing(x)) options.reverse()
    return [x===y ? x||'∅' : '['+options.join(' / ')+']',true]
  }
  const isPos=label==='POS' || !label && POS.includes(upper)
  const invalid=label && (isPos ? !POS.includes(upper) : label!=='NOME' && !number(x))
  if (x===y || isPos && upper===fold(y)) {
    // A second strong reading can confirm a moderately uncertain one.
    const low=Math.min(a.confidence,b.confidence), high=Math.max(a.confidence,b.confidence)
    return [isPos ? upper : x, invalid || !(low>=75 || low>=50 && high>=90)]
  }
  if (label==='NOME' && upper===fold(y) && a.confidence>=80 && b.confidence>=80)
    return [x.normalize('NFD').length>=y.normalize('NFD').length?x:y,false]
  const choices=[x,y]
  if (POS.includes(fold(y)) && !POS.includes(upper) ||
      number(y) && (!number(x) || b.confidence>a.confidence)) choices.reverse()
  return ['['+choices.join(' / ')+']',true]
}

function columns(left,right) {
  if (left.length!==right.length || left.length<3) return null
  const result=[]
  for (const [i,a] of left.entries()) {
    const b=right[i], x=fold(a.word), y=fold(b.word)
    if (headers.has(x) && headers.has(y) && x!==y) return null
    const label=headers.has(x)?x:y
    if (!headers.has(label) || Math.abs(a.x-b.x)>14 || i && a.x-left[i-1].x<22) return null
    result.push({label,x:(a.x+b.x)/2})
  }
  const labels=new Set(result.map(c=>c.label))
  return labels.size===result.length && labels.has('NOME') && labels.has('OVR') ? result : null
}

// Assign by horizontal offset, never by token index. A blank in the middle
// of a table must not shift a later stat into the empty column.
function cells(line, layout) {
  const groups=layout.map(()=>[])
  for (const token of line) {
    const index=layout.findLastIndex(c=>token.middle>=c.x-10)
    if (index<0) return null
    groups[index].push(token)
  }
  return groups.map(group=>({
    word:group.map(t=>t.word).join(' '),
    confidence:Math.min(...group.map(t=>t.confidence)),
  }))
}

const plain=line=>line.map(t=>t.word).join(' ')
export function review(portuguese, english, scales=[1,1]) {
  const first=rows(portuguese,scales[0]), second=rows(english,scales[1])
  if (!first.length || first.length!==second.length) {
    return [first,second].filter(set=>set.length).map(set=>set.map(line=>
      '⚠ '+plain(line)).join('\n')).join('\n\n') || 'Nenhum texto legível.'
  }
  let layout
  return first.map((line,i)=>{
    const other=second[i]
    const fallback=()=> '⚠ '+plain(line)+'\n   '+plain(other)
    if (Math.abs(line[0].y-other[0].y)>12) return fallback()
    if (!layout && /\d-\d-\d/.test(plain(line)) && fold(plain(line))===fold(plain(other)))
      return plain(line)
    const header=columns(line,other)
    if (header) {
      layout=header
      return header.map(c=>c.label).join(' · ')
    }
    const a=layout?cells(line,layout):line, b=layout?cells(other,layout):other
    if (!a || !b || a.length!==b.length) return fallback()
    const result=a.map((t,j)=>compare(t,b[j],layout?.[j].label))
    return (result.some(([,warn])=>warn)?'⚠ ':'')+result.map(([s])=>s).join(layout?' · ':' ')
  }).join('\n')
}

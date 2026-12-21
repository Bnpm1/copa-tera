import { POS } from '../tv/club/model.js'

function rows(tsv) {
  const lines = new Map()
  for (const line of tsv.split('\n')) {
    const fields = line.split('\t')
    if (fields[0] !== '5' || !fields[11]?.trim() || fields[11].trim() === '|') continue
    const id = fields.slice(1,5).join('/')
    if (!lines.has(id)) lines.set(id,[])
    lines.get(id).push({word:fields[11].trim(), confidence:Number(fields[10])})
  }
  return [...lines.values()]
}

// Never pass OCR text to the roster editor. Keep conflicting readings visible.
export function review(portuguese, english) {
  const first = rows(portuguese), second = rows(english)
  if (!first.length || first.length !== second.length) {
    return [first,second].filter(set=>set.length).map(set=>set.map(line=>
      '⚠ ' + line.map(t=>t.word).join(' ')).join('\n')).join('\n\n') || 'Nenhum texto legível.'
  }
  return first.map((line,i)=>{
    const other = second[i]
    if (line.length !== other.length)
      return '⚠ ' + [line,other].map(row=>row.map(t=>t.word).join(' ')).join('\n   ')
    let uncertain = false
    const words = line.map(({word,confidence},j)=>{
      const alt = other[j].word
      const upper = word.toUpperCase()
      if (Math.min(confidence,other[j].confidence)<75 || /[?—]/.test(word)) uncertain = true
      if (POS.includes(upper) && upper===alt.toUpperCase()) return upper
      if (word === alt) return word
      uncertain = true
      const choices = [word,alt]
      const numeric = value => /^\d{1,2}$/.test(value)
      const clearerNumber = numeric(alt) && !/[?—]/.test(word) &&
        (!numeric(word) || other[j].confidence > confidence)
      if (POS.includes(alt.toUpperCase()) && !POS.includes(upper) || clearerNumber) choices.reverse()
      return '[' + choices.join(' / ') + ']'
    })
    return (uncertain ? '⚠ ' : '') + words.join(' ')
  }).join('\n')
}

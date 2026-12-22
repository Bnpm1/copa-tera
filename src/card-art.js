// Encontra a foto da carta sem depender da grafia exata do nome. A leitura por
// imagem devolve maiúsculas, perde acentos ou troca uma letra.
export const cleanName=text=>String(text||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')

function near(a,b,limit){
 if(Math.abs(a.length-b.length)>limit)return false
 let row=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
  const next=[i]
  for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1))
  if(Math.min(...next)>limit)return false
  row=next
 }
 return row[b.length]<=limit
}
// catalog: [{id, name, row, column}] das cartas ilustradas.
// Ordem: nome do personagem, grafia parecida e, por fim, a vaga original.
// Só fica sem foto quem nunca teve carta.
export function artFinder(catalog){
 const list=catalog.filter(a=>a.column>=0).map(a=>({...a,key:cleanName(a.name)}))
 const byName=new Map(list.map(a=>[a.key,a])),byId=new Map(list.map(a=>[a.id,a])),seen=new Map()
 const named=name=>{
  const key=cleanName(name)
  if(!seen.has(key)){
   const limit=key.length>=12?2:key.length>=7?1:0
   const close=byName.has(key)||!limit?[]:list.filter(a=>near(key,a.key,limit))
   if(seen.size>2000)seen.clear()
   seen.set(key,byName.get(key)||(close.length===1?close[0]:null))
  }
  return seen.get(key)
 }
 const find=player=>player?named(player.name)||byId.get(player.id)||null:null
 // Só a arte do próprio personagem, sem herdar a da vaga.
 find.named=named
 return find
}

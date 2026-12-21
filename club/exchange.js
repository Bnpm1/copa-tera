// Display-only summaries. Eligibility and mutations remain server-side.
const key = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()

export function filterHistory(rows,clubs,club,query,status,own) {
  const names=new Map(clubs.map(c=>[c.id,c.name]))
  const term=key(query)
  return rows.filter(o=>(!status || status===o.status) &&
    (!own || o.from===club || o.to===club) &&
    [o.from,o.to,names.get(o.from),names.get(o.to),...o.names].some(s=>key(s).includes(term)))
}

export function differences(fields,left,right) {
  return fields.map(([,name],i)=>({name,delta:Math.round(right.detail[i])-Math.round(left.detail[i])}))
    .sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))
}

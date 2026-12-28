import {createSign} from 'node:crypto'
export const demo=false
const env=process.env
const oauth='https://oauth2.googleapis.com/token'
const base=()=> 'projects/'+env.TERA_PROJECT+'/databases/(default)/documents'
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
let access,expires=0

async function credentials(){
  if(access && Date.now()<expires)return access
  const key=JSON.parse(env.TERA_ACCOUNT)
  if(!env.TERA_PROJECT || key.project_id!==env.TERA_PROJECT)throw Error('Projeto inválido')
  const iat=Math.floor(Date.now()/1000)
  const data=encode({alg:'RS256',typ:'JWT'})+'.'+encode({
    iss:key.client_email,aud:oauth,iat,exp:iat+3600,scope:'https://www.googleapis.com/auth/datastore'
  })
  const signature=createSign('RSA-SHA256').update(data).sign(key.private_key,'base64url')
  const response=await fetch(oauth,{method:'POST',body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:data+'.'+signature
  })})
  const token=await response.json()
  if(!response.ok||!token.access_token)throw Error('OAuth')
  expires=(iat+token.expires_in-90)*1000
  return access=token.access_token
}

export const auth={
  async verifyIdToken(idToken){
    // Firebase validates the token. Never authorize from the decoded claims alone.
    const response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(env.TERA_WEB_KEY),{
      method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken})
    })
    if(!response.ok)throw Error('Firebase Auth')
    const user=(await response.json()).users?.[0]
    const claims=JSON.parse(Buffer.from(idToken.split('.')[1],'base64url').toString())
    if(!user||user.disabled||user.localId!==claims.sub||claims.aud!==env.TERA_PROJECT||
      claims.iss!=='https://securetoken.google.com/'+env.TERA_PROJECT||
      !Number.isSafeInteger(claims.auth_time)||claims.auth_time<Number(user.validSince||0)||
      !(claims.exp>Date.now()/1000))throw Error('Sessão inválida')
    return {...claims,uid:user.localId}
  }
}

const map=(o,fn)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fn(v)]))
export function pack(v){
  if(v===null)return {nullValue:null}
  if(Buffer.isBuffer(v))return {bytesValue:v.toString('base64')}
  if(Array.isArray(v))return {arrayValue:{values:v.map(pack)}}
  if(typeof v==='object')return {mapValue:{fields:map(v,pack)}}
  if(typeof v==='string')return {stringValue:v}
  if(typeof v==='boolean')return {booleanValue:v}
  if(Number.isSafeInteger(v))return {integerValue:String(v)}
  if(Number.isFinite(v))return {doubleValue:v}
  throw Error('Valor inválido')
}
export function unpack(v){
  if(v.mapValue)return map(v.mapValue.fields||{},unpack)
  if(v.arrayValue)return (v.arrayValue.values||[]).map(unpack)
  if('bytesValue' in v)return Buffer.from(v.bytesValue,'base64')
  if('integerValue' in v)return Number(v.integerValue)
  return Object.values(v)[0]
}
async function call(path,body){
  const response=await fetch('https://firestore.googleapis.com/v1/'+base()+path,{
    headers:{Authorization:'Bearer '+await credentials(),'Content-Type':'application/json'},
    method:body?'POST':'GET',body:JSON.stringify(body)
  })
  const data=await response.json()
  if(response.status===404&&!body&&data.error?.status==='NOT_FOUND')return null
  if(!response.ok)throw Object.assign(Error('Firestore'),{code:data.error?.status})
  return data
}
const snapshot=d=>({id:d?.name.split('/').pop(),exists:!!d,data:()=>d?map(d.fields||{},unpack):undefined})
const listeners=new Map()
function report(writes){
  for(const [name,notify] of listeners){
    const changes=writes.filter(w=>(w.delete||w.update.name).startsWith(base()+'/'+name+'/'))
    if(changes.length)notify(changes)
  }
}
export const db={
  doc(path){
    if(!/^[\w-]+\/[\w.-]+$/.test(path)||path.endsWith('/..')||path.endsWith('/.'))throw Error('Documento inválido')
    return {path,id:path.split('/')[1],get:async()=>snapshot(await call('/'+path)),
      set:data=>db.runTransaction(tx=>tx.set(db.doc(path),data))}
  },
  collection(name){
    return {
      doc:()=>db.doc(name+'/'+crypto.randomUUID()),
      async get(){
        const result=await call('/'+name+'?pageSize=100')
        if(result?.nextPageToken)throw Error('Limite de contas')
        return {docs:(result?.documents||[]).map(snapshot)}
      },
      // One coordinator owns every wallet mutation. Replay writes during initial load.
      onSnapshot(receive,lost){
        let docs,queue=[]
        const apply=writes=>{
          if(!docs){queue.push(...writes);return}
          for(const w of writes){
            const id=(w.delete||w.update.name).split('/').pop()
            if(w.delete)docs.delete(id)
            else docs.set(id,snapshot(w.update))
          }
          receive({docs:[...docs.values()]})
        }
        listeners.set(name,apply)
        this.get().then(initial=>{
          if(listeners.get(name)!==apply)return
          docs=new Map(initial.docs.map(d=>[d.id,d]))
          apply(queue)
          queue=[]
        }).catch(e=>{listeners.delete(name);lost(e)})
        return ()=>listeners.delete(name)
      }
    }
  },
  async runTransaction(fn){
    for(let attempt=0;;attempt++){
      const {transaction}=await call(':beginTransaction',{})
      const writes=[]
      const write=(ref,data,create=false)=>{
        writes.push({update:{name:base()+'/'+ref.path,fields:map(data,pack)},...(create?{currentDocument:{exists:false}}:{})})
      }
      const tx={
        async getAll(...refs){
          const documents=refs.map(r=>base()+'/'+r.path)
          const rows=await call(':batchGet',{documents,transaction})
          const byName=new Map(rows.map(r=>[r.found?.name||r.missing,snapshot(r.found)]))
          return documents.map(name=>byName.get(name))
        },
        get:async ref=>(await tx.getAll(ref))[0],
        set:write,create:(ref,data)=>write(ref,data,true),
        delete:ref=>{writes.push({delete:base()+'/'+ref.path})}
      }
      try{
        const result=await fn(tx)
        await call(':commit',{transaction,writes})
        report(writes)
        return result
      }catch(error){
        await call(':rollback',{transaction}).catch(()=>{})
        if(error.code!=='ABORTED'||attempt>=3)throw error
        await new Promise(resolve=>setTimeout(resolve,50*(attempt+1)))
      }
    }
  }
}

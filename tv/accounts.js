import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {newWallet,WalletError} from './wallet.js'
// Contas da Tera TV. O banco guarda só o resumo da senha e das sessões.
export const MAX_ACCOUNTS=15
const SESSION_MS=24*3600e3,WAIT_MS=5*60e3
const derive=promisify(scrypt)
const need=(ok,message)=>{if(!ok)throw new WalletError(message)}
const digest=token=>createHash('sha256').update(token).digest('hex')
export const cleanNick=nick=>String(nick??'').normalize('NFKC').trim().replace(/\s+/g,' ')
export const accountId=nick=>Buffer.from(cleanNick(nick).toLowerCase()).toString('base64url')
async function seal(password,salt=randomBytes(16).toString('hex')){
 return {salt,hash:(await derive(password,salt,32)).toString('hex')}
}
function checkPassword(password){need(typeof password==='string'&&password.length>=6&&password.length<=100,'A senha precisa de 6 a 100 caracteres.')}
export function createAccounts(store){
 const fails=new Map()
 function guard(id){
  const f=fails.get(id)
  need(!f||f.count<6||Date.now()-f.at>WAIT_MS,'Muitas tentativas. Aguarde cinco minutos.')
 }
 function miss(id){
  if(fails.size>500)fails.clear()
  const f=fails.get(id),old=f&&Date.now()-f.at<=WAIT_MS
  fails.set(id,{count:old?f.count+1:1,at:Date.now()})
 }
 const fresh=(sessions=[],token)=>[...sessions.filter(s=>Date.now()-s.at<SESSION_MS).slice(-4),{hash:digest(token),at:Date.now()}]
 return {
  async register(nick,password){
   nick=cleanNick(nick)
   need(/^[\p{L}\p{N}_. -]{1,22}$/u.test(nick),'Use de 1 a 22 letras ou números, com espaço, ponto, traço ou _.')
   checkPassword(password)
   const id=accountId(nick),token=randomBytes(32).toString('hex'),sealed=await seal(password)
   await store.create(id,{nick,...sealed,sessions:fresh([],token),at:Date.now()},newWallet(nick),MAX_ACCOUNTS)
   return {id,nick,session:id+'.'+token}
  },
  async login(nick,password){
   const id=accountId(nick);guard(id)
   const account=await store.account(id)
   // Mesmo custo com ou sem conta, para não revelar quais nicks existem.
   const {hash}=await seal(String(password??'').slice(0,100),account?.salt||'0'.repeat(32))
   if(!account||!timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(account.hash,'hex'))){miss(id);need(false,'Nick ou senha incorretos.')}
   fails.delete(id)
   const token=randomBytes(32).toString('hex')
   await store.updateAccount(id,a=>({...a,sessions:fresh(a.sessions,token)}))
   return {id,nick:account.nick,session:id+'.'+token}
  },
  async resume(session){
   const [id,token]=String(session??'').split('.')
   const account=id&&/^[a-f0-9]{64}$/.test(token||'')&&await store.account(id)
   const ok=account&&account.sessions?.some(s=>s.hash===digest(token)&&Date.now()-s.at<SESSION_MS)
   need(ok,'Sua sessão terminou. Entre novamente.')
   return {id,nick:account.nick,session}
  },
  async list(){return (await store.accounts()).map(({id,nick,at,wallet})=>({id,nick,at,balance:wallet?.balance??0,open:wallet?.tickets.filter(t=>t.status==='pending').length??0}))},
  // A senha nova aparece uma única vez, para o organizador repassar.
  async reset(id){
   const password=randomBytes(5).toString('hex'),sealed=await seal(password)
   await store.updateAccount(id,a=>({...a,...sealed,sessions:[]}))
   fails.delete(id)
   return password
  },
  remove:id=>store.remove(id)
 }
}
// Usado sem Firebase, só em testes locais. Nada fica gravado.
export function memoryStore(){
 const accounts=new Map(),wallets=new Map(),listeners=new Set()
 const emit=()=>{for(const f of listeners)f(new Map(wallets))}
 return {
  async create(id,account,wallet,max){
   need(!accounts.has(id),'Este nick já tem conta. Entre com a senha.')
   need(accounts.size<max,'As '+max+' contas da Tera TV já foram criadas. Fale com o organizador.')
   accounts.set(id,account);wallets.set(id,wallet);emit()
  },
  account:async id=>accounts.get(id),
  async updateAccount(id,fn){need(accounts.has(id),'Conta não encontrada.');accounts.set(id,fn(accounts.get(id)))},
  accounts:async()=>[...accounts].map(([id,a])=>({id,...a,wallet:wallets.get(id)})),
  async remove(id){accounts.delete(id);wallets.delete(id);emit()},
  async change(id,fn){
   const old=wallets.get(id);need(old,'Conta não encontrada.')
   const next=fn(old);if(next!==old){wallets.set(id,next);emit()}
   return next
  },
  subscribe(f){listeners.add(f);f(new Map(wallets));return ()=>listeners.delete(f)}
 }
}

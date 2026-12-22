import {place,settle,cashout,recharge,ranking,WalletError} from './wallet.js'
// Liga as carteiras às salas: publica saldos e ranking e paga assim que um jogo termina.
export function createBank(store,send){
 const sockets=new Set()
 let wallets=new Map(),ready=false,last=''
 const view=(ws,extra)=>{
  const user=wallets.get(ws.account)
  if(user)send(ws,{type:'wallet',user,...extra})
 }
 const seen=new WeakMap()
 store.subscribe(next=>{
  wallets=next;ready=true
  for(const ws of sockets){
   const user=wallets.get(ws.account),text=JSON.stringify(user)
   if(user&&seen.get(ws)!==text){seen.set(ws,text);view(ws)}
  }
  const top=JSON.stringify({type:'top',users:ranking(wallets.values())})
  if(top!==last){last=top;for(const ws of sockets)send(ws,top)}
 },()=>{ready=false;for(const ws of sockets)send(ws,{type:'walletError',message:'Apostas indisponíveis no momento. Tentando reconectar.'})})
 return {
  join(ws,session){sockets.add(ws);seen.set(ws,JSON.stringify(wallets.get(ws.account)));send(ws,{type:'account',nick:ws.nick,session});view(ws);if(last)send(ws,last)},
  leave(ws){sockets.delete(ws)},
  sockets:id=>[...sockets].filter(ws=>ws.account===id),
  createBook(room){
   let games=new Map(),cup=null,queue=Promise.resolve(),mark='',retry,again
   async function pay(){
    const target=cup
    // São no máximo quinze contas. A transação relê cada carteira antes de pagar.
    for(const id of [...wallets.keys()])await store.change(id,u=>settle(u,target))
   }
   function schedule(){
    clearTimeout(retry)
    queue=queue.then(async()=>{if(!ready)throw Error('Carteiras indisponíveis');await pay()})
     .catch(error=>{
      console.error('Apostas',error.code||error.message)
      retry=setTimeout(schedule,8000);retry.unref?.()
     })
    return queue
   }
   async function request(ws,d){
    const fail=(message,extra)=>send(ws,{type:'walletError',message,...extra})
    try{
     if(d.type==='topup')await store.change(ws.account,u=>recharge(u))
     else{
      if(!room.official||!cup)return fail('Apostas fechadas nesta transmissão.')
      if(!room.owner)return fail('Organizador desconectado. Aguarde a volta do sinal.')
      if(d.type==='bet')await store.change(ws.account,u=>place(u,d,games))
      if(d.type==='cash')await store.change(ws.account,u=>cashout(u,d,games,room.live))
     }
     send(ws,{type:'walletOk',action:d.type,id:d.id})
    }catch(error){
     if(error instanceof WalletError)return fail(error.message,{ticket:error.ticket,value:error.value})
     console.error('Apostas',error.code||error.message);fail('Não foi possível concluir. Tente de novo.')
    }
   }
   return {request,idle:()=>queue,close(){clearTimeout(retry);clearTimeout(again)},
    update(data){
     games=new Map(data.games.map(g=>[g.key,g]))
     if(!room.official||data.settles===false)return queue
     cup={games,past:new Map((data.past||[]).map(g=>[g.key,{...g,state:'done'}])),edition:Number(data.edition)||0}
     const next=JSON.stringify([data.edition,data.games.map(g=>[g.key,g.state==='done']),(data.past||[]).length])
     if(next===mark)return queue
     mark=next
     // Segunda passada: alcança uma aposta gravada no instante em que o jogo fechou.
     clearTimeout(again);again=setTimeout(schedule,4000);again.unref?.()
     return schedule()
    }}
  }
 }
}

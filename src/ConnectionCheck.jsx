import React, {useEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {getAuth} from 'firebase/auth'
import {doc, getDocFromServer, getFirestore} from 'firebase/firestore'
import {apiBase} from './api-base'
import {checkRTC} from './rtc-check'
import './connection.css'

function checkTV(signal) {
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(apiBase.replace(/^http/,'ws')+'/live')
    const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
    const samples=[]
    let ping
    function probe(){
      ping=performance.now()
      ws.send(JSON.stringify({type:'ping',at:samples.length+1}))
    }
    function stop(ok=false){
      signal.removeEventListener('abort',cancel)
      ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null
      if(ws.readyState===1) ws.send(JSON.stringify({type:'end'}))
      ws.close()
      if(ok) resolve(Math.round(samples.sort((a,b)=>a-b)[1])+' ms de ida e volta · mediana de 3 testes')
      else reject(Error('Sem resposta da TV'))
    }
    const cancel=()=>stop()
    signal.addEventListener('abort',cancel,{once:true})
    ws.onerror=ws.onclose=cancel
    ws.onopen=()=>ws.send(JSON.stringify({type:'host',secret}))
    ws.onmessage=({data})=>{
      try {
        const msg=JSON.parse(data)
        if(msg.type==='ready'&&ping==null)probe()
        else if(msg.type==='pong'&&msg.at===samples.length+1&&ping!=null){
          samples.push(performance.now()-ping)
          if(samples.length===3)stop(true)
          else probe()
        }
      }catch{stop()}
    }
  })
}

export default function ConnectionCheck({auth,db}){
  const dialog=useRef(null),run=useRef(null)
  const [rows,setRows]=useState([])
  const busy=rows.some(r=>!r.result)
  const failed=rows.some(r=>r.failed)
  useEffect(()=>()=>run.current?.abort(),[])
  function start(){
    run.current?.abort()
    const controller=run.current=new AbortController()
    const user=(auth || (db&&getAuth(db.app)))?.currentUser
    const checks=[
      ['Firebase · Firestore',async()=>{
        if(!auth&&!db) throw Error()
        try {
          const snap=await getDocFromServer(doc(db||getFirestore(auth.app),'teraClub','current'))
          if(snap.metadata.fromCache)throw Error()
          return 'Leitura confirmada pelo servidor'
        }catch(e){
          if(!user&&e.code==='permission-denied')return 'Servidor acessível. Entre para validar o acesso.'
          throw e
        }
      },'Leitura indisponível. Confira a rede e a permissão da conta.'],
      ['TeraClub · API',async signal=>{
        const options=user?{method:'POST',headers:{Authorization:'Bearer '+await user.getIdToken(true),'Content-Type':'application/json'},body:JSON.stringify({action:'usage'})}:{}
        const res=await fetch(apiBase+'/club/'+(user?'action':'config'),{...options,signal,cache:'no-store'})
        const data=await res.json()
        if(!res.ok||!(user?typeof data.enabled==='boolean':data.projectId&&data.apiKey))throw Error()
        return user?'Sessão e consulta autenticada confirmadas':'Configuração recebida'
      },user?'Confira a conexão e a sessão da conta.':'A API não respondeu corretamente.'],
      ['Tera TV · WebSocket',checkTV,'Sem resposta. A rede pode bloquear a transmissão.'],
      ['Tera TV · WebRTC',checkRTC,'Teste indisponível.']
    ]
    setRows(checks.map(([name])=>({name})))
    if(!dialog.current.open)dialog.current.showModal()
    checks.forEach(async ([name,check,error],i)=>{
      const limit=new AbortController()
      const timer=setTimeout(()=>limit.abort(),45000)
      const signal=AbortSignal.any([controller.signal,limit.signal])
      let result,label,failed=false
      try{
        result=await Promise.race([check(signal),new Promise((_,reject)=>signal.addEventListener('abort',reject,{once:true}))])
      if(typeof result==='object')({label,result}=result)
      }catch{
        result=limit.signal.aborted?'Sem resposta em 45 s. Teste de novo.':error
        failed=true
      }finally{clearTimeout(timer)}
      if(!controller.signal.aborted)setRows(prev=>prev.map((r,j)=>i===j?{name,result,label,failed}:r))
    })
  }
  return <>
    <button type="button" className="net-trigger" onClick={start}>Testar conexão</button>
    {createPortal(<dialog className="net-check" ref={dialog} aria-labelledby="net-title" onClose={()=>run.current?.abort()}>
      <h2 id="net-title">Conexão da Copa</h2>
      <div aria-live="polite">
        {rows.map(({name,result,label,failed})=><div key={name} className="net-row">
          <strong>{name}</strong><b data-bad={failed||label==='Indisponível'} data-uncertain={label==='Inconclusivo'}>{!result?'Testando…':failed?'Falhou':label||'OK'}</b>
          {result&&<span>{result}</span>}
        </div>)}
        <p>{busy?'O servidor pode levar até 45 segundos para responder.':failed?'Resolva as falhas antes de iniciar a Copa.':db?'O WebSocket mantém a transmissão quando a conexão direta falha.':'Entre e repita o teste para conferir as permissões da conta.'}</p>
      </div>
      <footer><button type="button" disabled={busy} onClick={start}>Testar de novo</button><button type="button" onClick={()=>dialog.current.close()}>Fechar</button></footer>
    </dialog>,document.body)}
  </>
}

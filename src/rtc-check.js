import {directLink} from '../tv/public/direct.js'

// Use the match protocol (including its unordered channel and echo), with
// signalling confined to this page. Local ICE alone cannot verify NAT traversal.
export function checkRTC(signal, link=directLink, timeout=8000){
  return new Promise(resolve=>{
    let host,viewer,echo=false,external=false,done=false
    function finish(){
      if(done)return
      done=true
      clearTimeout(timer)
      signal.removeEventListener('abort',finish)
      host?.close()
      viewer?.close()
      resolve(!echo
        ? {label:'Indisponível',result:'Canal local sem resposta. Se o WebSocket funcionar, a TV pode usá-lo como reserva.'}
        : external
          ? {label:'Provável',result:'Canal local e STUN funcionaram. A conexão direta depende também da rede de cada espectador.'}
          : {label:'Inconclusivo',result:'Canal local OK, sem endereço externo via STUN. A TV pode usar WebSocket.'})
    }
    const timer=setTimeout(finish,timeout)
    signal.addEventListener('abort',finish,{once:true})
    function relay(to,msg){
      if(done)return
      if(msg.ice?.type==='srflx'||/ typ srflx\b/.test(msg.ice?.candidate||''))external=true
      to.accept(msg)
      if(external&&echo)finish()
    }
    try{
      viewer=link(msg=>relay(host,msg),()=>{},()=>{
        echo=true
        if(external)finish()
      },finish)
      host=link(msg=>relay(viewer,msg),null,null,finish)
    }catch{finish()}
  })
}

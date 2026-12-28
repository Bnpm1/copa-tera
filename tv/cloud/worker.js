import {attachLive} from '../live.js'
import {clubHTTP} from '../club/http.js'
import {sendPhoto} from '../club/photos.js'
import {accounts,store,isAdmin} from '../club/viewers.js'
import {EventEmitter} from 'node:events'

class Socket extends EventEmitter {
  constructor(socket,clients){
    super()
    this.socket=socket
    clients.add(this)
    socket.addEventListener('message',event=>{
      const data=event.data
      if(typeof data!=='string'||Buffer.byteLength(data)>180224)return this.close(1009)
      this.emit('message',data)
    })
    socket.addEventListener('error',()=>this.terminate())
    socket.addEventListener('close',()=>{
      clients.delete(this)
      this.emit('close')
    })
    socket.accept()
  }
  get readyState(){return this.socket.readyState}
  get bufferedAmount(){return this.socket.bufferedAmount||0}
  send(data){this.socket.send(data)}
  close(code){if(this.readyState===1)this.socket.close(code)}
  terminate(){this.close(1011)}
}

export class Studio {
  constructor(ctx,env){
    this.env=env
    this.io=new EventEmitter()
    this.io.clients=new Set()
  }
  async fetch(request){
    const url=new URL(request.url)
    const path=url.pathname.slice(4)
    const origin=request.headers.get('Origin')
    if(!url.pathname.startsWith('/api/')||origin&&origin!==url.origin)return new Response(null,{status:403})
    if(path==='/healthz')return new Response('ok',{headers:{'Cache-Control':'no-store'}})
    const live=path==='/live'
    if(live && (request.headers.get('Upgrade')?.toLowerCase()!=='websocket'||origin!==url.origin))
      return new Response(null,{status:403})
    if(!live && !path.startsWith('/club/'))return new Response(null,{status:404})
    if(!this.env.TERA_ACCOUNT||!this.env.TERA_PROJECT||!this.env.TERA_WEB_KEY||!this.env.TERA_APP_ID)
      return new Response('Configuração incompleta',{status:503})
    if(live){
      // Origin was matched to this request above. Preview aliases can share a studio.
      if(!this.live)this.live=attachLive({io:this.io,accounts,store,isAdmin,pages:url.origin,studioOrigin:()=>true})
      const pair=new WebSocketPair()
      const socket=new Socket(pair[1],this.io.clients)
      this.io.emit('connection',socket,{headers:{origin,host:url.host},socket:{setNoDelay(){}}})
      return new Response(null,{status:101,webSocket:pair[0]})
    }
    let status=200,body
    const headers=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    const res={setHeader:(k,v)=>headers.set(k,v),writeHead:s=>{status=s},end:b=>{body=b}}
    if(path.startsWith('/club/photo/')&&request.method==='GET')await sendPhoto(res,path.slice(12))
    else{
      const req={method:request.method,headers:{authorization:request.headers.get('Authorization')},
        async *[Symbol.asyncIterator](){if(request.body)yield* request.body}}
      await clubHTTP(req,res,path,key=>!!this.live?.rooms.get(key)?.owner,id=>this.live?.kick(id))
    }
    return new Response(body,{status,headers})
  }
}
export {default} from './pages.js'

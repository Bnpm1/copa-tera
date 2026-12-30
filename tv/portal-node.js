import {portal} from './portal.js'

export async function portalNode(req,res,env,next) {
  try {
    const origin = (env.RENDER || req.socket.encrypted ? 'https://' : 'http://') + req.headers.host
    const init = {method:req.method, headers:req.headers}
    if (req.method==='POST' && req.url.split('?')[0]==='/__pi') {
      init.body=req
      init.duplex='half'
    }
    const request=new Request(origin+req.url,init)
    const ip=env.RENDER ? req.headers['x-forwarded-for']?.split(',').at(-1).trim() : req.socket.remoteAddress
    const blocked=await portal(request,env,ip)
    if (!blocked) return next()
    res.writeHead(blocked.status,Object.fromEntries(blocked.headers))
    res.end(Buffer.from(await blocked.arrayBuffer()))
  } catch {
    res.writeHead(500)
    res.end()
  }
}

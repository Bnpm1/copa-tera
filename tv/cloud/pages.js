export default {
  fetch(request,env){
    const url=new URL(request.url)
    if(!url.pathname.startsWith('/api/'))return env.ASSETS ? env.ASSETS.fetch(request) : new Response(null,{status:404})
    if(request.headers.has('Origin') && request.headers.get('Origin')!==url.origin)
      return new Response(null,{status:403})
    return env.STUDIO.get(env.STUDIO.idFromName('copa')).fetch(request)
  }
}

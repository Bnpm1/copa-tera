// Fallback for clients without the Firebase Web settings embedded at build time.
export async function onRequest({env={},request}) {
  if (request.method !== 'GET') return new Response(null,{status:405})
  const source=await fetch('https://tera-tv-tfy4.onrender.com/club/config',{
    headers:{'X-PI-Proxy':env.PI_PROXY,Origin:'https://projeto-faculdade.pages.dev'},redirect:'manual'
  })
  if (!source.ok) return new Response(null,{status:502})
  const {projectId,appId,apiKey,demo}=await source.json()
  if (demo!==false||projectId!=='copatera-845ef'||!apiKey||!appId)
    return new Response(null,{status:502})
  return Response.json({projectId,appId,apiKey,demo},{headers:{'Cache-Control':'no-store'}})
}

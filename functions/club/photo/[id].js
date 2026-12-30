// Only public immutable player portraits. Never forward cookies or client headers.
export async function onRequest({env={},request,params}) {
  if (request.method !== 'GET') return new Response(null,{status:405})
  if (!/^[a-f0-9]{32}$/.test(params.id)) return new Response(null,{status:404})
  const response = await fetch('https://tera-tv-tfy4.onrender.com/club/photo/'+params.id,{redirect:'manual',headers:{'X-PI-Proxy':env.PI_PROXY}})
  if (response.status!==200 || response.headers.get('Content-Type')!=='image/webp')
    return new Response(null,{status:response.status===404?404:502})
  return new Response(response.body,{headers:{
    'Content-Type':'image/webp','Cache-Control':'public, max-age=31536000, immutable',
    'X-Content-Type-Options':'nosniff'
  }})
}

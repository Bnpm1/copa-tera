// Narrow same-origin proxy. Render verifies the Firebase token and membership.
// A failed POST can already have committed, so never replay or follow redirects.
const sites = ['https://copa-tera.pages.dev','https://projeto-faculdade.pages.dev']
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const fail = (status,error) => Response.json({error},{status,headers})
export async function onRequest({env={},request}) {
  if (request.method !== 'POST') return fail(405,'Use POST.')
  const origin = new URL(request.url).origin
  if (!sites.includes(origin) || request.headers.get('Origin') !== origin) return fail(403,'Origem não permitida.')
  const token = request.headers.get('Authorization')
  if (!/^Bearer [^\s]+$/.test(token || '')) return fail(401,'Entre novamente.')
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json')
    return fail(415,'Envie JSON.')
  if (!request.body) return fail(400,'Pedido vazio.')
  if (Number(request.headers.get('Content-Length')) > 920000) return fail(413,'Envio grande demais.')
  const uncertain = 'Sem confirmação do servidor. Confira os dados antes de repetir a ação.'
  try {
    const upstream=await fetch('https://tera-tv-tfy4.onrender.com/club/action',{
      method:'POST', redirect:'manual', headers:{'X-PI-Proxy':env.PI_PROXY,Origin:origin,Authorization:token,'Content-Type':'application/json'},
      body:request.body,signal:AbortSignal.timeout(42000)
    })
    if (upstream.status>=300&&upstream.status<400 ||
        !upstream.headers.get('Content-Type')?.startsWith('application/json')) return fail(502,uncertain)
    return new Response(upstream.body,{status:upstream.status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}})
  } catch {
    return fail(502,uncertain)
  }
}

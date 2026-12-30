// Forward only the Tera TV handshake. Cloudflare pipes frames without JS processing.
export function onRequest({env={}, request }) {
  const origin = new URL(request.url).origin
  if (!['https://copa-tera.pages.dev','https://projeto-faculdade.pages.dev','https://projeto-faculdade2.pages.dev'].includes(origin)) return new Response(null, {status:403})
  if (request.headers.get('Origin') !== origin) return new Response(null, { status: 403 })
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
    return new Response(null, { status: 426 })
  return fetch('https://tera-tv-tfy4.onrender.com/live', {
    headers: { 'X-PI-Proxy':env.PI_PROXY, Upgrade: 'websocket', Origin: origin },
    redirect: 'manual',
  })
}

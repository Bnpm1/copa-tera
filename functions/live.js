// Forward only the Tera TV handshake. Cloudflare pipes frames without JS processing.
export function onRequest({ request }) {
  const origin = 'https://copa-tera.pages.dev'
  if (request.headers.get('Origin') !== origin) return new Response(null, { status: 403 })
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
    return new Response(null, { status: 426 })
  return fetch('https://tera-tv-tfy4.onrender.com/live', {
    headers: { Upgrade: 'websocket', Origin: origin },
    redirect: 'manual',
  })
}

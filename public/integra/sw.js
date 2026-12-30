// No private data or bundles in Cache Storage. Always use the current release.
self.addEventListener('fetch', event=>{
 const request=event.request
 if(request.mode!=='navigate'||!request.url.startsWith(self.registration.scope))return
 event.respondWith(fetch(request).catch(()=>new Response(
  '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Projeto Integrador</title><body style="background:#05070f;color:white;padding:8%;font:18px system-ui"><h1>Projeto Integrador</h1><p>Conecte-se à internet para continuar.</p><a style="color:#19e3ff" href="/integra/">Tentar de novo</a></body></html>',
  {headers:{'Content-Type':'text/html; charset=utf-8'}})))
})

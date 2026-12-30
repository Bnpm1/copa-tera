const ttl = 8 * 3600
const failures = new Map()
const encoder = new TextEncoder()
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('')

async function sign(key, text) {
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(text)))
}

async function validSession(request, key, name, now) {
  const token = request.headers.get('Cookie')?.split(/;\s*/).find(s => s.startsWith(name+'='))?.slice(name.length+1)
  const match = /^(\d{10})\.([a-f0-9]{64})$/.exec(token || '')
  if (!match || Number(match[1]) <= now) return false
  const bytes = Uint8Array.from(match[2].match(/../g), b => parseInt(b,16))
  return crypto.subtle.verify('HMAC',key,bytes,encoder.encode(match[1]))
}

// null libera a requisição para o login original ou para o recurso solicitado.
export async function portal(request, env, ip) {
  const url = new URL(request.url)
  if (request.method === 'GET' && /^\/club(?:\/(?:index\.html)?)?$/.test(url.pathname)) {
    url.pathname = '/integra/'
    return Response.redirect(url.href, 302)
  }
  // Os endereços individuais gerados pelo Pages não são pontos de entrada.
  if (url.hostname.endsWith('.pages.dev') && !['projeto-faculdade.pages.dev','projeto-faculdade2.pages.dev'].includes(url.hostname))
    return new Response(null,{status:404})
  if (request.method==='GET' && ['/favicon.svg','/favicon.png','/apple-touch-icon.png'].includes(url.pathname)) return null
  const user = env.PI_USER?.trim(), pin = env.PI_PIN, secret = env.PI_SECRET
  const headers = {'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}
  const deny = status => new Response(null,{status,headers})
  if (!user || !/^\d{6}$/.test(pin) || !(secret?.length >= 32))
    return new Response('Acesso acadêmico ainda não configurado.',{status:503,headers})

  const secure = url.protocol === 'https:'
  const name = secure ? '__Host-pi' : 'pi_local'
  const now = Math.floor(Date.now()/1000)
  const key = await crypto.subtle.importKey('raw',encoder.encode(JSON.stringify([secret,url.origin,user,pin])),
    {name:'HMAC',hash:'SHA-256'},false,['sign','verify'])

  if (url.pathname === '/__pi') {
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin) return deny(403)
    if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded') ||
        !(Number(request.headers.get('Content-Length')) > 0 && Number(request.headers.get('Content-Length')) <= 512)) return deny(400)
    // Limite local ao processo ou isolado. Em produção use também o limite do Cloudflare.
    const previous = failures.get(ip)
    const entry = previous?.until > now ? previous : {count:0,until:now+300}
    if (entry.count >= 5) return deny(429)
    if (failures.size >= 4096 && !previous) failures.delete(failures.keys().next().value)
    failures.set(ip,entry)
    entry.count++
    const fields = new URLSearchParams(await request.text())
    if (fields.get('user')?.trim() !== user || fields.get('pin') !== pin) return deny(401)
    failures.delete(ip)
    const exp = String(now+ttl)
    headers['Set-Cookie'] = name+'='+exp+'.'+await sign(key,exp)+'; Path=/; Max-Age='+ttl+'; HttpOnly; SameSite=Lax'+(secure?'; Secure':'')
    return new Response(null,{status:204,headers})
  }
  if (await validSession(request,key,name,now)) return null
  if (request.method !== 'GET' || !request.headers.get('Accept')?.includes('text/html') ||
      request.headers.has('Upgrade')) return deny(401)

  const nonce = crypto.randomUUID()
  headers['Content-Type']='text/html; charset=utf-8'
  headers['Content-Security-Policy']="default-src 'none'; img-src 'self' data:; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
  return new Response(page(nonce),{headers})
}

function page(nonce) {
  return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="/favicon.svg?pi=1"><link rel="apple-touch-icon" href="/apple-touch-icon.png?pi=1"><title>Acesso acadêmico | Projeto Integrador</title>
<style nonce="${nonce}">
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:32px;background:#f2f6fb;color:#142c50;font:16px Arial,sans-serif}
main{width:min(100%,1020px);background:white;box-shadow:0 20px 65px #18395d12;border-radius:20px;overflow:hidden}
header{display:grid;grid-template-columns:7fr 3fr}
section,form{padding:clamp(32px,5vw,62px)}
section{align-self:center;padding-block:70px}
h1{font-size:clamp(32px,4.1vw,52px);letter-spacing:-.055em;margin:0}
p{font-size:clamp(16px,1.7vw,21px);color:#38567b;line-height:1.45;margin:17px 0 0}
small{display:block;border-top:1px solid #ccdeed;margin-top:38px;padding-top:24px;color:#096879;font-size:15px}
aside{display:grid;place-items:center;background:radial-gradient(circle, transparent 114px,#ffffff3d 115px,transparent 116px 144px,#ffffff3d 145px,transparent 146px 174px,#ffffff3d 175px,transparent 176px),linear-gradient(135deg,#102d52,#086475)}
aside svg{width:62%;max-width:185px}
svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:21px}
form{border-top:1px solid #e0e9f3;padding-block:36px 44px}
h2{font-size:23px;letter-spacing:-.035em;margin:0 0 26px;display:flex;align-items:center;gap:10px}
h2 svg{color:#067383;width:24px}
.fields{display:grid;grid-template-columns:1fr 1fr auto;gap:22px;align-items:end}
label{display:block;font-weight:600;font-size:14px;margin-bottom:9px}
.box{position:relative;color:#57708a}
.box>svg{position:absolute;top:16px;left:16px}
input,button{font:inherit;border-radius:10px;height:52px}
input{width:100%;min-width:0;border:1px solid #c5d5e4;color:#152f52;padding:0 45px;background:#fcfdff}
input::placeholder{color:#61758c}
:focus-visible{outline:3px solid #28a899;outline-offset:2px}
button{cursor:pointer;display:flex;align-items:center;justify-content:center;border:0}
#show{position:absolute;right:0;top:0;background:none;color:inherit;width:46px}
#show[aria-pressed=true] path:last-child{display:block}
#enter{background:#0b6476;color:white;gap:20px;padding:0 30px;font-weight:600}
#enter:hover{background:#10455f}
#enter:disabled{opacity:.65}
[role=alert]:not(:empty){margin-top:18px;color:#a32936;font-size:15px}
@media(max-width:850px){.fields{grid-template-columns:1fr 1fr}#enter{grid-column:1/-1}}
@media(max-width:640px){
body{padding:16px}main{border-radius:16px}header{display:flex;flex-direction:column-reverse}
aside{height:104px;background-size:auto}aside svg{width:90px}
section,form{padding:26px 22px}h1{font-size:clamp(24px,7vw,34px)}p{margin-top:10px}
small{margin-top:20px;padding-top:16px;font-size:13px}.fields{grid-template-columns:1fr;gap:18px}
h2{font-size:21px;margin-bottom:20px}}
</style></head><body>
<main><header><section>
<h1>Projeto Integrador (P.I.)</h1>
<p>Análise e Desenvolvimento de Sistemas — ADS</p>
<small>Projeto acadêmico independente · UNINTER</small>
</section><aside aria-hidden="true"><svg viewBox="0 0 190 140"><g stroke-width="12" stroke="white"><path d="M46 32 8 70l38 38M144 32l38 38-38 38"/><path stroke="#6ce4d3" d="M113 13 77 127"/></g></svg></aside></header>
<form method="post" action="/__pi">
<h2><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/></svg>Acesso restrito</h2>
<div class="fields">
<div><label for="user">Usuário</label><div class="box">
<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>
<input id="user" name="user" autocomplete="username" autocapitalize="none" required maxlength="64" placeholder="Digite seu usuário"></div></div>
<div><label for="pin">Senha</label><div class="box">
<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="16" cy="8" r="6"/><path d="M12 12 3 21h5v-3h3v-3l2-2M17 7h.1"/></svg>
<input id="pin" name="pin" type="password" autocomplete="current-password" inputmode="numeric" pattern="[0-9]{6}" required maxlength="6" placeholder="6 dígitos">
<button id="show" type="button" aria-label="Mostrar senha" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path display="none" d="m3 3 18 18"/></svg></button></div></div>
<button id="enter">Entrar <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></button>
</div><div role="alert"></div></form></main>
<script nonce="${nonce}">
const form=document.querySelector('form'), pin=form.elements.pin, toggle=document.querySelector('#show')
const alertBox=document.querySelector('[role=alert]'), submit=document.querySelector('#enter')
toggle.onclick=()=>{
  pin.type=pin.type==='password'?'text':'password'
  toggle.setAttribute('aria-pressed',pin.type==='text')
}
form.onsubmit=async event=>{
  event.preventDefault()
  submit.disabled=true
  alertBox.textContent=''
  try {
    const response=await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form))})
    if(response.status===204){location.reload();return}
    alertBox.textContent=response.status===429?'Muitas tentativas. Aguarde cinco minutos.':
      response.status===401?'Usuário ou senha incorretos.':'Acesso indisponível. Tente novamente.'
    pin.select()
  } catch {alertBox.textContent='Confira sua conexão e tente novamente.'}
  submit.disabled=false
}
</script></body></html>`
}

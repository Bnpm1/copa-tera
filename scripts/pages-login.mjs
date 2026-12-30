// Use only the public Firebase Web fields already returned to the browser.
import { build } from 'vite'
import { json } from 'node:stream/consumers'
async function publicConfig() {
  if (!process.argv.includes('--pages')) return json(process.stdin)
  if (process.env.VITE_FIREBASE_WEB_CONFIG)
    return { ...JSON.parse(process.env.VITE_FIREBASE_WEB_CONFIG), demo: false }
  const response = await fetch('https://tera-tv-tfy4.onrender.com/club/config', {
    headers: { 'X-PI-Proxy':process.env.PI_PROXY||'', Origin: 'https://projeto-faculdade.pages.dev' }, signal: AbortSignal.timeout(60000)
  })
  if (!response.ok) throw Error('Falha ao carregar configuração pública. HTTP ' + response.status)
  return response.json()
}
if (process.env.VITE_EDGE === '1') {
  // Preview and production edge deployments use different Firebase projects.
  delete process.env.VITE_FIREBASE_WEB_CONFIG
} else {
  const { projectId, apiKey, appId, demo } = await publicConfig()
  if (demo !== false || projectId !== 'copatera-845ef' ||
      !/^AIza[\w-]{35}$/.test(apiKey) || !/^1:\d+:web:[a-f0-9]+$/.test(appId)) {
    throw Error('Configuração pública do Firebase inválida para a Copa Tera.')
  }
  process.env.VITE_FIREBASE_WEB_CONFIG = JSON.stringify({ projectId, apiKey, appId })
}
await build()
await import('./pages.mjs')

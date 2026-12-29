// Use only the public Firebase Web fields already returned to the browser.
import { build } from 'vite'
import { json } from 'node:stream/consumers'
const { projectId, apiKey, appId, demo } = await json(process.stdin)
if (demo !== false || projectId !== 'copatera-845ef' ||
    !/^AIza[\w-]{35}$/.test(apiKey) || !/^1:\d+:web:[a-f0-9]+$/.test(appId)) {
  throw Error('Configuração pública do Firebase inválida para a Copa Tera.')
}
process.env.VITE_FIREBASE_WEB_CONFIG = JSON.stringify({ projectId, apiKey, appId })
await build()
await import('./pages.mjs')

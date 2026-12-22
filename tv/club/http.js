import { balance, daily } from './quota.js'
import { auth, transact, demo, db, member } from './service.js'
import { check, ClubError } from './state.js'
import { readImage } from './image.js'
import { savePhoto } from './photos.js'
import { manage } from './viewers.js'
import { WalletError } from '../wallet.js'
const limits = new Map()
export async function clubHTTP(req, res, path, live, kick) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  try {
    if (path === '/club/config' && req.method === 'GET') {
      const { TERA_PROJECT: projectId, TERA_WEB_KEY, TERA_APP_ID } = process.env
      check(demo || (TERA_WEB_KEY && TERA_APP_ID), 'Configuração incompleta.', 503)
      return res.end(
        JSON.stringify({ projectId, apiKey: TERA_WEB_KEY || 'demo-key', appId: TERA_APP_ID || 'demo', demo }),
      )
    }
    check(req.method === 'POST' && path === '/club/action', 'Caminho inválido.', 404)
    const bearer = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    check(bearer, 'Entre novamente.', 401)
    const token = await auth.verifyIdToken(bearer, true).catch(() => null)
    check(token, 'Sua sessão expirou.', 401)
    const minute = Math.floor(Date.now() / 60000)
    if (!limits.has(minute)) {
      limits.clear()
      limits.set(minute, new Map())
    }
    const hits = limits.get(minute),
      count = hits.get(token.uid) || 0
    check(count < 35, 'Muitas operações. Aguarde um minuto.', 429)
    hits.set(token.uid, count + 1)
    let size = 0,
      chunks = []
    for await (const chunk of req) {
      size += chunk.length
      check(size <= 920000, 'Envio grande demais.', 413)
      chunks.push(chunk)
    }
    const cmd = JSON.parse(Buffer.concat(chunks).toString())
    if (cmd.action === 'broadcast' && cmd.channel !== null)
      check(
        /^[a-f0-9]{64}$/.test(cmd.channel) && live(cmd.channel),
        'Use o link de espectador de uma transmissão ativa.',
      )
    if (cmd.action === 'usage') {
      const user = await db.runTransaction((tx) => member(tx, token))
      const usage = (await db.doc('teraUsage/images').get()).data()
      const now = Date.now()
      return res.end(
        JSON.stringify({
          ...balance(daily(usage, now), user.club || 'admin', now),
          enabled: !!process.env.GEMINI_API_KEY && process.env.TERA_FREE_AI === '1',
        }),
      )
    }
    if (Object.hasOwn(manage, cmd.action)) {
      const user = await db.runTransaction((tx) => member(tx, token))
      check(user.role === 'admin', 'Acesso não autorizado.', 403)
      check(cmd.action === 'viewers' || (typeof cmd.id === 'string' && /^[\w-]{1,120}$/.test(cmd.id)), 'Conta inválida.')
      const { kick: id, ...reply } = await manage[cmd.action](cmd)
      if (id) kick?.(id)
      return res.end(JSON.stringify(reply))
    }
    const output = ['image','imageWait','imageCancel'].includes(cmd.action) ? await readImage(token, cmd)
      : ['photo', 'photos'].includes(cmd.action) ? await savePhoto(token, cmd) : await transact(token, cmd)
    res.end(JSON.stringify(output))
  } catch (error) {
    if (error instanceof WalletError) error = new ClubError(error.message)
    if (!(error instanceof ClubError)) console.error('TeraClub', error.code || error.name)
    res.writeHead(error instanceof ClubError ? error.status : 400)
    res.end(
      JSON.stringify({
        error:
          error instanceof ClubError
            ? error.message
            : 'Falha ao validar ou salvar. Confira os dados e tente novamente.',
      }),
    )
  }
}

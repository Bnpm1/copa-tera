import { generationConfig, parseCandidate, prompt } from './ratings.js'
export { preview } from './ratings.js'
import { check, ClubError } from './state.js'
import { db, member } from './service.js'

export async function readImage(token, cmd, request = fetch) {
  const key = process.env.GEMINI_API_KEY
  check(key && process.env.TERA_FREE_AI === '1', 'IA indisponível. Use a escalação manual.', 503)
  check(
    typeof cmd.image === 'string' && cmd.image.length <= 700000 && /^\/9j\/[A-Za-z0-9+/]+=*$/.test(cmd.image),
    'Envie uma imagem JPEG menor.',
  )
  await db.runTransaction(async (tx) => {
    const user = await member(tx, token)
    const state = JSON.parse((await tx.get(db.doc('teraClub/current'))).data()?.data || 'null')
    check(
      state?.phase === 'preparation' &&
        !state.frozen &&
        !state.blocked?.includes(user.club) &&
        (user.role === 'admin' || (state.allowAI ?? state.full) === true),
      'Edição de elenco bloqueada.',
      403,
    )
    const now = Date.now(),
      day = new Date(now).toISOString().slice(0, 10)
    const ref = db.doc('teraUsage/images')
    const usage = (await tx.get(ref)).data()
    const counter = usage?.day === day ? usage : { day, total: 0, users: {}, last: 0 }
    const id = user.club || 'admin',
      count = counter.users[id] || 0
    check(
      now - counter.last >= 15000 && counter.total < 18 && count < 3,
      'Limite de IA atingido. Aguarde ou use a edição manual.',
      429,
    )
    counter.total++
    counter.users[id] = count + 1
    counter.last = now
    tx.set(ref, counter)
  })
  try {
    const response = await request(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent',
      {
        method: 'POST',
        signal: AbortSignal.timeout(30000),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType: 'image/jpeg', data: cmd.image } },
              ],
            },
          ],
          generationConfig,
        }),
      },
    )
    // Never return provider text, headers, image contents or credentials to the client.
    if (!response.ok) {
      const issue = {
        400: 'O Gemini recusou a solicitação. Confira a configuração da API e o formato da imagem.',
        401: 'A autenticação do Gemini falhou. Avise a organização.',
        403: 'O Google não autorizou o acesso ao Gemini. Confira as restrições da chave e do projeto.',
        404: 'O modelo gratuito não está disponível para este projeto.',
        429: 'O limite do Gemini foi atingido. Confira a cota gratuita no AI Studio antes de tentar novamente.',
      }
      throw new ClubError(
        issue[response.status] || 'Gemini temporariamente indisponível. Use a edição manual.',
        response.status === 429 ? 429 : 503,
      )
    }
    const candidate = (await response.json()).candidates?.[0]
    if (!candidate || (candidate.finishReason && candidate.finishReason !== 'STOP'))
      throw new ClubError('O Gemini não completou a leitura. Use um recorte menor ou edite manualmente.', 422)
    const { result, counts } = parseCandidate(candidate)
    // Aggregate diagnostics only. Never log names, values or provider payloads.
    console.info('club-image-ratings', counts)
    return result
  } catch (error) {
    if (error instanceof ClubError) throw error
    if (error instanceof SyntaxError)
      throw new ClubError('O Gemini não retornou um elenco válido. Confira a imagem.', 422)
    if (error.name === 'TimeoutError')
      throw new ClubError('A leitura excedeu 30 segundos. Tente um recorte menor.', 504)
    throw new ClubError('Falha de comunicação com o Gemini. Use a edição manual.', 503)
  }
}

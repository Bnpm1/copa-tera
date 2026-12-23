import { viewports } from './club-viewports.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const base = 'http://127.0.0.1:' + (process.env.TEST_PORT || '5173')
const config = await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: base } }).then((r) =>
  r.json(),
)
assert(config.demo)
const users = readFileSync(process.argv[2], 'utf8')
  .trim()
  .split('\n')
  .map((row) => JSON.parse(row))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const errors = []
const button = (p, name) => p.getByRole('button', { name, exact: true }).first()
const click = (p, name) => button(p, name).click()
const page = async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } })
  const p = await context.newPage()
  p.setDefaultTimeout(18000)
  if (process.env.TEST_API_PORT) {
    const port=Number(process.env.TEST_API_PORT)
    assert((await fetch('http://127.0.0.1:'+port+'/club/config',{headers:{Origin:base}}).then(r=>r.json())).demo)
    await p.route('http://127.0.0.1:8899/club/**', route=>route.continue({url:route.request().url().replace(':8899/',':'+port+'/')}))
  }
  p.on('pageerror', (e) => errors.push(e.stack))
  return p
}
const login = async (n) => {
  const p = await page()
  await p.goto(base + (n ? '/club/' : '/?oficial'))
  await p.locator('[name=login]').fill(users[n].login)
  await p.locator('[name=password]').fill(users[n].password)
  await p.locator('[name=password]').press('Enter')
  await (n ? button(p, 'Sair') : p.locator('.tera-header')).waitFor()
  return p
}
try {
  const host = await login(0)
  if (await button(host, 'Publicar 13 clubes').count()) await click(host, 'Publicar 13 clubes')
  if (await button(host, 'Reabrir preparação').count()) await click(host, 'Reabrir preparação')
  await click(host, 'Organização')
  await host.getByText(/Escalações confirmadas/).waitFor()
  if (process.argv.includes('--seed')) {
    console.log('13 clubes publicados')
    process.exitCode = 0
  } else {
    const [a, b] = await Promise.all([login(1), login(2)])
    await a.reload()
    await button(a, 'Minha escalação').waitFor()
    console.log('Sessão persistente e dois presidentes')
    for (const [width, height] of viewports) {
      await a.setViewportSize({ width, height })
      for (const nav of await a.locator('nav button').all()) {
        await nav.click()
        await a.locator("main section:not([role=status])").first().waitFor()
        const layout = await a.evaluate(() => ({
          w: document.documentElement.scrollWidth,
          visible: !!document.querySelector('main section'),
        }))
        assert(layout.w <= width && layout.visible, JSON.stringify(layout) + ' / ' + width)
      }
    }
    console.log('45 visualizações das abas')
    await click(a, 'Meu clube')
    await a.context().setOffline(true)
    await a.waitForTimeout(1000)
    await a.context().setOffline(false)
    await button(a, 'Confirmar escalação').waitFor()
    const suffix = String(Date.now()).slice(-5)
    for (const [i, p] of [a, b].entries()) {
      await click(p, 'Editar clube')
      await p.getByLabel('Nome do clube').fill('Clube ' + i + ' ' + suffix)
      await click(p, 'Minha escalação')
      await p.getByLabel('Formação').selectOption('4-4-2')
      await p.locator('.card').nth(1).click()
      await p.getByText(/toque em outra carta para trocar/).waitFor()
      await p.locator('.card').nth(2).click()
      await click(p, 'Confirmar escalação')
      await p.getByText('Escalação confirmada.', { exact: true }).waitFor()
    }
    await host
      .getByText(/Clube 0 /)
      .first()
      .waitFor({ state: 'attached' })
    await host.getByText(/Escalações confirmadas · 2/).waitFor()
    console.log('Duas alterações e confirmações na Copa após reconexão')
    if (await button(host, 'Liberar leitura por IA').count())
      await click(host, 'Liberar leitura por IA')
    if (await button(host, 'Proteger atributos e nomes').count())
      await click(host, 'Proteger atributos e nomes')
    await click(a, 'Importar por IA')
    await a.getByText(/Apenas formação e vagas/).waitFor()
    await a.getByLabel('Imagem do elenco').setInputFiles('avaliacao-teraclub/permissoes/parte0.jpg')
    await a.route('**/club/action', route => route.fulfill({json: {
      formation: '4-3-3', players: [{name:'Teste protegido', pos:'GOL', uncertain:true, attributes:{ref:83}}],
    }}), { times: 1 })
    await click(a, 'Ler imagem')
    await a.getByText(/Revisar atributos visíveis/).click()
    assert(await a.locator('input[type=checkbox]').isDisabled())
    assert(!(await a.getByLabel('Nome lido 1').isEditable()))
    await a.getByLabel('Vincular ao titular 1').selectOption({index:1})
    await click(a, 'Aplicar apenas escalação')
    await a.getByLabel('Formação').waitFor()
    assert.equal(await a.getByLabel('Formação').inputValue(), '4-3-3')
    assert.equal(await a.locator('.pitch .card').count(), 11)
    assert.equal(await a.getByText('Teste protegido',{exact:true}).count(), 0)
    await click(a, 'Descartar rascunho')
    console.log('Prévia tática sem edição de nomes ou notas OK')
    if (await button(host, 'Liberar edição completa').count())
      await click(host, 'Liberar edição completa')
    await click(a, 'Importar por IA')
    await a.getByText(/Marque os atributos visíveis/).waitFor()
    await a.getByLabel('Imagem do elenco').setInputFiles('tv/public/lim-escudo.webp')
    await click(a, 'Ler imagem')
    await a.getByText(/IA indisponível/).waitFor()
    await a.route(
      '**/club/action',
      (route) =>
        route.fulfill({
          json: { players: [{ name: 'Incerto', pos: '', uncertain: true, attributes: { ref: 83 } }], formation: '4-3-3' },
        }),
      { times: 1 },
    )
    await click(a, 'Ler imagem')
    assert.equal(await a.getByLabel('Vincular ao titular 1').inputValue(), '')
    await a.getByText(/Revisar atributos visíveis/).click()
    await a.locator('input[type=checkbox]').check()
    await a.getByLabel('Nome lido 1').fill('Corrigido')
    await a.getByLabel('Posição lida 1').selectOption('GOL')
    await a.getByLabel('Vincular ao titular 1').selectOption({ index: 1 })
    await click(a, 'Aplicar ao rascunho')
    await button(a, 'Descartar rascunho').waitFor()
    await a.getByText(/Atributos · 10/).click()
    assert.equal(await a.getByLabel('Reflexos').inputValue(), '83')
    await click(a, 'Descartar rascunho')
    console.log('IA desligada e prévia simulada corrigida e descartada')
    await a.locator('nav button').nth(3).click()
    await b.locator('nav button').nth(3).click()
    await a.locator('.swap-grid').last().locator('button').nth(2).click()
    await a.getByText('Comparar os 31 atributos').click()
    assert.equal(await a.locator('.compare-stat').count(), 31)
    await click(a, 'Enviar proposta')
    await click(b, 'Somente pendentes')
    await b.getByText('Aguardando sua resposta',{exact:true}).first().waitFor()
    await b.getByText(/^Avisos/).click()
    await b.getByRole('button',{name:/Aguardando resposta ·/}).click()
    await b.getByRole('button',{name:/^Recebidas ·/ ,pressed:true}).waitFor()
    await click(b,'Conferir jogadores')
    await b.getByText(/Você já recebeu esta oferta/).waitFor()
    assert(await button(b,'Enviar proposta').isDisabled())
    await b.locator('.trade-deltas').waitFor()
    assert.equal(await b.locator('.compare-stat').count(),31)
    if(process.env.SHOTS)await b.locator('.trade-deltas').screenshot({path:process.env.SHOTS+'/troca.png'})
    await click(b, 'Contrapropor')
    await b.locator('.swap-grid').first().locator('button').nth(3).click()
    await click(b, 'Enviar contraproposta')
    let confirmations=0
    const approve=d=>{confirmations++;return d.accept()}
    a.on('dialog',approve)
    await click(a, 'Aceitar')
    await button(a, 'Aceitar').waitFor({ state: 'detached' })
    a.off('dialog',approve)
    assert.equal(confirmations,2)
    await a.getByText('Operação registrada.', { exact: true }).waitFor()
    await b
      .locator('.bar')
      .getByText(/Troca confirmada/)
      .waitFor()
    await click(a, 'Histórico de trocas concluídas')
    await a
      .locator('article')
      .filter({ hasText: /^#[0-9]+/ })
      .first()
      .waitFor()
    const historySearch=a.getByLabel('Buscar por jogador ou clube')
    await historySearch.fill('ClubeInexistente987')
    assert.equal(await a.locator('article').filter({hasText:/^#[0-9]+/}).count(),0)
    await historySearch.fill('kmk')
    await a.getByLabel('Resultado da negociação').selectOption('accept')
    await a.locator('article').filter({hasText:/^#[0-9]+.*Aceita/}).first().waitFor()
    console.log('Aviso direto, comparação recebida, filtro de histórico e aceite OK')
    await click(a, 'Minha escalação')
    await a.locator(".pitch").waitFor()
    assert.equal(await a.locator('.card').count(), 11)
    console.log('Proposta, contraproposta, aceite, notificação e histórico pela interface')
    await click(host, 'Transmitir na TERA TV')
    await click(host, 'Criar transmissão')
    const link = await host.getByLabel('Link do espectador').inputValue()
    await host.keyboard.press('Escape')
    const tv = await page()
    let frames = 0,
      info
    tv.on('websocket', (ws) =>
      ws.on('framereceived', ({ payload }) => {
        const d = JSON.parse(payload)
        if (d.type === 'frame') frames++
        if (d.type === 'info' && d.intro) info = d
      }),
    )
    await tv.goto(link)
    await tv.locator('#join button:enabled').waitFor()
    await tv.locator('#nick').fill('Evidencia');await tv.locator('#password').fill('segredo1')
    await tv.locator('#join button[value=create]').click()
    await tv.locator('#toggleChat').waitFor()
    await host.locator('#format').selectOption('league')
    await click(host, 'Criar campeonato')
    const choices = host.locator('.ft-eligible button')
    for (let i = 2; i < 13; i++) await choices.nth(i).click()
    await host.locator('.setup-submit button').click()
    await host.getByText(/TeraClub · Em andamento/).waitFor()
    assert(await button(a, 'Confirmar escalação').isDisabled())
    await click(host, 'Rodar Jogo Ao Vivo')
    await tv.locator('#intro h2').waitFor()
    assert(
      info.teams.every((t) => t.name.endsWith(suffix) && t.players.length === 11 && t.formation === '4-4-2'),
    )
    console.log('Bloqueio, pré-jogo, 22 titulares da TV')
    await click(host, 'Pular')
    await tv.locator('#phase').filter({ hasText: '1º tempo' }).waitFor()
    await tv.locator('#pip').click()
    await tv.locator('#pip[aria-pressed=true]').waitFor()
    console.log('PiP', await tv.locator('#pip').textContent())
    await tv.locator('#pip').click()
    await tv.locator('#pip[aria-pressed=false]').waitFor()
    await tv.evaluate(() => Object.defineProperty(document, 'pictureInPictureEnabled', { value:false, configurable:true }))
    await tv.locator('#pip').click()
    await tv.locator('body.mini-field').waitFor()
    await tv.locator('#pip').click()
    await tv.locator('body.mini-field').waitFor({ state:'detached' })
    console.log('Fechamento e miniatura local sem suporte nativo OK')
    // Chromium headless keeps all targets visible. Suppress rAF and trigger the hidden-page path.
    await host.evaluate(() => {
      window.oldRAF = window.requestAnimationFrame
      window.requestAnimationFrame = () => 0
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const before = frames
    await tv.waitForTimeout(3500)
    console.log('Quadros com rAF suspenso', frames - before)
    assert(frames - before > 15)
    await host.evaluate(() => {
      delete document.hidden
      window.requestAnimationFrame = window.oldRAF
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await click(host, 'Pular p/ Fim')
    await click(a, 'Competições')
    await a.locator('section').getByText(/, encerrada$/).waitFor()
    await click(a, 'Campeões')
    await a.locator('.cups button').filter({ hasText: /Copa #/ }).first().click()
    await a.getByText(/^Arquivo #/).waitFor()
    await host.keyboard.press('Escape')
    await click(host, 'Campeonato')
    await click(host, 'Coroar campeão e encerrar')
    await host.getByRole('dialog').waitFor()
    await host.keyboard.press('Escape')
    await host.getByText(/^Edição #\d+ encerrada/).waitFor()
    await click(host, 'Organização')
    await host.getByText(/TeraClub · Preparação/).waitFor()
    assert.deepEqual(errors, [])
    console.log('Placar, arquivo e reabertura OK')
  }
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}

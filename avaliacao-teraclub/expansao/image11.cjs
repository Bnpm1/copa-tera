const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const origin = 'http://127.0.0.1:4173'
  assert(
    (await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: origin } }).then((r) => r.json()))
      .demo,
  )
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const p = await browser.newPage()
    const u = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8').split('\n')[0])
    await p.goto(origin + '/club/')
    await p.fill('[name=login]', u.login)
    await p.fill('[name=password]', u.password)
    await p.press('[name=password]', 'Enter')
    await p.locator('nav button').nth(2).click()
    let sent = 0
    const names = [
      'Alfa do Vale',
      'Beto Lunar',
      'Ciro Dourado',
      'Duna Norte',
      'Eco da Serra',
      'Favo Azul',
      'Giro Solar',
      'Hera Verde',
      'Íris do Sul',
      'Jade Celeste',
      'Kiko Nuvem',
    ]
    const pos = 'GOL LD ZAG ZAG LE VOL MC MEI PE PD CA'.split(' ')
    await p.route('**/club/action', (route) => {
      const cmd = route.request().postDataJSON()
      if (cmd.action === 'usage') return route.continue()
      assert.equal(cmd.action, 'image')
      assert(cmd.image.startsWith('/9j/') && cmd.image.length <= 700000)
      sent++
      return route.fulfill({
        json: {
          formation: '4-3-3',
          players: names.map((name, i) => ({
            name,
            pos: pos[i],
            ovr: 70 + i,
            attributes: { ...(i === 9 ? {} : { acc: 60 + i }), ...(i === 10 ? {} : { spd: 80 - i }) },
          })),
        },
      })
    })
    await p.getByLabel('Imagem do elenco').setInputFiles('avaliacao-teraclub/expansao/elenco-ficticio.png')
    await p.getByText('Ler imagem', { exact: true }).click()
    await p.getByText('Prévia · 11 de 11').waitFor()
    const apply = p.getByText('Aplicar ao rascunho', { exact: true })
    assert(await apply.isDisabled())
    for (let i = 1; i <= 11; i++)
      await p.getByLabel('Vincular ao titular ' + i, { exact: true }).selectOption({ index: i })
    assert(await apply.isEnabled())
    await p.getByLabel('Nome lido 2', { exact: true }).fill('ALFA DO VALE')
    assert(await apply.isDisabled())
    await p.getByLabel('Nome lido 2', { exact: true }).fill(names[1])
    await p.getByLabel('Vincular ao titular 2', { exact: true }).selectOption({ index: 3 })
    assert(await apply.isDisabled())
    await p.getByLabel('Vincular ao titular 2', { exact: true }).selectOption({ index: 2 })
    assert.equal(await p.locator('input[type=checkbox]').count(), 20)
    await apply.click()
    await p.locator('.pitch').waitFor()
    assert.equal(await p.locator('.card').count(), 11)
    await p.getByText('Descartar rascunho', { exact: true }).click()
    assert.equal(sent, 1)
    console.log(
      'Print fictício, único JPEG, resposta simulada, 11 vínculos, 20 atributos, duplicação por nome e ID bloqueada, descarte OK',
    )
  } finally {
    await browser.close()
  }
})()

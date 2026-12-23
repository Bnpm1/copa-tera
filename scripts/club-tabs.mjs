import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173'
assert(
  (await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: base } }).then((r) => r.json()))
    .demo,
)
const user = readFileSync(process.argv[2], 'utf8')
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))
  .find((x) => x.login === 'GDF')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const ctx = await browser.newContext()
  const a = await ctx.newPage(),
    b = await ctx.newPage()
  ctx.setDefaultTimeout(10000)
  const field = (p) => p.getByLabel('Nome do clube')
  const btn = (p, name) => p.getByRole('button', { name, exact: true })
  await a.goto(base + '/club/')
  await a.fill('[name=login]', user.login)
  await a.fill('[name=password]', user.password)
  await a.press('[name=password]', 'Enter')
  await btn(a, 'Editar clube').click()
  const original = await field(a).inputValue()
  await b.goto(base + '/club/')
  await btn(b, 'Editar clube').click()
  await field(b).waitFor()
  await field(a).fill('Primeira edição')
  await b.locator('.conflict').waitFor()
  assert(await btn(b, 'Confirmar escalação').isDisabled())
  await btn(b, 'Usar versão da outra aba').click()
  assert.equal(await field(b).inputValue(), 'Primeira edição')
  await field(b).fill('Segunda edição')
  await a.locator('.conflict').waitFor()
  assert.equal(await field(a).inputValue(), 'Primeira edição')
  a.once('dialog', (d) => d.accept())
  await btn(a, 'Manter minha versão').click()
  await b.locator('.conflict').waitFor()
  await btn(b, 'Usar versão da outra aba').click()
  assert.equal(await field(b).inputValue(), 'Primeira edição')
  await btn(b, 'Descartar rascunho').click()
  await btn(a, 'Usar versão da outra aba').click()
  assert.equal(await field(a).inputValue(), original)
  // Race both inputs against a held writer lock so the test doesn't depend on browser scheduling.
  await a.getByText(/^Avisos/).click()
  await a.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith('tc:seen:')))
  await b.getByText(/^Avisos/).filter({hasNotText:'Novidades'}).waitFor()
  console.log('Leitura dos avisos sincronizada entre abas OK')
  const key = await a.evaluate(() =>
    Object.keys(localStorage)
      .find((k) => k.startsWith('tc:seen:'))
      ?.replace('tc:seen:', 'tc:draft:'),
  )
  assert(key)
  await a.evaluate(
    (key) =>
      new Promise((ready) =>
        navigator.locks.request(
          key,
          () =>
            new Promise((release) => {
              window.releaseDraft = release
              ready()
            }),
        ),
      ),
    key,
  )
  await Promise.all([field(a).fill('A'), field(b).fill('B')])
  await a.evaluate(() => window.releaseDraft())
  await Promise.race([a, b].map((p) => p.locator('.conflict').waitFor()))
  assert.equal(await field(a).inputValue(), 'A')
  assert.equal(await field(b).inputValue(), 'B')
  console.log('Conflito entre abas, escolha das duas versões, descarte e edição simultânea OK')
} finally {
  await browser.close()
}

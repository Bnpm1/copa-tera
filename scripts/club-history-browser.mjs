// Disposable emulator after club-browser.mjs and at least two archived editions.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const origin = 'http://127.0.0.1:4173'
assert((await fetch('http://127.0.0.1:8899/club/config',{headers:{Origin:origin}}).then(r=>r.json())).demo)
const user = JSON.parse(readFileSync(process.argv[2],'utf8').split('\n')[1])
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const p = await b.newPage({viewport:{width:360,height:800}})
  await p.goto(origin+'/club/')
  await p.fill('[name=login]',user.login)
  await p.fill('[name=password]',user.password)
  await p.press('[name=password]','Enter')
  const gallery = p.locator('.trophy-wall')
  await gallery.waitFor()
  if (await gallery.locator('button').count()) {
    const cup = gallery.locator('button').first()
    const title = await cup.locator('strong').textContent()
    await cup.click()
    await p.getByRole('heading',{name:'Campanha · ' + title}).waitFor()
    assert.equal(await cup.getAttribute('aria-pressed'),'true')
    assert(await p.getByLabel('Campanha da edição').inputValue())
    if (process.env.SHOTS) await gallery.screenshot({path:process.env.SHOTS+'/galeria.png'})
    console.log('Troféu vinculado à edição arquivada OK')
  }
  await p.getByLabel('Campanha da edição').selectOption({index:1})
  await p.locator('.form-strip b').first().waitFor()
  await p.locator('nav button').nth(1).click()
  const selected = p.locator('.pitch button').nth(2)
  await selected.click()
  const label = await selected.getAttribute('aria-label')
  assert(label.startsWith(await p.locator('.readable-player b').innerText()))
  await p.locator('nav button').nth(4).click()
  await p.locator('section .actions button').nth(1).click()
  const records = p.locator('.player-record')
  const name = (await records.first().locator('b').innerText()).split(' · ')[0].replace(/^\d+\. /,'')
  await p.getByLabel('Buscar atleta ou clube').fill(name.toUpperCase())
  assert(await records.count() >= 1)
  await p.getByLabel(/Comparar confrontos/).selectOption({index:2})
  await p.getByText(/Comparação com a Copa/).waitFor()
  assert(await records.first().getByText(/Sem registro comparável|Variação de participações/).count())
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if (process.env.SHOTS) await records.first().screenshot({path:process.env.SHOTS+'/comparacao.png'})
  await p.getByLabel('Buscar atleta ou clube').fill('SemResultado123')
  await p.getByText(/Nenhum atleta encontrado/).waitFor()
  console.log('Campanha, ficha selecionada, busca individual e comparação em 360 px OK')
} finally {await b.close()}

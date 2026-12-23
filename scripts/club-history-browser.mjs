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
    await p.getByLabel('Campanha da edição').locator('option:checked').filter({hasText:title}).waitFor({state:'attached'})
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
  const champions=p.getByRole('button',{name:'Campeões',exact:true})
  await champions.click()
  const editions=p.locator('.cups button').filter({hasText:/Copa #/})
  let selectedEdition=0
  for(;selectedEdition<await editions.count();selectedEdition++){
    const edition=editions.nth(selectedEdition)
    await champions.click()
    const label=(await edition.innerText()).match(/Copa #\d+/)[0]
    await edition.click()
    await p.getByRole('heading',{name:label.replace('Copa','Arquivo'),exact:true}).waitFor()
    if(await p.locator('.player-record').count()) break
    await p.getByText(/Nenhum atleta encontrado/).waitFor()
    assert.match(await p.locator('.cup-records summary').innerText(),/ · 0 gols$/)
    console.log('Edição sem gols e ranking vazio OK')
  }
  assert(await p.locator('.player-record').count(),'É necessária uma edição com artilharia no emulador')
  const panel=p.locator('.cup-records')
  await panel.locator('summary').click()
  await panel.getByText('Maior diferença no placar').waitFor()
  if(process.env.SHOTS)await panel.screenshot({path:process.env.SHOTS+'/recordes.png'})
  const records = p.locator('.player-record')
  const name = (await records.first().locator(':scope > b').innerText()).split(' · ')[0].replace(/^\d+\. /,'')
  await p.getByLabel('Buscar atleta ou clube').fill(name.toUpperCase())
  assert(await records.count() >= 1)
  await p.getByLabel(/Comparar confrontos/).selectOption({index:selectedEdition?1:2})
  await p.getByText(/Comparação com a Copa/).waitFor()
  assert(await records.first().getByText(/Sem registro comparável|Variação de participações/).count())
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if (process.env.SHOTS) await records.first().screenshot({path:process.env.SHOTS+'/comparacao.png'})
  // Self-comparison is a positive control. The preceding pair can have disjoint rankings.
  const compare=p.getByLabel(/Comparar confrontos/)
  await compare.selectOption({index:0})
  await p.getByText(/Comparação com a Copa/).waitFor({state:'hidden'})
  await compare.selectOption({label:await p.locator('.cups h2').innerText().then(s=>s.replace('Arquivo','Copa'))})
  const graph=records.first().locator('.edition-graph')
  await graph.waitFor()
  const values=await graph.locator('b').allTextContents()
  assert.equal(values.length,4)
  assert.deepEqual(values.slice(0,2),values.slice(2))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.SHOTS)await graph.screenshot({path:process.env.SHOTS+'/controle.png'})
  await p.getByLabel('Buscar atleta ou clube').fill('SemResultado123')
  await p.getByText(/Nenhum atleta encontrado/).waitFor()
  console.log('Campanha, ficha selecionada, busca individual e comparação em 360 px OK')
} finally {await b.close()}

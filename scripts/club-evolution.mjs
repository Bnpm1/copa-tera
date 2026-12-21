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
  await p.locator('nav button').nth(1).click()
  const list = p.locator('.field-list')
  await list.locator('summary').press('Enter')
  const items = list.locator('button')
  assert.equal(await items.count(),11)
  const order = ()=>p.locator('.pitch .card').evaluateAll(cards=>cards.map(c=>c.dataset.player))
  const start = await order()
  if(process.env.SHOTS)await list.screenshot({path:process.env.SHOTS+'/lista.png'})
  await items.nth(1).press('Enter')
  await items.nth(2).press('Space')
  assert.deepEqual(await order(),[start[0],start[2],start[1],...start.slice(3)])
  await p.getByRole('button',{name:'Desfazer'}).click()
  assert.deepEqual(await order(),start)
  await p.locator('.scout summary').press('Enter')
  const choice=p.getByLabel('Consultar edição')
  for(let i=1;i<=6;i++){
    await choice.selectOption({index:i})
    await p.waitForFunction(i=>document.querySelector('[aria-label="Consultar edição"]').selectedIndex===i,i)
    assert.equal(await p.locator('.evolution>div').count(),Math.min(i,5)+1)
  }
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.SHOTS)await p.locator('.evolution').screenshot({path:process.env.SHOTS+'/evolucao.png'})
  await p.getByText('Limpar comparação',{exact:true}).click()
  assert.equal(await p.locator('.evolution').count(),0)
  console.log('Lista por teclado, 11 titulares, troca, desfazer, seis seleções, limite de cinco e limpeza em 360 px OK')
} finally {await b.close()}

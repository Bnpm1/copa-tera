// Run only against the compiled demo after seeding the local emulators.
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { viewports } from './club-viewports.mjs'
const base = 'http://127.0.0.1:4173'
const config = await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: base } }).then(r => r.json())
assert(config.demo)
const user = JSON.parse(readFileSync(process.argv[2], 'utf8').trim().split('\n')[4])
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const dir = process.env.SHOTS
if (dir) mkdirSync(dir, { recursive: true })
try {
  const p = await b.newPage({ reducedMotion: 'reduce', hasTouch: true })
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  await p.goto(base + '/club/')
  await p.locator('[name=login]').fill(user.login)
  await p.locator('[name=password]').fill(user.password)
  await p.locator('[name=password]').press('Enter')
  const nav = i => p.locator('nav button').nth(i).click()
  await p.locator('.squad-deck button').first().click()
  const cards = p.locator('.card')
  const order = () => cards.evaluateAll(nodes => nodes.map(n => n.dataset.player))
  const cdp = await p.context().newCDPSession(p)
  for (const [width, height] of viewports) {
    await p.setViewportSize({width, height})
    for (const i of [0,1,2,3,4]) {
      await nav(i)
      await p.locator("main section:not([role=status])").first().waitFor()
      assert.equal(await p.getByText(/^Avisos/).count(),1)
      if (i === 3) await p.locator('.swap-grid').last().locator('button').nth(2).click()
      await p.evaluate(() => document.fonts.ready)
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + ' aba ' + i)
      if (dir && (width === 1440 || (i === 1 && [360,768].includes(width)))) {
        await p.waitForTimeout(250)
        await p.screenshot({path:dir+'/'+width+'-'+i+'.png', fullPage:true})
      }
    }
    await nav(1)
    await p.locator('.pitch').evaluate(el => el.scrollIntoView({block:'center'}))
    const before = await order()
    assert.equal(before.length, 11)
    const mid = async i => {
      const r = await cards.nth(i).boundingBox()
      return {x:r.x+r.width/2, y:r.y+r.height/2}
    }
    async function drag(a, z, touch) {
      const from = await mid(a), to = await mid(z)
      if (touch) {
        const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints})
        await send('touchStart',from)
        await send('touchMove',to)
        await send('touchEnd')
      } else {
        await p.mouse.move(from.x,from.y)
        await p.mouse.down()
        await p.mouse.move(to.x,to.y,{steps:5})
        await p.mouse.up()
      }
    }
    await drag(2,3,false)
    const expected = [...before]
    ;[expected[2],expected[3]]=[expected[3],expected[2]]
    assert.deepEqual(await order(),expected)
    await drag(3,2,true)
    assert.deepEqual(await order(),before)
    await drag(3,0,true)
    assert.deepEqual(await order(),before)
    await p.getByRole('button',{name:'Descartar rascunho'}).click()
    console.log(width, height, '5 abas, mouse, toque e goleiro OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}

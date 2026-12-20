import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { ids } from '../tv/club/model.js'
const origin = 'http://127.0.0.1:4173'
assert((await fetch('http://127.0.0.1:8899/club/config', {headers:{Origin:origin}}).then(r=>r.json())).demo)
const admin = JSON.parse(readFileSync(process.argv[2],'utf8').split('\n')[0])
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const page = await browser.newPage({reducedMotion:'reduce'})
  await page.goto(origin+'/club/')
  await page.fill('[name=login]',admin.login)
  await page.fill('[name=password]',admin.password)
  await page.press('[name=password]','Enter')
  for (const width of [360,768,1440]) {
    await page.setViewportSize({width,height:900})
    for (const id of ids) {
      await page.getByLabel('Administrar clube').selectOption(id)
      const hero=page.locator('.hero')
      await hero.locator('small').first().filter({hasText:id}).waitFor()
      await hero.locator('img').evaluate(img=>img.decode())
      assert.equal(await page.locator('.squad-deck .player-foil').count(),11)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert(await hero.evaluate(el=>getComputedStyle(el.querySelector('img')).animationName==='none'))
      if (process.env.SHOTS && id==='TTS') await hero.screenshot({path:process.env.SHOTS+'/hero-'+width+'.png'})
    }
    console.log(width,'· 13 clubes, escudos carregados, 143 cartas, movimento reduzido OK')
  }
} finally {await browser.close()}

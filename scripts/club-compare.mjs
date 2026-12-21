// Compare the same eleven on a fresh, seeded demo. Keep screenshots outside Git.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { viewports } from './club-viewports.mjs'

const origin = 'http://127.0.0.1:4173'
const config = await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: origin } })
assert((await config.json()).demo)
const dir = process.env.SHOTS
assert(dir, 'Defina SHOTS para guardar as capturas')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const copa = await browser.newPage({ reducedMotion: 'reduce' })
  await copa.goto(origin)
  await (await import('./demo-career.cjs')).default(copa)
  await copa.locator('nav').getByRole('button', { name: 'Times', exact: true }).first().click()
  if (process.env.CLUB_ID) await copa.getByLabel('Clube em edição').selectOption(process.env.CLUB_ID)
  const id = await copa.locator('.ft-lineup').getAttribute('data-club')
  const user = readFileSync(process.argv[2], 'utf8').trim().split('\n').map(line => JSON.parse(line))
    .find(u => u.login === id)
  assert(user, 'Clube inicial ausente no demo')
  const club = await browser.newPage({ reducedMotion: 'reduce' })
  await club.goto(origin + '/club/')
  await club.locator('[name=login]').fill(user.login)
  await club.locator('[name=password]').fill(user.password)
  await club.locator('[name=password]').press('Enter')
  await club.locator('nav button').nth(1).click()
  const shape = await club.getByLabel('Formação').inputValue()
  await copa.getByLabel('Formação dos titulares').selectOption(shape)
  for (const [width, height] of viewports) {
    const results = []
    for (const [page, field, button, label] of [
      [copa, '.ft-field', '.ft-ticket', 'CopaTera'],
      [club, '.pitch', '.card', 'TeraClub'],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready)
      const pitch = page.locator(field)
      // A fixed header can leave less space than the pitch on short screens.
      const clip = await pitch.evaluate(el => {
        el.scrollIntoView({ block: 'start', behavior: 'instant' })
        const r = el.getBoundingClientRect()
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }
      })
      await page.screenshot({ fullPage: true, clip, path: dir + '/' + width + 'x' + height + '-' + label + '.png', animations: 'disabled' })
      const cards = await pitch.locator(button).evaluateAll(nodes => nodes.map(node => {
        const foil = node.querySelector('.player-foil')
        const style = getComputedStyle(node)
        return {
          name: foil.querySelector('b').textContent,
          portrait: foil.querySelector('.ft-photo')?.dataset.portrait,
          outline: getComputedStyle(foil, '::before').clipPath,
          transparent: style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
            style.backgroundImage === 'none' && style.borderWidth === '0px' && style.boxShadow === 'none',
        }
      }).sort((a,b) => a.name.localeCompare(b.name)))
      assert.equal(cards.length, 11)
      assert(cards.every(c => c.transparent && c.portrait && c.outline.startsWith('polygon(')), label + ' ' + width)
      results.push(cards)
    }
    assert.deepEqual(results[1], results[0])
    console.log(width, height, id, shape, 'OK')
  }
} finally {
  await browser.close()
}

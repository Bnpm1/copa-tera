import { viewports } from './club-viewports.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const config = await fetch('http://127.0.0.1:8899/club/config', {
  headers: { Origin: 'http://127.0.0.1:4173' },
}).then((r) => r.json())
assert(config.demo)
const user = JSON.parse(readFileSync(process.argv[2], 'utf8').trim().split('\n')[4])
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const p = await b.newPage({ reducedMotion: 'reduce' })
  await p.goto('http://127.0.0.1:4173/club/')
  await p.locator('[name=login]').fill(user.login)
  await p.locator('[name=password]').fill(user.password)
  await p.locator('[name=password]').press('Enter')
  await p.locator('nav button').nth(1).click()
  const s = p.getByLabel('Formação')
  await s.waitFor()
  const list = await s.locator('option').allTextContents()
  const rows = []
  for (const [width, height] of viewports) {
    await p.setViewportSize({ width, height })
    for (const formation of list) {
      await s.selectOption(formation)
      const check = await p.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('.card'), (e) => e.getBoundingClientRect())
        return {
          n: cards.length,
          portraits: document.querySelectorAll('.card .ft-photo').length,
          unique: new Set(Array.from(document.querySelectorAll('.card'), e => e.dataset.player)).size,
          keepers: document.querySelectorAll('.card[data-slot=GOL]').length,
          foil: Array.from(document.querySelectorAll('.card')).every(e =>
            getComputedStyle(e).backgroundImage === 'none' &&
            getComputedStyle(e.querySelector('.player-foil'), '::before').clipPath.startsWith('polygon(')
          ),
          overlap: Math.max(
            ...cards.flatMap((a, i) =>
              cards
                .slice(i + 1)
                .map(
                  (c) =>
                    (Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)) *
                      Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top))) /
                    (a.width * a.height),
                ),
            ),
          ),
          overflow: document.documentElement.scrollWidth > innerWidth,
        }
      })
      rows.push({ width, formation, ...check })
    }
  }
  assert.equal(rows.length, 153)
  assert.deepEqual(
    rows.filter((r) => r.overflow || r.n !== 11 || r.portraits !== 11 || r.unique !== 11 || r.keepers !== 1 || !r.foil || r.overlap > 0.01),
    [],
  )
  console.log('153 combinações de formação e largura OK')
} finally {
  await b.close()
}

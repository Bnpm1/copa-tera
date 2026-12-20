const { firefox } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const origin = 'http://127.0.0.1:4173'
  assert(
    (await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: origin } }).then((r) => r.json()))
      .demo,
  )
  const browser = await firefox.launch()
  try {
    const p = await browser.newPage()
    const u = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8').split('\n')[4])
    await p.goto(origin + '/club/')
    await p.fill('[name=login]', u.login)
    await p.fill('[name=password]', u.password)
    await p.press('[name=password]', 'Enter')
    const errors = []
    p.on('pageerror', (e) => errors.push(e.name))
    for (const [width, height] of [
      [360, 800],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1600, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height })
      for (let i = 0; i < 5; i++) {
        await p.locator('nav button').nth(i).click()
        await p.locator('main section:not([role=status])').first().waitFor()
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          width + ' aba ' + i,
        )
        assert.equal(await p.getByText(/^Avisos/).count(), 1)
        if (i === 1) assert.equal(await p.locator('.pitch button').count(), 11)
      }
      console.log(browser.version(), width, height, '5 abas OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()

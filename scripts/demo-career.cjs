// Open the private career only in an explicitly configured disposable emulator.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
module.exports = async function demoCareer(page) {
  const file = process.env.TEST_DEMO_USERS
  if (!file) return
  const {hostname,origin} = new URL(page.url())
  assert.equal(hostname,'127.0.0.1')
  const config = await fetch('http://127.0.0.1:8899/club/config',{headers:{origin}}).then(r=>r.json())
  assert(config.demo && config.projectId==='demo-copa-tera')
  const user = JSON.parse(readFileSync(file,'utf8').split('\n')[0])
  assert(user.login.endsWith('@example.com'))
  await page.fill('[name=login]',user.login)
  await page.fill('[name=password]',user.password)
  await page.press('[name=password]','Enter')
  const start = page.getByRole('button',{name:'Iniciar nova carreira'})
  await start.or(page.locator('nav').first()).first().waitFor()
  if (await start.isVisible()) {
    page.once('dialog',d=>d.message().startsWith('Criar a carreira no Firebase') ? d.accept() : d.dismiss())
    await start.click()
  }
  await page.locator('nav').first().waitFor()
}

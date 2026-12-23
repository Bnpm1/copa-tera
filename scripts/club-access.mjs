// Disposable profile, disposable Auth project. Never print credentials.
import { chromium } from 'playwright'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const base = 'http://127.0.0.1:4173'
const config = await fetch('http://127.0.0.1:8899/club/config', { headers: { Origin: base } }).then(r => r.json())
assert(config.demo)
const users = readFileSync(process.argv[2], 'utf8').trim().split('\n').map(row => JSON.parse(row))
const president = users.find(u => u.login === 'LIM')
const dir = mkdtempSync(join(tmpdir(), 'tera-test-'))
const open = () => chromium.launchPersistentContext(dir, { executablePath: process.env.CHROMIUM_PATH })
let context = await open()
const login = async (p, login, password) => {
  await p.locator('[name=login]').fill(login)
  await p.locator('[name=password]').fill(password)
  await p.locator('[name=password]').press('Enter')
}
try {
  let p = context.pages()[0]
  await p.goto(base+'/club/')
  await login(p, president.login, president.password)
  await p.locator('.hero').filter({hasText:'LIM'}).waitFor()
  await context.close()
  context = await open()
  p = context.pages()[0]
  await p.goto(base+'/club/')
  await p.locator('.hero').filter({hasText:'LIM'}).waitFor()
  assert.equal(await p.locator('[aria-label="Administrar clube"]').count(),0)
  console.log('LIM permaneceu conectado após fechar e reabrir o Chromium')
  const pass = randomBytes(20).toString('base64url')
  const submit = async (p,pass) => {
    await p.getByRole('button',{name:'Editar clube'}).click()
    await p.getByText('Alterar senha',{exact:true}).click()
    await p.locator('input[name=pass]').fill(pass)
    await p.getByRole('button',{name:'Atualizar senha'}).click()
    await p.getByText('Senha alterada.',{exact:true}).waitFor()
    await p.getByRole('button',{name:'Sair'}).click()
  }
  await submit(p,pass)
  await login(p,'LIM',president.password)
  await p.getByText(/Não foi possível entrar/).waitFor()
  await login(p,'LIM',pass)
  await submit(p,president.password)
  await login(p,'LIM',president.password)
  await p.locator('.hero').waitFor()
  await p.goto(base+'/?oficial')
  await p.getByText(/Conta sem autorização/).waitFor()
  assert.equal(await p.getByRole('button',{name:'Criar campeonato'}).count(),0)
  console.log('Troca, senha anterior recusada, restauração e bloqueio administrativo OK')
  await p.goto(base+'/club/')
  await p.getByRole('button',{name:'Sair'}).click()
  await login(p,users[0].login,users[0].password)
  const list = p.getByLabel('Administrar clube')
  await list.waitFor()
  const clubs = await list.locator('option').allTextContents()
  assert.equal(clubs.length,13)
  for (const id of clubs) {
    await list.selectOption(id)
    await p.locator('.hero').filter({hasText:id}).waitFor()
    assert.equal(await p.locator('.squad-deck .ft-photo').count(),11)
  }
  console.log('Administrador alternou entre 13 clubes com 143 retratos')
} finally {
  await context.close()
  rmSync(dir,{recursive:true,force:true})
}

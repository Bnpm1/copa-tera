import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const origin = 'http://127.0.0.1:4173'
const response = await fetch('http://127.0.0.1:8899/club/config',{headers:{Origin:origin}})
assert((await response.json()).demo)
const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const p = await b.newPage()
  await p.goto(origin+'/club/')
  await p.getByText('Recuperar acesso',{exact:true}).click()
  const submit = p.getByRole('button',{name:'Recuperar por e-mail de administrador'})
  let hits = 0
  await p.route('**/*sendOobCode*', async route=>{
    assert.equal(new URL(route.request().url()).hostname,'127.0.0.1')
    hits++
    await route.continue()
  })
  for (const value of ['KMK','KMK@presidentes.teraclub.invalid','erro@']) {
    await p.fill('[name=login]',value)
    await submit.click()
    await p.getByText(/Preencha o e-mail/).waitFor()
  }
  assert.equal(hits,0)
  await p.fill('[name=login]','organizador@example.com')
  await submit.click()
  await p.getByText(/Se o endereço estiver cadastrado/).waitFor()
  assert.equal(hits,1)
  console.log('Solicitação única ao emulador, sigla e endereços inválidos recusados OK')
} finally {await b.close()}

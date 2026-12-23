import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const origin = 'http://127.0.0.1:4173'
const config = await fetch('http://127.0.0.1:8899/club/config',{headers:{Origin:origin}})
assert((await config.json()).demo)
const user = JSON.parse(readFileSync(process.argv[2],'utf8').split('\n')[0])
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const p = await browser.newPage({viewport:{width:360,height:800}})
  const portable=process.argv.includes('--portable')
  if(portable)await p.addInitScript(()=>{WebAssembly.validate=()=>false})
  const engines=new Set()
  p.on('request',r=>{
    if(r.url().includes('tesseract-core-'))engines.add(r.url().includes('-simd-')?'simd':'portable')
  })
  const calls = []
  p.on('request',r=>{if(r.url().endsWith('/club/action') || r.url().startsWith('https:')) calls.push(r.method())})
  p.on('pageerror',e=>console.log(e.stack?.slice(0,400)))
  await p.goto(origin+'/club/')
  await p.fill('[name=login]',user.login)
  await p.fill('[name=password]',user.password)
  await p.press('[name=password]','Enter')
  await p.locator('nav button').nth(2).click()
  const tables = process.argv.includes('--tables')
  const compact = process.argv.includes('--compact')
  const prefix = compact ? 'precisao/compacto' : 'permissoes/parte'
  await p.getByLabel('Imagem do elenco').setInputFiles(tables ? ['avaliacao-teraclub/conferencia/vazios.jpg','avaliacao-teraclub/conferencia/invertida.jpg','avaliacao-teraclub/precisao/colunas.png'] : [0,1,2].map(i=>'avaliacao-teraclub/'+prefix+i+'.jpg'))
  await p.locator('.preview').nth(2).waitFor()
  calls.length = 0
  await p.getByText('Outras opções',{exact:true}).click()
  await p.getByText('Ler neste aparelho',{exact:true}).click()
  await p.locator('.local-reading pre').nth(2).waitFor({timeout:24000})
  const text = await p.locator('.local-reading pre').allTextContents()
  console.log(text.join('\n'))
  assert(text.every(s=>s.includes('OVR')))
  if (tables) {
    assert.match(text[0],/Jade Celeste · ∅ · .*71.* · 79/)
    assert.match(text[0],/Kiko Nuvem · 70 · .* · ∅/)
    assert.match(text[1],/Kiko Nuvem · ∅ · CA/)
    assert.match(text[1],/∅ · Jade Celeste · 79 · PD · 71/)
  }
  if (!compact && !tables) {
    assert(text[0].includes('71') && text[2].includes('Íris') && text[2].includes('68'))
    assert(text[2].split('\n').some(line=>line.includes('Kiko') && line.includes('⚠') && line.includes('?')))
  }
  const filter=p.getByRole('button',{name:'Só linhas para conferir'})
  await filter.click()
  assert.equal(await filter.getAttribute('aria-pressed'),'true')
  await filter.click()
  assert.deepEqual(await p.locator('.local-reading pre').allTextContents(),text)
  assert.deepEqual(calls,[])
  assert.deepEqual([...engines],[portable?'portable':'simd'])
  console.log('Motor local',...engines)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.getByText('Limpar leitura',{exact:true}).click()
  assert.equal(await p.locator('.local-reading').count(),0)
  console.log('3 recortes locais, sem envio e sem estouro horizontal OK')
} finally {await browser.close()}

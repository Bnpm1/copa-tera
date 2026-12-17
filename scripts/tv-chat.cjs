// Independent browser profiles, identical source IP. No external services.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[]
  const page=async (context=awaitContext())=>{
   const p=await (await context).newPage()
   p.setDefaultTimeout(14000)
   p.on('pageerror',e=>errors.push(e.message))
   return p
  }
  function awaitContext(){return browser.newContext({viewport:{width:1366,height:768}})}
  const host=await page(),a=await page(),b=await page()
  const click=(p,name)=>p.getByRole('button',{name,exact:true}).first().click()
  await host.goto('http://127.0.0.1:5173/')
  await click(host,'Transmitir na TERA TV');await click(host,'Criar transmissão')
  const link=await host.getByLabel('Link do espectador').inputValue()
  async function watch(p,nick){
   await p.goto(link)
   await p.locator('#join button:enabled').waitFor()
   assert.equal(await p.locator('#nick').inputValue(),'')
   assert.equal(await p.locator('#toggleChat').isVisible(),false)
   await p.locator('#nick').fill(nick)
   await p.locator('#join button').click()
   await p.locator('#toggleChat').click()
  }
  await watch(a,'Ana');await watch(b,'Bia')
  const tab=await page(a.context());await watch(tab,'Ana')
  await tab.getByText('2 online',{exact:true}).waitFor()
  await tab.close()
  const say=async(p,text)=>{
   await p.locator('#chatText').fill(text);await p.locator('#chatText').press('Enter')
  }
  await say(a,'Gol! <b>Valeu</b>')
  await b.locator('#messages p').getByText('Gol! <b>Valeu</b>').waitFor()
  assert.equal(await b.locator('#messages p b').count(),0)
  await say(b,'Boa, Ana!')
  await a.locator('#messages').getByText('Boa, Ana!').waitFor()
  assert.deepEqual(await a.locator('#messages b').allTextContents(),['Ana','Bia'])
  await host.locator('.studio-chat summary').click()
  await host.getByLabel('Mensagem da organização').fill('Vai começar')
  await host.getByLabel('Mensagem da organização').press('Enter')
  await a.locator('#messages .host-line').getByText('Vai começar').waitFor()
  await click(host,'Pausar chat');await a.waitForFunction(()=>document.querySelector('#chatText').disabled)
  await click(host,'Liberar chat');await a.waitForFunction(()=>!document.querySelector('#chatText').disabled)
  await host.keyboard.press('Escape')
  await click(host,'Criar campeonato')
  await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
  await click(host,'Rodar Jogo Ao Vivo')
  await a.getByText('Titulares em campo').waitFor()
  await click(host,'Pular');await a.getByText('1º tempo',{exact:true}).first().waitFor()
  for(const width of [1024,1280,1366,1440,1920]){
   await a.setViewportSize({width,height:width>=1440?900:768})
   await a.waitForTimeout(180)
   assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#screen').getBoundingClientRect().right<=document.querySelector('#roomChat').getBoundingClientRect().left),String(width))
   if(width===1366)await a.screenshot({path:'/tmp/chat-pc.png'})
  }
  await b.reload()
  await b.locator('#join button:enabled').waitFor()
  assert.equal(await b.locator('#nick').inputValue(),'')
  await b.locator('#nick').fill('Bia');await b.locator('#join button').click()
  await b.locator('#toggleChat').click()
  assert.equal(await b.locator('#messages article').count(),3)
  await click(host,'Transmitir na TERA TV');await host.locator('.studio-chat summary').click()
  host.once('dialog',d=>d.accept())
  await click(host,'Limpar chat');await a.waitForFunction(()=>document.querySelector('#messages').childElementCount===0)
  await click(host,'Encerrar canal')
  await a.locator('#roomChat').waitFor({state:'hidden'})
  assert.deepEqual(errors,[])
  console.log('OK • mesma origem, dois perfis, aba duplicada, chat, organização, pausa, 5 larguras, reconexão, limpeza e encerramento')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

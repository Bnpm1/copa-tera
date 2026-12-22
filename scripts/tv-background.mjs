// Chromium com janela em display de teste. Não emular foco nem visibilidade.
import puppeteer from 'puppeteer-core'
import {setTimeout as sleep} from 'node:timers/promises'
import assert from 'node:assert/strict'
const browser=await puppeteer.launch({
  executablePath:process.env.CHROMIUM_PATH, headless:false, defaultViewport:null,
  args:process.env.LOCAL_TEST==='1'?['--no-sandbox']:[],
  ignoreDefaultArgs:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
})
try {
  const host=await browser.newPage()
  const button=async name=>{
    console.log(name)
    const match=await host.waitForFunction(text=>[...document.querySelectorAll('button')].find(b=>
      (b.getAttribute('aria-label')===text||b.textContent.trim()===text)&&b.getClientRects().length&&!b.disabled),{timeout:25000},name)
    await match.asElement().click()
  }
  await host.goto('http://127.0.0.1:4173/')
  await button('Transmitir na TERA TV')
  await button('Criar transmissão')
  const field=await host.waitForSelector('label input[readonly]')
  const link=await field.evaluate(el=>el.value)
  assert.equal(new URL(link).origin,'http://127.0.0.1:8899')
  await host.keyboard.press('Escape')
  const tv=await browser.newPage()
  const cdp=await host.createCDPSession(), view=await tv.createCDPSession()
  let frames=0
  await view.send('Network.enable')
  view.on('Network.webSocketFrameReceived',({response})=>{
    if(response.opcode===1&&JSON.parse(response.payloadData).type==='frame')frames++
  })
  await tv.goto(link)
  await tv.waitForSelector('#join button:enabled')
  await tv.type('#nick','TesteLocal');await tv.type('#password','segredo1')
  await tv.click('#join button[value=create]')
  await tv.waitForSelector('#toggleChat',{visible:true})
  await host.bringToFront()
  await button('Amistoso')
  await button('Rodar Jogo Ao Vivo')
  await button('Pular')
  await tv.waitForFunction(()=>document.querySelector('#phase').textContent.includes('1º tempo'),{polling:100})
  const sample=async (name,hidden)=>{
    await sleep(700)
    const state=await host.evaluate(()=>[document.visibilityState,document.hasFocus()])
    const before=frames
    await sleep(3500)
    console.log(name,...state,frames-before)
    assert.equal(state[0],hidden?'hidden':'visible')
    assert.equal(state[1],!hidden)
    assert(frames-before>15)
  }
  const {windowId}=await cdp.send('Browser.getWindowForTarget')
  await tv.bringToFront()
  await sample('Outra aba',true)
  await host.bringToFront()
  await sample('Retorno',false)
  await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'minimized'}})
  await sleep(700)
  assert.equal((await cdp.send('Browser.getWindowForTarget')).bounds.windowState,'minimized')
  await sample('Minimizada',true)
  await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}})
  await host.bringToFront()
  await sample('Restaurada',false)
  await button('Pular p/ Fim')
} finally {await browser.close()}

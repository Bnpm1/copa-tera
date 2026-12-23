const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const errors=[];
 const page=async width=>{
  const p=await browser.newPage({viewport:{width,height:820}});
  p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(12000);return p;
 };
 const host=await page(1366),a=await page(1280);
 const click=name=>host.getByRole('button',{name,exact:true}).filter({visible:true}).first().click();
 const capture=async(p,name)=>{
  if(!process.env.SHOTS)return
  const viewport=p.viewportSize()
  for(const width of [1024,1366]){
   await p.setViewportSize({width,height:820})
   await p.waitForTimeout(110)
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))console.warn('overflow',name,width)
   await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'.png'})
  }
  await p.setViewportSize(viewport)
 };
 await host.goto(process.env.COPA_URL||'http://127.0.0.1:5173/');
 await click('Transmitir na TERA TV');if(process.env.DIRECT)await host.locator('.direct-toggle input').check();await click('Criar transmissão');
 const url=await host.getByLabel('Link do espectador').inputValue({timeout:55000});
 await capture(host,'estudio');assert.match(url,/#\w{64}$/);await host.keyboard.press('Escape');
 console.log('Canal aberto');await a.goto(url);
 if(process.env.DIRECT)await a.locator('#direct').check();
 await capture(a,'convite');await a.getByLabel('Nick',{exact:true}).fill('Testea');
 await a.getByLabel('Senha',{exact:true}).fill('segredo1');await a.locator('#join button[value=create]').click();
 await host.locator('#format').selectOption('league')
 await click('Criar campeonato')
 await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click()
 await a.locator('nav [data-view="cup"]').click()
 await a.locator('#standings summary').click()
 await a.locator('.board-row').first().waitFor()
 assert.equal(await a.locator('.board-row').count(),13)
 assert.equal(await a.locator('.board-row').first().locator(':scope > *').count(),8)
 await capture(a,'tabelaTV')
 await a.locator('#follow').selectOption({index:1})
 await a.locator('.game-card[data-path=true]').first().waitFor({state:'attached'})
 assert.deepEqual(errors,[])
 console.log('Classificação, 13 clubes e caminho destacado OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

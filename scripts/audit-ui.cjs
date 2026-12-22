const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try {
 const host=await browser.newPage(),tv=await browser.newPage();
 const dir=process.env.AUDIT_DIR||'/tmp/shots';
 fs.mkdirSync(dir,{recursive:true});
 for(const p of [host,tv]){p.setDefaultTimeout(12000);p.on('pageerror',e=>console.log('ERROR',e.message))}
 const click=name=>host.getByRole('button',{name,exact:true}).first().click();
 async function capture(p,id){
  console.log(id);
  for(const width of [1920,1440,1366,1280,1024]){
   await p.setViewportSize({width,height:width>=1440?900:768});
   await p.waitForTimeout(110);
   const data=await p.evaluate(()=>({w:document.documentElement.scrollWidth,cut:[...document.querySelectorAll('button,select,input,summary')].filter(x=>x.offsetWidth&&x.getBoundingClientRect().right>innerWidth+2&&!x.closest('.overflow-x-auto')).map(x=>x.textContent.slice(0,22)).slice(0,6)}));
   if(data.w>width||data.cut.length)console.log('CHECK',id,width,JSON.stringify(data));
   if(width===1366||width===1024)await p.screenshot({path:dir+'/'+id+'-'+width+'.jpg',quality:80});
  }
  await p.setViewportSize({width:1366,height:800});
 }
 const sections=['Campeonato','Amistoso','Ao Vivo','Jogadores','Times','Mercado','Histórico','Almanaque','Impacto & Dados','Imprensa','Hall da Fama','Artilharia & Elencos'];
 const nav=async id=>{await host.locator('.site-nav :is(.nav-main,.nav-pop) button',{hasText:sections[id]}).first().evaluate(el=>el.click());await host.evaluate(()=>scrollTo(0,0));};
 await host.goto('http://127.0.0.1:5173');
 await host.locator('.site-nav').waitFor();
 const tabs=await host.locator('.site-nav :is(.nav-main,.nav-pop) button:not(.nav-menu)').allTextContents();console.log(tabs);
 await capture(host,'c-start');
 await click('Configurações');await capture(host,'c-settings');await host.keyboard.press('Escape');
 await click('Transmitir na TERA TV');await click('Criar transmissão');
 const url=await host.getByLabel('Link do espectador').inputValue({timeout:55000});
 await capture(host,'c-studio');await host.keyboard.press('Escape');
 await tv.goto(url);await capture(tv,'tv-join');
 await tv.getByLabel('Nick',{exact:true}).fill('Analise');await tv.locator('#join button').click();
 await tv.locator('#pre').waitFor();await capture(tv,'tv-wait');
 await click('Criar campeonato');await capture(host,'c-setup');
 await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click();
 await capture(host,'c-cup');
 await click('Rodar Jogo Ao Vivo');
 await tv.getByText('Titulares em campo').waitFor();await capture(host,'c-intro');await capture(tv,'tv-intro');
 await click('Pular');await host.waitForTimeout(1600);await click('Pausar');await tv.getByText('PAUSADO',{exact:true}).waitFor();
 await capture(host,'c-live');
 const view=async id=>{await tv.locator('[data-view="'+id+'"]').click();await tv.evaluate(()=>scrollTo(0,0));await capture(tv,'tv-'+id)};
 for(const id of ['live','stats','players','cup','bets'])await view(id);
 await click('Pular p/ Fim');await tv.locator('[data-view="live"]').click();await tv.getByText('ENCERRADA',{exact:true}).waitFor();
 await capture(tv,'tv-end');await capture(host,'c-end');
 await view('archive');
 for(const j of [1,2]){await tv.locator('.reportTabs button').nth(j).click();await capture(tv,'tv-report'+j)}
 await view('ranking');
 if(await host.getByLabel('Rever lance').count()){
  await host.getByLabel('Rever lance').selectOption({index:1});
  await capture(host,'c-replay');
  if(await host.getByRole('button',{name:'Fechar replay',exact:true}).count())await click('Fechar replay')
 }
 for(let i=0;i<tabs.length;i++){
  if(i===2)continue;
  await nav(i);const id=await host.locator('main').first().getAttribute('data-screen');
  await capture(host,'c-'+id);
  if(id==='teams')for(const j of [1,2]){await host.locator('.quick-path button').nth(j).click();await capture(host,'c-teams'+j)}
  if(id==='players'){await host.locator('.pick-card button').first().click();await capture(host,'c-card');await host.keyboard.press('Escape')}
  if(id==='roster')for(const j of [1,2]){await host.locator('.roster-menu button').nth(j).click();await capture(host,'c-roster'+j)}
 }
 await host.locator('.modes button').nth(1).click();
 await click('Simular rodada (4 séries)');
 await host.getByRole('button',{name:'Simular rodada (4 séries)',exact:true}).waitFor();
 await host.waitForTimeout(1700);
 await host.locator('.quick-path button').first().click();
 for(let i=0;i<tabs.length;i++){
  await nav(i);const id=await host.locator('main').first().getAttribute('data-screen');
  await capture(host,'l-'+id);
  if(i===0)for(const j of [1,2,3]){await host.locator('.quick-path button').nth(j).click();await capture(host,'l-cup'+j)}
 }
 }finally{await browser.close()}
})()

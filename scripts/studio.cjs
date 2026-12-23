// Em terminais separados, execute LOCAL_TEST=1 node tv/server.js e npm run dev -- --host 127.0.0.1 --strictPort.
// Depois execute node scripts/studio.cjs com Playwright e Chromium.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:1783,height:834},permissions:['clipboard-read','clipboard-write']});
 const errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(7500);
 await p.goto("http://127.0.0.1:5173/");
 const click=name=>p.getByRole("button",{name,exact:true}).first().click();
 const panel=p.getByRole("dialog",{name:"TERA TV · Transmissão"});
 await click("Transmitir na TERA TV");
 await panel.waitFor();
 const bounds=async()=>{
  const r=await panel.boundingBox(),{width,height}=p.viewportSize();
  console.log(width,height,r);
  assert.ok(r.y>=0&&r.x>=0&&r.y+r.height<=height+1&&r.x+r.width<=width+1);
 };
 await bounds();
 await click('Fechar');
 await click('Criar campeonato');
 await p.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click();
 await click('Resultado Rápido');
 await click('Campeonato');
 await click('Transmitir na TERA TV');
 await click('Criar transmissão');
 const input=panel.getByLabel('Link do espectador');
 const link=await input.inputValue();
 assert.ok(link.startsWith('http://127.0.0.1:8899/#'));
 const v=await b.newPage();
 v.setDefaultTimeout(7500);
 v.on('pageerror',e=>errors.push(e.message));
 await v.goto(link);
 await v.getByLabel('Nick',{exact:true}).fill('TorcedorTeste');
 await v.locator('#join button').click();
 await v.locator('nav').waitFor();
 await p.getByText(/1 assistindo/).first().waitFor();
 const sizes=[[1783,834],[1920,1080],[1366,768],[1280,720],[1024,480]];
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});
  await bounds();
  if(height===480){
   await panel.locator('.studio-scroll').hover();
   await p.mouse.wheel(0,800);
   await p.waitForFunction(()=>document.querySelector('.studio-scroll')?.scrollTop>0);
   assert.ok((await panel.getByLabel('Fechar').boundingBox()).y>=0);
  }
  await panel.getByRole('button',{name:/Copiar link|Link copiado/}).click();
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),link);
 }
 await p.keyboard.press('Escape');
 await panel.waitFor({state:'hidden'});
 await click('Transmitir na TERA TV');
 assert.equal(await input.inputValue(),link);
 for(const btn of await v.locator('nav button').all()){
  await btn.click();
  const heights=[];
  for(const [width,height] of sizes){
   await v.setViewportSize({width,height});
   heights.push(await v.evaluate(()=>{if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+innerWidth);return document.documentElement.scrollHeight}));
  }
  console.log(await btn.innerText(),heights);
 }
 const openView=id=>v.locator('[data-view='+id+']').click();
 await openView('archive');
 await v.locator('.reportTabs').filter({hasText:'Acontecimentos'}).getByText('Acontecimentos').click();
 await v.locator('#desk').getByText('Notas',{exact:true}).click();
 const sort=v.getByLabel('Ordenar jogadores');
 for(const id of ['g','a','saves','rating'])await sort.selectOption(id);
 await openView('cup');
 await v.locator('#follow').selectOption({index:1});
 await v.locator('.game-card[data-path=true]').first().waitFor();
 await openView('stats');
 await v.getByText('2º tempo',{exact:true}).first().waitFor();
 await openView('bets');
 await v.locator('.choices button').first().click();
 assert.equal(await v.locator('.projection').count(),4);
 await v.getByText('Salvar perfil para outro navegador').click();
 const password='teste-local-123';
 await v.getByLabel('Senha da cópia').fill(password);
 const download=v.waitForEvent('download');
 await v.getByText('Baixar cópia protegida').click();
 const file=await (await download).path();
 const restored=await b.newPage();
 restored.setDefaultTimeout(8000);
 await restored.goto(link);
 await restored.getByText('Restaurar perfil de outro navegador').click();
 await restored.getByLabel('Arquivo de perfil').setInputFiles(file);
 await restored.getByLabel('Senha da cópia').fill('senha-incorreta');
 await restored.getByRole('button',{name:'Restaurar perfil',exact:true}).click();
 await restored.getByText(/Verifique arquivo/).waitFor();
 await restored.getByLabel('Senha da cópia').fill(password);
 await Promise.all([restored.waitForEvent('load'),restored.getByRole('button',{name:'Restaurar perfil',exact:true}).click()]);
 await restored.locator('#join button').click();
 await restored.locator('#profile').filter({hasText:'TorcedorTeste'}).waitFor();
 await restored.close();
 console.log('Súmula, ordenação, caminho, tempos, bilhete e restauração OK');
 await click('Encerrar canal');
 await v.getByText(/Transmissão encerrada pelo organizador/).waitFor();
 assert.equal(await input.count(),0);
 await click('Fechar');
 assert.deepEqual(errors,[]);
 console.log("OK");
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
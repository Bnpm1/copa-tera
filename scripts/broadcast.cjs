// Inicie npm run dev -- --host 127.0.0.1 --port 5173 --strictPort antes deste teste.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:844}});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('dialog',d=>d.accept());
  const button=name=>page.getByRole('button',{name,exact:true}).first();
  const click=name=>button(name).click();
  const size=async width=>{
   await page.setViewportSize({width,height:width===1280?720:width===1366?768:width===1440?900:1080});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  };
  await page.goto('http://127.0.0.1:5173/');
  await click('Criar campeonato');
  await page.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click();
  await click('Resultado Rápido');
  await click('Ao Vivo');
  assert.match(await page.locator('.tv-bar').innerText(),/fim/i);
  await page.getByLabel('Rever lance').selectOption({index:1});
  await page.waitForTimeout(600);
  const frame=()=>page.locator('canvas').first().evaluate(c=>c.toDataURL().slice(-30000));
  const start=await frame();
  await page.waitForTimeout(1200);
  assert.notEqual(start===await frame(),true,'Replay parado');
  await click('Fechar replay');
  await click('Amistoso');
  const friendly=page.locator('.friendly-choice select');
  const firstHome=await friendly.first().inputValue();
  await click('⇄ Inverter mando');
  assert.equal(await friendly.last().inputValue(),firstHome);
  await click('⇄ Inverter mando');
  await click('Iniciar amistoso');
  await click('Pausar');
  await size(1280);
  await page.waitForTimeout(900);
  assert.equal(await page.locator('.tv-shirt:visible svg').count(),11);
  assert.ok(await page.locator('.tv-grass').evaluate(el=>el.clientHeight>el.clientWidth));
  for(const width of [320,390,768,1280]){
   await size(width);
   assert.equal(await page.locator(".tv-shirt:visible").count(),11);
   assert.ok(await page.locator(".tv-grass").evaluate(field=>{const box=field.getBoundingClientRect();return [...field.querySelectorAll(".tv-shirt")].every(node=>{const b=node.getBoundingClientRect();return b.top>=box.top&&b.bottom<=box.bottom&&b.left>=box.left&&b.right<=box.right})}));
  }
  await click('Ver cartas dos titulares');
  assert.equal(await page.locator('.squad-deck:visible li:not(.squad-club)').count(),11);
  await click('Ver formação em campo');
  assert.equal(await page.locator('.tv-shirt:visible').count(),11);
  await click('Pular');
  await page.locator('.field-strip').waitFor();
  await size(1280);
  await page.waitForTimeout(350);
  for(const width of [1366,1440,1920,1280]){
   await size(width);
   assert.ok(await page.evaluate(()=>document.querySelector('.live-buttons').getBoundingClientRect().bottom<=innerHeight&&document.querySelector('.tv-bar').getBoundingClientRect().top>=document.querySelector('.tera-header').getBoundingClientRect().bottom),'Campo e controles em '+width);
  }
  await click('Pausar');
  await page.getByLabel('Ajustes da narração').click();
  await page.getByLabel('Amostra da narração').selectOption('turn');
  assert.equal(await page.getByRole('button',{name:'Ouvir amostra',exact:true}).count(),1);
  await click('Ouvir amostra');
  await page.waitForFunction(()=>document.querySelector('.voice-controls audio').currentTime>0);
  assert.match(await page.locator('.voice-controls audio').getAttribute('src'),/\/voz\/turn\.mp3$/);
  for(const key of ['turnLate','lateStop','runBall','goalFirst']){
   await page.getByLabel('Amostra da narração').selectOption(key);
   await click('Ouvir amostra');
   await page.waitForFunction(k=>{
    const audio=document.querySelector('.voice-controls audio');
    return audio.src.endsWith('/voz/'+k+'.mp3')&&audio.currentTime>0;
   },key);
  }
  await click('Pular p/ Fim');
  await click('Liga Tera');
  await click('Ao Vivo');
  assert.equal(await page.locator('.tv-bar').count(),0);
  await size(1366);
  await click('Campeonato');
  for(const view of ['Jogo','Rodadas','Notas do jogo','Tabela']){
   await click(view);
   console.log(view,await page.evaluate(()=>document.documentElement.scrollHeight));
  }
  assert.ok(await page.locator('.league-badge').first().evaluate(el=>el.clientWidth>=40));
  assert.equal(await page.locator('[title="Líder"]').count(),0);
  assert.equal(await page.getByRole('button',{name:'Apostas',exact:true}).count(),0);
  await click('Simular rodada (4 séries)');
  await page.waitForFunction(()=>document.querySelector('main').innerText.includes('10 de 380'));
  assert.ok(await page.locator('[title="Líder"]').count()>0);
  await click('Notas do jogo');
  const ratings=page.getByLabel('Partida concluída');
  assert.equal(await ratings.locator('option').count(),10);
  await ratings.selectOption({index:2});
  assert.ok(await page.locator('.report-grid tbody tr').count()>=22);
  await click('Rodadas');
  await page.getByLabel('Rodada da liga').selectOption('1');
  await page.locator('.fixtures-compact button').first().click();
  assert.equal(await page.locator('.report-grid').count(),0);
  await click('Tabela');
  await page.getByText('Disputa e evolução por rodada').click();
  await page.getByLabel('Clube no gráfico').selectOption({index:2});
  for(const width of [320,390,768]){
   await size(width);
   assert.ok(await page.locator('.league-badge').first().evaluate(el=>el.clientWidth>=35));
  }
  await size(1280);
  let checks=0;
  for(const mode of ['Copa tradicional','Liga Tera']){
   await click(mode);
   for(let i=0;i<13;i++){
    await page.locator('nav button').nth(i).click();
    for(const w of [1280,1366,1440,1920,768,390,320]){await size(w);checks++}await size(1280);
    assert.ok((await page.locator('main').innerText()).trim());
   }
  }
  const names=fs.readdirSync(path.join(__dirname,'../public/voz')).filter(n=>n.endsWith('.mp3'));
  assert.ok(names.length);
  const seconds=await page.evaluate(async names=>{
   const ctx=new OfflineAudioContext(1,1,44100);
   let sum=0;
   for(const file of names){
    const audio=await ctx.decodeAudioData(await (await fetch('/voz/'+file)).arrayBuffer());
    if(!audio.getChannelData(0).some(v=>Math.abs(v)>.002))throw Error('Áudio vazio '+file);
    sum+=audio.duration;
   }
   return sum;
  },names);
  console.log({checks,clips:names.length,seconds,errors});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

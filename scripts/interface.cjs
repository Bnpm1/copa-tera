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
   await page.setViewportSize({width,height:width===320?640:844});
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
  await click('Iniciar amistoso');
  await click('Pausar');
  await click('Ver os 11 em campo');
  await size(390);
  await click('Pular');
  await page.locator('.field-strip').waitFor();
  await click('Pausar');
  await size(320);
  await click('Pular p/ Fim');
  await click('Liga Tera');
  await click('Ao Vivo');
  assert.equal(await page.locator('.tv-bar').count(),0);
  await size(1366);
  await click('Campeonato');
  await click('Simular rodada (4 séries)');
  await page.waitForFunction(()=>document.querySelector('main').innerText.includes('10 de 380'));
  await page.getByText('Disputa e evolução por rodada').click();
  await page.getByLabel('Clube no gráfico').selectOption({index:2});
  await click('Times');
  await click('Tática');
  await click('Elenco');
  await click('Atributos');
  await page.keyboard.press('Escape');
  await click('Jogadores');
  await click('+ Comparar');
  await click('+ Comparar');
  assert.equal(await page.locator('.pick-card [aria-pressed=true]').count(),2);
  await click('Histórico');
  await page.getByText('Filtrar partidas').click();
  await page.getByLabel('Rodada ou fase').selectOption({index:1});
  await page.locator('.history-game').first().click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  let checks=0;
  for(const mode of ['Copa tradicional','Liga Tera']){
   await click(mode);
   for(let i=0;i<13;i++){
    await page.locator('nav button').nth(i).click();
    for(const w of [390,320,768,1366]){await size(w);checks++}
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

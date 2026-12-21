const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const errors=[];
 const page=async width=>{
  const p=await browser.newPage({viewport:{width,height:820}});
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  p.setDefaultTimeout(12000);return p;
 };
 const host=await page(1366),a=await page(1280),b=await page(390);
 const click=name=>host.getByRole('button',{name,exact:true}).first().click();
 await host.goto(process.env.COPA_URL||'http://127.0.0.1:5173/');
 await (await import('./demo-career.cjs')).default(host)
 await click('Transmitir na TERA TV');await click('Criar transmissão');
 const url=await host.getByLabel('Link do espectador').inputValue({timeout:55000});
 assert.match(url,/#\w{64}$/);await host.keyboard.press('Escape');
 console.log('Canal aberto');await a.goto(url);
 await a.getByLabel('Nick',{exact:true}).fill('Testea');
 await a.locator('#join button').click();

 await a.locator('#pre').waitFor().catch(async e=>{console.log(await a.locator('body').innerText());throw e});
 await click('Amistoso');
 await click('Iniciar amistoso');
 await a.getByText('Titulares em campo').waitFor();
 assert.equal(await a.locator('.squads p').count(),22);
 await click('Pular');
 await a.waitForFunction(()=>document.querySelector('#clock').textContent!=='00:00'&&document.querySelector('#phase').textContent==='1º tempo');
 await host.waitForTimeout(5700);
 console.log('Estimativa local',await a.locator('#signal').textContent());
 await a.locator('#stats .conversion meter').first().waitFor({state:'attached'});
 await click('Pausar');
 await a.getByText('PAUSADO',{exact:true}).waitFor();
 await b.goto(url);
 await b.getByLabel('Nick',{exact:true}).fill('Testeb');
 await b.locator('#join button').click();
 await b.getByText('PAUSADO',{exact:true}).waitFor();
 const clock=await a.locator('#clock').innerText();
 assert.equal(clock,await b.locator('#clock').innerText());
 assert.equal(clock,await host.getByLabel('Relógio da partida').first().innerText());
 const count=await a.locator('#audience').innerText();assert.equal(count,'2 online');
 console.log('Pausa e entrada tardia',clock,count);
 await b.setViewportSize({width:320,height:750});
 assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth),320);
 await host.locator('.live-buttons button').filter({hasText:/Continuar|Retomar|Reproduzir/}).first().click();
 await a.waitForFunction(v=>document.querySelector('#clock').textContent!==v,clock);
 await host.waitForTimeout(2000);
 assert.equal(await a.locator('.score img').count(),2);
 await a.getByText('Estatísticas',{exact:true}).click();
 assert.equal(await a.locator('#stats>div').count(),9);
 await a.getByText('Transmissão',{exact:true}).click();
 await click('Pular p/ Fim');
 await a.getByText('ENCERRADA',{exact:true}).waitFor();

 assert.equal(await a.locator('#score').innerText(),await b.locator('#score').innerText());
 assert.equal(await a.locator('#stage').innerText(),'Amistoso');
 await click('Amistoso');await click('Revanche / novo jogo');await click('Iniciar amistoso');
 for(const viewer of [a,b])await viewer.getByText('Titulares em campo').waitFor();
 assert.deepEqual(errors,[]);
 console.log('Dois amistosos sem Copa, mesmo convite, dois espectadores.');
 }finally{await browser.close()}
})()

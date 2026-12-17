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
 await click('Transmitir na TERA TV');await click('Criar transmissão');
 const url=await host.getByLabel('Link do espectador').inputValue({timeout:55000});
 assert.match(url,/#\w{64}$/);await host.keyboard.press('Escape');
 console.log('Canal aberto');await a.goto(url);
 await click('Criar campeonato');
 await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click();
 await a.locator('#g1').waitFor();
 assert.equal(await a.locator('.game').count(),14);
 await click('Rodar Jogo Ao Vivo');
 await a.getByText('Titulares em campo').waitFor();
 assert.equal(await a.locator('.squads p').count(),22);
 await click('Pular');
 await a.waitForFunction(()=>document.querySelector('#clock').textContent!=='00:00'&&document.querySelector('#phase').textContent==='1º tempo');
 await host.waitForTimeout(2500);
 await click('Pausar');
 await a.getByText('PAUSADO',{exact:true}).waitFor();
 await b.goto(url);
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
 await a.screenshot({path:'/tmp/viewTV.png'});await b.screenshot({path:'/tmp/viewTVmobile.png'});
 await click('Pular p/ Fim');
 await a.getByText('ENCERRADA',{exact:true}).waitFor();
 assert.equal(await a.locator('#score').innerText(),await b.locator('#score').innerText());
 console.log('Fim',await a.locator('#score').innerText());
 await b.locator('#g1.done').waitFor();
 await click('Iniciar próximo jogo');
 await a.locator('#g2.live').waitFor();
 await b.getByText('Titulares em campo').waitFor();
 assert.equal(a.url(),url);assert.equal(b.url(),url);
 await click('Pular');await click('Pular p/ Fim');
 await a.locator('#g2.done').waitFor();
 await b.locator('#g2.done').waitFor();
 await a.locator('#cup').screenshot({path:'/tmp/chave.png'});
 console.log('Dois jogos no mesmo canal');
 const total=process.env.ALL_GAMES?14:2;
 for(let n=3;n<=total;n++){
  await click('Iniciar próximo jogo');
  await a.locator('#g'+n+'.live').waitFor();
  await click('Pular');await click('Pular p/ Fim');
  await b.locator('#g'+n+'.done').waitFor();
  assert.equal(a.url(),url);assert.equal(b.url(),url);
  console.log('Jogo',n,'encerrado');
 }
 if(total===14){
  await a.locator('#champion').waitFor();
  assert.ok((await a.locator('#champion').innerText()).includes(await a.locator('#g14 .winner span').innerText()));
  console.log('Campeão confirmado');
  await host.keyboard.press('Escape');
 }
 await click('Liga Tera');await click('Rodar Jogo Ao Vivo');
 await host.waitForTimeout(700);
 assert.equal(await a.locator('#match').isVisible(),false);
 assert.equal(await b.locator('.game.done').count(),total);
 console.log('Liga excluída');
 await click('Transmitir na TERA TV');await click('Encerrar canal');
 await b.getByText(/Transmissão encerrada pelo/).waitFor();
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Poll through Playwright without evaluating strings in a CSP-protected viewer.
async function until(page,predicate,arg){
 const end=Date.now()+30000
 do{
  if(await page.evaluate(predicate,arg))return
  await page.waitForTimeout(90)
 }while(Date.now()<end)
 throw Error('Condição não atingida: '+predicate)
}
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const errors=[];
 const page=async width=>{
  const p=await browser.newPage({viewport:{width,height:820}});
  p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(22000);return p;
 };
 const host=await page(1366),a=await page(1280),b=await page(1440);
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
 let checkLeague=false;
 const sent=[];
 let observedCup=false;
 host.on('websocket',ws=>ws.on('framesent',({payload})=>{
  if(new URL(ws.url()).pathname==='/live'){
   const d=JSON.parse(payload);
   if(d.type==='info')observedCup=true;
   if(checkLeague&&d.type!=='ping')sent.push(d.type);
  }
 }));
 await host.goto(process.env.COPA_URL||'http://127.0.0.1:5173/');
 await click('Transmitir na TERA TV');if(process.env.DIRECT)await host.locator('.direct-toggle input').check();await click('Criar transmissão');
 const url=await host.getByLabel('Link do espectador').inputValue({timeout:55000});
 await capture(host,'estudio');assert.match(url,/#\w{64}$/);await host.keyboard.press('Escape');
 console.log('Canal aberto');await a.goto(url);
 if(process.env.DIRECT)await a.locator('#direct').check();
 await capture(a,'convite');await a.getByLabel('Nick',{exact:true}).fill('Testea');
 await a.locator('#join button').click();
 await capture(a,'espera');await click('Criar campeonato');
 await host.getByRole('dialog').getByRole('button',{name:'Criar campeonato'}).click();
 await a.locator('#g1').waitFor({state:'attached'});await a.getByText('Chaveamento',{exact:true}).click();await a.locator('#g1 img').first().waitFor();await a.getByText('Transmissão',{exact:true}).click();
 const gameCount=19; // Copa com 13 clubes e repescagem
 assert.equal(await a.locator('.game-card').count(),gameCount);
 for(const id of ['MBJ','XPP','CFC','IJU','GDF']){
  const alpha=await a.locator(`.game-card img[data-id="${id}"]`).first().evaluate(async img=>{
   await img.decode();
   const canvas=document.createElement('canvas');
   const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(img,0,0);
   const at=(x,y)=>ctx.getImageData(x,y,1,1).data[3];
   return [at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1),at(w/2,h/2)];
  });
  assert.deepEqual(alpha,[0,0,0,0,255],'Transparência do escudo '+id);
 }
 await click('Rodar Jogo Ao Vivo');
 if(process.env.WAVES)await host.locator('.intro-actions').getByText('Pausar',{exact:true}).click()
 await a.getByText('Titulares em campo').waitFor();
 assert.equal(await a.locator('.squads p').count(),22);
 await a.waitForTimeout(1100);assert.equal(await a.locator('.grass .wave-ticket').count(),11);await a.screenshot({path:'/tmp/intro.png'});await host.screenshot({path:'/tmp/hintro.png'});
 if(process.env.WAVES){
  for(const side of [0,1]){
   let last=0
   await host.locator('.match-intro[data-side="'+side+'"]').waitFor()
   const finalWave=await host.locator('.wave-rail button').count()-1
   for(let wave=0;wave<=finalWave;wave++){
    await host.locator('.match-intro[data-side="'+side+'"][data-wave="'+wave+'"]').waitFor()
    const expected=await host.locator('.wave-ticket:visible').count()
    assert.ok(wave===finalWave?expected===11:expected>last)
    if(!wave)assert.equal(expected,1)
    await until(a,([num,team])=>document.querySelectorAll('#intro .wave-ticket[aria-hidden=false]').length===num&&document.querySelector('#intro h2').textContent===team,[expected,await host.locator('.squad-id h3').textContent()])
    console.log({side,wave,expected})
    if(!side&&!wave){await host.waitForTimeout(2200);assert.equal(await host.locator('.wave-ticket:visible').count(),1);await click('Continuar')}
    last=expected
   }
  }
  await host.waitForTimeout(820)
 }
 await capture(host,'apresentacao');await capture(a,'introducao');await click('Pular');
 await until(a,()=>document.querySelector('#clock').textContent!=='00:00'&&document.querySelector('#phase').textContent==='1º tempo');
 if(process.env.DIRECT==='required'){
  await a.locator('#signal').filter({hasText:/Direto/}).waitFor()
  console.log(await a.locator('#signal').textContent())
 }
 await host.waitForTimeout(2500);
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
 await b.setViewportSize({width:1024,height:768});
 assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth),1024);
 await host.locator('.live-buttons button').filter({hasText:/Continuar|Retomar|Reproduzir/}).first().click();
 await until(a,v=>document.querySelector('#clock').textContent!==v,clock);
 await host.waitForTimeout(2000);
 assert.equal(await a.locator('.score img').count(),2);
 await a.locator('.viewer-heat summary').click()
 await a.getByLabel('Mapa do espectador').selectOption({index:3})
 await a.locator('.viewer-heat canvas[aria-label]').waitFor()
 assert.equal(await a.locator('.viewer-heat option').count(),24)
 await a.locator('.viewer-heat summary').click()
 await a.locator('nav [data-view="stats"]').click();
 assert.equal(await a.locator('#stats .stat-top>div').count(),5);
 assert.ok(await a.locator("#stats .action-pair svg").first().isVisible())
 await a.screenshot({path:'/tmp/estat.png'});
 await a.getByText('Transmissão',{exact:true}).click();
 await a.screenshot({path:'/tmp/viewTV.png'});await b.screenshot({path:'/tmp/viewTVdesktop.png'});
 await capture(host,'aovivo');await capture(a,'transmissao');await click('Pular p/ Fim');
 await a.getByText('ENCERRADA',{exact:true}).waitFor();
 assert.equal(await a.locator('#score').innerText(),await b.locator('#score').innerText());
 console.log('Fim',await a.locator('#score').innerText());
 await capture(host,'fim')
 if(process.env.SHOTS){
  await a.locator('#toggleChat').click()
  await a.locator('#roomChat').waitFor()
  await capture(a,'chat');await a.locator('#closeChat').click()
  for(const tab of ['players','ranking','bets','archive']){
   await a.locator('nav [data-view="'+tab+'"]').click()
   if(tab==='archive'){
    for(const [i,label] of ['Estatísticas','Acontecimentos','Notas'].entries()){
     await a.locator('#desk').getByRole('button',{name:label,exact:true}).click()
     await capture(a,'sumula'+i)
     if(i===1){
      const replay=a.locator('.report-event button').first()
      if(await replay.count()){
       await replay.click()
       await a.locator('.report-clip:visible').first().waitFor()
       await a.waitForTimeout(300)
       assert.ok(await a.locator('.report-clip:visible').first().evaluate(c=>c.getContext('2d').getImageData(1,1,1,1).data[3]))
       console.log('Replay da súmula OK')
      }
      await a.getByRole('button',{name:'Só gols',exact:true}).click()
      assert.equal(await a.locator('.report-event:not(.scored)').count(),0)
      await a.getByRole('button',{name:'Todos os lances',exact:true}).click()
     }
     if(i===2){
      const pin=a.locator('#desk tbody td button, #desk tr td button').first()
      const text=await pin.innerText()
      await pin.click()
      await a.getByLabel('Ordenar jogadores').selectOption('g')
      assert.equal(await a.locator('#desk .pinned button').innerText(),text)
      await a.getByLabel('Filtrar por posição').selectOption('GOL')
      assert.equal(await a.locator('#desk td:nth-child(2)').count(),2)
      await a.getByLabel('Filtrar por posição').selectOption('')
     }
    }
   }else await capture(a,tab)
  }
 }
 await a.locator('nav [data-view="stats"]').click()
 await a.getByLabel('Mapa por jogador').selectOption({index:3})
 await a.getByLabel('Comparar com',{exact:true}).selectOption({index:15})
 assert.equal(await a.locator('#stats .individual-zones select:first-of-type option').count(),44)
 await a.getByLabel('Tempo do primeiro mapa').selectOption({index:1})
 await a.getByLabel('Tempo do segundo mapa').selectOption({index:2});await capture(a,'stats')
 assert.match(await a.locator('#stats .zone-pair canvas').first().getAttribute('aria-label'),/180 amostras/)
 assert.equal(await a.locator('#stats .zone-pair canvas').count(),2)
 await a.getByText('Transmissão',{exact:true}).click()
 await b.locator('#g1.done').waitFor({state:'attached'});
 await a.locator('#next.break-card img').first().waitFor();
 await a.locator('.star-card b').first().waitFor();
 assert.match(await a.locator('.star-card').innerText(),/[0-9]+,[0-9]/);
 if(await host.getByLabel('Rever lance',{exact:true}).count()){
  await host.getByLabel('Rever lance',{exact:true}).selectOption({index:1});
  await a.locator('#phase').getByText('Replay',{exact:true}).waitFor();
  await host.getByLabel('Quadro do replay').fill('20')
  await click('Próximo quadro')
  assert.equal(await host.getByLabel('Quadro do replay').inputValue(),'21')
  await click('Quadro anterior')
  await host.getByLabel('Identificar jogador').selectOption({index:2})
  await host.getByLabel('Identificar jogador').selectOption('')
  const pitch=host.locator('canvas[title*="identificá-lo"]').last()
  await until(host,()=>document.querySelector('canvas[title*="identificá-lo"]')?.style.transform==='none')
  await pitch.scrollIntoViewIfNeeded()
  const hit=await pitch.evaluate(node=>{
   const [id,p]=Object.entries(node.targets)[0]
   return {id,x:p.x*node.clientWidth/1000,y:p.y*node.clientHeight/550}
  })
  await pitch.click({position:{x:hit.x,y:hit.y}})
  assert.equal(await host.getByLabel('Identificar jogador').inputValue(),hit.id)
  await until(host,()=>document.querySelector('canvas[title*="identificá-lo"]')?.style.transform==='scale(1.6)')
  assert.equal(await host.getByLabel('Quadro do replay').inputValue(),'20')
  await capture(host,'replay');await click('Fechar replay');await a.locator('#next.break-card').waitFor();
 }
 await click('Iniciar próximo jogo');
 await a.locator('#g2.live').waitFor({state:'attached'});
 await b.getByText('Titulares em campo').waitFor();
 await b.locator('#intro img').first().waitFor();
 assert.equal(a.url(),url);assert.equal(b.url(),url);
 await click('Pular');await click('Pular p/ Fim');
 await a.locator('#g2.done').waitFor({state:'attached'});
 await b.locator('#g2.done').waitFor({state:'attached'});
 await a.getByText('Chaveamento',{exact:true}).click();await a.locator('#cup').screenshot({path:'/tmp/chave.png'});
 await capture(a,'chaveTV');console.log('Dois jogos no mesmo canal');
 const total=process.env.ALL_GAMES?gameCount:2;
 for(let n=3;n<=total;n++){
  await click('Iniciar próximo jogo');
  await a.locator('#g'+n+'.live').waitFor();
  if(n===gameCount){
   await b.locator('#intro .final-duel svg').waitFor();
   assert.equal(await b.locator('.final-duel img:visible').count(),2);
   assert.ok(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await b.waitForTimeout(1050);await b.screenshot({path:'/tmp/duel.png'});
  }
  await click('Pular');await click('Pular p/ Fim');
  await b.locator('#g'+n+'[data-state=done]').waitFor({state:'attached'});
  assert.equal(a.url(),url);assert.equal(b.url(),url);
  console.log('Jogo',n,'encerrado');
 }
 if(total===gameCount){
  await a.locator('#champion').waitFor();
  assert.ok((await a.locator('#champion').innerText()).includes(await a.locator('#g'+gameCount+' [data-won=true] em').innerText()));
  await b.locator('.ceremony h2').waitFor();await capture(b,'taca');await capture(host,'cerimonia');
  await b.locator('.ceremony .goal-log summary').click();assert.ok(await b.locator('.ceremony .goal-log p').count());
  await b.locator('.ceremony .goal-log button').first().click()
  await b.locator('.goal-stage canvas').waitFor()
  await host.locator('.podium .goal-log summary').click()
  await host.locator('.podium .play-goal').first().click()
  await host.locator('.podium canvas[aria-label="Trajetória do gol"]').waitFor()
  await a.locator('#follow').selectOption({label:(await a.locator('#g'+gameCount+' [data-won=true] em').innerText())})
  assert.ok(await a.locator('.game-card[data-path=true]').count()>1)
  await a.locator('#cup').screenshot({path:'/tmp/finalbr.png'});
  await b.waitForTimeout(2100);await b.screenshot({path:'/tmp/festa.png'});
  await host.screenshot({path:'/tmp/hostfesta.png'});
  console.log('Campeão confirmado');
  await b.getByLabel('Próximo premiado').click();
  await host.getByLabel('Próximo premiado').click();
  await host.keyboard.press('Escape');
  await click('Campeonato');
  await click('Coroar campeão e encerrar');
  await host.getByLabel('Premiado anterior').click();
  await host.keyboard.press('Escape');
  await host.getByText(/No Hall da Fama/).first().waitFor();
 }
 await click('Liga Tera');
 await host.waitForTimeout(500);
 assert.ok(observedCup);
 await click('Times');
  await host.locator('.club-edit>summary').click();
 await host.getByLabel('Nome do time',{exact:true}).fill('Clube Integrado');
 await host.getByLabel('Nome do estádio').first().fill('Estádio Integrado');
 await click('Salvar alterações');
 await a.locator('.game-card').filter({hasText:'Clube Integrado'}).first().waitFor({state:'attached'});
 await click('Times');
 await click('Identidade');
 await host.locator('.club-edit>summary').click();
 const badgeSelector='.game-card img[data-id="KMK"]';
 const before=await a.locator(badgeSelector).first().getAttribute('src');
 const png=await host.evaluate(()=>document.createElement('canvas').toDataURL().split(',')[1]);
 await host.locator('input[accept^="image/png"]').first().setInputFiles({name:'liga.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await host.getByText('Escudo atualizado na Copa e na Liga.',{exact:true}).first().waitFor();
 for(const page of [a,b])await until(page,([selector,old])=>{const img=document.querySelector(selector);return img&&img.src!==old&&img.naturalWidth>0},[badgeSelector,before],{timeout:8000});
 await click('Copa tradicional');
 await click('Times');
  if(!await host.locator('.club-edit').getAttribute('open'))await host.locator('.club-edit>summary').click();
 assert.equal(await host.getByLabel('Nome do time',{exact:true}).inputValue(),'Clube Integrado');
 assert.equal(await host.getByLabel('Nome do estádio').first().inputValue(),'Estádio Integrado');
 await click('Liga Tera');
 await click('Campeonato');
 await host.waitForTimeout(500);
 checkLeague=true;
 await click('Rodar Jogo Ao Vivo');
 await click('Pular');
 await host.waitForTimeout(2600);
 await capture(host,'liga-live');checkLeague=false;
 assert.deepEqual(sent,[]);
 assert.equal(await a.locator('#match').isVisible(),false);
 assert.equal(await b.locator('.game-card[data-state=done]').count(),total);
 console.log('Liga excluída');
 await click('Transmitir na TERA TV');await click('Encerrar canal');
 await b.getByText(/Transmissão encerrada pelo/).waitFor();
 assert.match(await b.locator('#channel-summary').innerText(),new RegExp(total+' jogos concluídos'))
 await capture(b,'fimTV');await host.getByRole('button',{name:'Transmitir na TERA TV',exact:true}).waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

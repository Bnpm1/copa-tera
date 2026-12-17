// Instale playwright localmente e rode com o servidor Vite em 127.0.0.1:5173.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try {
 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:800},acceptDownloads:true});
  const page=await context.newPage();
  context.setDefaultTimeout(10000);
  page.on('pageerror',e=>console.error(e));
  let accept=true;
  page.on('dialog',d=>accept?d.accept():d.dismiss());
  const settings=page.getByRole('button',{name:'Configurações',exact:true});
  const button=page.getByRole('button',{name:'Restaurar cópia automática'});
  async function open(){
   await page.waitForFunction(()=>document.querySelector('.save-state')?.textContent==='Salvo neste navegador');
   await settings.click();
  }
  async function snapshot(){
   const download=page.waitForEvent('download');
   await page.getByText('Exportar backup',{exact:true}).click();
   const data=JSON.parse(await fs.readFile(await (await download).path(),'utf8'));
   delete data.updatedAt;
   return data;
  }
  await page.goto('http://127.0.0.1:5173/');
  await open();
  const a=await snapshot(),b=structuredClone(a);
  b.teams[0].name='Teste B';
  await page.locator('input[accept="application/json"]').setInputFiles({name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(b))});
  await button.waitFor({state:'detached'});
  await open();
  assert.deepEqual(await snapshot(),b);
  accept=false;
  await button.click();
  assert.deepEqual(await snapshot(),b);
  accept=true;
  // Outra aba grava uma nova revisão enquanto o painel está aberto.
  const other=await page.context().newPage();
  other.on('dialog',d=>d.accept());
  await other.goto(page.url());
  await other.waitForFunction(()=>document.querySelector('.save-state')?.textContent==='Salvo neste navegador');
  await other.getByRole('button',{name:'Configurações',exact:true}).click();
  const c=structuredClone(b);
  c.teams[0].name='Teste C';
  await other.locator('input[accept="application/json"]').setInputFiles({name:'c.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(c))});
  await other.getByRole('dialog').waitFor({state:'detached',timeout:5000});
  await other.waitForFunction(()=>document.querySelector('.save-state').textContent==='Salvo neste navegador');
  await other.close();
  await button.click();
  await page.getByRole('alert').filter({hasText:'Não foi possível restaurar'}).waitFor();
  await page.reload();
  await open();
  assert.deepEqual(await snapshot(),c);
  // Injeta uma falha na transação real, sem preencher o disco.
  await page.evaluate(()=>{
   const put=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(value,key){
    const request=put.call(this,value,key);
    if(this.name==='saves'&&key==='current'){
     IDBObjectStore.prototype.put=put;
     Object.defineProperty(this.transaction,'error',{value:new DOMException('Quota','QuotaExceededError')});
     this.transaction.abort();
    }
    return request;
   };
  });
  await button.click();
  await page.getByRole('alert').filter({hasText:'Sem espaço'}).waitFor();
  assert.deepEqual(await snapshot(),c);
  await page.reload();
  await open();
  assert.deepEqual(await snapshot(),c);
  for(const expected of [b,c]){
   await button.click();
   await button.waitFor({state:'detached'});
   await page.waitForFunction(()=>document.querySelector('.save-state').textContent==='Salvo neste navegador');
   await page.reload();
   await open();
   assert.deepEqual(await snapshot(),expected);
  }
  console.log(width,'cancelamento, conflito, cota, restauração e reversão OK');
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

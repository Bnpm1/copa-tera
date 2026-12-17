// Teste de armazenamento, sem alterar o banco do jogo. Requer Playwright e Chromium.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const file=name=>readFileSync(join(__dirname,'..',name),'utf8');
const app=file('src/App.jsx'),balance=file('scripts/balance.mjs');
const seasons=Number(process.argv[2]||200);
if(!Number.isInteger(seasons)||seasons<1)throw Error('Temporadas inválidas');
const source=Function('s',balance.slice(balance.indexOf('const line='),balance.indexOf('let seed='))+';return source')(app);
const sim=source+'\n'+app.split('\n').find(l=>l.startsWith('function compactResult('));
const storage=app.slice(app.indexOf('const blocks=new WeakMap'),app.indexOf('function unpackLocal'));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await b.newPage();
  const url='http://127.0.0.1:5174/';
  await page.goto(url);
  await page.getByRole('button',{name:'Liga Tera',exact:true}).click();
  await page.getByText('Salvo neste navegador',{exact:true}).waitFor();
  await page.waitForFunction(async()=>{
    const db=await new Promise(r=>{const req=indexedDB.open('copa-tera-v4-saves');req.onsuccess=()=>r(req.result)});
    return new Promise(r=>{const get=db.transaction('saves').objectStore('saves').get('current');get.onsuccess=()=>{db.close();r(get.result?.summary?.includes('Liga T1'))}});
  });
  await page.goto(url+'index.html');
  page.on('console',m=>console.log(m.text()));


  const init=async()=>page.evaluate(code=>{
   window.codec=Function("const LOCAL='copa-tera-v4',DIVS=['A','B','C','D'],migrateRatings=d=>d;"+code+";return {decodeGames,localDB,packSave,unpackSave,saveBytes,exportPacked,importBackup}")();
   window.io=async (key,value)=>{
    const db=await codec.localDB();
    return new Promise((resolve,reject)=>{
     const tx=db.transaction('saves',value?'readwrite':'readonly'),store=tx.objectStore('saves');
     const op=value?store.put(value,key):store.get(key);
     tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error);
    });
   };
   window.digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data))))).join('.');
  },storage);
  await init();
  const expected=await page.evaluate(async({sim,seasons})=>{
   const {TACTICS,athlete,simulate,compactResult}=Function(sim+';return {TACTICS,athlete,simulate,compactResult}')();
   let seed=9271;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const divisions=['A','B','C','D'],fixtures=Object.fromEntries(divisions.map(d=>[d,{games:[]}]));
   const template=[];
   for(const [index,div] of divisions.entries()){
    const clubs=Array.from({length:20},(_,n)=>{
     const formation=Object.keys(TACTICS)[n%16],id=div+n;
     return {id,name:'Clube '+id,formation,players:TACTICS[formation].map(([pos],j)=>athlete(id+'-'+j,'Atleta '+id+'-'+j,pos,80-8*index+n%9))};
    });
    for(let rnd=0;rnd<38;rnd++){
     for(let j=0;j<10;j++){
      const pair=[clubs[j],clubs[19-j]];
      if(rnd>=19)pair.reverse();
      const result=compactResult(simulate(...pair,{draw:true,drama:true,stage:'Série '+div+' • Rodada '+(rnd+1)}));
      if(result.stats.length!==22||result.stats.reduce((s,p)=>s+p.g,0)!==result.score[0]+result.score[1])throw Error('Súmula incorreta');
      template.push({mode:'league',div,gameId:div+'-'+rnd+'-'+j,result});
     }
     clubs.splice(1,0,clubs.pop());
    }
   }
   // Mantém as súmulas completas de uma temporada como base de carga.
   // Cada edição recebe identificadores próprios, sem simular novas carreiras.
   const hashes=[], archive=[], pages=[];
   const original=await codec.unpackSave(await io('current'));
   const base={...original,updatedAt:Date.now(),league:{...original.league,season:seasons+1,round:1,archive}};
   for(let n=1;n<=seasons;n++){
    const matches=template.map((m,i)=>({...m,edition:n,result:{...m.result,edition:n,id:n+'-'+i}}));
    const packed=await codec.packSave({...base,league:{fixtures,archive:[{season:n,matches}]}});
    pages.push(packed.pages[4]);
    archive.push({season:n,matches:[],changes:{},champions:{},ranked:{}});
    hashes.push(await digest(matches));
    if(n%20===0)console.log('Compactadas',n);
   }
   // Build the same packed schema incrementally to bound the test generator's heap.
   const snapshot=await codec.packSave(base);
   snapshot.pages.splice(4,seasons,...pages);
   await io('current',snapshot);
   return {hashes,bytes:codec.saveBytes(snapshot)};
  },{sim,seasons});
  console.log('Registro gravado',expected.bytes);
  const start=Date.now();
  if(seasons>10&&seasons<=20){
   await page.evaluate(async hashes=>{
    const snap=await io('current'),deferred=await codec.unpackSave(snap,null,true);
    if(deferred.league.archive.some(a=>a.matches.length))throw Error('Leitura antecipada');
    const resaved=await codec.packSave(deferred);
    await io('current',resaved);
    const file=await codec.exportPacked(deferred);
    const restored=await codec.importBackup(file);
    for(const [i,a] of restored.league.archive.entries()){
     if(await digest(a.matches)!==hashes[i])throw Error('Falha de restauração '+i);
    }
    if(restored.league.archive.length!==hashes.length)throw Error('Temporada perdida');
    let invalid=false;
    try{await codec.importBackup(file.slice(0,-1))}catch{invalid=true}
    if(!invalid)throw Error('Aceitou arquivo truncado');
    console.log('Backup e regravação conferidos',hashes.length);
   },expected.hashes);
  }
  await page.reload();
  const button=name=>page.getByRole('button',{name,exact:true}).first();
  await button('Liga Tera').waitFor({timeout:480000});
  console.log('Abertura em ms',Date.now()-start);
  await button('Liga Tera').click();
  await page.waitForFunction(n=>document.querySelector('main')?.innerText.includes('#'+n),seasons+1);
  const before=Date.now();
  await button('Histórico').click();
  await page.locator('.history-numbers b').waitFor({timeout:480000});
  const count=await page.locator('.history-numbers b').innerText();
  console.log('Histórico em ms',Date.now()-before,count);
  if(count!==1520*seasons+' jogos')throw Error('Histórico incompleto');
  await page.locator('.history-game').first().click();
  await page.getByRole('dialog').waitFor();
  console.log('Súmula aberta',await page.locator('.modal-bar h3').innerText());
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

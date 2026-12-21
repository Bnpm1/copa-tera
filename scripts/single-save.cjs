// Teste de armazenamento, sem alterar o banco do jogo. Requer Playwright e Chromium.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const file=name=>readFileSync(join(__dirname,'..',name),'utf8');
const app=file('src/App.jsx'),balance=file('scripts/balance.mjs');
const seasons=Number(process.argv[2]||200);
if(!Number.isInteger(seasons)||seasons<1)throw Error('Temporadas inválidas');
const source=Function('s',balance.slice(balance.indexOf('const line='),balance.indexOf('let seed='))+';return source')(app);
const explain=app.match(/^function explainPlay\(e\)\{[\s\S]*?^\}/m);
if(!explain)throw Error('Função explainPlay ausente no simulador');
const sim=[source,explain[0],app.split('\n').find(l=>l.startsWith('function compactResult('))].join('\n');
const storage=app.slice(app.indexOf('const blocks=new WeakMap'),app.indexOf('function unpackLocal'));
(async()=>{
 const options={executablePath:process.env.CHROMIUM_PATH};
 const b=process.env.TEST_PERSISTENT==='1'?await chromium.launchPersistentContext('',options):await chromium.launch(options);
 try{
  const page=await b.newPage();
  page.on('console',m=>console.log(m.text()));
  await page.route('http://localhost/**',route=>route.fulfill({contentType:'text/html',body:'<html></html>'}));
  await page.goto('http://localhost/');
  const init=async()=>page.evaluate(code=>{
   window.codec=Function("const LOCAL='reports-test',DIVS=['A','B','C','D'],migrateRatings=d=>d;"+code+";return {decodeGames,localDB,packSave,unpackSave,saveBytes}")();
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
   const base={version:4,edition:8,updatedAt:1,league:{fixtures,season:seasons+1,round:1,archive}};
   for(let n=1;n<=seasons;n++){
    const matches=template.map((m,i)=>({...m,edition:n,result:{...m.result,edition:n,id:n+'-'+i}}));
    const packed=await codec.packSave({...base,league:{...base.league,archive:[{season:n,matches}]}});
    pages.push(packed.pages[4]);
    archive.push({season:n,matches:[]});
    hashes.push(await digest(matches));
    if(n%20===0)console.log('Compactadas',n);
   }
   // Build the same packed schema incrementally to bound the test generator's heap.
   const snapshot=await codec.packSave(base);
   snapshot.pages.splice(4,seasons,...pages);
   await io('current',snapshot);
   return {hashes,bytes:codec.saveBytes(snapshot)};
  },{sim,seasons});
  await page.reload();await init();
  await page.evaluate(async hashes=>{
   const saved=await io('current');
   if(saved.pages.length!==4+hashes.length)throw Error('Número incorreto de blocos');
   const shell=await codec.unpackSave({...saved,pages:saved.pages.map(()=>[])});
   for(let i=0;i<hashes.length;i++){
    const season=shell.league.archive[i];
    if(season.season!==i+1)throw Error('Ordem incorreta');
    const matches=await codec.decodeGames(saved.pages[i+4]);
    if(await digest(matches)!==hashes[i])throw Error('Divergência na temporada '+(i+1));
    if(i%20===19)console.log('Recuperadas',i+1);
   }
  },expected.hashes);
  console.log({seasons,matches:1520*seasons,bytes:expected.bytes,verified:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

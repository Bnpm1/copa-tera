// node scripts/archive-stress.cjs 200 — Playwright e Chromium. Perfil temporário isolado.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const seasons=Number(process.argv[2]||200);
if(!Number.isSafeInteger(seasons)||seasons<1)throw Error('Temporadas inválidas');
const app=readFileSync(join(__dirname,'../src/App.jsx'),'utf8');
const code=app.slice(app.indexOf('const blocks=new WeakMap'),app.indexOf('function unpackLocal'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage();
  await page.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}));
  await page.goto('http://localhost/');
  const result=await page.evaluate(async({code,seasons})=>{
   const {persist,readSave,savePair,saveBytes}=Function("const LOCAL='archive-test',DIVS=['A','B','C','D'],migrateRatings=d=>d;"+code+";return {persist,readSave,savePair,saveBytes}")();
   const fixtures=Object.fromEntries(['A','B','C','D'].map(k=>[k,{games:[]}]));
   // Dados sintéticos reduzidos. Sem eventos, súmulas detalhadas ou elencos.
   const archive=Array.from({length:seasons},(_,i)=>({season:i+1,matches:Array.from({length:1520},(_,j)=>({
    edition:i+1,mode:'league',div:'ABCD'[Math.floor(j/380)],gameId:String(j),
    result:{id:i+'-'+j,teams:['A','B'],score:[j%5,i%4],stage:'Rodada '+(1+Math.floor(j%380/10)),compact:true}
   }))}));
   const d={version:4,updatedAt:1,league:{fixtures,archive}};
   await persist(d);
   await persist({...d,updatedAt:2,edition:99});
   const prior=await readSave('backup');
   if(prior.updatedAt!==1||prior.edition!==undefined)throw Error('Cópia incorreta');
   await persist({...prior,updatedAt:3},{restoreFrom:{updatedAt:2}});
   const restored=await readSave();
   if(restored.updatedAt!==3||restored.edition!==undefined||restored.league.archive.length!==seasons)throw Error('Estado incorreto');
   for(let i=0;i<seasons;i++){
    if(JSON.stringify(archive[i])!==JSON.stringify(restored.league.archive[i]))throw Error('Divergência na temporada '+(i+1));
   }
   const [cur,prev]=await savePair();
   if(prev.pages.some(part=>part.some(Boolean)))throw Error('Blocos duplicados na reversão');
   if(prev.updatedAt!==2)throw Error('Versão de retorno ausente');
   return {seasons,results:seasons*1520,bytes:saveBytes(cur),backup:saveBytes(prev)};
  },{code,seasons});
  console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

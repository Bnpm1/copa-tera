// Start vite preview --host 127.0.0.1 --port 5191 after building.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(5000);
  await p.goto('http://127.0.0.1:5191/');
  await p.getByRole('button',{name:'Amistoso',exact:true}).first().click();
  const choices=p.locator('.friendly-choice select');
  await choices.last().selectOption('REU');
  const roofs=new Set();
  for(const [id,name,stand] of [
   ['MBJ','Arena Chapa Quente','Bonde da Chapa'],
   ['XPP','Estádio Olho do Dragão','Dragões Azuis'],
   ['IJU','Fortaleza Rubra','Legião Rubra'],
   ['GDF','Caldeirão Esmeralda','Inferno Verde']
  ]){
   await choices.first().selectOption(id);
   const ground=p.locator('.home-ground').first();
   assert.equal(await ground.locator('h3').textContent(),name);
   assert.ok((await ground.innerText()).includes(stand));
   roofs.add(await ground.locator('g path').first().getAttribute('d'));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   console.log(id,name,stand);
  }
  assert.equal(roofs.size,4);
  for(const file of ['pitch','atmosphere']){
   const code=require('node:fs').readFileSync(require.resolve('../tv/public/'+file+'.js'),'utf8');
   await p.addScriptTag({type:'module',content:code+(file==='pitch'?'\nwindow.kitTest={shirtDesign,matchKits}':'\nwindow.beatTest=supportBeat')});
  }
  await p.waitForFunction(()=>window.kitTest&&window.beatTest);
  const results=await p.evaluate(async()=>{
   const {shirtDesign,matchKits}=window.kitTest;
   const results=[];
   for(const id of ['MBJ','XPP','IJU','GDF']){
    const ctx=new OfflineAudioContext(1,88200,44100);
    window.beatTest(ctx,ctx.destination,id);
    const wave=(await ctx.startRendering()).getChannelData(0);
    results.push([shirtDesign({id}).pattern,shirtDesign({id},true).tint,wave.reduce((s,x)=>s+x*x,0)]);
   }
   const [home,away]=matchKits([{id:'KMK'},{id:'XPP',color:'#119ce4',bg:'#061632'}]);
   return {results,distinct:home.tint!==away.tint&&away.tint==='#061632'};
  });
  assert.ok(results.distinct);
  for(const i of [0,1,2])assert.equal(new Set(results.results.map(row=>row[i])).size,4);
  assert.ok(results.results.every(row=>row[2]>0));
  console.log('Uniformes e batidas OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()

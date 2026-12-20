// Reuse the component fixtures and overflow thresholds from review.mjs.
// Only geometry is measured here. Frame times are a separate experiment.
import fs from 'node:fs'
const source=fs.readFileSync(new URL('review.mjs',import.meta.url),'utf8')
const hook='const measure=async (i,fn)=>{'
const cut=source.indexOf(" if(!process.env.PC_VIEW&&[5,10].includes(i))")
const end=source.indexOf("await page.route(url+'tv/public/index.html'")
if(cut<0||end<0||!source.includes(hook))throw Error('Fixture mudou')
const generated=(source.slice(0,cut)+'}\n'+source.slice(end))
 .replace('await page.goto(initial)','page.setDefaultTimeout(180000);await page.goto(initial)').replace('timeout:40000','timeout:180000')
 .replace(hook,hook+`
 const cases=[[1366,768],[360,800],[390,844],[911,512],[1024,768],[1093,614],[1280,720],[1280,800],[1440,900],[1536,864],[1920,1080]]
 await page.setViewportSize({width:1366,height:768})
 await page.evaluate(async({i,src})=>{await eval(src)(i)},{i,src:'('+fn+')'})
 if(i===0)await page.waitForFunction(()=>document.querySelector("button")&&!document.body.innerText.includes("Carregando competições"),null,{timeout:180000})
 for(const [width,height] of cases){
 await page.setViewportSize({width,height})
 `)
 .replace(' await eval(src)(i)\n','\n')
 .replace('for(let j=0;j<7;j++)ts.push(await raf())','')
 .replace('rows.push(result);console.log',`result.size=width+'x'+height
 fs.appendFileSync(out+'geometria.jsonl',JSON.stringify(result)+'\\n')
 rows.push(result);console.log`)
 .replace('for(let i=0;i<40;i++){','}\nfor(let i=0;i<40;i++){')
 .replace('rows.length!==55','rows.length!==605')
const path=new URL('.matriz-'+process.pid+'.mjs',import.meta.url)
try{
 fs.writeFileSync(path,generated,{flag:'wx'})
 await import(path)
}finally{fs.rmSync(path,{force:true})}

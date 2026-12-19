// Linux only. Sample the relay process, independently of the simulated clients.
import fs from 'node:fs'
const source=fs.readFileSync(new URL('../../tv/timeline.test.js',import.meta.url),'utf8')
const at=source.indexOf(' for(let sequence=0;')
if(at<0)throw Error('Laço do teste de retransmissão ausente')
const file=new URL('../../tv/.memory-'+process.pid+'.mjs',import.meta.url)
const code=source.replace('  const match=1+Math.floor(sequence/300)',`  if(sequence%300===0){
   const rssKiB=Number(readFileSync('/proc/'+server.pid+'/status','utf8').match(/VmRSS:\\s+(\\d+)/)[1])
   console.log(JSON.stringify({sequence,rssKiB}))
  }
  const match=1+Math.floor(sequence/300)`)
if(source===code)throw Error('Falha na coleta')
try{
 fs.writeFileSync(file,"import {readFileSync} from 'node:fs'\n"+code,{flag:'wx'})
 await import(file)
}finally{fs.rmSync(file,{force:true})}

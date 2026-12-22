// Generate the test packets first with PC_PACKETS=... PC_VIEW=1280x720 node scripts/pc/review.mjs chromium
import {webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const WS=createRequire(new URL('../../tv/package.json',import.meta.url))('ws')
const [cup,,,live]=JSON.parse(readFileSync(process.env.PC_PACKETS,'utf8'))
const port=8997,origin='http://127.0.0.1:'+port
const relay=spawn(process.execPath,['server.js'],{cwd:new URL('../../tv/',import.meta.url),env:{...process.env,PORT:port,LOCAL_TEST:1}})
let browser,host
try{
 await once(relay.stdout,'data')
 host=new WS('ws://127.0.0.1:'+port+'/live',{origin})
 await once(host,'open')
 const send=o=>host.send(JSON.stringify(o))
 send({type:'host',secret:randomBytes(32).toString('hex')})
 const {id}=JSON.parse((await once(host,'message'))[0])
 send(cup)
 const info={...live,paused:false}
 send(info)
 const xy=live.teams.flatMap((t,i)=>t.players.map((p,j)=>[i?910-j*38:90+j*38,60+j*41])).flat()
 const frame=(seq,replay=true)=>send({type:'frame',match:info.match,half:1,seq,clock:'04:15',action:'Amostra '+seq,ball:[460+seq,264],owner:9,xy,replay})
 frame(40)
 browser=await webkit.launch({executablePath:process.env.WEBKIT_PATH})
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.connections=[]
  const Native=window.WebSocket
  window.WebSocket=class extends Native{constructor(...args){super(...args);connections.push(this)}}
  const draw=CanvasRenderingContext2D.prototype.drawImage
  window.draws=0
  CanvasRenderingContext2D.prototype.drawImage=function(...args){if(this.canvas.closest('#screen'))draws++;return draw.apply(this,args)}
 })
 await p.goto(origin+'/#'+id)
 await p.locator('#nick').fill('TesteWebkit');await p.locator('#password').fill('segredo1')
 await p.locator('#join button[value=create]').click()
 const check=n=>p.waitForFunction(n=>document.querySelector('#action')?.textContent==='Amostra '+n,n)
 await check(40)
 // Omit one of every three replay frames and vary the inter-arrival interval.
 for(let seq=41;seq<=100;seq++){
  if(seq%3!==0)frame(seq)
  await new Promise(resolve=>setTimeout(resolve,seq%8===0?105:32))
 }
 await check(100)
 await p.waitForFunction(()=>document.querySelector('#phase').textContent==='Replay')
 await p.evaluate(()=>connections.at(-1).close())
 await p.waitForFunction(()=>connections.length>=2&&connections.at(-1).readyState===1)
 frame(109);await check(109)
 await p.waitForFunction(()=>document.querySelector('#phase').textContent==='Replay'&&draws>0)
 await p.evaluate(()=>window.draws=0)
 frame(113,false);frame(108);await check(113)
 await p.waitForFunction(()=>draws>0&&document.querySelector('#phase').textContent!=='Replay')
 info.match='segunda';send(info);frame(1,false);await check(1)
 await p.reload();await check(1)
 assert.equal(await p.locator('#nick').inputValue(),'TesteWebkit')
 assert.deepEqual(errors,[])
 console.log(browser.version(),'replay, reconexão, descarte, retomada, nova partida e login OK')
}finally{host?.terminate();relay.kill();await browser?.close()}

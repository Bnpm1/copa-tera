// Run against a clean checkout of 97b596e (argument 1), or current sources.
// The V2 observer only labels the origin of a goal. It never draws randomness.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {fixture} from './fixtures.mjs'
import assert from 'node:assert/strict'
const [root='.',size='200',start='0',step='1']=process.argv.slice(2)
const url=pathToFileURL(root+'/lab/continuous.mjs')
let src=readFileSync(url,'utf8')
if(!src.includes('shotKind')){
 src=src.replace('function award(p){','let kind;function award(p){')
 .replace("emit('goal',p)","emit('goal',p);events.at(-1).shotKind=kind")
 .replace('const shot=!receiver',`const shot=!receiver
 if(shot)kind=header?'header':events.at(-1)?.type==='freeKick'&&events.at(-1).tick===tick?'direct':depth(p.side,p.x)>=88.5&&Math.abs(p.y-34)<=20.16?'inside':'outside'`)
 .replace('if(kick.success)award(p)',"if(kick.success){kind='penalty';award(p)}")
}
src=src.replace(/from '([^']+)'/g,(_,path)=>"from '"+new URL(path,url)+"'")
const {play}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
for(let i=+start;i<+size;i+=+step){
 const n=1008+Math.floor(i/2)*10+i%2
 const {teams,side}=fixture(n)
 const seed='copa-compare-v3-'+i
 const {score,events,stoppages}=play(...teams,seed)
 const out={i,n,seed,boost:i%2,fav:score[side],dog:score[1-side],first:stoppages[0].minutes,last:stoppages[1].minutes}
 const add=k=>out[k]=(out[k]||0)+1
 const gone=new Set()
 for(const e of events){
  assert.ok(!gone.has(e.player)&&Number.isFinite(e.x+e.y+e.z))
  if(e.type==='red')gone.add(e.player)
  add(e.type)
  if(e.type==='red')add(e.secondYellow?'second':'directRed')
  if(e.type==='goal'){assert.ok(e.shotKind);add('goal_'+e.shotKind)}
  if(e.type==='cross'&&e.style==='em movimento')add('openCross')
  if(e.type==='goal'&&e.style==='cobertura')add('chipGoal')
  if(e.type==='freeKick'&&e.direct)add('directAttempt')
  if(e.style)add('style_'+e.style)
 }
 assert.equal(out.goal||0,score[0]+score[1])
 console.log(JSON.stringify(out))
}

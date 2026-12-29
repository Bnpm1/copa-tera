// Headless adapter. Reuses the real live planner and trajectory compiler.
import {readFileSync} from 'node:fs'
import * as rules from '../src/match-rules.js'
import * as extraTime from '../src/extra-time.js'
import {engineMath,randomStream,withStream} from '../src/engine-random.js'
import {createRadarStream} from '../src/radar-worker.js'
const appSource=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
 const s=appSource,cut=(a,b)=>{const x=s.indexOf(a),y=s.indexOf(b,x+1);if(x<0||y<0)throw Error(a);return s.slice(x,y);},line=p=>s.split("\n").find(l=>l.startsWith(p));
 const source=cut("const GROUNDS=","const Stadium=")+["const SECTOR=","const AURAS=","const clamp=","const uid=","const pick=","const shuffle=","const weighted="].map(line).join("\n")+"\n"+cut("const DETAIL_GROUPS=","function athlete(")+line("function athlete(")+"\n"+cut("const TACTICS=","const classic=")+line("function fieldPositions(")+"\n"+cut("function shootout(","function simulate(")+cut("function simulate(","\nfunction ")+"\n"+["const screenPos=","const LIVE_PHASE_MS=","const radarDistance=","const radarFoot=","const attackDepth="].map(line).join("\n")+"\n"+cut("const lerpRadar=","function LivePitch(")+"\n"+cut("function liveWindow(","export function planLiveMatch")+"\n"+cut("function studioFrame(","// The blurred sticky");

const scope={...rules,...extraTime,defensiveScale:rules.defensiveAI,inPenaltyArea:rules.isPenaltyArea,
 Math:engineMath,randomStream,withStream,createRadarStream}
export const current=Function(...Object.keys(scope),source+'\n'+cut("function growthFactor(","function missingTitles(")+'\n'+cut("const FICTIONAL_ALIASES=","// Reuse the same ten-game pages")+
 '\nreturn {championshipBoost,ability,athlete,TACTICS,passError,duelChance,simulate,radarPlanner,liveWindow,develop,sampleRadar}')(...Object.values(scope))
export function play(a,b,seed){
 const radar=current.radarPlanner(a,b,true,createRadarStream)
 const result=current.simulate(a,b,{id:seed,draw:true,seed,radar})
 radar.finish(result.penalties)
 return result
}

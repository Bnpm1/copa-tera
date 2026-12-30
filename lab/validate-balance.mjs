import {play} from './continuous.mjs'
import {fixture} from './fixtures.mjs'
const [prefix='equilibrio',size=1000,first=0,step=1]=process.argv.slice(2)
for(let i=+first;i<+size;i+=+step){
 const {teams,side}=fixture(1009+i*10)
 const {events,score}=play(...teams,prefix+'-'+i)
 const count=(type,second=false)=>events.filter(e=>e.type===type&&!!e.secondYellow===second).length
 console.log([i,score[side],score[1-side],count('yellow'),count('red'),count('red',true),count('foul')].join(','))
}

import {play} from './continuous.mjs'
import {fixture} from './fixtures.mjs'
const [prefix='validation',size='1000',start='0',stride='1']=process.argv.slice(2)
for(let i=+start;i<+size;i+=+stride){
 const {teams,side}=fixture(1009+i*10)
 const {score,stoppages,events}=play(...teams,prefix+'-'+i)
 console.log(JSON.stringify({i,fav:score[side],dog:score[1-side],added:stoppages.map(s=>s.minutes),lost:stoppages.map(s=>s.lost),red:events.filter(e=>e.type==='red').length}))
}

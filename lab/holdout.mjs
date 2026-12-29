import {play} from './continuous.mjs'
import {fixture} from './fixtures.mjs'
let counts=[0,0,0]
for(let i=0;i<200;i++){
 const {teams,side}=fixture(1009+i*10)
 const {score}=play(...teams,'holdout-'+i)
 counts[1+Math.sign(score[side]-score[1-side])]++
}
console.log({derrotas:counts[0],empates:counts[1],vitorias:counts[2]})

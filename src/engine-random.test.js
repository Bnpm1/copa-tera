import test from 'node:test'
import assert from 'node:assert/strict'
import {engineMath,randomStream,withStream} from './engine-random.js'
test('duas partidas intercaladas não contaminam a outra nem o navegador',()=>{
 const a=randomStream('a'),b=randomStream('b'),native=Math.random
 const first=withStream(a,()=>engineMath.random())
 assert.throws(()=>withStream(b,()=>{engineMath.random();throw Error('stop')}))
 const second=withStream(a,()=>engineMath.random())
 const repeat=randomStream('a')
 assert.deepEqual([first,second],[repeat(),repeat()])
 assert.notEqual(first,randomStream('b')())
 assert.equal(engineMath.random,native)
 assert.equal(Math.random,native)
})

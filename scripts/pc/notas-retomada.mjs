import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await b.newPage({viewport:{width:360,height:800}})
 await p.setContent(fs.readFileSync('retomada/notas.html','utf8'))
 const count=()=>p.locator('tbody tr:visible').count()
 assert.equal(await count(),76)
 await p.locator('#area').selectOption('TV')
 assert.equal(await count(),15)
 await p.locator('#term').fill('final e taca')
 assert.equal(await count(),1)
 console.log('76 linhas, 15 da TV, filtro por taça sem acento OK')
}finally{await b.close()}

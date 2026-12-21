// Requires local history and a disposable Chromium profile. No Firebase requests.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
const codec = source => {
  const start = source.indexOf('const blocks=new WeakMap')
  const end = source.indexOf('function unpackLocal', start)
  assert(start>0 && end>start)
  return source.slice(start,end)
}
const prior = codec(execFileSync('git',['show','5cedfd6:src/App.jsx'],{encoding:'utf8',maxBuffer:16000000}))
const current = codec(readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage()
  await page.route('http://localhost/**', route=>route.fulfill({contentType:'text/html',body:'<html></html>'}))
  await page.goto('http://localhost/')
  const sizes=await page.evaluate(async ([before,after])=>{
    const lib = src => Function("const LOCAL='compat-test',DIVS=['A','B','C','D'],migrateRatings=d=>d;"+src+
      ';return {packSave,unpackSave,persist,readSave,savePair}')()
    const old=lib(before), next=lib(after)
    const rows = n=>Array.from({length:n},(_,i)=>({id:i,result:{events:[{name:'João '+i}],stats:[{id:'p',g:i%3}]}}))
    const fixtures=Object.fromEntries(['A','B','C','D'].map(d=>[d,{games:rows(21)}]))
    const archive=[1,79,80,81,1520].map((n,i)=>({season:i+1,matches:rows(n)}))
    const data={edition:5,updatedAt:1,league:{fixtures,archive,season:6}}
    const same=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Cópia divergente')}
    await old.persist(data)
    const decoded=await next.readSave()
    same(decoded,data)
    const revised={...decoded,edition:6,updatedAt:1800001}
    await next.persist(revised)
    same(await next.readSave('backup'),data)
    same(await next.readSave('checkpoint0'),data)
    same(await old.readSave(),revised)
    const updated={...await next.readSave(),updatedAt:1800010,edition:7}
    await next.persist(updated)
    same(await next.readSave('backup'),revised)
    same(await old.readSave('backup'),revised)
    same(await old.readSave(),updated)
    const [saved,backup]=await next.savePair()
    if (!backup.pages[8].every(x=>x===null)) throw Error('Blocos idênticos duplicados')
    return saved.pages.map(p=>p.length)
  },[prior,current])
  assert.deepEqual(sizes,[3,3,3,3,1,1,1,2,19])
  console.log('5cedfd6 e versão atual · leitura nos dois sentidos, backup, checkpoint e blocos compartilhados OK')
} finally {await browser.close()}

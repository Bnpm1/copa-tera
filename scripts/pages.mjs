import {cpSync, readFileSync, writeFileSync} from 'node:fs'
const edge=process.env.VITE_EDGE==='1'
const api=edge?'/api':'/'
const routes=JSON.stringify({version:1,include:['/*'],exclude:[]})
writeFileSync('dist/_routes.json',routes)
cpSync('tv/public','dist/tv',{recursive:true,filter:path=>!path.endsWith('.test.js')})
const html=readFileSync('tv/public/index.html','utf8')
writeFileSync('dist/tv/index.html',html.replace('<head>',`<head><meta name="tera-api" content="${api}">`).replaceAll('href="/','href="/tv/').replaceAll('src="/','src="/tv/'))
writeFileSync('dist/_headers',`/*
  Cache-Control: private, no-store
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/tv/*
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; connect-src 'self' wss://copa-tera.pages.dev wss://projeto-faculdade.pages.dev ${edge?'wss://*.copa-tera.pages.dev':''}; frame-ancestors 'none'; object-src 'none'; base-uri 'none'
`)

// Deploy this separate directory with its own Functions, never the admin bundle.
if(!edge){
 const path='dist-viewer'
 cpSync('dist/tv',path+'/public',{recursive:true})
 writeFileSync(path+'/public/index.html',html.replace('<head>','<head><meta name="tera-api" content="/">'))
 writeFileSync(path+'/public/_headers',`/*
  Cache-Control: private, no-store
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; connect-src 'self' wss://projeto-faculdade2.pages.dev; frame-ancestors 'none'; object-src 'none'; base-uri 'none'
`)
 writeFileSync(path+'/public/_routes.json',routes)
 cpSync('functions/_middleware.js',path+'/functions/_middleware.js')
 cpSync('tv/portal.js',path+'/tv/portal.js')
 cpSync('functions/live.js',path+'/functions/live.js')
 cpSync('functions/club/photo',path+'/functions/club/photo',{recursive:true})
}

if(edge){
 cpSync('tv/cloud/pages.js','dist/_worker.js/cloud/pages.js')
 cpSync('tv/portal.js','dist/_worker.js/portal.js')
 writeFileSync('dist/_worker.js/index.js',"export {default} from './cloud/pages.js'\n")
}

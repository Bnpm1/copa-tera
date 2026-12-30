import {cpSync, readFileSync, writeFileSync} from 'node:fs'
const edge=process.env.VITE_EDGE==='1'
const api=edge?'/api':'/'
if(!edge)writeFileSync("dist/_routes.json",JSON.stringify({version:1,include:["/live","/club/action","/club/photo/*","/club/config"],exclude:[]}))
cpSync('tv/public','dist/tv',{recursive:true,filter:path=>!path.endsWith('.test.js')})
const html=readFileSync('tv/public/index.html','utf8')
writeFileSync('dist/tv/index.html',html.replace('<head>',`<head><meta name="tera-api" content="${api}">`).replaceAll('href="/','href="/tv/').replaceAll('src="/','src="/tv/'))
writeFileSync('dist/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/tv/*
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; connect-src 'self' wss://copa-tera.pages.dev wss://projeto-faculdade.pages.dev ${edge?'wss://*.copa-tera.pages.dev':''}; frame-ancestors 'none'; object-src 'none'; base-uri 'none'
  Cache-Control: public, max-age=0, must-revalidate
`)

// Deploy this separate directory with its own Functions, never the admin bundle.
if(!edge){
 const path='dist-viewer'
 cpSync('dist/tv',path+'/public',{recursive:true})
 writeFileSync(path+'/public/index.html',html.replace('<head>','<head><meta name="tera-api" content="/">'))
 writeFileSync(path+'/public/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; connect-src 'self' wss://projeto-faculdade2.pages.dev; frame-ancestors 'none'; object-src 'none'; base-uri 'none'
  Cache-Control: public, max-age=0, must-revalidate
`)
 writeFileSync(path+'/public/_routes.json',JSON.stringify({version:1,include:['/live','/club/photo/*'],exclude:[]}))
 cpSync('functions/live.js',path+'/functions/live.js')
 cpSync('functions/club/photo',path+'/functions/club/photo',{recursive:true})
}

if(edge){
 cpSync('tv/cloud/pages.js','dist/_worker.js')
 writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
}

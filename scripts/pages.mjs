import {cpSync, readFileSync, writeFileSync} from 'node:fs'
const api='https://tera-tv-tfy4.onrender.com'
writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/live'],exclude:[]}))
cpSync('tv/public','dist/tv',{recursive:true,filter:path=>!path.endsWith('.test.js')})
const html=readFileSync('tv/public/index.html','utf8')
writeFileSync('dist/tv/index.html',html.replace('<head>',`<head><meta name="tera-api" content="${api}">`).replaceAll('href="/','href="/tv/').replaceAll('src="/','src="/tv/'))
writeFileSync('dist/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/tv/*
  Content-Security-Policy: default-src 'self'; img-src 'self' data: ${api}; connect-src 'self' wss://copa-tera.pages.dev ${api.replace('https:', 'wss:')}; frame-ancestors 'none'; object-src 'none'; base-uri 'none'
  Cache-Control: public, max-age=0, must-revalidate
`)

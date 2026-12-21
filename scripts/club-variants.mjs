// Local fixtures only. One roster across three fragments for a single optional preview.
import { chromium } from 'playwright'
import { TACTICS } from '../tv/club/model.js'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const names = ['Alfa do Vale','Beto Lunar','Ciro Dourado','Duna Norte','Eco da Serra','Favo Azul',
    'Giro Solar','Hera Verde','Íris do Sul','Jade Celeste','Kiko Nuvem']
  const page = await b.newPage({viewport:{width:480,height:400}})
  const rowsFull=names.map((name,i)=>[name,TACTICS['4-3-3'][i][0],i===10?'?':70+i,i===9?'—':60+i,i===10?'?':80-i])
  await page.setContent(`<style>body{margin:0;background:#101629;color:#def;font:18px serif}table{width:100%;text-align:left}td,th{padding:7px}tr:nth-child(odd){background:#204051}th{color:#fcd588}</style>
    <table><caption>4-3-3 · Seleção fictícia</caption><tr><th>Pos</th><th>Nome</th><th>SPD</th><th>ACC</th><th>OVR</th></tr>
    ${rowsFull.map(row=>'<tr>'+[1,0,4,3,2].map(i=>'<td>'+row[i]+'</td>').join('')+'</tr>').join('')}</table>`)
  await page.locator('table').screenshot({path:'avaliacao-teraclub/precisao/colunas.png'})
  for (const [index, start] of [0,4,8].entries()) {
    const rows = names.slice(start,start+4).map((name,j)=>{
      const i=start+j
      const values=[name,TACTICS['4-3-3'][i][0],i===10?'?':70+i,i===9?'—':60+i,i===10?'?':80-i]
      return '<tr>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
    })
    await page.setContent(`<style>body{margin:0}table{background:${['#102743','#fff','#193333'][index]};color:${index===1?'#172747':'white'};width:100%;font:16px sans-serif}td,th{padding:6px;text-align:left;border-bottom:1px solid #789}</style>
    <table><tr><th colspan=5>Equipe fictícia · 4-3-3 · Titulares</th></tr><tr><th>Nome</th><th>Pos</th><th>OVR</th><th>ACC</th><th>SPD</th></tr>${rows.join('')}</table>`)
    await page.locator('table').screenshot({path:'avaliacao-teraclub/precisao/compacto'+index+'.jpg',quality:[34,42,30][index]})
  }
} finally { await b.close() }

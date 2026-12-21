// Two synthetic test tables. Reuse the --fragments ground truth, never an official roster.
import { chromium } from 'playwright'
import { TACTICS } from '../tv/club/model.js'
const names=['Alfa do Vale','Beto Lunar','Ciro Dourado','Duna Norte','Eco da Serra','Favo Azul',
  'Giro Solar','Hera Verde','Íris do Sul','Jade Celeste','Kiko Nuvem']
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const page=await b.newPage({viewport:{width:620,height:750}})
  for (const variant of ['vazios','invertida']) {
    const dark=variant==='invertida'
    const columns=dark?['ACC','Nome','OVR','Pos','SPD']:['Pos','Nome','ACC','SPD','OVR']
    const rows=names.map((name,i)=>({Nome:name,Pos:TACTICS['4-3-3'][i][0],ACC:i===9?'':60+i,SPD:i===10?'?':80-i,OVR:i===10?'':70+i}))
    if (dark) rows.reverse()
    await page.setContent(`<style>body{margin:0}table{background:${dark?'#102143':'#f8fbff'};color:${dark?'white':'#102143'};width:100%;border-collapse:collapse;text-align:left;font:20px sans-serif}
    tr:nth-child(even){background:#3ca68d22}td,th{padding:11px}th{font-weight:bold}</style>
    <table><tr><th colspan=5>Seleção fictícia · 4-3-3</th></tr><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr>
    ${rows.map(row=>'<tr>'+columns.map(c=>'<td>'+row[c]+'</td>').join('')+'</tr>').join('')}</table>`)
    await page.locator('table').screenshot({path:'avaliacao-teraclub/conferencia/'+variant+'.jpg',quality:dark?38:92})
  }
} finally {await b.close()}

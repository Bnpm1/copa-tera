from pathlib import Path
import json,html,statistics,csv,re
root=Path('retorno')
base=Path('impulso/notas.md').read_text()
lines=[l.strip('|').split('|') for l in base.splitlines() if l.startswith('|')]
ia=lines[2:23]
screens=lines[-55:]
assert len(ia)==21 and ia[0][0]=='Escolha de passe'
matrix=json.loads((root/'matriz/chromium.json').read_text())
assert len(matrix)==605 and len({r['size'] for r in matrix})==11
def num(a):return float(a.split(' → ')[-1].replace(',','.'))
def fmt(a,n=2):return f'{a:.{n}f}'.replace('.',',')
notes=(root/'telas.txt').read_text().splitlines()
assert len(notes)==55
ui=[]
for i,(index,group,name,v,r,g,_,evidence,limit) in enumerate(screens):
 assert int(index)==i
 rows=[x for x in matrix if x['i']==i]
 assert len({x['size'] for x in rows})==11
 ok=sum(not (x['overflow'] or x['clipped']) and bool(x['text'].strip()) and 'Carregando competições' not in x['text'] for x in rows)
 changes,todo=notes[i].split(' / ')
 count=[x['buttons'] for x in rows]
 measured=f'{ok}/11 · {min(count)}–{max(count)} botões na página · '
 ui.append([index,group,name,*[fmt(num(s))+' → '+fmt(num(s)) for s in [v,r,g]],'0 / 0 / 0',measured+changes,todo])
ai_notes=(root/'criterios.txt').read_text().splitlines()
assert len(ai_notes)==21
ai=[[row[0],row[2],row[2],'0,00',*note.split(' / ')] for row,note in zip(ia,ai_notes)]
assert all(len(r)==6 for r in ai)
tables=[('21 critérios de IA',['Critério','Anterior','Atual','Δ','Evidência','Para chegar a 10'],ai),('55 telas',['ID','Área','Tela','Visual','Responsividade','Geral','Δ V/R/G','Evidência','Para chegar a 10'],ui)]
intro='As notas são avaliações editoriais provisórias. As colunas de tela mostram anterior → atual. O teste de 11 tamanhos mede conteúdo, largura e cortes de botões. Ele não avalia beleza, fluidez ou navegação completa em cada tamanho. As notas de referência vêm de Impulso e continuam provisórias. A geometria é desta versão. A contagem de botões inclui controles da página inteira. As observações de implementação não equivalem à execução de cada interação em todas as larguras. Os ganhos medidos e os problemas pendentes aparecem separadamente. Geral segue a avaliação original de cada tela.'
means=[statistics.mean(num(row[2]) for row in ia)]+[statistics.mean(num(row[i]) for row in screens) for i in (3,4,5)]
intro+=' Médias das linhas em IA, visual, responsividade e geral de telas, respectivamente, '+', '.join(fmt(m,3) for m in means)+'.'
print(intro)
page='''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FutTera · Notas</title><style>
body{font:16px/1.55 system-ui;margin:auto;padding:4vw;background:#0b1724;color:#f2f7fc}h1{font-size:clamp(29px,4vw,68px);letter-spacing:-.05em;margin:0}h2,b{color:#62ebc0}p{max-width:86ch;color:#ccd8ea}input,select,button{font:inherit;padding:.55em;border-radius:8px;border:1px solid #748998;background:#13283c;color:white;max-width:95%;margin:4px}section{overflow:auto;max-height:72vh;border-radius:12px}table{border-spacing:0;width:100%;font-size:14px}td,th{padding:12px;text-align:left;border-bottom:1px solid #314256}th{position:sticky;top:0;background:#24516a}td{white-space:nowrap}td:nth-last-child(-n+2){white-space:normal;min-width:205px}tr:nth-child(odd){background:#112234}tr:hover{background:#1d4152}td:nth-last-child(1){color:#ffd694}label{display:inline-block}</style>
<b>FUTTERA &nbsp; / &nbsp; RETORNO</b><h1>Notas e próximos passos</h1><p>'''+intro+'''</p><label>Buscar <input id="term" type="search" placeholder="Ex. goleiro ou replay"></label><label>Área <select id="area"><option value="">Todas</option><option>IA</option><option>FutTera</option><option>Copa</option><option>Liga</option><option>TV</option></select></label><label><input type="checkbox" id="low"> Nota abaixo de 9,60</label>'''
md=[intro]
for title,head,data in tables:
 md+=['','## '+title,'','|'+'|'.join(head)+'|','|'+'---|'*len(head)]
 page+='<h2>'+title+' <small aria-live="polite"></small></h2><section tabindex="0" aria-label="'+title+'"><table><thead><tr>'+''.join('<th>'+x+'</th>' for x in head)+'</tr></thead><tbody>'
 for row in data:
  md.append('|'+'|'.join(row)+'|')
  group='IA' if data is ai else row[1]
  score=num(row[2]) if data is ai else min(map(num,row[3:6]))
  page+=f'<tr data-area="{group}" data-min="{score}">'+''.join('<td>'+html.escape(x)+'</td>' for x in row)+'</tr>'
 page+='</tbody></table></section>'
page+='''<script>function norm(x){return x.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")}function filter(){for(const section of document.querySelectorAll("section")){let n=0;for(const r of section.querySelectorAll("tbody tr")){r.hidden=!!((area.value&&r.dataset.area!==area.value)||(low.checked&&+r.dataset.min>=9.6)||!norm(r.textContent).includes(norm(term.value)));if(!r.hidden)n++}section.previousElementSibling.querySelector("small").textContent=" · "+n+" visíveis"}}document.addEventListener("input",filter);filter()</script></html>'''
(root/'notas.html').write_text(page)
(root/'notas.md').write_text('\n'.join(md)+'\n')

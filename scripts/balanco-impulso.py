"""Execute após SERIE=impulso python scripts/resumo-defesa.py. Não altera o motor."""
import csv,json,statistics,re
from pathlib import Path
from collections import Counter
root=Path('impulso')
read=lambda name:(root/name).read_text()
load=lambda name:json.loads(read(name))
num=lambda x:float(x.replace(',','.'))
fmt=lambda v,n=2:f'{v:.{n}f}'.replace('.',',')
lines=[]
def table(header,rows):
 lines.extend(['','|'+'|'.join(header)+'|','|'+'---|'*len(header)])
 for row in rows:
  assert len(row)==len(header)
  lines.append('|'+'|'.join(map(str,row))+'|')
 lines.append('')
d=load('amostras.json')
assert not d['inconsistências']
a=d['amostras']
p=a['comparável']
lines+=['## Validação do motor','', 'Os números de chutes incluem pênaltis durante o jogo e excluem desempates. Um Brier menor indica menor erro quadrático das probabilidades.']
table(['Grupo','Jogos','Chutes','Gols','xG','xG − gols','Brier','Margem negativa','Corpo','Seguidas','Sobras ao ataque'],[[k,r['jogos'],n,g,fmt(x,3),fmt(x-g,3),fmt(b,6),r['intersecoes'],r['defesas'].get('corpo',0),r['seguidas'],'/'.join(map(str,r['rebotes']))]for k,r in a.items()for n,g,x,b in [r['chutes']]])
lines+=['### Finalizações por técnica','', 'Em cada grupo, gols / tentativas e xG. O Brier por técnica está em [amostras.json](impulso/amostras.json).']
table(['Técnica',*a],[[key,*[f'{g}/{n} · {fmt(x)}'for v in a.values()for n,g,x,b in [v['tecnica'][key]]]]for key in p['tecnica']])
lines+=['### Controle do xG','', 'Recalculei os mesmos chutes com o ajuste de Impulso removido. A inversão parte das probabilidades arredondadas, com erro residual de arredondamento. O experimento separa mudança de calibração de mudança no conjunto de oportunidades.']
import math
old=json.loads(Path('apoio/amostras.json').read_text())['amostras']['comparável']['tecnica']
out=[]
for k in a:
 scores=[]
 for row in csv.DictReader((root/'chutes.csv').open()):
  if row['grupo']!=k:continue
  n,g,x,_=old[row['técnica']]
  adjust=(g+20)*(n-x+20)/((x+20)*(n-g+20))
  new=float(row['xG'])
  orig=new/(new+adjust*(1-new))
  y=int(row['resultado']=='goal')
  scores.append((orig,new,(orig-y)**2,(new-y)**2))
 b,c,s,t=map(sum,zip(*scores))
 out.append([k,fmt(b),fmt(c),fmt(s/len(scores),6),fmt(t/len(scores),6),fmt((t-s)/len(scores),6)])
table(['Grupo','xG sem ajuste','xG ajustado','Brier sem ajuste','Brier ajustado','Δ Brier'],out)
lines+=['### Inferioridade numérica','', 'Distâncias médias em decímetros. Cada cenário tem o mesmo peso. Menor é melhor. Amostras de posição podem mudar quando muda a sequência dos lances.']
gaps=[]
for l in Path('AVALIACAO-APOIO.md').read_text().splitlines():
 if not re.match(r'^\|(723580|98193|121217)\|',l):continue
 seed,i,base,_,previous,_=l.strip('|').split('|')
 v=load('bloco-'+seed+'-'+i+'.txt')
 gaps.append((seed,i,v['n'],num(base),num(previous),v['gap']))
assert len(gaps)==18
avg=statistics.mean(g[-1]for g in gaps)
above=sum(g[-1]>g[3]for g in gaps)
table(['Semente','Cenário','Posições','Campo Vivo','Apoio','Impulso','Δ ante Apoio'],[[k,i,n,fmt(x),fmt(y),fmt(z),fmt(z-y)]for k,i,n,x,y,z in gaps])
extra=[load(f'expulsao-{i}.txt')['gap'] for i in range(6)]
lines+=['Média de '+fmt(avg)+' dm. '+str(above)+' de 18 casos acima de Campo Vivo. Com as expulsões de defensores, os seis resultados foram '+', '.join(map(fmt,extra))+' dm.']
pairs=[r for i in range(12)for r in load(f'corrida-{i}.txt')]
lines+=['','### Corridas falsas','',f'Em 12 pares houve {len(pairs)} situações comparáveis. Recepções com corrida e sem corrida, respectivamente, {sum(x[2] for x in pairs)} e {sum(x[3] for x in pairs)}. Espaço médio do parceiro de {fmt(statistics.mean(x[4] for x in pairs))} e {fmt(statistics.mean(x[5]for x in pairs))} dm. Só entram lances com correspondência do marcador e dos participantes até a primeira divergência.']
frozen={(r['key'],j['j']):j for r in map(json.loads,read('revisao-40.jsonl').splitlines())for j in r['shots']}
assert len(frozen)==40
counts=Counter(x['stop']for x in frozen.values())
lines+=['','### Revisão individual dos 40 gols de Apoio','',f"Com a trajetória antiga, houve {40-counts[None]} bloqueios calculados e {counts[None]} casos sem bloqueio. A coluna final mostra somente o contato na repetição. A experiência não recalcula o placar, os rebotes nem o restante do jogo. A margem é medida em dm, antes de qualquer bloqueio. Não confundir a ausência de bloqueio com a ausência de contato."]
cases=[]
for r in csv.DictReader(open('apoio/intersecoes.csv')):
 k=r['lote']+'-'+r['jogo']
 j=frozen[k,int(r['chute'])]
 assert abs(float(r['profundidade_dm'])+j['old'])<.00001
 cases.append([r['grupo'],r['semente'],r['jogo'],r['chute'],r['técnica'],fmt(j['old'],3),j['stop'] or 'sem bloqueio'])
table(['Grupo','Semente do lote','Jogo','Chute','Técnica','Margem original','Novo bloqueio'],cases)
(root/'balanco.md').write_text('\n'.join(lines)+'\n')
print(avg,above,counts,len(pairs))

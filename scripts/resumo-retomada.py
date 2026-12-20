"""Execute na raiz do projeto. Não mistura os três grupos nem os desempates."""
import csv,json,collections,math
from pathlib import Path
root=Path('retomada')
seeds=json.loads((root/'sementes.json').read_text())
def table(name,columns,rows):
 with (root/name).open('w',newline='') as f:
  w=csv.writer(f,lineterminator="\n");w.writerow(columns.split());w.writerows(rows)
def score(shots):
 if not shots:return [0,0,0,None]
 return [len(shots),sum(s['result']=='goal' for s in shots),round(sum(s['xg'] for s in shots),4),round(sum((s['xg']-(s['result']=='goal'))**2 for s in shots)/len(shots),6)]
buckets={};finals=[];games=[];errors=[]
for name,indices in [('comparável',range(12)),('independente',range(12,16)),('extra',range(16,20)),('inédita',range(20,24))]:
 sample=[]
 for i in indices:
  file=root/'lotes'/f'{i}.jsonl'
  if not file.exists():continue
  for n,line in enumerate(file.read_text().splitlines()):
   data=json.loads(line);v=data['item'];assert n==v['n'] and n<25
   if data['failures']:errors.append((i,n,data['failures']))
   sample.append(v)
   a=score(v['shots'])
   if a[1]!=sum(v['score']):errors.append((i,n,'placar',v['score'],a[1]))
   games.append([name,i,seeds[i]['seed'],n,seeds[i]['mode'],seeds[i]['stress'],*v['formations'],*v['score'],*a])
   for j,s in enumerate(v['shots']):
    wrist=s.get('wrist',{})
    finals.append([name,i,seeds[i]['seed'],n,j,s['kind'],s.get('range'),s.get('gap'),s['xg'],s['result'],int(s['followUp']),wrist.get('handMargin'),wrist.get('elapsed')])
 shots=[s for v in sample for s in v['shots']]
 stops=[s for v in sample for team in v['saves'] for s in team]
 second=[s for v in sample for s in v['rebounds'] if s['kind']=='save']
 decoys=[s for v in sample for s in v['decoys'] if s.get('peer')]
 penalties=[p for v in sample for p in v['penalties']]
 buckets[name]=dict(jogos=len(sample),chutes=score(shots),tecnica={k:score([s for s in shots if s['kind']==k]) for k in sorted({s['kind'] for s in shots})},
  defesas=collections.Counter(s['part'] for s in stops),contatos=sum(bool(s.get('surfaceContact')) for s in stops),
  seguidas=sum(s['chain']>1 for s in stops),rebotes=[sum(s['attack'] for s in second),len(second)],
  intersecoes=sum(s['result']=='goal' and s.get('wrist',{}).get('handMargin',1)<0 for s in shots),
  continuacoes=[sum(s['continuation'] for s in decoys),len(decoys)],desempates=collections.Counter(p[0] for p in penalties))
table('jogos.csv','grupo lote semente índice modo estresse formação1 formação2 placar1 placar2 chutes gols xG Brier',games)
table('chutes.csv','grupo lote semente índice chute técnica distância espaço xG resultado rebote margem_dm instante_ms',finals)
report={'amostras':buckets,'inconsistências':errors}
(root/'amostras.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for k,v in buckets.items():print(k,v['jogos'],v['chutes'],v['desempates'])
print('Anomalias',len(errors))
# The older 66 shots belong to another engine. Match all four keys against
# the actual 4803-shot baseline and do not impute hand height or velocity.
key=lambda r:tuple(r[k] for k in ('amostra','semente','jogo','chute'))
source=list(csv.DictReader(open('continuidade/chutes.csv')))
assert len(source)==4803
records={key(r):r for r in source if r['resultado']=='goal' and float(r['distancia_luvas_menos_raios_dm'] or 1)<0}
audit=[]
for row in csv.DictReader(open('campo-vivo/intersecoes-41.csv')):
 s=records.pop(key(row));margin=float(s['distancia_luvas_menos_raios_dm'])
 assert abs(float(row['margem_dm'])-margin)<.001 and row['técnica']==s['tipo']
 assert abs(float(row['ms'])-float(s['instante_ms']))<.1
 cause={'pen':'Leitura do lado e apoio','rasteira':'Janela baixa entre bota e palma','forte':'Velocidade normal na palma','peito':'Altura após amortecimento','coxa':'Saída após toque de coxa','colocada':'Desvio lateral e curvatura'}[s['tipo']]
 audit.append([*key(row),s['tipo'],s['xG'],s['instante_ms'],margin,row['classificação'],cause,'Verificar toque tangencial' if margin> -1 else 'Rever profundidade e vetor de saída'])
assert len(audit)==41 and not records
table('contatos-41.csv','grupo semente jogo chute técnica xG ms margem_dm classe investigar limite',audit)

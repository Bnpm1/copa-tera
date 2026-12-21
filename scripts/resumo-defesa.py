"""Execute na raiz do projeto. Não mistura os três grupos nem os desempates."""
import csv,json,collections,math
from pathlib import Path
import os
root=Path('retorno' if os.getenv('SERIE')=='retorno' else 'impulso' if os.getenv('SERIE')=='impulso' else 'apoio' if os.getenv('SERIE')=='apoio' else 'defesa')
seeds=json.loads((root/'sementes.json').read_text())
def table(name,columns,rows):
 with (root/name).open('w',newline='') as f:
  w=csv.writer(f,lineterminator="\n");w.writerow(columns.split());w.writerows(rows)
def score(shots):
 if not shots:return [0,0,0,None]
 return [len(shots),sum(s['result']=='goal' for s in shots),round(sum(s['xg'] for s in shots),4),round(sum((s['xg']-(s['result']=='goal'))**2 for s in shots)/len(shots),6)]
buckets={};finals=[];games=[];errors=[]
for name,indices in [('comparável',range(12)),('independente',range(12,16)),('inédita',range(16,20))]:
 sample=[]
 for i in indices:
  file=root/'lotes'/f'{i}.jsonl'
  assert len(file.read_text().splitlines())==25,file
  for n,line in enumerate(file.read_text().splitlines()):
   data=json.loads(line);v=data['item'];assert n==v['n'] and n<25
   if data['failures']:errors.append((i,n,data['failures']))
   sample.append(v)
   a=score(v['shots'])
   if a[1]!=sum(v['score']):errors.append((i,n,'placar',v['score'],a[1]))
   games.append([name,i,seeds[i]['seed'],n,seeds[i]['mode'],seeds[i]['stress'],*v['formations'],*v['score'],*a])
   for j,s in enumerate(v['shots']):
    wrist=s.get('wrist',{})
    impact=s.get('impact',{})
    finals.append([name,i,seeds[i]['seed'],n,j,s['kind'],s.get('range'),s.get('gap'),s['xg'],s['result'],int(s['followUp']),wrist.get('handMargin'),wrist.get('elapsed'),*[impact.get(k) for k in ('ux','uy','uz','reboundX','exitY','exitZ','turned')]])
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
table('chutes.csv','grupo lote semente índice chute técnica distância espaço xG resultado rebote margem_dm instante_ms ux uy uz vx_saida vy_saida vz_saida desviou',finals)
report={'amostras':buckets,'inconsistências':errors}
(root/'amostras.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for k,v in buckets.items():print(k,v['jogos'],v['chutes'],v['desempates'])
print('Anomalias',len(errors))
# A seed labels a fixture stream. Earlier decisions may shift all later RNG draws.
previous=list(csv.DictReader(open('retomada/chutes.csv')))
contacts=[]
for v in previous:
 if v['grupo'] not in ('comparável','independente') or v['resultado']!='goal' or float(v['margem_dm'] or 0)>=0:continue
 margin=float(v['margem_dm'])
 contacts.append([v[k] for k in ('grupo','lote','semente','índice','chute','técnica','margem_dm','instante_ms')]+['rasante' if margin> -1 else 'profundo','verificar entrada e impulso relativo' if margin< -1 else 'verificar ângulo de saída'])
assert len(contacts)==58
table('historico-58.csv','grupo lote semente jogo chute técnica margem_dm ms faixa inspeção',contacts)
assert len(games)==500 and not errors

# O instante da margem mínima pode diferir do primeiro impacto calculado.
with (root/'chutes.csv').open() as source:
 rows=[]
 for v in csv.DictReader(source):
  if v['resultado']!='goal' or float(v['margem_dm'] or 0)>=0:continue
  depth=-float(v['margem_dm'])
  status={'False':'sem inversão ou saída projetada','True':'rever decisão de gol','':'sem primeiro impacto registrado'}[v['desviou']]
  review='verificar fase de reação e parte ativa' if not v['desviou'] else ('rever compressão e instante de entrada' if depth>=1 else 'rever trajetória tangencial')
  rows.append([v[k] for k in ('grupo','lote','semente','índice','chute','técnica','instante_ms')]+[round(depth,5),status,review])
table('intersecoes.csv','grupo lote semente jogo chute técnica ms profundidade_dm primeiro_impacto inspeção',rows)

from pathlib import Path
import json,csv,statistics as st,re
p=Path('retorno')
def get(f):return json.loads((p/f).read_text())
def n(v,d=2):return f'{v:.{d}f}'.replace('.',',')
lines=['# Resultados de campo · Retorno','']
def table(header,rows):
 lines.extend(['|'+'|'.join(header)+'|','|'+'---|'*len(header)])
 lines.extend('|'+'|'.join(map(str,r))+'|' for r in rows)
 lines.append('')
report=get('amostras.json')
assert not report['inconsistências']
base=json.loads(Path('impulso/amostras.json').read_text())['amostras']
samples=report['amostras']
rows=[]
for name,a in samples.items():
 old=base[name]
 shots,goals,xg,brier=a['chutes']
 assert a['jogos']==(300 if name=='comparável' else 100)
 rows.append([name,a['jogos'],shots,goals,n(xg,3),n(xg-goals,3),n(old['chutes'][3],6),n(brier,6)])
table(['Grupo','Jogos','Chutes','Gols','xG','xG − gols','Brier Impulso','Brier Retorno'],rows)
lines+=['Menor Brier indica menor erro probabilístico. Os grupos inéditos das duas rodadas são diferentes. Não representam medidas pareadas. Nenhum pênalti de desempate entra na soma de gols em jogo.','']
table(['Grupo','Interseções','Mãos','Tronco','Pés','Consecutivas','Rebotes ao ataque'],[[name,a['intersecoes'],*[a['defesas'][k] for k in ('mãos','corpo','pés')],a['seguidas'],'/'.join(map(str,a['rebotes']))] for name,a in samples.items()])
lines+=['## Gols por tentativas e xG por técnica','']
def technique(a,k):
 c,g,x,_=a['tecnica'].get(k,[0,0,0,None])
 return f'{g}/{c} · {n(x)}'
table(['Técnica',*samples],[[k,*[technique(a,k) for a in samples.values()]] for k in sorted(set().union(*(a['tecnica'] for a in samples.values())))])
lines+=['## Inferioridade de 9 contra 11','']
gaps=[];bad=[]
for l in Path('impulso/balanco.md').read_text().splitlines():
 if not re.match(r'^\|(723580|98193|121217)\|',l):continue
 seed,i,_,cv,_,old,_=l.strip('|').split('|')
 trial=get(f'bloco-{seed}-{i}.txt')
 gap=trial['gap']
 if gap>float(cv.replace(',','.')):bad.append(seed+' / '+i)
 gaps.append([seed,i,trial['n'],cv,old,n(gap),n(gap-float(old.replace(',','.'))),n(gap-float(cv.replace(',','.')))])
assert len(gaps)==18
avg=st.mean(get(f'bloco-{s}-{i}.txt')['gap'] for s,i,*_ in gaps)
lines+=[f'Média de {n(avg)} dm. Menor é melhor. Acima de Campo Vivo em {len(bad)} casos ({", ".join(bad)}). As diferenças usam a referência publicada arredondada.','']
table(['Semente','Cenário','Posições','Campo Vivo','Impulso','Retorno','Δ Impulso','Δ Campo Vivo'],gaps)
lines+=['Com dois defensores expulsos, cenários 0 a 5 em decímetros, respectivamente, '+', '.join(n(get(f'expulsao-{i}.txt')['gap']) for i in range(6))+'.','']
pairs=[v for i in range(12) for v in get(f'corrida-{i}.txt')]
lines+=['## Doze pares com corrida falsa','',f'{len(pairs)} lances comparáveis, {sum(v[2] for v in pairs)} recepção com corrida e {sum(v[3] for v in pairs)} sem. Espaço médio do parceiro de {n(st.mean(v[4] for v in pairs))} dm com a corrida e {n(st.mean(v[5] for v in pairs))} dm sem. A recepção não demonstrou vantagem.','']
print(lines[-2],bad)
files=[get('progressivo.txt'),get('full.txt')]
assert all(not f['failures'] for f in files)
table(['Modo','Jogos','Maior passo a 1× em dm','Triangulações','Tabelas'],[[label,f['games'],n(f['maxPlayerStep1x'],4),f['Triangulação'],f.get('Tabela',0)] for label,f in zip(['Progressivo','Completo'],files)])
lines+=['## Gols com sobreposição medida','', 'A margem negativa não garante defesa. O log separa as trajetórias tangenciais e as que exigem revisão de compressão.','']
with (p/'intersecoes.csv').open() as csvfile:
 fields,*body=csv.reader(csvfile)
 assert len(body)==sum(a['intersecoes'] for a in samples.values())
 table(fields,body)
frozen={(r['key'],j['j']):j for r in map(json.loads,(p/'revisao-40.jsonl').read_text().splitlines()) for j in r['shots']}
with open('impulso/intersecoes.csv') as orig:
 cases=list(csv.DictReader(orig))
assert len(frozen)==len(cases)==40
details=[]
for row in cases:
 k=row['lote']+'-'+row['jogo']
 v=frozen[k,int(row['chute'])]
 assert v['kind']==row['técnica'] and abs(v['old']+float(row['profundidade_dm']))<.00001
 details.append([row['grupo'],row['semente'],row['jogo'],row['chute'],v['kind'],n(v['old'],4),n(v['margin'],4),v['stop'] or 'sem bloqueio'])
hits=sum(bool(v['stop']) for v in frozen.values())
lines+=['## Reprodução das trajetórias de Impulso','',f'Dos 40 lances antigos, {hits} geraram bloqueio no teste que manteve as posições originais. Os outros {40-hits} continuam sem bloqueio. A distância até a luva está em decímetros. Uma margem negativa sinaliza sobreposição. O teste verifica a identidade do chute, o gol e a leitura do punho antigos antes de aplicar a nova função de contato. Não estima o placar de partidas completas.','']
table(['Grupo','Semente','Jogo','Chute','Técnica','Margem antiga','Margem nova','Contato'],details)
(p/'balanco.md').write_text('\n'.join(lines))

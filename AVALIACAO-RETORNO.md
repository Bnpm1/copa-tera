# FutTera e Tera TV · Retorno

Base c638593. A rodada mantém a entrada de carreira privada. As alterações estão no FutTera, na camada de desenho compartilhada com a Tera TV e nos testes. Não há edição de TeraClub ou das regras de acesso.

[50 pedidos](retorno/pedidos.md) · [500 jogos e 9×11](retorno/balanco.md) · [Notas interativas](retorno/notas.html) · [Avaliações em texto](retorno/notas.md) · [Registro da rodada](retorno/REGISTRO-TECNICO.txt) · [Histórico](CONVERSA-COPA-TERA.txt)

## Entrada e dados privados

O navegador de testes anterior fazia uma requisição ao serviço de configuração na porta 8899 e esperava Jogadores imediatamente. O cliente atual depende de uma sessão e da escolha de carreira na primeira utilização. A configuração local é fornecida pelo Playwright somente para a URL de configuração. As contas são descartáveis e a leitura e escrita passam pelos emuladores de Auth e Firestore com as regras do repositório. O cadastro do membro inclui a data de ingresso. O teste aceita apenas a confirmação de criação esperada para 13 clubes. Nenhuma credencial de produção é necessária.

É possível reproduzir com Java 21, Firebase CLI 14 e Chromium. No diretório do projeto, iniciar em um terminal e executar os testes em outro.

```sh
firebase emulators:start --only auth,firestore --project demo-futtera
```

```sh
export CHROMIUM_PATH=/usr/bin/chromium
npm run build
node --test scripts/private-career.test.mjs
node scripts/pc/painel-indisponivel.mjs
node scripts/pc/producao.mjs
node scripts/pc/consultas.mjs
node scripts/pc/importacao-local.mjs
node scripts/pc/saidas-amistoso.mjs
node scripts/apos-amistoso.mjs
```

A substituição do endpoint de configuração limita o alcance da verificação. Ela não comprova disponibilidade do serviço real, credenciais reais ou funcionamento da infraestrutura externa. O aplicativo ainda precisa do serviço para uso local fora desses testes.

## Jogo

No movimento de inversão, o braço livre pode completar a extensão antes do fim da recuperação do quadril. A diferença depende do equilíbrio, agilidade, reflexo e fadiga. A compressão da luva também considera a fase de alcance e o equilíbrio. No ponto de desvio, o goleiro compara a chegada dos rivais e dos companheiros no primeiro contato, durante o rolamento e na posição final da sobra.

|Intervalo do ensaio|Após queda em Impulso|Após queda em Retorno|
|---|---:|---:|
|360 ms|10/12|12/12|
|620 ms|12/12|12/12|
|1050 ms|12/12|12/12|
|1750 ms|12/12|12/12|

[48 pares](retorno/pares.json). A amostra usa uma queda anterior, uma bola devolvida e quatro durações de voo do segundo chute. Esses tempos não medem o intervalo total entre duas ações naturais. As duas correções ocorreram na rasteira e na colocada para o lado da inversão. Não se infere o número de defesas consecutivas em jogos completos a partir desse exercício.

O segundo perseguidor agora escolhe o ombro de pressão conforme o lado da fuga e a distância até o receptor. Um lateral fecha com menos folga. O volante pode priorizar a devolução curta quando a linha tem espaço e o risco de perda é baixo. A disputa entre passe direto e triangulação mudou. A variante de referência continua disponível contra o commit original.

## Telas e transmissão

- As rotas de passe mostram até três opções no campo de visão. O risco considera o tempo para a bola percorrer a linha a 22 m/s e a possibilidade de um rival alcançar o corte após 180 ms. São hipóteses gráficas. Uma linha tracejada com X identifica o ponto vulnerável sem depender só da cor.
- A filtragem pela distância e pelo ângulo ocorre antes da busca de interceptadores. O desenho das passadas diferencia a perna interna e externa durante a curva.
- Rodadas e histórico permitem escolher o placar exato e acessar todos os jogos da faixa. A galeria de campeões também recebeu paginação. O ensaio de 15 jogos navegou por teclado até a terceira página, abriu o jogo 14 e trocou o placar para abrir o jogo 15.

[360 px](retorno/placares-360.png) · [1366 px](retorno/placares-1366.png) · [Teste do componente](retorno/placares.txt)

A [matriz](retorno/matriz/chromium.json) registrou conteúdo sem estouro horizontal ou botões cortados nas 605 combinações. Foi iniciada antes do último ajuste de paginação, validado separadamente. Não equivale a inspecionar manualmente as 605 telas ou exercitar todos os fluxos. As notas permanecem provisórias. Windows nativo e Safari físico não estavam disponíveis.

## Validação do pacote

[Build completo](retorno/build.txt) com seis repetições por confronto de formações. O arquivo principal passou de 255,40 para 256,07 kB e de 97,14 para 97,34 kB gzip. O pacote provisório usado na primeira passagem pela navegação tinha 255,46 kB. O build completo inclui a paginação. O aumento de 0,67 kB continua distante da meta de redução.

Os [cinco testes da carreira privada](retorno/carreira.txt) passaram. As primeiras tentativas de acesso revelaram a exigência de data de ingresso do membro e o descarte automático da confirmação no Playwright. Ambas foram corrigidas no ambiente de teste. O [painel indisponível](retorno/painel-integrado.txt) e as [consultas](retorno/consultas.txt) passaram com autenticação emulada. O [teste de produção sob carga](retorno/producao.txt) abriu a carreira e fez quatro ciclos pelos dez painéis, mas excedeu 30 segundos ao pular a partida. Na [nova execução com as simulações pausadas](retorno/producao-isolada.txt), o worker, a abertura e o placar final passaram sem aumentar o prazo. O heap medido após coleta nos quatro ciclos foi de 6737, 6861, 6912 e 6934 KiB. Essa execução com menos carga não exclui novos timeouts.

## Como reproduzir as outras medições

```sh
export CHROMIUM_PATH=/usr/bin/chromium
PC_OUT=retorno/matriz PC_PACKETS=/tmp/ft-packets node scripts/pc/matriz-virada.mjs chromium
node scripts/pc/placares-retorno.mjs
node scripts/pc/webkit-replay.mjs /tmp/ft-packets
PC_FPS=1 node scripts/pc/clock.mjs
PC_FPS=1 PC_REVERSE=1 node scripts/pc/clock.mjs
TEMPORADA_LOG=retorno/temporada-nova.jsonl node scripts/pc/temporada-cliente.mjs
node scripts/segunda-defesa.mjs
bash scripts/retorno-motor.sh
export SERIE=retorno
seq 0 19 | xargs -P 3 -n 1 node scripts/defesa.mjs
python scripts/resumo-defesa.py
node scripts/rever-retorno.mjs
python scripts/notas-retorno.py
```

A reprodução dos lotes com arquivos existentes ignora os completos e confere o prefixo dos incompletos. Usar uma nova pasta de evidências ao alterar o motor. Os lotes 0–11 usam a série comparável, 12–15 a independente e 16–19 quatro sementes reservadas antes da simulação. O replay antigo congela somente o lance, sem projetar o restante da partida.

## Importação, WebKit e progressivo

A [importação](retorno/importacao.txt) criou uma carreira a partir de um save local de teste de 13 clubes com um clube renomeado. O navegador recarregou a página, encontrou o nome no elenco privado e confirmou igualdade da cópia local antes e depois de recarregar.

No [WebKit 27.2](retorno/webkit-original.txt), houve desconexão durante replay aos 5901 ms, retomada com a mesma identidade e recebimento de relatório sem clipes aos 8338 ms e retorno à transmissão ao vivo aos 8758 ms. A abertura da página vazia levou 5945 ms antes de iniciar o teste. O limite original de 18 s do observador e o de 30 s da navegação foram mantidos na repetição. A [medição separada](retorno/webkit-reconexao.txt) também passou. Houve três tentativas anteriores com falha de tempo na abertura ou conexão, incluindo duas com a página previamente criada. As medições aprovadas usaram menos carga de simulação. O lançamento via Playwright usa PW_WEBKIT=1 quando o navegador está instalado, sem WK_SPLIT na medição original.

O [progressivo](retorno/progressivo.txt) de 9405824 terminou seis jogos em 574 janelas com zero falhas nas velocidades 0,5×, 1×, 2× e 4×. O maior passo a 1× ficou em 2,958 dm. Foram incluídos os índices 1 e 4.

## Fechamento da bateria

[Comparação por técnica, cenários 9×11 e interseções](retorno/balanco.md) · [500 jogos](retorno/jogos.csv) · [6054 finalizações](retorno/chutes.csv) · [Lotes](retorno/lotes) · [Posse após perda](retorno/transicoes.txt)

Os 20 lotes completaram 25 partidas cada e o auditor registrou zero inconsistências entre chutes, contatos de desempate e placares. A simulação usou o motor de 88640ae. A integração cbb9182 preservou uma alteração de outro colaborador em radar-worker.js que replaneja recuperações travadas depois de esgotar as tentativas originais. Os 500 jogos não foram repetidos depois dessa integração. As mudanças posteriores no pedido de pular ocorrem no cliente.

|Grupo|Gols|xG|Brier anterior|Brier atual|Alertas anteriores → atuais|
|---|---:|---:|---:|---:|---:|
|300 comparáveis|635|653,374|0,120528|0,120128|24 → 17|
|100 independentes|207|235,075|0,128210|0,121981|12 → 9|
|100 inéditos|199|222,338|0,118738|0,117866|10 → 10|

O total foi de 1041 gols e 1110,787 xG. O erro agregado do xG no independente mudou de −3,507 para +28,075. No novo lote inédito a previsão excedeu os gols em 23,338. A melhora de Brier não resolve esse viés. Não se usou a amostra inédita para ajustar o modelo.

|Indicador|Impulso|Retorno|
|---|---:|---:|
|Corpo nos 300|160|137|
|Sequências nos 300|6|2|
|Sobras ao ataque nos 300|41/185 · 22,16%|33/167 · 19,76%|
|Sobras no independente|15/52 · 28,85%|18/63 · 28,57%|
|Sobras no lote novo|11/73 · 15,07%|11/57 · 19,30%|
|Pressão em 30 jogos|344/1178 · 29,20%|328/1156 · 28,37%|
|Laterais nos mesmos 30|31/120 · 25,83%|44/132 · 33,33%|
|Continuidade do volante|14/34 · 41,18%|19/45 · 42,22%|
|Distância entre linhas no 9×11|29,75 dm|29,68 dm|
|Triangulações nos 12 jogos|57|57|
|Tabelas nos 12 jogos|1|2|

O segundo perseguidor recuperou a faixa lateral, mas a taxa geral continua abaixo de Apoio e Impulso. No 9×11 restam 723580 cenário 1 e 98193 cenário 0 acima da distância de Campo Vivo. A corrida falsa deu mais espaço médio ao parceiro, com uma recepção em cada condição. O [painel indisponível](retorno/painel-ret.txt) e as [consultas](retorno/consultas-ret.txt) passaram novamente no build integrado. Os [seis jogos completos](retorno/full.txt) e [seis progressivos](retorno/progressivo.txt) não tiveram falhas. Não se demonstrou melhoria em todos os jogadores ou em todos os 50 pedidos.

## Memória e desempenho

A [temporada virtual](retorno/temporada.jsonl) completou 7200000 ms virtuais em 510,832 segundos de processamento. Não houve espera de duas horas. O primeiro ponto, depois de dez jogos, registrou 12,49 MB. O pico foi de 197,18 MB. O teste [isolou os resultados sintéticos](retorno/temporada.txt) em quatro medições com coleta de lixo.

|Estado do mesmo cliente|Heap em MB decimais|
|---|---:|
|1520 súmulas completas|183,28|
|Fora da tabela|183,09|
|Após compactar com compactResult|35,35|
|Após liberar os resultados da amostra|12,41|

Sair da tabela quase não mudou a memória. Compactar os dados reduziu o heap em aproximadamente 147,74 MB. A Liga já utiliza a representação compacta ao fechar uma rodada. A diferença não é uma nova economia entregue. O teste atribui a maior parte do crescimento à retenção de resultados brutos no cenário sintético. Faltam várias temporadas autenticadas para descartar vazamentos em outras rotas.

|Velocidade|[Ordem crescente](retorno/fps-final.txt)|[Ordem inversa](retorno/fps-inverso.txt)|
|---|---:|---:|
|0,5×|1,87|10,39|
|1×|3,18|5,80|
|2×|2,37|7,80|
|4×|3,28|8,37|

As duas execuções tiveram cargas diferentes. A 1×, o intervalo p95 foi de 1007,3 ms e 282,2 ms respectivamente. A medição conta desenhos da textura do gramado, sem medir apresentação física na tela. O objetivo de 60 FPS estáveis não foi alcançado. As janelas não são suficientes para separar composição, rasterização e concorrência com outras tarefas.

## Correção da saída em tela cheia

O pedido de pular podia coincidir com uma janela pendente do motor. O pacote produzido não continha a chamada de continuação do antigo manipulador de mensagens nesse caso. A interface agora verifica a solicitação quando cada janela é incorporada ao estado. A trava de pedido pendente evita duplicação. O teste com RETER_MINUTO=1 retém uma mensagem real, espera a indicação de cálculo e só então libera a mensagem. O [roteiro dirigido](retorno/pendente.txt) passou pela Liga, sorteio da Copa e primeira partida. Não há injeção de placar ou supressão da autenticação.

O [build Vite após integrar 36f4a73](retorno/integrado.txt) gerou 256,11 kB e 97,35 kB gzip no arquivo principal. A validação de [produção integrada](retorno/prod-ret.txt) terminou o jogo com o prazo original. O build completo anterior também incluiu as verificações de balanceamento. O projeto de emulação alternativo do colaborador e os ajustes em outros componentes foram preservados.

## Comparação individual dos 40 gols antigos

A [reprodução](retorno/revisao-40.jsonl) utilizou a versão c638593 para reconstruir cada lance, confirmou os 40 gols, técnicas e margens registrados e reaplicou o cálculo de contato sobre as mesmas posições. Foram 36 partidas de origem. A [tabela individual](retorno/balanco.md) inclui a margem e a resposta em cada caso. O modelo bloqueou cinco chutes fortes e um de peito, três na amostra principal e três na independente. Nos outros 34 casos não houve bloqueio. Esses seis bloqueios não são seis gols a subtrair dos placares simulados.

Na nova bateria, os 36 alertas se dividiram em 17 finalizações de peito, nove pênaltis, seis fortes, três de coxa e uma cabeçada. Houve 30 casos tangenciais, cinco para examinar compressão e um sem primeiro impacto registrado. É necessário estudar a velocidade residual e a continuação física do lance. O teste que congela posições não demonstra que o jogador chegaria à mesma posição em uma partida nova.

## Navegação autenticada após a correção

O [teste de saídas](retorno/saidas-ret.txt) foi executado com RETER_MINUTO=1 no pacote integrado. Pular, calcular rapidamente e terminar naturalmente passaram. O teste verificou que a tela cheia foi fechada e que os botões do painel estavam dentro da área visível em 11 resoluções. Também confirmou acesso à Série D, sorteio da preliminar com 13 clubes, primeira partida e retorno à Copa existente. A retenção só atua no cenário pulado e usa a resposta verdadeira do worker. A execução de desenvolvimento usa o caminho sem retenção.

Os registros de tentativas anteriores preservam [falha ao pular antes da correção](retorno/saidas-final.txt), [carga inicial no ambiente de desenvolvimento](retorno/apos.txt) e [demora na primeira partida sob carga](retorno/apos-pular.txt). Não aumentamos os limites de 20 s para ações em desenvolvimento nem de 360 s para uma transmissão. Os testes não eliminam o risco de novas falhas se o processador estiver saturado.

O [roteiro em desenvolvimento](retorno/apos-ret.txt) também passou nos três modos sem reter mensagens do motor. O [registro das tentativas](retorno/testes.txt) preserva os códigos de saída. A atualização concorrente de 5cca7c9 foi recebida depois das medições.

## FPS sem lotes simultâneos

Na [última execução](retorno/fps-sem-lotes.txt), com desenho leve a 800 px, o cliente entregou 7,45 / 10,60 / 7,39 / 6,54 FPS em 0,5× / 1× / 2× / 4×. O percentil 95 dos intervalos foi 453,5 / 307,5 / 312,9 / 380,5 ms. Em 2×, só a mediana de JavaScript já consumiu 31,1 ms frente aos 16,7 ms disponíveis por quadro. Em 1×, a mediana de 15 ms acompanhada de intervalos longos exige medir também espera, composição e escalonamento. Encerrar os lotes não eliminou as pausas. A causa dominante continua em aberto.

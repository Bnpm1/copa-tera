# FutTera • contato, ritmo e cartas dos clubes

18/12/2026 · [Base 00b938c](https://github.com/Bnpm1/copa-tera/commit/00b938c) · [Relatório anterior](AVALIACAO-ESCALACOES-25.md) · [Referência](avaliacao-escalacoes/testes.json) · [Dados desta rodada](avaliacao-contato/testes.json)

**O excesso líquido de exibição zerou nos 78 jogos simulados.** O pico medido foi 2,965917 por quadro equivalente de 1×. A referência voltou a produzir mais gols, mas a estimativa de xG ainda ficou acima do resultado em todas as amostras.

|Conjunto|Jogos|Chutes|Gols|xG|Gols/jogo|Excesso médio anterior → atual|
|---|---:|---:|---:|---:|---:|---:|
|Referência|36|585 → 628|100 → 122|104,11 → 126,57|2,78 → 3,39|0,84 → 0 s|
|Progressivo extra|10|169|22 → 25|28,90 → 26,65|2,20 → 2,50|3,77 → 0 s|
|Desenvolvimento adicional|12|209|36|42,49|3,00|— → 0 s|
|Sementes inéditas|20|360|63|65,71|3,15|— → 0 s|

### O que mudou nos gols

Antes da queda foram 123 gols em 626 tentativas. A referência seguinte perdeu 41 tentativas e a conversão caiu de 19,65% para 17,09%. Mantendo a taxa antiga, o volume explicaria cerca de 8 dos 23 gols perdidos. O restante vem da conversão, sem identificar uma única causa. No controle completo de seis jogos com semente 85313, 15 de 21 lances marcados preliminarmente como gol terminaram em gol, contra zero de 30 classificados como chute. O antigo xG registrado depois do desfecho não isolava a qualidade da chance.

O motor de campo agora calcula a chance na batida usando distância, abertura, pressão, equilíbrio, pé, finalização e condição do goleiro. O sorteio do desfecho comum independe do rótulo inicial nesse ponto. A trajetória ainda pode produzir bloqueio. Na referência, 32 de 166 chutes preliminares e 35 de 147 gols preliminares viraram gols. A criação da jogada ainda carrega informação preliminar. Pênaltis, VAR e simulação estatística seguem caminhos próprios. Alterar o consumo de aleatoriedade muda os lances seguintes, mesmo repetindo as sementes.

A conversão voltou a 19,43%. O erro absoluto agregado da referência **piorou de 4,11 para 4,57 gols**, enquanto na extra melhorou de 6,90 para 1,65. Nos 78 jogos houve 246 gols para 261,43 xG. Não ajustei para forçar um placar. Na amostra inédita, 63 de 360 contra 65,71 esperados, o maior sinal de superestimação por distância está entre 300 e 399 unidades. Os recortes abaixo se sobrepõem entre dimensões. O JSON traz todas as faixas, inclusive as sem geometria.

|Recorte inédito|Tentativas|Gols|xG|
|---|---:|---:|---:|
|Abertura em graus 0–14|39|5|4,81|
|Abertura em graus 135–149|1|1|0,63|
|Abertura em graus 150–164|1|1|0,68|
|Abertura em graus 15–29|211|25|26,57|
|Abertura em graus 30–44|89|21|22,62|
|Abertura em graus 45–59|6|2|2,74|
|Abertura em graus 60–74|4|3|2,08|
|Abertura em graus 75–89|4|2|2,05|
|Abertura em graus 90–104|1|0|0,49|
|Abertura em graus s/d|4|3|3,04|
|Distância do defensor 0–29|111|19|20,08|
|Distância do defensor 120–149|3|0|0,18|
|Distância do defensor 150–179|1|1|0,38|
|Distância do defensor 180–209|1|0|0,21|
|Distância do defensor 210–239|1|1|0,50|
|Distância do defensor 30–59|137|29|28,14|
|Distância do defensor 60–89|77|8|10,35|
|Distância do defensor 90–119|25|2|2,83|
|Tipo cabeça|17|6|3,37|
|Tipo cavadinha|12|7|5,17|
|Tipo colocada|17|3|3,36|
|Tipo coxa|13|0|2,67|
|Tipo forte|173|19|23,84|
|Tipo free|30|11|8,31|
|Tipo peito|34|4|6,37|
|Tipo pen|4|3|3,04|
|Tipo rasteira|60|10|9,58|
|Distância do gol 0–99|57|22|19,06|
|Distância do gol 100–199|87|20|23,21|
|Distância do gol 200–299|68|13|9,37|
|Distância do gol 300–399|132|5|10,55|
|Distância do gol 400–499|12|0|0,49|
|Distância do gol s/d|4|3|3,04|

### Ao Vivo em 16 condições

Picos equivalentes a 60 Hz em 1×. Cada linha combina as duas sementes da referência. Drama alterna por partida. Cada trajetória passa nas quatro velocidades. As contagens de partidas não são multiplicadas por quatro.

|Motor|Drama|Velocidade|Atleta antes → agora|Acréscimos antes → agora|Bola antes → agora|Quadros atuais|
|---|---|---:|---:|---:|---:|---:|
|Completo|Não|0,5×|2,9619 → 2,9649|2,7203 → 2,9637|29,4738 → 27,8651|220976|
|Completo|Não|1×|2,9617 → 2,9649|2,7203 → 2,9637|29,4705 → 27,7758|111342|
|Completo|Não|2×|2,9602 → 2,9649|2,7203 → 2,9637|29,4687 → 27,5368|56586|
|Completo|Não|4×|2,9546 → 2,9649|2,7200 → 2,9637|29,4630 → 27,3423|29287|
|Completo|Sim|0,5×|2,9655 → 2,9646|2,7196 → 2,9640|29,5473 → 24,3211|202768|
|Completo|Sim|1×|2,9654 → 2,9646|2,7196 → 2,9640|29,5454 → 24,2857|102282|
|Completo|Sim|2×|2,9654 → 2,9646|2,7196 → 2,9640|29,5371 → 24,2220|51934|
|Completo|Sim|4×|2,9619 → 2,9646|2,7196 → 2,9640|29,5226 → 24,1047|26801|
|Progressivo|Não|0,5×|2,9651 → 2,9655|2,6559 → 2,9615|29,6226 → 29,6361|214707|
|Progressivo|Não|1×|2,9651 → 2,9654|2,6559 → 2,9615|29,6168 → 29,6336|108130|
|Progressivo|Não|2×|2,9651 → 2,9654|2,6558 → 2,9615|29,6135 → 29,6326|54919|
|Progressivo|Não|4×|2,9651 → 2,9652|2,6464 → 2,9615|29,6104 → 29,6287|28447|
|Progressivo|Sim|0,5×|2,9656 → 2,9650|2,7200 → 2,9494|29,6273 → 29,6212|201274|
|Progressivo|Sim|1×|2,9656 → 2,9650|2,7200 → 2,9494|29,6240 → 29,6200|101430|
|Progressivo|Sim|2×|2,9656 → 2,9650|2,7200 → 2,9494|29,6227 → 29,6160|51532|
|Progressivo|Sim|4×|2,9656 → 2,9650|2,7200 → 2,9494|29,6164 → 29,5895|26633|

O orçamento de imagem é 180 s mais 2 s por minuto de acréscimo. A soma das diferenças assinadas entre duração exibida e orçamento dos trechos mede o excesso por partida. A redistribuição permite compensar diferenças entre tempos. Média, mediana, p95 e máximo de excesso por jogo foram 0 ms em cada conjunto. Isso exclui abertura, carregamento, pausas, replays, intervalos e travamentos. O pico nos acréscimos aumentou frente a 2,72. O limite de 3 tem pouca margem e precisa continuar em regressão.

### As 25 recomendações anteriores

1. Registrei o saldo individual em gamesAudit e média, mediana, p95 e máximo em extraMs.
2. O agendador preserva o início e transfere folga entre trechos e tempos. A última janela ainda depende da folga disponível.
3. Reduzi percursos de recomposição nos acréscimos. As duas parcelas do orçamento podem variar em sentidos opostos.
4. TV local por WebSocket, cinco fases longas dos dez minutos iniciais. Em 0,5×, 2.347 quadros recebidos, pico de atleta 2,9264 e bola 28,2774. Em 4×, 295 quadros, 2,9245 e 28,193. Com coordenadas inteiras o cálculo daria 4,472 e 3,041. Passei a transmitir três casas. A medição termina na recepção.
5. Calibração e amostra separada acima. Chutes fortes ficaram em 19 gols para 23,84 xG, cabeçadas em 6 para 3,37. Faltam mais casos.
6. Resolução na batida para arremates comuns, com reação, alcance e recuperação do goleiro. Parcial pelas rotas especiais descritas acima.
7. Instrumentei sequência, distância e minuto de defesa. Foram 383 registros de primeira defesa e cinco sem índice. Nenhuma dupla ou tripla espontânea registrada. Falta medir intervalo em milissegundos e investigar a raridade.
8. Em 84 rebotes de defesa, 15 recuperações ofensivas, 20 eventos seguintes do mesmo lado e seis com novo chute desse lado. Evento seguinte não equivale a uma janela fixa de segundos.
9. Cenário isolado com três concorrentes, variando chegada e força. Cada um conseguiu vencer. Houve 1.588 segmentos com três ou mais participantes e 807 de 807 contatos físicos confirmados nos jogos. Segmentos não equivalem a disputas únicas.
10. Com impulso 70, alturas de 165 e 195 cm deram alcances 18,16 e 21,46. Com impulso 99 o mais baixo atingiu 21,35 contra 13,76 do alto sem impulso. Teste isolado de alcance.
11. Apoio e cobertura de volante e meia variam com atributos e risco local. Falta comparar perdas em pares de jogos.
12. Das 2.035 corridas avaliadas, 483 deslocaram o marcador acompanhado em mais de três unidades e 453 acionaram o alvo de retorno por haver espaço. Sem controle contrafactual.
13. Duas expulsões forçadas em cada um de quatro jogos, dois por modo. Oito vermelhos, 48/48 contatos, pico 2,96546. No ensaio de pressão os limites foram 1/1/2 com nove em inferioridade e 3/3/3 com dez contra nove.
14. No simulador rápido para diferença absoluta acima de 12, ajustei a frequência de empates. Em +27, 152/370/2.478 passaram a 167/314/2.519 contra alvo 171/309/2.520.
15. Na referência, gols de atacantes 54 → 79, meias 39 → 35 e zagueiros 7 → 8. A recuperação se concentrou no ataque.
16. Ampliação da carta na transmissão. A arte original continua limitada pela resolução do atlas.
17. Nome em até duas linhas separado da imagem. Os 132 titulares passaram na checagem de espaço do campo de Times. Texto pequeno em formações densas ainda exige zoom.
18. Alteração tática usa faixa animada com os esquemas durante o jogo. Parcial, sem repetir toda a entrada e sem teste visual da troca no meio da partida.
19. Final com dois desenhos lado a lado na TV e detalhe individual de cada escalação. No anfitrião a comparação fica nos detalhes. Em 1024 × 730 corrigi o goleiro cortado e revi a captura.
20. Redução local de movimento acionada na TV. A opção não cobre todos os movimentos do Canvas.
21. Filtros de série e minutos na Liga. Conferi a seleção da Série B. Temporadas sem minutos registrados precisam de tratamento específico.
22. Navegação por quadros armazenados na súmula. Conferência parcial com dados de teste, sem ciclo completo de replay remoto.
23. Medição aproximada da entrada até duas chamadas de animação. Na massa sintética de 45.600 jogos, Série B caiu de 3.995 para 203 ms, limpar de 4.428 para 155 ms, abertura fria de 570 para 424 ms. Abrir relatório piorou de 296 para 633 ms.
24. Confrontos sob demanda no arquivo longo e página numérica acima de 100 páginas. Em Node, 30 temporadas reais simuladas, 45.600 partidas restauradas, 150 relatórios amostrados. Heap após coleta de 24 a 115 MiB. Índice 112,33 ms, busca fria 50,55 ms, repetida 19,63 ms e restaurada 73,64 ms. Mesmos 1.140 resultados. Teste anterior ao ajuste final de OVR, sem mudança de formato. Falta comparação de memória com o código anterior.
25. WebKitGTK com componentes reais em bancada local. Chromium e Firefox indisponíveis no Playwright. As 72 aberturas de menus, 12 da Copa e 12 da Liga em três tamanhos, ficaram sem rolagem horizontal. Não cobrem todos os subfluxos.

|PC|Início ms|Mediana de navegação ms|Máximo ms|Quadros estimados perdidos a 60 Hz|
|---|---:|---:|---:|---:|
|1024 × 768|411|77|745|280|
|1366 × 768|248|53|287|155|
|1920 × 1080|321|58|657|194|

Estimativa pelos intervalos de requestAnimationFrame sob carga, sem medir a GPU. O histórico sintético repete partidas em navegador e é distinto da restauração de 30 temporadas no Node.

|Diferença OVR|Vitórias do mais fraco ou lado A|Empates|Derrotas|
|---|---:|---:|---:|
|0|1002|969|1029|
|5|883|910|1207|
|10|745|864|1391|
|15|506|746|1748|
|20|342|608|2050|
|27|167|314|2519|
|35|91|208|2701|

Três sementes de 1.000 jogos por diferença, 1234, 9927 e 82421. As três primeiras faixas foram medidas antes do último ajuste, que não alcança essas faixas.

### Cartas e escalações

Mantive os 132 retratos dos 12 clubes e os escudos. A moldura tem topo recortado, ponta inferior, filete metálico duplo, cor do clube, faixa de posição e nome separado. O atlas de origem tem recortes pequenos com alguns números e letras incorporados. A ampliação não recupera resolução perdida. As entradas seguem o goleiro e as linhas de cada esquema, inclusive quando os adversários usam sistemas distintos. Verificação das 17 formações no anfitrião e 182 etapas na TV em bancada, incluindo os dois lados e a final. A captura da final usa iniciais de teste no lugar dos escudos.

![Tung Tung em Times](avaliacao-contato/tung.webp)
![Injustice no anfitrião](avaliacao-contato/injustice.webp)
![Red Eyes ampliado](avaliacao-contato/red-eyes.webp)
![Final na TV](avaliacao-contato/final.webp)

### Reprodução

Execute npm run build. Para o motor use runRadarRegression em scripts/radar-regression.mjs com stress ativo, renderSpeeds [0.5,1,2,4], start 0, end igual à quantidade de jogos e progressive conforme o modo. Em ambos os modos use 72291 × 12 e 85313 × 6. No progressivo adicione 112233 × 10 e 498143 × 12. Reserve 696151 × 10 no completo e 794359 × 10 no progressivo para conferência independente desta rodada. A semente 498143 participou do desenvolvimento. O JSON inclui os resultados por execução. Para expulsões use scripts/two-reds.mjs e para recepção scripts/tv-frames.mjs com o servidor local. O build passou, inclusive a recompilação depois da última correção de CSS. As bancadas temporárias WebKit não fazem parte do pacote.

### Como interpretar as notas

Avaliação técnica na escala anterior. Visual considera legibilidade e hierarquia, responsividade considera espaço e controles no PC, geral considera função e estabilidade. IA considera comportamento e cobertura de teste. Mantive a nota onde a evidência é insuficiente. Revisão por implementação, fluxos compartilhados e amostras de navegador, sem afirmar teste individual das 55 telas. Variações são julgamentos, sem precisão estatística. Nenhum critério chegou a 10.


## Copa Tera

|Tela|Visual|PC|Geral|Fundamento ou pendência|
|---|---|---|---|---|
|Início|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|Início compartilhado medido. Isolar custo dos dados do save.|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Falta cronometrar retomada com torneio avançado.|
|Criar campeonato|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,55 → 9,55 (0,00)|Sem novo ensaio de criação com nomes extremos.|
|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Partida coberta no motor. Falta testar seleção manual.|
|Ao Vivo|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,75 → 9,85 (+0,10)|Orçamento cumprido. Monitorar margem de movimento nos acréscimos.|
|Apresentação|9,50 → 9,70 (+0,20)|9,40 → 9,50 (+0,10)|9,45 → 9,60 (+0,15)|Cartas recortadas e linhas por esquema. Conferir zoom de sistema.|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Resultado conferido no motor. Falta revisar animação de saída.|
|Replay|9,35 → 9,40 (+0,05)|9,50 → 9,50 (0,00)|9,70 → 9,80 (+0,10)|Navegação manual. Falta série longa de quadros.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Sem teste novo da ordenação por atributo.|
|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|Sem revisão isolada da ficha detalhada.|
|Times e identidade|9,70 → 9,90 (+0,20)|9,60 → 9,70 (+0,10)|9,65 → 9,85 (+0,20)|Campo com as artes dos titulares e faixas separadas. Limite do atlas.|
|Tática|9,45 → 9,50 (+0,05)|9,40 → 9,45 (+0,05)|9,45 → 9,55 (+0,10)|Formação por slot. Testar mudança em janela estreita.|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Preservar jogador editado em troca de esquema ainda requer ensaio.|
|Mercado|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Falta revisar proposta longa na janela de negociação.|
|Histórico|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Sem medição isolada do histórico da Copa.|
|Almanaque|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|Sem nova conferência de recordes empatados.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|xG mudou no motor. Conferir arredondamento no painel.|
|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Sem ensaio com chamada de imprensa extensa.|
|Hall da Fama|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Sem teste de listas com nomes duplicados.|
|Artilharia e Elencos|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Filtro novo pertence à Liga. Revalidar tabela da Copa.|
|Clubes e campinho|9,55 → 9,60 (+0,05)|9,50 → 9,55 (+0,05)|9,50 → 9,50 (0,00)|Componente de campo compartilhado. Falta fluxo de clube criado.|
|Inscrições|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|Falta retestar limite de inscritos.|
|Configurações|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Sem novo ensaio de persistência das opções.|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,40 (+0,05)|Coordenadas de transmissão mais precisas. Falta sessão prolongada.|
|Cerimônia|9,60 → 9,60 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Sem conferência completa da entrega da taça.|

Média geral de Copa Tera 9,43 → 9,45.

## Liga Tera

|Tela|Visual|PC|Geral|Fundamento ou pendência|
|---|---|---|---|---|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Arquivo restaurado. Retomar rodada pelo menu ainda precisa de prova.|
|Tabela|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Sem verificação visual de todos os desempates.|
|Rodadas|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Calendário simulado. Falta validar atalhos de rodada.|
|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Sem revisão da nota individual após rebote.|
|Amistoso|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Mesmo motor. Sem evidência específica da tela.|
|Ao Vivo|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,60 → 9,70 (+0,10)|Ganho de ritmo comum. Falta série longa na interface.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Sem conferência de filtros combinados de atletas.|
|Times|9,70 → 9,90 (+0,20)|9,60 → 9,70 (+0,10)|9,65 → 9,85 (+0,20)|Campo compartilhado. Conferir elencos promovidos com reservas.|
|Mercado|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Sem novo teste de negociação de fim de temporada.|
|Histórico|9,55 → 9,55 (0,00)|9,55 → 9,65 (+0,10)|9,60 → 9,65 (+0,05)|Filtro mais rápido. Piora ao abrir relatório.|
|Almanaque|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Validar recordes acumulados no navegador.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Falta comparar totais visíveis com o arquivo.|
|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Sem teste de notícias após promoção.|
|Hall da Fama|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Sem inspeção de premiações após restauração.|
|Artilharia e Elencos|9,15 → 9,20 (+0,05)|9,25 → 9,25 (0,00)|9,25 → 9,40 (+0,15)|Série e minutos disponíveis. Conferir saves antigos.|

Média geral de Liga Tera 9,44 → 9,47.

## Tera TV

|Tela|Visual|PC|Geral|Fundamento ou pendência|
|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Sem teste novo de apelido longo.|
|Espera|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Sem ciclo novo de abandono e retorno à sala.|
|Apresentação|9,65 → 9,85 (+0,20)|9,40 → 9,50 (+0,10)|9,55 → 9,70 (+0,15)|Etapas por formação e zoom. Texto pequeno em linhas densas.|
|Transmissão|9,45 → 9,45 (0,00)|9,40 → 9,45 (+0,05)|9,60 → 9,70 (+0,10)|Precisão maior no receptor e movimento local. Falta monitor real.|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|Sem teste de mensagens durante abertura.|
|Chaveamento|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Sem nova inspeção de classificação por pênaltis.|
|Estatísticas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Comparar arredondamento do xG entre anfitrião e TV.|
|Jogadores|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Falta revisar detalhe do suplente.|
|Súmula e estatísticas|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Sem comparação completa das estatísticas finais remotas.|
|Súmula e acontecimentos|9,50 → 9,50 (0,00)|9,40 → 9,40 (0,00)|9,60 → 9,70 (+0,10)|Quadro a quadro disponível. Falta sessão remota completa.|
|Súmula e notas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Sem teste de empate de notas.|
|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Sem validação de lista extensa na TV.|
|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Sem novo ensaio de fechamento no início do jogo.|
|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Sem teste de reconexão no encerramento.|
|Final e taça|9,65 → 9,75 (+0,10)|9,45 → 9,50 (+0,05)|9,55 → 9,65 (+0,10)|Duelo simultâneo conferido. Falta taça com nome longo.|

Média geral de Tera TV 9,44 → 9,47.

## IA e física

|Critério|Nota|Fundamento ou pendência|
|---|---|---|
|Escolha de passe|9,70 → 9,75 (+0,05)|Apoio considera perigo de perda. Medir acerto sob pressão.|
|Memória dos duelos|9,45 → 9,45 (0,00)|Sem nova prova de adaptação ao mesmo adversário.|
|Recuperação do goleiro|9,60 → 9,60 (0,00)|Reação e recuperação entram no chute. Sem sequência espontânea validada.|
|Segunda bola|9,55 → 9,60 (+0,05)|Posse após defesa rastreada. Poucos novos chutes.|
|Inércia|9,60 → 9,60 (0,00)|Pico abaixo de três. Menor margem nos acréscimos.|
|Corrida falsa|9,45 → 9,55 (+0,10)|Deslocamento do mesmo marcador medido. Falta comparar sem finta.|
|Domínio de bola|9,50 → 9,55 (+0,05)|Equilíbrio afeta o contato. Falta erro por tipo de domínio.|
|Orientação corporal|9,45 → 9,45 (0,00)|Pé e equilíbrio considerados. Falta conferir giro em vídeo.|
|Decisão defensiva|9,65 → 9,70 (+0,05)|Limites de pressão testados com inferioridade.|
|Cara a cara|9,55 → 9,65 (+0,10)|Alcance e saída do goleiro no contato. Separar duelos isolados.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Sem nova comparação de estratégias por treinador.|
|Contato físico|9,60 → 9,65 (+0,05)|Contatos confirmados inclusive sob expulsões. Falta colisão múltipla prolongada.|
|Dribles|9,60 → 9,60 (0,00)|Sem nova prova de sucesso de drible por perfil.|
|Interceptações|9,60 → 9,60 (0,00)|Disputa múltipla exercitada. Falta medir corte de passes.|
|Construção coletiva|9,60 → 9,70 (+0,10)|Nova distribuição de meias. Precisa medir efeito nas perdas.|
|Bloqueios|9,45 → 9,50 (+0,05)|A trajetória pode impedir a finalização. Conferir ricochete duplo.|
|Bola aérea|9,50 → 9,60 (+0,10)|Altura e impulso comparados. Amostra de cabeçadas pequena.|
|Bolas paradas|9,50 → 9,50 (0,00)|Faltas com amostra curta e pênaltis em caminho distinto.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Sem controle novo de torcida em desvantagem.|
|Equilíbrio da Liga|9,40 → 9,50 (+0,10)|Desnível de 27 mais próximo do alvo em três sementes.|
|Adaptação coletiva|9,60 → 9,65 (+0,05)|Pressão e cobertura reagem à inferioridade. Falta comparar blocos completos.|

Média geral de IA e física 9,53 → 9,57.

Média do projeto com o mesmo peso por área 9,46 → 9,49.

## Próximas 25 melhorias

1. Registrar em milissegundos o intervalo entre defesas e localizar onde as sequências se perdem.
2. Reproduzir defesa dupla e tripla no motor completo com bola viva e goleiro no chão.
3. Medir quem controla o rebote após 0,5, 1 e 3 segundos.
4. Separar defesas encaixadas, espalmadas e desvios para escanteio.
5. Calibrar chutes de 300 a 399 unidades com novas sementes reservadas.
6. Separar xG de criação, pós-chute e bloqueio na trajetória.
7. Medir Brier e curvas de calibração por tipo de contato.
8. Verificar cabeçadas com amostra maior e confronto de dois saltos.
9. Resolver pênaltis na batida com movimento antecipado do goleiro.
10. Remover dependência residual do rótulo de gol na criação do lance.
11. Comparar gols e participação dos meias por 90 minutos em jogos pareados.
12. Medir corridas falsas com e sem reação do mesmo marcador.
13. Testar pressão 9 × 11 em lados invertidos com placares diferentes.
14. Registrar as disputas triplas por posse única e vencedor.
15. Estressar a última janela com acréscimos longos e pausas sem ultrapassar 3.
16. Medir tempo real da transmissão incluindo travamentos no PC.
17. Testar recepção WebSocket de partidas inteiras nos quatro ritmos.
18. Verificar a troca tática animada em pleno jogo nas 17 formações.
19. Substituir artes de baixa resolução por originais individuais quando disponíveis.
20. Testar nomes com zoom de sistema de 125% e 150% e escudos reais na final.
21. Aplicar redução de movimento a todos os efeitos opcionais do Canvas.
22. Testar replay quadro a quadro após reconexão e em arquivos antigos.
23. Corrigir o custo de abertura de relatório e repetir a comparação de memória.
24. Distinguir minutos desconhecidos de zero no filtro histórico da Liga.
25. Repetir os 55 fluxos em Chromium, Firefox e WebKit com percentis de pintura e quadros.

## Prompt de continuidade

Continue FutTera em Bnpm1/copa-tera, main. Leia primeiro CONVERSA-COPA-TERA.txt e AVALIACAO-CONTATO-25.md. Confira commits, branches e PRs desde a publicação desse relatório. Preserve trabalho novo, saves, escalações, escudos, retratos e as cartas recortadas dos 12 clubes. Registre no TXT antes de cada bloco minhas mensagens, suas respostas e o próximo passo. Use avaliacao-contato/testes.json como referência. Execute as próximas 25 melhorias, priorizando 1 a 15, e reserve novas sementes independentes. Mantenha os atletas abaixo de 3 por quadro equivalente de 1× e confira excesso líquido zero sem cortar jogadas. Teste completo e progressivo com e sem Drama em 0,5×, 1×, 2× e 4× e as entradas independentes dos dois times nas 17 formações. Reavalie as 55 telas e 21 critérios com notas, variações e evidências, meta 10 sem inventar validações. Foque PC, sem celular ou redes físicas distintas. Integre o trabalho testado à main, informe pendências, próximas 25 e novo prompt.


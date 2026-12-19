# FutTera • Cobertura e reação em campo

19/12/2026 · [Motor b6b6526](https://github.com/Bnpm1/copa-tera/commit/b6b65267ad9537b93e1014092a5dc406c73e1e4a) · [Base 5197434](AVALIACAO-COBERTURA-21.md)

O maior avanço apareceu no 9 contra 11. O empate do mandante melhorou em três séries. O marcador chega mais perto nas faltas curtas. Os parceiros das corridas falsas ainda recebem pouco. Há uma queda pequena na quantidade de apoios em movimento. A nota 10 continua em aberto.

|Dimensão|Antes → atual (Δ)|
|---|---|
|IA|9,667 → 9,674 (+0,007)|
|Visual|9,440 → 9,451 (+0,011)|
|Responsividade|9,423 → 9,425 (+0,002)|
|Geral|9,475 → 9,476 (+0,002)|

## Resultados com as mesmas sementes

Seis jogos completos e seis progressivos de estresse por motor. As decisões alteram a sequência de eventos e o tamanho das amostras. A unidade de distância é um decímetro no campo virtual. Cobertura conta jogador de linha à frente da bola até 105 unidades e movimento exige pelo menos 5 unidades.

|Indicador|Anterior|Atual|
|---|---:|---:|
|Conduções|2.301|2.284|
|Cobertura na condução|83,4%|83,93%|
|Distância ao defensor|37,11|35,73|
|Apoios em movimento|6,75|6,53|
|Defensores em movimento|7,69|7,52|
|Preparações de falta curta|55|38|
|Apoios na preparação|7,93|7,84|
|Passes de falta curta|49|33|
|Apoios durante a cobrança|5,98|5,88|
|Três ou mais apoios|49/49|33/33|
|Cobertura na recepção|79,6%|84,85%|
|Distância ao defensor na saída|48,69|44,91|

O primeiro desenho manteve o marcador perto do receptor depois da batida. Uma alternativa que avançava o cobrador e deslocava a pressão reduziu a cobertura para 74,47% e foi descartada. A versão final manteve o primeiro desenho e alterou a leitura do parceiro no passe.

### Meio e defesa com duas expulsões

Média ponderada pela quantidade de amostras em cada série. As colunas indicam a semente inicial da série. Cada par de lados usa a mesma semente inicial acrescida de 0, 1 ou 2, conforme o placar. Quanto menor a distância, mais compacto o bloco. Isso sozinho não mede chances cedidas.

|Situação|723580|98193|121217|
|---|---:|---:|---:|
|Mandante perdendo|156,83 → 105,34|141,27 → 147,63|143,05 → 221,75|
|Visitante perdendo|134,94 → 73,40|163,08 → 89,09|123,84 → 98,91|
|Mandante empatando|151,54 → 126,40|142,81 → 111,98|143,46 → 99,06|
|Visitante empatando|136,21 → 108,69|159,48 → 88,89|120,82 → 143,02|
|Mandante vencendo|110,77 → 92,51|133,07 → 100,94|175,53 → 106,06|
|Visitante vencendo|170,45 → 108,08|135,10 → 110,56|139,47 → 77,14|
|Média|141,73 → 101,75|146,10 → 106,29|142,46 → 107,39|

A média anterior recalculada foi 141,73488, publicada antes como 141,74. Houve melhora em 15 de 18 comparações. A pior regressão tem só 18 observações na versão atual. Repetir com o mesmo tempo de posse e medir rupturas antes de recuar ainda mais o meio.

## Revisão individual dos 115 gols

[Planilha CSV dos 115 casos](avaliacao-campo/115-gols.csv) com semente, índices de jogo e chute a partir de zero, técnica, coordenadas, altura, instante, reação e margens. Repeti os 150 jogos com estresse da base e depois com o diagnóstico vertical. As 2.030 finalizações coincidiram em resultado e xG. O filtro é gol com margem histórica menor ou igual a zero.

|Técnica|Casos|Bola abaixo de 6 dm|Mediana da reação estimada em ms|Mediana da altura estimada da mão em dm|
|---|---:|---:|---:|---:|
|Forte|38|38|95,3|3,93|
|Pênalti|25|25|98,6|1,78|
|Rasteira|21|21|98,6|0,86|
|Peito|16|16|95,8|2,28|
|Cabeça|11|1|82,9|8,11|
|Coxa|2|2|92,6|1,52|
|Colocada|1|0|97,8|6,09|
|Falta|1|1|105,7|4,58|
|Total|115|104|95,8|2,19|

O filtro histórico usa 12 dm como referência. O novo diagnóstico parte dessa altura e limita o deslocamento vertical pelo tempo após a reação e pelo reflexo. Nos 115 casos o modelo conseguiu aproximar a mão da altura da bola a até 1 dm, e a segunda margem ficou dentro do alcance. O modelo acompanha o alvo, portanto pode ser otimista. A trajetória independente das luvas e o contato real continuam sem comprovação. O diagnóstico não reescreve gols. Na nova amostra houve 105/326 gols na janela normal e 112/349 no estresse, ante 107/302 e 115/326 em sementes diferentes.

## Novas 300 partidas

Nenhum erro registrado pela auditoria em 12 lotes. As defesas registradas somaram 1.010, com 338 pelos pés, 398 pelo corpo e 274 pelas mãos. Houve nove sequências identificadas após uma sobra e 29 inversões de lado, que podem ocorrer fora dessas sequências. Em 231 sobras de defesa, o ataque venceu 51 disputas e finalizou no evento seguinte em 42 casos. O vencedor inicial pode perder a bola logo depois.

### Calibração

O valor anterior para os mesmos chutes é aproximado por inversão dos multiplicadores, sujeito a arredondamento. A regularização usou os números da avaliação anterior e manteve os pênaltis. O erro de Brier é a média do quadrado da diferença entre probabilidade e resultado. Valores menores são melhores.

|Amostra|Chutes|Gols|xG anterior estimado → atual|Brier anterior estimado → atual|
|---|---:|---:|---:|---:|
|Normal|1.926|326|322,83 → 312,97|0,098738 → 0,098547|
|Estresse|2.005|349|362,90 → 341,63|0,107296 → 0,107062|
|Total|3.931|675|685,74 → 654,60|0,103103 → 0,102890|
|Faltas|133|3|11,48 → 4,94|0,026924 → 0,022333|
|Fortes|1.466|180|193,17 → 168,56|0,091176 → 0,091022|
|Rasteiras|1.203|176|166,20 → 166,20|0,097596 → 0,097596|

A previsão individual melhorou pouco. O erro absoluto no total piorou de 10,74 para 20,40 gols nos mesmos chutes. Não comparar diretamente com o excesso de 68,41 da amostra antiga. Nos fortes abaixo de 275 unidades com espaço de pelo menos 40, houve 55 gols em 183 chutes para 40,41 esperados e Brier de 0,188335 → 0,192598. Sob maior pressão na mesma distância, 63 gols em 259 para 67,35 esperados. A partir de 275, 62 em 1.024 para 60,80. Faltas curtas em distância tiveram 1 gol em 91 para 3,85 previstos e as longas 2 em 42 para 1,10. Faltam mais gols de falta para ajustar por distância.

### Corridas e transições

O parceiro entra na escolha inicial e o lançamento ainda depende do corredor, distância, visão e posição legal. Em 1.129 registros acompanhados com parceiro identificado, 25 tiveram recepção em até dois eventos do mesmo time sem reinício (2,21%). No estresse foram 14/582, ante 15/592 na reprodução dos 150 antigos. O recorte anterior de 75 jogos era 9/306. Das 19 escolhas marcadas explicitamente na revisão do passe, 12 terminaram em passe completo. Nos 13 pares comparáveis de 12 testes dirigidos, nenhuma recepção imediata ou nos dois eventos seguintes com ou sem o desvio. A vantagem causal segue sem evidência. Há registros repetidos por posse.

Em seis jogos completos, 58 de 229 trocas de controle voltaram ao time em até 5 s simulados. Entre as 18 perdas observadas após controle de lateral, quatro tiveram recuperação. É uma aproximação que inclui disputas breves. Seis passes completos chegaram a volantes, nenhum seguido imediatamente por passe completo ou finalização do time. A amostra é pequena.

## Interface, TV e desempenho

[Resultados das 495 combinações](avaliacao-campo/matriz.json) em Chromium Linux. Cada linha registra índice, texto inicial, botões, excesso horizontal e cortes de botão acima da tolerância de 2 px. As 55 telas passaram nas nove janelas. Foram inspecionadas miniaturas de 1366×768 e o campo da TV foi testado de novo com um quadro de posições. São componentes isolados em grande parte da bateria. Não há validação de toda a navegação nem garantia de que textos e imagens estejam livres de sobreposição. A TV usa quadro de teste, sem streaming contínuo na matriz.

- Janelas de 911×512, 1024×768, 1093×614, 1280×720, 1280×800, 1366×768, 1440×900, 1536×864 e 1920×1080. Apresentações de 17 formações nos dois lados e zoom CSS de 125% e 150% sem estouro horizontal ou nomes cortados no teste. Windows nativo pendente.
- WebKitGTK em Xorg virtual, com servidor local e navegador. Reconexão após fechamento do WebSocket no replay, mesmo nick, novo quadro, resposta sem clipe, retorno ao vivo e desenho Canvas verificados. A interrupção abrupta também passou no teste de protocolo. Falta Safari em dispositivo e perda real da rede.
- Chromium confirmou cadastro, retorno automático e isolamento de outro contexto. Em loopback, envio até desenho teve mediana de 43,93 ms e p95 de 67 ms em 391 amostras. Com atraso, reordenação e 56 dos 436 pacotes de quadro descartados pela simulação, mediana de 61 ms e p95 de 96,74 ms em 422 amostras de desenho. O teste acelerado com 10 espectadores transmitiu 72.000 quadros em 64,41 s para duas horas simuladas. A rede do trabalho continua sem medição.
- O build passou, o pacote principal foi de 497,18 para 498,48 kB, gzip de 179,07 kB. O módulo de persistência na nuvem passou a carregar sob demanda (1,38 kB). O teste de clubes passou nos sete formatos de mata-mata, no campeonato de 78 partidas, na migração, na restauração e nas 380 partidas da Série D. O teste legado de expansão foi atualizado para os dados oficiais e uma temporada iniciada. O teste da carteira passou a exigir recusa de apelido divergente e retorno com saldo preservado. Dados pessoais e campeonatos reais não foram usados.

Desenhos do campo por segundo no Chromium Linux sem outras simulações, cinco segundos por velocidade, após 650 ms de aquecimento. A medição conta chamadas a drawImage no Canvas do jogo. Não mede quadros apresentados pelo monitor. Sob carga das simulações, a primeira rodada variou de 48,4 a 57,0.

|Velocidade|Desenhos por segundo|Intervalo p95 em ms|
|---|---:|---:|
|0,5×|56,18|18,1|
|1×|55,80|17,3|
|2×|56,79|19,0|
|4×|59,20|20,6|

## As 30 prioridades

|Nº|Tema|Resultado e próxima verificação|
|---|---|---|
|1|Laterais|4 recuperações em 18 perdas. Medir se a progressão rival ocorreu nas costas do lateral.|
|2|Atacantes|O parceiro visível recebe preferência antes do passe. Isolar bloco baixo e impedimento.|
|3|Volante|6 recepções sem sequência útil imediata. Testar pressão dupla e terceiro homem.|
|4|Expulsões|Meio respeita o limite depois da cobertura. Empate mandante melhor nas três séries. Rever desvantagem no placar.|
|5|Corridas falsas|Corredor preservado e preferência revista. Medir por posse única em pares com o mesmo passe.|
|6|Memória|Aos 15 minutos de intervalo o peso lateral passa de 0,50 a 0,68 com quatro repetições. Outro marcador não herda a memória. Falta medir desarmes.|
|7|Pós-perda|58/229 recuperações em 5 s. Exigir posse estável e excluir disputas de um toque.|
|8|Técnico|Mesmos jogadores, semente e formação com risco −1, 0 e +1 deram 12, 10 e 14 chutes totais. Repetir por time e estilo.|
|9|Gols em alcance|115 revisados. Falta trajetória de punho independente da bola.|
|10|Cruzamentos|142 intervenções marcadas como claim. Comparar permanência na linha e saída para o mesmo cruzamento.|
|11|Recuperação|9 defesas em sequência e 29 inversões. Separar dificuldade por atributo e tempo até a segunda bola.|
|12|Rebotes|Equilíbrio e recuperação afetam a direção. Medir controle estável depois da disputa.|
|13|Técnicas|Pés exigem base e tempo, inclusive rasteiras próximas. Revisar bloqueio pelo corpo em chutes baixos.|
|14|xG|Brier menor, viés total invertido. Revalidar fortes curtos livres e rasteiras em outra reserva.|
|15|Contato|Frenagem por massa e equilíbrio. Impulso relativo de 1,452, 1,259 e 1,111 a 55, 75 e 95 kg, contra 75 kg com fechamento 0,06. Verificar deslocamento final.|
|16|Gramado|Campo visto no organizador e TV. Medir contraste para todos os estádios e climas.|
|17|Nomes|Posição anterior tem peso maior no mesmo zoom. O placar entra no custo. Medir trocas por segundo.|
|18|Placar|Números alinhados e proteção das legendas. Validar nomes muito longos com prorrogação.|
|19|Apresentação|34 combinações de formação e lado. Testar teclado e leitura em tela baixa.|
|20|Início|Próximo confronto no banner quando disponível. Validar salto para a fase seguinte.|
|21|Hall e artilharia|Números e títulos ajustados. Falta histórico extenso em navegador.|
|22|Identidade|Acentos de Copa e Liga em navegação e títulos. Conferir modos de alto contraste.|
|23|Festa|Redução de movimento no pódio, entrada e cerimônia da TV. Inspecionar transições ao vivo.|
|24|Windows|Teste assistido por escala efetiva preparado. Falta execução nativa nas duas escalas.|
|25|1366×768|55 telas verificadas também em alturas menores. Repetir no monitor do organizador.|
|26|Chat e tabelas|Foco e quebras atualizados. Falta combinar nick de 22 caracteres, respostas e zoom.|
|27|Pacote|Persistência remota sob demanda. Avaliar divisão de telas de histórico.|
|28|FPS|Quatro velocidades medidas. Repetir no PC real durante transmissão longa.|
|29|Rede|Loopback normal, degradado e dez espectadores. Falta rede do local.|
|30|WebKit|Replay avançado, identidade, desenho, relatório vazio e retomada passaram no WebKitGTK. Falta Safari real.|

## Critério das notas

As notas são editoriais, com médias simples calculadas a partir das linhas e comparação com a última coluna do relatório anterior. O delta zero conserva a avaliação anterior quando o teste comprova funcionamento ou não dá base para mudança. Variações de 0,05 refletem ganho ou perda localizada. Não representam precisão estatística. As nove larguras por tela são evidência de layout, insuficiente para certificar todas as interações. As notas gerais são independentes do visual e da responsividade.

## 21 critérios da IA

|Critério|Antes → atual (Δ)|Evidência e lacuna|
|---|---|---|
|Escolha de passe|9,75 → 9,75 (0,00)|A preferência na escolha inicial ainda precisa de pares sob pressão.|
|Memória dos duelos|9,45 → 9,50 (+0,05)|Decaimento e isolamento comprovados. Medir desarmes reais.|
|Recuperação do goleiro|9,75 → 9,75 (0,00)|Só nove sequências. Repetir com tempos iguais após primeira defesa.|
|Segunda bola|9,75 → 9,75 (0,00)|51 de 231 sobras voltaram ao ataque. Separar retenção por zona.|
|Inércia|9,75 → 9,75 (0,00)|Frenagem ajustada. Verificar inversões rápidas de jogadores pesados.|
|Corrida falsa|9,60 → 9,55 (-0,05)|14/582 no estresse ante 15/592 e zero nos pares. Deduplicar posses.|
|Domínio de bola|9,75 → 9,75 (0,00)|Rever a primeira passada depois de dominar de coxa.|
|Orientação corporal|9,45 → 9,45 (0,00)|Medir giros de tronco ao receber de costas.|
|Decisão defensiva|9,90 → 9,95 (+0,05)|15 de 18 cenários mais compactos. Resolver mandante perdendo.|
|Cara a cara|9,70 → 9,70 (0,00)|Separar atraso do goleiro de cobertura deliberada.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Risco isolado em uma semente. Repetir com outros elencos.|
|Contato físico|9,70 → 9,75 (+0,05)|Impulso isolado por massa. Medir velocidade após choque.|
|Dribles|9,60 → 9,60 (0,00)|Comparar dribles com e sem mudança de direção.|
|Interceptações|9,70 → 9,70 (0,00)|Auditar cortes em profundidade a 4×. Menos apoios em movimento.|
|Construção coletiva|9,85 → 9,85 (0,00)|Verificar se o passe rompeu linhas e se o volante retém posse.|
|Bloqueios|9,60 → 9,60 (0,00)|Confirmar pé, corpo e mão contra trajetória independente.|
|Bola aérea|9,80 → 9,80 (0,00)|Comparar 142 saídas com opção de permanência.|
|Bolas paradas|9,85 → 9,90 (+0,05)|Melhor cobertura e distância ao receptor. Recuperar volume ofensivo.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Isolar mando, pressão e ruído da torcida.|
|Equilíbrio da Liga|9,50 → 9,50 (0,00)|Repetir temporadas sem reiniciar histórico.|
|Adaptação coletiva|9,75 → 9,75 (0,00)|Reatribuir a função de cobertura se a segunda expulsão atingir o volante.|

## Copa Tera · 25 telas

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar ao 10|
|---:|---|---|---|---|---|
|0|Início|9,25 → 9,30 (+0,05)|9,35 → 9,35 (0,00)|9,25 → 9,30 (+0,05)|Conferir o confronto depois da virada de fase|
|1|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Separar fases e próxima partida|
|2|Criar campeonato|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,60 → 9,60 (0,00)|Conferir foco ao criar com 13|
|3|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Reduzir rolagem da escalação|
|4|Ao Vivo|9,65 → 9,70 (+0,05)|9,50 → 9,50 (0,00)|9,90 → 9,90 (0,00)|Verificar placar e nomes em jogadas congestionadas|
|5|Apresentação|9,70 → 9,70 (0,00)|9,55 → 9,60 (+0,05)|9,65 → 9,65 (0,00)|Conferir saída por teclado|
|6|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Destacar resultado e próximo jogo|
|7|Replay|9,45 → 9,50 (+0,05)|9,50 → 9,50 (0,00)|9,80 → 9,80 (0,00)|Medir a frequência de troca das legendas|
|8|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Manter filtros visíveis|
|9|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|Conferir atributos em janela baixa|
|10|Times e identidade|9,90 → 9,90 (0,00)|9,75 → 9,75 (0,00)|9,85 → 9,85 (0,00)|Verificar escudos com alto contraste|
|11|Tática|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Rever arraste nas bordas|
|12|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Fixar ações sem cobrir nomes|
|13|Mercado|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Comparar propostas lado a lado|
|14|Histórico|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Medir abertura de acervo extenso|
|15|Almanaque|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|Encurtar caminho até o recorde|
|16|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Diferenciar séries sem depender de cor|
|17|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Equilibrar título e resumo|
|18|Hall da Fama|9,35 → 9,40 (+0,05)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Organizar por edição com filtro fixo|
|19|Artilharia e Elencos|9,25 → 9,30 (+0,05)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Fixar filtros em acervo longo|
|20|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|Conferir nomes nas laterais|
|21|Inscrições|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|Destacar vagas restantes|
|22|Configurações|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Agrupar atalhos e restauração|
|23|Estúdio da TV|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|Testar prévia com chat|
|24|Cerimônia|9,60 → 9,65 (+0,05)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Conferir corte do pódio com movimento reduzido|

## Liga Tera · 15 telas

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar ao 10|
|---:|---|---|---|---|---|
|25|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Destacar acesso e descenso|
|26|Tabela|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Fixar clube e cabeçalho|
|27|Rodadas|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Reduzir rolagem entre datas|
|28|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Explicar os critérios de desempate|
|29|Amistoso|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Comparar reservas no pré-jogo|
|30|Ao Vivo|9,50 → 9,55 (+0,05)|9,45 → 9,45 (0,00)|9,70 → 9,70 (0,00)|Verificar pressão do placar em 4× com nomes longos|
|31|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Conferir filtros de divisão|
|32|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|Conferir nomes extensos|
|33|Mercado|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Comparar custos na janela baixa|
|34|Histórico|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,70 → 9,70 (0,00)|Agrupar por temporada|
|35|Almanaque|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Medir busca em acervo longo|
|36|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Identificar eixos com teclado|
|37|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Preservar contexto de divisão|
|38|Hall da Fama|9,30 → 9,35 (+0,05)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Separar títulos por divisão|
|39|Artilharia e Elencos|9,20 → 9,25 (+0,05)|9,25 → 9,25 (0,00)|9,45 → 9,45 (0,00)|Evitar quebra de coluna numérica|

## Tera TV · 15 telas

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar ao 10|
|---:|---|---|---|---|---|
|40|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Destacar entrada e falhas de conexão|
|41|Espera|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Indicar espera pelo organizador|
|42|Apresentação|9,85 → 9,85 (0,00)|9,50 → 9,55 (+0,05)|9,75 → 9,75 (0,00)|Testar pular com teclado|
|43|Transmissão|9,60 → 9,65 (+0,05)|9,45 → 9,45 (0,00)|9,90 → 9,95 (+0,05)|Repetir queda em Safari e na rede do trabalho|
|44|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|Testar apelidos longos com foco no envio|
|45|Chaveamento|9,40 → 9,45 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Revisar caminhos da repescagem|
|46|Estatísticas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Fixar nomes em colunas estreitas|
|47|Jogadores|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Comparar reservas e titulares|
|48|Súmula e estatísticas|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Manter cabeçalho durante rolagem|
|49|Súmula e acontecimentos|9,50 → 9,50 (0,00)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|Voltar ao lance após replay|
|50|Súmula e notas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Alinhar notas e nomes longos|
|51|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Preservar posição ao trocar série|
|52|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Testar estados de encerramento|
|53|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Destacar retorno à sala|
|54|Final e taça|9,75 → 9,80 (+0,05)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|Conferir corte da taça com 150%|

## Reprodução

Os deltas das médias foram calculados antes do arredondamento. As notas de cada tela usam os índices de 0 a 54 do arquivo da matriz.

- Instale as dependências com `npm install` e `npm --prefix tv ci`. Execute `npm run build`, `npm --prefix tv test`, `node tv/wallet.test.js`, `node tv/timeline.test.js` e `node tv/fluidez.mjs`. Em scripts, rode com Node os arquivos expansion.cjs, shared-clubs.mjs, limoeiro.mjs, rebotes-casos.mjs, replay-aereo.mjs, controles-campo.mjs e transicoes.mjs.
- Para as quatro velocidades, use `node scripts/radar-regression.mjs 0 6 9234117 true full` e `node scripts/radar-regression.mjs 0 6 9405824 true live`. Para a reserva, use `node scripts/radar-regression.mjs 0 25 S E M --audit` com i de 0 a 11, S igual a 67451891 + 3313 × i, E true quando o resto de i por 4 é 2 ou 3 e false nos demais casos. M full nos pares e live nos ímpares. Para os 115 gols, use App.jsx de 5197434 com o worker de b6b6526 e a série de estresse anterior de seis lotes, S igual a 30505611 + 2153 × i. A margem histórica usa window.margin.
- Rode `node scripts/duelos-dirigidos.mjs press I` de 0 a 5. Para as duas séries extras, substitua apenas a base 723580 por 98193 e 121217 em cópias temporárias do script na mesma pasta. Teste decoy de 0 a 11. Rode `node scripts/reposicoes.mjs 0 foul` com os lados 0 e 1 e os modos foul e corner.
- Use Playwright disponível no Node e CHROMIUM_PATH apontando para o binário. Execute `node scripts/pc/review.mjs chromium` com PC_VIEW no formato 1366x768, PC_OUT para a pasta de saída e PC_PACKETS para um arquivo JSON. PC_SHOTS=1 grava imagens. Sem PC_VIEW a rotina também testa as apresentações e o zoom CSS. Com WebKitGTK, MiniBrowser, DISPLAY e o arquivo gerado, rode `node scripts/pc/webkit-replay.mjs pacotes.json`. O servidor e a instrumentação ficam em cópia temporária. O canal de atualização automática do Vite registrou falha local no Chromium. A navegação, os WebSockets da TV e os ensaios foram verificados separadamente.
- Para Windows use um monitor na escala nativa desejada, zoom padrão do navegador e PC_VIEW ausente. Em PowerShell, defina `$env:PC_WINDOWS_SCALE='125'` e execute `node scripts/pc/review.mjs chromium`. Repita com 150 após alterar a escala no sistema. O teste usa janela gráfica sem emulação de viewport e confere a densidade efetiva. O ambiente Linux recusou corretamente a execução nativa. Ainda é preciso confirmar as configurações do monitor e revisar as capturas.
- Para FPS, use PC_FPS=1 com `node scripts/pc/clock.mjs`. Para latência inicie o Vite local em 5173 e o servidor da TV em 8899 com LOCAL_TEST=1. Rode `node scripts/pc/return-viewer.mjs` e `node scripts/tv-latency.cjs` em condições normais e o último novamente com IMPAIRED=1.

## Prompt para continuar

Continue o FutTera em Bnpm1/copa-tera na main. Confira o HEAD e o que mudou desde o motor b6b6526. Leia CONVERSA-COPA-TERA.txt, AVALIACAO-IA-SEM-BOLA.md, AVALIACAO-COBERTURA-21.md e AVALIACAO-CAMPO-30.md. Antes de cada bloco registre minhas mensagens, suas respostas e o próximo passo no TXT. Preserve os 13 clubes, Copa, Liga, saves e Tera TV. Retome as 30 prioridades. Primeiro investigue 9×11 mandante perdendo na série 121217, apoio ofensivo em faltas curtas, recepções do volante e corridas falsas por posse única com controle pareado. Use o CSV dos 115 gols para medir trajetória de punho independente da bola, depois defesas consecutivas, rebotes, física e xG de fortes curtos livres e rasteiras em sementes inéditas. Valide Windows nativo em 125% e 150% com PC_WINDOWS_SCALE, FPS e rede do trabalho no equipamento real. Repita WebKitGTK e se possível Safari. Refaça as 55 telas em nove janelas, os 21 critérios e as quatro velocidades, com notas anteriores, atuais, deltas e evidências. Execute testes e build. Atualize o TXT e o próximo prompt. Publique na main e sincronize as dez branches apenas por avanço seguro, preservando divergências.

# FutTera · Decisões em campo e transmissão

19/12/2026 · [Base 05d2489](AVALIACAO-CAMPO-30.md) · [Motor e interface b1e1545](https://github.com/Bnpm1/copa-tera/commit/b1e154541a1836ce3b4fe144453471131bf4efea) · [Renderização 5a50da3](https://github.com/Bnpm1/copa-tera/commit/5a50da310e23a18bf61f37bc213e1810a9eb815f)

A mudança mais forte foi a marcação na saída de falta curta. Houve mais parceiros em movimento e mais recepções após corridas falsas, embora a maioria das brechas ainda se perca. As defesas consecutivas, a pressão após perda e a distância antes da cobrança merecem nova intervenção. Nenhuma média atingiu a meta.

## O que mudou e o que está parcial

|Pedido|Comportamento entregue|Limite observado|
|---|---|---|
|1–3|O portador pode abandonar a condução se vir uma brecha com espaço, linha livre, marcador deslocado e receptor em posição legal. Projeta chegada e compara rota de saída.|A previsão usa candidatos locais, sem simular toda a posse seguinte.|
|4–7|Volante de apoio, atacante de profundidade e terceiro jogador procuram destinos distintos. A tabela deixou de depender de um ciclo de minutos e considera pressão e caminho da devolução.|Mais apoios não garantem quebra da linha.|
|8|A atração do marcador entra na escolha do passe. 18 aberturas completas em 26 usos ante 12 em 19.|Pouco efeito nos pares controlados.|
|9–11|O ponta entra quando o lateral passa e o volante equilibra profundidade e proteção.|Trocas circunstanciais. A continuidade pelo volante e a recomposição do lateral ficaram fracas.|
|12–14|Segundo defensor protege o centro atrás da pressão. O bloco fecha corredores e o primeiro defensor ajusta a perseguição após perda.|Na janela de 5 s, 58/229 → 47/215 recuperações. Após controle do lateral, 4/18 → 1/22. O teste inclui disputas breves. Não há ganho demonstrado de pós-perda.|
|15–16|Com duas expulsões, a equipe limita a distância do meio para a zaga inclusive na própria posse. A linha sobe quando há espaço.|11 de 18 pares mais compactos, sete piores. Foram retirados os dois últimos jogadores de linha da lista de teste.|
|17–19|O item 17 veio da lista anterior de técnicos. Risco, pressão e largura orientam movimentos. O peso de cada corredor rival decai durante a partida.|Adaptação local, sem aprendizado persistente.|
|20|Apoios curtos e marcadores distintos na montagem da reposição, correção do perseguidor na saída e movimentação do cobrador.|Parte da lógica é compartilhada. Pênaltis e cada rotina de bola parada ainda não tiveram reformulação individual completa.|
|21–23|O goleiro lê o perigo central em cruzamentos. As duas luvas usam previsão inicial, reação, deslocamento lateral, altura e extensão limitada.|Mãos compartilham plano de extensão. A geometria participa da classificação da defesa, mas não decide sozinha o placar.|
|24–26|Tempo de recuperação depende do esforço anterior, aterrissagem e apoio. Defesas baixas admitem ajuste de pés.|Poucas sequências, inversões e quedas precisam de ensaios pareados.|
|27–28|O desvio compara seis destinos e tempos de chegada, considerando impulso do chute e jogadores próximos.|A fração de sobras que ficou com o ataque aumentou. Não demonstrou vantagem defensiva estável.|
|29|115 casos históricos reproduzidos e classificados individualmente por geometria no CSV.|Revisão computacional. Falta ver cada interseção em câmera lenta.|
|30–32|xG varia por técnica, distância e pressão. Altura, curva, potência do desvio e resposta física variam com a execução.|Sem validação externa de arrasto ou de toda a distribuição de finalizações.|
|33–35|Reação, cansaço, frenagem e mudança de direção afetam a trajetória. O teste de massa e impulso foi mantido.|A base de colisões já usava massa. Não houve substituição completa do solucionador nem prova de ausência de saltos em toda partida.|
|36–39|Identidade de Copa, Liga e TV, painéis, cabeçalhos, contraste, campos, tabelas e convite. Próximo confronto com escudos e esquemas, líderes da Liga e consulta dos titulares.|Há telas que receberam apenas estilos compartilhados. Não houve 55 reconstruções independentes.|
|40–42|Textura, faixas de corte, redes e luz no campo, camisas numeradas, braços, placar e faixa de xG de chutes concluídos.|Validar contraste e sobreposição em congestionamento e com uniformes personalizados.|
|43–45|Controles da entrada, foco de câmera suavizado, destaque do gol, pódio e cerimônia.|As entradas usam as ondas existentes. O arquivo histórico depende dos dados do replay antigo. Faltam variações de premiação.|
|46–47|Cache limitado a 48 camisas por Canvas, separação visual termina quando estável. Grades adaptativas e faixas compactas.|Sem garantia de 60 FPS constantes e sem Windows nativo.|
|48|O espectador descarta histórico de interpolação e atraso obsoletos após interrupção. Retorno automático pelo convite preservado.|Rede local. Falta Safari e internet real com vários aparelhos.|
|49–50|Narração sob demanda com tratamento de erro, acesso ao próximo jogo e consulta sem habilitar inscrições na Liga.|O arquivo principal cresceu 0,22 kB sem compressão. Falta medir memória em sessões extensas e navegar manualmente por todos os fluxos.|

## Comparação do motor

Seis partidas completas e seis progressivas de estresse por versão. Ações distintas mudam o número de amostras. A cobertura usa a definição do relatório anterior. Distâncias em decímetros virtuais. As velocidades 0,5×, 1×, 2× e 4× compartilham a simulação. Foram 527.792 amostras de reprodução, sem falha do verificador, pico de 2,958 dm por passo em 1×.

|Medida|Base|Atual|
|---|---:|---:|
|Conduções|2.284|2.243|
|Cobertura|83,93%|86,40%|
|Distância ao defensor|35,73|35,98|
|Apoios em movimento|6,53|6,85|
|Defensores em movimento|7,52|7,76|
|Preparações de falta|38|53|
|Cobertura na preparação|86,84%|92,45%|
|Distância na preparação|37,64|46,70|
|Apoios na preparação|7,84|8,28|
|Saídas de falta|33|45|
|Apoios na saída|5,88|6,27|
|Três ou mais apoios|33/33|44/45|
|Cobertura na saída|84,85%|97,78%|
|Distância na saída|44,91|35,96|
|9 × 11, semente 723580|101,75|93,33|
|9 × 11, semente 98193|106,29|93,96|
|9 × 11, semente 121217|107,39|94,50|

A primeira versão piorou a distância nas faltas. A segunda baixou para 33,43 mas perdeu cobertura em condução (82,23%). A terceira recuperou a cobertura com o segundo defensor. No caso 121217 com mandante perdendo, 221,75 → 86,65, com 18 e 115 observações. No visitante perdendo de 723580 houve piora de 73,40 para 106,55. São médias de blocos, sem prova de ganho individual universal.

## Gols, goleiros e previsão

[115 gols com as duas margens](evolucao-50/luvas-115.csv) · [Amostras e pares](evolucao-50/amostras.json) · [Matriz de telas](evolucao-50/matriz.csv)

A série histórica não é a bateria atual. Na reprodução da série antiga, conferi semente, partida, chute e margem original com tolerância de 0,001 dm. Na instrumentação histórica, a estimativa inicial seguia a altura da bola. O novo plano usa aproximadamente os primeiros 16% do voo e procura a menor distância a partir de 56%, antes da linha e após o início da reação. A margem independente desconta 6 dm. Foram 64 fora e 51 interseções, incluindo 25 fortes, 11 pênaltis, 11 rasteiras, duas de peito, uma falta e uma cabeçada. Não se alteraram resultados históricos. Interseção é hipótese de toque, sem prova de defesa ou de erro.

|Indicador|Base 300|Atual 300|Outras 100|
|---|---:|---:|---:|
|Chutes|3.931|3.848|1.356|
|Gols / xG|675 / 654,60|619 / 637,12|230 / 218,13|
|Brier por chute ↓|0,10289|0,09789|0,09847|
|Faltas, gols / xG|3 / 4,94|2 / 3,53|2 / 1,52|
|Fortes, gols / xG|180 / 168,56|144 / 158,61|63 / 56,17|
|Rasteiras, gols / xG|176 / 166,20|173 / 167,93|63 / 61,33|
|Defesas por pés / corpo / mãos|338 / 398 / 274|362 / 393 / 275|125 / 145 / 108|
|Defesas em sequência|9|4|3|
|Inversões|29|30|12|
|Sobras de defesa ganhas pelo ataque|51/231|59/220|16/92|
|Recepções após corrida seguida|25/1.129|36/1.170|7/359|
|Gols na janela ampla|217|181|69|
|Gols com interseção da luva|sem medição|117|43|

O Brier mede o erro quadrático por chute. A composição das chances mudou. As 100 partidas extras inverteram o sinal do erro de chutes fortes. Duas conversões em 114 faltas são insuficientes para um novo ajuste isolado. Das 59 sobras ganhas pelo ataque, a opção de finalizar apareceu 38 vezes contra 42 em 51 antes. Houve 15 reciclagens contra sete. Isso reduz oportunidades de segunda defesa. Faltam testes que repitam a mesma segunda bola nos dois motores. Nos 16 pares de corridas falsas com identidade comparável, nenhum parceiro recebeu em nenhuma variante. A taxa bruta não mede causalidade ou posses únicas.

## Produção e experiência

|Canvas em Chromium Linux|0,5×|1×|2×|4×|
|---|---:|---:|---:|---:|
|FPS do relatório anterior|56,18|55,80|56,79|59,20|
|Antes do cache, mediana de três|57,78|58,20|57,60|58,74|
|Depois, mediana de três|58,40|58,60|58,48|58,80|
|Intervalo p95 depois, ms|17,2|18,2|19,4|20,9|

Cinco segundos por velocidade em cada rodada. O contador filtra o gramado para não contar camisas como quadros. A medição é do desenho do Canvas no ambiente de teste. Em 4× ficou abaixo do relatório anterior. Em 1× o p95 subiu de 17,2 para 18,2 ms. Não foi medido o monitor do usuário.

- No teste final de rede local, mediana/p95 de 12,54/23,49 ms. Com atraso variável, reordenação e 64 descartes em 518 quadros recebidos, 43,98/60 ms. Uma execução anterior chegou a p95 de 176,75 ms com perturbação. A carga varia. Dez espectadores em 24 jogos receberam 72.000 quadros em duas horas simuladas, cerca de 67 s de execução. Passaram também entrada tardia, isolamento, retorno automático, saldo e encerramento.
- WebKitGTK em Linux com WebSocket local passou na queda durante replay, avanço após a retomada, identidade e desenho. Windows nativo indisponível. Zoom CSS de 125% e 150% sem excesso no ensaio de apresentação. Foram 34 apresentações em 17 esquemas. Os 495 casos de Chromium conferem conteúdo, largura do documento e cortes de botões, com capturas amostradas. Detectaram e permitiram corrigir três cortes no elenco. Não validam cada fluxo interativo, leitor de tela ou tamanho de celular.
- Build de produção com 204 confrontos por formação no ensaio de equilíbrio. Entrada principal 498,48 → 498,70 kB e gzip 179,07 → 178,99 kB. Narração da interface carregada sob demanda, 10,20 kB. O build também emite um artefato de narração do worker. Motor e narração responderam 200 na prévia com jogo iniciado. Publicação no GitHub não confirma implantação no site.
- Passaram expansão, clubes, Limoeiro, restauração, migração, escalações, trocas, 13 clubes, torneio de 78 jogos, Série D de 380 jogos, rebotes, replay aéreo, reposições dos dois lados, transições, controles, fluidez, servidor, linha do tempo e carteira. Dados de teste sem leitura das contas reais. O teste de escanteio agora verifica reposição e primeiro toque mesmo se o passe curto for interceptado antes do cruzamento.

### Reprodução

Em scripts/radar-regression.mjs, usar início 0, fim 6, sementes 9234117 full e 9405824 live com estresse. Para auditoria, fim 25, opção --audit, sementes 67451891 + 3313 × i para i de 0 a 11. Em i ímpar usar live, nos demais full. Estresse quando o resto por quatro for 2 ou 3. Para as 100 extras trocar a base por 83471663 e usar i de 0 a 3. Em scripts/duelos-dirigidos.mjs, usar press 0 a 5 com PRESS_SEED igual às três sementes da tabela e decoy 0 a 11. Em scripts/pc/review.mjs usar chromium e PC_VIEW por resolução do CSV. PC_FPS=1 em scripts/pc/clock.mjs.

No JSON, chutes traz [tentativas, gols, soma xG, Brier], corridas [casos, recepções], aberturas [usos, completos], linhas [semente, cenário, n anterior, distância anterior, n atual, distância atual]. Cenários 0/1 perdendo, 2/3 empate, 4/5 vencendo. Par indica mandante, ímpar visitante. Pares de corrida registram espaço, recepção, espaço do parceiro e seguimento, cada medida com e sem o estímulo. fpslog e sprite são as execuções antes e depois do cache. Variações das notas calculadas sobre as médias exibidas.

## Avaliação individual
Notas editoriais em passos de 0,05. A comparação parte da última coluna de AVALIACAO-CAMPO-30.md. Média simples sem ponderar a importância da tela. A escala é subjetiva. A matriz verifica geometria, não atribui pontos. Mantive a geral quando a mudança foi só de aparência e a responsividade quando não identifiquei ganho específico de adaptação. Nenhum teste de zoom substitui o Windows.
|Dimensão|Antes|Atual|Δ|Meta|
|---|---:|---:|---:|---:|
|IA|9,674|9,690|+0,016|9,90|
|Visual|9,451|9,546|+0,095|9,80|
|Responsividade|9,425|9,436|+0,011|9,85|
|Geral|9,476|9,494|+0,018|9,85|

### Inteligência artificial

|Critério|Antes → atual (Δ)|Evidência e limite para 10|
|---|---|---|
|Escolha de passe|9,75 → 9,85 (+0,10)|O passe pode substituir condução se a linha for visível. Aberturas completas 12 → 18. Falta isolar a decisão com a mesma defesa.|
|Memória dos duelos|9,50 → 9,50 (0,00)|Repetição passou de 0,50 a 0,68 no controle. Falta medir desarme no jogo seguinte ao duelo.|
|Recuperação do goleiro|9,75 → 9,70 (-0,05)|O apoio após a queda varia com a aterrissagem. Apenas 4 sequências contra 9. Comparar tempos e lado do segundo disparo.|
|Segunda bola|9,75 → 9,75 (0,00)|59 de 220 sobras voltaram ao ataque. Verificar se a zona escolhida realmente favorece o defensor.|
|Inércia|9,75 → 9,75 (0,00)|Pico abaixo de 3 dm por passo a 1×. Medir curvas fechadas com fadiga e inversão em gramado molhado.|
|Corrida falsa|9,55 → 9,65 (+0,10)|Recepção passou de 2,21% a 3,08%. Nos 16 pares não houve recepção. Ainda falta efeito causal reproduzível.|
|Domínio de bola|9,75 → 9,75 (0,00)|Sem falha de continuidade na bateria. Verificar domínio de coxa seguido de giro e o primeiro toque sob pressão.|
|Orientação corporal|9,45 → 9,50 (+0,05)|Orientação entra na aproximação. Conferir a diferença entre tronco e olhar nos giros de costas.|
|Decisão defensiva|9,95 → 9,90 (-0,05)|Cobertura subiu e a distância média das três séries caiu, mas 7 de 18 pares pioraram e a recuperação em 5 s caiu.|
|Cara a cara|9,70 → 9,70 (0,00)|Apoio dos pés e posicionamento mudaram. Separar encontro frontal de cruzamento com atacante livre.|
|Personalidade dos técnicos|9,50 → 9,55 (+0,05)|Pressão, largura e risco afetam destinos. Com risco variado, 15, 13 e 11 chutes numa semente. Repetir em outros clubes.|
|Contato físico|9,75 → 9,75 (0,00)|Três massas responderam de forma distinta. Falta medir velocidade de saída nos choques em cadeia.|
|Dribles|9,60 → 9,60 (0,00)|O portador pode preferir a brecha. Falta comparar a taxa de drible bem-sucedido sem sacrificar progressão.|
|Interceptações|9,70 → 9,70 (0,00)|Escanteio curto interceptado e sobra disputada aos 92. Medir cortes incorretos com bloqueador em movimento.|
|Construção coletiva|9,85 → 9,90 (+0,05)|Mais apoios durante a condução e a cobrança. Apenas 1 de 10 passes ao volante foi seguido da ação medida.|
|Bloqueios|9,60 → 9,65 (+0,05)|Plano das mãos independente da amostra atual. Rever as 51 interseções históricas e validar contato por pé e tronco.|
|Bola aérea|9,80 → 9,80 (0,00)|130 posições de replay verificadas. Comparar antecipação do goleiro com a escolha de ficar na linha.|
|Bolas paradas|9,90 → 9,90 (0,00)|Cobertura da saída em 44 de 45, mas distância na preparação piorou. Validar variações por pé e pressão lateral.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Sem novo experimento que separe torcida, mando e cansaço.|
|Equilíbrio da Liga|9,50 → 9,50 (0,00)|17 formações no build. Faltam temporadas encadeadas com promoção e queda nas quatro séries.|
|Adaptação coletiva|9,75 → 9,80 (+0,05)|Memória recente dos corredores e recomposição em inferioridade. Repetir expulsando zagueiros e volantes diferentes.|

### Copa Tera

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|O que foi avaliado|Falta para 10|
|---|---|---|---|---|---|---|
|0|Início|9,30 → 9,55 (+0,25)|9,35 → 9,45 (+0,10)|9,30 → 9,45 (+0,15)|Confronto com escudos e formações|Conferir o confronto depois da virada de fase|
|1|Campeonato|9,35 → 9,45 (+0,10)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Cartões de confronto|Separar fases e próxima partida|
|2|Criar campeonato|9,55 → 9,60 (+0,05)|9,65 → 9,65 (0,00)|9,60 → 9,60 (0,00)|Painéis e campos|Conferir foco ao criar com 13|
|3|Amistoso|9,35 → 9,40 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Seletores de mando|Reduzir rolagem da escalação|
|4|Ao Vivo|9,70 → 9,85 (+0,15)|9,50 → 9,60 (+0,10)|9,90 → 9,95 (+0,05)|Camisas, placar e xG|Verificar placar e nomes em jogadas congestionadas|
|5|Apresentação|9,70 → 9,80 (+0,10)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|Contraste da escalação|Conferir saída por teclado|
|6|Fim de jogo|9,30 → 9,35 (+0,05)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Tabelas e painéis|Destacar resultado e próximo jogo|
|7|Replay|9,50 → 9,70 (+0,20)|9,50 → 9,50 (0,00)|9,80 → 9,90 (+0,10)|Câmera de acompanhamento|Medir a frequência de troca das legendas|
|8|Jogadores|9,40 → 9,50 (+0,10)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Filtros e cabeçalho|Manter filtros visíveis|
|9|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|Sem nova composição|Conferir atributos em janela baixa|
|10|Times e identidade|9,90 → 9,90 (0,00)|9,75 → 9,75 (0,00)|9,85 → 9,85 (0,00)|Escudos preservados|Verificar escudos com alto contraste|
|11|Tática|9,50 → 9,55 (+0,05)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Contraste dos controles|Rever arraste nas bordas|
|12|Editar elenco|9,25 → 9,35 (+0,10)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Formulários e linhas|Fixar ações sem cobrir nomes|
|13|Mercado|9,45 → 9,50 (+0,05)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Painéis e seleção|Comparar propostas lado a lado|
|14|Histórico|9,40 → 9,50 (+0,10)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Leitura das partidas|Medir abertura de acervo extenso|
|15|Almanaque|9,35 → 9,45 (+0,10)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|Hierarquia dos cartões|Encurtar caminho até o recorde|
|16|Impacto e Dados|9,35 → 9,40 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Painéis de dados|Diferenciar séries sem depender de cor|
|17|Imprensa|9,35 → 9,45 (+0,10)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Título e cartões|Equilibrar título e resumo|
|18|Hall da Fama|9,40 → 9,50 (+0,10)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Cartões de títulos|Organizar por edição com filtro fixo|
|19|Artilharia e Elencos|9,30 → 9,40 (+0,10)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Cabeçalho e filtros|Fixar filtros em acervo longo|
|20|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|Campo tático preservado|Conferir nomes nas laterais|
|21|Inscrições|9,55 → 9,60 (+0,05)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|Prévia e controles|Destacar vagas restantes|
|22|Configurações|9,25 → 9,35 (+0,10)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Painéis e contraste|Agrupar atalhos e restauração|
|23|Estúdio da TV|9,30 → 9,35 (+0,05)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|Controles do estúdio|Testar prévia com chat|
|24|Cerimônia|9,65 → 9,80 (+0,15)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Pódio com iluminação|Conferir corte do pódio com movimento reduzido|

### Liga Tera

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|O que foi avaliado|Falta para 10|
|---|---|---|---|---|---|---|
|25|Campeonato|9,35 → 9,60 (+0,25)|9,40 → 9,50 (+0,10)|9,35 → 9,55 (+0,20)|Líderes, pontos e forma|Destacar acesso e descenso|
|26|Tabela|9,30 → 9,40 (+0,10)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Contraste das linhas|Fixar clube e cabeçalho|
|27|Rodadas|9,45 → 9,50 (+0,05)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Cartões dos jogos|Reduzir rolagem entre datas|
|28|Notas do jogo|9,50 → 9,60 (+0,10)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Cabeçalhos de coluna|Explicar os critérios de desempate|
|29|Amistoso|9,40 → 9,45 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Seletores de mando|Comparar reservas no pré-jogo|
|30|Ao Vivo|9,55 → 9,80 (+0,25)|9,45 → 9,55 (+0,10)|9,70 → 9,85 (+0,15)|Gramado, camisas e xG|Verificar pressão do placar em 4× com nomes longos|
|31|Jogadores|9,40 → 9,50 (+0,10)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Painéis de filtros|Conferir filtros de divisão|
|32|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|Identidades preservadas|Conferir nomes extensos|
|33|Mercado|9,35 → 9,40 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Seletores|Comparar custos na janela baixa|
|34|Histórico|9,55 → 9,65 (+0,10)|9,65 → 9,65 (0,00)|9,70 → 9,70 (0,00)|Cartões e cabeçalho|Agrupar por temporada|
|35|Almanaque|9,60 → 9,70 (+0,10)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Cartões de recordes|Medir busca em acervo longo|
|36|Impacto e Dados|9,35 → 9,40 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Contraste nos painéis|Identificar eixos com teclado|
|37|Imprensa|9,50 → 9,55 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Cabeçalho|Preservar contexto de divisão|
|38|Hall da Fama|9,35 → 9,45 (+0,10)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Títulos em cartões|Separar títulos por divisão|
|39|Artilharia e Elencos|9,25 → 9,55 (+0,30)|9,25 → 9,35 (+0,10)|9,45 → 9,65 (+0,20)|Consulta de titulares|Evitar quebra de coluna numérica|

### Tera TV

|ID|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|O que foi avaliado|Falta para 10|
|---|---|---|---|---|---|---|
|40|Convite e nick|9,25 → 9,50 (+0,25)|9,30 → 9,35 (+0,05)|9,20 → 9,25 (+0,05)|Convite com arte de campo|Destacar entrada e falhas de conexão|
|41|Espera|9,35 → 9,45 (+0,10)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Paleta da sala|Indicar espera pelo organizador|
|42|Apresentação|9,85 → 9,85 (0,00)|9,55 → 9,55 (0,00)|9,75 → 9,75 (0,00)|Escalação preservada|Testar pular com teclado|
|43|Transmissão|9,65 → 9,85 (+0,20)|9,45 → 9,55 (+0,10)|9,95 → 9,95 (0,00)|Câmera, placar e retomada|Repetir queda em Safari e na rede do trabalho|
|44|Chat|9,20 → 9,35 (+0,15)|9,25 → 9,25 (0,00)|9,30 → 9,35 (+0,05)|Mensagens alternadas|Testar apelidos longos com foco no envio|
|45|Chaveamento|9,45 → 9,50 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Partida em destaque|Revisar caminhos da repescagem|
|46|Estatísticas|9,45 → 9,55 (+0,10)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Tabelas numéricas|Fixar nomes em colunas estreitas|
|47|Jogadores|9,35 → 9,40 (+0,05)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Painel de atletas|Comparar reservas e titulares|
|48|Súmula e estatísticas|9,45 → 9,55 (+0,10)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Abas e colunas|Manter cabeçalho durante rolagem|
|49|Súmula e acontecimentos|9,50 → 9,55 (+0,05)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|Abas do relatório|Voltar ao lance após replay|
|50|Súmula e notas|9,45 → 9,55 (+0,10)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Abas e notas|Alinhar notas e nomes longos|
|51|Artilharia|9,30 → 9,40 (+0,10)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Alinhamento dos números|Preservar posição ao trocar série|
|52|Apostas|9,30 → 9,35 (+0,05)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Painel de apostas|Testar estados de encerramento|
|53|Encerramento|9,40 → 9,45 (+0,05)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Moldura do canal|Destacar retorno à sala|
|54|Final e taça|9,80 → 9,90 (+0,10)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|Luz da cerimônia|Conferir corte da taça com 150%|

# FutTera e Tera TV · Impulso

Desenvolvimento na main a partir de a529600. Foram incorporadas as atualizações concorrentes de 74f4541 e 5cedfd6. O escopo de autoria desta rodada não inclui o TeraClub. A referência de comparação é [Apoio](AVALIACAO-APOIO.md). O [histórico](CONVERSA-COPA-TERA.txt) e o [registro da rodada](impulso/REGISTRO-TECNICO.txt) mantêm os dois participantes e os próximos passos.

[Notas interativas](impulso/notas.html) · [21 critérios e 55 telas](impulso/notas.md) · [500 jogos](impulso/jogos.csv) · [Finalizações](impulso/chutes.csv) · [Interseções da rodada](impulso/intersecoes.csv) · [Reprodução dos chutes antigos](impulso/revisao-40.jsonl)

## O que mudou no campo

- A reação do goleiro após uma queda leva em conta o lado do apoio, a fadiga, a agilidade, o equilíbrio e o braço livre. A direção do impulso da luva varia com a compressão da bola e a extensão da mão. A cobertura do tórax cresce na altura dos ombros durante o apoio. No rebote de mão, o goleiro considera a chegada do segundo atacante.
- O bloco com nove jogadores corrige a própria distância ao centro das linhas. O lateral próximo da perda ganha prioridade na perseguição pela faixa. O marcador procura interceptar em cinco pontos do passe. O volante avalia em quantas respostas adversárias a saída continua livre. Um parceiro da corrida falsa reavalia três espaços após o deslocamento do marcador.
- O passe direto de um volante disputa a escolha com uma tabela ou triangulação. Nos doze jogos completos e progressivos foram 57 triangulações, ante 37 em Apoio e 60 na referência anterior. Houve uma tabela. As duas baterias usam sequências de jogo diferentes quando as decisões mudam.
- O motor calcula o ajuste de probabilidade por técnica usando exclusivamente os totais dos 300 comparáveis de Apoio. A razão de chances recebe 20 sucessos e 20 fracassos de regularização. A correção atua na estimativa do xG. Não há mudança de placar para fazer a previsão coincidir com a realização.
- A primeira otimização de colisões preserva a ordem de resolução. Cada candidato consulta as posições atuais de uma lista, incluindo as alterações de quem se moveu antes. O cálculo de velocidade que se repetia na curva e na frenagem é compartilhado. A cada amostra são reinicializadas as forças no mesmo espaço de memória.

### Recuperação entre chutes

|Intervalo|Repouso anterior|Repouso atual|Após mergulho anterior|Após mergulho atual|
|---|---:|---:|---:|---:|
|360 ms|12/12|12/12|8/12|10/12|
|620 ms|12/12|12/12|12/12|12/12|
|1.050 ms|12/12|12/12|12/12|12/12|
|1.750 ms|12/12|12/12|12/12|12/12|

Os dois erros restantes foram na rasteira e na colocada com inversão para y=258 em 360 ms. O [teste final](impulso/pares-final.json) produziu o mesmo resultado que o [primeiro](impulso/pares.json). Cada par mantém origem, alvo e trajetória inicial idênticos.

### Transições em 30 jogos

|Indicador|Apoio|Impulso|Variação em pontos percentuais|
|---|---:|---:|---:|
|Retomada em até cinco segundos|368/1.212 · 30,36%|344/1.178 · 29,20%|−1,16|
|Após perda dos laterais|35/115 · 30,43%|31/120 · 25,83%|−4,60|
|Continuidade do volante|21/55 · 38,18%|14/34 · 41,18%|+3,00|

[Semente 7831451](impulso/transicoes.txt). A proporção dos volantes subiu em menos oportunidades e houve sete continuidades a menos. Pressão e laterais regrediram. Não há base para elevar a nota coletiva por esses números.

### Regressão corrigida na reposição

Na primeira execução progressiva de 9405824 houve [uma falha de reposição](impulso/live.txt). No jogo de índice 1, fase 85, o cobrador estava preso junto à lateral entre dois companheiros. O ponto de chegada estava livre, mas o cobrador ficou em x=32 e y=214,16, a 311,11 dm da bola. O motor agora identifica a falta de progresso nas últimas 12 amostras e pede passagem aos companheiros para dentro do campo. Continua aplicando as restrições de velocidade e separação.

[Estado antes](impulso/reset-antes.json) · [Reprodução após](impulso/reset-depois.json) · [Progressivo](impulso/progressivo.txt) · [Completo](impulso/full.txt) · [Equivalência](impulso/equivalencia.txt)

Foram seis jogos em 9405824, incluindo o de índice 4, e seis em 9234117 nas velocidades 0,5×, 1×, 2× e 4×, sem erro após o ajuste. Os máximos de deslocamento do jogador por passo a 1× foram 2,958 e 2,957 dm. Os lotes de 500 jogos foram iniciados com o motor anterior à correção de saída da lateral e à otimização dos cálculos. As primeiras duas partidas de cada um dos lotes 0, 5, 12 e 16 foram repetidas após as alterações com igualdade dos registros auditados. Isso não comprova equivalência de todas as 500 partidas.

## Experiência de uso

|Área|Mudança utilizável|
|---|---|
|Liga|Ao acompanhar um clube na tabela, é possível alterar o placar do próximo confronto e ver posição, pontos e saldo recalculados, sem alterar os jogos salvos.|
|Rodadas e histórico|A distribuição de gols permite abrir uma partida pelo número de gols. O histórico usa apenas os jogos do filtro. A lista de atalhos mostra até seis partidas por faixa.|
|Almanaque|O gráfico compara até dez campanhas por aproveitamento, gols marcados ou gols sofridos por partida.|
|Artilharia e Impacto|Gols e assistências por setor acompanham a seleção atual de jogadores.|
|Mercado|A troca mostra a variação de cinco atributos na perspectiva de cada clube.|
|Elenco|Há atalhos com totais por setor e pesquisa por nome.|
|Imprensa e Hall|O placar da manchete traz os dois escudos. A galeria permite navegar pelas edições do campeão selecionado.|
|Configurações e cerimônia|A opção de leitura inclui uma prévia. A elevação da taça respeita a preferência por movimento reduzido.|
|Campo e replay|As linhas e o setor de visão agora aparecem acima da textura. Mudaram o balanço em curvas, o movimento de passe, chute e cruzamento, as pernas no salto e o braço de apoio do goleiro.|
|Tera TV|Cada espectador pode escolher um dos 22 jogadores e ver opções de passe e o mapa correspondente. A direção é estimada pelos dois quadros recebidos, ou pela posição da bola quando parado. A escolha fica no cliente.|
|Estúdio|O navegador solicita as ferramentas do transmissor ao abrir o estúdio ou ao restaurar um canal ativo. A verificação usou um socket interceptado localmente.|

[Projeção no celular](impulso/projecao-360.png) · [Projeção no desktop](impulso/projecao-1366.png) · [Histórico no celular](impulso/placares-360.png) · [Histórico no desktop](impulso/placares-1366.png) · [Jogador selecionado na TV](impulso/tv-360.png)

A [matriz Chromium](impulso/matriz/chromium.json) apresentou conteúdo sem excesso horizontal e sem corte de texto dos botões nas 605 combinações. Não houve reconstrução individual completa das 55 telas, nem execução de todos os fluxos nos onze tamanhos. O [teste de interação](impulso/controles-5.txt) conferiu projeção sem mutação, distribuição por setor e súmula em 360 e 1.366 px e seleção local da TV em 360 px. O primeiro ensaio encontrou um nome de componente duplicado. Outro falhou por tempo de inicialização sob carga. Uma execução adicional da TV usava a raiz de CSS errada, corrigida no roteiro. A matriz já utilizava o endereço correto.

## Duração, rede e memória

A [temporada no cliente](impulso/temporada.jsonl) utilizou 7.200.000 ms **virtuais** em 388,345 segundos efetivos sem contar a inicialização. Passou por 38 rodadas, quatro divisões, 80 times e 1.520 partidas em simulação compacta. Houve 153 medições. A memória JS usada foi de 12,43 MB após a primeira dezena para 182,87 MB ao fim, com pico de 195,28 MB. A temporada mantém os resultados em memória. Falta separar o custo dos resultados retidos de possíveis objetos que deveriam ter sido descartados. Não foi usado teste de duas horas reais.

O [WebKit 27.2](impulso/webkit.txt) passou com omissão de um em três quadros durante o trecho de replay, intervalo variável, reconexão, descarte de sequência antiga, nova partida e login após recarga. Não se repetiu uma transmissão prolongada com múltiplos espectadores. Windows nativo a 125% e 150% e Safari físico não estavam disponíveis.

## Desempenho da transmissão

|Velocidade|Apoio isolado|Ordem crescente|Ordem decrescente|Mediana JS crescente em ms|Intervalo p95 crescente em ms|
|---|---:|---:|---:|---:|---:|
|0,5×|33,48|10,20|22,11|16,1|248,0|
|1×|20,02|24,97|21,19|1,4|86,1|
|2×|25,54|18,14|23,37|8,8|104,1|
|4×|22,76|9,45|13,19|12,8|279,2|

[Medição crescente](impulso/fps.txt) · [Decrescente](impulso/fps-reverso.txt) · [Experimento CPU](impulso/fps-cpu.txt) · [CPU invertido](impulso/fps-cpu-reverso.txt)

Em ambas as ordens, 1× ficou acima da medição anterior e as outras três velocidades ficaram abaixo. A 1×, mesmo com mediana de desenho de 1,4 ms no primeiro ensaio, o intervalo p95 entre quadros atingiu 86,1 ms. O tempo dentro da função de desenho não explica toda a espera. O ensaio mede o envio de comandos JS e o intervalo de desenhos do gramado, não a apresentação de cada quadro pelo monitor. Foram janelas de cinco segundos em uma partida determinística, com trechos diferentes conforme a ordem. O ensaio de rasterização por CPU via willReadFrequently foi descartado porque piorou as quatro velocidades na ordem inversa. A meta de 60 FPS não foi atingida.

## Integração e navegação

O motor e as telas entraram em 781c358. A integração ba5a7a4 preservou o trabalho concorrente. As otimizações de 5f24943 antecipam a criação do worker ao abrir amistosos sem iniciar a partida. O estúdio passou a ser carregado sob demanda. O build completo passou antes da integração da carreira privada com 254,39 kB e 96,63 kB gzip. Após incorporar c2d3172 em af5d16b, o [build Vite](impulso/integracao-build.txt) passou com 255,40 kB e 97,14 kB gzip contra 273,03 e 103,87 de Apoio. Isso mede o arquivo principal. A sessão também usa módulos separados. Os [cinco testes da carreira](impulso/carreira.txt) passaram.

|Fluxo|Resultado antes da carreira privada|
|---|---|
|Amistosos e Liga|[Passou após repetição](impulso/apos-final.txt)|
|Saídas, Copa e criação de campeonato|[Passou](impulso/saidas-amistoso-final.txt)|
|Painel indisponível|[Passou](impulso/painel-indisponivel-final.txt)|
|Consultas e súmulas|[Passou](impulso/consultas-final.txt)|
|Produção|[Timeout de 30 s](impulso/producao-final.txt) e [sucesso isolado](impulso/producao-isolada.txt)|

A matriz e os fluxos acima antecedem a nova entrada autenticada. Na [repetição de produção integrada](impulso/producao-integrada.txt) o teste esperou pelo botão Jogadores. A [inspeção da entrada](impulso/entrada.txt) exibiu Failed to fetch. A sessão local depende do serviço na porta 8899. Não foi possível confirmar os fluxos autenticados nem eliminar os timeouts. Nenhuma regra de acesso foi desativada. Os [códigos de saída](impulso/testes.txt) preservam tentativas e repetições.

## Experimento separado

A [variante](impulso/variante.txt) dos 30 jogos chegou a 366/1223 recuperações em cinco segundos, 35/124 pelos laterais e 35/52 continuidades do volante. Ficou abaixo de Apoio em duas taxas e não passou pelos 500 jogos ou pelo teste de inferioridade. Ficou apenas em scripts/variante-pressao.mjs. Os resultados da versão publicada são os da tabela de transições.

## Situação dos 50 pedidos

|Pedidos originais|Situação e trabalho restante|
|---|---|
|1–5|Cobertura média e proporção de continuidades melhores. Faltam duas regressões individuais, fechamento em jogo aberto, pressão e recuperação lateral.|
|6–15|Triangulações e comparação de saídas avançaram. Falta vantagem nas recepções, trocas sustentadas, memória individual por adversário, técnicos e rotinas adaptativas.|
|16–25|Houve ganho nas defesas após queda e de corpo. Continuam 40 alertas de contato, queda nas defesas consecutivas e mais sobras ao ataque. Falta verificar os contatos em movimento e a disputa simultânea.|
|26–30|Brier menor nos três lotes. Persistem viés por técnica e limites de colisão, frenagem e fadiga. Uma reposição presa foi corrigida.|
|31–40|Interações e movimentos novos nas áreas listadas. Restam revisão visual individual, identidades dos estádios, clima, torcida, câmeras, entradas e premiações.|
|41–50|Pacote menor, temporada virtual, geometria e reconexão verificadas. Faltam 60 FPS, fluxos autenticados, acessibilidade manual, rede sustentada, Safari e Windows nativos.|

## Validação do motor

Os números de chutes incluem pênaltis durante o jogo e excluem desempates. Um Brier menor indica menor erro quadrático das probabilidades.

|Grupo|Jogos|Chutes|Gols|xG|xG − gols|Brier|Margem negativa|Corpo|Seguidas|Sobras ao ataque|
|---|---|---|---|---|---|---|---|---|---|---|
|comparável|300|3643|639|671,102|32,102|0,120528|24|160|6|41/185|
|independente|100|1250|224|220,493|-3,507|0,128210|12|41|1|15/52|
|inédita|100|1248|213|223,484|10,484|0,118738|4|52|0|11/73|

### Finalizações por técnica

Em cada grupo, gols / tentativas e xG. O Brier por técnica está em [amostras.json](impulso/amostras.json).

|Técnica|comparável|independente|inédita|
|---|---|---|---|
|cabeça|138/344 · 155,82|42/109 · 49,62|51/118 · 54,07|
|cavadinha|54/129 · 51,26|14/42 · 18,03|19/50 · 20,66|
|colocada|29/167 · 28,58|11/58 · 10,22|7/50 · 8,31|
|coxa|15/68 · 22,57|8/26 · 8,44|7/18 · 5,86|
|forte|92/1275 · 101,84|44/470 · 35,49|37/436 · 33,91|
|free|27/107 · 25,03|9/32 · 7,45|6/31 · 7,52|
|peito|74/353 · 76,26|22/109 · 23,25|26/121 · 25,97|
|pen|72/131 · 76,42|24/49 · 28,58|22/47 · 27,20|
|rasteira|138/1069 · 133,33|50/355 · 39,42|38/377 · 39,99|

### Controle do xG

Recalculei os mesmos chutes com o ajuste de Impulso removido. A inversão parte das probabilidades arredondadas, com erro residual de arredondamento. O experimento separa mudança de calibração de mudança no conjunto de oportunidades.

|Grupo|xG sem ajuste|xG ajustado|Brier sem ajuste|Brier ajustado|Δ Brier|
|---|---|---|---|---|---|
|comparável|732,40|671,10|0,121816|0,120528|-0,001288|
|independente|239,91|220,49|0,129523|0,128210|-0,001313|
|inédita|244,09|223,48|0,119920|0,118738|-0,001182|

### Inferioridade numérica

Distâncias médias em decímetros. Cada cenário tem o mesmo peso. Menor é melhor. Amostras de posição podem mudar quando muda a sequência dos lances.

|Semente|Cenário|Posições|Campo Vivo|Apoio|Impulso|Δ ante Apoio|
|---|---|---|---|---|---|---|
|723580|0|36|34,94|30,78|31,09|0,31|
|723580|1|111|31,32|34,47|34,63|0,16|
|723580|2|137|42,29|26,18|33,38|7,20|
|723580|3|86|36,33|26,45|23,19|-3,26|
|723580|4|116|34,35|30,91|25,36|-5,55|
|723580|5|116|37,59|35,75|29,96|-5,79|
|98193|0|111|26,43|23,42|28,81|5,39|
|98193|1|109|47,85|32,12|35,30|3,18|
|98193|2|107|41,05|35,72|38,99|3,27|
|98193|3|100|34,76|25,22|26,58|1,36|
|98193|4|102|39,60|31,01|27,61|-3,40|
|98193|5|98|32,58|29,07|23,41|-5,66|
|121217|0|104|34,90|29,86|21,73|-8,13|
|121217|1|95|37,07|26,51|30,25|3,74|
|121217|2|107|45,45|49,72|44,07|-5,65|
|121217|3|111|31,14|32,19|24,34|-7,85|
|121217|4|98|39,90|28,77|25,62|-3,15|
|121217|5|128|35,36|29,64|31,11|1,47|

Média de 29,75 dm. 2 de 18 casos acima de Campo Vivo. Com as expulsões de defensores, os seis resultados foram 23,26, 23,73, 29,20, 23,20, 22,71, 29,06 dm.

### Corridas falsas

Em 12 pares houve 18 situações comparáveis. Recepções com corrida e sem corrida, respectivamente, 1 e 1. Espaço médio do parceiro de 69,14 e 66,88 dm. Só entram lances com correspondência do marcador e dos participantes até a primeira divergência.

### Revisão individual dos 40 gols de Apoio

Com a trajetória antiga, houve 11 bloqueios calculados e 29 casos sem bloqueio. A coluna final mostra somente o contato na repetição. A experiência não recalcula o placar, os rebotes nem o restante do jogo. A margem é medida em dm, antes de qualquer bloqueio. Não confundir a ausência de bloqueio com a ausência de contato.

|Grupo|Semente do lote|Jogo|Chute|Técnica|Margem original|Novo bloqueio|
|---|---|---|---|---|---|---|
|comparável|67451891|9|1|pen|-0,992|sem bloqueio|
|comparável|67451891|10|12|peito|-1,188|mãos|
|comparável|67451891|19|4|peito|-1,231|sem bloqueio|
|comparável|67455204|0|0|peito|-0,044|sem bloqueio|
|comparável|67458517|12|10|pen|-0,739|sem bloqueio|
|comparável|67461830|18|3|pen|-1,146|mãos|
|comparável|67465143|23|7|coxa|-1,192|mãos|
|comparável|67471769|3|12|pen|-0,834|mãos|
|comparável|67478395|3|0|peito|-0,830|mãos|
|comparável|67478395|13|4|peito|-0,116|sem bloqueio|
|comparável|67478395|14|1|pen|-0,285|sem bloqueio|
|comparável|67478395|19|2|forte|-0,347|sem bloqueio|
|comparável|67478395|19|11|pen|-1,355|sem bloqueio|
|comparável|67481708|11|9|peito|-1,341|sem bloqueio|
|comparável|67485021|3|12|forte|-0,012|sem bloqueio|
|comparável|67485021|7|2|forte|-0,322|sem bloqueio|
|comparável|67485021|15|0|peito|-0,469|sem bloqueio|
|comparável|67485021|17|1|peito|-0,960|mãos|
|comparável|67488334|4|11|forte|-0,226|sem bloqueio|
|comparável|67488334|18|1|pen|-1,448|mãos|
|comparável|67488334|19|2|peito|-1,036|sem bloqueio|
|independente|83471663|10|1|peito|-1,293|sem bloqueio|
|independente|83471663|10|8|forte|-0,550|sem bloqueio|
|independente|83474976|3|14|forte|-1,964|mãos|
|independente|83474976|23|7|forte|-1,689|mãos|
|independente|83478289|3|20|forte|-2,226|mãos|
|independente|83478289|5|4|forte|-0,656|sem bloqueio|
|independente|83478289|17|14|forte|-1,285|sem bloqueio|
|independente|83478289|18|1|peito|-1,277|sem bloqueio|
|independente|83481602|7|11|forte|-0,301|sem bloqueio|
|inédita|4055462891|17|1|peito|-0,703|sem bloqueio|
|inédita|4055462891|20|16|pen|-1,111|sem bloqueio|
|inédita|1273616808|11|14|pen|-1,305|sem bloqueio|
|inédita|1273616808|14|2|peito|-0,593|sem bloqueio|
|inédita|1273616808|18|4|peito|-0,274|sem bloqueio|
|inédita|596870389|9|11|forte|-0,029|sem bloqueio|
|inédita|596870389|11|0|forte|-1,805|sem bloqueio|
|inédita|596870389|23|4|forte|-2,060|mãos|
|inédita|704962236|9|6|peito|-0,535|sem bloqueio|
|inédita|704962236|17|8|peito|-0,376|sem bloqueio|


## Avaliações individuais

As notas são avaliações editoriais provisórias. As colunas de tela mostram anterior → atual. O teste de 11 tamanhos mede conteúdo, largura e cortes de botões. Ele não avalia beleza, fluidez ou navegação completa em cada tamanho. As notas de referência vêm de Apoio e continuam provisórias. A geometria é desta versão. A contagem de botões inclui controles da página inteira. As observações de implementação não equivalem à execução de cada interação em todas as larguras. Os ganhos medidos e os problemas pendentes aparecem separadamente. Geral segue a avaliação original de cada tela. Médias das linhas em IA, visual, responsividade e geral de telas, respectivamente, 9,710, 9,590, 9,444, 9,538.

## 21 critérios de IA

|Critério|Anterior|Atual|Δ|Evidência|Para chegar a 10|
|---|---|---|---|---|---|
|Escolha de passe|9,85|9,85|0,00|57 triangulações e uma tabela em 12 jogos|Comparar escolhas com alternativas sob pressão e recuperar a frequência das tabelas.|
|Memória dos duelos|9,50|9,50|0,00|A auditoria dos 500 jogos não isolou memória|Medir se o mesmo jogador adapta a decisão a cada rival sem generalizar para outros.|
|Recuperação do goleiro|9,80|9,80|0,00|46/48 após queda, 10/12 aos 360 ms, seis consecutivas|Recuperar as duas inversões e demonstrar ganho em sequências naturais.|
|Segunda bola|9,80|9,80|0,00|41/185 rebotes ao ataque contra 32/169|Reduzir devoluções centrais e medir disputas com três ou mais concorrentes.|
|Inércia|9,75|9,75|0,00|Deslocamento máximo de 2,958 dm por passo a 1× no progressivo|Quantificar freada, curva e fadiga por atributo em cada velocidade.|
|Corrida falsa|9,65|9,65|0,00|Uma recepção em cada condição em 18 situações|Converter o espaço adicional em passes recebidos e finalizações.|
|Domínio de bola|9,75|9,75|0,00|14/34 continuidades do volante, sem isolamento do primeiro toque|Separar domínio orientado, bola alta e perda por pressão.|
|Orientação corporal|9,55|9,55|0,00|Movimento verificado em quatro velocidades, sem medida angular|Medir rotação antes do toque e deslizamento dos pés em vídeo.|
|Decisão defensiva|9,95|9,95|0,00|9×11 em 29,75 com duas regressões contra Campo Vivo|Rever 723580 cenário 1 e 98193 cenário 0 sem perder os demais.|
|Cara a cara|9,70|9,70|0,00|160 defesas corporais incluem situações além do mano a mano|Separar tempo de saída e fechamento de ângulo por distância.|
|Personalidade dos técnicos|9,55|9,55|0,00|Sem comparação controlada entre técnicos nesta rodada|Fixar elenco e variar técnico para medir risco, ritmo e substituições.|
|Contato físico|9,80|9,80|0,00|Oito repetições equivalentes após otimização|Validar impulso, equilíbrio e conservação de movimento em colisões múltiplas.|
|Dribles|9,60|9,60|0,00|Sem amostra dirigida de drible|Medir escolha de lado e retenção contra defensores com atributos distintos.|
|Interceptações|9,70|9,70|0,00|344 recuperações em 1178 perdas, indicador indireto|Medir cortes de linhas separadamente e recuperar pressão pós-perda.|
|Construção coletiva|9,90|9,90|0,00|37 para 57 triangulações, antes eram 60|Ampliar combinações de terceiro homem e trocas com compensação.|
|Bloqueios|9,75|9,75|0,00|40 gols sinalizados na nova amostra e 11 bloqueios na reprodução estática dos 40 antigos|Distinguir desvios parciais e falhas de contato em trajetórias contínuas.|
|Bola aérea|9,80|9,80|0,00|Finalizações por técnica no CSV, sem auditoria específica da disputa|Separar impulsão, marcação e qualidade do cruzamento nas cabeçadas.|
|Bolas paradas|9,90|9,90|0,00|Reposição destravada em 9405824|Comparar variação de rotinas por adversário e resistência à pressão curta.|
|Torcida e pressão|9,30|9,30|0,00|Sem ensaio isolando torcida|Comparar decisões sob pressão em casa e fora com os mesmos atributos.|
|Equilíbrio da Liga|9,50|9,50|0,00|1520 jogos em 38 rodadas virtuais comprovam execução|Comparar distribuição de pontos, acesso e rebaixamento em várias temporadas.|
|Adaptação coletiva|9,80|9,80|0,00|31/120 recuperações dos laterais e 14/34 continuidades do volante|Recuperar a faixa lateral e medir reorganização após expulsões e substituições.|

## 55 telas

|ID|Área|Tela|Visual|Responsividade|Geral|Δ V/R/G|Evidência|Para chegar a 10|
|---|---|---|---|---|---|---|---|---|
|0|FutTera|Início|9,55 → 9,55|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · 13–21 botões na página · Abertura do FutTera e menu|Testar perda de conexão antes de abrir um painel|
|1|Copa|Campeonato|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 13–13 botões na página · Chaveamento com a competição em andamento|Aproveitar mais espaço na semifinal em telas baixas|
|2|Copa|Criar campeonato|9,60 → 9,60|9,65 → 9,65|9,65 → 9,65|0 / 0 / 0|11/11 · 18–18 botões na página · Sorteio de preliminar para 13 clubes|Cobrir teclado em todos os formatos|
|3|Copa|Amistoso|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · 9–9 botões na página · Saída rápida, pulada e natural em scripts separados|Reduzir tempo de primeira partida em equipamento modesto|
|4|Copa|Ao Vivo|9,95 → 9,95|9,60 → 9,60|9,95 → 9,95|0 / 0 / 0|11/11 · 11–15 botões na página · Campo com sobreposição tática acima do gramado|Sustentar 60 FPS inclusive no zoom|
|5|Copa|Apresentação|9,80 → 9,80|9,60 → 9,60|9,65 → 9,65|0 / 0 / 0|11/11 · 38–48 botões na página · Apresentação com as linhas da formação|Examinar transições das 17 formações em aparelho físico|
|6|Copa|Fim de jogo|9,50 → 9,50|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 22–22 botões na página · Súmula e placar com dados simulados|Atalho entre notas e lances sem perder rolagem|
|7|Copa|Replay|9,75 → 9,75|9,50 → 9,50|9,95 → 9,95|0 / 0 / 0|11/11 · 24–24 botões na página · Traçado visível após a textura de campo|Conferir o ponto de início de cada replay|
|8|Copa|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 47–207 botões na página · Catálogo com escudos e atributos|Navegar por todo o catálogo apenas com teclado|
|9|Copa|Carta do atleta|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · 0–0 botões na página · Retrato e identidade da carta|Testar nomes personalizados muito longos|
|10|Copa|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|0 / 0 / 0|11/11 · 18–18 botões na página · Uniformes e identidade do clube|Comparação lado a lado do kit antes de salvar|
|11|Copa|Tática|9,55 → 9,55|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 13–13 botões na página · Escalação de teste preservada|Mostrar o motivo da substituição de titular|
|12|Copa|Editar elenco|9,55 → 9,55|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 55–55 botões na página · Atalhos por setor com contagem imediata|Transferir a navegação entre campos de um atleta pelo teclado|
|13|Copa|Mercado|9,65 → 9,65|9,55 → 9,55|9,60 → 9,60|0 / 0 / 0|11/11 · 7–7 botões na página · Comparação de ganhos e perdas em cinco atributos|Mostrar impacto por função do atleta na formação|
|14|Copa|Histórico|9,60 → 9,60|9,50 → 9,50|9,70 → 9,70|0 / 0 / 0|11/11 · 42–42 botões na página · Distribuição de gols com atalhos para a súmula|Paginar as partidas dentro de cada faixa de gols|
|15|Copa|Almanaque|9,50 → 9,50|9,40 → 9,40|9,35 → 9,35|0 / 0 / 0|11/11 · 3–3 botões na página · Aproveitamento, gols a favor e contra por edição|Identificar campanhas interrompidas em saves antigos|
|16|Copa|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 17–23 botões na página · Produção por setor acompanha os filtros|Acrescentar participação por 90 minutos com tempo válido|
|17|Copa|Imprensa|9,55 → 9,55|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · 1–1 botões na página · Placar com os dois escudos na manchete|Considerar a força do adversário no texto|
|18|Copa|Hall da Fama|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 11–11 botões na página · Campeão mais recente e acesso às edições|Comparar sequências de diferentes torneios|
|19|Copa|Artilharia e Elencos|9,40 → 9,40|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 7–7 botões na página · Alternância entre gols e assistências por setor|Fixar posição ao mudar de critério|
|20|Copa|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|0 / 0 / 0|11/11 · 0–0 botões na página · Escalação em campo|Testar troca por teclado em telas pequenas|
|21|Copa|Inscrições|9,60 → 9,60|9,60 → 9,60|9,50 → 9,50|0 / 0 / 0|11/11 · 6–6 botões na página · Inscrições com formulário existente|Tratar erro de validação junto ao campo correspondente|
|22|FutTera|Configurações|9,45 → 9,45|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 4–4 botões na página · A matriz monta o painel de save. A prévia de leitura fica no diálogo completo|Conferir recuperação offline de saves grandes|
|23|FutTera|Estúdio da TV|9,35 → 9,35|9,30 → 9,30|9,40 → 9,40|0 / 0 / 0|11/11 · 3–3 botões na página · Carregamento do transmissor sob demanda|Retomar após suspensão de aba em Safari|
|24|Copa|Cerimônia|9,85 → 9,85|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 2–2 botões na página · Elevação da taça respeita movimento reduzido|Conferir todas as premiações sob zoom|
|25|Liga|Campeonato|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|0 / 0 / 0|11/11 · 1–1 botões na página · Campanha e temporada em andamento|Comparar automaticamente edições completas consecutivas|
|26|Liga|Tabela|9,50 → 9,50|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · 3–4 botões na página · Placar hipotético do próximo jogo sem gravar resultados|Projetar vários jogos da rodada juntos|
|27|Liga|Rodadas|9,55 → 9,55|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · 92–92 botões na página · Histograma por total de gols abre partidas da rodada|Separar partidas simuladas e pendentes no filtro por clube|
|28|Liga|Notas do jogo|9,65 → 9,65|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 0–0 botões na página · Seleção de notas por partida|Destacar variação da nota em relação às últimas cinco|
|29|Liga|Amistoso|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 9–9 botões na página · Amistoso com retorno à Série D|Repetir retorno após trocar de divisão durante temporada|
|30|Liga|Ao Vivo|9,90 → 9,90|9,55 → 9,55|9,85 → 9,85|0 / 0 / 0|11/11 · 11–15 botões na página · Campo da Liga com controle adaptativo|Medir velocidade de troca de times na mesma sessão|
|31|Liga|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 47–207 botões na página · Busca de jogadores na Liga|Persistir seleção entre divisões sem ocultar resultados|
|32|Liga|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|0 / 0 / 0|11/11 · 55–55 botões na página · Atalhos no elenco de clubes da Liga|Confirmar trocas pendentes ao sair do editor|
|33|Liga|Mercado|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · 7–7 botões na página · Variação de atributos dos atletas da Liga|Conferir desequilíbrio financeiro em várias temporadas|
|34|Liga|Histórico|9,75 → 9,75|9,65 → 9,65|9,85 → 9,85|0 / 0 / 0|11/11 · 43–43 botões na página · Distribuição de placares na seleção da Liga|Ampliar navegação entre rodadas pela súmula|
|35|Liga|Almanaque|9,75 → 9,75|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · 3–3 botões na página · Gráfico de rendimento por temporada|Diferenciar divisões em campanhas com acesso|
|36|Liga|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 17–23 botões na página · Participação por setor no recorte da Liga|Normalizar percentuais por minutos efetivos|
|37|Liga|Imprensa|9,65 → 9,65|9,45 → 9,45|9,60 → 9,60|0 / 0 / 0|11/11 · 5–5 botões na página · Manchete com placar da divisão|Criar linha do tempo de notícias por clube|
|38|Liga|Hall da Fama|9,50 → 9,50|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 11–11 botões na página · Galeria de títulos com filtros de edição|Mostrar aproveitamento das quatro divisões na mesma visão|
|39|Liga|Artilharia e Elencos|9,55 → 9,55|9,35 → 9,35|9,65 → 9,65|0 / 0 / 0|11/11 · 14–14 botões na página · Produção ofensiva agrupada por setor|Preservar seleção entre filtros de temporada|
|40|TV|Convite e nick|9,50 → 9,50|9,35 → 9,35|9,30 → 9,30|0 / 0 / 0|11/11 · 2–2 botões na página · Entrada do espectador e apelido|Confirmar reconexão no Safari de dispositivo físico|
|41|TV|Espera|9,45 → 9,45|9,30 → 9,30|9,25 → 9,25|0 / 0 / 0|11/11 · 9–9 botões na página · Sala antes do início da transmissão|Anunciar o início para leitores de tela|
|42|TV|Apresentação|9,85 → 9,85|9,55 → 9,55|9,75 → 9,75|0 / 0 / 0|11/11 · 25–25 botões na página · Escalações transmitidas no navegador|Conferir retratos em zoom de 150% no Windows|
|43|TV|Transmissão|9,95 → 9,95|9,55 → 9,55|9,95 → 9,95|0 / 0 / 0|11/11 · 14–14 botões na página · Seleção de jogador conectada ao mapa de ocupação|Transmitir orientação real em vez de estimar pela trajetória|
|44|TV|Chat|9,35 → 9,35|9,25 → 9,25|9,35 → 9,35|0 / 0 / 0|11/11 · 19–19 botões na página · Chat na tela de transmissão|Conferir teclado virtual e mensagens longas em Safari|
|45|TV|Chaveamento|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 14–14 botões na página · Chaveamento da transmissão|Acesso por teclado diretamente a cada etapa|
|46|TV|Estatísticas|9,60 → 9,60|9,35 → 9,35|9,55 → 9,55|0 / 0 / 0|11/11 · 8–8 botões na página · Estatísticas da transmissão|Conferir resumo ao voltar da tela cheia|
|47|TV|Jogadores|9,40 → 9,40|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · 30–30 botões na página · Consulta ao elenco na transmissão|Comparar titulares e reservas ao vivo|
|48|TV|Súmula e estatísticas|9,55 → 9,55|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 13–13 botões na página · Estatísticas na súmula|Fixar títulos ao rolar relatórios extensos|
|49|TV|Súmula e acontecimentos|9,55 → 9,55|9,40 → 9,40|9,70 → 9,70|0 / 0 / 0|11/11 · 14–14 botões na página · Eventos da partida|Manter posição após abrir e fechar replay|
|50|TV|Súmula e notas|9,55 → 9,55|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · 35–35 botões na página · Notas dos atletas|Verificar alinhamento de apelidos compostos|
|51|TV|Artilharia|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · 8–8 botões na página · Artilharia no espectador|Preservar posição ao alternar divisão|
|52|TV|Apostas|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · 22–22 botões na página · Interface de apostas sem movimentação real|Conferir saldo após reconexão em ambiente de testes isolado|
|53|TV|Encerramento|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 15–15 botões na página · Fim da transmissão|Facilitar a volta à sala em orientação horizontal|
|54|TV|Final e taça|9,95 → 9,95|9,50 → 9,50|9,65 → 9,65|0 / 0 / 0|11/11 · 9–9 botões na página · Final e premiação da TV|Rever a taça e o pódio em Windows nativo|

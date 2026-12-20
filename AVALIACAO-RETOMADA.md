# FutTera · Retomada após cb21530

A base continua sendo a edição Virada. O motor e a interface desta rodada estão em 5daa200 e a calibração em 53209d2. As notas permanecem provisórias. As metas ainda não foram atingidas.

[Notas interativas](retomada/notas.html) · [76 avaliações em Markdown](retomada/notas.md) · [Registro técnico](retomada/REGISTRO-TECNICO.txt) · [Histórico](CONVERSA-COPA-TERA.txt)

|Dimensão|Anterior|Atual|Δ|Meta|Falta|
|---|---:|---:|---:|---:|---:|
|IA|9,710|9,710|0|9,90|0,190|
|Visual|9,590|9,590|0|9,80|0,210|
|Responsividade|9,444|9,444|0|9,85|0,406|
|Geral das telas|9,538|9,538|0|9,85|0,312|

O quadro individual reproduz a escala editorial anterior. Cada linha indica evidências e trabalho que continua aberto. As médias conferem com as linhas publicadas. Não há base para converter contagem de testes em décimos de nota. As evidências de funções herdadas nas tabelas remetem a Campo Vivo e Virada quando não houve novo teste funcional.

## Amistosos e compatibilidade

[Saídas e consultas](retomada/navegacao.txt) · [Tentativas](retomada/status.txt) · [Cadastro](retomada/clubes.txt) · [Armazenamento](retomada/armazenamento.txt)

- scripts/apos-amistoso.mjs e scripts/pc/saidas-amistoso.mjs passaram em cópias com limite de espera de 180 s para carregamento e ações. A espera natural de 360 s foi mantida. Os originais excederam o tempo em condições de carga. Em produção houve também timeout de 60 s após a primeira partida no roteiro natural. Os testes passaram nos três modos com mais tempo.
- Rápido, pular e natural, tela cheia, Liga, sorteio com 13, primeira partida e retorno à Copa existente. O teste de painel indisponível provocou a falha intencional e confirmou que o menu, a Liga e a Copa continuaram acessíveis.
- scripts/pc/consultas.mjs e scripts/pc/producao.mjs passaram com carga reduzida após timeout. Mercado com seis sugestões, Série D ativa, duelo, súmula filtrada, abertura e placar final. Fluxo gerencial verificado em 1366 e 360 px com mais tempo para carregar.
- Cadastro, restauração, troca e migração passaram. O teste de armazenamento conferiu 6.080 súmulas por hash em quatro edições derivadas de uma temporada de 1.520 partidas, 12.731.439 bytes. Não equivale a quatro carreiras independentes. Sem alteração de identidade, formato de save, saldo ou regras financeiras.

## Campo e xG

[Lotes brutos](retomada/lotes) · [Sementes](retomada/sementes.json) · [Jogos](retomada/jogos.csv) · [Chutes](retomada/chutes.csv) · [xG por finalização](retomada/xg.csv) · [Técnicas](retomada/calibracao.json) · [Amostras](retomada/amostras.json)

|Grupo|Jogos|Chutes|Gols|xG base → ajustado|Brier base → ajustado|Interseções em gols|Seguidas|Sobras ao ataque|
|---|---:|---:|---:|---|---|---:|---:|---:|
|Ajuste comparável|300|3681|756|623,451 → 756,075|0,149078 → 0,130782|46|4|53/180|
|Independente|100|1191|223|190,789 → 229,501|0,143700 → 0,126959|12|1|12/58|
|Controle adicional|100|1177|244|187,739 → 230,985|0,145979 → 0,125383|15|1|10/67|
|Inédita reservada|100|1180|225|193,493 → 240,998|0,140533 → 0,121138|13|0|14/46|

Os 600 jogos em 24 lotes foram executados antes do ajuste. Zero divergências entre placar e gols, ou falhas registradas na auditoria dos lotes. As colunas base e ajustada avaliam os mesmos chutes. Os totais em jogos.csv e amostras.json preservam a leitura original. O modelo logístico regularizado usa os lotes 0–11, xG inicial, técnica, distância, ângulo, espaço e sobra. Os lotes 12–15 preservam o grupo independente. A prévia do terceiro grupo foi consultada durante o desenvolvimento, por isso foram reservadas outras 100 partidas, lotes 20–23, sem consulta aos resultados antes do ajuste. O modelo só se aplica ao motor com radar. A [reexecução de seis partidas](retomada/verificacao-xg.txt) conferiu 56 previsões e os registros de partida após o ajuste.

O Brier menor é melhor. Mesmo com o ganho nas quatro séries, os valores de 0,101351 e 0,110214 da referência Continuidade seguem melhores. A taxa de gols também mudou. Cabeçadas converteram 183/330, pênaltis em jogo 84/160 e faltas diretas 37/117. As faltas saíram de zero em 84, mas a taxa atual e as cabeçadas precisam de revisão física. Cavadinhas pioraram no treino de 0,244101 para 0,245990. Faltaram cerca de 16 gols para confirmar a projeção inédita. Não ajustar os próximos coeficientes usando essa série como teste cego novamente.

### 9×11 · distância média em dm, menor é melhor

|Semente|Cenário|Continuidade|Campo Vivo|Agora|Δ ante Campo Vivo|
|---|---:|---:|---:|---:|---:|
|723580|0|47,11|34,94|26,56|-8,38|
|723580|1|55,20|31,32|35,44|+4,12|
|723580|2|49,06|42,29|38,95|-3,34|
|723580|3|53,89|36,33|31,90|-4,43|
|723580|4|56,56|34,35|35,12|+0,77|
|723580|5|48,57|37,59|36,17|-1,42|
|98193|0|61,99|26,43|38,25|+11,82|
|98193|1|66,11|47,85|38,06|-9,79|
|98193|2|58,10|41,05|41,42|+0,37|
|98193|3|61,66|34,76|41,08|+6,32|
|98193|4|51,23|39,60|36,60|-3,00|
|98193|5|54,59|32,58|30,39|-2,19|
|121217|0|63,52|34,90|36,41|+1,51|
|121217|1|63,62|37,07|40,64|+3,57|
|121217|2|68,88|45,45|52,04|+6,59|
|121217|3|81,22|31,14|36,66|+5,52|
|121217|4|64,46|39,90|44,11|+4,21|
|121217|5|55,75|35,36|37,96|+2,60|

## Balanço dos 50 pedidos

[Progressivo 9405824](retomada/live.txt) · [Completo 9234117](retomada/full.txt) · [Transições](retomada/transicoes.txt) · [Faltas](retomada/faltas.txt) · [Pares](retomada/pares.json) · [41 casos anteriores](retomada/contatos-41.csv)

|Item|O que foi verificado e o que falta|
|---:|---|
|1|37,65 dm em 18 casos, todos abaixo da referência Continuidade. Piorou em 11 dos 18 contra Campo Vivo. Nos seis extras com outro par expulso, 26,06 a 36,66 dm.|
|2|2.066/2.239 em jogo aberto, 92,27%. Superou 86,40%, abaixo dos 92,61% mais recentes.|
|3|Semente 7831451 em 30 jogos, 352/1.181 em cinco segundos, 29,81% contra 29,21% e 26,07%. Falta isolar o efeito de cada mudança.|
|4|Laterais 38/125, 30,40%, abaixo de 30,61% e 30,77%. Rever a cobertura do corredor.|
|5|Volantes 24/52, 46,15%, acima de 14/35, abaixo de 26/41. Passes consideram o espaço mínimo após reação adversária.|
|6|12 pares, 15 situações alinhadas. Recepções imediatas 0/0 entre grupos e nas duas ações seguintes 0 contra 1. Sem vantagem demonstrada.|
|7|Compensação longa de todas as linhas continua pendente.|
|8|A decisão usa a menor separação projetada entre quatro reações já existentes. Falta explorar respostas além da recepção.|
|9|Memória por adversário herdada, sem novo treino individual ou validação causal.|
|10|Peso da segurança do passe depende do risco do técnico. Ritmos e substituições ainda precisam de maior diferenciação.|
|11|24 triangulações progressivas e 36 em modo completo. As 24 ficaram abaixo das 31 da Virada. Faltam metas separadas de tabela e terceiro homem.|
|12|Cobertura medida no 9×11 e nos fechamentos, ainda há perdas por cenário.|
|13|39 preparações, 33,46 dm da bola e 47,14 do receptor. Saída curta fechada em 32/32.|
|14|Desempate ao vivo reformulado. Faltam variações de escanteio, lateral e tiro de meta.|
|15|A ocupação é medida em campo aberto. Falta atribuir o ganho ao jogador que abriu o espaço.|
|16|Desempate com radar decide o resultado após a trajetória. A simulação compacta mantém a regra estatística.|
|17|369/369 defesas principais com contato, 149 de mãos, 147 de corpo e 73 de pés. Não prova resolução integral dos lances.|
|18|30 gols principais anteriores localizados individualmente por grupo, semente, jogo e chute. Hoje há 46 margens negativas em gols.|
|19|11 casos independentes anteriores cruzados, agora 12. Margem negativa não distingue desvio, contato tangencial e penetração. Faltam velocidade incidente e normal da superfície.|
|20|147 defesas de corpo ante 59 em Continuidade. A composição dos chutes mudou.|
|21|Quatro consecutivas contra seis. Regressão aberta.|
|22|Os pares mostram dificuldade de inversão até 620 ms. Não houve nova recuperação mais rápida comprovada.|
|23|Repouso e repetição em 360, 620, 1.050 e 1.750 ms deram 11/5, 12/9, 12/12 e 12/12. Total 47/38, igual à Virada.|
|24|53/180 rebotes voltam ao ataque, pior que 30/185. A escolha do acabamento mudou, a direção ainda exige correção.|
|25|A decisão após a sobra considera espaço para chutar e recuperação do goleiro. Falta comparar disputas simultâneas com três massas diferentes.|
|26|Ajuste regularizado separado da conversão e teste reservado. Brier caiu nas quatro séries da rodada, segue pior que o histórico.|
|27|Resultados por técnica em calibracao.json. Em 208 desempates dirigidos houve 108 gols, 82 defesas e 18 para fora. Reduzir o voo para 390 ms mudou apenas uma defesa e foi descartado.|
|28|Filtro de proximidade e ordem estável na separação de corpos. A reconstrução integral dos impulsos continua aberta.|
|29|Aceleração e frenagem preservadas. Faltam novas medidas de curva e fadiga sob contato.|
|30|Seis progressivos de 9405824, inclusive o jogo 4, e seis completos passaram. Isso não descarta todo deslizamento visual.|
|31|55 telas avaliadas em 11 tamanhos. Só parte recebeu novos componentes.|
|32|Ainda faltam sistemas visuais completos e distintos para os quatro produtos.|
|33|Filtro de histórico revisto ao trocar competição. Mercado e arquivo testados. Configuração, editor e almanaque precisam de desenho próprio.|
|34|Forma em casa e fora por janela, busca por jogador e clube, filtro na imprensa, resumo estatístico e ranking de títulos. Rodadas foram testadas, sem reconstrução total.|
|35|Orientação contínua herdada, articulação anatômica ainda parcial.|
|36|Persistem limites de transição entre corrida, mergulho, queda e recuperação.|
|37|Sem nova diferenciação completa dos 13 estádios.|
|38|A qualidade adaptativa altera custo de clima e detalhes. Gramado, torcida e redes ainda precisam de revisão visual.|
|39|Tera TV ganhou indicação de recuperação e reconexão manual. Câmeras e placar ainda não foram reconstruídos.|
|40|Replay carregado em separado. Apresentações herdadas das 17 formações. Faltam novas cerimônias, taças e pódios.|
|41|As quatro velocidades foram medidas. 60 FPS não comprovados.|
|42|Ajuste de qualidade considera travamentos longos. Falta validar em hardware modesto real.|
|43|O planejamento de replay foi separado do carregamento inicial. O peso total inclui o worker e módulos carregados sob demanda.|
|44|Duas horas reais de relay, 720 sequências de partida, dez espectadores, 2.160.000 entregas. RSS de 47.924 a 63.028 KiB, máximo 63.028. Falta campeonato de várias horas no cliente.|
|45|605 combinações com conteúdo, sem excesso horizontal nem cortes detectados. Fluxos profundos testados em um subconjunto.|
|46|Windows nativo a 125% e 150% indisponível.|
|47|WebKit 27.2 passou em replay, descarte, reconexão, retorno ao vivo, nova partida e login. Safari real indisponível.|
|48|Descarte simulado de um em três quadros, latências de 15 e 185 ms com dois espectadores sincronizados e ensaio separado de dez espectadores. Falta combinar os três estresses por horas.|
|49|Contagem de chat acessível e ação de reconexão. Faltam teclado e leitor de tela em todos os fluxos.|
|50|Build, matriz e auditoria executados. As regressões acima permanecem abertas. Não há aprovação integral dos 50 itens.|

## Reproduzir

- Com os lotes preservados, executar python scripts/resumo-retomada.py e node scripts/calibrar-retomada.mjs. Para conferir o motor, usar VERIFICAR_XG=1 node scripts/retomada.mjs 0 1 12 16 20 21. A opção de instalação é só para o código anterior à calibração.
- Para gerar os lotes em uma cópia sem os JSONL, usar node scripts/retomada.mjs com índices de 0 a 23. A coleta desativa a correção final do xG para conservar o comparador.
- Usar RED_PAIR=defesa node scripts/duelos-dirigidos.mjs lines 0 e repetir até 5. A variante padrão remove os dois últimos.
- A matriz usa PC_OUT apontando para uma pasta vazia, PC_PACKETS para o arquivo das mensagens da TV e CHROMIUM_PATH para o navegador. Executar node scripts/pc/matriz-virada.mjs chromium.
- Consultar [matriz](retomada/matriz/chromium.json), [rede](retomada/latencia.txt), [memória](retomada/relay.txt), [execuções](retomada/testes.txt) e [build](retomada/build.txt). Um código 1 registra uma tentativa malsucedida, inclusive o primeiro acesso file bloqueado, a busca parcial ambígua no painel e um erro de sintaxe do verificador corrigido antes da execução final.

## Desempenho

|Velocidade|[Primeira coleta](retomada/fps.txt)|[Sem relay](retomada/fps-isolado.txt)|[Adaptativo](retomada/fps-adaptativo.txt)|P95 final em ms|
|---|---:|---:|---:|---:|
|0,5×|15,01|7,69|20,20|186,9|
|1×|30,72|9,06|22,58|123,7|
|2×|16,80|7,17|20,59|113,0|
|4×|6,83|5,95|20,54|110,5|

O controlador antigo ignorava intervalos a partir de 120 ms. Agora cinco intervalos visíveis de pelo menos 65 ms na janela acionam o modo leve sem esperar 60 quadros. Não há cache adicional de membros. As médias de cinco segundos em Chromium Linux têm alta variabilidade, inclusive entre as duas primeiras coletas. A medição de 1× final ficou abaixo da primeira. Não atribuir toda a diferença à mudança de código nem extrapolar para Windows. Próximos passos incluem separar o tempo de desenho do tempo de composição e medir os percentis com várias execuções na mesma máquina.

O npm run build com pré-validação de equilíbrio passou após a calibração. O ajuste final do controlador em 4532045 passou por [novo build Vite](retomada/bundle.txt). O JavaScript inicial passou de 352,22 para 272,19 kB, de 134,78 para 103,54 kB gzip. O módulo de replay separado ocupa 82,75 kB e 33,54 kB gzip. A queda no carregamento inicial não representa uma redução do mesmo tamanho quando o usuário abre todos os recursos.

## Notas individuais

As notas são avaliações editoriais provisórias. As colunas de tela mostram anterior → atual. O teste de 11 tamanhos mede conteúdo, largura e cortes de botões. Ele não avalia beleza, fluidez ou navegação completa em cada tamanho. Mantive as notas individuais de Campo Vivo, repetidas como referência na Virada. Os ganhos medidos e os problemas pendentes aparecem separadamente. Geral segue a avaliação original de cada tela. Médias das linhas em IA, visual, responsividade e geral de telas, respectivamente, 9,710, 9,590, 9,444, 9,538.

## 21 critérios de IA

|Critério|Anterior|Atual|Δ|Evidência|Para chegar a 10|
|---|---|---|---|---|---|
|Escolha de passe|9,85|9,85|0,00|Quatro respostas simuladas antes de escolher a sequência|Isolar o ganho com os mesmos portadores em ações sob pressão|
|Memória dos duelos|9,50|9,50|0,00|O motor conserva informação por dupla com decaimento|Separar o efeito da memória do atributo com adversários trocados|
|Recuperação do goleiro|9,80|9,80|0,00|47 de 48 em repouso e 38 após queda|Fechar a diferença de seis em 360 ms e três em 620 ms|
|Segunda bola|9,80|9,80|0,00|A finalização da sobra considera apoio e espaço|Reduzir devoluções perigosas sem extinguir as segundas defesas|
|Inércia|9,75|9,75|0,00|Seis jogos progressivos com 9405824, inclusive o índice 4|Rever curvas, freios e fadiga quadro a quadro em piso lento|
|Corrida falsa|9,65|9,65|0,00|Em 15 situações pareadas, 0 a 1 nas duas ações seguintes|Demonstrar ganho causal na recepção e criação da chance|
|Domínio de bola|9,75|9,75|0,00|24 continuações em 52 recebimentos de volantes|Recuperar a proporção de 26 em 41 sob pressão|
|Orientação corporal|9,55|9,55|0,00|Giro contínuo herdado e apresentação das 17 formações na Virada|Inspecionar inversões durante domínio em tela pequena|
|Decisão defensiva|9,95|9,95|0,00|Média de 37,65 no 9×11 em 18 casos|Corrigir perdas por cenário ante Campo Vivo e testar oito em campo|
|Cara a cara|9,70|9,70|0,00|Contato na disputa ao vivo em 208 cobranças dirigidas|Corrigir excesso de defesas e verificar cobranças em jogo|
|Personalidade dos técnicos|9,55|9,55|0,00|Risco e largura variam conforme perfil e placar|Diferenciar substituições, cansaço e reação à inferioridade|
|Contato físico|9,80|9,80|0,00|12 partidas completas ou progressivas com verificação de distâncias|Auditar cadeias de três impactos com massas diferentes|
|Dribles|9,60|9,60|0,00|Atributos e leitura do duelo influenciam a escolha|Quantificar o efeito isolado de habilidade e pé fraco|
|Interceptações|9,70|9,70|0,00|2.066 fechamentos em 2.239 amostras abertas|Medir o destino do desvio e o tempo até recompor|
|Construção coletiva|9,90|9,90|0,00|60 triangulações em 12 partidas|Sustentar trocas longas e melhorar a continuidade do volante|
|Bloqueios|9,75|9,75|0,00|41 gols históricos cruzados com o registro de cada chute|Medir impulso normal e rotação em cada contato tangencial|
|Bola aérea|9,80|9,80|0,00|Bolas cruzadas têm disputa por posição|Resolver todas as cabeçadas e amortecimentos pela trajetória|
|Bolas paradas|9,90|9,90|0,00|32 de 32 saídas curtas fechadas|Separar padrões por adversário e melhorar a conclusão das faltas|
|Torcida e pressão|9,30|9,30|0,00|Público e som não isolam o efeito emocional|Medir o efeito do mando sem confundir com força dos clubes|
|Equilíbrio da Liga|9,50|9,50|0,00|Série D, calendário e primeira partida validados|Comparar promoções e finanças em várias temporadas|
|Adaptação coletiva|9,80|9,80|0,00|352 recuperações em 1.181 perdas, 38 em 125 pelos lados|Superar 32 em 104 nas laterais e manter proteção central|

## 55 telas

|ID|Área|Tela|Visual|Responsividade|Geral|Δ V/R/G|Evidência|Para chegar a 10|
|---|---|---|---|---|---|---|---|---|
|0|FutTera|Início|9,55 → 9,55|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · Menu pronto em 1366×768 com 21 botões|Simular queda de conexão durante atualização do aplicativo|
|1|Copa|Campeonato|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Produção e sorteio da preliminar|Testar todas as fases em janela baixa|
|2|Copa|Criar campeonato|9,60 → 9,60|9,65 → 9,65|9,65 → 9,65|0 / 0 / 0|11/11 · Copa de 13 e primeira partida|Testar todas as fases em janela baixa|
|3|Copa|Amistoso|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · Rápido, pulo e final natural, com espera ampliada|Diminuir espera sob carga e testar o teclado móvel|
|4|Copa|Ao Vivo|9,95 → 9,95|9,60 → 9,60|9,95 → 9,95|0 / 0 / 0|11/11 · Tela cheia e 4× no amistoso|Validar os movimentos a 4× em dispositivo modesto|
|5|Copa|Apresentação|9,80 → 9,80|9,60 → 9,60|9,65 → 9,65|0 / 0 / 0|11/11 · 17 formações na bateria Virada|Percurso completo pelo teclado|
|6|Copa|Fim de jogo|9,50 → 9,50|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Retorno à Liga e à Copa existente|Próxima partida em janela baixa|
|7|Copa|Replay|9,75 → 9,75|9,50 → 9,50|9,95 → 9,95|0 / 0 / 0|11/11 · Replay separado do pacote inicial|Testar replays de saves anteriores à linha do tempo|
|8|Copa|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 143 atletas na lista de teste|Manter os filtros visíveis em listas extensas|
|9|Copa|Carta do atleta|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria verificada|Zoom com janela baixa|
|10|Copa|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|0 / 0 / 0|11/11 · Profundidade por setor|Verificar escudos com alto contraste|
|11|Copa|Tática|9,55 → 9,55|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Profundidade por setor|Rever arraste nas bordas|
|12|Copa|Editar elenco|9,55 → 9,55|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Profundidade por setor|Avaliar goleiro improvisado e edição simultânea de reservas|
|13|Copa|Mercado|9,65 → 9,65|9,55 → 9,55|9,60 → 9,60|0 / 0 / 0|11/11 · Seis sugestões, seleção e desmarcação|Conferir trocas em elencos muito grandes e teclado virtual|
|14|Copa|Histórico|9,60 → 9,60|9,50 → 9,50|9,70 → 9,70|0 / 0 / 0|11/11 · Filtro e abertura da súmula|Medir busca com décadas de histórico e troca de competição|
|15|Copa|Almanaque|9,50 → 9,50|9,40 → 9,40|9,35 → 9,35|0 / 0 / 0|11/11 · Placar recorde e escudos|Explicar comparações quando uma edição está incompleta|
|16|Copa|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Resumo de desempenho|Leitura dos gráficos sem cor|
|17|Copa|Imprensa|9,55 → 9,55|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · Recorte por clube e fase recente|Narrar tendências contra adversários de forças diferentes|
|18|Copa|Hall da Fama|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · Classificação por títulos|Comparar campanhas de campeões de edições diferentes|
|19|Copa|Artilharia e Elencos|9,40 → 9,40|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Busca por clube ou jogador|Fixar filtros em acervo longo|
|20|Copa|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria verificada|Conferir nomes nas laterais|
|21|Copa|Inscrições|9,60 → 9,60|9,60 → 9,60|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria verificada|Destacar vagas restantes|
|22|FutTera|Configurações|9,45 → 9,45|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Inspeção da cópia|Recuperação assistida de arquivo inválido|
|23|FutTera|Estúdio da TV|9,35 → 9,35|9,30 → 9,30|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria verificada|Testar prévia com chat|
|24|Copa|Cerimônia|9,85 → 9,85|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria verificada|Pódio em movimento reduzido|
|25|Liga|Campeonato|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|0 / 0 / 0|11/11 · Retorno à Série D|Destacar acesso e descenso|
|26|Liga|Tabela|9,50 → 9,50|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · Desempenho em casa e fora por período|Navegar por teclado em tabela comprida e manter o cabeçalho visível|
|27|Liga|Rodadas|9,55 → 9,55|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · 38 rodadas no fluxo gerencial|Navegar o calendário inteiro pelo teclado|
|28|Liga|Notas do jogo|9,65 → 9,65|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Geometria verificada|Explicar critérios e empates nas notas|
|29|Liga|Amistoso|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Retorno à temporada ativa|Reduzir espera para retornar à temporada sob carga|
|30|Liga|Ao Vivo|9,90 → 9,90|9,55 → 9,55|9,85 → 9,85|0 / 0 / 0|11/11 · Transmissão em tela cheia|Validar os movimentos a 4× em dispositivo modesto|
|31|Liga|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 880 atletas na lista de teste|Manter os filtros visíveis em listas extensas|
|32|Liga|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|0 / 0 / 0|11/11 · Profundidade por setor|Conferir nomes extensos|
|33|Liga|Mercado|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · Janela e prioridade de contratação|Conferir trocas em elencos muito grandes e teclado virtual|
|34|Liga|Histórico|9,75 → 9,75|9,65 → 9,65|9,85 → 9,85|0 / 0 / 0|11/11 · Confronto, filtro e súmula|Verificar a dupla após várias temporadas e troca de divisão|
|35|Liga|Almanaque|9,75 → 9,75|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · Placar recorde e escudos|Explicar comparações quando uma edição está incompleta|
|36|Liga|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Resumo de desempenho por divisão|Eixos pelo teclado|
|37|Liga|Imprensa|9,65 → 9,65|9,45 → 9,45|9,60 → 9,60|0 / 0 / 0|11/11 · Filtro de clube na Liga|Narrar tendências contra adversários de forças diferentes|
|38|Liga|Hall da Fama|9,50 → 9,50|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Ranking por divisão|Comparar os percursos de campeões promovidos e rebaixados|
|39|Liga|Artilharia e Elencos|9,55 → 9,55|9,35 → 9,35|9,65 → 9,65|0 / 0 / 0|11/11 · Busca por clube e atleta|Evitar quebra de coluna numérica|
|40|TV|Convite e nick|9,50 → 9,50|9,35 → 9,35|9,30 → 9,30|0 / 0 / 0|11/11 · Login após reconectar no WebKit|Perfil expirado e sessão com duas abas|
|41|TV|Espera|9,45 → 9,45|9,30 → 9,30|9,25 → 9,25|0 / 0 / 0|11/11 · Estado de espera e nova partida|Indicar espera pelo organizador|
|42|TV|Apresentação|9,85 → 9,85|9,55 → 9,55|9,75 → 9,75|0 / 0 / 0|11/11 · Apresentação por linhas|Testar pular com teclado|
|43|TV|Transmissão|9,95 → 9,95|9,55 → 9,55|9,95 → 9,95|0 / 0 / 0|11/11 · WebKit voltou ao vivo após replay|Medir atraso entre aparelhos físicos em rede móvel|
|44|TV|Chat|9,35 → 9,35|9,25 → 9,25|9,35 → 9,35|0 / 0 / 0|11/11 · Contagem acessível do chat|Testar apelidos longos com foco no envio|
|45|TV|Chaveamento|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Geometria verificada|Percurso longo por teclado|
|46|TV|Estatísticas|9,60 → 9,60|9,35 → 9,35|9,55 → 9,55|0 / 0 / 0|11/11 · Geometria verificada|Nomes em colunas estreitas|
|47|TV|Jogadores|9,40 → 9,40|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria verificada|Comparar reservas e titulares|
|48|TV|Súmula e estatísticas|9,55 → 9,55|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Avançar e voltar na súmula|Manter cabeçalho durante rolagem|
|49|TV|Súmula e acontecimentos|9,55 → 9,55|9,40 → 9,40|9,70 → 9,70|0 / 0 / 0|11/11 · Reconexão durante replay|Voltar ao lance após replay|
|50|TV|Súmula e notas|9,55 → 9,55|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · Avançar e voltar na súmula|Alinhar notas e nomes longos|
|51|TV|Artilharia|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · Pesquisa por atleta ou clube|Preservar posição ao trocar série|
|52|TV|Apostas|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · Teste de saldo e anulação|Conferência visual de saldo durante reconexão|
|53|TV|Encerramento|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria verificada|Destacar retorno à sala|
|54|TV|Final e taça|9,95 → 9,95|9,50 → 9,50|9,65 → 9,65|0 / 0 / 0|11/11 · Geometria verificada|Taça no Windows a 150%|

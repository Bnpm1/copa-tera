# FutTera · Decisões após rebotes e Tera TV

18/12/2026 · Código daefcc6 · Referência 3d0f7b9 e relatório AVALIACAO-REBOTES-25.md. O PDF termina durante a verificação de formações. A main só continha o registro 584ce58 da etapa interrompida. Esta avaliação usa novas execuções.

**A segunda bola ficou menos previsível.** Nas 111 sobras ofensivas de defesa, houve 84 chutes imediatos (75,7%), 15 decisões de recuar, oito de passar e quatro sem classificação. Na série anterior foram 18 chutes em 19 (94,7%). A queda de 19,1 pontos percentuais é descritiva. Os lotes diferem em tamanho e sementes. Não é um experimento causal.

A nova regra considera ângulo, distância, corredor, giro, finalização e recuperação do goleiro. A recusa do chute substitui a decisão anterior. O recuo procura opção atrás da bola com linha livre. O marcador de ação representa a decisão e não garante um passe completo.

## Defesas e posse

500 jogos, metade por modo e 250 com Drama. Entre 7.241 segmentos com goleiro em ação, incluindo 246 intervenções em cruzamentos, houve 2.140 defesas com ponto de contato registrado. Nenhuma defesa estatística ficou sem contato no teste. Com o mesmo goleiro, sobra do ataque e continuidade da posse, houve **14 segundas defesas (6,54 por mil), 12 em até três segundos (5,61 por mil), uma antes do fim da recuperação e nenhuma terceira (0 por mil)**. Uma sequência durou 13,86 s, por isso a frequência de segundas defesas não equivale à de mergulhos rápidos. Um bloqueio, intervalo, reinício ou troca de controle pode quebrar a cadeia conforme os eventos e donos de bola registrados. Não há garantia de que um toque breve oculto entre amostras esteja identificado.

|Caso|Instante de contato em ms|Posição x/y|Velocidade x/y por segundo|Mão mais próxima|Recuperação prévia / nova em ms|
|---|---:|---|---|---|---|
|0-0 · minuto 38|209699.09|98.47 / 288.12|41.68 / 34.30|D · mãos|0.00 / 2087.87|
|0-0 · minuto 39|211353.59|100.32 / 289.64|0.00 / 0.00|D · corpo|433.37 / 1792.11|

A primeira sobra chegou a 1-9 em 802 ms. A segunda defesa ocorreu 1.654,5 ms depois da primeira. Reproduzir com `node scripts/radar-regression.mjs 3 4 1824411056 true full --audit`. A velocidade é uma diferença entre amostras. O recomeço usa a semente do jogo, sem instantâneo interno antes da defesa. Em 03d5207, reproduzi separadamente os contatos aos 426.066 e 427.877 ms, intervalo de 1.811 ms, com `node scripts/radar-regression.mjs 3 4 2611840289 true live`.

|Tempo após contato|Livre|Mandante|Visitante|Fim sem leitura|
|---|---:|---:|---:|---:|
|500 ms|479|0|0|0|
|1.000 ms|377|59|42|1|
|3.000 ms|98|214|161|6|

Os registros guardam as mudanças de dono nos finais dos segmentos e três leituras interpoladas. Das 2.140 defesas, 1.611 foram encaixes, 419 desvios, 55 pontas dos dedos, cinco espalmadas e 50 escanteios. A revisão posterior ao lote preservou o goleiro como último toque e passou a interpolar a linha de fundo. Repeti as 43 partidas com escanteios do goleiro e a dupla mais rápida. Os 50 cruzamentos foram detectados, 29 saídas por cima e 21 por baixo no campo lógico. A função de intervalo prevalece sobre a reposição. Não forcei um caso no minuto 45.

Das 9.112 disputas com três ou mais atletas, o mandante venceu 4.332 e o visitante 4.780. Na repetição de 44 partidas, o primeiro dono mantido por pelo menos 200 ms na janela de recuperação foi do mandante em 430 casos e do visitante em 376. Oito ficaram sem confirmação. Empates exatos ainda favorecem o primeiro da lista. Alternar a ordem deu 3 a 3 em seis ensaios.

## Calibração

7.237 chutes, 1.280 gols e 1.327,62 xG. A estimativa excedeu o observado em 47,62 (+3,72%). Não calibrei na reserva. O Brier é a média do erro quadrático da probabilidade de gol. A tabela usa as 6.957 tentativas com as três previsões. IC de 95% aproximado por agrupamento por partida, com erro padrão robusto da média de perdas. A coluna de criação usa o ponto do contato sem os ajustes finais. O pós-chute usa o tipo do desfecho, inclusive zero fora do alvo, e não deve ser comparado como previsão anterior à batida.

|Distância do marcador|Chutes|Gols|Brier de criação e IC|Brier de contato e IC|Brier pós-chute e IC|
|---|---:|---:|---|---|---|
|0–24|1778|301|0.1369 [0.1235, 0.1503]|0.1256 [0.1144, 0.1368]|0.0894 [0.0812, 0.0976]|
|25–49|2112|328|0.1210 [0.1094, 0.1326]|0.1084 [0.0991, 0.1176]|0.0788 [0.0715, 0.0860]|
|≥50|3067|401|0.1042 [0.0949, 0.1135]|0.0948 [0.0870, 0.1026]|0.0706 [0.0646, 0.0767]|

|Distância arredondada|Completo · chutes / gols / xG|Progressivo · chutes / gols / xG|
|---|---|---|
|300–324|1.072 / 81 / 83,26|1.082 / 100 / 84,63|
|325–349|124 / 10 / 7,56|131 / 8 / 8,23|
|350–374|65 / 5 / 3,16|75 / 8 / 3,93|
|375–399|74 / 1 / 3,36|78 / 4 / 3,40|
|Total|1.335 / 97 / 97,34|1.366 / 120 / 100,19|

Os dois modos passaram de 500 chutes no intervalo. A concentração entre 300 e 324 e a mudança do sinal do erro desaconselham uma correção única. Nas bolas aéreas, cabeça 89 gols em 475 e 95,46 xG, peito 62 em 564 e 74,88 xG, coxa 7 em 86 e 18,21 xG. O controle registrado não prova sozinho o tipo do toque final.

Em 524 gols o menor afastamento até uma das mãos ficou dentro do limite geométrico em algum ponto amostrado. Oito gols ficaram sem essa leitura. A medida não prova que dava para pegar a bola. Falta excluir pontos após a linha e sincronizar orientação, altura, reação e deslocamento. Não aumentei o alcance. A simulação rápida, o VAR e a criação de chances aéreas ainda usam caminhos próprios.

**Pênaltis.** 250 gols em 280 no jogo e 555 em 712 no desempate. A direção é lida antes do resultado nos dois casos. A distribuição dirigida de 120 mil batidas recuperou 52%, 76% e 91% nos respectivos testes. A diferença de 11,34 pontos entre os grupos reais da simulação merece análise por habilidade e ordem de cobrança.

## Ensaios dirigidos

100 pares com os mesmos atletas invertendo mando. Medidas por 90 minutos individuais de meias do clube acompanhado. Passe-chave é o evento de criação de chute. Perdas incluem passe errado e desarme sofrido.

|Mando|Minutos|Gols|Assistências|Passes-chave|Perdas|
|---|---:|---:|---:|---:|---:|
|Casa|35087|49 (0.126)|50 (0.128)|310 (0.795)|598 (1.534)|
|Fora|35230|41 (0.105)|48 (0.123)|305 (0.779)|632 (1.615)|

Seis pares com reação à corrida falsa ligada e desligada. Nove leituras no prefixo comum de marcador, parceiro, instante e corredor. O espaço médio no retorno mudou de 49,76 para 49,95 unidades aproximadamente. Nenhuma recepção pelo parceiro no mesmo evento. O número de observações não demonstra melhora. No lote principal, 3.355 acompanhamentos em 12.874 leituras.

Seis partidas dirigidas de 9 contra 11. Retirada de dois jogadores no minuto 2, placar imposto no início de cada minuto e medição até o 45. A distância é a diferença absoluta entre a média de x dos zagueiros e dos meias. O limite de um pressionando antes de 80% do avanço e dois depois foi respeitado. As sementes diferem por cenário.

|Equipe com nove|Perdendo · distância / leituras|Empatando|Vencendo|
|---|---|---|---|
|Casa|170,28 / 106|186,68 / 98|150,58 / 112|
|Fora|240,19 / 119|267,72 / 89|232,00 / 122|

## PC, fluidez e TV

Seis jogos adicionais com 2.278 fases e 262.139 amostras renderizadas pelo simulador. Completo e progressivo, Drama ligado e desligado e 0,5×, 1×, 2× e 4×. Pico 2,957353 e excesso líquido zero. Todos os 39 contatos físicos foram confirmados. O teste de orçamento não mede tempo de parede, atraso de rede nem o pico entre quadros da TV. A TV passou nos testes de entrada tardia, dois espectadores, rejeição de escrita, pausa, fim e isolamento. O mesmo convite voltou ao perfil salvo e um perfil limpo pediu nick nos três navegadores. Uma execução simultânea do Chromium caiu ao pular para o fim. A repetição e a rodada final completaram o fluxo.

Os três navegadores decodificaram os recursos para 143 retratos e 13 escudos. Os retratos compartilham pranchas. Não substituí artes sem originais individuais. A TV agora substitui um aviso quando outra mudança chega antes dos 3,4 segundos e ignora retransmissões duplicadas. Em cada navegador injetei 17 trocas dos dois lados no componente real, conferi as colunas dos 34 desenhos táticos e aguardei as animações disponíveis com movimento reduzido. Isso não equivale a forçar o técnico a escolher cada esquema num jogo real.

## Reavaliação das 55 telas

495 verificações em 1366 × 768, 1440 × 900 e 1920 × 1080. Sem rolagem horizontal da página nem excesso horizontal interno superior a 2 px nos botões visíveis. Os tempos são medianas em ms de duas chamadas de requestAnimationFrame depois da ação, por navegador. Não são tempo de pintura real ou custo total do clique. Houve concorrência com simulações. As notas editoriais foram mantidas porque o ensaio não demonstrou ganho de desenho nem inclui avaliação humana. Colunas V, PC e G mostram nota anterior e atual, com variação zero nos empates. As 216 trocas de aba ocorreram pelo menu. Estados específicos usam redimensionamento, dados preparados ou componentes isolados. O Ao Vivo da Liga foi aberto sem partida.

### Copa Tera

|Tela|V|PC|G|Chromium / Firefox / WebKit|Evidência|
|---|---|---|---|---|---|
|Início|9,25 → 9,25|9,35 → 9,35|9,25 → 9,25|18 / 19 / 25|Copa sem torneio|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|18 / 16 / 179|Chave criada|
|Criar campeonato|9,55 → 9,55|9,65 → 9,65|9,60 → 9,60|8 / 252 / 310|Modal de criação|
|Amistoso|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|18 / 28 / 199|Menu de Copa Tera|
|Ao Vivo|9,50 → 9,50|9,50 → 9,50|9,85 → 9,85|19 / 19 / 65|Menu de Copa Tera|
|Apresentação|9,70 → 9,70|9,55 → 9,55|9,65 → 9,65|69 / 49 / 394|Abertura de jogo|
|Fim de jogo|9,30 → 9,30|9,35 → 9,35|9,40 → 9,40|46 / 25 / 70|Pular até o fim|
|Replay|9,40 → 9,40|9,50 → 9,50|9,80 → 9,80|18 / 27 / 67|Lance com Canvas em bancada|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|199 / 51 / 108|Menu de Copa Tera|
|Carta do atleta|9,50 → 9,50|9,50 → 9,50|9,45 → 9,45|48 / 110 / 286|Primeira carta|
|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|16 / 13 / 578|Menu de Copa Tera|
|Tática|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|32 / 20 / 241|Aba de tática|
|Editar elenco|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|17 / 27 / 181|Editor aberto|
|Mercado|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|16 / 20 / 329|Menu de Copa Tera|
|Histórico|9,40 → 9,40|9,50 → 9,50|9,55 → 9,55|9 / 6 / 153|Menu de Copa Tera|
|Almanaque|9,35 → 9,35|9,40 → 9,40|9,30 → 9,30|28 / 21 / 85|Menu de Copa Tera|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|18 / 15 / 126|Menu de Copa Tera|
|Imprensa|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|30 / 20 / 142|Menu de Copa Tera|
|Hall da Fama|9,35 → 9,35|9,35 → 9,35|9,30 → 9,30|20 / 19 / 316|Menu de Copa Tera|
|Artilharia e Elencos|9,25 → 9,25|9,30 → 9,30|9,35 → 9,35|13 / 21 / 96|Menu de Copa Tera|
|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|21 / 108 / 220|Componente de elenco|
|Inscrições|9,55 → 9,55|9,60 → 9,60|9,50 → 9,50|31 / 20 / 121|Formulário isolado|
|Configurações|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|57 / 51 / 164|Modal de preferências|
|Estúdio da TV|9,30 → 9,30|9,30 → 9,30|9,40 → 9,40|14 / 14 / 144|Painel de transmissão|
|Cerimônia|9,60 → 9,60|9,40 → 9,40|9,50 → 9,50|22 / 26 / 60|Pódio sintético do Limoeiro|

### Liga Tera

|Tela|V|PC|G|Chromium / Firefox / WebKit|Evidência|
|---|---|---|---|---|---|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|10 / 20 / 54|Menu de Liga Tera|
|Tabela|9,30 → 9,30|9,35 → 9,35|9,30 → 9,30|42 / 33 / 170|Tabela pelo atalho|
|Rodadas|9,45 → 9,45|9,50 → 9,50|9,50 → 9,50|38 / 45 / 148|Rodadas pelo atalho|
|Notas do jogo|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|32 / 16 / 74|Notas pelo atalho|
|Amistoso|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|21 / 23 / 351|Menu de Liga Tera|
|Ao Vivo|9,45 → 9,45|9,45 → 9,45|9,70 → 9,70|27 / 17 / 132|Menu de Liga Tera|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|154 / 37 / 128|Menu de Liga Tera|
|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|4 / 13 / 365|Menu de Liga Tera|
|Mercado|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|33 / 20 / 170|Menu de Liga Tera|
|Histórico|9,55 → 9,55|9,65 → 9,65|9,70 → 9,70|25 / 32 / 130|Menu de Liga Tera|
|Almanaque|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|13 / 17 / 124|Menu de Liga Tera|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|30 / 27 / 92|Menu de Liga Tera|
|Imprensa|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|15 / 19 / 116|Menu de Liga Tera|
|Hall da Fama|9,30 → 9,30|9,30 → 9,30|9,25 → 9,25|11 / 26 / 150|Menu de Liga Tera|
|Artilharia e Elencos|9,20 → 9,20|9,25 → 9,25|9,45 → 9,45|38 / 18 / 124|Menu de Liga Tera|

### Tera TV

|Tela|V|PC|G|Chromium / Firefox / WebKit|Evidência|
|---|---|---|---|---|---|
|Convite e nick|9,25 → 9,25|9,30 → 9,30|9,20 → 9,20|26 / 23 / 145|Perfil limpo|
|Espera|9,35 → 9,35|9,30 → 9,30|9,25 → 9,25|29 / 29 / 82|Sala com convite|
|Apresentação|9,85 → 9,85|9,50 → 9,50|9,75 → 9,75|20 / 19 / 78|Janela de abertura|
|Transmissão|9,45 → 9,45|9,45 → 9,45|9,75 → 9,75|22 / 35 / 48|Aba da TV na sessão local|
|Chat|9,20 → 9,20|9,25 → 9,25|9,30 → 9,30|31 / 45 / 86|Atalho C|
|Chaveamento|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|29 / 28 / 59|Aba da TV na sessão local|
|Estatísticas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|29 / 42 / 147|Aba da TV na sessão local|
|Jogadores|9,35 → 9,35|9,35 → 9,35|9,50 → 9,50|41 / 19 / 48|Aba da TV na sessão local|
|Súmula e estatísticas|9,45 → 9,45|9,40 → 9,40|9,50 → 9,50|24 / 26 / 41|Aba da TV na sessão local|
|Súmula e acontecimentos|9,50 → 9,50|9,40 → 9,40|9,70 → 9,70|29 / 31 / 50|Aba da TV na sessão local|
|Súmula e notas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|26 / 29 / 46|Aba da TV na sessão local|
|Artilharia|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|24 / 24 / 32|Aba da TV na sessão local|
|Apostas|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|22 / 27 / 46|Aba da TV na sessão local|
|Encerramento|9,40 → 9,40|9,40 → 9,40|9,40 → 9,40|30 / 24 / 42|Resultado transmitido|
|Final e taça|9,75 → 9,75|9,50 → 9,50|9,65 → 9,65|22 / 26 / 51|Cerimônia sintética|

## IA e física

|Critério|Anterior → atual|Evidência e limite|
|---|---|---|
|Escolha de passe|9,75 → 9,75|412 passes registrados no ensaio detalhado e 166 leituras de escaneamento. Falta comparar o risco por distância.|
|Memória dos duelos|9,45 → 9,45|Uma leitura de memória na regressão detalhada. Efeito isolado incerto.|
|Recuperação do goleiro|9,65 → 9,65|14 segundas defesas e uma com recuperação residual. O alcance temporal ainda requer revisão.|
|Segunda bola|9,65 → 9,65|84 em 111 chutes imediatos e três decisões nos nove cenários. A ordem de desempate continua influente.|
|Inércia|9,60 → 9,60|Pico 2,957353 nas amostras. Falta cruzar transições no receptor.|
|Corrida falsa|9,60 → 9,60|Nove comparações de marcador e zero passes ao parceiro no mesmo evento. Sem evidência de ganho.|
|Domínio de bola|9,55 → 9,55|564 finalizações após controle de peito e 62 gols. O xG dessa categoria ficou alto.|
|Orientação corporal|9,45 → 9,45|Teste de sobras manteve o giro fixo. Erro angular visual não medido.|
|Decisão defensiva|9,75 → 9,75|Seis casos 9 × 11 respeitaram limites. Distância entre linhas maior nas três séries do visitante.|
|Cara a cara|9,65 → 9,65|Nove recuos registrados nos seis jogos completos de regressão. Faltam casos idênticos com goleiro saindo.|
|Personalidade dos técnicos|9,50 → 9,50|Planos ativos nos dois modos e 46 eventos com mudanças na regressão. Sem isolamento do técnico.|
|Contato físico|9,65 → 9,65|39 de 39 duelos confirmados, com expulsões avaliadas à parte.|
|Dribles|9,60 → 9,60|Dez ações bootHit e 23 trocas swap na regressão. Sem comparação isolada de dribladores.|
|Interceptações|9,65 → 9,65|32 perdas registradas como misses nos dois lotes detalhados. Não atribuir todas a cortes.|
|Construção coletiva|9,70 → 9,70|100 pares com 310 contra 305 passes-chave de meias. Vantagem de mando não isolada.|
|Bloqueios|9,50 → 9,50|1.665 bloqueios, 1.381 marcações de bloqueio em voo. Não somar os grupos.|
|Bola aérea|9,60 → 9,60|475 controles de cabeça com finalização e 89 gols. Saltos ainda sem revisão quadro a quadro.|
|Bolas paradas|9,55 → 9,55|50 escanteios repetidos e 992 pênaltis nos dois contextos. Diferença de conversão aberta.|
|Torcida e pressão|9,30 → 9,30|250 jogos com Drama e 250 sem. Sem teste acústico isolado.|
|Equilíbrio da Liga|9,50 → 9,50|380 partidas da Série D verificadas e 17 formações no build. Sem histórico real de 30 temporadas.|
|Adaptação coletiva|9,65 → 9,65|34 desenhos por navegador no receptor. Falta medir resultado esportivo de cada mudança.|

Nenhuma nota subiu automaticamente com a ampliação da amostra. Não há suporte para nota 10 em todos os itens.

## Reprodução

- Node 24. Para os dez lotes, use `node scripts/radar-regression.mjs 0 50 S true M --audit`. S = 97138211 + 2309 × i para i de 0 a 9. M = full em i par e live em ímpar. A opção audit pula a amostragem intensiva de renderização.
- Regressão detalhada com `node scripts/radar-regression.mjs 0 3 93811 true` e `node scripts/radar-regression.mjs 0 3 53983 true live`. A reserva e as seis partidas precederam a correção de metadados do escanteio e do aviso de formação. A repetição seletiva de 44 jogos usou o índice e startSeed de cada partida com a correção.
- Pares com `node scripts/radar-regression.mjs A B S true --pairs`, em quatro lotes j = 0 a 3, A = 25 × j, B = A + 25 e S = 124803 + j.
- `node scripts/rebotes-casos.mjs` cobre sobras, pênaltis, empate de chegada, pressão e minutos ausentes, parciais e zero. Rode `node scripts/duelos-dirigidos.mjs press i` e `node scripts/duelos-dirigidos.mjs decoy i` com i de 0 a 5. As alterações dos ensaios existem apenas em memória.
- `npm run build`, `node scripts/limoeiro.mjs` e `npm test` em tv passaram. O build avisou sobre um pacote acima de 500 kB. Sem verificação da implantação, dos arquivos pessoais, da escala nativa do Windows ou de redes físicas distintas.

## Situação das 25 tarefas e próximos passos

1. Parcial · Salvar um instantâneo antes da defesa para reproduzir a sequência sem começar o jogo do zero.
2. Medida · Repetir a busca de triplas em mais 1.000 jogos sem indução.
3. Parcial · Confirmar a posse contínua com todas as trocas de dono entre amostras e separar defesas em até 3 s.
4. Medida · Comparar a conclusão dos passes de recuo e a qualidade do chute seguinte em jogos pareados.
5. Parcial · Marcar desvios sem domínio e o primeiro controle por atleta em cada sobra.
6. Parcial · Fixar escanteio no minuto 45, no último acréscimo e na primeira posse após o intervalo.
7. Pendente · Separar criação e conversão no rápido, VAR e cruzamentos. Revalidar o equilíbrio antes de integrar.
8. Parcial · Revisar os 524 gols com proximidade geométrica e os oito sem leitura, limitando a janela até a linha.
9. Medida · Validar Brier com previsão de criação realmente anterior à batida e pós-chute sem acesso ao resultado.
10. Medida · Ampliar especialmente 350–399 e testar a diferença entre os modos sem ajustar a reserva.
11. Parcial · Rever salto de atacante e marcador em câmera lenta e distinguir cabeceio direto de segundo toque.
12. Medida · Estratificar pênaltis por habilidade, ordem e placar para explicar a diferença de conversão.
13. Medida · Repetir os 100 pares comparando decisões diferentes sob o mesmo mando.
14. Parcial · Medir espaço do parceiro na posição real após a corrida, ampliando as nove leituras pareadas.
15. Medida · Trocar lados com a mesma semente e verificar a assimetria da distância entre linhas.
16. Parcial · Retirar o viés da primeira posição nos empates e acompanhar as oito disputas sem controle confirmado.
17. Pendente · Fixar falta perto da área nos dois tempos e comparar contato, reposição e primeiro toque.
18. Parcial · Cronometrar partidas reais nos 16 perfis com pausa e travamento padronizados, sem saltar fases.
19. Pendente · Medir quadros consecutivos no receptor entre fases e calcular perda de pacotes e picos após inversão.
20. Parcial · Forçar cada troca no motor durante o jogo e acompanhar a animação completa sem movimento reduzido.
21. Medida · Incorporar novos originais individuais apenas quando fornecidos, com conferência das 143 faces.
22. Parcial · Verificar escala nativa de 125% e 150%, teclado, nomes longos e movimento reduzido em todos os efeitos.
23. Parcial · Reconectar durante replay da súmula e conferir quadros com arquivos antigos reais e sem clipe.
24. Parcial · Medir consumo de memória em 30 temporadas reais com ordem alternada. Filtros sintéticos já passaram.
25. Parcial · Repetir os estados de bancada por navegação completa e medir pintura, tarefas longas e quedas do Chromium.

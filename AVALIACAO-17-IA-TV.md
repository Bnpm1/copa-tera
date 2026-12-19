# FutTera | Revisão das 17 melhorias • 19/12/2026

A referência para as notas é [AVALIACAO-POSSE-500.md](AVALIACAO-POSSE-500.md), versão 02a9867. As notas são avaliações técnicas na escala anterior. Mantive a nota quando houve apenas mais medições sem evidência de ganho de qualidade. As medições comparam cenários do simulador. Não houve avaliação humana com jogadores da rede do trabalho.

**13 itens concluídos no escopo dos ensaios e 4 com validação parcial.** As três pendências originais, 7, 17 e 19, foram implementadas e testadas. Dos 14 itens parciais, 1, 3, 5, 6, 8, 14, 16, 18, 20 e 25 tiveram as verificações previstas. Permanecem parciais 11, 22, 23 e 24. O item 20 foi testado em duas etapas separadas e o 25 teve telemetria de pintura por fluxo. A última alteração do motor está em 4153279.

## IA, física e goleiros

Na versão 6eadf48 foram 75 partidas completas e 75 progressivas sob estresse, sem falha das verificações de auditoria. Houve 2.204 chutes, 375 gols, 397,62 xG, 597 defesas confirmadas, 559 bloqueios e 99 bolas na trave. A diferença de 22,62 gols merece calibração em outra amostra. A auditoria de posse usa as amostras do motor.

- **1 • Reprodução de defesa.** O instantâneo guarda entradas de movimento e estado de integração. A sequência antiga repetiu os dois contatos, separados por 1.654,5 ms, com 433,37 ms de recuperação na segunda defesa. A reprodução começa antes da primeira defesa e preserva as decisões planejadas. Na nova reserva não apareceu outra dupla nem tripla.
- **3 e 5 • Posse e desvios.** O diagnóstico percorre as mudanças de dono nas amostras físicas, distingue toque e domínio e termina no intervalo ou fim. Entre as 14 segundas defesas da versão antiga, 12 ocorreram em até 3 segundos e uma teve recuperação residual. Das 134 sobras da reserva nova, aos 3 s havia 59 com o mandante, 52 com o visitante, 20 livres e 3 já encerradas. Das 26 retomadas ofensivas, 19 tiveram chute imediato, 4 reciclagem, 2 passe e uma sem escolha classificada.
- **6 • Escanteios.** Dez cobranças dirigidas dos dois lados, cobrindo os 45 minutos, o fim do primeiro tempo, a volta, o fim do tempo regular e o último acréscimo. A origem dos cruzamentos foi conferida nos quatro cantos. Na reserva natural houve 18 desvios para escanteio.
- **7 • Criação e conversão.** A criação no rápido permite uma tentativa. O desfecho usa a qualidade da finalização. A disputa no cruzamento vem antes da conversão e a revisão do VAR incide sobre o gol elegível. Em 500 jogos por diferença de força, vitórias/empates/derrotas do mandante foram 202/127/171 com forças iguais, 157/106/237 com desvantagem de 5 e 32/54/414 com desvantagem de 20. A vantagem em casa precisa de acompanhamento.
- **8 • Janela do goleiro.** Repeti os 500 jogos de 02a9867 com a física antiga e o novo diagnóstico. Os 1.280 gols e 2.140 defesas coincidiram com a base. Dos 524 gols próximos às luvas, 346 satisfaziam também os limites de altura, lado do corpo, reação, recuperação e posição antes da linha. Os 178 restantes saíram da seleção. Outros 748 ficaram fora do alcance geométrico. Reproduzi os oito sem leitura individualmente. Todos foram cabeceios com saída perdida, sem mergulho atribuído ao goleiro. Na reserva nova, 118 dos 184 próximos atenderam aos filtros. A janela rastreia candidatos a revisão, sem garantir que a defesa era possível. Não aumentei o alcance automaticamente.
- **11 • Jogo aéreo.** A reserva registrou 146 cabeceios diretos, 178 finalizações após peito e 23 após coxa, com 23, 18 e 3 gols. Na última revisão a TV passou a receber também a altura durante o domínio. O salto continua até a aterrissagem mesmo quando há bloqueio. A regressão final inspecionou 25 pontos em cada uma de 41 descidas, com 28 diretas, 10 de peito e 3 de coxa. Conferi também a transmissão de 72 amostras com os dois IDs. Falta avaliar visualmente o peso do contato em câmera lenta com jogadores.
- **14 • Corrida falsa.** Em 24 pares de jogos, 46 leituras comparáveis com o mesmo marcador deram distância média do parceiro ao rival mais próximo de 62,53 com a corrida e 63,87 sem ela. Nenhum passe ao parceiro naquele evento. O ensaio não demonstrou vantagem. Medir a recepção nas duas ações seguintes antes de aumentar o peso da corrida.
- **16 • Disputas.** Em igualdade exata o sorteio escolhe primeiro o time e depois um atleta. Seis casos controlados dividiram as vitórias em 3 a 3. Nas 2.734 disputas naturais da reserva houve 1.285 vitórias do mandante e 1.449 do visitante. No lote antigo, das oito disputas antes sem confirmação no último evento, a leitura por amostra recuperou duas posses e seis continuam sem duração suficiente. No conjunto completo, 143 de 9.112 não tiveram controle confirmado. O controle por 200 ms fica indeterminado quando o tempo acaba antes da confirmação.
- **17 • Faltas.** Em duas partidas dirigidas, 20 tiros livres com leitura de contato, reposição e saída, inclusive passes interceptados. Desvio máximo arredondado de 0,88 unidade num campo de comprimento 1.000. Pênaltis e fim de tempo sem cobrança ficam fora dessa medida.

## Fluidez, TV e PC

- **18 e 19 • Relógio e receptor.** Dezesseis combinações de modo, Drama e velocidade de 0,5× a 4× com pausa de 700 ms e travamento de 185 ms. Em 6eadf48, 6.080 de 6.080 fases e 176.110 de 176.110 quadros de teste chegaram em sequência por WebSocket local. Pico normalizado 2,941717 e diferença zero na passagem entre fases contínuas. A inversão do intervalo é uma troca de cena. Atraso restante de 244 a 1.822 ms por partida após descontar as interrupções. O relógio recupera parte do atraso por fase. Esse teste usa trajetórias previamente calculadas e mede mensagens entregues à aplicação. Não mede pacotes de rede, quadros efetivamente pintados ou a rede do trabalho.
- **20 • Tática.** Trocas das 17 formações dos dois times no motor. No teste separado da TV, 34 desenhos e 165 animações aguardadas até o fim por navegador, com movimento ativado. Falta observar uma partida de ponta a ponta com todas as mudanças no mesmo receptor.
- **22 • Acessibilidade.** Teclado e movimento reduzido na entrada, com escala de dispositivo emulada a 1,25 e 1,50 nos três navegadores. A tecla Tab chegou a um botão e não houve rolagem horizontal. Falta testar a escala nativa do Windows, nomes extensos, sequência completa por teclado e todos os efeitos.
- **23 • Replay.** No Chromium e Firefox, os 26 quadros do clipe coincidiram após recarregar a TV e reabrir a súmula. No WebKit houve retorno sem clipe. A função atual de desenho recebeu seis clipes gerados pelo motor 02a9867 e sete da versão nova. As coordenadas da bola coincidiram nos 156 e 182 quadros respectivamente. Essa conferência verifica comandos de desenho. Falta um arquivo antigo salvo pelo usuário e reconexão do WebKit com clipe.
- **24 • Histórico.** Cinco séries independentes de seis temporadas simuladas pelo jogo, totalizando 45.600 partidas. Em oito leituras alternadas com e sem cache, a memória do heap após coleta ficou perto de 151 MB. Falta uma carreira única de 30 temporadas com arquivo de usuário.
- **25 • Navegação.** 55 estados × três navegadores × 1366 × 768, 1440 × 900 e 1920 × 1080, total de 495 verificações. Nenhuma página com excesso horizontal e nenhum botão visível com excesso acima de 2 px. As cerimônias foram abertas com uma liga curta. Houve quedas em ensaios concorrentes. Na repetição do fluxo da taça, o Chromium marcou primeira pintura com conteúdo em 2.452 ms no organizador e 13 tarefas longas, com máximo de 166 ms. A TV teve três tarefas longas, máximo de 92 ms. Falta medir por tela sem concorrência e repetir em PC de uso real.

A última correção visual passou em oito jogos detalhados nos dois modos e nas quatro velocidades, 3.032 fases, 339.126 amostras de renderização, 62 de 62 contatos, pico 2,958221, orçamento regulamentar de 180.000 ms e excesso líquido zero. Os 16 perfis de tempo real e a matriz dos navegadores foram executados antes dessa correção. Build, Limoeiro, rebotes e testes da TV aprovados. O Vite ainda alerta para o tamanho dos arquivos gerados.

## 21 critérios técnicos

|Critério|Anterior → atual|Evidência ou próximo teste|
|---|---|---|
|Escolha de passe|9,75 → 9,75|Falta comparar risco, distância e opções de passe.|
|Memória dos duelos|9,45 → 9,45|Isolar o efeito de duelos anteriores sobre a decisão.|
|Recuperação do goleiro|9,65 → 9,75|O esforço anterior entra na recuperação. A defesa dupla foi reproduzida e os 597 contatos da reserva foram confirmados.|
|Segunda bola|9,65 → 9,75|Desempate por lado e controle por amostra. Ainda há vantagem do visitante nas disputas.|
|Inércia|9,60 → 9,70|Pico abaixo de 3 no motor e no receptor local. Faltam dados sob variação de rede.|
|Corrida falsa|9,60 → 9,60|46 pares sem ganho de espaço demonstrado.|
|Domínio de bola|9,55 → 9,70|Domínio visível antes da batida e descida da bola enviada à TV.|
|Orientação corporal|9,45 → 9,45|Falta comparar o ângulo corporal com a direção do primeiro toque.|
|Decisão defensiva|9,75 → 9,75|A distância entre linhas ainda varia conforme o lado em inferioridade.|
|Cara a cara|9,65 → 9,65|Faltam situações idênticas com e sem saída do goleiro.|
|Personalidade dos técnicos|9,50 → 9,50|Separar o efeito do treinador do efeito da formação.|
|Contato físico|9,65 → 9,70|62 contatos confirmados e desvio de reposição inferior a uma unidade.|
|Dribles|9,60 → 9,60|Falta comparar jogadores diferentes contra o mesmo marcador.|
|Interceptações|9,65 → 9,70|Registro de desvios sem posse e do controle subsequente.|
|Construção coletiva|9,70 → 9,70|O passe ao parceiro da corrida falsa continua raro.|
|Bloqueios|9,50 → 9,60|Chutes bloqueados após domínio e aterrissagem em bloqueio antecipado corrigidos.|
|Bola aérea|9,60 → 9,75|Saltos pareados, aterrissagem e finalização de segundo toque separada.|
|Bolas paradas|9,55 → 9,65|Escanteios nos limites dos tempos e faltas nos dois lados. Falta calibrar pênaltis.|
|Torcida e pressão|9,30 → 9,30|Falta teste acústico isolado com usuários.|
|Equilíbrio da Liga|9,50 → 9,50|30 temporadas geradas para memória. Ainda falta validar a distribuição esportiva de longo prazo.|
|Adaptação coletiva|9,65 → 9,70|17 esquemas nos dois lados e animações completas. Falta verificar o efeito no placar.|

## 55 telas

Cada célula mostra a nota anterior e a atual. A experiência ao vivo da Copa e a transmissão ganharam pontos pela continuidade do movimento. As notas visuais das demais telas e as notas de adaptação ao PC foram mantidas. A conferência de largura não cobre legibilidade nem todas as escalas nativas.


### Copa Tera

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Início|9,25 → 9,25|9,35 → 9,35|9,25 → 9,25|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Criar campeonato|9,55 → 9,55|9,65 → 9,65|9,60 → 9,60|
|Amistoso|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Ao Vivo|9,50 → 9,55|9,50 → 9,50|9,85 → 9,90|
|Apresentação|9,70 → 9,70|9,55 → 9,55|9,65 → 9,65|
|Fim de jogo|9,30 → 9,30|9,35 → 9,35|9,40 → 9,40|
|Replay|9,40 → 9,40|9,50 → 9,50|9,80 → 9,80|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|
|Carta do atleta|9,50 → 9,50|9,50 → 9,50|9,45 → 9,45|
|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|
|Tática|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|
|Editar elenco|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|
|Mercado|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|
|Histórico|9,40 → 9,40|9,50 → 9,50|9,55 → 9,55|
|Almanaque|9,35 → 9,35|9,40 → 9,40|9,30 → 9,30|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Imprensa|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|
|Hall da Fama|9,35 → 9,35|9,35 → 9,35|9,30 → 9,30|
|Artilharia e Elencos|9,25 → 9,25|9,30 → 9,30|9,35 → 9,35|
|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|
|Inscrições|9,55 → 9,55|9,60 → 9,60|9,50 → 9,50|
|Configurações|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|
|Estúdio da TV|9,30 → 9,30|9,30 → 9,30|9,40 → 9,40|
|Cerimônia|9,60 → 9,60|9,40 → 9,40|9,50 → 9,50|

### Liga Tera

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Tabela|9,30 → 9,30|9,35 → 9,35|9,30 → 9,30|
|Rodadas|9,45 → 9,45|9,50 → 9,50|9,50 → 9,50|
|Notas do jogo|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|
|Amistoso|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|
|Ao Vivo|9,45 → 9,45|9,45 → 9,45|9,70 → 9,70|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|
|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|
|Mercado|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Histórico|9,55 → 9,55|9,65 → 9,65|9,70 → 9,70|
|Almanaque|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Imprensa|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|
|Hall da Fama|9,30 → 9,30|9,30 → 9,30|9,25 → 9,25|
|Artilharia e Elencos|9,20 → 9,20|9,25 → 9,25|9,45 → 9,45|

### Tera TV

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Convite e nick|9,25 → 9,25|9,30 → 9,30|9,20 → 9,20|
|Espera|9,35 → 9,35|9,30 → 9,30|9,25 → 9,25|
|Apresentação|9,85 → 9,85|9,50 → 9,50|9,75 → 9,75|
|Transmissão|9,45 → 9,50|9,45 → 9,45|9,75 → 9,85|
|Chat|9,20 → 9,20|9,25 → 9,25|9,30 → 9,30|
|Chaveamento|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|
|Estatísticas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|
|Jogadores|9,35 → 9,35|9,35 → 9,35|9,50 → 9,50|
|Súmula e estatísticas|9,45 → 9,45|9,40 → 9,40|9,50 → 9,50|
|Súmula e acontecimentos|9,50 → 9,50|9,40 → 9,40|9,70 → 9,70|
|Súmula e notas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|
|Artilharia|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|
|Apostas|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|
|Encerramento|9,40 → 9,40|9,40 → 9,40|9,40 → 9,40|
|Final e taça|9,75 → 9,75|9,50 → 9,50|9,65 → 9,65|

## Como reproduzir

Use Node 24, as dependências do projeto e as de tv. Os números de tempo dependem da máquina e da concorrência. As sementes servem à reprodução. Separe outra reserva para calibração.

- Rode `npm run build`, `node scripts/limoeiro.mjs`, `node scripts/rebotes-casos.mjs` e `npm --prefix tv test`.
- Para os jogos detalhados, execute `node scripts/radar-regression.mjs 0 4 3351901 true full` e repita com 4351901 e live. Na reserva use 25 em lugar de 4 e acrescente `--audit`. Sementes 8693701 + 741 × i, de 0 a 5. Use full em i par e live em ímpar.
- Nos 500 anteriores use o App e o worker de 02a9867, acrescentando apenas a captura de recoveringMs e o cálculo de windowRead do worker atual. Use o auditor de 6eadf48, 50 partidas por lote, 97138211 + 2309 × i de 0 a 9, mesmos modos alternados. Para a dupla, copie os scripts de estado e auditoria para a base anterior e rode `node scripts/estado-defesa.mjs /tmp/dupla.bin 3 1824411056 full`. Na nova execute `node scripts/estado-defesa.mjs /tmp/dupla.bin` apenas com o arquivo de teste gerado localmente.
- Execute `node scripts/reposicoes.mjs 0 foul` com lados 0 e 1 e cenários foul e corner. Use `node scripts/duelos-dirigidos.mjs decoy 0` com índices de 0 a 23 e press de 0 a 5.
- Execute `node scripts/replay-aereo.mjs` com caminho opcional para uma cópia confiável de 02a9867. Use `node tv/tempo-real.mjs 0` com índices de 0 a 3. Para o histórico execute `node --expose-gc scripts/historico-real.mjs DIRETORIO 0` num diretório existente, repita até 4 e rode mais uma vez sem índice.
- Os testes de navegador foram executados com automação local temporária. Para repetir, percorra Copa, Liga e TV com perfil limpo, abra um replay, reconecte o espectador e confira os quadros. Finalize uma liga curta e confira os dois pódios. Registre largura do documento, botões, pintura e tarefas longas sem simulações concorrentes.

## Próximo ciclo

1. Rever os 118 gols da reserva nova em que a mão se aproximou antes da linha. Separar trajetória defensável de saída atrasada e calibrar o xG em outra amostra.
2. Avaliar as corridas falsas nas duas ações seguintes, a diferença entre linhas em 9 contra 11 e a eficiência dos passes sob pressão.
3. Rever em câmera lenta os saltos e o peso da aterrissagem, medir fluidez durante jogos no PC do trabalho e diminuir as tarefas longas do organizador.
4. Concluir escalas nativas do Windows, navegação por teclado e nomes longos, testar o replay antigo no WebKit com reconexão e medir uma carreira contínua de 30 temporadas.

# FutTera • Cobertura, reação e leitura de campo

19/12/2026 • Base 45e9c2e (motor d1ad0d2), versão testada 4381be9. O registro da conversa fica em CONVERSA-COPA-TERA.txt. Não há comprovação de nota 10. Notas editoriais, sem pesos, com variações calculadas sobre a última coluna de AVALIACAO-IA-SEM-BOLA.md.

|Média / 10|Antes|Atual|Δ arredondado|
|---|---:|---:|---:|
|21 critérios de IA|9,660|9,667|+0,007|
|Visual das 55 telas|9,436|9,440|+0,004|
|Responsividade PC|9,423|9,423|0,000|
|Geral das telas|9,475|9,475|0,000|

## O que o teste de campo mostrou

Rodadas de 12 jogos por versão, mesmas sementes e modos. As jogadas divergem com as decisões, portanto as amostras não são idênticas. As contagens de movimento medem deslocamento, sem garantir uma linha de passe útil.

|Indicador|Base|Motor atual|
|---|---:|---:|
|Conduções|2.327|2.301|
|Cobertura à frente até 105 unidades|81,4%|83,4%|
|Distância média ao defensor mais próximo|36,29|37,11|
|Companheiros em movimento|6,43|6,75|
|Adversários em movimento|7,46|7,69|
|Preparações de falta curta|50|55|
|Companheiros se movimentando na preparação|7,40|7,93|
|Passes curtos de falta|44|49|
|Companheiros se movimentando durante o passe|5,64|5,98|
|Ao menos três em movimento na saída|44/44|49/49|
|Defensores se movendo na saída|7,21|8,14|
|Defensor à frente na saída|81,8%|79,6%|
|Distância ao defensor na saída|44,92|48,69|
|Contatos previstos e confirmados|84/84|89/89|
|Pico normalizado por passo a 1×|2,958|2,957|
|Amostras de exibição em 0,5×, 1×, 2× e 4×|514.694|517.286|

A primeira revisão deixava o receptor desmarcado em parte das saídas (64,32 unidades). Reservar o marcador reduziu essa distância, mas a base ainda é melhor nesse indicador. Os testes de faltas e escanteios nos dois lados cobriram as 17 formações. O teste da TV passou nas quatro velocidades. Isso mede a simulação e não certifica FPS do computador de destino.

Em 9 contra 11, a distância média entre meio e defesa caiu 21,1%, de 179,70 em 637 observações para 141,74 em 655. A ordem é mandante perdendo, visitante perdendo, mandante empatando, visitante empatando, mandante vencendo e visitante vencendo. Valores anteriores 217,27 / 219,41 / 113,70 / 149,17 / 165,03 / 211,18. Atuais 156,83 / 134,94 / **151,54** / 136,21 / 110,77 / 170,45. O empate do mandante regrediu. Repetir com mais sementes antes de fixar outro limite.

## Goleiros e revisão dos 106 gols

Filtro do lote anterior de 150 jogos com estresse, gol e margem de alcance menor ou igual a zero. A proximidade é projetada, sem prova de contato ou falha. A coluna de tempo mede o instante da amostra após o chute, não o início da reação.

|Tipo|Gols|Altura abaixo de 6|Antes de 500 ms|Margem abaixo de −5|
|---|---:|---:|---:|---:|
|Forte|36|36|3|34|
|Pênalti|28|28|6|26|
|Cabeça|17|0|6|17|
|Rasteira|12|12|2|8|
|Peito|8|8|4|8|
|Coxa|2|2|1|2|
|Colocada|2|2|0|2|
|Falta|1|1|0|1|
|Total|106|89|22|98|

Com visão livre e tempo de apoio, o goleiro pode usar os pés em bolas baixas. Tráfego afeta o alcance e a decisão entre segurar e espalmar. O equilíbrio ajusta a recuperação. O número de gols na janela de alcance **não caiu** nos novos lotes, com 107/302 no normal e 115/326 no estresse, ante 106/351 no estresse anterior. São sementes distintas. É preciso rastrear a altura da mão e o início da reação quadro a quadro antes de atribuir erro. Evitar aumentar todas as defesas artificialmente.

## xG em 300 partidas novas

Recalculei a fórmula anterior usando o xG bruto, a distância e a técnica das mesmas finalizações, mantendo pênaltis. Na base antiga a reconstrução reproduziu 374,774 em 1.979 chutes. Brier é o erro quadrático médio da probabilidade, menor é melhor. Não houve falha registrada nem excesso líquido de tempo nos 12 lotes.

|Lote|Chutes|Gols|Defesas|xG anterior → atual|Brier anterior → atual|
|---|---:|---:|---:|---:|---:|
|150 normais|1.999|302|518|344,07 → 339,73|0,091389 → 0,091131|
|150 com estresse|2.030|326|519|363,84 → 356,68|0,099870 → 0,099506|

Ainda há excesso de 68,41 gols esperados. Faltas diretas somam 2 gols para 12,57 esperados, fortes 157 para 188,68 e cavadinhas 50 para 51,27. As rasteiras mudam de direção entre os lotes. Testar calibração por distância e pressão com uma nova reserva antes de alterar novamente os pesos. Os dados de xG não decidem os gols.

## Corridas falsas

Em 75 jogos repetidos, as 1.056 finalizações coincidiram com as da primeira execução. Em 1.908 registros de corrida, 556 tiveram acompanhamento e 306 tinham também parceiro identificado. Em 9 desses 306 registros o parceiro recebeu nos dois eventos seguintes, sem troca de lado ou reinício detectado. Contagem por registro, não por posse única. Das cinco escolhas explicitamente atribuídas à abertura pelo motor, quatro terminaram em passe completo. São métricas diferentes. Nos 14 pares comparáveis dos 12 ensaios dirigidos não houve recepção imediata, nem com nem sem o desvio. A vantagem causal continua em aberto.

## Situação das 30 prioridades

|Nº|Tema|Resultado e próximo passo|
|---|---|---|
|1|Laterais|Ultrapassagem condicionada à cobertura. Medir perdas nas costas.|
|2|Atacantes|Três espaços avaliados com limite da linha de impedimento. Conferir ruptura em bloco baixo.|
|3|Volante|Escolhe o lado de retorno pela pressão e pela rota livre. Medir recepções úteis.|
|4|Expulsões|Meio acompanha a linha real. Resolver o empate do mandante em 9×11.|
|5|Corridas falsas|Reavalia o corredor e mede o parceiro. Faltam pares conclusivos.|
|6|Memória|Pendente isolar adaptação a um marcador recorrente.|
|7|Pós-perda|Aproximação reforçada perto da bola. Medir recuperação em cinco segundos.|
|8|Técnico|Pendente separar estilo de formação e elenco.|
|9|106 gols|Triagem concluída. Medir a posição vertical das mãos nos novos casos.|
|10|Cruzamentos|Tráfego reduz alcance e encaixe. Comparar saídas com permanência na linha.|
|11|Recuperação|Equilíbrio altera tempo. Repetir inversões após primeira defesa.|
|12|Rebote|Maior preferência por regiões laterais. Medir posse após a sobra.|
|13|Técnicas|Separação de bloqueio baixo, força e cobertura. Faltas têm poucos gols.|
|14|xG|Erro menor nas duas amostras. Corrigir viés agregado.|
|15|Contato|Contatos verificados. Pendente variar massa com velocidade fixa.|
|16|Gramado|Luz e textura em camada reutilizada. Conferir contraste por estádio.|
|17|Nomes|Quatro posições com prioridade para não ocultar a bola. Avaliar oscilação em zoom.|
|18|Placar|Contraste e números alinhados. Conferir janela baixa.|
|19|Apresentação|Espaçamento mais curto. Pendente revisar entrada por formação.|
|20|Início|Faixa e edição diferenciadas. Destacar o próximo confronto.|
|21|Hall e artilharia|Realce, filtros e nomes ajustados. Testar acervos longos.|
|22|Identidade|Cores distintas na abertura de Copa e Liga. Estender às demais etapas.|
|23|Festa e pódio|Iluminação do pódio e título da TV. Rever animações e redução de movimento.|
|24|Windows|Pendente escala nativa 125% e 150%.|
|25|1366×768|Regras compactas para alturas até 660 px e largura a partir de 850 px. Conferir área útil real.|
|26|Chat e tabelas|Quebra de texto e espaço da barra de rolagem. Testar zoom e apelidos extensos.|
|27|Pacote|Arquivo JS principal de 505,77 na base local para 497,18 kB. Dados em pacote próprio de 11,34 kB. Não implica menor total transferido. Pendente carregamento por demanda.|
|28|FPS|Simulação passou nas quatro velocidades. Pendente medir tempo de quadro real no organizador.|
|29|Rede|Servidor local testado. Pendente medir atraso e perda na rede do trabalho.|
|30|WebKit|Queda forçada, quadro atualizado, clipes e retorno ao vivo passaram no protocolo. Falta navegador com DOM e Canvas.|

## Validações e reprodução

- O build de produção passou sem elevar o limite de tamanho. A suíte de clubes verificou sete formatos, 13 oficiais, 78 jogos, migração, arquivo, restauração e 380 jogos da Série D em dados de teste. Não foram alterados dados do usuário. Não foi repetida uma carreira longa nesta rodada.
- Rode `node scripts/radar-regression.mjs 0 6 S true M` para S 9234117 em full e 9405824 em live. As quatro velocidades são percorridas pelo teste. Para as auditorias use `node scripts/radar-regression.mjs 0 25 S E M --audit` com i de 0 a 5, M full nos pares e live nos ímpares. Normal E false e S = 28403751 + 1321 × i. Estresse E true e S = 30505611 + 2153 × i. A validação de parceiro repetiu os três primeiros lotes de estresse. O lote antigo de 106 está documentado na avaliação anterior. Use novas sementes para outra calibração.
- Rode `node scripts/duelos-dirigidos.mjs press i` para i de 0 a 5 e decoy de 0 a 11. Rode `node scripts/reposicoes.mjs 0 foul` nos dois lados com foul e corner. Também passaram limoeiro, rebotes-casos, replay-aereo com a versão anterior, `node tv/fluidez.mjs`, `npm --prefix tv test` com e sem TEST_CLIPS e `npm run build`.
- Inspeção local de quatro lances em câmera lenta, 145 amostras cada, via comandos Canvas reproduzidos em Cairo. Replay atual com 4 clipes, 104 posições e 72 quadros. Replay antigo com 6 clipes e 156 posições conferidas em dois contextos JavaScriptCore. O teste de servidor simula interrupção abrupta, avanço do replay, retorno com mesma identidade, súmulas com e sem clipe e retomada do jogo. A verificação de retomada ao vivo usa o outro espectador conectado. O Linux disponível não tinha sessão gráfica utilizável para WebKit nem Windows. Os ensaios temporários de SSR, Cairo e JavaScriptCore não integram a suíte do repositório.

## 21 critérios técnicos

|Critério|Antes → agora (Δ)|Evidência ou próximo teste|
|---|---|---|
|Escolha de passe|9,75 → 9,75 (0,00)|Medir linhas de retorno sob pressão de dois rivais.|
|Memória dos duelos|9,45 → 9,45 (0,00)|Separar o efeito de repetir o marcador do efeito da fadiga.|
|Recuperação do goleiro|9,75 → 9,75 (0,00)|Equilíbrio altera a recuperação em até 60 ms. Repetir duplas de defesa por atributo.|
|Segunda bola|9,75 → 9,75 (0,00)|Medir posse após desvio para a lateral e rebote curto.|
|Inércia|9,75 → 9,75 (0,00)|Conferir a frenagem em inversões de sprint a 4×.|
|Corrida falsa|9,60 → 9,60 (0,00)|Medir vantagem causal com o mesmo passe e a corrida desligada.|
|Domínio de bola|9,75 → 9,75 (0,00)|Revisar a primeira passada após domínio de coxa.|
|Orientação corporal|9,45 → 9,45 (0,00)|Verificar giros de tronco ao receber de costas.|
|Decisão defensiva|9,85 → 9,90 (+0,05)|Cinco cenários mais compactos. Corrigir o empate do mandante com nove.|
|Cara a cara|9,70 → 9,70 (0,00)|Separar saídas tardias de tentativas por cobertura.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Comparar dois técnicos com escalações idênticas.|
|Contato físico|9,70 → 9,70 (0,00)|89 contatos confirmados. Medir impulso com massas diferentes.|
|Dribles|9,60 → 9,60 (0,00)|Separar mudança de direção e drible sob pressão.|
|Interceptações|9,70 → 9,70 (0,00)|Auditar cortes no corredor lateral a 4×.|
|Construção coletiva|9,80 → 9,85 (+0,05)|Mais apoios por condução. Medir passes que realmente quebram a linha.|
|Bloqueios|9,60 → 9,60 (0,00)|Revisar bloqueios baixos pelos pés e a janela das mãos.|
|Bola aérea|9,80 → 9,80 (0,00)|Cobertura de cruzamento considera tráfego. Separar socos e encaixes.|
|Bolas paradas|9,80 → 9,85 (+0,05)|Mais opções na falta curta. Diminuir a distância defensiva após o passe.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Isolar torcida de mando de campo.|
|Equilíbrio da Liga|9,50 → 9,50 (0,00)|Repetir temporadas completas com o novo motor.|
|Adaptação coletiva|9,75 → 9,75 (0,00)|Validar trocas de função após segunda expulsão.|

## 55 telas

Revisão editorial do código e da evidência disponível. Base de notas em AVALIACAO-IA-SEM-BOLA.md, coluna PC como responsividade. Apenas o visual de campo recebeu aumento por inspeção das poses e legendas. As demais notas estão mantidas provisoriamente. Renderizar as abas no servidor não verifica layout. A matriz gráfica de 495 combinações continua sendo a anterior.


### Copa Tera

|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar a 10|
|---|---|---|---|---|
|Início|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|Destacar próximo confronto|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Separar fases e próxima partida|
|Criar campeonato|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,60 → 9,60 (0,00)|Conferir foco ao criar com 13|
|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Reduzir rolagem da escalação|
|Ao Vivo|9,60 → 9,65 (+0,05)|9,50 → 9,50 (0,00)|9,90 → 9,90 (0,00)|Verificar placar e nomes em jogadas congestionadas|
|Apresentação|9,70 → 9,70 (0,00)|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|Conferir saída por teclado|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Destacar resultado e próximo jogo|
|Replay|9,40 → 9,45 (+0,05)|9,50 → 9,50 (0,00)|9,80 → 9,80 (0,00)|Estabilizar legendas no zoom|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Manter filtros visíveis|
|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|Conferir atributos em janela baixa|
|Times e identidade|9,90 → 9,90 (0,00)|9,75 → 9,75 (0,00)|9,85 → 9,85 (0,00)|Verificar escudos com alto contraste|
|Tática|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Rever arraste nas bordas|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Fixar ações sem cobrir nomes|
|Mercado|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Comparar propostas lado a lado|
|Histórico|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Medir abertura de acervo extenso|
|Almanaque|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|Encurtar caminho até o recorde|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Diferenciar séries sem depender de cor|
|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Equilibrar título e resumo|
|Hall da Fama|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Organizar por edição com filtro fixo|
|Artilharia e Elencos|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Fixar filtros e alinhar números|
|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|Conferir nomes nas laterais|
|Inscrições|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|Destacar vagas restantes|
|Configurações|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Agrupar atalhos e restauração|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|Testar prévia com chat|
|Cerimônia|9,60 → 9,60 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Conferir pódio sem animação|

### Liga Tera

|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar a 10|
|---|---|---|---|---|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Destacar acesso e descenso|
|Tabela|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Fixar clube e cabeçalho|
|Rodadas|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Reduzir rolagem entre datas|
|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Explicar os critérios de desempate|
|Amistoso|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Comparar reservas no pré-jogo|
|Ao Vivo|9,45 → 9,50 (+0,05)|9,45 → 9,45 (0,00)|9,70 → 9,70 (0,00)|Testar placar com séries e 4×|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Conferir filtros de divisão|
|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|Conferir nomes extensos|
|Mercado|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Comparar custos na janela baixa|
|Histórico|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,70 → 9,70 (0,00)|Agrupar por temporada|
|Almanaque|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|Medir busca em acervo longo|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Identificar eixos com teclado|
|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Preservar contexto de divisão|
|Hall da Fama|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Separar títulos por divisão|
|Artilharia e Elencos|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,45 → 9,45 (0,00)|Evitar quebra de coluna numérica|

### Tera TV

|Tela|Visual (Δ)|Responsividade (Δ)|Geral (Δ)|Para chegar a 10|
|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Destacar entrada e falhas de conexão|
|Espera|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Indicar espera pelo organizador|
|Apresentação|9,85 → 9,85 (0,00)|9,50 → 9,50 (0,00)|9,75 → 9,75 (0,00)|Testar pular com teclado|
|Transmissão|9,55 → 9,60 (+0,05)|9,45 → 9,45 (0,00)|9,90 → 9,90 (0,00)|Verificar zoom e retorno no WebKit|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|Testar apelidos longos com foco no envio|
|Chaveamento|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Revisar caminhos da repescagem|
|Estatísticas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Fixar nomes em colunas estreitas|
|Jogadores|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Comparar reservas e titulares|
|Súmula e estatísticas|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Manter cabeçalho durante rolagem|
|Súmula e acontecimentos|9,50 → 9,50 (0,00)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|Voltar ao lance após replay|
|Súmula e notas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Alinhar notas e nomes longos|
|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Preservar posição ao trocar série|
|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Testar estados de encerramento|
|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Destacar retorno à sala|
|Final e taça|9,75 → 9,75 (0,00)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|Conferir corte da taça com 150%|

## Prompt de continuidade

Continue o FutTera em Bnpm1/copa-tera na main. Confira o HEAD e leia primeiro CONVERSA-COPA-TERA.txt, AVALIACAO-IA-SEM-BOLA.md e AVALIACAO-COBERTURA-21.md. Registre pedido, resposta e próximo passo no TXT antes de cada bloco. Parta do motor 4381be9 ou do sucessor mais recente. Siga as 30 prioridades do relatório. Corrija a distância após faltas, o empate do mandante em 9×11 e a baixa conversão das corridas falsas. Audite os 115 gols em alcance no estresse, altura e tempo das mãos, rebotes e viés de xG em faltas e fortes com novas sementes. Preserve 13 clubes, Copa, Liga, saves e TV. Teste 0,5×, 1×, 2× e 4×. Valide Windows real a 125% e 150%, WebKit com queda durante replay e retorno sem clipe, FPS e rede local. Refaça a matriz visual das 55 telas e compare os 21 critérios com deltas. Rode testes e build, atualize TXT e prompt, publique na main e sincronize as dez branches somente por avanço seguro.

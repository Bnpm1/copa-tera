# FutTera • Auditoria das 55 melhorias em 18/12/2026

**Meta de 9,50 por critério ainda aberta.** Seis dos 21 critérios de IA atingiram a meta. Das 55 telas históricas, 34 receberam uma nova avaliação ao menos parcial. Nenhuma das reavaliadas alcançou 9,50 simultaneamente em visual, responsividade e geral.

Parti de [1ff3efa](https://github.com/Bnpm1/copa-tera/commit/1ff3efaf8b6f51cb8150bfca2d1398ebd35008a1). Na consulta inicial, os PRs #1 e #2 estavam integrados, sem PR aberto. As outras dez branches não tinham commits à frente. A main já continha o motor e as análises de b3521d5, a interface e os testes de 1ff3efa. Os 55 pedidos aparecem em [CONVERSA-COPA-TERA.txt](CONVERSA-COPA-TERA.txt), na seção “18/12/2026 • FutTera • pacote de 55”. A numeração desta auditoria segue essa lista.

O [commit 781ff26](https://github.com/Bnpm1/copa-tera/commit/781ff26c794d61c533d18e46a082a03568150587) revisou o relógio, o bote, a proteção com o quadril, a lembrança de posições, a leitura do goleiro e o giro no rebote. Também incluiu percurso por adversário, Mercado por setor, filtros, TV e testes. A revisão final corrige os cartões de Impacto e testa o conteúdo interno. As demais funcionalidades da matriz incluem trabalho anterior.

## Comparação executada no motor

Doze partidas completas e doze progressivas em cada versão, com semente 72291, estresse e amostragem em 0,5×, 1×, 2× e 4×. Os picos medem unidades do campo por quadro a 60 Hz em 1×. As decisões alteram os lances seguintes, portanto as trajetórias podem divergir com a mesma semente.

|Métrica|Progressivo antes → depois|Completo antes → depois|
|---|---:|---:|
|Pico do jogador|5,74 → 5,18|5,50 → 4,03|
|Pico nos acréscimos|5,57 → 5,06|5,50 → 4,03|
|Pico da bola|133,51 → 51,85|47,99 → 40,26|
|Passos acima de 3|31.859 → 34.473|8.682 → 7.607|
|Fração dos passos acima de 3|0,99% → 1,11%|0,27% → 0,23%|
|Passos acima de 3 nos acréscimos|5.478 → 1.265|1.752 → 1.968|
|Passes com destinatário alterado|49 → 57|40 → 38|
|Gols registrados|31 → 35|46 → 29|
|Falhas da suíte|0 → 0|0 → 0|

O tempo regulamentar ficou em 180.000 ms em cada jogo. A frequência dos passos rápidos piorou no progressivo e a contagem nos acréscimos piorou no completo. O próximo ajuste precisa controlar ambos. Uma tentativa intermediária com pico da bola de 563,80 foi descartada. Em 24 partidas finais, a soma de xG ficou acima dos gols. Os contadores incluem conjuntos de eventos diferentes e a amostra não basta para inferir viés sistemático.

## Testes e limites

- `npm run build` passou, incluindo geração de voz e pré-teste de equilíbrio. Vite alertou sobre o pacote principal de 510,09 kB minificado. O pré-teste cobre diferenças de 0 e 5 de OVR e 17 formações. A bateria longa de 5.000 por diferença não foi executada.
- `npm run test:radar` passou em 24 jogos completos, com 218/218 contatos confirmados e pico de 5,01. Essa bateria inclui os primeiros 12 jogos completos da comparação. Não somar como partidas independentes.
- Para comparar, execute `node scripts/radar-regression.mjs 0 12 72291 true` e repita acrescentando `live` em cada revisão. [Resultados JSON](resultados-ia-55.json).
- Com Playwright disponível e CHROMIUM_PATH apontando para o executável, rode Vite em 127.0.0.1:5173 e o servidor da TV na porta 8899 com LOCAL_TEST=1 e ADMIN_ORIGIN=http://127.0.0.1:5173 apenas no ambiente local. Rode com Node os scripts em scripts/ indicados abaixo.
- `visual-regression.cjs` passou em 37 estados × 7 larguras (320, 360, 390, 768, 1024, 1366, 1920 px, altura 768). A suíte mede estouro horizontal, controles selecionados, filtros e cartões. Capturas em 320 e 1366 px. Os 37 estados incluem variações da mesma tela. A base passou em 11 × 6. Um título cortado em 320 px escapou à primeira bateria e motivou o teste interno de cartões.
- `tv.cjs`, `tv-networks.cjs` e `npm test` em tv/ passaram. A primeira tentativa estava sem o arquivo local src/live-engine.js. A repetição usou o original da revisão inicial. Dois espectadores, entrada tardia, mapas, pausa, fim e reconexão. Atrasos simulados de 15 e 185 ms, 243 e 218 quadros, ambos em 04:52 no ponto de controle. Sem medição em redes físicas distintas.
- `seasons.cjs` simulou 1.520 jogos por temporada. Heap após coleta de lixo de 29, 50, 71 e 93 MiB. O arquivo histórico chegou a quatro temporadas. A execução anterior documentou 32 a 97 MiB. Isso não prova economia de memória nem exclui vazamento.
- Não houve teste em produção, em aparelhos físicos ou com gravação de dados reais. A avaliação de telas vazias se limita ao estado inicial.

## Matriz dos pedidos

“Observado” significa que o comportamento apareceu na bateria. “Parcial” indica limite funcional ou cobertura incompleta. “Pendente” exige o ambiente externo. A nota das áreas vem depois da matriz.

|Nº|Pedido|Situação|Evidência ou pendência|
|---:|---|---|---|
|1|Eliminar os picos de velocidade nas reposições e acréscimos|Parcial|Parcial. Caíram os quatro picos de jogadores, mas aumentaram os passos rápidos progressivos.|
|2|Implementar colisões físicas independentes para cada pé|Parcial|Pés esquerdo e direito têm alcance e oscilação próprios no bote. Falta a mesma resolução em todo tipo de contato.|
|3|Permitir roubadas de bola em qualquer instante do drible|Parcial|36 desarmes com os pés, 10 antes de 120 ms. A checagem ocorre a cada amostra de condução, sem varredura contínua.|
|4|Fazer qualquer jogador reconsiderar sua ação até o último instante|Parcial|347 reavaliações e 95 trocas de receptor. Parte das finalizações ainda segue o plano.|
|5|Implementar visão periférica e pontos cegos individuais|Parcial|Campo de visão varia com visão, cabeça, distância e varredura. Oclusão por outros corpos pendente.|
|6|Fazer o jogador memorizar temporariamente posições que observou|Observado|Memória de dois minutos com perda de confiança e corte no intervalo. Quatro eventos consultaram posições lembradas.|
|7|Permitir que o jogador engane o adversário com o olhar|Parcial|57 olhares de disfarce. Falta isolar quanto o marcador reage ao olhar.|
|8|Melhorar a preparação corporal antes de receber a bola|Parcial|600 varreduras registradas. Orientação do tronco e cabeça precede o domínio.|
|9|Implementar erros provocados por apoio incorreto do pé|Parcial|78 controles ruins por múltiplas causas. Falta isolar o pé de apoio.|
|10|Diferenciar a habilidade técnica de cada pé|Parcial|Preferência lateral altera alcance e passe. Faltam atributos independentes por fundamento em cada pé.|
|11|Permitir que a bola escape durante arrancadas muito rápidas|Parcial|Um toque longo registrado. Amostra pequena para avaliar arrancadas.|
|12|Implementar desequilíbrio e recuperação após mudanças bruscas de direção|Parcial|Freio por mudança de sentido e retomada por aceleração. Falta medir tempo até recuperar equilíbrio.|
|13|Fazer jogadores protegerem a bola utilizando o próprio corpo|Parcial|O bloqueio depende da projeção do quadril entre adversário e bola. Falta comparação isolada.|
|14|Melhorar a física de trombadas entre jogadores em movimento|Observado|214 contatos confirmados de 214. Massa e aproximação influenciam o afastamento. Não equivale a validar cada choque.|
|15|Permitir disputas simultâneas entre três ou mais jogadores pela bola|Parcial|96 mudanças de favorito na sobra. Três candidatos finais, sem disputa irrestrita.|
|16|Calcular a defesa pela altura real da bola no contato|Parcial|143 leituras de alcance. Altura usa trajetória real e posição interpolada do goleiro. A leitura ainda pode classificar uma defesa já decidida.|
|17|Implementar alcance independente de cada mão do goleiro|Parcial|Distâncias às duas mãos em 3D. Falta articular os braços de forma independente.|
|18|Permitir defesas duplas e triplas com recuperação física contínua|Parcial|Recuperação acumula tempo restante. Sem teste isolado de três defesas consecutivas.|
|19|Fazer goleiros errarem a saída em cruzamentos sob pressão|Parcial|Quatro erros aéreos. Falta determinar quantos foram saídas de goleiro sob pressão.|
|20|Melhorar o posicionamento conforme o ângulo disponível para o chute|Parcial|Ângulo e cobertura entram na escolha. Sem mapa de referência externo.|
|21|Reavaliar o vencedor da disputa aérea até o contato efetivo|Observado|3.160 leituras aéreas e 18 mudanças na disputa antes do contato.|
|22|Implementar efeito lateral mais detalhado nos chutes|Parcial|Curva varia com rotação, distância e tipo de chute. Falta comparar com trajetórias medidas.|
|23|Melhorar quicadas conforme velocidade, rotação e gramado|Parcial|Velocidade, gramado e giro residual afetam a sobra. Sem calibração física por gramado.|
|24|Permitir desvios sucessivos entre jogadores, goleiro e traves|Parcial|28 eventos com ricochete. Até quatro trechos, sem comprovação de sequência completa com trave e goleiro.|
|25|Diferenciar cabeceios direcionados, defensivos e de potência|Parcial|Cabeceio de potência, direcionado e corte defensivo têm ramificações. Falta medir acerto por tipo.|
|26|Implementar linhas defensivas que reajam continuamente à bola|Parcial|Linha reage à bola e ao líder. Sem garantia de atualização contínua entre fases.|
|27|Calcular impedimentos exclusivamente pelas posições no instante do passe|Parcial|Cinco impedimentos observados. A confirmação usa a posição inicial do segmento. Revisar todas as decisões antecipadas.|
|28|Fazer atacantes interromperem e reiniciarem corridas para evitar impedimentos|Parcial|Corridas curvas e armadilhas registradas. Falta cenário específico de parada e retomada.|
|29|Implementar trocas espontâneas de posição entre jogadores|Observado|105 trocas de função registradas.|
|30|Fazer treinadores identificarem fraquezas durante a partida|Parcial|Leitura de flancos e vulnerabilidade no cálculo de passe. Falta teste com inversão de adversário.|
|31|Implementar pressão coordenada com gatilhos específicos|Observado|366 eventos com pressão coordenada.|
|32|Fazer equipes explorarem espaços deixados por expulsões|Parcial|O espaço entra no cálculo. Sem comparação controlada de onze contra dez.|
|33|Melhorar a química com histórico real de atuações em conjunto|Parcial|Minutos compartilhados por dupla influem no passe. O histórico usa aproximação pela duração individual.|
|34|Implementar estratégias específicas para segurar resultados|Parcial|45 ações de ritmo lento e uma proteção no canto.|
|35|Permitir que jogadores desobedeçam ao plano tático conforme personalidade|Parcial|Há traços e desvios táticos. A bateria não evidenciou improvisação explícita.|
|36|Disponibilizar mapas de calor também para espectadores da Tera TV|Observado|Dois espectadores locais, mapa ao vivo e comparação por tempo verificados.|
|37|Replay com linhas das opções de passe que o jogador poderia escolher|Parcial|Linhas de passe no replay. Sem validação de todas as opções contrafactuais.|
|38|Mostrar o campo de visão do jogador selecionado|Parcial|Visão e ângulo do selecionado no radar. Falta comparar desenho e decisão em todos os instantes.|
|39|Exibir a trajetória prevista e a trajetória real da bola|Parcial|Amostras da trajetória e previsão disponíveis. Sem medir erro do traço.|
|40|Calibrar o xG por distância, ângulo, pressão e tipo de chute|Parcial|81,435 xG para 64 gols em 439 finalizações. Amostra sintética, sem calibração externa.|
|41|Implementar estatísticas de assistências esperadas (xA)|Parcial|xA atribuído ao criador a partir do xG. Falta confrontar toda a cadeia de passes.|
|42|Criar estatísticas de passes progressivos e oportunidades criadas|Parcial|152 eventos progressivos. Criação de chances depende da identificação do último passe.|
|43|Mostrar velocidade máxima e distância percorrida individualmente|Parcial|Velocidade e distância derivadas de trajetórias. Falta aferir unidades contra referência real.|
|44|Permitir câmera acompanhando um jogador específico|Parcial|Seleção individual disponível. Falta validar transições da câmera em todos os modos.|
|45|Melhorar comemorações e reações da torcida conforme a importância do gol|Parcial|Placar e minuto mudam a reação. Áudio sem avaliação humana.|
|46|Redesenhar individualmente todas as telas abaixo de 9,0|Parcial|Parcial. Há telas sem nova captura e notas abaixo da meta.|
|47|Modernizar a Central de Times e edição de elencos|Parcial|Central, setores, tática e atributos visitados. Não se gravou edição em save real.|
|48|Reformular Mercado e comparação de jogadores|Observado|Filtragem independente por setor, persistência por modo e comparação de dois goleiros. Sem efetivar a troca.|
|49|Melhorar visualmente Configurações e Amistosos|Parcial|Ajustes e amistosos revisados em sete larguras.|
|50|Uniformizar completamente os menus da Copa e da Liga|Parcial|Navegação compartilhada com atalhos específicos por competição. Paridade incompleta.|
|51|Melhorar o caminho dos clubes no chaveamento|Observado|Percurso exibe adversário, placar do clube, pênaltis e próximos caminhos. Testado o seletor, falta percorrer repescagem completa.|
|52|Implementar filtros persistentes em todas as tabelas|Parcial|Filtros de ranking, notas, Mercado e TV ampliados. Sem teste de recarga para todas as tabelas.|
|53|Testar a Tera TV em redes físicas diferentes|Pendente|Pendente em redes físicas distintas. Atrasos locais não substituem Wi-Fi e 4G.|
|54|Simular temporadas longas para detectar consumo excessivo de memória|Observado|Quatro temporadas e 6.080 partidas. O histórico cresce, sem demonstração de estabilização.|
|55|Validar compilação, responsividade e funcionamento completo antes da publicação|Parcial|Build, simulações e Chromium locais. Sem validação em produção, Safari ou dispositivos físicos.|

## Notas técnicas de 0 a 10

A coluna esquerda usa as últimas notas publicadas em [AVALIACAO-IA-35.md](AVALIACAO-IA-35.md). Essa referência é anterior a 1ff3efa. Os ganhos de nota incluem trabalho já integrado. Somente os indicadores de partidas comparam diretamente o código inicial desta sessão e o final.

À direita está o julgamento técnico atual. Visual considera hierarquia, contraste e legibilidade. Responsividade considera encaixe, rolagem e uso dos controles. Geral inclui clareza do fluxo e cobertura funcional. IA considera autonomia, coerência física e evidência de execução. Uma nota abaixo de 9 indica limitação relevante ou estado pouco demonstrado. De 9 a 9,49 ainda há lacunas. A partir de 9,50 há boa evidência no cenário avaliado. As notas são estimativas subjetivas, sem precisão estatística. NV significa que não houve evidência para reavaliar. A referência anterior de responsividade era de PC. A nova inclui larguras móveis simuladas para Copa e Liga e apenas desktop na TV.

|Área|Reavaliados|Média geral anterior → atual|Gerais ≥ 9,50|
|---|---:|---:|---:|
|Copa Tera|18/25|8,99 → 9,16|0|
|Liga Tera|14/15|8,90 → 9,14|0|
|Tera TV|2/15|9,43 → 9,45|1|
|IA e física|21/21|9,35 → 9,39|6|

Médias simples sobre os mesmos itens com nova nota em cada área. O recorte de duas telas da TV impede usar essas médias para apresentar uma nota global do projeto.

## Copa Tera

|Tela|Visual|Responsividade|Geral|Cobertura e limite|
|---|---|---|---|---|
|Início|9,00 → 9,20|9,00 → 9,35|8,90 → 9,20|Início com clubes e edição|
|Campeonato|9,10 → 9,25|9,10 → 9,30|9,20 → 9,30|Caminho e chave com clube selecionado|
|Criar campeonato|8,70 → 9,00|8,90 → 9,10|8,80 → 9,05|Modal de 12 vagas, exige rolagem|
|Amistoso|8,90 → 9,30|9,00 → 9,35|9,00 → 9,30|Mandante e visitante, ação abaixo da dobra|
|Ao Vivo|9,30 → NV|9,10 → NV|9,60 → NV|Fluxo TV local, sem matriz do painel|
|Apresentação|9,20 → NV|9,10 → NV|9,10 → NV|Escalações no fluxo local|
|Fim de jogo|9,20 → NV|9,10 → NV|9,40 → NV|Placar comparado nos espectadores|
|Replay|9,30 → NV|9,50 → NV|9,70 → NV|Replay sem captura dedicada|
|Jogadores|8,90 → 9,20|9,00 → 9,25|9,00 → 9,20|Busca e catálogo com 132 atletas|
|Carta do atleta|9,30 → NV|9,00 → NV|9,20 → NV|Modal de edição difere da carta|
|Times e identidade|9,10 → 9,30|8,90 → 9,35|9,00 → 9,30|Setores e identidade|
|Tática|9,20 → 9,30|9,00 → 9,30|9,30 → 9,35|Comparador de formações|
|Editar elenco|8,90 → 9,20|8,90 → 9,25|9,00 → 9,20|Atributos em três colunas no celular|
|Mercado|9,00 → 9,35|8,90 → 9,30|8,90 → 9,35|Comparação e troca de setor sem gravar|
|Histórico|9,10 → 9,00|9,00 → 9,10|9,15 → 9,00|Histórico vazio, indicadores densos|
|Almanaque|8,90 → 8,95|8,90 → 9,20|9,00 → 9,00|Estado inicial sem partidas|
|Impacto e Dados|9,00 → 9,20|8,90 → 9,30|9,10 → 9,15|Cartões empilhados, sem atletas ranqueados|
|Imprensa|9,00 → 9,05|9,00 → 9,15|8,90 → 9,00|Painéis fechados|
|Hall da Fama|9,10 → 9,15|9,00 → 9,15|9,10 → 9,10|Resumo de títulos|
|Artilharia e Elencos|9,00 → 9,15|9,00 → 9,20|8,90 → 9,20|Setor e métrica|
|Clubes e campinho|8,80 → 9,05|8,80 → 9,15|8,70 → 9,05|Visão inicial do clube|
|Inscrições|8,90 → 9,05|8,90 → 9,15|8,90 → 9,00|Formulário sem envio|
|Configurações|8,90 → 9,20|8,90 → 9,30|9,00 → 9,20|Painel de armazenamento, sem restaurar save|
|Estúdio da TV|9,20 → NV|9,00 → NV|9,30 → NV|Canal criado e encerrado, sem captura do painel|
|Cerimônia|9,40 → NV|9,00 → NV|9,30 → NV|Sem final completa|

## Liga Tera

|Tela|Visual|Responsividade|Geral|Cobertura e limite|
|---|---|---|---|---|
|Campeonato|8,80 → 9,20|8,80 → 9,30|8,70 → 9,20|Abertura e próxima rodada|
|Tabela|8,80 → 9,15|9,00 → 9,20|9,00 → 9,15|Tabela reduzida sem resultados|
|Rodadas|9,00 → 9,25|9,00 → 9,35|9,00 → 9,30|Seletor de rodada e clube|
|Notas do jogo|8,80 → 8,90|8,80 → 9,15|8,80 → 8,90|Somente aviso sem jogo concluído|
|Amistoso|8,90 → 9,30|8,90 → 9,35|9,00 → 9,30|Busca e lista de 80 clubes|
|Ao Vivo|9,10 → NV|8,90 → NV|9,40 → NV|Sem bateria dedicada da Liga ao vivo|
|Jogadores|8,80 → 9,20|8,90 → 9,25|8,90 → 9,20|Busca em 880 atletas|
|Times|9,00 → 9,25|8,90 → 9,30|9,00 → 9,25|Busca em 80 times|
|Mercado|8,90 → 9,25|8,80 → 9,25|8,80 → 9,20|Seletores iniciais|
|Histórico|9,00 → 9,00|8,90 → 9,10|9,05 → 9,00|Histórico vazio|
|Almanaque|8,80 → 8,95|8,90 → 9,20|8,90 → 9,00|Sem partidas anteriores|
|Impacto e Dados|8,90 → 9,20|8,80 → 9,30|9,00 → 9,15|Resumo antes da rodada|
|Imprensa|8,90 → 9,15|8,80 → 9,20|8,80 → 9,15|Agenda e divisões|
|Hall da Fama|8,80 → 9,10|8,90 → 9,15|8,80 → 9,05|Resumo de títulos|
|Artilharia e Elencos|8,90 → 9,10|8,90 → 9,20|8,80 → 9,15|Ranking e acesso ao elenco|

## Tera TV

|Tela|Visual|Responsividade|Geral|Cobertura e limite|
|---|---|---|---|---|
|Convite e nick|9,10 → NV|9,20 → NV|9,10 → NV|Entrada local, sem matriz|
|Espera|8,80 → NV|9,00 → NV|8,80 → NV|Sem avaliação dedicada|
|Apresentação|9,20 → NV|9,10 → NV|9,10 → NV|Visibilidade de titulares verificada|
|Transmissão|9,30 → 9,35|9,20 → 9,25|9,55 → 9,55|Dois espectadores, teste de largura de 1024 px e capturas desktop|
|Chat|9,10 → NV|9,00 → NV|9,30 → NV|Sem bateria de layout|
|Chaveamento|9,00 → NV|9,00 → NV|9,00 → NV|Funcional no desktop|
|Estatísticas|9,20 → 9,30|9,10 → 9,20|9,30 → 9,35|Mapas por atleta e tempo no desktop|
|Jogadores|8,80 → NV|8,90 → NV|8,90 → NV|Sem nova avaliação visual|
|Súmula e estatísticas|9,00 → NV|9,00 → NV|9,00 → NV|Sem nova avaliação visual|
|Súmula e acontecimentos|8,90 → NV|9,00 → NV|9,00 → NV|Sem nova avaliação visual|
|Súmula e notas|9,00 → NV|8,90 → NV|9,00 → NV|Sem nova avaliação visual|
|Artilharia|8,80 → NV|9,00 → NV|8,90 → NV|Sem nova avaliação visual|
|Apostas|8,80 → NV|8,70 → NV|8,80 → NV|Sem nova avaliação visual|
|Encerramento|8,90 → NV|8,90 → NV|8,90 → NV|Encerramento verificado, sem grade visual|
|Final e taça|9,50 → NV|9,10 → NV|9,40 → NV|Sem final completa|

## IA e física

|Critério|Nota|Evidência ou limite|
|---|---|---|
|Escolha de passe|9,65 → 9,65|95 trocas de destinatário. Ainda há ações predeterminadas.|
|Memória dos duelos|9,30 → 9,30|Hábitos decaem com o tempo. Poucos usos da memória espacial.|
|Recuperação do goleiro|9,45 → 9,45|Interpolação do goleiro melhorou. Faltou sequência tripla isolada.|
|Segunda bola|9,40 → 9,45|96 inversões de favorito e 28 lances com desvio.|
|Inércia|8,80 → 9,00|Picos menores, frequência acima de três ainda alta.|
|Corrida falsa|9,20 → 9,20|Curvas observadas, sem contagem de enganos eficazes.|
|Domínio de bola|9,35 → 9,35|Controle distingue altura e pressão, toque longo raro.|
|Orientação corporal|9,30 → 9,40|Varredura visual e ajuste do corpo antes do toque.|
|Decisão defensiva|9,55 → 9,55|Cobertura e tentativas de bote durante a condução.|
|Cara a cara|9,25 → 9,30|Altura e reação entram no lance, resultado ainda parcialmente planejado.|
|Personalidade dos técnicos|9,45 → 9,45|Adaptação por perfil sem experimento controlado.|
|Contato físico|9,00 → 9,35|214 contatos confirmados. A proteção agora depende do ângulo.|
|Dribles|9,60 → 9,60|Dez desarmes nos primeiros 120 ms, incluindo a primeira amostra elegível.|
|Interceptações|9,55 → 9,55|Cortes dependem da trajetória e do alcance.|
|Construção coletiva|9,55 → 9,55|Passe progressivo e minutos conjuntos. Falta avaliar escala histórica.|
|Bloqueios|9,30 → 9,30|Altura limita bloqueios, sem nova bateria de barreira.|
|Bola aérea|9,35 → 9,45|18 mudanças durante disputas e tipos de cabeceio.|
|Bolas paradas|9,30 → 9,30|Cronômetro mantido, reposições ainda causam picos.|
|Torcida e pressão|9,30 → 9,30|Reações por minuto e placar sem ensaio perceptivo.|
|Equilíbrio da Liga|9,10 → 9,10|Pré-build com 17 formações. Faltou o teste longo de equilíbrio.|
|Adaptação coletiva|9,55 → 9,55|Pressão coordenada e 105 trocas, sem isolar expulsões.|

## Continuidade

Priorizar a frequência de passos rápidos sem aumentar o pico da bola. Em seguida isolar decisões de finalização, apoio e recuperação tripla, comparar xG por tipo de lance e testar sequências de rebotes. Repetir a avaliação com históricos preenchidos, finais, TV móvel e aparelhos em redes independentes. Confirmar recarga dos filtros, volume do arquivo histórico e peso do pacote de produção.


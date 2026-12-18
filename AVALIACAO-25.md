# FutTera • Revisão das 25 propostas em 18/12/2026

A meta de 9,50 em cada critério continua aberta. Quatro telas atingiram as três notas, contra duas anteriormente. São 28 de 165 notas de interface e 13 de 21 critérios de IA na meta. Restam 137 notas de interface e oito critérios de IA.

|Área|Visual|Responsividade|Geral ou IA|Na meta|
|---|---|---|---|---|
|Copa Tera|9,26 → 9,36 (+0,10)|9,30 → 9,38 (+0,08)|9,28 → 9,37 (+0,09)|13/75|
|Liga Tera|9,29 → 9,37 (+0,08)|9,31 → 9,38 (+0,07)|9,27 → 9,36 (+0,09)|12/45|
|Tera TV|9,28 → 9,33 (+0,05)|9,29 → 9,33 (+0,04)|9,29 → 9,34 (+0,05)|3/45|
|IA e física|—|—|9,46 → 9,48 (+0,02)|13/21|

**Leitura das notas.** A coluna da esquerda vem da [avaliação anterior](AVALIACAO-40.md). À direita estão a nota desta revisão e a diferença entre parênteses. São avaliações técnicas de 0 a 10, arredondadas, com julgamento visual. Hierarquia, legibilidade e identidade compõem o visual. A responsividade considera uso dos controles e espaço útil no PC. Geral considera o fluxo completo. A IA considera comportamento, evidências e limitações. Um teste de largura aprovado sozinho não justifica 9,50. A média é simples por área.

## Times e campinho

[Campo anterior](avaliacao-40/titulares.jpg) · [Novo 5-4-1](avaliacao-25/541.jpg)

![5-4-1 do FutTera com laterais adiantados e dupla de volantes](avaliacao-25/541.jpg)

Os números abaixo representam a distância vertical a partir do topo do campo, em porcentagem. O ataque fica em cima. Os pontos são do desenho tático da interface e não alteram a posição inicial da simulação.

|Linha|Altura no campo|
|---|---:|
|Centroavante|10%|
|ME e MD|32%|
|Volantes|48%|
|Laterais|58%|
|Zagueiros|69%, 71%, 69%|
|Goleiro|90%|

A posição de cada carta segue a vaga tática original. Há desenhos para 17 formações e uma variação para o 3-5-2 do Injustice United. O sinal ↺ identifica a posição de origem em improvisações. As ligações usam experiência compartilhada. O campo estreito mantém uma grade de leitura. Referências de funções e organização consultadas em [FIFPlay](https://www.fifplay.com/fc-24/formations/5-4-1/) e [FUTWIZ](https://www.futwiz.com/custom-tactics/view/8730-12d1-24ad-6516-ed21-d3bd). Retratos, cartas e coordenadas próprios.

## O que mudou nas 25 propostas

|Nº|Trabalho e limite|
|---|---|
|1|Inscrições com prévia de uniforme, retrato e texto em coluna lateral. Ainda há rolagem até a confirmação.|
|2|Criação com contagem, estado da preliminar e clubes selecionados destacados.|
|3|Primeiro resultado dos filtros em destaque com acesso à súmula. Falta medir busca em histórico longo.|
|4|Almanaque destaca a maior goleada e o número de edições.|
|5|Imprensa exibe confronto seguinte e jogos concluídos. Agenda e manchete ainda podem repetir dados.|
|6|Hall mostra campeão e edições. Falta abrir a campanha diretamente.|
|7|Campinho usa as cartas interativas e mantém o desenho anterior numa seção expansível.|
|8|Notas com filtro por setor, ordem por quatro indicadores, defesas e destaque do MVP.|
|9|Ao Vivo com botões de ritmo no PC, modo indicado e troca sem reiniciar. Drama Máximo mantém a velocidade selecionada.|
|10|TV encerra com total de partidas concluídas, gols e campeão quando disponível.|
|11|Bilhete com progresso e limpeza de seleções. Líderes e regra de empate na artilharia. Tabela de classificação ainda pede trabalho próprio.|
|12|Contraste dos modos Copa e Liga e ajustes ao espaço útil. Menus extensos permanecem pendentes.|
|13|Ritmo redistribuído por blocos e ajustes de deslocamento. Persistem picos nos acréscimos.|
|14|Finta de corrida verifica se o mesmo marcador seguiu o deslocamento. Falta contar o ganho de espaço.|
|15|Recuperação acumulada do goleiro testada em série controlada. Sem comprovação de frequência espontânea de defesas triplas.|
|16|Mudança de lado após defesa recente afeta atraso e alcance. Falta reproduzir a inversão no meio de todo mergulho.|
|17|Abertura do braço e alcance entram no contato e na estimativa da defesa. Parte dos desfechos ainda é decidida antes da colisão.|
|18|Interseção contínua entre chuteira e bola nos intervalos amostrados durante o drible. Não cobre toda colisão entre dois corpos.|
|19|Memória do lado do drible persiste conforme a repetição observada.|
|20|Pressão, corrida e orientação do pé fraco influenciam o risco de domínio ruim.|
|21|Cabeceios direcionados e fortes têm perfis diferentes de deslocamento e curva. Corte defensivo permanece distinto.|
|22|Risco, pressão e saldo de expulsões modificam a decisão de trocar de formação.|
|23|xG ajustado ao desequilíbrio no contato. Falta validar a calibração por faixa de probabilidade.|
|24|Criação de chances da rápida ajustada para diferenças grandes de OVR. Resultados ainda variam por amostra.|
|25|Compressão na virada da temporada e carregamento sob demanda de mais campos. Dez temporadas simuladas e restauração por amostragem.|

## Medições antes e depois

A base foi a main em 4cf51af, com o código de ec61a0c. As versões locais dos nove arquivos editados conferiam com os blobs remotos antes da edição. Não havia PR aberto. [Resultados registrados](avaliacao-25/testes.json).

|Métrica a 1×|Progressivo|Completo|
|---|---|---|
|Pico de deslocamento do jogador|4,07 → 3,64|3,36 → 5,32|
|Pico de deslocamento da bola|40,58 → 36,27|33,49 → 53,02|
|Passos acima de 3|18.449 → 13.966|1.156 → 695|
|Proporção desses passos|0,59% → 0,44%|0,037% → 0,023%|
|Passos acima de 3 nos acréscimos|1.091 → 2.447|1.156 → 695|
|Contatos confirmados|96/96 → 98/98|105/105 → 87/87|
|Gols no radar|45 → 33|33 → 43|
|Gols na rápida pareada|50 → 33|50 → 40|
|xG no radar|37,02 → 37,08|43,11 → 36,30|

**Regressão a acompanhar.** A incidência de movimentos rápidos caiu, mas o maior pico do modo completo aumentou numa condução nos acréscimos. No progressivo aumentaram os passos rápidos nos acréscimos. Um bloco com pouca duração pode concentrar muito deslocamento. A próxima correção deve redistribuir o esforço antes de gerar a trajetória, preservando contatos e relógio. Evitar simplesmente suavizar a imagem depois de determinar a posse.

### As quatro velocidades

O relógio de simulação usa as mesmas trajetórias em todos os ritmos. O controle multiplica o avanço do tempo de reprodução. Drama modifica a variabilidade da simulação e pode ser usado com qualquer velocidade. Na tabela, cada pico é a distância entre amostras dividida pelo multiplicador para comparar ritmos a uma referência de 60 Hz. Unidades de campo por quadro equivalente de 1×. Não são km/h nem medições de FPS real. Os grupos com e sem Drama usam confrontos diferentes, portanto não isolam o efeito causal de Drama.

|Modo|Drama|Ritmo|Pico do jogador antes → depois|Pico da bola antes → depois|
|---|---|---|---|---|
|completo|Sim|0,5×|2,77 → 5,32|51,43 → 53,06|
|completo|Sim|1×|2,77 → 5,32|27,67 → 53,02|
|completo|Sim|2×|2,77 → 5,32|27,58 → 52,69|
|completo|Sim|4×|2,76 → 5,31|27,54 → 51,21|
|completo|Não|0,5×|3,36 → 2,79|43,94 → 40,40|
|completo|Não|1×|3,36 → 2,79|33,49 → 40,37|
|completo|Não|2×|3,36 → 2,79|33,47 → 40,18|
|completo|Não|4×|3,36 → 2,79|33,46 → 38,82|
|progressivo|Sim|0,5×|3,64 → 3,36|50,79 → 39,34|
|progressivo|Sim|1×|3,64 → 3,36|36,27 → 33,57|
|progressivo|Sim|2×|3,64 → 3,35|36,25 → 33,54|
|progressivo|Sim|4×|3,63 → 3,35|36,23 → 33,53|
|progressivo|Não|0,5×|4,07 → 3,64|47,14 → 49,32|
|progressivo|Não|1×|4,07 → 3,64|40,58 → 36,27|
|progressivo|Não|2×|4,07 → 3,64|40,56 → 36,26|
|progressivo|Não|4×|4,05 → 3,63|40,52 → 36,14|

Em cada versão, 12 jogos completos e 12 progressivos em estresse com semente 72291. O script alterna Drama entre os jogos e amostra as quatro velocidades em cada um. Não contar quatro vezes a mesma partida. Zero falhas nas asserções e 180.000 ms de tempo regulamentar de simulação em cada partida. A sequência de números aleatórios pode divergir após mudanças de decisão.

**Verificação com outra semente.** Em 12 jogos adicionais com 85313, seis por modo, o pico do jogador e da bola a 1× chegou a 2,66 e 36,99 no completo e 6,41 e 64,04 no progressivo. Houve 96 contatos previstos e confirmados. Foram 16 gols para 16,57 xG e 19 para 17,35 xG. As rápidas pareadas tiveram 23 e 25 gols. O ganho da primeira amostra não basta para declarar equivalência. Os totais de chances e gols também não permitem concluir calibração por faixa. O próximo ensaio deve comparar probabilidades previstas e conversão por distância, ângulo e pressão, com amostra maior e separada do ajuste.

**Goleiros.** No lote principal apareceram duas leituras de inversão no completo. O contador de mergulhos consecutivos durante a recuperação não registrou sequência natural. O ensaio controlado forçou três defesas em lados alternados e uma após intervalo. A cadeia passou por 1, 2, 3 e voltou a 1. Não equivale a observar três defesas espontâneas na mesma jogada.

## Como reproduzir

- Execute `node scripts/radar-regression.mjs 0 12 72291 true` e repita com `live` ao final. Para a segunda amostra use 0 6 85313 true. Na base, use o mesmo instrumento atualizado com o código original do aplicativo e do worker.
- Execute `node scripts/keeper-series.mjs` e `node scripts/balance.mjs 250 0 5 20 --formations=6`. A segunda bateria teve 204 confrontos por formação, com pontos normalizados entre 45,34% e 54,90%. É uma verificação curta das 17 formações.
- Com Vite local na porta 5173, Chromium via CHROMIUM_PATH e Playwright, rode os scripts .cjs em scripts/. visual-regression passou em 37 estados e sete larguras, total de 259 verificações. cards passou em 17 formações × cinco larguras e testou a ordem e a área útil do 5-4-1 em 1024, 1366 e 1920 px com altura de 850 px. desktop-audit abriu a ficha, simulou uma rodada e conferiu notas, histórico, almanaque e imprensa. rates verificou avanço do relógio e pausa nas trocas, sem medir o tempo de parede de oito jogos inteiros.
- Para tv.cjs, execute o servidor da TV na porta 8899 com LOCAL_TEST=1 e ADMIN_ORIGIN=http://127.0.0.1:5173. Defina SHOTS para as capturas e ALL_GAMES=1 para a Copa inteira. Uma versão intermediária passou nos 18 jogos, campeão, replay, taça, isolamento da Liga e encerramento. Após o ajuste final do ritmo, a repetição de dois jogos e o resumo do canal passaram. npm test na TV passou. Sem testes de redes físicas, envio de chat entre participantes ou apostas com carteira real.
- `node scripts/seasons.cjs 10` simulou 15.200 partidas por versão. Heap JS após coleta passou de 25 para 23 MiB ao fim da décima temporada. Comparação de uma súmula a cada virada e de cinco por temporada no restauro. A medição foi feita antes dos últimos ajustes exclusivos do radar e da interface. Não mede RAM total nem garante uma busca rápida em arquivos longos.
- Vite build passou com alerta do pacote principal de 522,28 kB. A geração de voz do prebuild não foi repetida. Não houve verificação no Render.

As 55 linhas abaixo avaliam a interface no PC com base em capturas, incluindo miniaturas, navegação e testes selecionados. A cobertura varia por tela. Os 259 testes e as 85 combinações de cartas são baterias diferentes. As exclusões anteriores de redução de rolagem no celular e de redes físicas continuam fora do escopo.

## Copa Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Início|9,20 → 9,25 (+0,05)|9,35 → 9,35 (0,00)|9,20 → 9,25 (+0,05)|O seletor de competição está mais claro. Trazer o próximo duelo para o topo.|
|Campeonato|9,25 → 9,35 (+0,10)|9,30 → 9,40 (+0,10)|9,30 → 9,35 (+0,05)|Acesso direto às velocidades. Fixar o próximo confronto durante a rolagem.|
|Criar campeonato|9,00 → 9,40 (+0,40)|9,10 → 9,45 (+0,35)|9,05 → 9,40 (+0,35)|Seleção com contagem e estado das vagas. A preliminar ainda exige rolagem.|
|Amistoso|9,30 → 9,35 (+0,05)|9,35 → 9,40 (+0,05)|9,30 → 9,35 (+0,05)|Separação entre velocidade e Drama. Aproximar a confirmação dos dois clubes.|
|Ao Vivo|9,40 → 9,50 (+0,10)|9,35 → 9,50 (+0,15)|9,55 → 9,60 (+0,05)|Troca de velocidade em um clique. Medir quadros perdidos em monitor de 60 Hz com a TV ligada.|
|Apresentação|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Conservar o nome do clube visível durante as transições.|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Agrupar melhores atletas junto ao placar.|
|Replay|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|9,70 → 9,70 (0,00)|Dar mais contraste ao quadro selecionado e exibir o instante exato do contato.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Manter a comparação ao trocar página.|
|Carta do atleta|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Fixar a identificação do jogador ao rolar atributos.|
|Times e identidade|9,55 → 9,70 (+0,15)|9,50 → 9,60 (+0,10)|9,50 → 9,65 (+0,15)|Profundidade, lateralidade e posições conferidas. Testar nomes personalizados de 55 caracteres e zoom.|
|Tática|9,30 → 9,45 (+0,15)|9,30 → 9,40 (+0,10)|9,35 → 9,45 (+0,10)|Escolha e leitura do desenho melhoraram. Mostrar as duas alternativas na mesma escala.|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Indicar atributos modificados antes da gravação.|
|Mercado|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Manter setor e OVR visíveis ao escolher o segundo jogador.|
|Histórico|9,20 → 9,35 (+0,15)|9,25 → 9,40 (+0,15)|9,25 → 9,40 (+0,15)|O primeiro resultado filtrado abre a súmula. Dar acesso rápido à limpeza de filtros.|
|Almanaque|9,15 → 9,25 (+0,10)|9,30 → 9,35 (+0,05)|9,15 → 9,25 (+0,10)|A maior diferença de gols ganhou destaque. Ampliar estado inicial sem registros.|
|Impacto e Dados|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,15 → 9,15 (0,00)|Trazer o líder do ranking para o início.|
|Imprensa|9,15 → 9,35 (+0,20)|9,25 → 9,35 (+0,10)|9,15 → 9,35 (+0,20)|Próximo confronto separado. Reduzir repetição com a agenda editorial.|
|Hall da Fama|9,15 → 9,35 (+0,20)|9,15 → 9,35 (+0,20)|9,10 → 9,30 (+0,20)|Resumo de campeão e edições. Direcionar para a campanha jogo a jogo.|
|Artilharia e Elencos|9,15 → 9,20 (+0,05)|9,20 → 9,25 (+0,05)|9,20 → 9,25 (+0,05)|Acrescentar indicação de desempate e médias.|
|Clubes e campinho|9,05 → 9,55 (+0,50)|9,15 → 9,50 (+0,35)|9,05 → 9,50 (+0,45)|Campo de cartas com acesso à ficha e desenho alternativo. Expor reservas.|
|Inscrições|9,05 → 9,40 (+0,35)|9,15 → 9,40 (+0,25)|9,00 → 9,35 (+0,35)|Prévia lateral com uniforme e retrato. A confirmação ainda pede rolagem em PC baixo.|
|Configurações|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Exibir duração da última gravação e do último restauro.|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|Fixar ações ao ampliar a interface para 125%.|
|Cerimônia|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Exibir o replay e a navegação dos prêmios simultaneamente.|

## Liga Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Campeonato|9,20 → 9,35 (+0,15)|9,30 → 9,40 (+0,10)|9,20 → 9,35 (+0,15)|Seletor de competição mais claro. Fixar série e próximo jogo.|
|Tabela|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,20 → 9,20 (0,00)|Manter saldo e posição juntos ao usar todas as colunas.|
|Rodadas|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Sinalizar rodadas incompletas nas outras séries.|
|Notas do jogo|9,30 → 9,50 (+0,20)|9,30 → 9,45 (+0,15)|9,30 → 9,50 (+0,20)|Ordenação e filtro por setor, defesas e MVP. Subir a primeira linha da tabela.|
|Amistoso|9,30 → 9,35 (+0,05)|9,35 → 9,40 (+0,05)|9,30 → 9,35 (+0,05)|Indicar a série ao pesquisar clubes.|
|Ao Vivo|9,35 → 9,45 (+0,10)|9,30 → 9,45 (+0,15)|9,40 → 9,50 (+0,10)|Velocidades e Drama separados. Testar em janela pouco alta.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Comparar atletas entre séries sem perder a página.|
|Times|9,55 → 9,70 (+0,15)|9,50 → 9,60 (+0,10)|9,50 → 9,65 (+0,15)|Posições escalonadas verificadas. Testar 80 clubes com alterações manuais.|
|Mercado|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|9,20 → 9,20 (0,00)|Mostrar o efeito da troca em cada setor.|
|Histórico|9,35 → 9,50 (+0,15)|9,35 → 9,45 (+0,10)|9,35 → 9,50 (+0,15)|Destaque abre a partida mais recente da seleção. Medir busca textual após dez temporadas.|
|Almanaque|9,35 → 9,50 (+0,15)|9,35 → 9,45 (+0,10)|9,30 → 9,50 (+0,20)|Destaque de placar e líderes. Mostrar recorte por série na maior goleada.|
|Impacto e Dados|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,15 → 9,15 (0,00)|Oferecer comparação normalizada entre divisões.|
|Imprensa|9,40 → 9,50 (+0,10)|9,35 → 9,45 (+0,10)|9,35 → 9,50 (+0,15)|Confronto e manchete ganharam hierarquia. Eliminar duplicação da agenda.|
|Hall da Fama|9,10 → 9,30 (+0,20)|9,15 → 9,30 (+0,15)|9,05 → 9,25 (+0,20)|Exibir campeões por série com acessos e quedas.|
|Artilharia e Elencos|9,10 → 9,10 (0,00)|9,20 → 9,20 (0,00)|9,15 → 9,15 (0,00)|Separar ranking geral e da divisão.|

## Tera TV

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Explicar recuperação do perfil salvo.|
|Espera|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Mostrar confronto assim que os dois clubes estiverem definidos.|
|Apresentação|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Verificar nomes extremos em janelas baixas.|
|Transmissão|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,55 → 9,55 (0,00)|Medir cadência, sincronismo e áudio em 4× no PC do espectador.|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|Verificar mensagens longas com histórico cheio.|
|Chaveamento|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|Centralizar o caminho selecionado sem perder o resultado.|
|Estatísticas|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Igualar escalas de calor dos dois tempos.|
|Jogadores|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|Persistir o destaque ao reordenar atletas.|
|Súmula e estatísticas|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Mostrar diferença absoluta nas barras.|
|Súmula e acontecimentos|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Adicionar saltos para gols e separação dos tempos.|
|Súmula e notas|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|Levar à TV filtro e destaque do MVP da Liga.|
|Artilharia|9,15 → 9,30 (+0,15)|9,25 → 9,35 (+0,10)|9,20 → 9,35 (+0,15)|Regra de empates visível e líder destacado. Validar empate múltiplo.|
|Apostas|9,05 → 9,30 (+0,25)|9,10 → 9,35 (+0,25)|9,10 → 9,35 (+0,25)|Progresso, limpeza e bilhete fixo. Testar cinco jogos e mudança de cotações.|
|Encerramento|9,00 → 9,40 (+0,40)|9,15 → 9,40 (+0,25)|9,10 → 9,40 (+0,30)|Resumo com jogos, gols e campeão. Oferecer último placar e acesso ao arquivo.|
|Final e taça|9,60 → 9,60 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Conferir taça com nomes longos a 125% de zoom.|

## IA e física

|Critério|Nota|Avaliação e próximo teste|
|---|---|---|
|Escolha de passe|9,70 → 9,70 (0,00)|Apoio extra limitado em séries longas. Conferir escolhas contra bloco baixo.|
|Memória dos duelos|9,40 → 9,45 (+0,05)|O tempo de memória aumenta com repetições. Medir quanto um atacante ganha ao variar a finta.|
|Recuperação do goleiro|9,45 → 9,50 (+0,05)|Recuperação acumulada validada em série sintética. Medir rebotes espontâneos.|
|Segunda bola|9,50 → 9,50 (0,00)|Repetir disputa após soco, desvio e trave em cenários equivalentes.|
|Inércia|9,35 → 9,30 (-0,05)|Menos passos rápidos, mas pico isolado pior no modo completo. Separar ações de acréscimos muito curtos.|
|Corrida falsa|9,20 → 9,40 (+0,20)|A resposta exige deslocamento do marcador correto. Falta contar quantos corredores abrem.|
|Domínio de bola|9,45 → 9,50 (+0,05)|Domínio inclui velocidade, pressão, orientação e pé fraco. Testar os dois lados com o mesmo jogador.|
|Orientação corporal|9,45 → 9,45 (0,00)|Conferir orientação do tronco e da cabeça na recepção de costas.|
|Decisão defensiva|9,55 → 9,55 (0,00)|Isolar cobertura lateral em inferioridade.|
|Cara a cara|9,45 → 9,50 (+0,05)|Mudança de direção e alcance influenciam a defesa. Ainda há desfechos pré-selecionados.|
|Personalidade dos técnicos|9,45 → 9,50 (+0,05)|Risco, pressão e expulsão alteram o momento da troca de esquema. Comparar perfis por clube.|
|Contato físico|9,50 → 9,55 (+0,05)|Varredura do pé em relação à bola entre amostras. Verificar contatos simultâneos de dois marcadores.|
|Dribles|9,60 → 9,60 (0,00)|Medir drible encadeado contra o mesmo marcador ao longo de 90 minutos.|
|Interceptações|9,55 → 9,55 (0,00)|Testar alcance em cruzamento rasteiro com cansaço extremo.|
|Construção coletiva|9,55 → 9,55 (0,00)|Testar se redução de passes redundantes preserva o terceiro homem em campo aberto.|
|Bloqueios|9,40 → 9,40 (0,00)|Comparar barreiras contra chutes altos e rasteiros.|
|Bola aérea|9,45 → 9,50 (+0,05)|Potência e direção alteram curva e velocidade. Medir contato entre cabeças e ombros.|
|Bolas paradas|9,40 → 9,35 (-0,05)|Comparar lateral, saída, tiro de meta e falta em amostra maior.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Medir percepção da torcida com narração em diferentes ritmos.|
|Equilíbrio da Liga|9,35 → 9,35 (0,00)|Validar pesos por diferença de OVR com mais sementes e clubes reais.|
|Adaptação coletiva|9,55 → 9,60 (+0,05)|Reação ao saldo de expulsões e estilo do técnico. Testar dez contra nove e empates após 80 minutos.|

## Continuidade

Continue o FutTera em Bnpm1/copa-tera. Leia primeiro CONVERSA-COPA-TERA.txt na main e a avaliação mais recente. Confira commits, branches e PRs e preserve mudanças novas. Retome as 25 propostas após ec61a0c, priorizando visual e responsividade no PC, cartas originais em posições escalonadas nas 17 formações, IA e física. Teste 0,5×, 1×, 2× e 4× com e sem Drama. Antes de cada bloco registre no TXT minhas mensagens, suas respostas e o próximo passo. Compare antes e depois, reavalie as 55 telas e os 21 critérios de IA, mostre notas, variações, pendências e o que chegou à main. Meta 9,50 em cada critério.


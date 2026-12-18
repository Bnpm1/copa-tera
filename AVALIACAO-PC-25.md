# FutTera • 25 melhorias de PC, movimentação e IA

Revisão de 18/12/2026. Usei a [main em 6a9a19a](https://github.com/Bnpm1/copa-tera/tree/6a9a19a91612dbd0c3cc49b448079a62f180c690) com as escalações e os retratos de e8704ad. As notas anteriores vêm de [AVALIACAO-25.md](AVALIACAO-25.md). Organizei as recomendações dispersas por tela e critério em 25 itens. O pacote anterior e as capturas antigas foram preservados.

**O pico nos acréscimos caiu de 6,41 para 2,72 unidades de campo por quadro equivalente de 1×.** O custo foi, em média, 4,20 s adicionais de exibição por partida a 1×, dos quais 3,30 s nos 90 minutos e 0,90 s nos acréscimos. A duração nominal de 180 s e o total de minutos no placar foram preservados. O tempo de parede inclui ainda intervalo, comemorações, replays e possíveis esperas do navegador.

|Área|Visual|Responsividade no PC|Geral ou IA|
|---|---:|---:|---:|
|Copa Tera|9,36 → 9,39 (+0,03)|9,38 → 9,41 (+0,03)|9,37 → 9,41 (+0,04)|
|Liga Tera|9,37 → 9,41 (+0,04)|9,38 → 9,42 (+0,04)|9,36 → 9,43 (+0,07)|
|Tera TV|9,33 → 9,38 (+0,05)|9,33 → 9,36 (+0,03)|9,34 → 9,42 (+0,08)|
|IA e física|—|—|9,48 → 9,51 (+0,03)|
|**Projeto**|—|—|**9,39 → 9,44 (+0,05)**|

As notas são avaliações técnicas, não porcentagens de testes aprovados. Média simples das telas por área e das quatro áreas antes do arredondamento. As variações comparam as notas exibidas. A tabela completa no fim traz as 55 telas e 21 critérios. Visual considera leitura, identidade e hierarquia. Responsividade mede uso do espaço e acesso aos controles no PC. Geral inclui recursos e confiabilidade. A análise de IA considera as decisões, a simulação e as limitações observadas. Mantive as notas onde faltou evidência de mudança. Nenhum dos 186 critérios individuais chegou a 10. Revisei capturas, inclusive miniaturas, fluxos e código. A cobertura não é igual para todas as telas.

## O que mudou

1. **Acréscimos**. Cada fase congestionada recebe tempo visual suficiente para o maior deslocamento por amostra. A bola e os jogadores usam o mesmo relógio.
2. **Tempo normal**. O mesmo controle limita os picos nos 90 minutos, com margem diferente da usada depois dos 90. O tempo lógico fica separado da apresentação.
3. **Passe de apoio**. Nos acréscimos, um desvio por outro jogador exige uma linha direta bloqueada, abertura melhor e trajeto adicional curto.
4. **Cobertura do lateral**. O custo de chegar à posição considera o desgaste e a função de quem vai cobrir.
5. **Mudança de direção**. O jogador sem bola reduz a resposta em curvas fechadas quando cansado.
6. **Bote**. O cansaço reduz a extensão do pé durante uma tentativa de roubo.
7. **Interceptação**. A reação e a fadiga limitam o alcance extra em passes baixos.
8. **Goleiro**. A recuperação após uma defesa considera a distância até a mão mais próxima. A sequência de defesas ainda precisa de uma amostra natural maior.
9. **Pausa**. A troca de velocidade em pausa preserva o quadro exibido e o tempo restante.
10. **Preliminar**. Seleção e confrontos dividem a largura do monitor. Todos os pares aparecem juntos em 1366 × 768.
11. **Inscrições**. A confirmação fica na faixa de estado, junto ao clube, nome e OVR.
12. **Histórico**. Busca sem acentos, limpeza fora do painel de filtros e cache dos nomes de época sem alterar os arquivos salvos.
13. **Mercado**. A identificação dos dois atletas e o OVR acompanham a seleção. O setor com maior mudança recebe destaque.
14. **Liga**. A tabela completa mostra saldo junto à posição.
15. **Rodadas**. Quatro indicadores mostram as partidas pendentes em cada série.
16. **Amistosos**. A série aparece nos resultados e nas opções de clube da Liga.
17. **Impacto e Dados**. O primeiro colocado acompanha o filtro e a ordenação. Uma ação repõe os valores padrão.
18. **Ficha do atleta**. A identificação acompanha a rolagem. A barra de ações do estúdio também foi fixada.
19. **TV em pontos corridos**. Posição, escudo, pontos, jogos, vitórias, empates, derrotas e saldo na tabela.
20. **Chaveamento**. Ao selecionar um clube, a TV centraliza um confronto da campanha.
21. **Ocupação na TV**. Os dois mapas passam a usar o mesmo máximo, inclusive ao trocar o tempo.
22. **Súmula**. Diferença absoluta junto aos números das duas equipes.
23. **Acontecimentos**. Separação por tempo e filtro de gols baseado no tipo do evento. Relatórios antigos continuam legíveis.
24. **Notas**. Filtro por posição e marcação do craque na tabela da súmula.
25. **Jogadores na TV**. Destaque selecionável que acompanha o jogador ao reordenar a tabela.

## Comparação visual

|Antes|Depois|
|---|---|
|![Preliminar anterior](avaliacao-pc/pre-criar.png)|![Nova preliminar](avaliacao-pc/last-criar.png)|

[Central de inscrições](avaliacao-pc/last-copa-inscrever.png) · [Rodadas e divisões](avaliacao-pc/last-rodadas.png)

## Resultados de movimento

[Resultados das oito baterias em JSON](avaliacao-pc/testes.json). Duas sementes por modo, 12 jogos com 72291 e seis com 85313. Foram 36 simulações de radar por versão, cada uma amostrada nas quatro velocidades. Drama alternou por jogo. Os confrontos de cada grupo são diferentes. As colunas indicam máximos entre as sementes, não médias. A comparação mede posições simuladas em unidades do campo por quadro a 60 Hz, divididas pela velocidade selecionada. Não é uma medição do FPS do monitor. A nova IA pode mudar a sequência aleatória e o tipo de lance em cada teste.

|Motor|Drama|Ritmo|Pico de jogador no jogo|Pico de jogador nos acréscimos|Pico da bola no jogo|
|---|---|---|---:|---:|---:|
|Completo|Não|0,5×|2,79 → 2,90|2,79 → 2,72|40,40 → 47,06|
|Completo|Não|1×|2,79 → 2,90|2,79 → 2,72|40,37 → 30,81|
|Completo|Não|2×|2,79 → 2,90|2,79 → 2,72|40,18 → 29,03|
|Completo|Não|4×|2,79 → 2,90|2,79 → 2,72|38,82 → 28,99|
|Completo|Sim|0,5×|5,32 → 2,89|5,32 → 2,72|70,74 → 51,21|
|Completo|Sim|1×|5,32 → 2,89|5,32 → 2,72|53,02 → 40,80|
|Completo|Sim|2×|5,32 → 2,89|5,32 → 2,72|52,69 → 40,62|
|Completo|Sim|4×|5,31 → 2,89|5,31 → 2,72|51,21 → 39,24|
|Progressivo|Não|0,5×|3,64 → 2,90|3,44 → 2,72|49,93 → 53,47|
|Progressivo|Não|1×|3,64 → 2,90|3,44 → 2,72|36,27 → 40,20|
|Progressivo|Não|2×|3,64 → 2,90|3,44 → 2,72|36,26 → 37,93|
|Progressivo|Não|4×|3,63 → 2,90|3,43 → 2,72|36,14 → 36,43|
|Progressivo|Sim|0,5×|6,41 → 2,90|6,41 → 2,72|64,10 → 46,59|
|Progressivo|Sim|1×|6,41 → 2,90|6,41 → 2,72|64,04 → 40,31|
|Progressivo|Sim|2×|6,41 → 2,90|6,41 → 2,72|63,91 → 40,28|
|Progressivo|Sim|4×|6,41 → 2,90|6,41 → 2,72|58,99 → 40,13|

|Métrica agregada a 1×|Antes|Depois|
|---|---:|---:|
|Passos do jogador acima de 3 nos acréscimos|3.423|0|
|Passos acima de 3 no total|21.480|0|
|Passos amostrados|9.329.003|9.454.701|
|Fases|13.855|13.835|
|Contatos confirmados|281/281|320/320|
|Tempo mínimo de contato|180 ms|180 ms|
|Gols com radar|111|123|
|Gols na rápida pareada|121|119|
|xG estimado|107,31|104,82|

**Limites.** A proteção inclui 1.429 fases com tempo de exibição ampliado. O pico no jogo completo sem Drama subiu de 2,79 para 2,90, ainda abaixo de 3. A bola também teve regressões em alguns grupos, em especial no progressivo sem Drama a 0,5×. A diferença entre xG e gols aumentou. A soma dos gols da rápida se aproximou da do radar, mas a equivalência por força e por formação continua em aberto. O teste não garante ausência de picos por queda de quadros, retomada em abas inativas ou colisões fora desta amostra.

## Validação e reprodução

- Para cada par de quantidade e semente, executar `node scripts/radar-regression.mjs 0 12 72291 true` com e sem `live` no fim, depois repetir com `0 6 85313 true`. A base foi medida com o instrumento de comparação sem o limite de reprovação da nova versão. O teste novo sinaliza picos de acréscimos acima de 3,01. Zero falhas nas quatro baterias finais.
- `node scripts/keeper-series.mjs` verificou uma sequência controlada de três defesas seguida de recuperação. `node scripts/balance.mjs 250 0 5 20 --formations=6` mediu 204 confrontos por formação, com aproveitamento de 45,34% a 54,90%. Não se testou novamente a diferença de 27 de OVR neste pacote.
- Em Vite local, Chromium e Playwright, executar os scripts de navegador com CHROMIUM_PATH. `PC_ONLY=1 node scripts/visual-regression.cjs` passou em 37 estados × 6 larguras de 1024 a 1920 px, 222 verificações. Uma tentativa foi invalidada por recarga do Vite durante edição. A repetição isolada do código final passou. No levantamento anterior, o script padrão passou em 259 verificações, das quais 111 eram nas larguras de PC de 1024, 1366 e 1920.
- `cards.cjs`, `titulares.cjs` e `desktop-audit.cjs` passaram durante o trabalho na interface. Foram 85 combinações de formação e largura, 132 retratos em quatro larguras, uma ficha por clube e navegação após simular rodada. Essas baterias não foram repetidas após os últimos ajustes de pausa e consulta. `rates.cjs` passou no código final com avanço do relógio e troca em pausa nas oito combinações. Não houve cronometragem integral de oito jogos no navegador.
- `node scripts/seasons.cjs 10` gerou 15.200 jogos. Conferiu uma súmula por virada de temporada e cinco por temporada após restauração. A consulta de teste achou 380 resultados e repetiu essa quantidade no save restaurado. A primeira varredura caiu de 2.432,2 para 18,8 ms. A repetição passou de 3,0 para 6,6 ms e a busca no save restaurado levou 10,6 ms. Heap JS após coleta no décimo ano passou de 23 para 24 MiB. Medições locais únicas de varredura e memória, sem incluir pintura da tela. O teste de recuperação de versões também passou. Nenhum save pessoal foi manipulado.
- `npm test` em tv passou. Para a TV local, iniciar o servidor com LOCAL_TEST=1 e ADMIN_ORIGIN=http://127.0.0.1:5173. `scripts/table-pc.cjs` confirmou 12 linhas, oito colunas e destaque de clube. Com SHOTS apontando para uma pasta e ALL_GAMES=1, `scripts/tv.cjs` percorreu 18 jogos com avanço para o fim, dois espectadores, súmulas, pausa, campeão, taça, replay, premiação, isolamento da Liga e encerramento. Não foram 18 jogos assistidos em tempo real.
- Vite build passou com alerta de pacote principal de 530,83 kB. Não repeti o prebuild de voz. Não validei Render, sincronização entre redes físicas, uso exclusivo de celular, envio de mensagens entre contas, transações de carteira nem zoom de hardware. Os testes de TV foram locais.

## Prioridades restantes

1. Reduzir o custo de tempo de exibição, medindo p95 e p99 por tipo de lance e cadência real na TV. Separar inversões, faltas, conduções e reinícios.
2. Rever a velocidade da bola em 0,5× e investigar saltos na transição de voo para desvio.
3. Calibrar xG por distância e tipo de finalização em amostra separada. Comparar a rápida por diferença de OVR em várias sementes.
4. Medir defesas consecutivas naturais, disputas simultâneas, bloqueios e posicionamento do terceiro homem.
5. Priorizar artilharia da Liga, configurações, chat, espera da TV, histórico de 30 temporadas e nomes muito longos. Testar homônimos e recortes por série.
6. Dividir o pacote principal e testar a produção, incluindo vozes e publicação dos dois serviços.

## Copa Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Início|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|O seletor de competição está mais claro. Trazer o próximo duelo para o topo.|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Acesso direto às velocidades. Fixar o próximo confronto durante a rolagem.|
|Criar campeonato|9,40 → 9,55 (+0,15)|9,45 → 9,65 (+0,20)|9,40 → 9,55 (+0,15)|Grade de confrontos em quatro colunas no PC baixo. Verificar nomes extensos em zoom real.|
|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Separação entre velocidade e Drama. Aproximar a confirmação dos dois clubes.|
|Ao Vivo|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,60 → 9,70 (+0,10)|Reprodução mais uniforme e pausa estabilizada. Falta medir perda de quadros em monitores físicos.|
|Apresentação|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Conservar o nome do clube visível durante as transições.|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Agrupar melhores atletas junto ao placar.|
|Replay|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|9,70 → 9,70 (0,00)|Dar mais contraste ao quadro selecionado e exibir o instante exato do contato.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Manter a comparação ao trocar página.|
|Carta do atleta|9,45 → 9,50 (+0,05)|9,40 → 9,50 (+0,10)|9,40 → 9,45 (+0,05)|Identificação fixa ao rolar. Conferir atletas com nomes compostos longos.|
|Times e identidade|9,70 → 9,70 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|Profundidade, lateralidade e posições conferidas. Testar nomes personalizados de 55 caracteres e zoom.|
|Tática|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|Escolha e leitura do desenho melhoraram. Mostrar as duas alternativas na mesma escala.|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Indicar atributos modificados antes da gravação.|
|Mercado|9,35 → 9,45 (+0,10)|9,30 → 9,45 (+0,15)|9,35 → 9,45 (+0,10)|Resumo dos dois atletas durante a escolha. Testar quando a resolução muda com uma troca pendente.|
|Histórico|9,35 → 9,40 (+0,05)|9,40 → 9,50 (+0,10)|9,40 → 9,50 (+0,10)|Busca sem acentos e limpeza fora do painel. Medir o tempo da digitação até a pintura.|
|Almanaque|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|A maior diferença de gols ganhou destaque. Ampliar estado inicial sem registros.|
|Impacto e Dados|9,20 → 9,35 (+0,15)|9,30 → 9,40 (+0,10)|9,15 → 9,35 (+0,20)|Destaque para quem lidera a ordenação e limpeza direta. Separar totais e médias.|
|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Próximo confronto separado. Reduzir repetição com a agenda editorial.|
|Hall da Fama|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Resumo de campeão e edições. Direcionar para a campanha jogo a jogo.|
|Artilharia e Elencos|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|Acrescentar indicação de desempate e médias.|
|Clubes e campinho|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Campo de cartas com acesso à ficha e desenho alternativo. Expor reservas.|
|Inscrições|9,40 → 9,55 (+0,15)|9,40 → 9,60 (+0,20)|9,35 → 9,50 (+0,15)|A confirmação foi para o topo. Explicar conflitos de nome antes do envio.|
|Configurações|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Exibir duração da última gravação e do último restauro.|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,25 → 9,30 (+0,05)|9,35 → 9,35 (0,00)|A barra do estúdio permanece no alto. Testar o zoom físico.|
|Cerimônia|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Exibir o replay e a navegação dos prêmios simultaneamente.|

## Liga Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Seletor de competição mais claro. Fixar série e próximo jogo.|
|Tabela|9,20 → 9,30 (+0,10)|9,25 → 9,35 (+0,10)|9,20 → 9,30 (+0,10)|Saldo junto da posição na tabela completa. Destacar posições empatadas.|
|Rodadas|9,25 → 9,45 (+0,20)|9,35 → 9,50 (+0,15)|9,30 → 9,50 (+0,20)|Pendências por divisão na rodada ativa. Permitir troca de divisão a partir de cada indicador.|
|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Ordenação e filtro por setor, defesas e MVP. Subir a primeira linha da tabela.|
|Amistoso|9,35 → 9,40 (+0,05)|9,40 → 9,45 (+0,05)|9,35 → 9,50 (+0,15)|Série junto ao nome no seletor e na busca. Adicionar filtro por formação.|
|Ao Vivo|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,60 (+0,10)|O motor usa a mesma proteção contra picos. Medir um jogo da Liga com aba em segundo plano.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Comparar atletas entre séries sem perder a página.|
|Times|9,70 → 9,70 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|Posições escalonadas verificadas. Testar 80 clubes com alterações manuais.|
|Mercado|9,25 → 9,35 (+0,10)|9,25 → 9,40 (+0,15)|9,20 → 9,35 (+0,15)|OVR e posição em contexto. Comparar impacto por posição natural e adaptada.|
|Histórico|9,50 → 9,55 (+0,05)|9,45 → 9,55 (+0,10)|9,50 → 9,60 (+0,10)|Índice textual reaproveitado e limpeza visível. Medir digitação em arquivo de 30 temporadas.|
|Almanaque|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Destaque de placar e líderes. Mostrar recorte por série na maior goleada.|
|Impacto e Dados|9,20 → 9,35 (+0,15)|9,30 → 9,40 (+0,10)|9,15 → 9,35 (+0,20)|O líder acompanha a métrica. Normalizar por minutos em campo.|
|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Confronto e manchete ganharam hierarquia. Eliminar duplicação da agenda.|
|Hall da Fama|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Exibir campeões por série com acessos e quedas.|
|Artilharia e Elencos|9,10 → 9,10 (0,00)|9,20 → 9,20 (0,00)|9,15 → 9,15 (0,00)|Separar ranking geral e da divisão.|

## Tera TV

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Explicar recuperação do perfil salvo.|
|Espera|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Mostrar confronto assim que os dois clubes estiverem definidos.|
|Apresentação|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Verificar nomes extremos em janelas baixas.|
|Transmissão|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,55 → 9,60 (+0,05)|Pausa sincronizada com a imagem. Medir cadência de vídeo com áudio em 4×.|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|Verificar mensagens longas com histórico cheio.|
|Chaveamento|9,25 → 9,40 (+0,15)|9,30 → 9,45 (+0,15)|9,30 → 9,50 (+0,20)|Classificação com oito colunas e foco no clube. Testar empates em pontos corridos.|
|Estatísticas|9,40 → 9,45 (+0,05)|9,35 → 9,35 (0,00)|9,40 → 9,50 (+0,10)|Escala comum nos dois mapas da TV. Adicionar legenda com o máximo.|
|Jogadores|9,25 → 9,35 (+0,10)|9,30 → 9,35 (+0,05)|9,30 → 9,50 (+0,20)|Filtro por posição e destaque persistente na ordenação. Resolver homônimos na mesma posição.|
|Súmula e estatísticas|9,35 → 9,45 (+0,10)|9,40 → 9,40 (0,00)|9,40 → 9,50 (+0,10)|Diferença absoluta junto à barra. Indicar a unidade de cada métrica.|
|Súmula e acontecimentos|9,25 → 9,45 (+0,20)|9,30 → 9,40 (+0,10)|9,25 → 9,50 (+0,25)|Gols filtráveis pelo evento e tempos separados. Integrar o replay ao clique.|
|Súmula e notas|9,25 → 9,45 (+0,20)|9,25 → 9,35 (+0,10)|9,25 → 9,50 (+0,25)|Craque marcado na tabela de notas e posição filtrável. Distinguir homônimos por identificador.|
|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Regra de empates visível e líder destacado. Validar empate múltiplo.|
|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Progresso, limpeza e bilhete fixo. Testar cinco jogos e mudança de cotações.|
|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Resumo com jogos, gols e campeão. Oferecer último placar e acesso ao arquivo.|
|Final e taça|9,60 → 9,60 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Conferir taça com nomes longos a 125% de zoom.|

## IA e física

|Critério|Nota|Avaliação e próximo teste|
|---|---|---|
|Escolha de passe|9,70 → 9,70 (0,00)|Nos acréscimos o apoio precisa abrir uma linha bloqueada. Isolar o efeito contra bloco baixo.|
|Memória dos duelos|9,45 → 9,45 (0,00)|O tempo de memória aumenta com repetições. Medir quanto um atacante ganha ao variar a finta.|
|Recuperação do goleiro|9,50 → 9,55 (+0,05)|Alcance da defesa pesa na recuperação. Sequência controlada aprovada. Falta amostra natural de sequências.|
|Segunda bola|9,50 → 9,50 (0,00)|Repetir disputa após soco, desvio e trave em cenários equivalentes.|
|Inércia|9,30 → 9,60 (+0,30)|Menor pico no conjunto e nenhum passo acima de três a 1×. Reduzir tempo adicional de exibição e medir aceleração por função.|
|Corrida falsa|9,40 → 9,40 (0,00)|A resposta exige deslocamento do marcador correto. Falta contar quantos corredores abrem.|
|Domínio de bola|9,50 → 9,50 (0,00)|Domínio inclui velocidade, pressão, orientação e pé fraco. Testar os dois lados com o mesmo jogador.|
|Orientação corporal|9,45 → 9,45 (0,00)|Conferir orientação do tronco e da cabeça na recepção de costas.|
|Decisão defensiva|9,55 → 9,60 (+0,05)|Cobertura pondera cansaço e função. Testar inferioridade numérica por corredor.|
|Cara a cara|9,50 → 9,50 (0,00)|Mudança de direção e alcance influenciam a defesa. Ainda há desfechos pré-selecionados.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Risco, pressão e expulsão alteram o momento da troca de esquema. Comparar perfis por clube.|
|Contato físico|9,55 → 9,60 (+0,05)|Fadiga reduz alcance do bote. Medir contatos simultâneos e quedas.|
|Dribles|9,60 → 9,60 (0,00)|Medir drible encadeado contra o mesmo marcador ao longo de 90 minutos.|
|Interceptações|9,55 → 9,60 (+0,05)|Extensão em passes baixos considera desgaste. Isolar cortes sem deslocamento do corpo.|
|Construção coletiva|9,55 → 9,60 (+0,05)|O desvio por terceiro jogador depende do ganho de espaço no fim da partida. Medir assistências indiretas.|
|Bloqueios|9,40 → 9,40 (0,00)|Comparar barreiras contra chutes altos e rasteiros.|
|Bola aérea|9,50 → 9,50 (0,00)|Potência e direção alteram curva e velocidade. Medir contato entre cabeças e ombros.|
|Bolas paradas|9,35 → 9,45 (+0,10)|Reinícios protegidos pelo mesmo limite de movimento. Faltam mais sementes em faltas longas.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Medir percepção da torcida com narração em diferentes ritmos.|
|Equilíbrio da Liga|9,35 → 9,35 (0,00)|Validar pesos por diferença de OVR com mais sementes e clubes reais.|
|Adaptação coletiva|9,60 → 9,60 (0,00)|Reação ao saldo de expulsões e estilo do técnico. Testar dez contra nove e empates após 80 minutos.|

## Prompt de continuidade

Continue o FutTera em Bnpm1/copa-tera na main. Leia primeiro CONVERSA-COPA-TERA.txt e AVALIACAO-PC-25.md. Confira commits, branches e PRs e preserve saves, escalações, retratos, escudos e trabalho novo. Antes de cada bloco, registre no TXT minhas falas, suas respostas e o próximo passo. Use avaliacao-pc/testes.json como referência. Priorize reduzir o tempo visual extra sem voltar a passar de 3 unidades por quadro equivalente de 1×, estabilizar a bola em 0,5×, calibrar xG e validar defesas consecutivas naturais. Depois melhore as telas com menores notas no PC. Teste Ao Vivo completo e progressivo em 0,5×, 1×, 2× e 4× com e sem Drama. Compare as 55 telas e 21 critérios com notas anteriores, atuais e variações, meta 10. Exclua celular e redes físicas diferentes. Integre só alterações testadas à main, confira os arquivos por SHA e informe pendências e novo prompt de continuidade.

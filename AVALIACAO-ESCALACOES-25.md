# FutTera • escalações por linha e ritmo no PC

18/12/2026 · Referência [415b60d](https://github.com/Bnpm1/copa-tera/commit/415b60d425c72580b9f05ca40c3adb1b2ac4fe69) · [Base anterior](avaliacao-pc/testes.json) · [Medições desta rodada](avaliacao-escalacoes/testes.json)

**O limite dos jogadores foi respeitado. O tempo extra ainda existe.** A média caiu de 4,20 s para 0,84 s por jogo. A bola em 0,5× caiu de 53,47 para 29,63 no pior quadro equivalente. O pico geral dos atletas subiu de aproximadamente 2,90 para 2,966. Nos acréscimos permaneceu em 2,72.

|Área|Visual|Responsividade no PC|Geral ou IA|
|---|---:|---:|---:|
|Copa Tera|9,39 → 9,41 (+0,02)|9,41 → 9,42 (+0,01)|9,41 → 9,43 (+0,02)|
|Liga Tera|9,41 → 9,42 (+0,01)|9,42 → 9,43 (+0,01)|9,43 → 9,44 (+0,01)|
|Tera TV|9,38 → 9,41 (+0,03)|9,36 → 9,37 (+0,01)|9,42 → 9,44 (+0,02)|
|IA e física|—|—|9,51 → 9,53 (+0,02)|
|**Projeto**|—|—|**9,44 → 9,46 (+0,02)**|

As notas são julgamentos técnicos na mesma escala do relatório anterior. Geral considera função, clareza e estabilidade. Visual considera hierarquia, contraste e leitura. Responsividade considera espaço e controles no PC. IA considera a lógica implementada, as verificações disponíveis e os casos ainda sem teste. Mantive a nota onde não encontrei evidência para uma mudança. Cada área usa a média simples dos seus itens, e o projeto dá o mesmo peso às quatro áreas. As 55 telas foram revistas por código, capturas ou fluxos compartilhados. A cobertura direta de navegador está discriminada abaixo. Nenhuma recebeu 10.

## Abertura dos dois times

O anfitrião e a TV usam os mesmos postos da aba Times. A cada etapa entram os titulares da linha, com retrato oficial quando corresponde ao jogador, OVR, posição, nome e indicação de capitão. A última etapa liga as cartas e destaca o esquema, antes de repetir para o visitante. Há pausa, continuação, escolha de etapa, troca de lado, opção de pular e respeito à preferência de movimento reduzido. Nenhum elenco é regravado pela animação.

|Formação testada|Total de jogadores apresentados por etapa|
|---|---|
|4-3-3|1 → 5 → 8 → 11|
|4-4-2|1 → 5 → 9 → 11|
|4-2-3-1|1 → 5 → 7 → 10 → 11|
|4-3-2-1|1 → 5 → 8 → 10 → 11|
|5-2-1-2|1 → 6 → 8 → 9 → 11|
|3-5-2|1 → 4 → 9 → 11|
|3-4-3|1 → 4 → 8 → 11|
|4-1-4-1|1 → 5 → 6 → 10 → 11|
|4-1-2-3|1 → 5 → 6 → 8 → 11|
|4-3-3 ofensivo|1 → 5 → 8 → 11|
|4-3-3 defensivo|1 → 5 → 8 → 11|
|4-3-3 falso 9|1 → 5 → 8 → 11|
|4-4-2 losango|1 → 5 → 9 → 11|
|4-4-2 defensivo|1 → 5 → 9 → 11|
|4-2-3-1 ofensivo|1 → 5 → 7 → 10 → 11|
|3-4-3 ofensivo|1 → 4 → 8 → 11|
|5-4-1 defensivo|1 → 6 → 10 → 11|

O teste das 17 formações injeta os componentes em páginas isoladas e confere a quantidade de cartas liberadas e a etapa final. Na transmissão via WebSocket foram usadas duas formações diferentes, com 1 → 5 → 8 → 11 e 1 → 5 → 6 → 8 → 11. A pausa manteve o goleiro sozinho. A contagem não mede a legibilidade de todos os nomes.

## Resultado das 25 frentes

1. **Tempo de exibição.** Janela progressiva de até 23 minutos, fases curtas com reserva de 60 ms em congestionamento e menos deslocamento secundário. A transmissão continua entregando um minuto por vez. Falta zerar o excesso sem comprimir movimentos.
2. **Bola em 0,5×.** O orçamento considera a velocidade máxima da curva nas reposições, as duas metades de cada amostra de voo e o trecho após o desvio.
3. **Contato.** O bloqueio pode alterar o chute na saída a partir da linha real de tiro. Foram 493 reavaliações contra 478. Ainda há tipos de lance preliminares.
4. **xG.** Ajuste do intercepto de −0,89 para −0,84. Uma tentativa com −0,68 superestimou os gols. Na base anterior ocorreram 123 gols para 104,82 xG em 626 finalizações. Agora foram 100 para 104,11 em 585. A diferença absoluta caiu de 18,18 para 4,11. A queda de 23 gols merece investigação. Não é possível atribuir o resultado apenas ao ajuste do xG.
5. **Direção.** A mira considera a perna de apoio, a visão do goleiro e a margem de segurança da trave. A direção fica registrada para a próxima defesa.
6. **Defesas seguidas.** Inversão, recuperação pendente e reflexo alteram o tempo para levantar. A sequência sintética 1 → 2 → 3 → 1 passou. Só houve três inversões na matriz.
7. **Contato simultâneo.** Quando dois botes chegam em até 1 ms, distância da chuteira, equilíbrio e cansaço desempatam a disputa. 291 de 291 contatos físicos confirmados, mínimo de 180 ms a 1×. Falta um teste isolado de disputa tripla.
8. **Rebote.** O lado da queda pesa ao escolher uma zona segura para espalmar. Houve 34 ricochetes contra 20. A posse posterior ainda precisa ser medida.
9. **Cabeceios.** A diferença de equilíbrio pesa quando os dois jogadores alcançam a bola.
10. **Corrida falsa.** O corredor se afasta da lateral e usa a direção anterior ao voltar.
11. **Meias.** Mais autonomia para receber quando enxergam continuidade segura sob pressão.
12. **Bloqueios.** O defensor pode estender a perna em chutes rasteiros conforme agilidade e desgaste. Bloqueios no caminho do chute caíram de 102 para 81.
13. **Inferioridade.** Um ou dois pressionadores conforme profundidade se o time tem menos jogadores.
14. **Bolas paradas.** A densidade central influencia a escolha entre os dois postes. Não foram validadas todas as rotinas.
15. **OVR.** Na simulação rápida, a criação escala com o desnível. Três sementes de mil jogos com 55 contra 82 deram 152 vitórias do azarão, 370 empates e 2.478 derrotas. Na versão intermediária eram 180, 449 e 2.371. Alvo em 3.000 jogos de 171, 309 e 2.520. Empates ainda altos. Outros desníveis de 0 a 20 têm amostra menor, 200 por faixa. O teste de formações passou.
16. **Artilharia da Liga.** Gols por jogo, participação mínima e desempate pelo número de jogos.
17. **Configurações.** Contagem de clubes e edições, contraste na seção aberta e foco de teclado.
18. **Chat.** Contador de 240 caracteres com aviso a partir de 220 e foco destacado.
19. **Espera.** Edição e próximos times em evidência quando há um jogo programado.
20. **Almanaque.** Prévia dos recordes ainda em aberto e indicação da competição.
21. **Ranking.** Posição exata combinada com setor e mínimo de jogos.
22. **Súmula.** Replay dos gols que têm trajetória gravada. O teste conferiu o desenho no canvas. Jogos antigos sem clipe continuam em texto.
23. **Cerimônia.** Destaques visuais de premiação e iluminação da taça. Falta testar zoom com nomes extensos.
24. **Histórico.** Duas execuções isoladas de 30 temporadas restauraram 45.600 partidas e as mesmas 1.140 correspondências em cada execução. Busca inicial de 23,9 → 60,9 ms, repetida de 14,8 → 13,5 ms e busca após restaurar de 21,8 → 45,2 ms. Heap final de 56 MiB nas duas execuções. As cargas concorrentes variaram. A busca fria piorou nesta medição. Não houve alteração no formato de save.
25. **Divisão de código.** Vite separa física e transmissão. O arquivo JS principal caiu de 530,83 para 487,20 kB. A divisão em arquivos não garante menor transferência total.

## Antes e depois no Ao Vivo

Máximos em unidades de campo por quadro equivalente de 1×. Duas sementes por modo, 12 + 6 partidas com e sem Drama distribuídas entre elas. Cada trajetória é amostrada nos quatro ritmos. As 16 combinações passaram sem falhas registradas no teste do motor, totalizando 1.589.099 amostras de renderização. São dados de trajetória, não medições da taxa de atualização física do monitor.

|Motor|Drama|Ritmo|Pico de jogador no jogo|Pico de jogador nos acréscimos|Pico da bola no jogo|
|---|---|---|---:|---:|---:|
|Completo|Não|0,5×|2,90 → 2,96|2,72 → 2,72|47,06 → 29,47|
|Completo|Não|1×|2,90 → 2,96|2,72 → 2,72|30,81 → 29,47|
|Completo|Não|2×|2,90 → 2,96|2,72 → 2,72|29,03 → 29,47|
|Completo|Não|4×|2,90 → 2,95|2,72 → 2,72|28,99 → 29,46|
|Completo|Sim|0,5×|2,89 → 2,97|2,72 → 2,72|51,21 → 29,55|
|Completo|Sim|1×|2,89 → 2,97|2,72 → 2,72|40,80 → 29,55|
|Completo|Sim|2×|2,89 → 2,97|2,72 → 2,72|40,62 → 29,54|
|Completo|Sim|4×|2,89 → 2,96|2,72 → 2,72|39,24 → 29,52|
|Progressivo|Não|0,5×|2,90 → 2,97|2,72 → 2,66|53,47 → 29,62|
|Progressivo|Não|1×|2,90 → 2,97|2,72 → 2,66|40,20 → 29,62|
|Progressivo|Não|2×|2,90 → 2,97|2,72 → 2,66|37,93 → 29,61|
|Progressivo|Não|4×|2,90 → 2,97|2,72 → 2,65|36,43 → 29,61|
|Progressivo|Sim|0,5×|2,90 → 2,97|2,72 → 2,72|46,59 → 29,63|
|Progressivo|Sim|1×|2,90 → 2,97|2,72 → 2,72|40,31 → 29,62|
|Progressivo|Sim|2×|2,90 → 2,97|2,72 → 2,72|40,28 → 29,62|
|Progressivo|Sim|4×|2,90 → 2,97|2,72 → 2,72|40,13 → 29,62|

O tempo nominal continua em 180 s mais acréscimos. Em 36 partidas o excesso de imagem caiu de 118.729 para 11.813 ms no tempo normal e de 32.503 para 18.320 ms nos acréscimos. Média de 0,63 s no completo e 1,04 s no progressivo, sem intervalo, comemorações, replays e latência de inicialização. Na verificação extra de dez partidas progressivas, foram 3,77 s por jogo, 22 gols para 28,90 xG. Essa amostra mostra que o ganho não é uniforme.

## Reprodução e limites

- Motor com `node scripts/radar-regression.mjs 0 12 72291 true full`. Repetir com live e com 6 jogos na semente 85313. Extra de 10 jogos com 112233 em live. Rodar também `node scripts/keeper-series.mjs`, `SEED=1234 node scripts/balance.mjs 1000 27` e repetir com 72291 e 85313.
- Chromium via Playwright em Vite local e TV local na porta 8899, com CHROMIUM_PATH. `node scripts/openings.cjs`, `WAVES=1 ALL_GAMES=1 SHOTS=endpc node scripts/tv.cjs` com diretório já criado e `node scripts/rates.cjs`. A interação no navegador cobriu os oito pares ritmo e Drama no fluxo progressivo. A matriz completa de 16 foi exercitada pelo motor. O campeonato de TV percorreu 18 jogos, com saltos ao fim, dois espectadores, pausa, entrada tardia, campeão e exclusão da Liga. 
- Na revisão de PC, `PC_ONLY=1 node scripts/visual-regression.cjs` conferiu 37 estados em 1024, 1152, 1280, 1366, 1536 e 1920 px, 222 verificações. Passaram também desktop-audit, table-pc, recovery, cards e titulares. A cobertura inclui 132 retratos e 12 fichas. As suítes de interface foram executadas ao longo da rodada. Depois da última mudança nas ondas foram repetidos os testes específicos de abertura, TV, ritmos e motor.
- `node scripts/seasons.cjs 30` usa cópias isoladas de teste. Build direto do Vite e testes do servidor de TV aprovados. A geração local de voz do prebuild não foi executada. Sem validação em saves privados, redes físicas distintas, dispositivos móveis ou outros navegadores. Publicação e estado dos serviços são registrados no TXT após a conferência.

## Próximas 25 melhorias

1. Registrar o tempo extra por partida, com mediana, percentil 95 e pior caso.
2. Distribuir folgas entre trechos do tempo regulamentar sem atrasar o primeiro lance.
3. Reduzir trajetos dispensáveis nos acréscimos antes de alterar o limite de corrida.
4. Medir bola e jogadores nos quadros recebidos pela TV em 0,5× e 4×.
5. Avaliar xG em amostra separada por distância, ângulo, tipo de chute e pressão.
6. Substituir o resultado preliminar dos arremates restantes por resolução no contato.
7. Medir defesas duplas e triplas espontâneas por distância e intervalo.
8. Medir posse e novo chute após cada rebote.
9. Criar cenários determinísticos de três jogadores disputando a mesma bola.
10. Comparar cabeceios com diferenças de altura e impulso.
11. Variar o apoio dos meias por perfil e hipótese de perda da bola.
12. Medir quando a corrida falsa realmente desloca o marcador.
13. Ensaiar pressão e recomposição com duas expulsões.
14. Ajustar empates em +27 OVR e validar os demais desníveis com mais sementes.
15. Auditar o impacto das mudanças nos gols por partida e por posição.
16. Dar opção de ampliar uma carta sem deixar a transmissão.
17. Exibir nomes longos em duas linhas sem cobrir o retrato.
18. Mostrar a mudança de esquema tático ao vivo com a mesma animação.
19. Criar abertura específica para finais com as duas formações lado a lado.
20. Permitir ao espectador reduzir o movimento independentemente do anfitrião.
21. Adicionar filtros de série e minutos na artilharia da Liga.
22. Tornar o replay da súmula navegável por quadro.
23. Medir tempo de digitação até a pintura do histórico em 30 temporadas.
24. Abrir relatórios históricos sob demanda e comparar memória e busca fria.
25. Medir inicialização, troca de tela e quadros perdidos em Chromium, Firefox e WebKit no PC.

## Copa Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Início|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|O seletor de competição está mais claro. Trazer o próximo duelo para o topo.|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Acesso direto às velocidades. Fixar o próximo confronto durante a rolagem.|
|Criar campeonato|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,55 → 9,55 (0,00)|Grade de confrontos em quatro colunas no PC baixo. Verificar nomes extensos em zoom real.|
|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Separação entre velocidade e Drama. Aproximar a confirmação dos dois clubes.|
|Ao Vivo|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,70 → 9,75 (+0,05)|Bola e relógio comparados nas quatro velocidades. Investigar partidas com atraso alto.|
|Apresentação|9,30 → 9,50 (+0,20)|9,30 → 9,40 (+0,10)|9,25 → 9,45 (+0,20)|Cartas com retratos, etapas por formação e traços no fim. Nomes compridos usam reticências.|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|Agrupar melhores atletas junto ao placar.|
|Replay|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|9,70 → 9,70 (0,00)|Dar mais contraste ao quadro selecionado e exibir o instante exato do contato.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Manter a comparação ao trocar página.|
|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|Identificação fixa ao rolar. Conferir atletas com nomes compostos longos.|
|Times e identidade|9,70 → 9,70 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|Profundidade, lateralidade e posições conferidas. Testar nomes personalizados de 55 caracteres e zoom.|
|Tática|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|Escolha e leitura do desenho melhoraram. Mostrar as duas alternativas na mesma escala.|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Indicar atributos modificados antes da gravação.|
|Mercado|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Resumo dos dois atletas durante a escolha. Testar quando a resolução muda com uma troca pendente.|
|Histórico|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|30 temporadas restauradas. Falta medir digitação até a pintura.|
|Almanaque|9,25 → 9,35 (+0,10)|9,35 → 9,40 (+0,05)|9,25 → 9,30 (+0,05)|Edição e recordes futuros identificados antes do primeiro jogo.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Destaque para quem lidera a ordenação e limpeza direta. Separar totais e médias.|
|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Próximo confronto separado. Reduzir repetição com a agenda editorial.|
|Hall da Fama|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Resumo de campeão e edições. Direcionar para a campanha jogo a jogo.|
|Artilharia e Elencos|9,20 → 9,25 (+0,05)|9,25 → 9,30 (+0,05)|9,25 → 9,35 (+0,10)|Posição exata, mínimo de jogos e ordenação por gols por jogo. Validar amostras pequenas.|
|Clubes e campinho|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Campo de cartas com acesso à ficha e desenho alternativo. Expor reservas.|
|Inscrições|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|A confirmação foi para o topo. Explicar conflitos de nome antes do envio.|
|Configurações|9,20 → 9,25 (+0,05)|9,30 → 9,30 (0,00)|9,20 → 9,25 (+0,05)|Contexto do save e grupo aberto destacados. Falta visualizar diferenças entre cópias.|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|A barra do estúdio permanece no alto. Testar o zoom físico.|
|Cerimônia|9,55 → 9,60 (+0,05)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Destaque visual do premiado. Falta integrar navegação e replay.|

## Liga Tera

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|Seletor de competição mais claro. Fixar série e próximo jogo.|
|Tabela|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Saldo junto da posição na tabela completa. Destacar posições empatadas.|
|Rodadas|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|Pendências por divisão na rodada ativa. Permitir troca de divisão a partir de cada indicador.|
|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Ordenação e filtro por setor, defesas e MVP. Subir a primeira linha da tabela.|
|Amistoso|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Série junto ao nome no seletor e na busca. Adicionar filtro por formação.|
|Ao Vivo|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,60 → 9,60 (0,00)|Usa o mesmo relógio. Resta repetir as oito interações diretamente na Liga.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Comparar atletas entre séries sem perder a página.|
|Times|9,70 → 9,70 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|Posições escalonadas verificadas. Testar 80 clubes com alterações manuais.|
|Mercado|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|OVR e posição em contexto. Comparar impacto por posição natural e adaptada.|
|Histórico|9,55 → 9,55 (0,00)|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|45.600 partidas restauradas. A primeira busca oscilou e precisa de perfil de CPU.|
|Almanaque|9,50 → 9,60 (+0,10)|9,45 → 9,50 (+0,05)|9,50 → 9,55 (+0,05)|Temporada, métricas futuras e acesso à rodada no estado vazio.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|O líder acompanha a métrica. Normalizar por minutos em campo.|
|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Confronto e manchete ganharam hierarquia. Eliminar duplicação da agenda.|
|Hall da Fama|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|Exibir campeões por série com acessos e quedas.|
|Artilharia e Elencos|9,10 → 9,15 (+0,05)|9,20 → 9,25 (+0,05)|9,15 → 9,25 (+0,10)|Filtro de posição, mínimo de partidas e produtividade. Ainda falta agregar por série.|

## Tera TV

|Tela|Visual|Responsividade|Geral|Avaliação e próxima melhoria|
|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Explicar recuperação do perfil salvo.|
|Espera|9,30 → 9,35 (+0,05)|9,30 → 9,30 (0,00)|9,20 → 9,25 (+0,05)|Próximo confronto com edição e explicação do início automático. Falta previsão de início.|
|Apresentação|9,40 → 9,65 (+0,25)|9,30 → 9,40 (+0,10)|9,35 → 9,55 (+0,20)|Etapas sincronizadas por esquema, retratos e ligações. Conferir espectadores com movimento reduzido.|
|Transmissão|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,60 → 9,60 (0,00)|A sincronização da pausa passou. O pico por quadro foi medido no motor, não no vídeo recebido.|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,25 → 9,30 (+0,05)|Contador de caracteres e foco visível. Validar mensagens longas com emoji.|
|Chaveamento|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|Classificação com oito colunas e foco no clube. Testar empates em pontos corridos.|
|Estatísticas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Escala comum nos dois mapas da TV. Adicionar legenda com o máximo.|
|Jogadores|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Filtro por posição e destaque persistente na ordenação. Resolver homônimos na mesma posição.|
|Súmula e estatísticas|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Diferença absoluta junto à barra. Indicar a unidade de cada métrica.|
|Súmula e acontecimentos|9,45 → 9,50 (+0,05)|9,40 → 9,40 (0,00)|9,50 → 9,60 (+0,10)|O botão de replay usa a trajetória gravada. Depende de haver clipe no save.|
|Súmula e notas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|Craque marcado na tabela de notas e posição filtrável. Distinguir homônimos por identificador.|
|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Regra de empates visível e líder destacado. Validar empate múltiplo.|
|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Progresso, limpeza e bilhete fixo. Testar cinco jogos e mudança de cotações.|
|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Resumo com jogos, gols e campeão. Oferecer último placar e acesso ao arquivo.|
|Final e taça|9,60 → 9,65 (+0,05)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Premiado mais destacado. Faltam nomes longos com zoom.|

## IA e física

|Critério|Nota|Avaliação e próximo teste|
|---|---|---|
|Escolha de passe|9,70 → 9,70 (0,00)|Meias ganham peso pela continuidade do passe. Comparar perdas no corredor central.|
|Memória dos duelos|9,45 → 9,45 (0,00)|O tempo de memória aumenta com repetições. Medir quanto um atacante ganha ao variar a finta.|
|Recuperação do goleiro|9,55 → 9,60 (+0,05)|Cadeia 1, 2, 3, 1 no teste isolado. Apenas três inversões registradas na matriz.|
|Segunda bola|9,50 → 9,55 (+0,05)|O goleiro considera o lado da queda ao espalmar. Medir a posse três segundos depois.|
|Inércia|9,60 → 9,60 (0,00)|Deslocamento sem bola mais contido. Pico de jogo subiu dentro do teto.|
|Corrida falsa|9,40 → 9,45 (+0,05)|O retorno considera o lado da corrida anterior. Medir quando o marcador não acompanha.|
|Domínio de bola|9,50 → 9,50 (0,00)|Domínio inclui velocidade, pressão, orientação e pé fraco. Testar os dois lados com o mesmo jogador.|
|Orientação corporal|9,45 → 9,45 (0,00)|Conferir orientação do tronco e da cabeça na recepção de costas.|
|Decisão defensiva|9,60 → 9,65 (+0,05)|Equipe em inferioridade limita pressionadores. Validar expulsões simultâneas.|
|Cara a cara|9,50 → 9,55 (+0,05)|Mira, equilíbrio e bloqueio reavaliados no contato. Ainda há resultado preliminar.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Risco, pressão e expulsão alteram o momento da troca de esquema. Comparar perfis por clube.|
|Contato físico|9,60 → 9,60 (0,00)|Disputa quase simultânea usa equilíbrio e desgaste. Falta cenário isolado com três pés.|
|Dribles|9,60 → 9,60 (0,00)|Medir drible encadeado contra o mesmo marcador ao longo de 90 minutos.|
|Interceptações|9,60 → 9,60 (0,00)|640 cortes. Separar eficácia por altura e corredor.|
|Construção coletiva|9,60 → 9,60 (0,00)|Menos triangulações automáticas. Conferir participação de cada posição.|
|Bloqueios|9,40 → 9,45 (+0,05)|Extensão para chute rasteiro e linha efetiva de tiro. Separar bloqueios por velocidade.|
|Bola aérea|9,50 → 9,50 (0,00)|Equilíbrio ponderado pelo alcance simultâneo. Faltam amostras por estatura.|
|Bolas paradas|9,45 → 9,50 (+0,05)|Alvo de bola parada varia com densidade no centro. Testar escanteio curto sob pressão.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Medir percepção da torcida com narração em diferentes ritmos.|
|Equilíbrio da Liga|9,35 → 9,40 (+0,05)|Distribuição mais próxima do alvo agregado em 3.000 jogos. Ainda há empates em excesso.|
|Adaptação coletiva|9,60 → 9,60 (0,00)|Reação ao saldo de expulsões e estilo do técnico. Testar dez contra nove e empates após 80 minutos.|

## Prompt de continuidade

Continue o FutTera em Bnpm1/copa-tera na main. Leia CONVERSA-COPA-TERA.txt e AVALIACAO-ESCALACOES-25.md e confira avaliacao-escalacoes/testes.json. Verifique commits, branches, PRs e Render. Preserve alterações novas, saves, retratos, escalações e escudos. Antes de cada bloco registre no TXT minhas falas, suas respostas e o próximo passo. Execute as próximas 25 melhorias do relatório. Mantenha as apresentações dos dois times por linha real nas 17 formações. Priorize tempo extra, picos abaixo de 3, xG, goleiros, física, IA e PC. Repita a matriz completo e progressivo em 0,5×, 1×, 2× e 4× com e sem Drama e use sementes extras. Reavalie 55 telas e 21 critérios de IA com notas anteriores, atuais e variações, sem inventar validações. Ignore celular e redes físicas diferentes. Integre à main o que passar, confira arquivos e deploys de FutTera e Tera TV no Render e entregue pendências, próximas 25 e novo prompt.

# Copa Tera • Revisão de 18/12/2026

[Versão avaliada](https://github.com/Bnpm1/copa-tera/commit/3a7dd473d7947ef0dba9fac849c83e94e7d38c71) · [Avaliação anterior](https://github.com/Bnpm1/copa-tera/blob/7e2587c97d8408a52ca9ff99f347ad3e6ff69467/AVALIACAO-IA-MENUS.md)

| Área | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,98 → 9,06 (+0,08) | 8,97 → 9,00 (+0,03) | 8,98 → 9,06 (+0,08) |
| Liga Tera | 8,81 → 8,89 (+0,08) | 8,84 → 8,88 (+0,04) | 8,79 → 8,89 (+0,10) |
| Tera TV | 9,01 → 9,03 (+0,02) | 9,01 → 9,01 (0,00) | 9,04 → 9,07 (+0,03) |
| Inteligência artificial | — | — | 9,11 → 9,23 (+0,12) |
| **Projeto** | — | — | **8,98 → 9,06 (+0,08)** |

As notas de 0 a 10 são julgamentos técnicos. Visual considera legibilidade e hierarquia. Responsividade considera os controles e o espaço no PC. Geral avalia também recursos e estabilidade. Cada linha tem o mesmo peso dentro da respectiva área. A nota do projeto é a média das quatro áreas antes do arredondamento. As diferenças usam as notas exibidas. Mantive as notas anteriores sem evidência de mudança. A amostra visual cobre nove estados em três larguras, não todas as telas.

## Resultados de campo

| Métrica | Progressivo antes | Progressivo atual | Completo antes | Completo atual |
|---|---:|---:|---:|---:|
| Jogos com radar | 16 | 16 | 16 | 16 |
| Fases | 6.250 | 6.248 | 6.186 | 6.200 |
| Contatos confirmados | 132 | 149 | 111 | 154 |
| Passes intermediários reavaliados | 751 | 792 | 822 | 802 |
| Desvios de rota por apoio | 138 | 146 | 140 | 128 |
| Troca de alvo em passe aberto | — | 28 | — | 10 |
| Disputas de sobra | 377 | 351 | 379 | 343 |
| Pico em unidades por quadro | 6,55 | 5,39 | 4,66 | 5,13 |
| Deslocamentos acima de 3 | 45.173 | 41.682 | 10.225 | 13.677 |
| Falhas nas verificações | 0 | 0 | 0 | 0 |

No progressivo, o pico caiu 17,7% e a contagem caiu 7,7%. No completo, o pico subiu 10,0% e a contagem subiu 33,8%. Os jogos mudaram entre versões. A métrica mede deslocamento por quadro a 60 fps, sem isolar a causa. O relógio fechou em 180 segundos regulamentares a 1×, com pelo menos 180 ms por contato confirmado. Quatro partidas extras com a semente 182026 passaram, com pico de 4,96. A janela progressiva prepara até nove minutos simulados e entrega um por vez. O custo de preparação da primeira janela ainda deve ser medido em PCs lentos.

Nos 32 jogos, o motor registrou 4.196 amostras de previsão de bola aérea. Nos passes que não sofreram corte, contou 2.204 recepções previstas com o pé, 290 com a coxa, 123 com o peito e 44 com a cabeça. A contagem inclui tentativas de domínio.

## Equilíbrio

| Diferença de OVR | Vitórias da equipe de referência | Empates | Derrotas |
|---:|---:|---:|---:|
| 0 | 1.764 | 1.532 | 1.704 |
| 10 | 1.198 | 1.480 | 2.322 |
| 20 | 564 | 1.043 | 3.393 |
| 27 | 294 | 738 | 3.968 |

A equipe de referência tinha OVR 55 e alternou o mando. Com diferença de 27, o resultado de 5,88% / 14,76% / 79,36% se afasta da meta de 5,7% / 10,3% / 84%. O excesso de empates foi de 4,46 pontos percentuais. O teste usou simulação sem radar.

| 16 confrontos por linha | Sem radar, vitórias do mandante / empates / vitórias do visitante | Com radar | Gols sem / com radar |
|---|---|---|---|
| Progressivo | 7 / 2 / 7 | 5 / 3 / 8 | 58 / 69 |
| Completo | 6 / 2 / 8 | 6 / 4 / 6 | 49 / 45 |

A mesma formação, condições e semente inicial foram usadas em cada par. As decisões posteriores consomem sequências aleatórias diferentes. O cálculo completo também usa radar. A comparação sem radar representa a simulação em lote da Liga.

## Interface, TV e dados

- A compilação Vite passou. O ensaio de PC verificou início, configurações, amistoso, identidade, tática, atributos, jogadores, rodadas e busca em 1024, 1366 e 1920 px.
- Dois espectadores, entrada tardia, pausa, troca de jogo, encerramento e isolamento da Liga passaram localmente. Na última repetição com 15 e 185 ms de atraso artificial por mensagem recebida, o segundo espectador reconectou. Ambos marcaram 01:07 na pausa. Sem validação externa no Render.
- No banco isolado, a restauração da edição 12 preservou a 15 como versão de retorno. Arquivo da Liga e dados físicos permaneceram legíveis.

## Próximas prioridades

1. Dividir a contagem de deslocamentos por reposição, contato e jogo corrido. Comparar as mesmas trajetórias e reduzir o excesso no cálculo completo.
2. Adiar a decisão do vencedor aéreo até o contato e validar ricochetes encadeados com cenas determinísticas.
3. Recalibrar os empates sem perder a chance de zebra e repetir a simulação em várias sementes.
4. Medir memória em dez temporadas, tempo de início da TV e latência em dois provedores físicos.
5. Testar as demais telas com referências visuais, especialmente as tabelas e o bilhete da TV em celular.

## Acompanhamento dos 40 pedidos

| Nº | Pedido | Situação | Resultado e limite |
|---:|---|---|---|
| 1 | Eliminar os picos de velocidade nas reposições, acréscimos e jogadas longas | Parcial | O pico caiu no progressivo. Ainda há acelerações bruscas, principalmente no contato. O cálculo completo regrediu. |
| 2 | Permitir que o jogador de apoio mude completamente o destino da jogada | Parcial | O passe aberto pode trocar o alvo. Foram 38 trocas nos 32 jogos. A finalização planejada ainda restringe alguns apoios. |
| 3 | Fazer dois atacantes coordenarem movimentações para abrir espaços | Implementado | O segundo atacante busca o espaço deixado pelo primeiro, dependendo do marcador e do corredor. |
| 4 | Melhorar a aceleração, desaceleração e mudança de direção individual | Implementado | Aceleração e frenagem sem bola consideram agilidade, arranque e massa. Os jogadores em contatos obrigatórios ainda têm limites próprios. |
| 5 | Implementar ricochetes sucessivos da bola nas pernas dos jogadores | Validação parcial | A sobra pode refletir ao tocar uma perna e continuar por até quatro trechos. Houve 22 eventos com desvio. Ainda falta comprovar dois desvios na mesma sobra com um cenário controlado. |
| 6 | Melhorar a reação do goleiro após defesas com rebote | Implementado | Reflexos, tempo no chão e distância afetam a saída para a sobra. |
| 7 | Fazer o marcador perder gradualmente a memória dos dribles antigos | Implementado | A força da memória cai pela metade a cada 22 minutos sem novo duelo. |
| 8 | Melhorar as consequências de um bote defensivo errado | Implementado | Um bote perdido desloca o defensor e atrasa sua próxima ação. Houve 24 ocorrências. |
| 9 | Reavaliar a disputa aérea durante toda a trajetória da bola | Parcial | A previsão considera a curva em intervalos de até 25 ms. A descida real afeta a qualidade do cabeceio. A identidade do vencedor ainda é escolhida antes do fim do voo. |
| 10 | Diferenciar domínio de peito, cabeça, coxa e pé | Implementado | A altura do passe e o atributo específico afetam o domínio. As quatro categorias apareceram. Falta animação corporal própria para cada uma. |
| 11 | Laterais realizando ultrapassagens coordenadas com os pontas | Implementado | O lateral procura corredor livre com presença de ponta, conforme a postura tática. |
| 12 | Atacantes fingindo arrancadas para enganar a marcação | Implementado | A arrancada curta visa atrair o defensor antes da mudança de direção. |
| 13 | Goleiros antecipando cruzamentos conforme a trajetória | Implementado | O goleiro antecipa o ponto de queda ou ajusta a saída pelo reflexo. |
| 14 | Escanteios curtos e jogadas ensaiadas | Implementado | Escanteio curto com devolução ao cobrador e rotinas nos dois postes. Quatro escanteios curtos registrados. |
| 15 | Barreiras pulando e jogadores deitados atrás da barreira | Implementado | Barreira com salto por fase do chute, proteção rasteira e alcance variável. 21 cobranças com barreira. |
| 16 | Peso e altura editáveis influenciando as disputas físicas | Implementado | Em Times → Elenco → Atributos. Altura afeta o alcance aéreo, peso afeta disputa e movimento. Dados compartilhados entre Copa e Liga. |
| 17 | Técnicos preparando estratégias específicas contra cada adversário | Implementado | Em Times → Tática → Plano por adversário. O perfil específico substitui o padrão para o confronto. |
| 18 | Jogadores buscando explorar o pé fraco do adversário | Implementado | O defensor mais próximo fecha o corredor do pé dominante. Ainda falta medir a eficácia por pé. |
| 19 | Influência da rivalidade e lotação do estádio | Implementado | Em Times → Identidade. Lotação e rival configuráveis influenciam a pressão. A lotação é estimada. |
| 20 | Diferenciar condução curta, arrancada e drible em velocidade | Implementado | Condução curta, arrancada e drible em velocidade variam conforme o espaço e o ritmo do atleta. |
| 21 | Redesenhar completamente Configurações | Implementado | Configurações agrupa progresso, versões, preferências, sincronização e reinício. |
| 22 | Reformular os amistosos da Copa e da Liga | Implementado | Amistosos mostram escudo, esquema, OVR e busca dos dois clubes. |
| 23 | Modernizar a tela de rodadas da Liga | Implementado | Rodadas mostra progresso, clube favorito e próximo jogo. |
| 24 | Adicionar busca instantânea entre os 80 clubes | Implementado | Busca com acentos normalizados. O teste encontrou 80 clubes na Liga. |
| 25 | Comparação de jogadores lado a lado | Implementado | Jogadores → Comparar atletas. Cartões paralelos complementam os atributos comparados. |
| 26 | Comparação visual de formações táticas | Implementado | Times → Tática → Comparar formações. Dois campos mostram os titulares e as diferenças. |
| 27 | Prévia conjunta de uniformes, escudos e estádio | Implementado | Times → Identidade reúne estádio, escudo e uniformes de linha e goleiro. |
| 28 | Melhorar o bilhete de apostas da TV | Validação parcial | O bilhete da TV destaca a cotação combinada e acompanha a rolagem em telas largas. Falta validar cinco seleções em celular. |
| 29 | Destacar o caminho do time selecionado no chaveamento | Parcial | A Copa destaca o caminho já definido do clube na chave. A lista e o chaveamento do espectador ainda não têm o mesmo recurso. |
| 30 | Mostrar a evolução histórica do overall em gráficos | Implementado | A carta e a comparação mostram até 40 registros de OVR coletados a partir desta versão. Sem reconstrução de valores antigos. |
| 31 | Melhorar filtros persistentes em todas as tabelas | Parcial | Filtros persistem na tabela, jogos, catálogo, artilharia, estatísticas, histórico e outras consultas. Ainda falta certificar todas as combinações e telas. |
| 32 | Uniformizar os menus secundários da Copa e da Liga | Parcial | Controles secundários compartilham foco visível, alturas e cantos. A uniformização completa requer revisão das demais telas. |
| 33 | Realizar uma bateria de 5.000 partidas para validar o equilíbrio | Implementado | 20 mil partidas simuladas em quatro faixas de OVR. A distribuição de empates ainda está distante da meta. |
| 34 | Comparar os resultados da simulação rápida com os jogos assistidos | Implementado | 32 comparações pareadas com o mesmo estado aleatório inicial por confronto. Ainda não demonstram equivalência estatística. |
| 35 | Testar a TV com espectadores em redes diferentes | Parcial | Dois espectadores em contextos separados, com atrasos simulados distintos. Duas conexões físicas independentes ainda precisam ser testadas. |
| 36 | Melhorar recuperação automática após desconexão | Implementado | Reconexão evita canais duplicados, limpa quadros antigos e reage a travamentos de conexão. O segundo espectador retornou ao mesmo relógio. |
| 37 | Otimizar consumo de memória em temporadas longas | Validação parcial | Arquivos de temporadas antigas usam leitura sob demanda mais cedo e gravação em lotes de duas temporadas. Não houve medição de pico de RAM em temporada real longa. |
| 38 | Criar backups automáticos com versões recuperáveis | Implementado | Versão anterior mais até três cópias locais rotativas por faixas de 30 minutos com gravação. Recuperação validada em navegador isolado. A falta de espaço pode remover as cópias automáticas. |
| 39 | Medir aceleração individual dos 22 jogadores durante os testes | Implementado | O teste registra pico, soma e contagem de acelerações por identificador nos 22 postos a 60 fps. Mede a exibição a 1×, dentro de cada fase. |
| 40 | Criar testes automáticos para detectar regressões visuais | Implementado | O teste de layout verifica largura e posição de controles em nove estados e três larguras. Aceita capturas por SHOTS. Falta comparação automática de pixels com referências. |

## Copa Tera

| Tela | Visual antes → agora (Δ) | PC antes → agora (Δ) | Geral antes → agora (Δ) | Próxima melhoria |
|---|---:|---:|---:|---|
| Início | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | Dar mais espaço à edição atual. |
| Campeonato | 9,00 → 9,10 (+0,10) | 9,10 → 9,10 (0,00) | 9,10 → 9,20 (+0,10) | Marcar fases futuras possíveis, inclusive a repescagem. |
| Criar campeonato | 8,70 → 8,70 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | Explicar as vagas preliminares junto à seleção. |
| Amistoso | 8,60 → 8,90 (+0,30) | 8,90 → 9,00 (+0,10) | 8,60 → 9,00 (+0,40) | Sinalizar a disponibilidade do canal antes de iniciar. |
| Ao Vivo | 9,30 → 9,30 (0,00) | 9,10 → 9,10 (0,00) | 9,40 → 9,40 (0,00) | Explicar a mudança de cobertura com um indicador temporário. |
| Apresentação | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,10 → 9,10 (0,00) | Acomodar nomes compridos sem diminuir todas as camisas. |
| Fim de jogo | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,30 → 9,30 (0,00) | Comparar intensidade absoluta dos dois mapas. |
| Replay | 9,30 → 9,30 (0,00) | 9,50 → 9,50 (0,00) | 9,50 → 9,50 (0,00) | Oferecer um controle de intensidade do zoom. |
| Jogadores | 8,70 → 8,90 (+0,20) | 8,90 → 9,00 (+0,10) | 8,80 → 9,00 (+0,20) | Comparar atributos por função com percentis da divisão. |
| Carta do atleta | 9,20 → 9,30 (+0,10) | 9,00 → 9,00 (0,00) | 9,10 → 9,20 (+0,10) | Acrescentar datas e contexto dos jogos ao gráfico. |
| Times e identidade | 8,80 → 9,10 (+0,30) | 8,80 → 8,90 (+0,10) | 8,70 → 9,00 (+0,30) | Simular uniformes sob iluminação diurna e noturna. |
| Tática | 9,00 → 9,20 (+0,20) | 8,90 → 9,00 (+0,10) | 9,10 → 9,30 (+0,20) | Mostrar os espaços vulneráveis de cada plano. |
| Editar elenco | 8,80 → 8,90 (+0,10) | 8,80 → 8,90 (+0,10) | 8,90 → 9,00 (+0,10) | Validar limites com mensagens antes de salvar. |
| Mercado | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | Explicar a mudança de força por setor. |
| Histórico | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | Filtrar as partidas com replay salvo. |
| Almanaque | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | Adicionar o momento em que cada recorde foi batido. |
| Impacto e Dados | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 9,00 (+0,10) | Adicionar um comando para limpar filtros. |
| Imprensa | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,10 → 9,10 (0,00) | Mostrar filtros ativos na navegação. |
| Artilharia e Elencos | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,70 → 8,70 (0,00) | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 → 8,90 (+0,50) | 8,70 → 8,90 (+0,20) | 8,50 → 9,00 (+0,50) | Mostrar tamanho e integridade de cada versão. |
| Estúdio da TV | 9,20 → 9,20 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) | Comparar trajetos e sinalizar perdas por perfil. |
| Cerimônia | 9,40 → 9,40 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) | Mostrar nomes e números ao pausar o replay. |

## Liga Tera

| Tela | Visual antes → agora (Δ) | PC antes → agora (Δ) | Geral antes → agora (Δ) | Próxima melhoria |
|---|---:|---:|---:|---|
| Campeonato | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,70 → 8,70 (0,00) | Reduzir a altura do resumo de rodada. |
| Tabela | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 9,00 (+0,10) | Separar preferências entre divisões. |
| Rodadas | 8,60 → 9,00 (+0,40) | 8,80 → 9,00 (+0,20) | 8,60 → 9,00 (+0,40) | Manter a rodada em foco quando a série mudar. |
| Notas do jogo | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | Abrir a ficha do atleta ao clicar na nota. |
| Amistoso | 8,60 → 8,90 (+0,30) | 8,70 → 8,90 (+0,20) | 8,50 → 9,00 (+0,50) | Filtrar também por série e formação. |
| Ao Vivo | 9,10 → 9,10 (0,00) | 8,90 → 8,90 (0,00) | 9,20 → 9,20 (0,00) | Mostrar a mudança de formação durante a partida. |
| Jogadores | 8,60 → 8,80 (+0,20) | 8,80 → 8,90 (+0,10) | 8,70 → 8,90 (+0,20) | Mostrar o histórico por temporada. |
| Times | 8,70 → 9,00 (+0,30) | 8,80 → 8,90 (+0,10) | 8,80 → 9,00 (+0,20) | Comparar o desempenho dos planos por adversário. |
| Mercado | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | Comparar o impacto na tabela de forças. |
| Histórico | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | Distinguir lances com animação e registros das simulações em lote. |
| Almanaque | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | Alternar recordes gerais e da série. |
| Impacto e Dados | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,90 (+0,10) | Permitir salvar conjuntos de filtros. |
| Imprensa | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | Filtrar por série. |
| Artilharia e Elencos | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | Distinguir visualmente a divisão de cada líder. |

## Tera TV

| Tela | Visual antes → agora (Δ) | PC antes → agora (Δ) | Geral antes → agora (Δ) | Próxima melhoria |
|---|---:|---:|---:|---|
| Convite e nick | 9,10 → 9,10 (0,00) | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | Orientar recuperação de perfil quando o nick não confere. |
| Espera | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 8,80 → 8,80 (0,00) | Mostrar o próximo confronto assim que for definido. |
| Apresentação | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,10 → 9,10 (0,00) | Ajustar nomes longos no painel lateral. |
| Transmissão | 9,30 → 9,30 (0,00) | 9,20 → 9,20 (0,00) | 9,40 → 9,50 (+0,10) | Medir a retomada em redes físicas e com o Render. |
| Chat | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) | Permitir reativar um nick de cada vez. |
| Chaveamento | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | Preservar foco na fase escolhida após atualização. |
| Estatísticas | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,30 → 9,30 (0,00) | Comparar dois tempos na mesma escala absoluta. |
| Jogadores | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,90 (+0,10) | Permitir comparar jogadores de setores diferentes. |
| Súmula e estatísticas | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | Mostrar o histórico do indicador por tempo. |
| Súmula e acontecimentos | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | Permitir filtrar gols e decisões da arbitragem. |
| Súmula e notas | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) | Destacar quem superou a média da posição. |
| Artilharia | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | Filtrar gols por fase. |
| Apostas | 8,60 → 8,80 (+0,20) | 8,70 → 8,70 (0,00) | 8,60 → 8,80 (+0,20) | Testar o bilhete com cinco jogos no menor viewport e preservar o rascunho após F5. |
| Encerramento | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | Integrar o placar à prévia do próximo jogo. |
| Final e taça | 9,50 → 9,50 (0,00) | 9,10 → 9,10 (0,00) | 9,40 → 9,40 (0,00) | Navegar pelos gols por jogador e equipe. |

## Inteligência artificial

| Componente | Anterior | Atual | Δ | Evidência e próximo passo |
|---|---:|---:|---:|---|
| Escolha de passe | 9,30 | 9,50 | +0,20 | O portador pode trocar o alvo do passe em jogo aberto. Ampliar essa liberdade em jogadas de finalização. |
| Memória dos duelos | 9,20 | 9,30 | +0,10 | A lembrança do duelo cai à metade a cada 22 minutos. Medir com mais reencontros do mesmo par. |
| Recuperação do goleiro | 9,00 | 9,20 | +0,20 | Reflexos e tempo de recuperação afetam a corrida até o rebote. Medir defesas consecutivas. |
| Segunda bola | 9,30 | 9,40 | +0,10 | A sobra pode desviar em pernas e perder energia. Usar a posição dos pés durante o passo. |
| Inércia | 8,70 | 8,90 | +0,20 | Tempo distribuído em blocos de até nove minutos. Reduzir picos nos contatos curtos e nos acréscimos. |
| Corrida falsa | 9,00 | 9,20 | +0,20 | O segundo atacante ocupa o espaço aberto pela finta do primeiro. Medir quantas rupturas viram chances. |
| Domínio de bola | 9,00 | 9,20 | +0,20 | Altura e atributo de recepção influenciam o erro. Animar o amortecimento com cada parte do corpo. |
| Orientação corporal | 8,90 | 8,90 | 0,00 | Interpolar olhar e tronco entre duas decisões. |
| Decisão defensiva | 9,20 | 9,30 | +0,10 | O defensor fecha o pé dominante e pode perder o equilíbrio após um bote. Medir a reação do segundo defensor. |
| Cara a cara | 9,10 | 9,10 | 0,00 | Medir gols e perdas por chute, passe ou contorno. |
| Personalidade dos técnicos | 9,10 | 9,30 | +0,20 | Há planos salvos para cada rival. Comparar com o plano padrão em partidas pareadas. |
| Contato físico | 8,80 | 9,00 | +0,20 | Peso afeta impulso e aceleração. Altura entra no alcance aéreo. Calibrar extremos físicos. |
| Dribles | 9,40 | 9,50 | +0,10 | Três padrões de condução combinam pressão e velocidade. Melhorar a animação de troca de pé. |
| Interceptações | 9,30 | 9,30 | 0,00 | Medir cortes em passes altos por corredor. |
| Construção coletiva | 9,30 | 9,40 | +0,10 | Laterais e atacantes exploram corredores livres. Medir o custo defensivo das ultrapassagens. |
| Bloqueios | 9,20 | 9,30 | +0,10 | Barreira dinâmica e cobertura rasteira. Sincronizar o salto com a distância do chute. |
| Bola aérea | 9,10 | 9,30 | +0,20 | Previsão do salto e amostras da trajetória na descida afetam a finalização. Permitir mudança de vencedor até o contato. |
| Bolas paradas | 9,10 | 9,30 | +0,20 | Escanteio curto com devolução, além das rotinas nos postes. Criar opção de chute de fora. |
| Torcida e pressão | 9,10 | 9,20 | +0,10 | Lotação configurável e rivalidade afetam a pressão. Validar vantagem de mando em amostra maior. |
| Equilíbrio da Liga | 9,00 | 9,00 | 0,00 | Há comparação entre modos, mas a taxa de empates com diferença de 27 ainda supera a referência. |
| Adaptação coletiva | 9,20 | 9,30 | +0,10 | Plano por rival e movimentação em dupla. Exibir no replay o motivo dos ajustes. |

## Como reproduzir

No projeto com dependências instaladas, use Node e Chromium com Playwright. Os testes de navegador usam um perfil temporário. Para os ensaios de TV, rode o servidor local com LOCAL_TEST=1 e o Vite em 127.0.0.1 na porta 5173. Aponte CHROMIUM_PATH para o executável disponível.

```sh
npx vite build
node scripts/balance.mjs 5000 0 10 20
node scripts/balance.mjs 5000 27
node scripts/radar-regression.mjs 0 16 72291 true live
node scripts/radar-regression.mjs 0 16 72291 true
node scripts/radar-regression.mjs 0 4 182026 true live
node scripts/visual-regression.cjs
node scripts/recovery.cjs
node scripts/tv.cjs
node scripts/tv-networks.cjs
```

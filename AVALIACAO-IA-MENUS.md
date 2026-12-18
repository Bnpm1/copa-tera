# Copa Tera, Liga Tera e Tera TV | Revisão de PC de 18/12/2026

| Área | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,98 | 8,97 | 8,98 |
| Liga Tera | 8,81 | 8,84 | 8,79 |
| Tera TV | 9,01 | 9,01 | 9,04 |
| Motor de jogo | — | — | 9,11 |

**Projeto em PC • 8,98/10**. Média simples das quatro áreas antes do arredondamento. [Integração do PR #1](https://github.com/Bnpm1/copa-tera/commit/30623cd8d1ce409906cd8f0c4c751f8b9c035649). A revisão do motor usa os testes da versão integrada. As notas de interface das 55 telas seguem a avaliação anterior, sem novo ensaio visual, móvel ou de produção.

As notas de produto vão de 0 a 10. Visual considera clareza, legibilidade e hierarquia. Responsividade mede aproveitamento da tela e acesso aos controles no PC. Geral considera facilidade de uso e estabilidade. As médias dão o mesmo peso a cada linha. As notas sem evidência de mudança foram mantidas. O motor tem 21 critérios, com alterações de escopo em relação à [revisão anterior](https://github.com/Bnpm1/copa-tera/blob/90ad001eb4ce409e426a3295d8ec81184d5f307f/AVALIACAO-IA-MENUS.md).

## O que muda na partida

O motor com radar reavalia o passe a partir das posições efetivas de saída. Quando a defesa fecha a linha, o portador pode buscar outro colega para chegar ao alvo inicial. O apoio também está sujeito a desarme e erro de domínio. O processamento ao vivo continua dividido em eventos com quatro fases. O lote da Liga usa aproximações estatísticas.

O marcador registra lado, proteção e sequências de drible em cada confronto individual. Distância, presença de cobertura e memória influenciam a decisão de esperar, cercar ou dar o bote. O atacante avalia espaço e reação da marcação para mudar a direção da corrida. Diante do goleiro, pode finalizar, tentar o contorno ou entregar a bola a um colega livre.

A recuperação do goleiro acompanha o tempo físico da trajetória, com retomada gradual. O relógio da transmissão pode comprimir esse tempo. A sobra rola e pode quicar enquanto os jogadores correm. O motor usa massa estimada pela força quando o elenco não informa peso. Há direções distintas de corrida, tronco e cabeça por segmento.

## Como acessar

- Em **Times → Tática**, marque **Personalizar estratégia**, ajuste risco, amplitude e pressão, depois use **Salvar alterações**. Desmarque para voltar ao perfil automático. Os clubes oficiais compartilham essa configuração entre Copa e Liga.
- No **replay da partida**, clique na camisa ou escolha o atleta na lista. A câmera acompanha o jogador em 1,6×. Clique numa área vazia para voltar à visão geral.
- O **Mercado** destaca as cores dos clubes e o efeito da troca no OVR. **Inscrições** mostra o clube e os dados da inscrição. **Artilharia** compara os valores com o líder. **Histórico** mostra gols por partida e totais da seleção filtrada.

## Testes do motor

| Medida | 16 progressivas | 16 com cálculo completo |
|---|---:|---:|
| Fases | 6.250 | 6.186 |
| Contatos físicos confirmados | 132 | 111 |
| Passes intermediários reavaliados | 751 | 822 |
| Desvios da rota por apoio alternativo | 138 | 140 |
| Passes extras pelo terceiro jogador | 3 | 2 |
| Leituras do marcador pelo atacante | 6 | 5 |
| Mudanças na rota preferida do drible | 2 | 0 |
| Erros de domínio em passes | 54 | 75 |
| Disputas de sobra | 377 | 379 |
| Sobras vencidas pelo ataque | 140 | 161 |
| Reações defensivas com histórico | 37 | 31 |
| Escolha de chute diante do goleiro | 39 | 43 |
| Tentativa de contorno | 12 | 15 |
| Escolha de passe | 5 | 7 |
| Pico por quadro em 1× | 6,55 | 4,66 |
| Deslocamentos acima de 3 unidades | 45.173 | 10.225 |
| Falhas nas verificações | 0 | 0 |

Nos 32 jogos, o relógio regulamentar fechou em 180 segundos e a duração mínima de contato foi de 180 ms. As escolhas diante do goleiro incluem tentativas interrompidas. No progressivo houve 47 gols, incluindo seis de cabeça e dois de falta direta. A amostra é pequena para avaliar o equilíbrio.

**Fluidez.** Na semente 72291, o total acima de três unidades por quadro a 60 fps caiu de 53.894 para 45.173 no progressivo e de 15.500 para 10.225 no completo. O pico do progressivo caiu de 6,65 para 6,55 e ocorreu numa reposição no minuto 90. As jogadas diferem entre versões. Em oito partidas com trajetórias iguais e apenas a temporização alterada (semente 48171), o pico caiu de 6,72 para 6,64, mas a contagem subiu de 21.947 para 22.314. Por isso mantive a nota de inércia. Quatro jogos progressivos adicionais com a semente 182026 passaram com pico de 6,26.

## Interface e Tera TV • ensaios anteriores

O teste automatizado verificou 52 telas ou estados em larguras de 1024, 1280, 1366, 1440 e 1920 pixels, sem alertas de controles cortados ou de rolagem horizontal. O relatório agrupa 55 áreas, algumas avaliadas também pelo código. Foram conferidos o salvamento do perfil, a seleção por clique, o zoom do replay, dois espectadores, entrada tardia, pausa, encerramento, isolamento da Liga, compilação de produção e servidor da TV.

| Ensaio em 1366 × 768 | Amostras | Mediana | Percentil 95 |
|---|---:|---:|---:|
| Local, sem perturbação | 939 | 13,6 ms | 26,0 ms |
| Local, com perturbação | 696 | 44,5 ms | 62,3 ms |

No segundo ensaio o teste descartou 62 de 498 quadros recebidos, incluindo uma sequência consecutiva, e variou o atraso entre 0 e 72 ms. A recuperação passou no critério das 30 amostras finais abaixo de 500 ms. O descarte atua na aplicação e não reproduz integralmente uma perda de pacotes TCP. Os valores medem do envio por WebSocket até o desenho interpolado, sem incluir a tela física. O ensaio local anterior teve mediana de 12 ms. Não há evidência de redução adicional nesta rodada. A rede dos espectadores e o Render não foram validados.

### Reprodução

No projeto com dependências instaladas, execute `node scripts/radar-regression.mjs 0 16 72291 true live` e repita sem `live`. Com a Copa e a Tera TV locais em execução e o Chromium disponível para o Playwright, use `node scripts/tv.cjs`, `node scripts/tv-latency.cjs` e `IMPAIRED=1 node scripts/tv-latency.cjs`.

## Próximas prioridades

1. Medir separadamente reposições, acréscimos e bola em jogo. Reduzir pico e frequência juntos em trajetórias pareadas, preservando os contatos e o relógio.
2. Permitir que o apoio inverta o jogo ou reinicie a construção sem voltar obrigatoriamente ao alvo inicial. Conferir assistência, posse, súmula e replay.
3. Comparar a eficiência dos cortes contra marcadores conhecidos e medir o tempo desde o último duelo. Houve apenas 11 leituras do atacante na amostra.
4. Melhorar a busca entre 80 clubes no Amistoso da Liga, o acesso ao backup em Configurações e a consulta do bilhete em Apostas.
5. Testar dois espectadores em redes diferentes, medindo atraso, congelamentos e recuperação após reconexão.

## Copa Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Início | 9,00 | 9,00 | 8,90 | Dar mais espaço à edição atual. |
| Campeonato | 9,00 | 9,10 | 9,10 | Destacar o caminho do clube selecionado. |
| Criar campeonato | 8,70 | 8,90 | 8,80 | Explicar as vagas preliminares junto à seleção. |
| Amistoso | 8,60 | 8,90 | 8,60 | Mostrar o estado do canal antes do apito. |
| Ao Vivo | 9,30 | 9,10 | 9,40 | Explicar a mudança de cobertura com um indicador temporário. |
| Apresentação | 9,20 | 9,10 | 9,10 | Acomodar nomes compridos sem diminuir todas as camisas. |
| Fim de jogo | 9,20 | 9,10 | 9,30 | Comparar intensidade absoluta dos dois mapas. |
| Replay | 9,30 | 9,50 | 9,50 | Oferecer um controle de intensidade do zoom. |
| Jogadores | 8,70 | 8,90 | 8,80 | Fixar a comparação na troca de página. |
| Carta do atleta | 9,20 | 9,00 | 9,10 | Explicar a vantagem do pé dominante. |
| Times e identidade | 8,80 | 8,80 | 8,70 | Mostrar uniforme e escudo juntos. |
| Tática | 9,00 | 8,90 | 9,10 | Comparar o desenho antes e depois de uma alteração. |
| Editar elenco | 8,80 | 8,80 | 8,90 | Marcar cada atributo alterado antes de salvar. |
| Mercado | 9,00 | 8,90 | 8,90 | Explicar a mudança de força por setor. |
| Histórico | 9,10 | 9,00 | 9,00 | Filtrar as partidas com replay salvo. |
| Almanaque | 8,90 | 8,90 | 8,90 | Adicionar o momento em que cada recorde foi batido. |
| Impacto e Dados | 9,00 | 8,90 | 8,90 | Mostrar o vice-líder e a diferença para o primeiro. |
| Imprensa | 9,00 | 9,00 | 8,90 | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 | 9,00 | 9,10 | Marcar edições com registros incompletos. |
| Artilharia e Elencos | 9,00 | 9,00 | 8,90 | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 | 8,80 | 8,70 | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,90 | 8,90 | 8,90 | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 | 8,70 | 8,50 | Exibir a data do último backup. |
| Estúdio da TV | 9,20 | 9,00 | 9,30 | Comparar trajetos e sinalizar perdas por perfil. |
| Cerimônia | 9,40 | 9,00 | 9,30 | Mostrar nomes e números ao pausar o replay. |
| **Média** | 8,98 | 8,97 | 8,98 | 25 telas e estados |

## Liga Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Campeonato | 8,80 | 8,80 | 8,70 | Reduzir a altura do resumo de rodada. |
| Tabela | 8,80 | 9,00 | 8,90 | Destacar evolução desde a rodada anterior. |
| Rodadas | 8,60 | 8,80 | 8,60 | Atalho para o clube favorito. |
| Notas do jogo | 8,80 | 8,80 | 8,80 | Abrir a ficha do atleta ao clicar na nota. |
| Amistoso | 8,60 | 8,70 | 8,50 | Buscar entre os 80 clubes sem percorrer toda a lista. |
| Ao Vivo | 9,10 | 8,90 | 9,20 | Mostrar a mudança de formação durante a partida. |
| Jogadores | 8,60 | 8,80 | 8,70 | Manter o filtro de divisão entre consultas. |
| Times | 8,70 | 8,80 | 8,80 | Mostrar a divisão de cada clube ao editar. |
| Mercado | 8,90 | 8,80 | 8,80 | Comparar o impacto na tabela de forças. |
| Histórico | 9,00 | 8,90 | 8,90 | Distinguir lances com animação e registros das simulações em lote. |
| Almanaque | 8,80 | 8,90 | 8,80 | Alternar recordes gerais e da série. |
| Impacto e Dados | 8,90 | 8,80 | 8,80 | Comparar tendências por divisão. |
| Imprensa | 8,90 | 8,80 | 8,80 | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 | 8,90 | 8,80 | Filtrar por série. |
| Artilharia e Elencos | 8,90 | 8,90 | 8,80 | Distinguir visualmente a divisão de cada líder. |
| **Média** | 8,81 | 8,84 | 8,79 | 15 telas e estados |

## Tera TV

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Convite e nick | 9,10 | 9,20 | 9,10 | Orientar recuperação de perfil quando o nick não confere. |
| Espera | 8,80 | 9,00 | 8,80 | Mostrar o próximo confronto assim que for definido. |
| Apresentação | 9,20 | 9,10 | 9,10 | Ajustar nomes longos no painel lateral. |
| Transmissão | 9,30 | 9,20 | 9,40 | Adicionar painel de atalhos acessível por teclado. |
| Chat | 9,10 | 9,00 | 9,30 | Permitir reativar um nick de cada vez. |
| Chaveamento | 9,00 | 9,00 | 9,00 | Preservar foco na fase escolhida após atualização. |
| Estatísticas | 9,20 | 9,10 | 9,30 | Comparar dois tempos na mesma escala absoluta. |
| Jogadores | 8,80 | 8,90 | 8,80 | Comparar atletas pelo setor. |
| Súmula e estatísticas | 9,00 | 9,00 | 9,00 | Mostrar o histórico do indicador por tempo. |
| Súmula e acontecimentos | 8,90 | 9,00 | 9,00 | Permitir filtrar gols e decisões da arbitragem. |
| Súmula e notas | 9,00 | 8,90 | 9,00 | Destacar quem superou a média da posição. |
| Artilharia | 8,80 | 9,00 | 8,90 | Filtrar gols por fase. |
| Apostas | 8,60 | 8,70 | 8,60 | Manter o bilhete visível durante a rolagem. |
| Encerramento | 8,90 | 8,90 | 8,90 | Integrar o placar à prévia do próximo jogo. |
| Final e taça | 9,50 | 9,10 | 9,40 | Navegar pelos gols por jogador e equipe. |
| **Média** | 9,01 | 9,01 | 9,04 | 15 telas e estados |

## Inteligência artificial

| Componente | Nota | Avaliação e próximo ajuste |
|---|---:|---|
| Escolha de passe | 9,30 | Reavalia as rotas na saída da bola. Se a linha fecha, busca um apoio, ainda com o destino final planejado. Dar liberdade ao novo portador para trocar a jogada inteira. |
| Memória dos duelos | 9,20 | O atacante também consulta a tendência aprendida pelo marcador. Cada marcador guarda a tendência de lado, proteção e drible duplo de cada atacante. Fazer a memória perder força após longos períodos sem confronto. |
| Recuperação do goleiro | 9,00 | Tempo de reação e tipo de queda regulam a retomada em milissegundos da trajetória. Melhorar apoio das mãos e retorno lateral. |
| Segunda bola | 9,30 | Atualiza posições com a sobra em movimento e perda de velocidade. Falta resolver ricochetes sucessivos nas pernas. |
| Inércia | 8,70 | Distribuição de tempo considera trajetos longos. Ainda é preciso medir aceleração em curvas e no fim de períodos curtos. |
| Corrida falsa | 9,00 | Aproximação, espaço livre e reação do marcador orientam a ruptura. Sincronizar dois atacantes para abrir o mesmo corredor. |
| Domínio de bola | 9,00 | Velocidade do passe, ângulo, pressão e habilidade influenciam o toque. Na bola alta a falha pode levar a um corte da defesa. Separar amortecimento de peito e cabeça. |
| Orientação corporal | 8,90 | Direções distintas de corrida, tronco e cabeça afetam a execução. São ângulos por trecho. Interpolar o olhar antes da recepção. |
| Decisão defensiva | 9,20 | O defensor considera distância, cobertura e leitura do drible. Medir a exposição após um bote mal sucedido. |
| Cara a cara | 9,10 | O atacante pode chutar, contornar ou passar a um colega livre. Avaliar a qualidade da chance após cada escolha. |
| Personalidade dos técnicos | 9,10 | Risco, amplitude e pressão configuráveis por clube. Permitir planos distintos por adversário. |
| Contato físico | 8,80 | O impulso usa velocidade relativa, equilíbrio e massa estimada pela força quando o peso está ausente. Incluir peso editável. |
| Dribles | 9,40 | O atacante pondera visão e lado antecipado antes do corte. O marcador pode interromper a sequência e forçar outro corte. Diferenciar condução curta de arrancada longa. |
| Interceptações | 9,30 | Passes de apoio e passes para o companheiro livre admitem corte. Medir risco por corredor. |
| Construção coletiva | 9,30 | Depois do domínio, o apoio pode acionar um terceiro jogador antes de retornar ao destino original. Adicionar sobreposições dos laterais coordenadas com o terceiro homem. |
| Bloqueios | 9,20 | A trajetória pode cruzar a defesa em chutes e cabeceios. Ajustar perna de apoio e área de contato. |
| Bola aérea | 9,10 | Altura e impulsão influenciam a disputa. Rever o salto durante o voo. |
| Bolas paradas | 9,10 | Proximidade e técnica orientam a cobrança. Adicionar rotinas curtas de escanteio. |
| Torcida e pressão | 9,10 | O contexto emocional responde às chances e ao placar. Incorporar lotação e rivalidade. |
| Equilíbrio da Liga | 9,00 | A simulação estatística não calcula cada contato. Comparar os dois modos com jogos pareados e várias sementes. |
| Adaptação coletiva | 9,20 | Formação e leitura recente orientam o plano. Mostrar no replay o motivo de cada mudança. |
| **Média** | 9,11 | 21 critérios com pesos iguais. |

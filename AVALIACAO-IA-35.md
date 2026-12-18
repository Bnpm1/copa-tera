# FutTera • revisão das 35 melhorias

18 de dezembro de 2026 · Copa Tera, Liga Tera e Tera TV · [PR #2](https://github.com/Bnpm1/copa-tera/pull/2)

**A IA passou de 9,23 para 9,35.** O portador mudou o destino de 148 passes em 42 partidas com radar. Antes, o simulador registrou 56 trocas nas mesmas três séries. Os testes também encontraram mais picos nos acréscimos. O próximo ajuste deve preservar a duração dos contatos sem acelerar as reposições.

| Área | Antes | Depois | Δ |
|---|---:|---:|---:|
| Copa Tera | 9,06 | 9,10 | +0,04 |
| Liga Tera | 8,89 | 8,93 | +0,04 |
| Tera TV | 9,07 | 9,07 | 0,00 |
| Inteligência artificial | 9,23 | 9,35 | +0,12 |
| Projeto no PC | 9,06 | 9,11 | +0,05 |

## Como interpretar as notas

A referência é a revisão do PR #2 disponível em [0ab9c7b](https://github.com/Bnpm1/copa-tera/commit/0ab9c7b90d55f5edba454093f656f577609c56d6). Mantive os 21 critérios anteriores do motor e as 55 telas. A nota de cada área é a média simples dos seus critérios gerais. O projeto dá o mesmo peso às quatro áreas. Calculei as médias antes de arredondar e mostro a diferença entre os valores exibidos.

As notas de 0 a 10 são avaliações técnicas subjetivas. Considerei cobertura funcional, influência nas decisões e resultados das verificações. O detalhamento dos 35 pedidos é uma avaliação separada de funcionalidades específicas. Reconstruí o “antes” dessas 35 linhas pelo código anterior, pois a avaliação anterior não tinha uma nota individual para cada pedido. Essas linhas não entram de novo na média.

As notas de visual e responsividade no PC foram mantidas por falta de inspeção visual. As mudanças de nota geral nas telas refletem recursos disponíveis no código. Não usei a meta de 9,5 como piso.

## Resultados das partidas

As 42 partidas passaram em posse, contatos, relógio, trajetórias e limites do campo. Foram 16.233 fases, incluindo pênaltis. O menor contato confirmado ficou em 180 ms, considerando arredondamento. A comparação mantém sementes, formações e condições de estresse. As novas decisões mudam a sequência dos lances, portanto as trajetórias não são idênticas.

| Série | Pico a 1×, antes → depois | Passos acima de 3, antes → depois | xG novo | Gols novos |
|---|---:|---:|---:|---:|
| 16 ao vivo · 72291 | 5,39 → 5,81 | 41.047 → 37.924 | 58,27 | 54 |
| 16 completas · 72291 | 5,13 → 5,54 | 13.677 → 13.324 | 58,28 | 61 |
| 10 ao vivo · 182026 | 5,77 → 4,39 | 23.299 → 28.015 | 36,67 | 38 |

Os picos são deslocamentos de um atleta por quadro a 60 Hz nas coordenadas do campo. Nos acréscimos da série principal ao vivo, o pico subiu de 3,65 para 5,81 e a contagem acima de três unidades passou de 228 para 8.138. O maior pico ocorreu na sequência de interceptação e duas sobras. Nos 42 jogos, o total de passos rápidos passou de 78.023 para 79.263. A redução na série principal não se repetiu na amostra adicional.

**Decisões observadas.** Foram 571 reavaliações de passe, 235 cortes com extensão, 7 roubadas na saída do drible, 179 eventos de superioridade local, 337 coberturas de lateral, 46 tentativas de adiantar a linha em bolas de ruptura e 582 eventos com ajuste de corrida. As contagens medem ativações, sem pressupor sucesso tático.

**Goleiros e xG.** Em 163 defesas classificadas, houve 128 intervenções com as mãos, 31 com o corpo e 4 com os pés. O xG somou 153,21 em 794 finalizações para 153 gols. A proximidade do total não prova qualidade por chute. O ajuste usou o próprio simulador e a série adicional também foi consultada durante o desenvolvimento. O próximo ensaio deve separar chances por faixa de probabilidade, posição e tipo de finalização em sementes inéditas.

**Equilíbrio rápido.** Em 5.000 simulações com 27 pontos de diferença, a vitória do favorito passou de 79,36% para 80,72%, o empate de 14,76% para 13,22% e a vitória do azarão de 5,88% para 6,06%. As referências da conversa são 84%, 10,3% e 5,7%, respectivamente. O desvio de empates ainda é de 2,92 pontos percentuais. A alteração de criação de oportunidades afeta também outras diferenças de força e merece validação nelas.

## Situação dos 35 pedidos

12 implementados, 15 parciais e 8 com validação visual pendente. “Implementado” indica comportamento presente no motor. As limitações estão descritas por item.

| Pedido | Antes | Depois | Δ | Situação | Evidência ou limite |
|---|---:|---:|---:|---|---|
| 1. Fazer o jogador reconsiderar qualquer decisão até o instante de tocar na bola | 8,30 | 9,00 | +0,70 | Parcial | O passe em jogo aberto é reavaliado com as posições do toque. A finalização admite passe ou contorno. Nem toda bola parada pode ser cancelada. |
| 2. Implementar campo de visão individual, limitando o conhecimento de jogadores atrás do atleta | 7,10 | 8,70 | +1,60 | Parcial | Campo de visão por habilidade e direção da cabeça no passe e no cara a cara. A leitura defensiva ainda usa posições amplas. |
| 3. Fazer os jogadores olharem ao redor antes de receber a bola | 7,00 | 8,60 | +1,60 | Parcial | Giro para o rival mais próximo antes da recepção em passes com ao menos 380 ms. O benefício após o giro ainda é simplificado. |
| 4. Implementar interceptações com extensão das pernas | 8,20 | 9,20 | +1,00 | Implementado | A bola rasteira pode ser cortada além do raio normal conforme agilidade e tempo de reação. Contato limitado a 22 unidades. |
| 5. Criar movimentos independentes dos pés durante conduções | 7,50 | 8,50 | +1,00 | Parcial | Passadas alternadas e extensão para a bola no radar. Os dois pés compartilham a mesma cadência e não têm colisores independentes. |
| 6. Permitir roubadas de bola durante qualquer fase do drible | 8,50 | 9,10 | +0,60 | Parcial | Bote na finta, no segundo corte e na saída. O desarme depende de verificações por etapa, sem varredura de cada quadro do drible. |
| 7. Fazer goleiros defenderem com mãos, pés e corpo conforme a trajetória | 7,80 | 8,90 | +1,10 | Parcial | Altura inferida pelo estilo de chute e distância lateral orientam a escolha de pés, mãos e corpo. Falta medir a altura no contato. |
| 8. Diferenciar defesas espalmadas, encaixadas e desviadas pela ponta dos dedos | 8,10 | 9,00 | +0,90 | Implementado | Diferencia encaixe, desvio, espalmada e ponta dos dedos, com tempos de recuperação distintos. |
| 9. Implementar erros técnicos causados por desequilíbrio corporal | 8,10 | 9,00 | +0,90 | Implementado | Giro do tronco, pressão e equilíbrio alteram o erro de recepção e a precisão no chute. |
| 10. Calcular a qualidade real da oportunidade de gol por meio de xG | 6,00 | 8,50 | +2,50 | Parcial | xG por distância, abertura do gol, marcador e cabeceio. Pênalti fixado em 0,76. Modelo do simulador, sem calibração externa. |
| 11. Fazer jogadores reconhecerem superioridade numérica em contra-ataques | 8,10 | 9,00 | +0,90 | Implementado | Conta opções de ataque e rivais próximos na transição e valoriza o passe se houver vantagem. |
| 12. Implementar cobertura automática quando um lateral abandona sua posição | 8,30 | 9,20 | +0,90 | Implementado | O meio-campista livre mais próximo recua para o setor do lateral em ultrapassagem. |
| 13. Permitir que zagueiros orientem a subida da linha defensiva | 7,80 | 8,80 | +1,00 | Implementado | A leitura do zagueiro de melhor defesa modula a altura da linha em bloco organizado. |
| 14. Criar armadilhas coordenadas de impedimento | 7,70 | 8,70 | +1,00 | Parcial | A linha adianta em passes de ruptura e o árbitro verifica o impedimento. Ainda há projeção tática anterior ao toque. |
| 15. Fazer atacantes curvarem a corrida para evitar impedimentos | 7,90 | 8,90 | +1,00 | Parcial | O corredor abre lateralmente e limita a profundidade perto da linha. A curva é calculada em alvos sucessivos. |
| 16. Técnicos identificando o jogador mais perigoso do adversário | 8,00 | 9,00 | +1,00 | Implementado | O técnico reavalia a ameaça pelas habilidades, chutes e gols de jogadores ainda em campo. |
| 17. Marcação individual específica contra estrelas adversárias | 8,00 | 8,90 | +0,90 | Implementado | O alvo prioritário ganha peso na distribuição de marcações, respeitando distância e jogadores já ocupados. |
| 18. Equipes fazendo pressão coordenada após perder a posse | 8,40 | 9,00 | +0,60 | Implementado | Após certas perdas, até três jogadores próximos fecham linhas de passe. Sem pressão automática no reinício do segundo tempo. |
| 19. Jogadores protegendo a bola perto da bandeirinha quando estão vencendo | 7,10 | 8,20 | +1,10 | Parcial | A proteção exige vantagem após 82 minutos, posse e proximidade da bandeira. Em 300 jogos rápidos adicionais, 16 ativações e nenhuma fora da condição. Ainda não apareceu nos 42 jogos com radar. |
| 20. Equipes perdendo tempo de maneira contextual nos minutos finais | 7,70 | 8,60 | +0,90 | Parcial | A equipe escolhe circulação segura e prolonga a ação. O relógio total do simulador continua fixo. |
| 21. Goleiros escolhendo reposições rápidas para iniciar contra-ataques | 7,80 | 8,70 | +0,90 | Parcial | Após defesa sem sobra, o goleiro prioriza a saída rápida sem vantagem no placar. Falta confirmar o primeiro toque em todas as reposições. |
| 22. Jogadores evitando divididas arriscadas quando estão amarelados | 7,60 | 8,80 | +1,20 | Implementado | O amarelado reduz o alcance de botes, evita o mergulho arriscado e não ataca a saída do corte. |
| 23. Diferenciar gramado seco, molhado e pesado na física da bola | 7,00 | 8,50 | +1,50 | Implementado | Seco, molhado e pesado mudam a desaceleração no passe rasteiro. Condições determinadas pela partida. |
| 24. Implementar influência do vento em lançamentos e cruzamentos | 6,50 | 8,50 | +2,00 | Implementado | Vento lateral afeta a curva de bolas altas e cruzamentos. A trajetória calculada serve também para o corte. |
| 25. Criar química entre jogadores baseada no histórico de partidas juntos | 6,90 | 8,40 | +1,50 | Parcial | Jogos compartilhados passam a contar a partir da evolução do elenco. Bônus de passe limitado a 12 jogos, sem reconstruir o passado. |
| 26. Mapas de calor individuais e coletivos durante a transmissão | 8,00 | 8,90 | +0,90 | Validar a tela | Mapa individual e coletivo no painel da partida organizado por zona e por fase concluída. Falta validar no navegador e estender ao espectador remoto. |
| 27. Mapa de passes e conexões entre jogadores | 6,90 | 8,80 | +1,90 | Validar a tela | Posições médias, volume de passes e cinco conexões principais. Exclui cortes e impedimentos. Validado com dados sintéticos. |
| 28. Estatísticas de xG e qualidade das finalizações | 6,20 | 8,60 | +2,40 | Validar a tela | Totais por equipe e probabilidade no lance, calculados apenas pelos eventos revelados. Falta inspeção visual. |
| 29. Replay com explicações das decisões da IA | 7,20 | 8,70 | +1,50 | Parcial | Replay traz motivos registrados, xG e decisão do goleiro quando disponíveis. Arquivos compactos preservam só eventos selecionados. |
| 30. Indicadores visuais de mudança tática durante a partida | 7,90 | 8,80 | +0,90 | Validar a tela | Aviso do último ajuste por até cinco minutos do jogo. Pendente conferir no fluxo completo da transmissão. |
| 31. Comparativo de desempenho entre temporadas | 8,10 | 9,00 | +0,90 | Validar a tela | Histórico lado a lado com jogos, vitórias, gols, sofridos, saldo e taxa de vitória. |
| 32. Histórico de confrontos diretos mais detalhado | 8,20 | 9,00 | +0,80 | Validar a tela | Gols e jogos sem sofrer gols por clube, datas e oito resultados mais recentes após ordenar o histórico. |
| 33. Barra cronológica interativa dos acontecimentos | 7,70 | 8,80 | +1,10 | Validar a tela | Controle por minuto e atalhos para gols, chutes, cartões e ajustes. Seleciona o relato sem interferir na partida. |
| 34. Melhorar animações de comemoração e reação da torcida | 8,60 | 9,00 | +0,40 | Validar a tela | Confetes e ondas na arquibancada seguem a progressão do gol. Desenho exercitado em contexto de teste, sem inspeção visual. |
| 35. Redesenhar os menus que permanecem abaixo de 9,0 | 8,50 | 8,70 | +0,20 | Parcial | Navegação, filtros, foco, listas e painéis de gestão da Copa, Liga e TV receberam estilos comuns. Não houve redesenho individual de todas as telas. |

## Copa Tera

| Tela | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Início | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) |
| Campeonato | 9,10 → 9,10 (0,00) | 9,10 → 9,10 (0,00) | 9,20 → 9,20 (0,00) |
| Criar campeonato | 8,70 → 8,70 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) |
| Amistoso | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Ao Vivo | 9,30 → 9,30 (0,00) | 9,10 → 9,10 (0,00) | 9,40 → 9,60 (+0,20) |
| Apresentação | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,10 → 9,10 (0,00) |
| Fim de jogo | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,30 → 9,40 (+0,10) |
| Replay | 9,30 → 9,30 (0,00) | 9,50 → 9,50 (0,00) | 9,50 → 9,70 (+0,20) |
| Jogadores | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Carta do atleta | 9,30 → 9,30 (0,00) | 9,00 → 9,00 (0,00) | 9,20 → 9,20 (0,00) |
| Times e identidade | 9,10 → 9,10 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Tática | 9,20 → 9,20 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) |
| Editar elenco | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Mercado | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) |
| Histórico | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,15 (+0,15) |
| Almanaque | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 9,00 (+0,10) |
| Impacto e Dados | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,10 (+0,10) |
| Imprensa | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) |
| Hall da Fama | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,10 → 9,10 (0,00) |
| Artilharia e Elencos | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) |
| Clubes e campinho | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,70 → 8,70 (0,00) |
| Inscrições | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) |
| Configurações | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Estúdio da TV | 9,20 → 9,20 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) |
| Cerimônia | 9,40 → 9,40 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) |

## Liga Tera

| Tela | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Campeonato | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,70 → 8,70 (0,00) |
| Tabela | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Rodadas | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Notas do jogo | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) |
| Amistoso | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Ao Vivo | 9,10 → 9,10 (0,00) | 8,90 → 8,90 (0,00) | 9,20 → 9,40 (+0,20) |
| Jogadores | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) |
| Times | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Mercado | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) |
| Histórico | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 9,05 (+0,15) |
| Almanaque | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,90 (+0,10) |
| Impacto e Dados | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,90 → 9,00 (+0,10) |
| Imprensa | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) | 8,80 → 8,80 (0,00) |
| Hall da Fama | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) |
| Artilharia e Elencos | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,80 → 8,80 (0,00) |

## Tera TV

| Tela | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Convite e nick | 9,10 → 9,10 (0,00) | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) |
| Espera | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 8,80 → 8,80 (0,00) |
| Apresentação | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,10 → 9,10 (0,00) |
| Transmissão | 9,30 → 9,30 (0,00) | 9,20 → 9,20 (0,00) | 9,50 → 9,55 (+0,05) |
| Chat | 9,10 → 9,10 (0,00) | 9,00 → 9,00 (0,00) | 9,30 → 9,30 (0,00) |
| Chaveamento | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Estatísticas | 9,20 → 9,20 (0,00) | 9,10 → 9,10 (0,00) | 9,30 → 9,30 (0,00) |
| Jogadores | 8,80 → 8,80 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) |
| Súmula e estatísticas | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Súmula e acontecimentos | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) | 9,00 → 9,00 (0,00) |
| Súmula e notas | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) | 9,00 → 9,00 (0,00) |
| Artilharia | 8,80 → 8,80 (0,00) | 9,00 → 9,00 (0,00) | 8,90 → 8,90 (0,00) |
| Apostas | 8,80 → 8,80 (0,00) | 8,70 → 8,70 (0,00) | 8,80 → 8,80 (0,00) |
| Encerramento | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) | 8,90 → 8,90 (0,00) |
| Final e taça | 9,50 → 9,50 (0,00) | 9,10 → 9,10 (0,00) | 9,40 → 9,40 (0,00) |

## Inteligência artificial

| Critério | Antes → depois (Δ) | Justificativa |
|---|---:|---|
| Escolha de passe | 9,50 → 9,65 (+0,15) | Visão e reavaliação antes da entrega. |
| Memória dos duelos | 9,30 → 9,30 (0,00) | Sem nova mudança na memória. |
| Recuperação do goleiro | 9,20 → 9,45 (+0,25) | O tempo de recuperação reflete a defesa. |
| Segunda bola | 9,40 → 9,40 (0,00) | Rebotes mantiveram a regra anterior. |
| Inércia | 8,90 → 8,80 (-0,10) | Picos e frequência variam por amostra. |
| Corrida falsa | 9,20 → 9,20 (0,00) | Sem nova rotina de finta sem bola. |
| Domínio de bola | 9,20 → 9,35 (+0,15) | Giro e pressão dificultam o controle. |
| Orientação corporal | 8,90 → 9,30 (+0,40) | Movimentos de cabeça e pés entram no radar. |
| Decisão defensiva | 9,30 → 9,55 (+0,25) | Cobertura, leitura da linha e cautela após cartão. |
| Cara a cara | 9,10 → 9,25 (+0,15) | Verificação de visão e posição do parceiro livre. |
| Personalidade dos técnicos | 9,30 → 9,45 (+0,15) | O técnico identifica o adversário mais perigoso. |
| Contato físico | 9,00 → 9,00 (0,00) | Mantidos os limites dos contatos. |
| Dribles | 9,50 → 9,60 (+0,10) | Novo bote na saída do corte. |
| Interceptações | 9,30 → 9,55 (+0,25) | Extensão em bolas rasteiras. |
| Construção coletiva | 9,40 → 9,55 (+0,15) | Entrosamento, vantagem local e apoio ao lateral. |
| Bloqueios | 9,30 → 9,30 (0,00) | Mantido o cálculo de bloqueio. |
| Bola aérea | 9,30 → 9,35 (+0,05) | O vento altera a trajetória, mas a disputa ainda usa previsões. |
| Bolas paradas | 9,30 → 9,30 (0,00) | Sem nova rotina de cobrança. |
| Torcida e pressão | 9,20 → 9,30 (+0,10) | A arquibancada reage ao gol. |
| Equilíbrio da Liga | 9,00 → 9,10 (+0,10) | A diferença de 27 ainda fica abaixo da referência de vitórias do favorito. |
| Adaptação coletiva | 9,30 → 9,55 (+0,25) | Marcação prioritária e pressão em grupo. |

## Verificação e reprodução

O teste isolado conferiu cones de visão, simetria e pressão no xG, exclusão de cortes, limites da análise ao vivo e preservação de dados no replay. O JSX foi analisado com Babel. Um teste em memória executou os componentes de mapa e o desenho do campo com objetos simulados. Não houve build Vite, inspeção em Chromium nem validação de dois espectadores nesta rodada. O executável local do Chromium estava ausente. Os mapas ficam no painel do organizador. A TV recebe a passada e o tipo de defesa.

```sh
node scripts/reading-test.mjs
node scripts/radar-regression.mjs 0 16 72291 true live
node scripts/radar-regression.mjs 0 16 72291 true
node scripts/radar-regression.mjs 0 10 182026 true live
node scripts/balance.mjs 5000 27
```

## Próximas prioridades

1. Reproduzir a sequência de sobras do jogo de índice 1, fase 362, e reduzir os picos sem remover a pausa de contato.
2. Medir o desarme durante todo o percurso da bola e usar a altura do chute no instante da defesa. Separar a colisão de cada pé da animação.
3. Comparar as telas em 360, 768 e 1.366 pixels, conferir históricos antigos e confirmar a sincronização da TV com duas redes.

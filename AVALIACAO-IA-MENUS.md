# Copa Tera, Liga Tera e Tera TV | Revisão de PC de 18/12/2026

| Área | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,92 | 8,93 | 8,94 |
| Liga Tera | 8,75 | 8,81 | 8,75 |
| Tera TV | 9,01 | 9,01 | 9,04 |
| Motor de jogo | — | — | 8,97 |

Notas de produto de 0 a 10. Visual considera legibilidade e hierarquia. Responsividade mede aproveitamento da tela e acesso aos controles no PC. Geral considera estabilidade e facilidade de uso. Cada tela pesa igualmente dentro do produto. Mantive as notas anteriores onde a revisão não indicou mudança. O motor passou de 17 para 21 critérios. A média nova não é diretamente comparável à [avaliação anterior](https://github.com/Bnpm1/copa-tera/blob/7b06cbac680701a6428816db0c9ea68a9db46fba/AVALIACAO-IA-MENUS.md).

## Verificação de 18/12

- **Ao Vivo** calculado pelo navegador em janelas de um evento, com quatro fases. O próximo evento começa a ser preparado nas duas últimas fases do atual. O replay preserva os resultados. A IA usa regras, atributos e memória da partida.
- **16 partidas progressivas** com 1.517 eventos, 6.140 fases, 133 contatos físicos confirmados, 312 interceptações, 16 tabelas e 16 triangulações. Em 323 sobras o ataque ganhou 128 e o favorito inicial perdeu 9 vezes. Houve 98 lances com reação ao drible, 8 desarmes durante a sequência, 13 domínios ruins e 13 reencontros em duelos. O atraso de recuperação do goleiro estava ativo em 17 eventos de ataque, que incluem jogadas sem chute.
- **16 partidas com cálculo completo** com 6.188 fases, 335 segundas bolas e 15 trocas de favorito. As amostras de estresse incluem diferenças extremas de OVR e não são confrontos pareados.
- **Movimento** em 1× e 60 quadros por segundo. No progressivo, o maior deslocamento por quadro passou de 9,41 para 7,95 unidades do campo. Houve 52.311 deslocamentos acima de três unidades, ante 60.352 no teste anterior. No motor completo, o pico foi 4,64 e houve 10.671 deslocamentos acima de três. As sequências e as quantidades de lances mudaram. Os valores são descritivos e não medem aceleração física diretamente. O relógio fechou em 180 segundos regulamentares em todos os jogos.
- **Replay da partida** com clique na camisa, seleção por lista e controle quadro a quadro. Clique no espaço vazio para tirar o destaque. A seleção usa as posições desenhadas, inclusive após a inversão do campo.
- **Tera TV** com ajuste local do atraso de reprodução a partir dos intervalos entre imagens. Em 925 amostras locais a 1366 × 768, do envio pelo WebSocket ao desenho interpolado, a mediana foi de 12,0 ms e o p95 de 24,8 ms. A rodada anterior marcou 17,5 e 30,2 ms. A medição não inclui a atualização física da tela. Não mede a ida e volta do ping nem confirma o desempenho no Render ou na rede dos espectadores.
- **PC** com 52 telas ou estados distintos em 1024, 1280, 1366, 1440 e 1920 pixels de largura. O teste não sinalizou rolagem horizontal da página ou controles cortados. A avaliação de 55 áreas inclui estados agrupados e revisão do código. Testes de servidor, dois espectadores, entrada tardia, pausa, chat, reconexão e isolamento da Liga concluídos.
- **Reprodução** com `node scripts/radar-regression.mjs 0 16 72291 true live` e o mesmo comando sem `live`. O teste de equilíbrio usa `node scripts/balance.mjs 1000 0 5 10 15 20 25 35`.

## Liga em lote

Mil jogos por faixa, base 55, esquema 4-3-3 com mando alternado. O time B recebe o acréscimo de OVR. Em igualdade, os nomes A e B apenas identificam as equipes.

| Diferença de OVR | Vitórias A | Empates | Vitórias B | Gols por jogo de A | Gols por jogo de B |
|---:|---:|---:|---:|---:|---:|
| 0 | 356 | 298 | 346 | 1,039 | 1,029 |
| 5 | 297 | 301 | 402 | 0,939 | 1,124 |
| 10 | 238 | 305 | 457 | 0,873 | 1,346 |
| 15 | 173 | 248 | 579 | 0,747 | 1,608 |
| 20 | 112 | 218 | 670 | 0,587 | 1,863 |
| 25 | 62 | 182 | 756 | 0,532 | 2,373 |
| 35 | 33 | 96 | 871 | 0,460 | 3,045 |

A primeira rodada de 7.000 partidas mostrou 3,182 gols do favorito em +35. Reduzi a geração de oportunidades acima de 20 pontos de diferença e repeti as 7.000 partidas. A tabela mostra a segunda rodada. Uma semente por rodada limita a conclusão. A calibração ainda precisa de confrontos idênticos nos dois modos.

## Próximas prioridades

1. Reavaliar a linha de passe antes de cada toque intermediário e observar a direção do tronco na recepção.
2. Fazer o marcador aprender o lado preferido do drible e responder às corridas falsas pelo espaço disponível.
3. Medir a recuperação do goleiro em segundos e acompanhar a bola em movimento até o rebote.
4. Exibir a estratégia do técnico, o motivo de cada mudança e o efeito na criação de chances.
5. Comparar a TV sob perda de pacotes e oscilações nos computadores reais.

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
| Replay | 9,20 | 9,40 | 9,40 | Manter o destaque ao retomar do quadro escolhido. |
| Jogadores | 8,70 | 8,90 | 8,80 | Fixar a comparação na troca de página. |
| Carta do atleta | 9,20 | 9,00 | 9,10 | Explicar a vantagem do pé dominante. |
| Times e identidade | 8,80 | 8,80 | 8,70 | Mostrar uniforme e escudo juntos. |
| Tática | 8,80 | 8,70 | 8,70 | Comparar o desenho antes e depois de uma alteração. |
| Editar elenco | 8,80 | 8,80 | 8,90 | Marcar cada atributo alterado antes de salvar. |
| Mercado | 8,70 | 8,80 | 8,70 | Explicar a mudança de força por setor. |
| Histórico | 8,80 | 8,80 | 8,90 | Filtrar as partidas com replay salvo. |
| Almanaque | 8,90 | 8,90 | 8,90 | Adicionar o momento em que cada recorde foi batido. |
| Impacto e Dados | 9,00 | 8,90 | 8,90 | Mostrar o vice-líder e a diferença para o primeiro. |
| Imprensa | 9,00 | 9,00 | 8,90 | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 | 9,00 | 9,10 | Marcar edições com registros incompletos. |
| Artilharia e Elencos | 8,60 | 8,80 | 8,70 | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 | 8,80 | 8,70 | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,60 | 8,80 | 8,70 | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 | 8,70 | 8,50 | Exibir a data do último backup. |
| Estúdio da TV | 9,20 | 9,00 | 9,30 | Comparar trajetos e sinalizar perdas por perfil. |
| Cerimônia | 9,40 | 9,00 | 9,30 | Mostrar nomes e números ao pausar o replay. |
| **Média** | 8,92 | 8,93 | 8,94 | 25 telas e estados |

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
| Mercado | 8,60 | 8,70 | 8,60 | Comparar o impacto na tabela de forças. |
| Histórico | 8,70 | 8,70 | 8,70 | Distinguir lances com animação e registros das simulações em lote. |
| Almanaque | 8,80 | 8,90 | 8,80 | Alternar recordes gerais e da série. |
| Impacto e Dados | 8,90 | 8,80 | 8,80 | Comparar tendências por divisão. |
| Imprensa | 8,90 | 8,80 | 8,80 | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 | 8,90 | 8,80 | Filtrar por série. |
| Artilharia e Elencos | 8,50 | 8,70 | 8,60 | Distinguir visualmente a divisão de cada líder. |
| **Média** | 8,75 | 8,81 | 8,75 | 15 telas e estados |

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

| Componente | Nota | O que mudou e o que melhorar |
|---|---:|---|
| Decisão por lance | 9,10 | O Ao Vivo solicita uma ação por vez. Cada ação ainda reúne quatro fases e pode incluir vários passes. Reavaliar também a escolha do receptor entre os toques. |
| Segunda bola | 9,30 | Até duas leituras durante a corrida, com posição, velocidade, reação e força. Acrescentar disputa contra uma bola ainda rolando. |
| Inércia | 8,50 | Arranque e frenagem limitados. A reprodução redistribui o tempo pela distância. Ainda há acelerações nos lances longos. |
| Reação às fintas | 9,20 | O marcador pode tomar a bola ou forçar um corte diferente entre movimentos. Diferenciar o bote e a contenção. |
| Recuperação do goleiro | 8,80 | A ação anterior, a reação e o tempo decorrido reduzem temporariamente o alcance efetivo e a leitura. Modelar a volta à posição em segundos e animar o apoio no chão. |
| Primeiro toque | 8,70 | No passe final em jogo aberto, velocidade, técnica e pressão podem soltar a bola. Estender o domínio aos passes de construção e às bolas altas. |
| Orientação corporal | 8,60 | O deslocamento recente orienta escolhas, erros de passe e duelos. Falta separar direção do olhar e rotação do tronco. |
| Memória de adversários | 8,70 | Cada defensor registra duelos com cada driblador na partida. Ampliar para preferência de lado e tipo de finta. |
| Corridas falsas | 8,70 | O atacante se aproxima e muda de direção, com resposta da marcação. Substituir o gatilho periódico pela leitura do espaço livre. |
| Torcida e pressão | 9,10 | Gols, defesas e chances alteram a pressão e a segurança, com efeito decrescente. Considerar a lotação do estádio. |
| Contato físico | 8,80 | Jogadores sem prioridade desviam de adversários próximos. As disputas com contato obrigatório têm exceções. Incluir massa e equilíbrio na recuperação. |
| Equilíbrio da Liga | 9,00 | Os confrontos em lote têm ajuste de criação acima de 20 pontos de diferença. Repetir com elencos reais, outros esquemas e diferentes sementes. |
| Treinadores e clubes | 8,60 | Nome do técnico e identificador do clube geram tendências estáveis de risco, amplitude e pressão. Tornar os perfis editáveis e visíveis. |
| Construção coletiva | 9,20 | Tabelas e triangulações passam por intermediários sujeitos a interceptação. Medir a taxa de conclusão por formação. |
| Bloqueios | 9,20 | A trajetória da bola pode cruzar a defesa em chutes e cabeceios. Ajustar a posição da perna e do tronco. |
| Bola aérea | 9,10 | Altura, efeito e impulsão participam da disputa. Reavaliar o salto durante o voo. |
| Finalização | 9,00 | A recuperação do goleiro afeta a qualidade da chance. Aprimorar o passe para o atacante livre diante do goleiro. |
| Bolas paradas | 9,10 | O cobrador do escanteio considera proximidade e técnica. Medir o tempo de reorganização na área. |
| Marcação | 9,20 | A defesa cobre inversões e acompanha deslocamentos de engano. Medir quando duas trocas deixam alguém livre. |
| Interceptações | 9,30 | Cortes durante a construção podem mudar a posse e gerar disputa. Medir quantas opções de passe a pressão realmente elimina. |
| Adaptação coletiva | 9,20 | Padrões recentes, desvantagem numérica e postura influenciam o plano. Testar viradas de estratégia depois do intervalo. |
| **Média** | 8,97 | 21 critérios com pesos iguais. |

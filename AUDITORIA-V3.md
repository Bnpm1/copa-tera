# Fases 5, 6 e 7 do plano original

Esta revisão segue a numeração do plano original. Os registros históricos mais abaixo chamam a primeira entrega de personalidade e física de fases 3 e 4.

## 5. Personalidade

A ficha explica a preferência de cada estilo. Os fundamentos atuais definem o estilo na posição, por isso a evolução dos atributos pode mudar o perfil sem trocar o traço de carreira. O finalizador oportunista persegue sobras perto da meta mesmo quando outro colega está mais próximo. O pivô protege a bola de costas ou em baixa velocidade. O armador procura mais passes para trás na área. Permanecem as preferências de dribladores, especialistas de longe e goleiros líberos.

## 6. Física e fluidez

Os desarmes com contato transferem impulso na direção da colisão levando em conta o porte dos jogadores. Acima de 6 m/s de aproximação, a bola sobra e os dois envolvidos precisam recuperar o equilíbrio. Há efeito invertido em colocadas de jogadores com curva alta, queda tardia em chutes potentes de longe e escolha de quem chega mais perto do gol para o cruzamento rasteiro de volta. O domínio orientado continua usando espaço, reação e drible.

## 7. Transmissão

O estúdio e a TV compartilham as poses de chute, cinco movimentos de defesa, reações às chances perdidas, três variantes de comemoração por nome e a ondulação da rede. Chutes para fora e bolas na trave não acionam a rede nas cenas identificadas. A defesa na ponta dos dedos exige velocidade, deslocamento lateral e extensão perto do limite. O aviso identifica o goleiro. A primeira defesaça acrescenta um replay com aproximação de quatro segundos a 1×. O filtro de defesaças reúne os lances marcados nas novas partidas. O tempo regulamentar de movimento permanece inalterado.

## Comparação com d95cdd3

Os comandos `node lab/audit-closing.mjs 300` e `node lab/audit-physics.mjs 300` repetem os mesmos 300 confrontos sintéticos. A taxa de defesas usa a soma de defesas e gols como denominador, incluindo gols contra.

| Métrica | Antes | Depois |
|---|---:|---:|
| Gols por jogo | 3,47 | 3,68 |
| Chutes por jogo | 25,04 | 25,03 |
| Chutes de longe | 817 | 834 |
| Cruzamentos rasteiros | 48 | 66 |
| Taxa de defesas | 75,17% | 73,96% |
| Perdas na saída | 14,61% | 14,24% |
| Diferença de pelo menos dez chutes | 40 | 50 |
| Empatados aos 75 sem novo chute | 0 de 76 | 1 de 64 |

A média de gols e a quantidade de jogos com grande diferença de chutes aumentaram. Vale observar esses dois indicadores nos elencos reais. A comparação cobre o conjunto das mudanças e não isola o efeito de cada decisão.

# Ajuste de goleiros e saída de bola

O goleiro antecipa menos o canto do chute. Acima de 15 m/s, a velocidade da bola reduz gradualmente a parte do alcance lateral que passa de 60 cm. A redução nessa parte chega a 24% a partir de 25 m/s. O ajuste de velocidade preserva a cobertura central disponível e mantém as diferenças de reflexo, altura e impulsão.

Nos primeiros 35 m, o jogador considera o movimento dos adversários ao longo da linha de passe, com previsão limitada a 0,65 s. Ele dá preferência a quem tem espaço para dominar, desconta o risco dos passes longos e tenta soltar a bola mais cedo se houver pressão a menos de 5 m.

## Comparação com afe8cce

Os mesmos 300 jogos sintéticos de `node lab/audit-closing.mjs 300` foram usados nas duas versões. A taxa de defesas divide as defesas pela soma de defesas e gols, incluindo gols contra. A perda na saída ocorre quando o adversário assume a posse nos primeiros 35 m antes de a equipe sair dessa região com controle da bola. Pausas encerram a medição.

| Métrica | Antes | Depois |
|---|---:|---:|
| Taxa de defesas | 79,67% | 75,17% |
| Defesas | 3.546 | 3.148 |
| Perdas na saída | 2.707 de 16.222 | 2.293 de 15.696 |
| Taxa de perdas na saída | 16,69% | 14,61% |
| Gols por jogo | 3,02 | 3,47 |
| Chutes por jogo | 26,09 | 25,04 |
| Chutes classificados como “de longe” | 820 | 817 |
| Jogos sem gols | 9 | 9 |
| Jogos com diferença de pelo menos dez chutes | 46 | 40 |

As duas taxas caíram. O volume de passes completos subiu de 82.016 para 85.178 e houve cerca de um chute a menos por jogo. Convém acompanhar a circulação na defesa e a média de gols com os elencos reais. Os resultados anteriores abaixo documentam a evolução do motor.

# Fases 3 e 4 — estilos, bola e goleiros

O traço de carreira permanece ligado ao jogador. O estilo combina esse traço, os fundamentos, a altura e a posição. A ficha mostra o estilo na posição de origem. O motor usa a posição escalada e recalcula o estilo em mudanças de formação no intervalo. As preferências alteram decisões com e sem bola, sem garantir o resultado de cada lance.

Finalizadores priorizam a conclusão. Especialistas de longe arriscam de uma distância maior quando há espaço. Armadores, dribladores e cruzadores dão mais peso à sua especialidade. Pivôs oferecem apoio de costas para o gol, marcadores antecipam a pressão e zagueiros construtores procuram passes progressivos. Goleiros líberos podem antecipar lançamentos mais longe da meta.

A bola ganha curva nos chutes colocados e de longe. Há domínio orientado, cruzamento rasteiro para quem chega atrás e rebote com altura e perda de velocidade. A visão encoberta atrasa a reação do goleiro. O alcance depende também da velocidade de deslocamento. Potência, altura, extensão da defesa, cansaço e habilidade de encaixe influenciam as sobras. Após espalmar, o goleiro precisa esperar três passos da simulação para tentar recuperar a bola. Na defesa em dois tempos são dois passos.

## Comparação com 55f1f5f

Rode `node lab/audit-physics.mjs 300` e `node lab/audit-closing.mjs 300` nas duas versões, copiando o primeiro script desta revisão para a anterior. Os 300 confrontos sintéticos usam as mesmas sementes. Uma mudança de decisão pode alterar todos os lances seguintes. A amostra mede o conjunto das alterações e não prevê o resultado de uma edição real.

| Métrica | Fases 1 e 2 | Fases 3 e 4 |
|---|---:|---:|
| Chutes por partida | 27,77 | 26,09 |
| Gols por partida | 3,37 | 3,02 |
| Finalizações classificadas como “de longe” | 689 | 820 |
| Partidas com diferença de dez ou mais chutes | 61 | 46 |
| Empatados aos 75 sem novo chute | 0 de 68 | 0 de 78 |
| Perdas na saída | 15,02% | 16,69% |
| Defesas | 3.842 | 3.546 |
| Espalmadas | 395 | 459 |
| Recuperações por outro jogador após espalmada | 0 | 257 |
| Dessas recuperações, pelo ataque | 0 | 138 |
| Cruzamentos rasteiros identificados | 0 | 48 |

A recuperação precisa ser o evento seguinte à espalmada e ocorrer em até 20 passos da simulação. Ela não implica chute nem gol. O teste também verifica coordenadas finitas, altura não negativa e concordância entre gols registrados e placar.

Houve mais chutes de longe e menos jogos com grande diferença de finalizações. O total de chutes e a média de gols caíram. As defesas por partida diminuíram, mas a proporção de defesas entre defesas e gols subiu de 79,2% para 79,7%. Essa aproximação inclui gols contra. A amostra não demonstra que ficou mais fácil marcar. Vale acompanhar as perdas na saída e separar defesas por distância e ângulo na próxima avaliação.

# Fases 1 e 2 — ataque, saída de bola e pressão

O recuo de quem vence continua aos 75 minutos. Com empate, a circulação cautelosa agora exige risco baixo, pouca pressão, corredor fechado e recuperação recente. Na Liga, da rodada 29 à 38, a classificação anterior à rodada ajusta o risco gradualmente conforme a distância em pontos para título, acesso e queda. Esse ajuste só atua nos 15 minutos finais com empate em jogos que admitem empate. A lógica de movimentação vale também para o mata-mata.

O ponta pode cortar para dentro conforme drible, cruzamento e espaço. O atacante do lado oposto faz a diagonal e um meia pode entrar na área quando a jogada abre pelos lados. Na saída pressionada, o meio aproxima, laterais abrem e o portador compara o espaço na recepção e a segurança do passe, inclusive longo. Na recuperação defensiva, o segundo marcador pode fechar a linha central enquanto o mais próximo pressiona.

## Comparação com 8bf9e42

Rode o mesmo script desta revisão em ambos os checkouts com `node lab/audit-closing.mjs 300`. Os confrontos sintéticos usam as mesmas sementes e não recebem classificação de Liga. A classificação foi testada separadamente. Os grupos empatados aos 75 não são idênticos porque a movimentação mudou desde o início.

| Métrica | Antes | Fases 1 e 2 |
|---|---:|---:|
| Empatados aos 75 sem outro chute | 39 de 69 | 0 de 68 |
| Perdas na saída | 2.606 de 15.593 | 2.373 de 15.795 |
| Chutes por jogo | 25,27 | 27,77 |
| Gols por jogo | 3,31 | 3,37 |
| Jogos com diferença de pelo menos dez chutes | 59 | 61 |

A saída começa quando uma posse nova é observada nos primeiros 35 m. Conta como perda se o rival assume o controle nessa região antes de a equipe avançar com a bola dominada. Pausas interrompem a medição. A frequência de grandes diferenças de chutes não melhorou. O próximo teste deve separar recuperações de primeira bola, segundas bolas e saídas de tiro de meta por formação.

# Auditoria da Copa Tera V3

## Revisão anterior — recuo aos 75 minutos

O líder volta a reduzir o risco em 0,32 a partir dos 75 minutos, inclusive nos acréscimos. Com empate o ajuste é zero. O time atrás sobe 0,32. O segundo tempo da prorrogação também usa essa janela. Proteger na bandeirinha continua restrito aos últimos três minutos com vantagem mínima, e o goleiro só sobe nos últimos dois quando falta um gol para empatar.

Comparei 300 partidas sem mata-mata por versão contra o commit 6075d2b, com as mesmas sementes. Todos os placares coincidiram aos 75 minutos. Para repetir, use o mesmo arquivo lab/audit-closing.mjs nos dois checkouts e rode `node lab/audit-closing.mjs 300`. O minuto 75 desconta os acréscimos do primeiro tempo. As tentativas incluem bloqueios e bolas na trave.

| Indicador | Recuo de 3 min | Recuo de 15 min |
|---|---:|---:|
| Gols por jogo | 3,28 | 3,31 |
| Finalizações por jogo | 25,29 | 25,27 |
| Vantagem mínima aos 75 convertida em vitória | 81/104 | 81/104 |
| Chutes do líder inicial nos 104 jogos após os 75 | 177 | 191 |
| Jogos com diferença de pelo menos 10 chutes | 61 | 59 |

O recuo muda a iniciativa e a posição de apoio. Não garante menos chutes nem mais vitórias. Os totais não demonstram equivalência estatística.

### Prioridades para a próxima revisão

1. **Decisão com empate.** Em 69 jogos empatados aos 75, 39 não tiveram mais chutes. A lógica de circulação com empate começa aos 74 em jogos sem mata-mata e pode continuar até o fim. Em uma cópia experimental, acrescentei a condição `tick-clock.start<30*60` à variável `recycle` de lab/continuous.mjs e repeti essas 69 sementes. Os placares aos 75 se mantiveram. As finalizações restantes subiram de 49 para 285 e os empates finais caíram de 61 para 50. Nenhuma partida ficou sem chute nesse trecho. A experiência não está ativada. Recomendo limitar a circulação a algumas trocas e reavaliar a progressão se houver espaço, considerando se o empate serve para cada equipe. Validar separadamente em mata-mata, onde essa condição já não opera.
2. **Saída sob pressão.** A diferença de pelo menos dez finalizações apareceu em 16 de 150 jogos de equipes equivalentes e 43 de 150 com os onze atletas de um time reforçados. Medir onde a equipe perde a bola e testar um volante se aproximando para receber. Não forçar igualdade de chances.
3. **Finalização de longe.** Houve 31 gols em 577 tentativas marcadas como de longe (5,4%). Separar chute livre, pressionado e bloqueado antes de alterar o alcance dos goleiros. Esse recorte por estilo é diferente do critério de 22 metros da auditoria anterior.
4. **Cruzamentos.** Registrar o desfecho de cada bola levantada, incluindo corte, disputa perdida, sobra e voleio. Os totais de cruzamentos e cabeçadas não permitem calcular sozinhos a eficácia da jogada.

## Auditoria anterior — versão com recuo de três minutos

Comparei o commit 9d2497f com esta revisão em 280 confrontos sintéticos por versão. Usei 120 sementes para calibrar e outras 160 para conferir o resultado. A série alterna elencos de base e elencos com um jogador ou setor reforçado. Os números descrevem essa amostra e não reproduzem uma partida específica da edição 14.

| Indicador | Antes | Revisão |
|---|---:|---:|
| Finalizações por partida | 24,65 | 25,46 |
| Chutes iniciados a pelo menos 22 m do centro do gol | 0,47 | 1,89 |
| Passes completos | 290,94 | 262,66 |
| Defesas dos goleiros | 12,96 | 11,53 |
| Gols | 3,12 | 3,28 |
| Diferença média de finalizações | 6,30 | 5,83 |
| Partidas com diferença de ao menos 10 chutes | 68 | 58 |
| Partidas com diferença de ao menos 17 chutes | 9 | 4 |
| Maior aura contínua de um jogador, em tempo simulado | 28min22s | 3min |

**Retração após o gol.** A V3 original reduzia a iniciativa do líder nos últimos 15 minutos do segundo tempo. A amostra não confirma recuo imediato generalizado. Na versão original quem liderava somava 8,23 chutes por jogo contra 7,09 de quem perdia, contando apenas momentos de vantagem. Agora o recuo é menor e fica restrito aos três minutos finais. Um centroavante oferece saída quando o time está pressionado. A formação, o nível e o plano tático continuam relevantes.

**Limite observado.** A semente copa-compare-v3-9 teve 26 a 0 em finalizações e dois gols. Nessa partida o primeiro time tem os onze reforçados. Ainda pode haver domínio extremo. A intervenção seguinte mais útil é medir perdas logo após a saída do goleiro e tempo para atravessar o meio por formação em elencos reais. Não há cotas de finalizações nem gol garantido para compensar o placar.

**Decisão e goleiros.** A bonificação de tabelas perto da área diminuiu. Meias e atacantes avaliam um chute mais longo com espaço, corredor livre e habilidade para isso. O goleiro acompanhava a projeção exata da trajetória e renovava a aura em toda defesa. Agora antecipa só parte do deslocamento, com alcance menor e bônus reservado a defesas mais difíceis. A dispersão dos arremates longos aumentou. O indicador de 22 m usa a origem do chute, sem recontar desvios. A categoria outside do motor também inclui tentativas junto à linha da área.

**Cruzamentos.** Antes, um atleta a 2,6 m podia ganhar a disputa aérea e a sobra era entregue ao mais próximo após 18 passos. Agora a disputa exige proximidade, o cruzamento perdido desce e quica, e o jogador precisa alcançar a sobra. Reinícios distantes usam corte de câmera em ambos os eixos. O teste acompanha a distância percorrida pela bola até o domínio.

**Aura e avisos.** A duração de seis minutos podia ser renovada indefinidamente. O novo bônus dura três minutos simulados, com quatro de descanso por atleta. A V3 atualizava os atributos sem emitir a ativação para o painel animado. Agora estúdio e TV recebem a ativação, com identificação por lance para separar avisos no mesmo minuto. Há avisos de chute para fora, trave, defesa, impedimento e gol anulado. Gols mantêm prioridade.

**Relógio.** A reprodução original reservava 70 ms por passo e acrescentava pausas por fase. A velocidade rotulada como 2× era 1,82×. Agora cada minuto tem 2.000 ms de movimento a 1×, repartidos entre os lances. Os 90 minutos somam 180 s a 1× ou 90 s a 2×. Nas primeiras quatro sementes, incluindo os acréscimos, o orçamento de movimento médio passou de 401,13 s a 185,50 s. Intervalo, replay, comemoração, pausa manual, prorrogação e eventuais atrasos do navegador ficam fora desse orçamento. A duração medida é a soma dos quadros, não um cronômetro de transmissão em produção.

## Retratos

As grafias Luka Podrić, Luka Podríc e Luka Podric encontram a mesma carta 10-4. Os 143 registros do catálogo apontam para imagens locais. Foram decodificados os 154 arquivos WebP da pasta de cartas do build. Dois caminhos podiam deixar o retrato desatualizado ou em branco. A atualização de identidade do elenco congelado ignorava a foto. Na TV uma URL enviada que falhasse ocultava a arte original. Agora a atualização confere clube, ID e nome normalizado, preservando os atributos e a escalação. A imagem local fica sob a remota. A causa exata do incidente do Luka depende do registro oficial e da resposta da imagem naquele momento, indisponíveis nesta revisão.

## Como reproduzir

Use Node 24, npm ci e npm ci --prefix tv. Execute os comandos abaixo na nova versão. Para comparar com a base, copie apenas lab/audit-tempo.mjs para o checkout antigo e repita os dois primeiros comandos. Cada linha representa uma partida. O campo peak usa segundos simulados. A duração só é coletada nas quatro primeiras partidas da série inicial.

```sh
node lab/audit-tempo.mjs 120
node lab/audit-tempo.mjs 160 audit-holdout-
node --test lab/*.test.mjs src/*.test.js
npm test --prefix tv
node scripts/tv-playback.mjs
```

O ensaio em Chromium valida o canal local, os dois avisos, a troca para WebSocket, tela cheia, miniplayer e replay. O endereço de configuração do Render devolveu HTTP 404 neste ambiente. A compilação usou os campos públicos do Firebase da versão anterior pelo script pages-login.mjs. O teste final em produção deve conferir a foto enviada, o tempo real no aparelho do organizador e a sincronia de um espectador remoto após atualizar tanto o site quanto a TV separada.

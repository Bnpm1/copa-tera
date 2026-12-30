# Laboratório de decisões individuais

Controle em bec3987. O adaptador executa o simulador e o planejador ao vivo extraídos de src/App.jsx. Se as funções mudarem de lugar, revisar os recortes em current.mjs. O motor em continuous.mjs alimenta as partidas oficiais e usa as posições e os atributos do TeraClub. Cada jogador reavalia sua intenção em um relógio próprio. Um passo físico equivale a 100 ms, com 5.400 passos nos 90 minutos regulamentares, mais as paralisações compensadas. O tempo de jogo é comprimido. A comparação usa v1.mjs, versão congelada de 60c7918, e continuous.mjs, versão ajustada. Os resultados do motor oficial em current.jsonl são históricos e ficam fora deste relatório.

## Reproduzir na raiz do projeto com dependências instaladas

```sh
node lab/verify.mjs
node --test lab/*.test.mjs src/*.test.js
node lab/friendly-test.mjs --live
node lab/friendly-test.mjs
node lab/run.mjs v1 > lab/results/v1.jsonl
node lab/run.mjs continuous > lab/results/continuous.jsonl
node lab/live-test.mjs
node lab/holdout.mjs
node lab/upsets.mjs independent 1000
node lab/report.mjs
node lab/replay-test.mjs
```

Os dois comandos run substituem a amostra arquivada. Para apenas recriar comparacao.html e partidas.csv, executar somente report. O teste visual usa Playwright com Chromium em /usr/bin/chromium ou CHROME_PATH.

## Desenho

Cada motor usa os mesmos 500 pares sintéticos, numerados por floor(n/2). A linha par tem dois times de 62. A ímpar soma 15 aos atributos individuais, até 99, recalculando OVR. Em cada 100 pares varia apenas o centroavante, meia central, zagueiro, goleiro ou todo o onze do lado side. Quatro formações, mando alternado e mesma semente inicial dentro do par. As ações podem divergir e consumir a sequência de forma diferente. Não há normalização de inscrição de Copa neste ensaio de estresse.

gf e ga são gols do time e do adversário. As demais contagens são do atleta avaliado ou do onze em XI. passes são acertos, misses são erros e on conta gols e defesas. A fração de defesas usa saves / (saves + ga). Para o intervalo aproximado de 95% da diferença média, calcular a diferença ímpar menos par por função, tirar a média e somar/subtrair 1,984 vezes o desvio padrão amostral das diferenças dividido por 10. Resultados exploratórios. Os motores têm ritmos e registros de ações diferentes.

verify testa separadamente o número da carta, a evolução por jogo e o bônus de encerramento da Copa com desempenhos sintéticos. O ganho de 15 pontos do lote não representa uma temporada normal.

## V3

O passe valoriza opções no meio na construção. Os meias oferecem apoio próximo e os zagueiros guardam os corredores internos quando outro jogador sai na pressão. A força efetiva usa uma curva contínua por fundamento. O ganho de ritmo e reação é menor que o de defesa e técnica de goleiro. Não existe sorteio de resultado ou correção de placar. A aura temporária dura seis minutos simulados e multiplica por 1,25 os fundamentos efetivos da posição escalada. Reativar renova o prazo sem acumular multiplicadores. A restauração usa os valores anteriores à aura, sem arredondar ou alterar o cadastro.

- Ataque recebe ritmo, finalização, potência, pênalti e chute de longe.
- Meio recebe passe, visão, cruzamento e drible.
- Defesa recebe físico, defesa, impulsão e resistência.
- Goleiro recebe habilidade de goleiro, reflexo, salto lateral, encaixe e posicionamento.

A altura vem de heightCm, com 179 cm quando ausente. A recepção de faltas cruzadas e escanteios usa distância ao ponto de queda, altura, força, impulsão, fadiga e leitura do lance. A trajetória do chute inclui altura. O goleiro pode sair para agarrar o cruzamento ou defender a finalização. O limite de alcance depende também dos reflexos e do tempo de voo disponível.

O relatório usa os dois times. mid / controlled mede a fração de quadros com posse controlada por um meia. cluster / defending mede a fração de quadros de posse adversária em que os dois zagueiros estão a menos de cinco metros. doublePress usa o mesmo denominador e conta os dois com ordens de pressionar ou cobrir a bola. Todos os esquemas da bateria têm dois zagueiros. Quadros sem a dupla completa ficam fora dos dois últimos indicadores. Esses indicadores não determinam se um posicionamento específico foi ruim.

O script holdout compara 200 novos confrontos de onze jogadores de 77 contra onze de 62 em uma sequência independente. A saída contém derrotas, empates e vitórias do favorito. Os 1.000 cenários principais também serviram para calibração. Os resultados não estimam diretamente probabilidades de jogos oficiais.

## Validação das zebras

O comando upsets com prefixo independent usa mil sementes próprias, 11 titulares de 77 contra 11 de 62, mando alternado e quatro formações. Cada lado absorve 29,2% da diferença entre as médias por fundamento. Isso preserva as diferenças individuais dentro da equipe, salvo nos limites dos atributos. O ajuste ocorre antes do pontapé inicial e independe do placar. Na validação histórica da V2, o time de 62 venceu 134 jogos, empatou 189 e perdeu 677. A taxa é uma medição desta amostra e varia por confronto.

## Limites de integração

A função broadcast em live.mjs recebe o transporte do organizador e um destino para pacotes. O teste passa pela máquina de estados do TeraClub e pelo codec da TV em memória. A rotina aguarda o organizador entre os tempos e usa os planos aceitos pelo servidor. O botão Testar motor V3 em Amistoso roda uma partida local, com pausa manual no intervalo. Essa partida de teste não inicia transmissão nem persiste resultados. Copa, Liga e amistosos regulares usam a V3 por meio de src/v2-match.js. A transmissão agrupa quatro fases por lance e permite vários lances no mesmo minuto. A Liga em lote dispensa a renderização. A recuperação de falhas de transporte ainda cabe ao chamador.

A arbitragem é simplificada. VAR revisa gols logo após recepções no limite de impedimento. Bolas paradas usam pausas curtas e reposicionamento simplificado. Cada período soma segundos de paralisação por motivo, incluindo VAR, comemorações, cartões e reposições. A placa arredonda a soma para o minuto mais próximo. Se uma nova pausa aumentar o total, o tempo pode crescer. Uma revisão, cobrança ou finalização pendente no instante do apito recebe mais um minuto. O intervalo manual e as pausas do organizador não entram no cálculo. O resultado guarda os totais por período em stoppages. Com knockout e extraTime, o empate aos 90 minutos leva a dois tempos de 15 minutos. Se o empate persistir, a disputa de pênaltis decide o jogo. Sem extraTime, knockout desempata diretamente por pênaltis. Os lotes usam empate permitido.

## Comparação V2 e V3

Para executar os mesmos 200 confrontos, extraia a referência da V2 e rode o observador da V3 sobre as duas versões.

```sh
base=$(mktemp -d)
git archive 97b596e lab src tv/club package.json | tar -x -C "$base"
node lab/compare-v3.mjs "$base" 200 > /tmp/v2.jsonl
node lab/compare-v3.mjs . 200 > /tmp/v3.jsonl
```

A amostra alterna 100 confrontos de 62 contra 62 e 100 de 77 contra 62. Cada par de versões recebe os mesmos elencos, formações e semente de laboratório. O lado de maior OVR alterna nos jogos desiguais. Os campos fav e dog nos jogos iguais indicam apenas o lado observado e o oponente. A V2 recebe marcações em memória para registrar a origem do gol. Dentro e fora da área contam finalizações com os pés em jogo corrido, incluindo coberturas. Cobrança direta, pênalti, cabeçada, bicicleta, voleio e gol contra formam categorias próprias. O relatório HTML tradicional continua comparando V1 e o motor atual.

A V3 decide as bolas paradas, a subida do goleiro, os cruzamentos em movimento e as finalizações sem intervenção do usuário. Os estilos são decisões e trajetórias no campo tático. O VAR verifica também o ponto de contato em lances na linha da área e expulsões diretas. O árbitro compensa até 22 segundos adicionais, proporcionais ao tempo perdido no segundo tempo e no último período da prorrogação, antes de arredondar a placa. O registro de segundos perdidos continua exato.

Para medir o equilíbrio de 77 contra 62, execute `node lab/validate-balance.mjs teste31 1000`. A saída CSV registra índice, gols do favorito, gols do adversário, amarelos sem o segundo, expulsões diretas, segundos amarelos e faltas. A amostra foi usada na calibração. A partir de 29 minutos do segundo tempo, times empatados em jogos que admitem empate podem optar por circular a bola se tiverem espaço, de acordo com o risco tático. Nenhum resultado é reservado.

`node scripts/tv-clock.mjs` compara as telas no mesmo período e informa separadamente a diferença em milissegundos na virada do relógio. `CLOCK_LOG` grava as amostras e `CLOCK_CAPTURE` define o prefixo das capturas opcionais.

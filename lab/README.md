# Laboratório de decisões individuais

Controle em bec3987. O adaptador executa o simulador e o planejador ao vivo extraídos de src/App.jsx. Se as funções mudarem de lugar, revisar os recortes em current.mjs. O protótipo em continuous.mjs é independente da aplicação e usa as posições e os atributos do TeraClub. Cada jogador reavalia sua intenção em um relógio próprio. Um passo físico equivale a 100 ms, com 5.400 passos por partida. O tempo de jogo é comprimido. O foco é bola rolando, sem arbitragem completa, VAR, expulsões ou disputa de pênaltis.

## Reproduzir na raiz do projeto com dependências instaladas

```sh
node lab/verify.mjs
node lab/run.mjs current > lab/results/current.jsonl
node lab/run.mjs continuous > lab/results/continuous.jsonl
node lab/report.mjs
node lab/replay-test.mjs
```

Os dois comandos run substituem a amostra arquivada. Para apenas recriar comparacao.html e partidas.csv, executar somente report. O teste visual usa Playwright com Chromium em /usr/bin/chromium ou CHROME_PATH.

## Desenho

Cada motor usa os mesmos 500 pares sintéticos, numerados por floor(n/2). A linha par tem dois times de 62. A ímpar soma 15 aos atributos individuais, até 99, recalculando OVR. Em cada 100 pares varia apenas o centroavante, meia central, zagueiro, goleiro ou todo o onze do lado side. Quatro formações, mando alternado e mesma semente inicial dentro do par. As ações podem divergir e consumir a sequência de forma diferente. Não há normalização de inscrição de Copa neste ensaio de estresse.

gf e ga são gols do time e do adversário. As demais contagens são do atleta avaliado ou do onze em XI. passes são acertos, misses são erros e on conta gols e defesas. A fração de defesas usa saves / (saves + ga). Para o intervalo aproximado de 95% da diferença média, calcular a diferença ímpar menos par por função, tirar a média e somar/subtrair 1,984 vezes o desvio padrão amostral das diferenças dividido por 10. Resultados exploratórios. Os motores têm ritmos e registros de ações diferentes.

verify testa separadamente o número da carta, a evolução por jogo e o bônus de encerramento da Copa com desempenhos sintéticos. O ganho de 15 pontos do lote não representa uma temporada normal.

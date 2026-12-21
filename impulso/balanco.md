## Validação do motor

Os números de chutes incluem pênaltis durante o jogo e excluem desempates. Um Brier menor indica menor erro quadrático das probabilidades.

|Grupo|Jogos|Chutes|Gols|xG|xG − gols|Brier|Margem negativa|Corpo|Seguidas|Sobras ao ataque|
|---|---|---|---|---|---|---|---|---|---|---|
|comparável|300|3643|639|671,102|32,102|0,120528|24|160|6|41/185|
|independente|100|1250|224|220,493|-3,507|0,128210|12|41|1|15/52|
|inédita|100|1248|213|223,484|10,484|0,118738|4|52|0|11/73|

### Finalizações por técnica

Em cada grupo, gols / tentativas e xG. O Brier por técnica está em [amostras.json](impulso/amostras.json).

|Técnica|comparável|independente|inédita|
|---|---|---|---|
|cabeça|138/344 · 155,82|42/109 · 49,62|51/118 · 54,07|
|cavadinha|54/129 · 51,26|14/42 · 18,03|19/50 · 20,66|
|colocada|29/167 · 28,58|11/58 · 10,22|7/50 · 8,31|
|coxa|15/68 · 22,57|8/26 · 8,44|7/18 · 5,86|
|forte|92/1275 · 101,84|44/470 · 35,49|37/436 · 33,91|
|free|27/107 · 25,03|9/32 · 7,45|6/31 · 7,52|
|peito|74/353 · 76,26|22/109 · 23,25|26/121 · 25,97|
|pen|72/131 · 76,42|24/49 · 28,58|22/47 · 27,20|
|rasteira|138/1069 · 133,33|50/355 · 39,42|38/377 · 39,99|

### Controle do xG

Recalculei os mesmos chutes com o ajuste de Impulso removido. A inversão parte das probabilidades arredondadas, com erro residual de arredondamento. O experimento separa mudança de calibração de mudança no conjunto de oportunidades.

|Grupo|xG sem ajuste|xG ajustado|Brier sem ajuste|Brier ajustado|Δ Brier|
|---|---|---|---|---|---|
|comparável|732,40|671,10|0,121816|0,120528|-0,001288|
|independente|239,91|220,49|0,129523|0,128210|-0,001313|
|inédita|244,09|223,48|0,119920|0,118738|-0,001182|

### Inferioridade numérica

Distâncias médias em decímetros. Cada cenário tem o mesmo peso. Menor é melhor. Amostras de posição podem mudar quando muda a sequência dos lances.

|Semente|Cenário|Posições|Campo Vivo|Apoio|Impulso|Δ ante Apoio|
|---|---|---|---|---|---|---|
|723580|0|36|34,94|30,78|31,09|0,31|
|723580|1|111|31,32|34,47|34,63|0,16|
|723580|2|137|42,29|26,18|33,38|7,20|
|723580|3|86|36,33|26,45|23,19|-3,26|
|723580|4|116|34,35|30,91|25,36|-5,55|
|723580|5|116|37,59|35,75|29,96|-5,79|
|98193|0|111|26,43|23,42|28,81|5,39|
|98193|1|109|47,85|32,12|35,30|3,18|
|98193|2|107|41,05|35,72|38,99|3,27|
|98193|3|100|34,76|25,22|26,58|1,36|
|98193|4|102|39,60|31,01|27,61|-3,40|
|98193|5|98|32,58|29,07|23,41|-5,66|
|121217|0|104|34,90|29,86|21,73|-8,13|
|121217|1|95|37,07|26,51|30,25|3,74|
|121217|2|107|45,45|49,72|44,07|-5,65|
|121217|3|111|31,14|32,19|24,34|-7,85|
|121217|4|98|39,90|28,77|25,62|-3,15|
|121217|5|128|35,36|29,64|31,11|1,47|

Média de 29,75 dm. 2 de 18 casos acima de Campo Vivo. Com as expulsões de defensores, os seis resultados foram 23,26, 23,73, 29,20, 23,20, 22,71, 29,06 dm.

### Corridas falsas

Em 12 pares houve 18 situações comparáveis. Recepções com corrida e sem corrida, respectivamente, 1 e 1. Espaço médio do parceiro de 69,14 e 66,88 dm. Só entram lances com correspondência do marcador e dos participantes até a primeira divergência.

### Revisão individual dos 40 gols de Apoio

Com a trajetória antiga, houve 11 bloqueios calculados e 29 casos sem bloqueio. A coluna final mostra somente o contato na repetição. A experiência não recalcula o placar, os rebotes nem o restante do jogo. A margem é medida em dm, antes de qualquer bloqueio. Não confundir a ausência de bloqueio com a ausência de contato.

|Grupo|Semente do lote|Jogo|Chute|Técnica|Margem original|Novo bloqueio|
|---|---|---|---|---|---|---|
|comparável|67451891|9|1|pen|-0,992|sem bloqueio|
|comparável|67451891|10|12|peito|-1,188|mãos|
|comparável|67451891|19|4|peito|-1,231|sem bloqueio|
|comparável|67455204|0|0|peito|-0,044|sem bloqueio|
|comparável|67458517|12|10|pen|-0,739|sem bloqueio|
|comparável|67461830|18|3|pen|-1,146|mãos|
|comparável|67465143|23|7|coxa|-1,192|mãos|
|comparável|67471769|3|12|pen|-0,834|mãos|
|comparável|67478395|3|0|peito|-0,830|mãos|
|comparável|67478395|13|4|peito|-0,116|sem bloqueio|
|comparável|67478395|14|1|pen|-0,285|sem bloqueio|
|comparável|67478395|19|2|forte|-0,347|sem bloqueio|
|comparável|67478395|19|11|pen|-1,355|sem bloqueio|
|comparável|67481708|11|9|peito|-1,341|sem bloqueio|
|comparável|67485021|3|12|forte|-0,012|sem bloqueio|
|comparável|67485021|7|2|forte|-0,322|sem bloqueio|
|comparável|67485021|15|0|peito|-0,469|sem bloqueio|
|comparável|67485021|17|1|peito|-0,960|mãos|
|comparável|67488334|4|11|forte|-0,226|sem bloqueio|
|comparável|67488334|18|1|pen|-1,448|mãos|
|comparável|67488334|19|2|peito|-1,036|sem bloqueio|
|independente|83471663|10|1|peito|-1,293|sem bloqueio|
|independente|83471663|10|8|forte|-0,550|sem bloqueio|
|independente|83474976|3|14|forte|-1,964|mãos|
|independente|83474976|23|7|forte|-1,689|mãos|
|independente|83478289|3|20|forte|-2,226|mãos|
|independente|83478289|5|4|forte|-0,656|sem bloqueio|
|independente|83478289|17|14|forte|-1,285|sem bloqueio|
|independente|83478289|18|1|peito|-1,277|sem bloqueio|
|independente|83481602|7|11|forte|-0,301|sem bloqueio|
|inédita|4055462891|17|1|peito|-0,703|sem bloqueio|
|inédita|4055462891|20|16|pen|-1,111|sem bloqueio|
|inédita|1273616808|11|14|pen|-1,305|sem bloqueio|
|inédita|1273616808|14|2|peito|-0,593|sem bloqueio|
|inédita|1273616808|18|4|peito|-0,274|sem bloqueio|
|inédita|596870389|9|11|forte|-0,029|sem bloqueio|
|inédita|596870389|11|0|forte|-1,805|sem bloqueio|
|inédita|596870389|23|4|forte|-2,060|mãos|
|inédita|704962236|9|6|peito|-0,535|sem bloqueio|
|inédita|704962236|17|8|peito|-0,376|sem bloqueio|

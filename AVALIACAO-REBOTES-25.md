# FutTera • Segunda bola e transmissão no PC

18/12/2026 · [Código 03d5207](https://github.com/Bnpm1/copa-tera/commit/03d5207) · [Avaliação anterior](AVALIACAO-CONTATO-25.md) · [Amostras](avaliacao-rebotes/testes.json) · [Transmissão](avaliacao-rebotes/transmissao.json)

## Resultado e escopo

O pico foi **2,965868** unidades por quadro equivalente de 1× nos 90 jogos principais. O excesso líquido foi **zero em cada jogo**, inclusive nos 16 adicionais. O tempo real medido com travamento é outra grandeza. O motor preserva o tempo de contato e reserva a folga entre janelas sem cortar fases. A série com a semente 983411 tinha 2.612 ms de excesso em uma execução de desenvolvimento. A reposição curta também revelou uma divergência entre posição planejada e contato da bola. A correção prioriza o contato se as coordenadas divergirem por mais de uma unidade.

As médias técnicas ficaram em Copa 9,45 → 9,46, Liga 9,47 → 9,48, TV 9,47 → 9,48, IA e física 9,57 → 9,59 e projeto 9,49 → 9,50. A meta 10 permanece aberta.

### Chutes e gols

|Lote|Jogos|Chutes|Gols|xG|Brier|300–399, chutes / gols / xG|
|---|---:|---:|---:|---:|---:|---|
|Referência anterior|36|628|122|126,57|—|216 / 18 / 17,24|
|Referência atual|36|603|115|117,69|0,123758|196 / 13 / 14,42|
|Repetição da janela|12|180|32|33,99|0,116707|60 / 4 / 4,59|
|Conferência|22|338|59|61,51|0,134891|109 / 10 / 8,19|
|Última reserva para xG|20|333|70|68,04|0,126334|105 / 9 / 7,46|
|Total principal|90|1.454|276|281,23|0,126063|470 / 36 / 34,66|
|Adicional independente|16|252|40|52,47|0,114172|63 / 3 / 4,94|

A redução de 2% da previsão entre 300 e 399 é suavizada nos extremos. Os fatores para peito e rasteira perto do gol foram estimados na referência de desenvolvimento com 10 gols de regularização. O código usa as probabilidades de contato para resolver a batida antes de aplicar as correções estatísticas. Nos 90 jogos, a estimativa sem as duas últimas correções era 298,48 e o Brier 0,126854. Na reserva de 20, passou de 71,68 para 68,04 e o Brier de 0,127958 para 0,126334. O erro absoluto agregado dessa reserva piorou de 1,68 para 1,96. A amostra adicional de 8 × 6796769 completo e 8 × 4521653 progressivo teve Brier de 0,116722 → 0,114172 e superestimou em 12,47 gols mesmo após o ajuste. Não há base para declarar a calibração resolvida.

### O que aconteceu com as 25 tarefas

1. Medição no instante do contato do goleiro, com intervalo desde a defesa anterior. A construção e o passe de preparação consumiam a recuperação, e um novo sorteio podia trocar a equipe com a posse.
2. Nenhuma dupla ou tripla nos 90 + 16 jogos sem seleção. Uma dupla natural observada em desenvolvimento foi preservada como caso isolado. Execute `node scripts/radar-regression.mjs 3 4 2611840289 true live`. Foram 426.066 e 427.877 ms, intervalo de 1.811 ms, com 1,198 s de recuperação restante na leitura. A tripla de teste teve intervalos de 1.706 e 1.685 ms, com defesa e direção impostas. Não somei estes casos à frequência espontânea.
3. Das 100 sobras de defesas, o ataque recuperou 19 e voltou a chutar no lance seguinte em 18. Na referência, foram 9 de 41 contra 2 de 31 anteriormente. Em 0,5 s, as 100 estavam livres. Em 1 s, 89 livres, 7 do mandante e 4 do visitante. Em 3 s, 17 livres, 44 do mandante, 35 do visitante e 4 sem tempo restante. É uma fotografia da posse, não a trajetória completa.
4. Das 415 defesas, 303 encaixes, 86 desvios em jogo, 15 pontas dos dedos, 2 espalmadas e 9 desvios para escanteio. A sobra já não depende só da zona mais segura.
5. Faixa de distância e validação nova acima. O sinal do erro muda por lote.
6. Criação, contato, pós-chute e bloqueio na trajetória registrados separadamente. Houve 272 bloqueios em voo. As estimativas não são somáveis.
7. Brier e curvas em décimos por tipo em `contacts`, `curve` e `curvesByContact`. Ainda há erro elevado na colocada e na cavadinha.
8. Das entregas com finalização, 86 tiveram controle de cabeça, 18 gols e 16,78 xG. A regressão conta 442 segmentos de cabeceio, incluindo cortes e outros controles. A análise da descida considera o alcance dos dois jogadores.
9. Pênaltis durante o jogo passaram para o instante da batida com lado antecipado do goleiro. Houve 10 gols em 12. As disputas de desempate continuam separadas.
10. Chutes comuns e faltas diretas no radar começam como tentativa. O jogo aéreo separa disputa e finalização. A geração estatística, o VAR e a taxa de criação ainda têm caminhos próprios. A regressão acusa gol preliminar no contato.
11. Em seis pares de 4.249 minutos de meias de cada lado da comparação, as participações foram 17 → 17, ou 0,360 por 90. Gols 10 → 9, ou 0,212 → 0,191 por 90. Assistências 7 → 8. As sementes pareiam condições iniciais, não toda a sequência.
12. Das 1.860 leituras com o mesmo marcador, 536 tiveram acompanhamento e 500 acionaram o retorno ao espaço. Ainda falta desativar a reação na mesma jogada.
13. Quatro partidas de pressão com duas expulsões induzidas por partida. Os dois lados passaram por vantagem, empate e desvantagem. O teste verifica o máximo de um pressionando antes de 80% de progressão e dois depois.
14. Contagem uma vez por evento com três ou mais concorrentes. Das 1.663 disputas, 774 vitórias do mandante e 889 do visitante. Não é uma reconstrução de posse contínua por vários eventos.
15. Quatro jogos dirigidos com 18 minutos de acréscimos, pico 2,965089 e excesso zero. Também houve 711 de 711 contatos físicos confirmados na série principal.
16. Chromium, demonstração completa a 4×, 364 de 364 fases em ordem. A duração de parede foi 62,869 s para 52,500 s previstos com extras. O teste incluiu uma pausa de 700 ms e bloqueio intencional de 185 ms perto do final. A diferença de 10,369 s inclui essas interrupções, renderização e concorrência de tarefas. Não confundir com o excesso líquido do motor.
17. TV local com o Limoeiro como mandante e 364 fases por partida. Foram 41.652 quadros recebidos nas quatro velocidades, com retomada da sequência e das posições no passo 180. Picos decimais abaixo de 3 em cada ritmo.
18. Em Chromium, 17 esquemas de cada lado, 34 conferências de contagem acumulada das linhas e dos dois desenhos táticos. A bancada avança os botões de cada onda. Não força 34 trocas automáticas em campo.
19. Não encontrei novos originais individuais entre os materiais verificados. Mantive as imagens existentes e conferi o Limoeiro visualmente em Times, entrada do anfitrião e TV, com escudo, cartas e capitão. O teste do clube passou nos sete formatos, com 78 jogos, migração, restauração e 380 partidas da Série D.
20. Em 125% e 150% de zoom CSS não houve estouro nos nomes medidos na final do Limoeiro. Os dois clubes tinham escudos. Falta escala nativa do Windows. Foco por teclado e expansão de nomes longos ajustados.
21. Preferência reduzida desliga a celebração do Canvas, a pulsação da torcida e o zoom automático do replay. O jogo preserva seu movimento funcional. Não há auditoria de todos os efeitos.
22. Em cada formato de clipe, os 26 quadros renderizados coincidiram antes e depois de serializar. Foram 25 imagens distintas no atual e 24 no formato antigo sintetizado. Reconexão de quadros ao vivo e leitura de clipes foram ensaios separados.
23. Removi a pesquisa do jogo por ID na abertura e as contagens repetidas do histórico. Em 45.600 registros sintéticos com conteúdo compartilhado e oito aberturas por versão, mediana de 76,8 → 70,5 ms e heap após coleta de 26,09 → 26,52 MB. A ordem fixa e caches compartilhados limitam a comparação. Não houve evidência de redução de memória.
24. Minutos ausentes são contados à parte. Um mínimo positivo exclui registros incompletos e há aviso sobre o filtro. Zero conhecido continua válido. Falta testar com arquivos reais de várias idades.
25. Todos os 55 componentes abriram em 1440 × 960 nos três navegadores, sem excesso horizontal da página. Há 165 observações de abertura. A bancada foi rodada antes do último ajuste de física, sem alteração posterior nos componentes de interface. Isso não certifica todos os fluxos de navegação.

|Navegador|Abertura p50 / p95 / p99 em ms|Quadros p50 / p95 / p99 em ms|
|---|---|---|
|Chromium|47,1 / 114,7 / 242|16,7 / 16,8 / 33,3|
|Firefox|47 / 133 / 140|17,04 / 17,2 / 33,32|
|WebKit|102 / 493 / 949|16 / 19 / 47|

**Validação de entrega.** `node scripts/limoeiro.mjs` e `npm run build` passaram. Partida rápida, dados de clubes e assets não foram substituídos. Os números dos testes intermediários no TXT registram o diagnóstico, não a versão de entrega. A última versão do motor usa os lotes identificados no JSON.

### Reprodução e limites

Use Node 24, dependências do projeto e da pasta tv instaladas. Rode `node scripts/limoeiro.mjs` e `npm run build`. A compilação inclui a verificação de balanço em 17 formações. Os arquivos de dados e as artes oficiais não foram alterados.

- Execute `node scripts/radar-regression.mjs 0 N S true` no completo. Acrescente `live` para o progressivo. N representa partidas e S representa semente. O estresse fica ativo. Cada jogo é amostrado nas quatro velocidades. O Drama alterna por jogo, por isso há 16 condições de apresentação e não 16 partidas independentes por sorteio.
- Referência de 36 partidas com 12 × 72291 e 6 × 85313 por modo. Lotes adicionais com 12 × 624779 completo, 12 × 983411 e 10 × 3717391 progressivos. A semente 983411 serviu para corrigir o relógio. As últimas reservas do xG foram 10 × 2186393 completo e 10 × 4001987 progressivo. Ambas foram repetidas após as correções de reposição e tempo. Não são reservas para a próxima rodada.
- Rode `node scripts/second-ball.mjs sequence`, depois `pressure`, `long` e `pairs /caminho/App-anterior.jsx` como argumentos separados. Use a versão de App.jsx de 21b781b nos pares. O cenário dirigido impõe defesas e a direção das sobras somente na cópia em memória. O código de produção não recebe esse cenário. Nas séries normais, o tempo de contato é medido no relógio da física, não no relógio do espectador.
- Com `LOCAL_TEST=1 node tv/server.js`, execute `node scripts/tv-frames.mjs`. Cada ritmo amostra todas as fases e retoma a última posição após reconectar. O envio com espera curta é acelerado para ensaio de transporte. O pico válido usa coordenadas decimais. Arredondar posições para inteiros antes de subtrair produz até 4,4721 em 0,5×. O teste por fase não garante a transição entre todos os pacotes.
- Para a bancada opcional, instale Playwright à parte com os três navegadores. `node scripts/pc/review.mjs` e `node scripts/pc/clock.mjs` aceitam CHROMIUM_PATH. A suíte monta componentes com dados locais em perfil temporário. Não percorre todas as ações, saves e estados por navegação. A TV usa pacotes locais nessa parte. O teste de WebSocket é separado.
- No JSON, cada linha de calibração contém tentativas, gols, soma de xG e Brier médio. As chaves da curva indicam o limite inferior em décimos. Valores menores de Brier são melhores. O pós-chute é uma estimativa condicional experimental. Bloqueio durante o voo é um evento observado. O xG de criação usa a geometria no contato e não antecipa toda a construção da jogada.
- As notas são julgamentos técnicos nas escalas anteriores, sem precisão estatística. Só ajustei em 0,05 pontos onde há mudança funcional ou evidência específica. Manter uma nota não certifica todos os estados. Cada área usa a coluna Geral ou Nota. O projeto é a média das quatro áreas com o mesmo peso. Os valores anteriores foram transcritos de AVALIACAO-CONTATO-25.md.
- ¹ Ordem dos tempos por tela em milissegundos, Chromium, Firefox e WebKit. São tempos até duas chamadas de animação após acionar o componente. O corte de 55 telas é uma observação por tela e navegador. Não equivale à medição de pintura do compositor. Os percentis de intervalo usam seis diferenças entre quadros por tela. As medições coexistiram com outras tarefas e não servem como ranking de navegadores.

## Copa Tera

|Tela|Visual|PC|Geral|Até 2º quadro em ms¹|Justificativa|
|---|---|---|---|---|---|
|Início|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|151 / 114 / 949|O início carregou no perfil limpo. Não medi a retomada de uma conta antiga.|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|68 / 130 / 222|Chave de 13 montada com resultado parcial. Falta avançar uma Copa inteira pelos controles.|
|Criar campeonato|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,55 → 9,60 (+0,05)|47 / 51 / 143|Os dois formatos de 13 chegaram ao fim em teste e o formulário abriu nos três motores.|
|Amistoso|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|47 / 59 / 257|Arena abriu com os dois escudos. Não percorri a seleção de todos os rivais.|
|Ao Vivo|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,85 → 9,85 (0,00)|242 / 140 / 536|O relógio lógico fechou, mas houve atraso no ensaio real com pausa.|
|Apresentação|9,70 → 9,70 (0,00)|9,50 → 9,55 (+0,05)|9,60 → 9,65 (+0,05)|80 / 90 / 425|Escudos na final, 34 combinações de lado e esquema e zoom CSS sem estouro nos nomes conferidos.|
|Fim de jogo|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|36 / 33 / 70|Estatísticas finais renderizadas. A saída animada não foi percorrida em todas as condições.|
|Replay|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,80 → 9,80 (0,00)|51 / 46 / 77|Abri o arquivo por lances. O desenho serializado repetiu 26 quadros em dois formatos.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|46 / 117 / 493|O catálogo listou 143 atletas. Não confrontei todas as ordenações.|
|Carta do atleta|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|47 / 45 / 156|Carta da Magali aberta com os dados do Limoeiro. Fonte dos retratos ainda limita ampliação.|
|Times e identidade|9,90 → 9,90 (0,00)|9,70 → 9,75 (+0,05)|9,85 → 9,85 (0,00)|62 / 140 / 310|Identidade, escudo e cartas do Limoeiro conferidos. Foco do teclado mais visível.|
|Tática|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|84 / 101 / 251|Seletor abriu e cada esquema mostrou sua contagem correta no painel animado.|
|Editar elenco|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|110 / 45 / 198|Aba Elenco acessível. Não salvei alterações no plantel oficial.|
|Mercado|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|50 / 47 / 78|Painel de trocas montado. Não executei transferências permanentes.|
|Histórico|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,55 (+0,05)|90 / 73 / 217|Resumo calculado uma vez por filtro. A comparação sintética favoreceu a abertura atual, com ordem fixa.|
|Almanaque|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|45 / 46 / 92|Almanaque abriu com edição parcial. Faltam várias edições simultâneas no teste visual.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|40 / 63 / 108|O painel leu dados de partidas. Ainda falta comparar todos os filtros entre si.|
|Imprensa|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|47 / 46 / 60|Prévia da próxima partida exibida. Não revisei a variedade de manchetes.|
|Hall da Fama|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|47 / 48 / 163|Estrutura de títulos carregada. Histórico cheio não foi medido nesta tela.|
|Artilharia e Elencos|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|47 / 46 / 106|Ranking carregou com partidas concluídas. Faltam empates múltiplos na liderança.|
|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|48 / 47 / 75|Campo tático exibiu os atletas. Conferência de ondas complementa a abertura.|
|Inscrições|9,55 → 9,55 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|83 / 54 / 102|Formulário de inscrição abriu. Sem inclusão manual de clube no save.|
|Configurações|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|48 / 28 / 44|Painel de save local e restauração por código conferidos. Falta testar quota esgotada.|
|Estúdio da TV|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|47 / 45 / 61|Diálogo abriu e o transporte foi exercitado com quatro velocidades em servidor local.|
|Cerimônia|9,60 → 9,60 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|48 / 48 / 85|Pódio com escudo oficial montado. Sem cerimônia completa com muitos premiados.|

Média geral de Copa Tera 9,46.

## Liga Tera

|Tela|Visual|PC|Geral|Até 2º quadro em ms¹|Justificativa|
|---|---|---|---|---|---|
|Campeonato|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|47 / 45 / 48|Painel da Série D renderizado com rodada parcial e calendário de 380 jogos confirmado.|
|Tabela|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|62 / 57 / 143|Tabela abriu com dados da Série D. Faltam desempates complexos na interface.|
|Rodadas|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|44 / 48 / 207|Rodada 1 mostrou as partidas. Sem navegação manual por todas as 38.|
|Notas do jogo|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|47 / 50 / 154|Notas de partida concluída exibidas. Falta validar alternância de partidas extensas.|
|Amistoso|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|44 / 55 / 126|Arena compartilhada montada no contexto de Liga. Sem ciclo de ida e volta entre abas.|
|Ao Vivo|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,70 → 9,70 (0,00)|115 / 47 / 142|Controle compartilhado recebeu chaves distintas. A medição de tempo real foi na demonstração.|
|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|101 / 133 / 272|O catálogo abriu com 880 atletas. Falta medir buscas sucessivas com histórico longo.|
|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|83 / 45 / 159|Editor montado com clubes da Liga e sem escrita nas escalações.|
|Mercado|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|49 / 48 / 109|Mercado abriu com elenco completo. Não medi transferências em sequência.|
|Histórico|9,55 → 9,55 (0,00)|9,65 → 9,65 (0,00)|9,65 → 9,70 (+0,05)|59 / 102 / 132|Seleção do registro dispensa nova busca e contagem. Teste de 45.600 registros sintéticos.|
|Almanaque|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|44 / 45 / 57|Painel por séries carregou. Não testei alternância rápida entre temporadas.|
|Impacto e Dados|9,35 → 9,35 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|48 / 68 / 219|Dados renderizados com rodada parcial. Sem comparação externa dos rankings.|
|Imprensa|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|48 / 48 / 78|Painel mostrou as quatro séries. Faltou revisão das notícias após promoção.|
|Hall da Fama|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|43 / 47 / 62|Quadro de títulos abriu. Não medi franquias com muitas conquistas.|
|Artilharia e Elencos|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,40 → 9,45 (+0,05)|47 / 45 / 46|Registros sem minutos recebem aviso e ficam fora de mínimos positivos. Validar em arquivos reais antigos.|

Média geral de Liga Tera 9,48.

## Tera TV

|Tela|Visual|PC|Geral|Até 2º quadro em ms¹|Justificativa|
|---|---|---|---|---|---|
|Convite e nick|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|33 / 17 / 23|Formulário de acesso exibido. Não usei contas de espectadores reais.|
|Espera|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|31 / 29 / 73|Estado de espera exibido com canal local. Não houve sessão ociosa de horas.|
|Apresentação|9,85 → 9,85 (0,00)|9,50 → 9,50 (0,00)|9,70 → 9,75 (+0,05)|37 / 38 / 206|Final do Limoeiro conferida com cartas e escudo. A chave de atualização inclui formação.|
|Transmissão|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,70 → 9,75 (+0,05)|39 / 30 / 52|Todas as fases passaram pelo WebSocket. A medição não representa reprodução em tempo real.|
|Chat|9,20 → 9,20 (0,00)|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|31 / 32 / 63|Painel de chat aberto sem enviar mensagens. Falta estresse de histórico.|
|Chaveamento|9,40 → 9,40 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|30 / 28 / 44|Chave consumiu dados do formato de 13 clubes. Sem acompanhamento de uma edição inteira.|
|Estatísticas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|34 / 29 / 36|Estatísticas do jogo montadas. Não houve confronto visual de todos os indicadores.|
|Jogadores|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|31 / 30 / 83|Lista por atleta montada a partir dos dados do anfitrião.|
|Súmula e estatísticas|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|31 / 31 / 40|Súmula abriu com dados locais. Sem medição da latência de consulta remota.|
|Súmula e acontecimentos|9,50 → 9,50 (0,00)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|31 / 30 / 75|Aba de acontecimentos exercitada. Quadros testados separadamente da reconexão.|
|Súmula e notas|9,45 → 9,45 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|31 / 30 / 147|Aba de notas aberta. Falta medir troca de ordenação com atualizações frequentes.|
|Artilharia|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|30 / 29 / 44|Ranking de gols e assistências montado. Sem simulação de muitos empatados.|
|Apostas|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|36 / 31 / 77|Painel abriu com saldo de teste. Nenhum bilhete enviado.|
|Encerramento|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|31 / 56 / 87|Estado encerrado renderizado. Não percorri todas as transições para a próxima partida.|
|Final e taça|9,75 → 9,75 (0,00)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|31 / 28 / 59|Tela de campeão montada com Limoeiro. Sem inspeção individual de todas as taças.|

Média geral de Tera TV 9,48.

## IA e física

|Critério|Nota|Justificativa|
|---|---|---|
|Escolha de passe|9,75 → 9,75 (0,00)|O passe continua sujeito a interceptações. Faltam comparações por distância e pressão.|
|Memória dos duelos|9,45 → 9,45 (0,00)|Os duelos retêm memória, mas o efeito isolado não foi medido.|
|Recuperação do goleiro|9,60 → 9,65 (+0,05)|Dupla sem imposição no caso isolado, ausente no lote principal. Tripla apenas dirigida.|
|Segunda bola|9,60 → 9,65 (+0,05)|A posse deixou de ser sorteada de novo. A resposta após vitória ofensiva ainda é muito uniforme.|
|Inércia|9,60 → 9,60 (0,00)|O pico ficou abaixo de 3, inclusive nos acréscimos longos. São deslocamentos do motor.|
|Corrida falsa|9,55 → 9,60 (+0,05)|Marcador identificado nos dois instantes. Falta comparar a mesma corrida com reação desativada.|
|Domínio de bola|9,55 → 9,55 (0,00)|Novos chutes partem do dono da sobra. O xG após domínio de peito precisava correção.|
|Orientação corporal|9,45 → 9,45 (0,00)|Giro e pé continuam na leitura de contato. Falta medir o erro angular visual.|
|Decisão defensiva|9,70 → 9,75 (+0,05)|A pressão foi limitada em inferioridade numérica nos dois lados. Houve vantagem, empate e desvantagem em ambos os lados.|
|Cara a cara|9,65 → 9,65 (0,00)|O chute comum nasce sem rótulo de gol. O xG ainda não reproduz toda a distribuição.|
|Personalidade dos técnicos|9,50 → 9,50 (0,00)|Perfis táticos permanecem ativos. Sem ablação individual por técnico.|
|Contato físico|9,65 → 9,65 (0,00)|Contatos físicos foram confirmados na bancada. Seguem faltando casos de aglomeração extrema.|
|Dribles|9,60 → 9,60 (0,00)|Dribles continuam na regressão. Sem isolamento por habilidade e cansaço.|
|Interceptações|9,60 → 9,65 (+0,05)|Bloqueios em voo são identificados separadamente. Medir linhas de passe em situações repetidas.|
|Construção coletiva|9,70 → 9,70 (0,00)|Os meias mantiveram 17 participações em seis pares, com um gol a menos e uma assistência a mais.|
|Bloqueios|9,50 → 9,50 (0,00)|A trajetória registra a intervenção, mas a probabilidade de bloqueio exige validação própria.|
|Bola aérea|9,60 → 9,60 (0,00)|A disputa considera os saltos dos dois atletas. A amostra de cabeçadas ainda é pequena.|
|Bolas paradas|9,50 → 9,55 (+0,05)|Pênalti de jogo resolvido no contato e falta avançada conferida. Desempate tem lógica própria.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Drama ligado e desligado nos dois modos. Não medi isoladamente o efeito da torcida.|
|Equilíbrio da Liga|9,50 → 9,50 (0,00)|Ingresso na Série D conferido. Não repeti a análise de equilíbrio por muitas temporadas.|
|Adaptação coletiva|9,65 → 9,65 (0,00)|Os dois desenhos táticos foram exibidos. Falta confrontar o ganho após troca automática.|

Média geral de IA e física 9,59.

## Pendências e próximas 25 melhorias

1. Reproduzir a dupla espontânea a partir do estado anterior à defesa e salvar posição, velocidade, mão e tempo de recuperação em cada contato.
2. Buscar triplas espontâneas em pelo menos 500 partidas novas e publicar a frequência por mil defesas, inclusive se for zero.
3. Separar no contador mergulho, defesa e corte do cruzamento. Exigir três contatos com o mesmo goleiro e a mesma posse para chamar de tripla.
4. Comparar chute, recuo e passe após sobra ofensiva com o mesmo portador, variando só ângulo e pressão. Investigar o excesso de chutes imediatos.
5. Acompanhar a posse entre quadros aos 500, 1.000 e 3.000 ms e identificar se a sobra passou por outro atleta antes do vencedor.
6. Validar o lado de saída de cada desvio para escanteio contra o ponto de cruzamento da linha, inclusive no minuto 45.
7. Separar a decisão de criar uma chance das taxas de gol ainda usadas no simulador rápido, no VAR e nas bolas aéreas.
8. Registrar alcance das duas mãos e altura da bola nos chutes que passam pelo goleiro. Medir falsos encaixes antes de mudar o alcance.
9. Comparar xG de criação, de contato e pós-chute por faixa de pressão com Brier e intervalos de confiança em uma reserva lacrada.
10. Acumular pelo menos 500 chutes entre 300 e 399 em cada modo e comparar faixas de 25 unidades antes de mudar o fator de distância.
11. Separar domínio de peito, cabeceio direto e finalização após domínio. Conferir o instante dos dois saltos em câmera lenta.
12. Testar leitura antecipada do batedor e do goleiro nas disputas por pênaltis e confrontar com as cobranças durante o jogo.
13. Ampliar a comparação dos meias para 100 pares com elencos iguais e lados trocados, medindo gols, assistências, passes-chave e perdas por 90.
14. Repetir a mesma corrida falsa com a reação do marcador ligada e desligada. Medir espaço criado e passe recebido pelo companheiro.
15. Ampliar o 9 contra 11 com placares fixos e duração igual para os dois lados, medindo também a distância entre as linhas.
16. Acompanhar cada disputa tripla até a próxima posse estável, repetir com empates de chegada e medir vantagem por lado.
17. Criar casos fixos de faltas perto da área, intervalo e acréscimos. Comparar ponto da infração, reposição e primeiro toque.
18. Medir partidas inteiras em tempo real nos 16 perfis, com pausas e travamentos padronizados. Reduzir o atraso sem descartar fases.
19. Verificar o pico também entre o último quadro de uma fase e o primeiro da próxima no receptor, descontando a inversão de campo.
20. Automatizar a troca de esquema durante a partida nos dois clubes e conferir as 17 animações completas também na TV.
21. Substituir recortes de baixa resolução apenas quando houver originais individuais disponíveis. Conferir os 143 retratos e os 13 escudos.
22. Testar os nomes mais longos em escala nativa de 125% e 150% no PC, com teclado, final e redução de movimento em todos os efeitos.
23. Reconectar durante o replay de uma súmula, conferir todos os quadros e repetir com arquivos antigos reais, inclusive sem clipe.
24. Alternar a ordem dos ensaios de memória em históricos reais de 30 temporadas e testar filtros com minutos ausentes, parciais e zero.
25. Refazer os 55 fluxos por navegação completa em três larguras de PC e nos três navegadores, medindo pintura real, quadros lentos e tarefas longas.

## Prompt de continuidade

Continue o FutTera em Bnpm1/copa-tera na main. Leia primeiro CONVERSA-COPA-TERA.txt, AVALIACAO-REBOTES-25.md e avaliacao-rebotes/testes.json. Confira histórico, branches e PRs desde o último registro. Antes de cada bloco registre no TXT as falas e o próximo passo. Preserve saves, escalações, artes dos 13 clubes, Limoeiro, Copas de 13 e entrada segura na Série D. Execute as 25 próximas melhorias, priorizando 1–15. Separe ensaios dirigidos de ocorrências espontâneas, valide xG com sementes novas e preserve velocidade abaixo de 3 e excesso líquido zero sem cortar jogadas. Teste completo e progressivo, com e sem Drama, 0,5×, 1×, 2× e 4×, as 17 formações dos dois lados, Limoeiro em Times, anfitrião e TV, 55 telas e 21 critérios. Compare notas com evidências e informe regressões. Foque PC, exclua celular e redes físicas diferentes. Integre apenas o validado à main e atualize as dez branches sem força. Coloque resultados, pendências, commits, próximas 25 e novo prompt no TXT e na resposta.

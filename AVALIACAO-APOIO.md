# FutTera e Tera TV · Apoio e recuperação

Base publicada em 3b0922e. O desenvolvimento ocorreu na main. As expansões publicadas por terceiros em cb44db6 e 9fbb9bb foram incorporadas sem alterações próprias no TeraClub. Os seis ramos adicionais encontrados ao final ficaram fora do envio. Os 50 itens da [Retomada](AVALIACAO-RETOMADA.md) continuam como referência. Esta rodada não encerra todos.

[Notas interativas](apoio/notas.html) · [21 critérios e 55 telas](apoio/notas.md) · [Conversa](CONVERSA-COPA-TERA.txt) · [Registro técnico](apoio/REGISTRO-TECNICO.txt)

## O que muda no jogo

- O goleiro considera velocidade do corpo, deslocamento do pulso, entrada da bola na superfície da luva e projeção da saída em três dimensões. O custo do apoio após queda depende da estabilidade. A bola recolhida no desempate acompanha o goleiro. A probabilidade exibida acompanha a calibração. As duas últimas correções também chegaram na main e foi preservada a implementação recebida em 9fbb9bb.
- Na primeira versão o teste progressivo 9405824 detectou uma divergência de probabilidade e um erro de posse após a defesa, com 53 amostras de bola afastada. A reprodução corrigida passou sem afrouxar tolerâncias. A apresentação e o replay continuam usando as trajetórias.
- A escolha de rebote antes ordenava a lista e comparava o primeiro colocado com ele mesmo. Agora a comparação preserva a opção original. O tempo de chegada considera giro e fadiga. O marcador adapta o bote à memória de tentativas perdidas contra o mesmo portador.
- A linha de meio encurta a distância da defesa com dois a menos. Na perda o portador anterior deixa de ser confundido com o adversário que recuperou a bola. O segundo perseguidor fecha a saída e o volante pode tocar de primeira, com opção de recuo. A precisão de cabeçadas depende de distância e equilíbrio. Mudaram o alvo dos pênaltis e a precisão nas faltas.
- A geração de quadros separa a soma dos impulsos e elimina pares distantes antes da consulta aos atributos. No navegador a primeira janela ao vivo passou de 23 para cinco minutos de jogo. O worker adianta a próxima entrega sem enviar o resultado antes do pedido.
- O arquivo permite comparar campanhas por clube e edição. Há balanço de confrontos antes de pênaltis, comparação de cinco atributos no mercado, revisão de alterações de elenco e preferências de fonte, contraste e movimento. As coberturas e os refletores dos 13 estádios têm geometria própria. Passada, redes e composição do chat foram revistas.

## Indicadores e limites

|Indicador|Retomada|Apoio|
|---|---:|---:|
|Distância média 9×11 em dm|37,65|30,99|
|Casos acima de Campo Vivo|11/18|3/18|
|Fechamento em jogo aberto|2066/2239|1998/2163|
|Saída curta fechada|32/32|45/46|
|Distância até a bola em faltas|33,46|37,12|
|Distância até o receptor|47,14|44,41|
|Pressão em 5 segundos|352/1181|368/1212|
|Recuperação dos laterais|38/125|35/115|
|Continuidade dos volantes|24/52|21/55|
|Triangulações nos doze jogos|60|37|
|Segunda defesa em repouso|47/48|48/48|
|Segunda defesa após queda|38/48|44/48|

A vantagem nas corridas falsas não foi demonstrada. Doze pares produziram 21 situações comparáveis e zero recepções em ambos os grupos. A pressão subiu de 29,81% para 30,36% e a recuperação lateral de 30,40% para 30,43%. O segundo ganho é pequeno demais para concluir melhoria. A continuidade dos volantes caiu para 38,18%. Nos seis cenários com outro par de expulsos a distância ficou entre 20,75 e 33,45 dm.

[Progressivo](defesa/experimental/live.txt) · [Completo](defesa/experimental/full.txt) · [30 jogos com 7831451](defesa/primeira.txt) · [Segunda defesa](apoio/pares.json) · [Faltas](apoio/faltas.txt)

As execuções da versão de apoio ficam em defesa/experimental porque foram feitas antes de sua incorporação em 38aa19e. Os dois primeiros registros vazios de live e full no índice de testes resultaram de cópias com nome diferente. Os arquivos JSON finais têm seis jogos cada, quatro velocidades e nenhuma falha. As execuções 143 do conjunto inicial foram interrompidas para adotar a rotina otimizada, com conferência dos registros já gravados.

### 9×11 · menor é melhor

|Semente|Caso|Campo Vivo|Retomada|Apoio|Δ ante Retomada|
|---|---:|---:|---:|---:|---:|
|723580|0|34,94|26,56|30,78|+4,22|
|723580|1|31,32|35,44|34,47|-0,97|
|723580|2|42,29|38,95|26,18|-12,78|
|723580|3|36,33|31,90|26,45|-5,46|
|723580|4|34,35|35,12|30,91|-4,20|
|723580|5|37,59|36,17|35,75|-0,42|
|98193|0|26,43|38,25|23,42|-14,83|
|98193|1|47,85|38,06|32,12|-5,94|
|98193|2|41,05|41,42|35,72|-5,70|
|98193|3|34,76|41,08|25,22|-15,87|
|98193|4|39,60|36,60|31,01|-5,58|
|98193|5|32,58|30,39|29,07|-1,32|
|121217|0|34,90|36,41|29,86|-6,55|
|121217|1|37,07|40,64|26,51|-14,13|
|121217|2|45,45|52,04|49,72|-2,31|
|121217|3|31,14|36,66|32,19|-4,47|
|121217|4|39,90|44,11|28,77|-15,34|
|121217|5|35,36|37,96|29,64|-8,31|

## Goleiros, física e xG

Foram executados dois conjuntos de 500 jogos. Cada um usa 300 comparáveis, 100 independentes e 100 com sementes novas. Os primeiros 400 repetem sementes entre conjuntos. Não são mil jogos estatisticamente independentes. As 100 partidas finais não foram usadas para ajustar coeficientes. As duas séries avaliam o xG instalado na Retomada. A alteração posterior de 9fbb9bb preserva a probabilidade antes da calibração e a trajetória após o contato no desempate. A bateria de 500 não foi refeita após essa integração. O build final, as 208 cobranças e os 48 pares foram verificados após ela.

|Grupo|Jogos|Chutes|Gols|xG|Brier|Margens negativas em gols|Seguidas|Sobras ao ataque|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Retomada comparável|300|3681|756|756,075|0,130782|46|4|53/180|
|Defesa comparável|300|3600|671|723,428|0,124872|24|7|27/152|
|Apoio comparável|300|3664|663|737,513|0,121777|21|7|32/169|
|Apoio independente|100|1196|211|241,377|0,130393|9|1|18/61|
|Apoio inédita|100|1224|226|247,779|0,125377|10|1|12/59|

[Amostras da primeira versão](defesa/amostras.json) · [Versão de apoio](apoio/amostras.json) · [500 placares](apoio/jogos.csv) · [6.084 chutes](apoio/chutes.csv) · [58 ocorrências anteriores](apoio/historico-58.csv)

A segunda versão prioriza o passe de primeira e recuperação imediata. A primeira versão foi melhor nos rebotes principais e nas interseções independentes. O ajuste de xG anterior superestima gols nos três grupos. O Brier independente piorou em relação a 0,126959. O inédito anterior foi 0,121138 em outras partidas. A auditoria dos lotes não detectou divergência de placar ou xG inválido. Os 58 casos anteriores foram localizados, sem atribuir o mesmo lance a partidas cuja sequência já mudou. Há trajetórias com desvio tangencial que atravessam a linha. Não foi provada a resolução de todos os contatos.

|Indicador principal|Antes|Agora|
|---|---:|---:|
|Defesas de corpo|147|146|
|Mãos|149|128|
|Pés|73|62|
|Contato registrado|369/369|336/336|
|Cabeçadas convertidas|183/330|159/351|
|Faltas diretas|37/117|24/110|
|Pênaltis durante a partida|84/160|85/146|

Nas 208 cobranças dirigidas houve 107 gols, 83 defesas e 18 chutes para fora. Nos pares de segunda defesa, o total após mergulho subiu de 38 para 44. Em 360 ms foram 12/12 em repouso e 8/12 após queda. Em 620, 1050 e 1750 ms foram 12/12 nas duas condições. A taxa de defesas no desempate requer revisão.

## Escopo remanescente por pedido original

|Itens|Situação e trabalho aberto|
|---|---|
|1–5|Melhorias em inferioridade, pressão e fechamento. Rever os três cenários acima de Campo Vivo, a cobertura dos laterais e os volantes.|
|6–10|A memória de bote e os apoios mudaram. Falta comprovar a vantagem de corridas falsas, prolongar trocas e aprofundar perfis de treinadores.|
|11–15|Menos triangulações e uma saída curta aberta. Trabalhar o terceiro homem, a preparação da falta e rotinas dos demais reinícios.|
|16–20|As margens negativas diminuíram. Faltou uma defesa de corpo para igualar a referência. Nem toda simulação compacta usa contato físico.|
|21–25|Segundas defesas melhores nos pares e no grupo principal. Ainda há 32 sobras para o ataque e regressão independente.|
|26–30|Física e seleção de finalização mudaram. Recalibrar xG com novo conjunto reservado, validar forças em colisões múltiplas e inspecionar deslocamento lento.|
|31–34|Revisão de elenco, mercado, histórico, almanaque e preferências. Ainda falta reconstrução individual de todas as telas, principalmente configurações, imprensa e Hall da Fama.|
|35–40|Passada, coberturas, gramado e redes revistos. Faltam articulação completa, transições de ações, câmeras e premiações.|
|41–44|Carregamento ao vivo em janelas menores e teste de temporada virtual. Arquivo inicial 273,03 kB e 103,87 kB gzip, acima dos 272,19 e 103,54 anteriores. A meta de 60 FPS segue aberta.|
|45–50|Matriz de 605 combinações aprovada, sem corte de botão ou excesso horizontal detectado. WebKit 27.2 aprovou descarte, replay, reconexão, nova partida e login. Windows nativo e Safari real não estavam disponíveis. Faltam testes manuais de teclado, leitor de tela e dispositivos físicos.|

## Cliente e duração

O ensaio antigo em tempo real foi interrompido em 1.150 partidas e substituído por relógio virtual. Usar sempre a versão acelerada, sem espera real de duas horas. [A temporada acelerada](apoio/temporada.jsonl) executou 1.520 jogos da Liga, quatro divisões e 38 rodadas. Decorreram 7.200.000 ms virtuais e 191.529 ms reais na medição, excluindo a inicialização do navegador. Foram alternados os componentes de classificação e rodadas. O heap usado cresceu de 12.389.480 para 182.555.436 bytes, com pico de 199.033.044. O arquivo de partidas da temporada permaneceu na memória. O teste verifica crescimento durante a simulação e não prova estabilidade em duas horas reais.

Os scripts scripts/defesa.mjs e scripts/resumo-defesa.py leem o primeiro conjunto por padrão. Para a versão de apoio, usar SERIE=apoio nas duas execuções. Não misturar os grupos nem reciclar os lotes inéditos como próximos testes cegos. A geometria da [matriz](apoio/matriz/chromium.json) mede largura, conteúdo e cortes de botões. Fluxos de navegação estão em verificações separadas. O build completo passou antes da última integração. Depois dela, o [Vite final](apoio/final-build.txt) confirmou o pacote publicado.

## Navegação e publicação

- [Produção](apoio/producao.txt) passou por abertura, worker e placar final. [Consultas](apoio/consultas.txt) confirmou mercado, retorno à Série D, confronto e súmula. O [painel indisponível](apoio/painel.txt) provocou uma falha de carregamento intencional. Menu, Liga e criação de Copa continuaram acessíveis.
- O roteiro de leitura inicialmente tentou acessar o Mercado em 360 px sem abrir o menu Mais. Corrigida a sequência no teste, [as duas larguras passaram](apoio/leitura-mobile.txt) com preferências, campanhas, comparação e restauração. O índice mantém a primeira falha para auditoria.
- 3114a9d e 38aa19e introduziram as mudanças de campo e interface. 4045713 acelerou a temporada. 7fcd81c integrou a main posterior. 7c7be50 registrou evidências e avaliações. O lote de 500 partidas de Apoio foi medido antes da integração final de terceiros. Após a integração foram verificadas as cobranças e os pares de segunda defesa. O lote completo não foi repetido sobre essa integração.

## Revisão dos 40 gols com margem negativa

[Cada lance tem grupo, lote, semente, jogo, chute e hipótese de inspeção](apoio/intersecoes.csv). A profundidade é o módulo da margem mínima, em decímetros. O instante dessa margem pode diferir do primeiro impacto. A divisão em 1 dm orienta a investigação e não muda a regra de defesa.

|Grupo|Menos de 1 dm|Pelo menos 1 dm|Sem cálculo de impacto da luva|
|---|---:|---:|---:|
|Comparável|13|8|0|
|Independente|3|6|1|
|Inédito|6|4|1|

Em 38 casos o primeiro cálculo não indicou inversão ou desvio para fora da meta pelos critérios do motor. Isso não prova que a bola seguiu a trajetória calculada. Nos 18 contatos mais profundos é preciso verificar o instante de entrada e a compressão mínima exigida. Em dois chutes fortes, semente 83481602 jogo 7 chute 11 e semente 596870389 jogo 9 chute 11, há margem negativa de 0,301 e 0,029 dm em módulo sem primeiro impacto registrado. Verificar se outra parte do corpo estava mais próxima ou se o contato antecedeu a reação. Os índices começam em zero.

## Resultados de navegação e desempenho

[Saídas em produção](apoio/saidas.txt) passou nos modos rápido, pulado e natural. O roteiro conferiu os botões do painel em 11 tamanhos, a liberação da tela cheia nos dois modos ao vivo, o acesso à Liga, a criação de campeonato com preliminar e a primeira partida. No modo rápido também voltou à Copa existente.

O [servidor de desenvolvimento](apoio/apos.txt) passou pelos mesmos três modos, Liga, Copa e primeira partida. Os cinco roteiros solicitados terminaram com código zero, nos limites originais. [Índice de resultados](apoio/testes.txt).

|Velocidade|Retomada FPS|Apoio FPS|Isolado FPS|Intervalo p95 isolado em ms|
|---|---:|---:|---:|---:|
|0,5×|20,20|15,17|33,48|61,1|
|1×|22,58|18,64|20,02|97,9|
|2×|20,59|6,53|25,54|84,7|
|4×|20,54|10,98|22,76|109,0|

[Primeira execução](apoio/fps.txt) e [repetição isolada após retomada do ambiente](apoio/fps-isolado.txt). O teste conta desenhos do campo em janelas de cinco segundos. A mudança de ambiente e os trechos diferentes de jogo impedem atribuir a variação apenas à velocidade ou ao código. Mesmo na repetição, o intervalo p95 ficou muito acima do orçamento de 16,7 ms. Em 1× as duas medições ficaram abaixo da referência. Registrar separadamente composição do campo, desenho dos atletas e trabalho da interface sobre o mesmo trecho antes de mudar a resolução adaptativa.

As notas são avaliações editoriais provisórias. As colunas de tela mostram anterior → atual. O teste de 11 tamanhos mede conteúdo, largura e cortes de botões. Ele não avalia beleza, fluidez ou navegação completa em cada tamanho. As notas de referência vêm de Retomada e continuam provisórias. A geometria é desta versão. Evidências históricas não repetidas estão identificadas. Os ganhos medidos e os problemas pendentes aparecem separadamente. Geral segue a avaliação original de cada tela. Médias das linhas em IA, visual, responsividade e geral de telas, respectivamente, 9,710, 9,590, 9,444, 9,538.

## 21 critérios de IA

|Critério|Anterior|Atual|Δ|Evidência|Para chegar a 10|
|---|---|---|---|---|---|
|Escolha de passe|9,85|9,85|0,00|O volante recebeu opções de recuo e passe de primeira|Comprovar redução das interceptações em mais formações|
|Memória dos duelos|9,50|9,50|0,00|O marcador memoriza botes perdidos por adversário e ajusta o alcance|Separar causalmente o efeito da memória e da cobertura|
|Recuperação do goleiro|9,80|9,80|0,00|48 de 48 em repouso e 44 após queda, antes 47 e 38|Recuperar quatro bolas em 360 ms sem antecipar a trajetória|
|Segunda bola|9,80|9,80|0,00|A corrida considera orientação, reação e fadiga e a comparação da melhor saída foi corrigida|Medir a direção de cada sobra em outros elencos|
|Inércia|9,75|9,75|0,00|A rotina de forças preserva a ordem dos pares e o controle de movimento|Validar frenagem de atletas cansados na chuva|
|Corrida falsa|9,65|9,65|0,00|21 oportunidades pareadas sem recepção em nenhum grupo|Demonstrar que o deslocamento do marcador cria vantagem efetiva|
|Domínio de bola|9,75|9,75|0,00|Volantes completaram 21 de 55 sequências contra 24 de 52|Corrigir a queda proporcional nos passes seguintes|
|Orientação corporal|9,55|9,55|0,00|A passada usa aceleração, apoio e retorno do pé|Conferir inversões com ângulos de câmera e zoom|
|Decisão defensiva|9,95|9,95|0,00|30,99 dm no 9×11 e seis testes extras com outros expulsos|Resolver os cenários que ainda excedem Campo Vivo|
|Cara a cara|9,70|9,70|0,00|Teste de 208 cobranças com contato, sincronização de probabilidade e acompanhamento da bola|Rever excesso de defesas nos desempates|
|Personalidade dos técnicos|9,55|9,55|0,00|A tomada de risco continua dependente do perfil|Diferenciar decisões de substituição e reação a cartões|
|Contato físico|9,80|9,80|0,00|Implementada projeção do impacto com velocidade do goleiro|Investigar mudanças de direção após contato de raspão|
|Dribles|9,60|9,60|0,00|O marcador adapta a tentativa de bote após erros no duelo|Isolar a contribuição do pé dominante|
|Interceptações|9,70|9,70|0,00|1.998 de 2.163 amostras fechadas em jogo aberto|Melhorar a transição após uma interceptação desviada|
|Construção coletiva|9,90|9,90|0,00|37 triangulações em 12 partidas contra 60|Recuperar combinações de terceiro homem e trocas longas|
|Bloqueios|9,75|9,75|0,00|As trajetórias de luva passaram a registrar componentes de velocidade|Medir e corrigir todos os desvios tangenciais antes da linha|
|Bola aérea|9,80|9,80|0,00|Precisão da cabeçada varia com distância e desequilíbrio|Validar altura e domínio em contato com dois zagueiros|
|Bolas paradas|9,90|9,90|0,00|45 de 46 saídas curtas fechadas, 51 preparações medidas|Recuperar a saída restante e diminuir distância até a bola|
|Torcida e pressão|9,30|9,30|0,00|Coberturas e refletores distintos nos 13 estádios|Isolar influência psicológica de mando e torcida|
|Equilíbrio da Liga|9,50|9,50|0,00|Calendário simulado no navegador com 80 clubes|Comparar acesso, queda e finanças sob várias temporadas|
|Adaptação coletiva|9,80|9,80|0,00|368 de 1.212 recuperações, laterais 35 de 115|Melhorar continuidade dos volantes e manter a cobertura se a pressão falhar|

## 55 telas

|ID|Área|Tela|Visual|Responsividade|Geral|Δ V/R/G|Evidência|Para chegar a 10|
|---|---|---|---|---|---|---|---|---|
|0|FutTera|Início|9,55 → 9,55|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · Menu carregado|Simular queda de conexão durante atualização do aplicativo|
|1|Copa|Campeonato|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Fluxos após amistoso|Testar todas as fases em janela baixa|
|2|Copa|Criar campeonato|9,60 → 9,60|9,65 → 9,65|9,65 → 9,65|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Fluxos após amistoso|Testar todas as fases em janela baixa|
|3|Copa|Amistoso|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · Fluxo de amistoso em roteiro separado|Evitar espera sob carga e conferir teclado virtual|
|4|Copa|Ao Vivo|9,95 → 9,95|9,60 → 9,60|9,95 → 9,95|0 / 0 / 0|11/11 · Primeira janela ao vivo reduzida|Sustentar 60 FPS e medir atrasos no primeiro minuto|
|5|Copa|Apresentação|9,80 → 9,80|9,60 → 9,60|9,65 → 9,65|0 / 0 / 0|11/11 · Textura do estádio local|Percurso completo pelo teclado|
|6|Copa|Fim de jogo|9,50 → 9,50|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Fluxos após amistoso|Próxima partida em janela baixa|
|7|Copa|Replay|9,75 → 9,75|9,50 → 9,50|9,95 → 9,95|0 / 0 / 0|11/11 · Passada com apoio variável|Legendas nas trocas rápidas|
|8|Copa|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Manter os filtros visíveis em listas extensas|
|9|Copa|Carta do atleta|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Zoom com janela baixa|
|10|Copa|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|0 / 0 / 0|11/11 · Identidades preservadas|Verificar escudos com alto contraste|
|11|Copa|Tática|9,55 → 9,55|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Apresentação da formação|Rever arraste nas bordas|
|12|Copa|Editar elenco|9,55 → 9,55|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Revisão de alterações antes de gravar|Verificar mudanças em reservas, números e funções|
|13|Copa|Mercado|9,65 → 9,65|9,55 → 9,55|9,60 → 9,60|0 / 0 / 0|11/11 · Comparação por cinco atributos|Comparar o efeito financeiro e testar zoom de 200%|
|14|Copa|Histórico|9,60 → 9,60|9,50 → 9,50|9,70 → 9,70|0 / 0 / 0|11/11 · Vitórias e empates no filtro|Medir desempenho do filtro em arquivos de décadas|
|15|Copa|Almanaque|9,50 → 9,50|9,40 → 9,40|9,35 → 9,35|0 / 0 / 0|11/11 · Campanhas por clube e edição|Distinguir visualmente temporadas incompletas|
|16|Copa|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Comparação por 90 minutos|Leitura dos gráficos sem cor|
|17|Copa|Imprensa|9,55 → 9,55|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Caderno por clube|Narrar tendências contra adversários de forças diferentes|
|18|Copa|Hall da Fama|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Títulos por campeão|Comparar campeões em diversas divisões|
|19|Copa|Artilharia e Elencos|9,40 → 9,40|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Busca e pódio|Fixar filtros em acervo longo|
|20|Copa|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Conferir nomes nas laterais|
|21|Copa|Inscrições|9,60 → 9,60|9,60 → 9,60|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Destacar vagas restantes|
|22|FutTera|Configurações|9,45 → 9,45|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Contraste, tamanho de texto e movimento|Cobrir todos os diálogos com fonte ampliada e leitor de tela|
|23|FutTera|Estúdio da TV|9,35 → 9,35|9,30 → 9,30|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Testar prévia com chat|
|24|Copa|Cerimônia|9,85 → 9,85|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Pódio em movimento reduzido|
|25|Liga|Campeonato|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|0 / 0 / 0|11/11 · Quatro divisões no cliente|Destacar acesso e descenso|
|26|Liga|Tabela|9,50 → 9,50|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · Tabela atualizada a cada rodada|Fixar cabeçalhos e manter filtros durante navegação|
|27|Liga|Rodadas|9,55 → 9,55|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · Calendário no Chromium|Navegar o calendário inteiro pelo teclado|
|28|Liga|Notas do jogo|9,65 → 9,65|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Explicar critérios e empates nas notas|
|29|Liga|Amistoso|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Amistoso e retorno em roteiro separado|Trocar escalação usando teclado virtual|
|30|Liga|Ao Vivo|9,90 → 9,90|9,55 → 9,55|9,85 → 9,85|0 / 0 / 0|11/11 · Preparação antecipada no worker|Validar os movimentos a 4× em dispositivo modesto|
|31|Liga|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Manter os filtros visíveis em listas extensas|
|32|Liga|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|0 / 0 / 0|11/11 · Revisão do elenco|Conferir nomes extensos|
|33|Liga|Mercado|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · Duelo de atributos|Testar elencos extensos e seleção sem mouse|
|34|Liga|Histórico|9,75 → 9,75|9,65 → 9,65|9,85 → 9,85|0 / 0 / 0|11/11 · Balanço da dupla|Manter dupla após troca de temporada|
|35|Liga|Almanaque|9,75 → 9,75|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · Campanhas por temporada|Comparar campanhas entre divisões diferentes|
|36|Liga|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Comparação por 90 minutos|Eixos pelo teclado|
|37|Liga|Imprensa|9,65 → 9,65|9,45 → 9,45|9,60 → 9,60|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Caderno por clube|Narrar tendências contra adversários de forças diferentes|
|38|Liga|Hall da Fama|9,50 → 9,50|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Títulos por campeão|Comparar campeões em diversas divisões|
|39|Liga|Artilharia e Elencos|9,55 → 9,55|9,35 → 9,35|9,65 → 9,65|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Busca e pódio|Evitar quebra de coluna numérica|
|40|TV|Convite e nick|9,50 → 9,50|9,35 → 9,35|9,30 → 9,30|0 / 0 / 0|11/11 · WebKit e login|Perfil expirado e sessão com duas abas|
|41|TV|Espera|9,45 → 9,45|9,30 → 9,30|9,25 → 9,25|0 / 0 / 0|11/11 · Espera e nova partida|Indicar espera pelo organizador|
|42|TV|Apresentação|9,85 → 9,85|9,55 → 9,55|9,75 → 9,75|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Apresentação por linhas|Testar pular com teclado|
|43|TV|Transmissão|9,95 → 9,95|9,55 → 9,55|9,95 → 9,95|0 / 0 / 0|11/11 · Reconexão após replay|Medir atraso entre dispositivos móveis|
|44|TV|Chat|9,35 → 9,35|9,25 → 9,25|9,35 → 9,35|0 / 0 / 0|11/11 · Foco e composição de mensagens|Cobrir mensagens longas e leitor de tela|
|45|TV|Chaveamento|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · Navegação por foco|Percurso longo por teclado|
|46|TV|Estatísticas|9,60 → 9,60|9,35 → 9,35|9,55 → 9,55|0 / 0 / 0|11/11 · Colunas numéricas alinhadas|Nomes em colunas estreitas|
|47|TV|Jogadores|9,40 → 9,40|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Comparar reservas e titulares|
|48|TV|Súmula e estatísticas|9,55 → 9,55|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Avançar e voltar na súmula|Manter cabeçalho durante rolagem|
|49|TV|Súmula e acontecimentos|9,55 → 9,55|9,40 → 9,40|9,70 → 9,70|0 / 0 / 0|11/11 · Retorno ao vivo no WebKit|Voltar ao lance após replay|
|50|TV|Súmula e notas|9,55 → 9,55|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Avançar e voltar na súmula|Alinhar notas e nomes longos|
|51|TV|Artilharia|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Pesquisa por atleta ou clube|Preservar posição ao trocar série|
|52|TV|Apostas|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — Teste de saldo e anulação|Conferência visual de saldo durante reconexão|
|53|TV|Encerramento|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · Acesso à próxima partida|Destacar retorno à sala|
|54|TV|Final e taça|9,95 → 9,95|9,50 → 9,50|9,65 → 9,65|0 / 0 / 0|11/11 · Geometria atual. Referência anterior — 11 resoluções, sem reconstrução própria|Taça no Windows a 150%|

## Integração posterior

A main recebeu 7d2ec67 durante a publicação. Foi preservado o desvio de companheiros em faltas do motor compartilhado. As medições acima antecedem essa mudança. Uma sexta branch adicional permaneceu fora do envio.

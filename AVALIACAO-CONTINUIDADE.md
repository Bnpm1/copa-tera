# FutTera • continuidade em 19/12/2026

Base c5b2fda. Implementação inicial 02474e0 e revisão 68bd7e8 de sobras e histórico. O histórico pessoal foi preservado no ambiente de trabalho. O [registro técnico](revisao-campo/REGISTRO-TECNICO.txt) acompanha os blocos publicados.

[Dados e pares](continuidade/amostras.json) · [Todos os chutes](continuidade/chutes.csv) · [66 gols anteriores](continuidade/gols-66.csv) · [605 inspeções](continuidade/matriz.csv) · [Painel móvel](continuidade/celular.jpg) · [Painel de computador](continuidade/pc.jpg)

## Uso depois do amistoso

Os testes de entrada sobre c5b2fda não reproduziram o bloqueio. A correção anterior liberava o estado de partida, retirava a tela cheia e preservava a navegação após falha no carregamento de uma tela. O resultado permite abrir a Liga ou criar ou retomar uma Copa. O teste em produção cobriu resultado rápido, pulo, término natural a 4×, cancelamento do sorteio, retorno ao torneio ativo e primeira partida. A bateria de indisponibilidade provocou uma falha de módulo, com o menu acessível, Liga e montagem de Copa disponíveis. Uma instalação antiga do usuário e seus arquivos locais não foram inspecionados.

No mercado, a escolha de fundamento ordena três candidatos por lado, respeita filtros e permite desfazer a seleção antes da troca. O teste selecionou e desmarcou dois atletas. O catálogo liga os líderes à ficha. O editor informa efetivo e demanda por setor. A recuperação de dados separa o estado em uso da cópia escolhida. Imprensa, tabela, rodadas e notas exibem sequência de placares. O almanaque navega por edição e o Hall permite consultar títulos por clube. No histórico, o destaque e os placares filtrados apontavam para uma lista diferente da que autorizava o diálogo. Ambos agora abrem a súmula. O teste de 360 px passou com competição e dois clubes selecionados.

## Campo

O volante tem uma decisão após domínio confirmado. A rota pondera visão, adversários, espaço no terceiro homem e a saída seguinte. A sequência dura até três decisões e pode ser abandonada. A troca lateral tem compensação no setor deixado. O primeiro pressionador, a proteção central e o marcador que corta a próxima saída ocupam funções distintas. A linha intermediária encurta quando fica sem quem saiu à pressão. O modelo projeta trajetos locais e não resolve uma árvore completa de respostas adversárias.

|Amostra|Pós-perda em 5 s|Após perda de lateral|Continuidade de VOL|
|---|---:|---:|---:|
|6 anteriores|61/243|3/28|1/8|
|6 intermediários|64/239|5/28|5/9|
|6 finais|59/227 (25,99%)|3/18 (16,67%)|1/5 (20,00%)|
|30 anteriores|274/1120 (24,46%)|21/91 (23,08%)|13/28 (46,43%)|
|30 finais|304/1166 (26,07%)|32/104 (30,77%)|26/41 (63,41%)|

Amostra ampliada com `node scripts/transicoes.mjs 7831451 30`, em ambos os motores. A recuperação é da equipe depois que o lateral perde a posse. A continuidade exige passe ou finalização no próximo evento sem reinício. Os seis jogos são sensíveis à sequência de eventos e não provam melhora sustentada sozinhos.

Nos 12 jogos detalhados, 1.138 minutos, 524.243 amostras de reprodução, 105 de 105 contatos confirmados e zero falhas de trajetória ou resultado. Fechamento aberto em 85,83% de 2.223 amostras contra 83,71%, abaixo dos 86,40% anteriores. Preparação com 57/60, distância até a bola de 42,40 para 37,01 dm e até o receptor de 53,48 para 47,60 dm. A preparação inclui o passe que antecede a infração, não equivale à distância regulamentar da barreira. Saída curta com 33/35 na base, 60/60 na versão intermediária e 49/51 na final. Semente 9405824 incluiu o jogo 4.

### Inferioridade

Média simples dos 18 confrontos de 66,43 para 58,97 dm. Há 15 reduções e três aumentos sobre c5b2fda. Todos os valores ficaram abaixo de 6820def. Cada semente é a base do grupo. O teste acrescenta a parte inteira do índice dividido por dois e alterna o lado. A distribuição de amostras por jogo varia.

|Base|Cenário|6820def|c5b2fda|Atual|Δ dm|Amostras|
|---|---:|---:|---:|---:|---:|---:|
|723580|0|112,91|56,78|47,11|-9,67|115|
|723580|1|106,55|68,22|55,20|-13,02|142|
|723580|2|90,75|66,05|49,06|-16,99|95|
|723580|3|79,08|57,21|53,89|-3,32|103|
|723580|4|107,48|66,72|56,56|-10,16|112|
|723580|5|71,47|59,35|48,57|-10,78|130|
|98193|0|86,09|55,65|61,99|6,34|123|
|98193|1|92,80|59,73|66,11|6,38|112|
|98193|2|101,68|70,12|58,10|-12,02|116|
|98193|3|106,36|72,55|61,66|-10,89|99|
|98193|4|81,15|71,21|51,23|-19,98|103|
|98193|5|100,08|63,18|54,59|-8,59|95|
|121217|0|86,65|60,37|63,52|3,15|83|
|121217|1|122,30|65,36|63,62|-1,74|132|
|121217|2|93,37|79,29|68,88|-10,41|128|
|121217|3|86,34|81,90|81,22|-0,68|69|
|121217|4|96,74|75,19|64,46|-10,73|122|
|121217|5|79,92|66,91|55,75|-11,16|116|

Na segunda configuração, retirando os índices 2 e 3 em vez dos dois últimos, as distâncias em dm foram 45,82, 37,60, 38,01, 71,22, 33,67, 39,89. As três pioras da primeira configuração continuam abertas. A pressão depende da função perdida e a amostra de cada cenário difere.

### Goleiros e física

Os três casos profundos entre as 66 interseções anteriores eram pênaltis. Os demais somaram 21 tangenciais e 42 parciais. O CSV classifica cada chute pela margem e indica a verificação necessária. A classificação é geométrica, sem afirmar que toda sobreposição deveria resultar em defesa. O arquivo histórico [de câmera lenta](revisao-campo/luvas.html) corresponde a outro lote de 51 casos.

Agora um contato antes da linha pode reverter o gol em pênalti durante o jogo. O plano conserva a probabilidade bruta e a calibrada. A primeira implementação deixou o xG divergente no plano e na ação em sete cobranças. Após corrigir ambos, o teste original passou. A disputa por pênaltis continua separada. Também há previsão de resultado em parte dos chutes. O goleiro usa a perna de apoio, inclina o tronco, abre o segundo braço e recupera o apoio após cair. O teste pareado de 48 trajetórias passou de 44/26 a 44/29 em repouso e após mergulho. Foram respectivamente 8/2 a 360 ms, 12/6 a 620 ms, 12/9 a 1.050 ms e 12/12 a 1.750 ms, com 12 pares em cada tempo.

|Indicador|Anterior 300|Intermediário 300|Final 300|Final 100|
|---|---:|---:|---:|---:|
|Defesas|1010|934|975|279|
|Mãos / pés / corpo|701 / 303 / 6|592 / 286 / 56|639 / 277 / 59|178 / 79 / 22|
|Contato geométrico|1010|934|975|279|
|Consecutivas|9|14|6|3|
|Sobras do ataque|38/193 (19,69%)|54/185 (29,19%)|30/185 (16,22%)|4/39 (10,26%)|
|Gol com interseção|50|44|30|11|
|Recepção após corrida falsa|46/1241 (3,71%)|45/1181 (3,81%)|60/1140 (5,26%)|14/397 (3,53%)|

A primeira alteração piorou a segunda bola. O pé agora pode mudar o ângulo do impulso dentro do limite de apoio. Os dois lados disputam a sobra nos primeiros 350 ms, um atleta atacando o ponto de queda e outro protegendo a sequência. As sobras retomadas pelo ataque com chute seguinte passaram de 22 para 39 na intermediária e 18 na final. A contagem de defesas em sequência depende de haver novo chute. Nos pares de corridas falsas houve uma recepção de cada lado em 12 pares elegíveis, sem vantagem causal demonstrada.

### Finalizações

Cada célula mostra chutes / gols / xG / Brier. Brier menor indica menor erro quadrático. A soma de xG pode se aproximar do total de gols mesmo com pior previsão individual. Correções por técnica usam os 300 anteriores, com regularização equivalente a 60 gols. Pênaltis usam o lote intermediário dos 300. Os 100 usam outras sementes já conhecidas da bateria passada e não entraram no ajuste. Não são uma nova validação cega.

|Contexto|Anterior 300|Atual 300|Anterior 100|Atual 100|
|---|---:|---:|---:|---:|
|Total|3771 / 576 / 622,27 / 0.0908|3664 / 590 / 580,27 / 0.1014|1246 / 204 / 206,28 / 0.0983|1139 / 200 / 181,41 / 0.1102|
|cabeça|286 / 52 / 54,15 / 0.1482|269 / 61 / 51,18 / 0.1656|106 / 21 / 18,70 / 0.1493|89 / 23 / 17,10 / 0.1924|
|cavadinha|137 / 53 / 53,28 / 0.2177|133 / 53 / 50,50 / 0.2131|48 / 21 / 20,96 / 0.2564|38 / 11 / 14,21 / 0.2027|
|colocada|172 / 20 / 30,16 / 0.0947|214 / 39 / 37,04 / 0.1295|77 / 7 / 11,98 / 0.0766|57 / 12 / 8,75 / 0.1499|
|coxa|57 / 7 / 13,30 / 0.1055|60 / 12 / 13,24 / 0.1549|14 / 2 / 2,70 / 0.1365|16 / 6 / 3,87 / 0.2463|
|forte|1318 / 126 / 140,61 / 0.0694|1330 / 138 / 135,57 / 0.0705|407 / 49 / 42,49 / 0.0863|402 / 47 / 40,75 / 0.0848|
|Falta|134 / 1 / 3,30 / 0.0076|84 / 0 / 2,00 / 0.0006|37 / 0 / 0,90 / 0.0007|28 / 0 / 0,66 / 0.0006|
|peito|353 / 51 / 40,21 / 0.1188|342 / 47 / 43,40 / 0.1117|108 / 11 / 12,65 / 0.0869|112 / 16 / 13,83 / 0.1178|
|Pênalti|144 / 123 / 126,48 / 0.1250|140 / 95 / 112,44 / 0.2243|47 / 40 / 40,52 / 0.1117|46 / 34 / 36,99 / 0.1881|
|rasteira|1170 / 143 / 160,79 / 0.0815|1092 / 145 / 134,90 / 0.0897|402 / 53 / 55,38 / 0.0915|351 / 51 / 45,23 / 0.0919|
|Depois da sobra|177 / 66 / 69,16 / 0.1991|154 / 57 / 60,99 / 0.2043|65 / 28 / 24,99 / 0.2406|45 / 17 / 16,49 / 0.1806|

## Desempenho e preservação

O build de produção com Vite concluiu o pré-teste de equilíbrio e a compilação. Entrada de 397,05 para 390,22 kB, gzip de 150,01 para 147,88 kB. Separação de criação do campeonato, mudanças da Liga, giro da rodada e análise da partida. O tamanho refere-se à entrada e não à soma dos módulos. Houve reaproveitamento de textura do estádio e limite de camisas em cache. O corpo gira em oito direções, o número mantém leitura e os uniformes usam as cores dos clubes. Limoeiro recebeu campo próprio.

|Velocidade|Antes|Teste 1|Teste 2|Média|P95 dos intervalos em ms nas duas coletas|
|---|---:|---:|---:|---:|---:|
|0.5×|56,40|55,60|58,19|56,89|25,60 / 18,90|
|1×|58,20|55,00|57,60|56,30|22,80 / 18,00|
|2×|58,23|57,58|54,94|56,26|20,60 / 20,00|
|4×|56,80|56,40|57,80|57,10|22,10 / 21,10|

A coleta de cinco segundos por velocidade conta desenhos do campo no Chromium Linux sem interface. O resultado não garante apresentação física de cada quadro. Em quatro passagens por dez telas de produção, após coleta de lixo, o heap foi 4.818, 4.879, 4.911 e 4.931 KiB.

O retransmissor recebeu dez espectadores com 72 mil entregas em 240,02 segundos reais e 24 trocas de partida curta. A leitura inicial foi 47.960 KiB e a última, 54.656 KiB. O outro teste levou 82,25 segundos para 7.200 segundos simulados. Não há ensaio de várias horas reais. No espectador, os pacotes recebidos em rajada agora recuperam o espaçamento entre posições ainda não mostradas. A TV descarta quadros antigos. WebKit 26 Linux confirmou queda e retomada no replay, salto de sequência, descarte de quadro atrasado, saída do replay, nova partida, recarga e login. Não mede a latência entre monitores físicos nem perda contínua de pacotes na rede de trabalho.

Foram exercitados os formatos com 13 clubes, 78 jogos, restauração, migração e 380 partidas da Série D, além da Liga com quatro divisões e 80 clubes. Os testes do servidor cobriram ingresso tardio, isolamento de perfis, pausa, fim, carteira, repetição, odds, múltipla, anulação e classificação. Os elencos e as imagens originais foram mantidos. Não foram usados dados financeiros reais.

### Reprodução

- Para cada lote descrito em amostras.json, usar `node scripts/radar-regression.mjs 0 25 SEMENTE STRESS MODO --audit`. Os 12 primeiros são comparáveis e os quatro finais independentes. Metade em modo progressivo e metade com atributos variados.
- Rodar `node scripts/radar-regression.mjs 0 6 9234117 true full` e `node scripts/radar-regression.mjs 0 6 9405824 true live`. Executar também segunda-defesa, marcacao-receptor, duelos-dirigidos e transicoes em scripts.
- Executar `npm run build`, scripts/apos-amistoso.mjs e os testes de scripts/pc para saídas, painel indisponível, consultas, produção, review, reconectar e clock. Para medir o retransmissor no Linux, usar `TV_REALTIME=1 node scripts/pc/memoria.mjs`.
- Os painéis seguem IDs crescentes por linha. As 605 verificações em Chromium mediram presença de conteúdo, transbordamento da página e corte nos botões visíveis. Dois erros 504 de cache do Vite foram repetidos isoladamente. As 17 formações para ambos os lados passaram. Zoom CSS a 125% e 150% não equivale a Windows nativo. Windows e Safari real ficaram pendentes.

## Avaliação

Notas editoriais na escala anterior. A variação mínima adotada foi 0,05, sem bônus pelo simples fato de passar em testes. A nota geral é um julgamento de uso de cada tela. Não é a média de IA e aparência. Sem comparação verificável, a referência anterior foi conservada. As telas 0–24 são do aplicativo e Copa, 25–39 da Liga e 40–54 da Tera TV.

|Dimensão|Anterior|Atual|Δ|
|---|---:|---:|---:|
|IA|9,700|9,710|0,010|
|Visual|9,575|9,590|0,015|
|Responsividade|9,444|9,444|0,000|
|Geral|9,521|9,538|0,017|

### 21 critérios de IA

|Critério|Anterior|Atual|Δ|Evidência e limite|
|---|---:|---:|---:|---|
|Escolha de passe|9,85|9,85|0,00|Encadeia até três decisões com pressão e visão. Falta controlar o mesmo marcador e a opção descartada.|
|Memória dos duelos|9,50|9,50|0,00|Mantém memória por adversário. Falta comparar o duelo repetido com memória desligada.|
|Recuperação do goleiro|9,75|9,80|+0,05|29/48 após queda contra 26/48. Continua abaixo de 44 em repouso.|
|Segunda bola|9,75|9,80|+0,05|Jogadores começam a disputa durante o desvio. Ainda faltam testes pareados com três perseguidores.|
|Inércia|9,75|9,75|0,00|Movimento no rebote depende de cansaço e reação. Faltam curvas com chuva e fadiga elevada.|
|Corrida falsa|9,65|9,65|0,00|60/1140 nas partidas. Pares não isolam ganho consistente.|
|Domínio de bola|9,75|9,75|0,00|Teste de controle e amostragem nas quatro velocidades. Falta domínio sob contato de costas.|
|Orientação corporal|9,50|9,55|+0,05|Camisa e corpo acompanham oito rumos. As transições entre rumos ainda são discretas.|
|Decisão defensiva|9,95|9,95|0,00|Cobertura em camadas e compactação média. Alguns pares pioraram e o fechamento ficou abaixo de 86,40%.|
|Cara a cara|9,70|9,70|0,00|59 bloqueios de tronco. Não há isolamento de situações cara a cara.|
|Personalidade dos técnicos|9,55|9,55|0,00|O plano usa a largura e o risco. Faltam confrontos de técnicos com elencos iguais.|
|Contato físico|9,80|9,80|0,00|Disputa após impacto mudou. Não houve revisão integral das colisões múltiplas.|
|Dribles|9,60|9,60|0,00|Sem comparação de dribles equivalentes com adversário em recuperação.|
|Interceptações|9,70|9,70|0,00|Pressão fecha a saída alternativa. É preciso separar a interceptação do desarme.|
|Construção coletiva|9,90|9,90|0,00|Volante oferece saída e projeta terceiro homem. A amostra curta variou com a trajetória das sobras.|
|Bloqueios|9,70|9,75|+0,05|Contato pode reverter gol de pênalti. Persistem interseções e previsão inicial do resultado.|
|Bola aérea|9,80|9,80|0,00|Cruzamentos e disputas mantidos. Falta testar tráfego aéreo com três jogadores.|
|Bolas paradas|9,90|9,90|0,00|Aproximação antes da falta melhorou. A cobertura da cobrança curta não foi perfeita.|
|Torcida e pressão|9,30|9,30|0,00|Campo diferenciado. Não há teste de resposta emocional ao público.|
|Equilíbrio da Liga|9,50|9,50|0,00|380 jogos da Série D e migração. Faltam ciclos completos com acesso e queda.|
|Adaptação coletiva|9,80|9,80|0,00|Rota expira na perda de posse. A aprendizagem persistente e seu efeito causal continuam sem validação.|

### 55 telas

|ID|Tela|Visual|Responsividade|Geral|Evidência|Falta para 10|
|---|---|---|---|---|---|---|
|0|Início|9,55 → 9,55 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Menu acessível sem o módulo de elenco|Simular queda de conexão durante atualização do aplicativo|
|1|Campeonato|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|Sorteio e primeira partida, com 13 clubes|Testar todas as fases em janela baixa|
|2|Criar campeonato|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|9,65 → 9,65 (0,00)|Sorteio e primeira partida, com 13 clubes|Testar todas as fases em janela baixa|
|3|Amistoso|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Ações de saída no resultado em 11 tamanhos|Trocar escalação usando teclado virtual|
|4|Ao Vivo|9,90 → 9,95 (+0,05)|9,60 → 9,60 (0,00)|9,95 → 9,95 (0,00)|Cor do uniforme, orientação e gramado por estádio|Validar os movimentos a 4× em dispositivo modesto|
|5|Apresentação|9,80 → 9,80 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|34 combinações de linhas e entrada|Percurso completo pelo teclado|
|6|Fim de jogo|9,50 → 9,50 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Próxima partida em janela baixa|
|7|Replay|9,75 → 9,75 (0,00)|9,50 → 9,50 (0,00)|9,95 → 9,95 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Legendas nas trocas rápidas|
|8|Jogadores|9,50 → 9,55 (+0,05)|9,35 → 9,35 (0,00)|9,35 → 9,40 (+0,05)|Três líderes pelo atributo com acesso à ficha|Manter os filtros visíveis em listas extensas|
|9|Carta do atleta|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Zoom com janela baixa|
|10|Times e identidade|9,90 → 9,90 (0,00)|9,75 → 9,75 (0,00)|9,85 → 9,85 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Verificar escudos com alto contraste|
|11|Tática|9,55 → 9,55 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Rever arraste nas bordas|
|12|Editar elenco|9,50 → 9,55 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,40 (+0,05)|Demanda de titulares por setor, comparada à formação|Avaliar goleiro improvisado e edição simultânea de reservas|
|13|Mercado|9,60 → 9,65 (+0,05)|9,55 → 9,55 (0,00)|9,55 → 9,60 (+0,05)|Seis candidatos, ordenação por fundamento e seleção reversível|Conferir trocas em elencos muito grandes e teclado virtual|
|14|Histórico|9,55 → 9,60 (+0,05)|9,50 → 9,50 (0,00)|9,60 → 9,70 (+0,10)|Confronto entre dois clubes e súmula pelo placar. Teste a 360 px|Persistir dupla por competição e medir décadas de arquivo|
|15|Almanaque|9,45 → 9,50 (+0,05)|9,40 → 9,40 (0,00)|9,30 → 9,35 (+0,05)|Seleção direta de edição no acervo|Explicar comparações quando uma edição está incompleta|
|16|Impacto e Dados|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Leitura dos gráficos sem cor|
|17|Imprensa|9,50 → 9,55 (+0,05)|9,35 → 9,35 (0,00)|9,40 → 9,45 (+0,05)|Forma recente dos dois clubes e gols sofridos|Narrar tendências contra adversários de forças diferentes|
|18|Hall da Fama|9,55 → 9,55 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,40 (+0,05)|Consulta por clube vencedor|Comparar campeões em diversas divisões|
|19|Artilharia e Elencos|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Fixar filtros em acervo longo|
|20|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Conferir nomes nas laterais|
|21|Inscrições|9,60 → 9,60 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Destacar vagas restantes|
|22|Configurações|9,40 → 9,45 (+0,05)|9,30 → 9,30 (0,00)|9,30 → 9,35 (+0,05)|Estado atual ao lado da cópia selecionada|Recuperação assistida de arquivo inválido|
|23|Estúdio da TV|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Testar prévia com chat|
|24|Cerimônia|9,85 → 9,85 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Pódio em movimento reduzido|
|25|Campeonato|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Destacar acesso e descenso|
|26|Tabela|9,50 → 9,50 (0,00)|9,35 → 9,35 (0,00)|9,40 → 9,45 (+0,05)|Sequência do clube acompanhado|Fixar cabeçalho durante rolagem|
|27|Rodadas|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,60 (+0,05)|Série de placares até a rodada escolhida|Navegar o calendário inteiro pelo teclado|
|28|Notas do jogo|9,60 → 9,65 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,55 (+0,05)|Momento dos dois times na rodada da partida|Explicar critérios e empates nas notas|
|29|Amistoso|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|Ações de saída no resultado em 11 tamanhos|Trocar escalação usando teclado virtual|
|30|Ao Vivo|9,85 → 9,90 (+0,05)|9,55 → 9,55 (0,00)|9,85 → 9,85 (0,00)|Cor do uniforme, orientação e gramado por estádio|Validar os movimentos a 4× em dispositivo modesto|
|31|Jogadores|9,50 → 9,55 (+0,05)|9,35 → 9,35 (0,00)|9,35 → 9,40 (+0,05)|Três líderes pelo atributo com acesso à ficha|Manter os filtros visíveis em listas extensas|
|32|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Conferir nomes extensos|
|33|Mercado|9,50 → 9,55 (+0,05)|9,50 → 9,50 (0,00)|9,45 → 9,50 (+0,05)|Seis candidatos, ordenação por fundamento e seleção reversível|Conferir trocas em elencos muito grandes e teclado virtual|
|34|Histórico|9,70 → 9,75 (+0,05)|9,65 → 9,65 (0,00)|9,75 → 9,85 (+0,10)|Confronto entre dois clubes e súmula pelo placar. Teste a 360 px|Persistir dupla por competição e medir décadas de arquivo|
|35|Almanaque|9,70 → 9,75 (+0,05)|9,50 → 9,50 (0,00)|9,55 → 9,60 (+0,05)|Seleção direta de edição no acervo|Explicar comparações quando uma edição está incompleta|
|36|Impacto e Dados|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Eixos pelo teclado|
|37|Imprensa|9,60 → 9,65 (+0,05)|9,45 → 9,45 (0,00)|9,55 → 9,60 (+0,05)|Forma recente dos dois clubes e gols sofridos|Narrar tendências contra adversários de forças diferentes|
|38|Hall da Fama|9,50 → 9,50 (0,00)|9,30 → 9,30 (0,00)|9,30 → 9,35 (+0,05)|Consulta por clube vencedor|Comparar campeões em diversas divisões|
|39|Artilharia e Elencos|9,55 → 9,55 (0,00)|9,35 → 9,35 (0,00)|9,65 → 9,65 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Evitar quebra de coluna numérica|
|40|Convite e nick|9,50 → 9,50 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|WebKit retomou apelido após recarga|Perfil expirado e sessão com duas abas|
|41|Espera|9,45 → 9,45 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Indicar espera pelo organizador|
|42|Apresentação|9,85 → 9,85 (0,00)|9,55 → 9,55 (0,00)|9,75 → 9,75 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Testar pular com teclado|
|43|Transmissão|9,90 → 9,95 (+0,05)|9,55 → 9,55 (0,00)|9,95 → 9,95 (0,00)|Uniformes, orientação e espaçamento após rajada|Comparar atraso entre telas físicas na rede do usuário|
|44|Chat|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Testar apelidos longos com foco no envio|
|45|Chaveamento|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Percurso longo por teclado|
|46|Estatísticas|9,60 → 9,60 (0,00)|9,35 → 9,35 (0,00)|9,55 → 9,55 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Nomes em colunas estreitas|
|47|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Comparar reservas e titulares|
|48|Súmula e estatísticas|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Manter cabeçalho durante rolagem|
|49|Súmula e acontecimentos|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Voltar ao lance após replay|
|50|Súmula e notas|9,55 → 9,55 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Alinhar notas e nomes longos|
|51|Artilharia|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Preservar posição ao trocar série|
|52|Apostas|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|Servidor testado com liquidação, anulação e múltipla|Conferência visual de saldo durante reconexão|
|53|Encerramento|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Destacar retorno à sala|
|54|Final e taça|9,95 → 9,95 (0,00)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|11 tamanhos sem transbordamento ou corte nos botões medidos|Taça no Windows a 150%|


## Pendências por prioridade

1. A pressão melhorou na série de 30 partidas, mas a continuidade dos volantes ainda varia. Repetir os três pares piores de 9 contra 11 com os mesmos expulsos e congelar a trajetória adversária. Medir ganho da corrida falsa por recepção efetiva. Separar treino e avaliação em sementes inéditas.
2. Isolar o efeito do técnico mantendo os mesmos atletas, desligar aprendizagem em um grupo de controle e testar rotinas de lateral, tiro de meta, escanteio e falta contra marcação adaptativa. As trocas posicionais locais não garantem compensação durante uma posse longa.
3. Separar previsão de intenção, trajetória e resultado também nos chutes ainda pré-selecionados e nas disputas de pênaltis. A queda de nove para seis defesas consecutivas acompanhou uma queda de 22 para 18 novas finalizações imediatas em sobras do goleiro. Isso não explica integralmente a regressão. O controle pareado melhorou em três defesas. Repetir com ângulos e inversões inéditos.
4. Nas 300 partidas, as interseções em pênaltis caíram de 19 para duas e não restou nenhuma margem de −3 dm ou mais profunda entre os 30 gols com sobreposição. Persistem 13 chutes fortes, 11 rasteiras, três de peito, dois pênaltis e uma colocada. O Brier passou de 0,090759 para 0,101351. A soma dos erros quadráticos em pênaltis subiu de 18,00 para 31,41 e nas colocadas de 16,29 para 27,72. A composição dos chutes mudou e o efeito de calibração não foi isolado. O agregado de gols mais próximo do xG não elimina essas falhas.
5. Rever contato entre vários jogadores, frenagem e giro sob fadiga. O teste da semente 9405824 sem erro não garante ausência de travamentos em todos os estados.
6. Restam telas sem reconstrução própria, animação articulada contínua, câmeras, entradas, premiação, clima e identidade completa por estádio. Os painéis de 55 telas são estados do ensaio, com clubes e resultados de teste. A configuração de imprensa do ensaio usa nomes curtos de escopo. Na aplicação aparecem edição, temporada e série.
7. Medir os quatro ritmos em hardware modesto, Windows nativo, Safari, transmissão por várias horas e perda real de pacotes. A matriz cobre 360×800, 390×844, 911×512, 1024×768, 1093×614, 1280×720, 1280×800, 1366×768, 1440×900, 1536×864 e 1920×1080. O tamanho da página e dos botões não mede toda a acessibilidade de cada fluxo.

Na amostra de 100, o xG ficou 18,59 abaixo dos 200 gols. O erro agregado anterior era 2,28 acima dos 204 gols. Houve subestimação de cabeça, rasteiras e chutes fortes. Esses resultados devem permanecer fora de qualquer ajuste futuro que volte a usar a mesma amostra para validar. Os quatro primeiros lotes de 25 jogos foram repetidos após a correção de consistência do plano de pênalti. Os quatro arquivos de auditoria coincidiram byte a byte.

Um ensaio adicional reaproveitou sprites de membros em 32 fases e três amplitudes. Nas duas coletas obteve 56,49, 55,70, 57,15 e 57,94 FPS. Foi descartado pela queda nos ritmos mais baixos, memória adicional e discretização do movimento. A versão publicada mantém passada contínua. Em relação à base inicial, 1× e 2× regrediram. A comparação é exploratória, sujeita à carga da máquina.


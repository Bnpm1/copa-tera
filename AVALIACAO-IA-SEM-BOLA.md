# FutTera • IA sem bola, goleiros e transmissão

19/12/2026 · Código d1ad0d2 · Comparação com 8af40c2 e [AVALIACAO-17-IA-TV.md](AVALIACAO-17-IA-TV.md).

## O que muda em campo

O primeiro defensor tenta fechar a direção da corrida. O companheiro que está entre o atacante e o gol protege o corredor interno. A escolha leva em conta quem já ficou para trás. Os jogadores de apoio passaram a usar de fato o destino calculado para escapar do marcador. A aceleração, a frenagem e o cansaço limitam a mudança de direção.

Na falta curta, além do receptor, há uma opção de retorno, uma corrida em profundidade e uma saída pela largura. O restante do time continua se movendo durante o passe. Na falta direta, defensores e atacantes se reposicionam enquanto a barreira é montada. Em cruzamentos, os atletas fora do duelo podem se movimentar. No lance de corrida falsa, a preferência de passe expira em duas ações e depende de visão, distância, espaço e posição legal.

## Comparação direta

Usei seis jogos completos e seis progressivos por versão, com as mesmas sementes e condições iniciais. As decisões mudam a sequência das partidas. O volume de lances pode variar. Movimento significa deslocamento mínimo de cinco unidades num campo de comprimento 1.000. O indicador de cobertura conta um defensor de linha mais próximo da própria meta que a bola e a menos de 105 unidades dela ao fim de uma condução com mais de oito unidades. É uma aproximação de cobertura, sem garantir o desarme.

|Indicador|8af40c2|Atual|
|---|---:|---:|
|Conduções analisadas|2.340|2.243|
|Defensor próximo à frente|66,1%|82,9%|
|Distância média ao defensor mais próximo|50,88|36,47|
|Companheiros em movimento por condução|5,56|6,53|
|Adversários em movimento por condução|6,07|7,48|
|Passes de falta curta observados|52|55|
|Companheiros em movimento durante o passe de falta|0,38|5,69|
|Pelo menos três companheiros em movimento na saída|3,8%|98,2%|
|Contatos confirmados|105/105|101/101|
|Pico de deslocamento normalizado|2,957381|2,958175|
|Excesso líquido de tempo programado|0 ms|0 ms|

A versão final percorreu 4.599 fases e 532.548 amostras de reprodução a 0,5×, 1×, 2× e 4×. O ritmo altera a apresentação. A IA usa o mesmo plano físico nas quatro velocidades. São amostras calculadas, sem medição de FPS em PC do trabalho.

## Goleiros, física e qualidade das chances

Reproduzi os 150 jogos da reserva anterior. Dos 118 gols com proximidade das luvas antes da linha, 37 eram chutes fortes, 31 pênaltis, 13 cabeceios, 12 domínios de peito, 11 rasteiras, 6 colocadas, 5 faltas e 3 domínios de coxa. Em 107 a trajetória entrou mais de cinco unidades na região estimada de alcance. Um contato geométrico por si só é insuficiente para comprovar defesa possível.

O goleiro agora estima o tempo até o ponto em que pode intervir, desconta atrasos de visão e reage de acordo com o deslocamento necessário. O esforço de recuperação continua ativo. O mergulho em gols de bola rolando deixou de alternar o lado conforme a paridade do minuto. Um desvio para escanteio no minuto 74 atravessou a linha entre as traves em um ensaio intermediário. Corrigi a trajetória curta da luva para sair por fora e repeti o caso com a semente 2201830616.

Ajustei o xG por tipo de finalização com 40 jogos de desenvolvimento e suavização de 12 gols esperados por técnica. O resultado do chute é independente dessa calibração. Uma amostra separada de 150 partidas, metade por modo, terminou com todas as verificações automáticas aprovadas. Houve 1.979 chutes, 351 gols, 374,77 xG, 510 defesas, 3 segundas defesas na mesma posse e 15 desvios para escanteio. Em 106 gols houve proximidade antes da linha. As reservas têm sementes diferentes. Não atribuo a redução de 118 para 106 exclusivamente ao goleiro.

**O xG ainda superestimou o total em 23,77 gols.** Chutes fortes somaram 127 gols para 139,78 esperados e cavadinhas 40 para 31,91. As faltas diretas tiveram apenas um gol em 57 finalizações. Repetir com outra amostra antes de alterar a taxa de conversão. O passe para a abertura de uma corrida falsa influenciou cinco escolhas em 150 jogos. Falta confirmar se essas decisões melhoram a posse e a chance seguinte.

## Quatro validações anteriores

|Validação|Estado e evidência|
|---|---|
|11 • Câmera lenta|Concluída na simulação. Inspeção dos comandos de desenho do campo em quatro lances, 145 amostras por lance equivalentes a 0,25× em 60 Hz. Corte, cabeceio, peito e coxa. Conferi quadros ampliados, corrigi o rótulo sobre o salto e repeti. A maior variação do fator de salto entre amostras foi inferior a 0,040.|
|22 • Windows e acessibilidade|Parcial. Reforcei foco, quebra de nomes, controles menores e redução de movimento. A rotina de teclado passou em seis verificações de setas, Home e End. Não houve sessão Windows nativa a 125% e 150% ou navegação visual completa nesta etapa.|
|23 • Reconexão com replay|Parcial. Duas conexões da mesma identidade recuperaram as súmulas com seis clipes de 02a9867 e sem clipe pelo servidor local. Em dois contextos JavaScriptCore as 156 posições da bola coincidiram em cada execução. Os clipes foram gerados pela versão anterior. Falta testar o navegador WebKit completo, com Canvas e reconexão simultâneos e arquivo de usuário. O ambiente Linux não permitiu iniciar o servidor gráfico local.|
|24 • Liga contínua|Concluída com uma carreira gerada pela versão de referência. 30 temporadas sucessivas sem reiniciar a Liga, 1.520 partidas por temporada e 45.600 no histórico. Conferi promoções, rebaixamentos, 20 clubes por divisão e contagem do arquivo. Ao fim, o heap após coleta era 154,6 MB. Nas leituras separadas do histórico recarregado houve 71–133 ms sem cache e menos de 0,03 ms com cache. Não foi utilizado um backup pessoal.|

## TV, controles e leitura

O receptor agrupa mensagens recebidas entre duas atualizações da tela e interpola altura, salto e posição no mesmo instante. O organizador evita serializar cada quadro duas vezes. O teste de relógio controlado cobriu mensagens duplicadas, rajada, pausa e inversão nas quatro velocidades. O teste real do servidor local cobriu reconexão. A medição de 176.110 quadros do relatório anterior não foi repetida aqui. O build passou com o alerta de arquivos maiores que 500 kB.

## 21 critérios técnicos

|Critério|Anterior → atual|Evidência e próximo teste|
|---|---|---|
|Escolha de passe|9,75 → 9,75|A visão recente expira na virada do tempo. Medir o aproveitamento dos passes por direção e risco.|
|Memória dos duelos|9,45 → 9,45|O efeito de enfrentar o mesmo marcador ainda precisa ser isolado.|
|Recuperação do goleiro|9,75 → 9,75|A leitura do chute considera a posição de intervenção e a visão bloqueada. Faltam duplas suficientes para mudar a nota de recuperação.|
|Segunda bola|9,75 → 9,75|Apoio e cobertura ficaram mais ativos. Ainda falta comparar as decisões após a segunda defesa.|
|Inércia|9,70 → 9,75|Aceleração e frenagem sem bola revisadas. Pico normalizado abaixo de 3 nas quatro velocidades.|
|Corrida falsa|9,60 → 9,60|O parceiro só tem prioridade quando o marcador segue o corredor e a rota continua visível e livre. Ainda faltam recepções comprovadas.|
|Domínio de bola|9,70 → 9,75|Amostras de peito e coxa com aterrissagem e transição até o chute.|
|Orientação corporal|9,45 → 9,45|Validar a direção do tronco e a leitura de passes às costas.|
|Decisão defensiva|9,75 → 9,85|Na amostra comparável, cobertura próxima à frente passou de 66,1% para 82,9%.|
|Cara a cara|9,65 → 9,70|Tempo de reação estimado até o plano do goleiro. Ainda há gols com proximidade das mãos.|
|Personalidade dos técnicos|9,50 → 9,50|Medir a distribuição de movimentos sob diferentes técnicos.|
|Contato físico|9,70 → 9,70|101 duelos confirmados. Ainda falta avaliação do peso do choque por pessoas jogando.|
|Dribles|9,60 → 9,60|Marcação mais próxima pode reduzir o espaço individual. Medir ações por nível de habilidade.|
|Interceptações|9,70 → 9,70|Medir cortes que geram posse e desvios que cedem a segunda bola.|
|Construção coletiva|9,70 → 9,80|Mais saídas laterais e de retorno e mais deslocamentos em apoio durante a condução.|
|Bloqueios|9,60 → 9,60|Manter os testes de rebote após bloqueio e reação da barreira.|
|Bola aérea|9,75 → 9,80|Quatro lances examinados a 0,25×, com rótulos mais altos nos duelos.|
|Bolas paradas|9,65 → 9,80|Nas faltas curtas, três ou mais apoios em movimento durante a saída passaram de 3,8% para 98,2%.|
|Torcida e pressão|9,30 → 9,30|Calibrar ruído e comportamento sob pressão com jogadores reais.|
|Equilíbrio da Liga|9,50 → 9,50|A carreira contínua passou. A distribuição de títulos e forças exige análise própria.|
|Adaptação coletiva|9,70 → 9,75|Cobertura e movimentação de jogadores sem bola revisadas. A distância entre setores em inferioridade ainda varia.|

## 55 telas

Em cada coluna aparecem as notas anterior e atual. São estimativas editoriais. A matriz completa das telas é a de 8af40c2. Mantive as notas sem uma nova verificação visual comparável. A revisão de campo sustenta a mudança nas notas visuais de Ao Vivo da Copa e Transmissão. As alterações de CSS continuam sem nova validação no PC real.

### Copa Tera

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Início|9,25 → 9,25|9,35 → 9,35|9,25 → 9,25|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Criar campeonato|9,55 → 9,55|9,65 → 9,65|9,60 → 9,60|
|Amistoso|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Ao Vivo|9,55 → 9,60|9,50 → 9,50|9,90 → 9,90|
|Apresentação|9,70 → 9,70|9,55 → 9,55|9,65 → 9,65|
|Fim de jogo|9,30 → 9,30|9,35 → 9,35|9,40 → 9,40|
|Replay|9,40 → 9,40|9,50 → 9,50|9,80 → 9,80|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|
|Carta do atleta|9,50 → 9,50|9,50 → 9,50|9,45 → 9,45|
|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|
|Tática|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|
|Editar elenco|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|
|Mercado|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|
|Histórico|9,40 → 9,40|9,50 → 9,50|9,55 → 9,55|
|Almanaque|9,35 → 9,35|9,40 → 9,40|9,30 → 9,30|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Imprensa|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|
|Hall da Fama|9,35 → 9,35|9,35 → 9,35|9,30 → 9,30|
|Artilharia e Elencos|9,25 → 9,25|9,30 → 9,30|9,35 → 9,35|
|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|
|Inscrições|9,55 → 9,55|9,60 → 9,60|9,50 → 9,50|
|Configurações|9,25 → 9,25|9,30 → 9,30|9,25 → 9,25|
|Estúdio da TV|9,30 → 9,30|9,30 → 9,30|9,40 → 9,40|
|Cerimônia|9,60 → 9,60|9,40 → 9,40|9,50 → 9,50|

### Liga Tera

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Campeonato|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Tabela|9,30 → 9,30|9,35 → 9,35|9,30 → 9,30|
|Rodadas|9,45 → 9,45|9,50 → 9,50|9,50 → 9,50|
|Notas do jogo|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|
|Amistoso|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|
|Ao Vivo|9,45 → 9,45|9,45 → 9,45|9,70 → 9,70|
|Jogadores|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|
|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|
|Mercado|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Histórico|9,55 → 9,55|9,65 → 9,65|9,70 → 9,70|
|Almanaque|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|
|Impacto e Dados|9,35 → 9,35|9,40 → 9,40|9,35 → 9,35|
|Imprensa|9,50 → 9,50|9,45 → 9,45|9,50 → 9,50|
|Hall da Fama|9,30 → 9,30|9,30 → 9,30|9,25 → 9,25|
|Artilharia e Elencos|9,20 → 9,20|9,25 → 9,25|9,45 → 9,45|

### Tera TV

|Tela|Visual|PC|Geral|
|---|---|---|---|
|Convite e nick|9,25 → 9,25|9,30 → 9,30|9,20 → 9,20|
|Espera|9,35 → 9,35|9,30 → 9,30|9,25 → 9,25|
|Apresentação|9,85 → 9,85|9,50 → 9,50|9,75 → 9,75|
|Transmissão|9,50 → 9,55|9,45 → 9,45|9,85 → 9,90|
|Chat|9,20 → 9,20|9,25 → 9,25|9,30 → 9,30|
|Chaveamento|9,40 → 9,40|9,45 → 9,45|9,50 → 9,50|
|Estatísticas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|
|Jogadores|9,35 → 9,35|9,35 → 9,35|9,50 → 9,50|
|Súmula e estatísticas|9,45 → 9,45|9,40 → 9,40|9,50 → 9,50|
|Súmula e acontecimentos|9,50 → 9,50|9,40 → 9,40|9,70 → 9,70|
|Súmula e notas|9,45 → 9,45|9,35 → 9,35|9,50 → 9,50|
|Artilharia|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|
|Apostas|9,30 → 9,30|9,35 → 9,35|9,35 → 9,35|
|Encerramento|9,40 → 9,40|9,40 → 9,40|9,40 → 9,40|
|Final e taça|9,75 → 9,75|9,50 → 9,50|9,65 → 9,65|

## Prioridades para aproximar o jogo da nota 10

1. **IA e goleiros.** Revisar os 106 gols com aproximação das mãos, em especial 36 chutes fortes e 28 pênaltis. Medir se a reação começou no tempo certo e se a bola passou acima ou ao lado da mão. Separar escolha de saída de erro de posicionamento. Comparar a qualidade do passe após corridas falsas e a compactação em 9 contra 11.
2. **Física e ritmo.** Testar aceleração ao inverter o sentido, corte em velocidade e sobra com goleiro no chão. Cronometrar partidas completas no PC do trabalho com TV conectada e registrar atraso e quadros perdidos por velocidade. Medir tarefas longas do organizador durante a abertura e a premiação.
3. **Visual.** Impedir que rótulos ocultem outros jogadores em áreas congestionadas. Dar mais contraste aos nomes nos gramados claros e rever hierarquia de placar, tempo e eventos. Priorizar a entrada da Copa, Hall da Fama, artilharia e convite da TV.
4. **Responsividade e acessibilidade.** Verificar no Windows em 125% e 150% com nomes extensos, navegação por teclado e pouca altura útil. Conferir menus de câmera, placar, chat aberto, tabelas e súmula. Testar no WebKit a reconexão durante o replay e a volta sem clipe.
5. **Geral.** Separar carregamento das telas menos usadas e dos recursos visuais pesados, validar backups antigos numa cópia e medir condições de rede da empresa. O envio ao GitHub não confirma o deploy do serviço de TV.

## Reprodução técnica

- Node 24. Execute `npm run build`, `node scripts/limoeiro.mjs`, `node scripts/rebotes-casos.mjs`, `node scripts/replay-aereo.mjs`, `npm --prefix tv test` e `node tv/fluidez.mjs`. A variável TEST_CLIPS aceita um JSON local com clipes para testar no servidor.
- Compare `node scripts/radar-regression.mjs 0 6 7106301 true full` com `node scripts/radar-regression.mjs 0 6 7216301 true live`. Na referência, use o mesmo bloco de medição offBall. As tabelas usam totais somados dos dois modos. Para o desenvolvimento foram 20 jogos por lote com sementes 12149351 e 12152530. Para a reserva, execute `node scripts/radar-regression.mjs 0 25 S true M --audit`, com S = 12149351 + 3179 × i para i de 2 a 7, M = full nos pares e live nos ímpares. Essa reserva já foi usada para localizar a falha de escanteio. Escolha novas sementes para uma avaliação independente.
- Rode `node scripts/reposicoes.mjs 0 foul` para ambos os lados e modos foul e corner. As partidas dirigidas incluem as 17 formações. O caso de escanteio foi isolado com `node scripts/radar-regression.mjs 4 5 2201830616 true full --audit` na revisão intermediária.
- A carreira contínua usa `node --expose-gc scripts/historico-real.mjs DIRETORIO continuous` com diretório de teste vazio. Para medir a leitura do histórico, execute novamente sem o último argumento. O ensaio desta entrega começou antes dos ajustes na IA.
- As inspeções em câmera lenta e em JavaScriptCore foram feitas com utilitários locais temporários. A validação de câmera lenta examinou poses separadas por 1/240 s e comandos de Canvas reproduzidos em Cairo. A verificação em JavaScriptCore comparou coordenadas da bola, sem testar o DOM. Não há nova bateria completa de 495 telas e resoluções nesta revisão.

# FutTera • Pacote de 18/12/2026 após 9abcded

Duas das 55 telas chegam a 9,50 nos três critérios, Times na Copa e na Liga. São 14 de 165 notas de interface e 8 de 21 de IA na meta. Restam 151 notas de interface e 13 de IA. As 38 propostas incluídas não estão todas concluídas. Os itens 36 e 39 ficam fora.

|Área|Visual|Responsividade|Geral ou IA|Na meta|
|---|---|---|---|---|
|Copa Tera|9,19 → 9,26|9,20 → 9,30|9,22 → 9,28|8/75|
|Liga Tera|9,14 → 9,29|9,21 → 9,31|9,16 → 9,27|3/45|
|Tera TV|9,04 → 9,28|9,02 → 9,29|9,07 → 9,29|3/45|
|IA e física|—|—|9,39 → 9,46|8/21|

**Como ler.** Cada célula mostra anterior → atual (variação). A referência é a última nota numérica de [AVALIACAO-IA-55.md](AVALIACAO-IA-55.md). † marca as 21 telas que estavam sem reavaliação e usam a referência histórica anterior. As médias aqui incluem essas telas, por isso diferem das médias parciais do TXT. As mudanças de nota incluem diferenças de cobertura e julgamento. Ao Vivo da Copa e Chat da TV perdem 0,05 em geral contra uma referência antiga pela densidade de controles e pelo espaço ocupado pelo painel. Não são regressões funcionais demonstradas.

Notas de revisão, sem precisão estatística. Visual considera hierarquia, legibilidade e identidade. Responsividade considera controles, cortes e encaixe no PC. Geral considera clareza e conclusão da tarefa. IA combina comportamento implementado, cobertura de regressão e lacunas. A coluna final diz o que testar ou alterar, inclusive para manter critérios já aprovados.

## Evidências

O GitHub mostrou cinco commits só de conversa desde 9abcded até 5e90b15, dez branches sem commits exclusivos e dois PRs fechados. Foi necessário reconstruir a implementação descrita no TXT. Base dos testes de código igual a 9abcded. Cópia de trabalho montada pelos arquivos da main, sem produção, saves reais ou Render.

[Times antes](avaliacao-40/antes.jpg) · [Campo de titulares depois](avaliacao-40/titulares.jpg) · [Métricas do motor](avaliacao-40/motor.json) · [Equilíbrio](avaliacao-40/equilibrio.txt)

![Onze inicial do FutTera](avaliacao-40/titulares.jpg)

A primeira imagem mostra a entrada antiga de Times. A segunda mostra o campo completo em 5-4-1 defensivo. Os retratos são ilustrações genéricas em SVG determinadas pelo identificador, sem fotos oficiais. A posição original aparece quando diverge da função no esquema. Linhas sólidas usam histórico compartilhado positivo, não uma previsão de desempenho. O campo organiza os setores por formação e ordena pela lateralidade, sem reproduzir cada deslocamento do radar. Abaixo de 660 px de espaço interno, as cartas usam grade sem conexões. A barra de salvar da identidade fica no fluxo para não cobrir o campo.

|Métrica a 1×|Progressivo antes → atual|Completo antes → atual|
|---|---|---|
|Pico do jogador|5,18 → 4,07|4,03 → 3,36|
|Pico da bola|51,85 → 40,58|40,26 → 33,49|
|Passos acima de 3|34.473 → 18.449|7.607 → 1.156|
|Proporção|1,11% → 0,59%|0,23% → 0,04%|
|Pico do jogador nos acréscimos|5,06 → 4,00|4,03 → 3,36|
|Passos rápidos nos acréscimos|1.265 → 1.091|1.968 → 1.156|
|Gols|35 → 45|29 → 33|
|Soma de xG|41,00 → 37,02|40,43 → 43,11|
|Falhas registradas|0 → 0|0 → 0|

- Rode em cada versão `node scripts/radar-regression.mjs 0 12 72291 true` e repita com `live` ao final. São 12 jogos por modo, amostras em 0,5×, 1×, 2× e 4×. Os picos são deslocamentos em unidades de campo por amostra, não km/h. Regulamentar de 180.000 ms. A mesma semente não preserva lances idênticos quando muda o consumo de números aleatórios. Um ensaio intermediário com pico de bola de 74,55 foi descartado.
- A simulação rápida pareada produziu 50 gols em cada lote atual, contra 45 e 33 do radar. A soma de xG próxima dos gols nos dois lotes agregados esconde erros opostos. Validar uma amostra independente por distância, pressão e fundamento antes de nova calibração.
- `node scripts/balance.mjs 5000 0 5 --formations=24` passou com 10 mil partidas por diferenças de OVR combinadas e 13.872 confrontos de formação contando mandos. Faixa de 45,47% no 4-3-2-1 a 53,74% no 4-3-3 ofensivo, vitória vale 1 e empate 0,5. Não cobre todas as diferenças de OVR.
- Chromium local com CHROMIUM_PATH, Vite em 127.0.0.1 na porta 5173 e TV na porta 8899 com LOCAL_TEST=1 e ADMIN_ORIGIN correspondente. Em scripts/, visual-regression.cjs passou antes e depois em 37 estados × 7 larguras de 320 a 1920. A pontuação prioriza desktop. A contagem não equivale a 55 fluxos completos em todas as larguras. cards.cjs passou nas 17 formações a 320, 768, 1024, 1366 e 1920 e abriu a ficha. desktop-audit.cjs verificou ficha e quatro telas com rodada simulada a 1024, 1366 e 1920.
- tv.cjs passou em dois jogos na base e com ALL_GAMES=1 e SHOTS definido nos 18 jogos finais com dois espectadores, entrada tardia, pausa, campeão, replay, separação da Liga e encerramento. Capturas adicionais em 1024 e 1366, incluindo chat e três abas da súmula. Revisão de telas por capturas, incluindo miniaturas, e testes de fluxos selecionados. Sem aposta real nem envio de mensagens entre usuários. npm test em tv passou.
- seasons.cjs com quatro temporadas de 1.520 jogos e coleta de lixo mostrou 28/51/71/93 → 9/11/13/15 MiB de heap JS. Páginas gzip fora do heap também consomem memória. Não se mediu RAM total. Foram comparadas a primeira súmula a cada virada e cinco por temporada após empacotar e restaurar. A versão final retirou um recuo programado no radar nos acréscimos, sem alterar o caminho de simulação rápida desse teste.
- Vite build passou com alerta do pacote principal de 516,36 kB. Não foi executado o prebuild de geração de áudio. Sem avaliação de latência em redes distintas.

## Situação das propostas

|Itens|O que entrou ou já existia|O que falta|
|---|---|---|
|1–2|Limites de movimento, aceleração e frenagem com atributos e porte. Removido recuo periódico nos acréscimos.|Eliminar picos residuais, sobretudo no progressivo.|
|3–4|Recuo no fechamento da linha de chute. Passe e drible reavaliados no lance.|Permitir cancelar mais ações até o contato sem mudar estatísticas indevidamente.|
|5–7|Amostra intermediária dos pés e proteção por equilíbrio. Impulso por massa já existia.|Colisão contínua analítica, recuperação de tropeços e validação da proteção.|
|8–11|Oclusão, envelhecimento da posição lembrada, perna por ação e domínio em corrida.|Validar os limiares com repetições controladas.|
|12–15|Hábitos, fintas e leitura antecipada já parciais. Fadiga afeta o bote e a reação.|Finta sem toque independente, aprendizado por sequência e antecipação antes de toda recepção.|
|16–20|Extensão das mãos, fadiga, recuperação acumulada e classificação por região.|Articular cotovelo e ombro, inverter o mergulho, decidir toda defesa pelo contato e provar sequências triplas.|
|21–24|O código de origem já tem ricochetes, rotação, gramado, disputa aérea e tipos de cabeceio.|Isolar cada fator e validar direção e energia em desvios sucessivos. Sem reescrita nesta rodada.|
|25|Ajuste do intercepto do modelo de xG.|Calibrar em amostra separada e verificar por modo.|
|26–29|Corridas falsas, linha de impedimento e adaptação já existiam em parte.|Medir enganos e impedimentos úteis. Comparar técnicos com e sem expulsão.|
|30|Teste longo das 17 formações.|Repetir com mais sementes antes de mexer nos pesos.|
|31–35|Cartas, catálogo, ficha, estados vazios, leitura das notas, histórico e foco dos controles.|Reorganizar navegação, inscrições e tabelas. Ainda há ações abaixo da dobra.|
|37|Abas, legibilidade, chat e destaque do campeão. Fluxo completo aprovado.|Resumo final após fechamento do canal.|
|38|Compactação por blocos na virada da temporada e reuso na gravação.|Medir RAM total, custo da virada e restauração em dez temporadas.|
|40|55 telas e 21 critérios reavaliados.|Ampliar cobertura por tela, sobretudo zoom e nomes extremos.|


## Copa Tera

|Tela|Visual|Responsividade|Geral|Próxima melhoria|
|---|---|---|---|---|
|Início|9,20 → 9,20 (0,00)|9,35 → 9,35 (0,00)|9,20 → 9,20 (0,00)|Destacar o próximo jogo acima do mosaico de clubes.|
|Campeonato|9,25 → 9,25 (0,00)|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|Manter o confronto selecionado visível com a chave aberta.|
|Criar campeonato|9,00 → 9,00 (0,00)|9,10 → 9,10 (0,00)|9,05 → 9,05 (0,00)|Mostrar vagas livres e ação principal no mesmo quadro.|
|Amistoso|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Aproximar a confirmação dos seletores de clubes.|
|Ao Vivo|9,30† → 9,40 (+0,10)|9,10† → 9,35 (+0,25)|9,60† → 9,55 (-0,05)|Dar mais espaço ao campo em janelas baixas e agrupar os controles de velocidade.|
|Apresentação|9,20† → 9,30 (+0,10)|9,10† → 9,30 (+0,20)|9,10† → 9,25 (+0,15)|Fixar o nome do clube na transição entre escalações.|
|Fim de jogo|9,20† → 9,30 (+0,10)|9,10† → 9,35 (+0,25)|9,40† → 9,40 (0,00)|Exibir as três estatísticas decisivas junto ao placar.|
|Replay|9,30† → 9,35 (+0,05)|9,50† → 9,50 (0,00)|9,70† → 9,70 (0,00)|Aumentar o contraste do quadro selecionado e dos marcadores.|
|Jogadores|9,20 → 9,40 (+0,20)|9,25 → 9,35 (+0,10)|9,20 → 9,35 (+0,15)|Equalizar altura dos nomes longos com comparador ativo.|
|Carta do atleta|9,30† → 9,45 (+0,15)|9,00† → 9,40 (+0,40)|9,20† → 9,40 (+0,20)|Preservar o retrato ao rolar os atributos.|
|Times e identidade|9,30 → 9,55 (+0,25)|9,35 → 9,50 (+0,15)|9,30 → 9,50 (+0,20)|Testar substituição futura de retratos e nomes personalizados de 55 caracteres.|
|Tática|9,30 → 9,30 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Vincular a comparação de formações às cartas de cada alternativa.|
|Editar elenco|9,20 → 9,25 (+0,05)|9,25 → 9,30 (+0,05)|9,20 → 9,25 (+0,05)|Mostrar só os atributos alterados e o impacto no OVR.|
|Mercado|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|Manter os dois OVR visíveis ao comparar listas extensas.|
|Histórico|9,00 → 9,20 (+0,20)|9,10 → 9,25 (+0,15)|9,00 → 9,25 (+0,25)|Trazer o último placar para o topo e distinguir filtros sem resultados.|
|Almanaque|8,95 → 9,15 (+0,20)|9,20 → 9,30 (+0,10)|9,00 → 9,15 (+0,15)|Mostrar uma prévia dos recordes antes da primeira edição.|
|Impacto e Dados|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,15 → 9,15 (0,00)|Abrir pelo líder e reduzir o espaço dos filtros sem jogos.|
|Imprensa|9,05 → 9,15 (+0,10)|9,15 → 9,25 (+0,10)|9,00 → 9,15 (+0,15)|Exibir a agenda da próxima fase quando não há manchetes.|
|Hall da Fama|9,15 → 9,15 (0,00)|9,15 → 9,15 (0,00)|9,10 → 9,10 (0,00)|Destacar o último campeão com acesso à campanha.|
|Artilharia e Elencos|9,15 → 9,15 (0,00)|9,20 → 9,20 (0,00)|9,20 → 9,20 (0,00)|Alinhar nomes de duas linhas e empates em gols.|
|Clubes e campinho|9,05 → 9,05 (0,00)|9,15 → 9,15 (0,00)|9,05 → 9,05 (0,00)|Permitir abrir a ficha pelo gramado com a mesma leitura das cartas.|
|Inscrições|9,05 → 9,05 (0,00)|9,15 → 9,15 (0,00)|9,00 → 9,00 (0,00)|Separar dados obrigatórios e prévia do uniforme.|
|Configurações|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Priorizar data do backup e progresso da recuperação.|
|Estúdio da TV|9,20† → 9,30 (+0,10)|9,00† → 9,25 (+0,25)|9,30† → 9,35 (+0,05)|Fixar copiar link e encerrar canal durante rolagem com zoom.|
|Cerimônia|9,40† → 9,55 (+0,15)|9,00† → 9,40 (+0,40)|9,30† → 9,50 (+0,20)|Dar mais altura ao replay sem empurrar a navegação dos premiados.|

## Liga Tera

|Tela|Visual|Responsividade|Geral|Próxima melhoria|
|---|---|---|---|---|
|Campeonato|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,20 → 9,20 (0,00)|Deixar a série e a próxima partida visíveis juntas.|
|Tabela|9,15 → 9,20 (+0,05)|9,20 → 9,25 (+0,05)|9,15 → 9,20 (+0,05)|Fixar posição e saldo em tabela completa com zoom.|
|Rodadas|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Exibir pendências por série ao lado da rodada.|
|Notas do jogo|8,90 → 9,30 (+0,40)|9,15 → 9,30 (+0,15)|8,90 → 9,30 (+0,40)|Destacar maiores variações de nota e permitir ordenar por posição.|
|Amistoso|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|Mostrar série dos homônimos na busca pelos 80 clubes.|
|Ao Vivo|9,10† → 9,35 (+0,25)|8,90† → 9,30 (+0,40)|9,40† → 9,40 (0,00)|Preservar o placar ao abrir opções do radar.|
|Jogadores|9,20 → 9,40 (+0,20)|9,25 → 9,35 (+0,10)|9,20 → 9,35 (+0,15)|Comparar atletas de séries diferentes sem perder a página.|
|Times|9,25 → 9,55 (+0,30)|9,30 → 9,50 (+0,20)|9,25 → 9,50 (+0,25)|Conferir o campo com todos os 80 clubes e escudos trocados.|
|Mercado|9,25 → 9,25 (0,00)|9,25 → 9,25 (0,00)|9,20 → 9,20 (0,00)|Explicar o impacto da troca na força de cada setor.|
|Histórico|9,00 → 9,35 (+0,35)|9,10 → 9,35 (+0,25)|9,00 → 9,35 (+0,35)|Fixar filtros de série no histórico longo e testar 10 temporadas.|
|Almanaque|8,95 → 9,35 (+0,40)|9,20 → 9,35 (+0,15)|9,00 → 9,30 (+0,30)|Mostrar de quem e contra quem foi cada recorde no resumo.|
|Impacto e Dados|9,20 → 9,20 (0,00)|9,30 → 9,30 (0,00)|9,15 → 9,15 (0,00)|Comparar duas séries com a mesma escala nos gráficos.|
|Imprensa|9,15 → 9,40 (+0,25)|9,20 → 9,35 (+0,15)|9,15 → 9,35 (+0,20)|Ordenar destaques por impacto na classificação.|
|Hall da Fama|9,10 → 9,10 (0,00)|9,15 → 9,15 (0,00)|9,05 → 9,05 (0,00)|Dar destaque a acessos e rebaixamentos por edição.|
|Artilharia e Elencos|9,10 → 9,10 (0,00)|9,20 → 9,20 (0,00)|9,15 → 9,15 (0,00)|Separar ranking global e da divisão com contagens.|

## Tera TV

|Tela|Visual|Responsividade|Geral|Próxima melhoria|
|---|---|---|---|---|
|Convite e nick|9,10† → 9,25 (+0,15)|9,20† → 9,30 (+0,10)|9,10† → 9,20 (+0,10)|Explicar retorno do perfil e recuperação sem exigir nova identificação.|
|Espera|8,80† → 9,30 (+0,50)|9,00† → 9,30 (+0,30)|8,80† → 9,20 (+0,40)|Incluir escudos e horário assim que o duelo estiver definido.|
|Apresentação|9,20† → 9,40 (+0,20)|9,10† → 9,30 (+0,20)|9,10† → 9,35 (+0,25)|Estabilizar nomes da escalação em janelas pouco altas.|
|Transmissão|9,35 → 9,45 (+0,10)|9,25 → 9,40 (+0,15)|9,55 → 9,55 (0,00)|Preservar campo e relógio com chat aberto a 125%.|
|Chat|9,10† → 9,20 (+0,10)|9,00† → 9,25 (+0,25)|9,30† → 9,25 (-0,05)|Testar histórico cheio com mensagens longas e aviso de não lidas.|
|Chaveamento|9,00† → 9,25 (+0,25)|9,00† → 9,30 (+0,30)|9,00† → 9,30 (+0,30)|Centralizar clube seguido sem perder rodada e placar.|
|Estatísticas|9,30 → 9,40 (+0,10)|9,20 → 9,35 (+0,15)|9,35 → 9,40 (+0,05)|Sincronizar escalas e realçar comparação entre tempos.|
|Jogadores|8,80† → 9,25 (+0,45)|8,90† → 9,30 (+0,40)|8,90† → 9,30 (+0,40)|Fixar a linha do atleta destacado durante ordenação.|
|Súmula e estatísticas|9,00† → 9,35 (+0,35)|9,00† → 9,40 (+0,40)|9,00† → 9,40 (+0,40)|Adicionar diferença numérica entre equipes junto às barras.|
|Súmula e acontecimentos|8,90† → 9,25 (+0,35)|9,00† → 9,30 (+0,30)|9,00† → 9,25 (+0,25)|Agrupar eventos por tempo e oferecer salto aos gols.|
|Súmula e notas|9,00† → 9,25 (+0,25)|8,90† → 9,25 (+0,35)|9,00† → 9,25 (+0,25)|Realçar MVP dentro da tabela e fixar o cabeçalho.|
|Artilharia|8,80† → 9,15 (+0,35)|9,00† → 9,25 (+0,25)|8,90† → 9,20 (+0,30)|Explicitar desempate e manter o clube ao lado de cada nome.|
|Apostas|8,80† → 9,05 (+0,25)|8,70† → 9,10 (+0,40)|8,80† → 9,10 (+0,30)|Simplificar revisão do bilhete e testar carteira com várias apostas.|
|Encerramento|8,90† → 9,00 (+0,10)|8,90† → 9,15 (+0,25)|8,90† → 9,10 (+0,20)|Trocar o retorno ao formulário por um resumo do canal finalizado.|
|Final e taça|9,50† → 9,60 (+0,10)|9,10† → 9,45 (+0,35)|9,40† → 9,55 (+0,15)|Verificar taça e botões com nomes extensos em 1024 px.|

## IA e física

|Critério|Nota|Avaliação e próximo teste|
|---|---|---|
|Escolha de passe|9,65 → 9,70 (+0,05)|85 trocas de alvo e 34 recuos. Medir passes forçados contra bloco baixo.|
|Memória dos duelos|9,30 → 9,40 (+0,10)|Decaimento e incerteza espacial. Só três usos de memória espacial registrados. Isolar duelos repetidos.|
|Recuperação do goleiro|9,45 → 9,45 (0,00)|Fadiga e recuperação acumulada. Reproduzir séries de duas e três defesas contra o mesmo goleiro.|
|Segunda bola|9,45 → 9,50 (+0,05)|102 inversões de favorito e 29 registros de ricochete. Separar disputa após trave, soco e bloqueio.|
|Inércia|9,00 → 9,35 (+0,35)|Picos menores nos dois modos. Tratar reposições e o custo dos blocos progressivos.|
|Corrida falsa|9,20 → 9,20 (0,00)|Corridas curvas já existentes. Medir quantos marcadores abandonam o corredor.|
|Domínio de bola|9,35 → 9,45 (+0,10)|91 falhas de domínio registradas. Isolar corrida, pé fraco e velocidade do passe.|
|Orientação corporal|9,40 → 9,45 (+0,05)|Visão obstruída e técnica por ação. Validar direção do olhar em gravação quadro a quadro.|
|Decisão defensiva|9,55 → 9,55 (0,00)|Cobertura e busca de contato. Isolar o custo de abandonar a linha.|
|Cara a cara|9,30 → 9,45 (+0,15)|Chute pode virar passe de segurança. Calibrar saídas curtas e cavadinhas com o goleiro adiantado.|
|Personalidade dos técnicos|9,45 → 9,45 (0,00)|Perfis já existentes. Comparar técnicos com o mesmo adversário, elenco e sementes.|
|Contato físico|9,35 → 9,50 (+0,15)|201 de 201 contatos previstos confirmados. Medir desequilíbrio após choques de massas diferentes.|
|Dribles|9,60 → 9,60 (0,00)|Amostra intermediária de chuteiras e leitura do marcador. Medir fintas sem toque efetivo.|
|Interceptações|9,55 → 9,55 (0,00)|Interceptações por alcance e tempo de reação. Validar cruzamentos rápidos no limite do raio.|
|Construção coletiva|9,55 → 9,55 (0,00)|Linhas passam a expor experiência compartilhada. Medir impacto na precisão das tabelas.|
|Bloqueios|9,30 → 9,40 (+0,10)|Reação ao cansaço exige ensaio próprio de barreiras altas e baixas.|
|Bola aérea|9,45 → 9,45 (0,00)|Disputas e cabeceios já presentes. Comparar impulsão, contato lateral e direção da cabeçada.|
|Bolas paradas|9,30 → 9,40 (+0,10)|Picos nos acréscimos caíram. Segmentar lateral, saída de centro, tiro de meta e falta.|
|Torcida e pressão|9,30 → 9,30 (0,00)|Feedback por placar já existente. Medir percepção dos usuários com som e sem som.|
|Equilíbrio da Liga|9,10 → 9,35 (+0,25)|816 partidas por formação. Replicar os extremos em mais sementes com elencos reais.|
|Adaptação coletiva|9,55 → 9,55 (0,00)|Reações táticas preexistentes. Isolar superioridade numérica e tempo até a mudança de lado.|

# Copa Tera · revisão de interface e simulação

As notas de 0 a 10 são avaliações de design, não percentuais de testes aprovados. A nota visual considera hierarquia, espaçamento, contraste e identidade. A responsividade considera leitura, uso dos controles e necessidade de rolagem nas larguras testadas. A mesma tela pode ter notas diferentes nos dois critérios.

Foram examinados 36 estados da interface em Chromium, com larguras de 320, 390, 768 e 1.366 pixels. As capturas para inspeção visual foram feitas em 390 e 1.366 pixels. Os testes usaram dados fictícios, inclusive uma Copa com seis confrontos já disputados. Eles não alteraram partidas da turma.

## Avaliação por tela

| Tela ou estado | Visual | Responsividade | Principal observação |
|---|---:|---:|---|
| Campeonato • início | 9,6 | 9,3 | A edição, o campeão anterior e os escudos têm hierarquia clara. Em telas estreitas, a lista de clubes começa abaixo da primeira dobra. |
| Criar campeonato | 9,0 | 8,9 | A seleção por escudo ajuda. Em aparelhos pequenos o botão final exige rolagem. |
| Configurações e backup | 8,3 | 8,5 | As ações cabem, mas o JSON da nuvem e a reinicialização disputam espaço com o backup. Separar opções avançadas. |
| Chave eliminatória | 9,1 | 8,2 | A relação entre fases é clara na tela grande. No celular há indicação de deslize, mas falta uma visão geral. |
| Amistoso | 9,3 | 9,0 | O estádio contextualiza o confronto. Aproximar o comando de início dos seletores de time. |
| Ao Vivo • transmissão | 9,6 | 9,0 | Bom contraste entre times e placar. No celular é preciso rolar para acompanhar o campo e a narração. |
| Apostas • créditos fictícios | 8,9 | 8,9 | Os campos da banca agora ocupam uma linha cada no celular e as escolhas podem quebrar linha. |
| Jogadores | 9,0 | 9,1 | Busca e filtros funcionam em conjunto. Paginação de 30 atletas e recuperação de busca sem resultados. |
| Times | 9,1 | 8,8 | A prévia do estádio ajuda a editar. O formulário ainda é longo. |
| Mercado de trocas | 8,8 | 8,7 | Os dois lados da troca ficam claros no desktop. No celular seria útil resumir a diferença de atributos. |
| Histórico | 9,1 | 9,0 | Filtros e placares são fáceis de localizar. Filtros recolhíveis liberariam espaço no celular. |
| Almanaque da Copa | 9,3 | 9,1 | Recordes resumidos e destaque visual do prêmio. Falta comparar edições. |
| Impacto & Dados | 9,0 | 9,2 | Os cartões móveis mostram todas as métricas sem deslizar. A página limita a lista a 15 atletas. |
| Imprensa | 8,8 | 8,6 | O placar lidera bem a tela. Notícias e palpites ainda formam blocos longos. |
| Hall da Fama | 9,0 | 9,0 | O campeão ganhou destaque. Com uma única edição cadastrada há pouco conteúdo para preencher o desktop. |
| Artilharia & Elencos • gols e assistências | 9,1 | 8,9 | Rankings bem diferenciados. O segundo ranking fica distante no celular. |
| Lista de jogos | 9,0 | 9,1 | Boa alternativa à chave no celular. Falta filtrar por fase e situação. |
| Clubes e campinho tático | 9,2 | 8,7 | Escudos e formação funcionam bem. Nomes de atletas no campo pequeno exigem atenção. |
| Inscrição de atleta | 8,6 | 8,8 | Formulário simples. Campos de texto merecem rótulos permanentes. |
| Súmula de partida | 9,1 | 8,8 | Gols e estatísticas têm leitura direta. Detalhes por atleta são densos. |
| Carta do atleta | 9,5 | 9,1 | Identidade forte e distribuição equilibrada dos atributos. Biografia e evolução ficam abaixo da carta. |
| Áudio | 8,9 | 9,0 | Os ajustes recolhíveis poupam espaço. Um botão para ouvir uma amostra antes da partida ajudaria. |
| Fim de partida | 9,1 | 8,6 | Placar e pênaltis aparecem juntos. A página cresce muito com comentários e estatísticas. |
| Liga Tera • início | 9,3 | 8,8 | Cor própria e divisão ativa claramente indicada. Os comandos de simulação ficam próximos. |
| Imprensa da Liga | 8,8 | 8,7 | Alternância entre séries acessível. Destacar o próximo confronto e resumir textos. |
| Almanaque da Liga • sem partidas | 8,0 | 8,6 | Explica como liberar os recordes. Falta um atalho para jogar a rodada. |
| Mais mercados | 8,8 | 8,8 | Opções agrupadas por tipo. Grupos recolhíveis encurtariam a lista. |
| Classificação da Liga | 9,0 | 8,3 | Identificação do clube é boa. A tabela ainda pede deslocamento horizontal. |
| Edição de atributos | 8,8 | 8,6 | O cabeçalho e o fechamento permanecem acessíveis. Falta navegar diretamente entre grupos. |
| Bilhete de créditos fictícios | 8,6 | 8,3 | No computador fica ao lado da lista. No celular ainda exige descer até o fim dos confrontos. |
| Edição de elenco | 8,9 | 9,0 | Nome, posição, OVR e ações ficam no mesmo bloco por atleta no celular. A lista ainda é extensa. |
| Radar e controles | 9,4 | 8,9 | Cores distinguem as equipes. Números pequenos e aproximações de atletas ainda limitam a leitura. |
| Jogos por rodada | 9,0 | 8,8 | Seletor de rodada dimensionado para não partir o título. A lista exige rolagem na Liga. |
| Inscrição de clube | 8,6 | 8,8 | Formulário curto. Uma prévia do cartão do clube daria retorno imediato. |
| Festa do título • prévia | 9,6 | 9,3 | Troféu, escudo e nome ocupam o centro. A amostra testada foi a prévia do editor. |
| Menu Mais | 8,7 | 8,5 | Reúne as abas secundárias em uma grade. No celular o rótulo Mais não revela a seção ativa quando fechado. |

## Conferências da simulação

| Verificação | Bateria inicial | Após correção |
|---|---:|---:|
| Partidas | 5.000 | 5.000 |
| Lances | 467.042 | 467.318 |
| Gols antes das disputas de pênaltis | 16.119 | 16.311 |
| Disputas de pênaltis | 657 | 596 |
| Empates sem disputa | 371 | 325 |
| Expulsões | 1.622 | 1.538 |
| Partidas com trajetórias verificadas | 100 | 100 |
| Fases do radar verificadas | 37.704 | 37.588 |

Os testes verificaram a sequência de minutos, a soma dos gols por atleta, o placar de cada lance, a presença de 22 registros de desempenho, a saída de expulsos, os valores das coordenadas e a necessidade e o resultado das disputas. As trajetórias foram verificadas em uma amostra de 200 partidas. As demais passaram pelos testes do motor. Não houve falha nessas verificações. A amostra mistura Copa e Liga, com e sem drama e com diferentes critérios de desempate. Ela não mede o realismo estatístico de uma temporada oficial.

A revisão do código encontrou uma falha na última alternativa de desempate. Se permanecesse empatado após 20 rodadas de pênaltis, o segundo cobrador do par seguinte recebia outra rodada. O teste forçado após o ajuste produziu 20 a 21, com ambos na rodada 21. O limite artificial de 20 rodadas seguido de um par decisivo permanece.

## Narração

A voz padrão usa 75 arquivos MP3 em português brasileiro, sintetizados previamente com Piper e a voz Faber. Foram conferidos a decodificação dos arquivos, a presença de sinal e o avanço da reprodução no navegador. Isso não mede a naturalidade percebida por ouvintes. As chamadas variam com o lance e o placar. A voz integrada não fala livremente nomes cadastrados pelos usuários. As vozes opcionais do navegador têm capacidades e requisitos de conexão próprios.

## Prioridades para chegar a 10

1. Dar ao radar um modo ampliado com placar, relógio e controles sempre visíveis.
2. Fazer uma escuta comparativa com a turma, especialmente em gols, viradas e pênaltis. Ajustar entonação, pausas e pronúncia dos nomes.
3. Criar uma chave vertical por fase e uma classificação compacta com colunas expansíveis.
4. Reduzir a rolagem com atalhos no editor, no histórico e nas estatísticas de fim de jogo.
5. Testar em Android e iPhone físicos, com rede lenta, zoom, teclado virtual e leitor de tela. Medir fluidez em aparelhos mais antigos.
6. Avaliar temporadas completas, salvamento, restauração e distribuição de resultados por força do clube. Ampliar os testes de trajetórias e eliminar a necessidade do desempate artificial.

## Atualização de 16/12/2026 · equilíbrio e transmissão

Esta seção atualiza o estado do motor. O relatório anterior registra a etapa em que ainda existia um limite artificial nos pênaltis. A branch atual já usa cobranças alternadas até o desempate.

A diferença de OVR dos titulares altera as chances criadas por minuto. O cálculo também considera o desempenho relativo de ataque, meio e defesa, a tática, a condição física e o mando. A vantagem cresce gradualmente e desacelera nas diferenças extremas. Não há sorteio prévio do vencedor nem cota de zebras.

Cada linha tem 5.000 jogos com mandos alternados, escalações em 4-3-3, OVR base 55, drama ligado e empates permitidos. Para reproduzir cada linha, use a semente 711 mais a diferença. Exemplo para 28 pontos com `SEED=739 node scripts/balance.mjs 5000 28`.

| Diferença | Vitórias do time A | Empates | Vitórias do time B |
|---:|---:|---:|---:|
| 0 | 1789 | 1207 | 2004 |
| 5 | 1318 | 1142 | 2540 |
| 10 | 847 | 996 | 3157 |
| 15 | 548 | 733 | 3719 |
| 20 | 312 | 497 | 4191 |
| 25 | 162 | 306 | 4532 |
| 27 | 138 | 277 | 4585 |
| 28 | 137 | 256 | 4607 |
| 35 | 63 | 139 | 4798 |
| 44 | 50 | 113 | 4837 |

O time B tem OVR 55 mais a diferença. Mesmo com OVR igual, os atributos individuais gerados pelos identificadores variam. Os números descrevem esses elencos e essas sementes.

Em outra bateria de 20.000 jogos de 55 contra 82, com sementes 1 a 4 e 5.000 jogos por semente, o azarão ganhou 554 (2,77%), empatou 1.058 (5,29%) e perdeu 18.388 (91,94%). A meta é 2,9%, 5,1% e 92%. Com drama desligado, em 5.000 jogos com semente 1234, foram 134 vitórias, 267 empates e 4.599 derrotas.

A abertura ao vivo mostra os titulares por 6,5 segundos de cada lado, com técnico, formação, estádio e escudos. O relógio fica parado até o início do jogo. Selecionar um clube manualmente pausa a apresentação. Quem prefere movimento reduzido começa com a apresentação pausada. O teste tático e a simulação rápida dispensam essa etapa.

A compilação JSX e um teste isolado da lógica de pausa, retomada, troca de time, pulo e início automático passaram. A validação visual desta abertura em navegador e em aparelhos físicos permanece pendente. As notas acima são históricas.

O radar recebeu uma correção para liberar a trajetória de quem recupera a bola junto à linha lateral ou de fundo. A bateria final verificou 36 partidas, 13.864 fases e 380 contatos físicos, sem falhas nas verificações. Para repetir, execute `node scripts/radar-regression.mjs 0 12` e `node scripts/radar-regression.mjs 0 24 72291 true`. A segunda bateria varia moral e condição física e inclui a recuperação que falhava no jogo 0, fase 272.


## 16/12/2026 · restauração local e contexto atual

A tabela de OVR acima é histórica. A meta fixa de 27 pontos foi retirada. Na última bateria registrada em CONVERSA-COPA-TERA.txt, com 20 mil jogos por diferença, o time de OVR 60 venceu 8.562 de 20 mil contra o de 55 (42,81%). A curva não foi recalibrada nesta retomada.

A restauração agora espera a gravação das duas versões na mesma transação antes de trocar a tela. Se faltar espaço, a operação é cancelada. O salvamento comum continua podendo priorizar o progresso atual quando a cota não comporta a cópia.

Em Chromium com perfis descartáveis de 390 e 1.366 px, o teste comparou os JSON exportados, exceto updatedAt. Verificou cancelamento, alteração por outra aba, falha de cota simulada na transação, recuperação e reversão após recarregar. Para repetir, instale Playwright com `npm install --no-save playwright` e `npx playwright install chromium`. Inicie `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` e rode `node scripts/restore.cjs` em outro terminal. CHROMIUM_PATH permite selecionar um executável local.

Passaram também a compilação direta com Vite, a verificação das formações com `node scripts/balance.mjs 100 0 5 --formations=6` e o radar com `npm run test:radar` (24 jogos, 9.270 fases). Não houve teste com disco realmente cheio, Firebase, aparelhos físicos ou áudio nesta rodada.


## 16/12/2026 · nova avaliação da interface em 798bfa0

**Geral 9,1 · Visual 9,3 · Responsividade 8,9.** Cada nota do conjunto é a média simples da respectiva coluna dos 14 menus abaixo, contando Campeonato uma vez por modo e os demais menus compartilhados uma vez. A nota geral de cada linha julga a facilidade de concluir a tarefa, a clareza e a consistência do resultado. Visual considera hierarquia, identidade e legibilidade. Responsividade considera adaptação, rolagem e acesso aos controles. Categorias e telas secundárias são avaliações complementares, sem peso extra. As notas são editoriais. A metodologia difere da avaliação anterior.

Chromium local, dados descartáveis, Copa com mata-mata e repescagem e uma rodada das quatro séries da Liga. Foram 43 estados medidos em 320, 390, 768 e 1.366 px, incluindo as 13 abas em ambos os modos. Nenhuma das 172 medições apresentou transbordamento horizontal do documento. Isso não exclui cortes internos. Inspeção de capturas em 390 e 1.366 px e verificações adicionais de componentes, incluindo o bilhete e Mais no celular. As alturas citadas são do documento inteiro a 390 × 844 px. Sem validação física, escuta da narração ou nova calibração do motor.

**Prioridade 1.** Após Resultado Rápido, a transmissão encerrada exibiu 1º tempo aos 90+1. Em Live, o minuto final usa r.end e o período usa event.minute, que depende do passo de reprodução. A partida da Copa continuou aparecendo em Ao Vivo ao trocar para Liga. Identificar a competição de origem ou separar a última transmissão por modo.

**Prioridade 2.** Encurtar Histórico da Liga, lista da Copa e Campeonato da Liga (4.703, 4.164 e 3.936 px). A tela inicial de Histórico da Copa com um jogo coube em 844 px. O volume de dados muda a experiência.

### Categorias

| Área | Geral | Visual | Responsividade | O que melhorar |
|---|---:|---:|---:|---|
|Competições e navegação|9,3|9,5|9,0|Atalhos para o jogo, a tabela e a rodada.|
|Transmissão e pré-jogo|9,2|9,6|8,9|Corrigir o período final e manter placar e campo juntos.|
|Gestão de atletas e clubes|9,1|9,3|8,9|Editar sem percorrer o formulário inteiro.|
|Estatísticas e retrospecto|9,1|9,2|8,8|Navegar diretamente por rodada e página.|
|Imprensa e premiações|9,2|9,4|8,9|Diminuir repetição e valorizar trajetórias.|
|Apostas fictícias|9,0|9,1|8,8|Liberar espaço para ver os confrontos.|
|Configurações e recuperação|9,3|9,2|9,3|Identificar a cópia por competição e progresso.|

### Menus principais

| Área | Geral | Visual | Responsividade | O que melhorar |
|---|---:|---:|---:|---|
|Copa|9,5|9,7|9,2|Oferecer atalhos para partida, chave e lista no topo.|
|Liga Tera|9,2|9,4|8,7|Dar acesso direto à tabela e à rodada. Separar melhor simular uma rodada de simular a temporada.|
|Amistoso|9,2|9,4|9,0|Colocar o início do jogo junto aos seletores de clube.|
|Ao Vivo|9,1|9,5|8,7|Corrigir o período no encerramento e reunir placar, campo e controles no celular.|
|Apostas|9,0|9,1|8,8|Compactar a banca e evitar que o botão de bilhete cubra parte da próxima partida.|
|Jogadores|9,1|9,2|8,9|Recolher filtros após a busca e permitir ir direto a uma página. A Liga chegou a 30 páginas.|
|Times|9,1|9,3|8,7|Separar identidade, tática e elenco. Manter Salvar acessível durante a edição.|
|Mercado|9,1|9,2|9,0|Resumir a mudança de OVR dos dois clubes junto ao botão de confirmação.|
|Histórico|8,9|9,1|8,5|Agrupar por rodada e usar resultados compactos. Na Liga a página chegou a 4.703 px de altura.|
|Almanaque|9,3|9,4|9,2|Destacar a mudança de recordes em relação à edição anterior.|
|Impacto & Dados|9,0|9,1|8,8|Explicar a pontuação de influência e permitir saltar páginas. Na Liga foram 59.|
|Imprensa|8,9|9,0|8,6|Evitar repetir o destaque no primeiro cartão e recolher palpites.|
|Hall da Fama|9,2|9,4|9,1|Explicitar o alcance dos títulos da Copa e da Liga quando se troca de modo.|
|Artilharia & Elencos|9,1|9,2|8,9|Alternar gols e assistências sem perder a posição na lista.|

### Telas secundárias e estados específicos

| Área | Geral | Visual | Responsividade | O que melhorar |
|---|---:|---:|---:|---|
|Copa antes de começar|9,5|9,7|9,3|Reduzir a explicação inicial no celular para mostrar mais escudos.|
|Criar campeonato|9,3|9,4|9,2|Manter a contagem dos selecionados junto ao botão fixo.|
|Chave eliminatória|9,2|9,4|9,0|Indicar o próximo destino do vencedor e do perdedor no cartão móvel.|
|Lista de jogos da Copa|9,0|9,1|8,7|Abrir só a fase ativa por padrão. A lista chegou a 4.164 px.|
|Classificação da Liga|9,2|9,3|9,1|Permitir escolher uma coluna extra na visão compacta.|
|Jogos por rodada|9,0|9,1|8,8|Fixar o seletor enquanto se percorrem os confrontos.|
|Almanaque sem jogos|9,1|9,0|9,3|Explicar quais recordes ficam disponíveis após a rodada.|
|Imprensa da Liga|8,9|9,1|8,6|Resumir os dez jogos e destacar o próximo do clube escolhido.|
|Apresentação dos titulares|9,4|9,7|9,0|Indicar que há mais cartas abaixo e oferecer visão dos 11 de uma vez.|
|Radar e controles|9,2|9,5|8,9|Melhorar números e nomes quando os jogadores se aproximam.|
|Áudio e amostra|9,2|9,2|9,1|Mostrar duração da amostra e disponibilidade da voz escolhida.|
|Fim de partida|8,6|9,0|8,5|Corrigir o indicador de tempo e recolher estatísticas detalhadas.|
|Súmula|9,2|9,4|8,9|Oferecer atalhos entre gols, estatísticas e notas.|
|Mais mercados|9,0|9,1|8,9|Mostrar seleção e cotação no título do grupo fechado.|
|Bilhete móvel|9,1|9,2|9,0|Destacar a próxima ação quando estiver vazio.|
|Carta de atleta|9,5|9,7|9,2|Aproximar evolução e OVR atual na parte superior.|
|Comparar atletas|9,0|9,1|8,9|Permitir escolher diretamente nos cartões do catálogo.|
|Comparação de troca|9,1|9,2|8,9|Exibir as diferenças lado a lado mesmo em tela estreita.|
|Laboratório de formações|9,0|9,0|9,0|Destacar o adversário e o esquema de referência juntos.|
|Edição de elenco|8,9|9,0|8,6|Fixar ações de salvar e separar melhor Remover das alterações comuns.|
|Edição de atributos|9,1|9,2|8,9|Manter a variação do OVR visível enquanto se rola.|
|Clubes e campinho|9,1|9,3|8,8|Mostrar nome e função ao tocar em cada posição.|
|Inscrição de atleta|9,0|9,1|8,9|Manter o rótulo do nome junto ao campo, sem a prévia no meio.|
|Inscrição de clube|9,0|9,1|8,9|Usar rótulos permanentes para criador e técnico.|
|Festa do título, prévia|9,6|9,8|9,4|Evitar confetes sobre a frase do clube.|
|Configurações e backup|9,3|9,2|9,3|Informar o que mudou entre o save atual e a cópia anterior.|
|Menu Mais|9,0|9,0|9,0|Mostrar o nome completo da seção ativa ao fechar a grade.|


## Entrega de 16/12/2026 · a057140

A avaliação anterior descreve o estado antes desta entrega. As notas permanecem históricas. Não houve publicação na main ou no Render.

### Interface e jogo

- Copa e Liga ganharam atalhos, destaques de campanha e acesso direto a fases ou rodadas. Na chave móvel, o cartão mostra o destino do vencedor e do perdedor quando previsto. Lista por fases recolhíveis. Liga com gráfico de posições por clube, distância das zonas de acesso e permanência e coluna móvel selecionável.
- A transmissão encerrada usa o minuto final e o rótulo Fim. A competição aparece no cabeçalho e a sessão anterior é descartada ao mudar de modo. Há placar junto ao campo, números maiores, campo ajustado à largura e replays selecionáveis dos eventos elegíveis na última transmissão. O replay reconstrói a trajetória com os eventos da sessão. Não depende de guardar vídeo. Súmulas compactadas antigas não oferecem esse replay. O pré-jogo destaca clássicos e finais e permite alternar cartas e escalação. A festa de gol realça o escudo com a cor do estádio.
- Atalho de amistoso e retrospecto. Abas Identidade, Tática e Elenco usam o mesmo rascunho. Salvamento acessível ao editar. Comparação direto dos cartões, filtros recolhíveis, paginação direta e projeção do OVR e improvisações nas trocas. Ranking por notas, gols e assistências com médias por partida.
- Histórico compacto paginado com filtro de fase e rodada, navegação na súmula e índice reutilizado por versão. Imprensa com manchete única, agenda, giro por clube e palpites recolhíveis. Apostas com banca resumida, contadores por situação e cotação no grupo. Rankings de títulos, campanhas invictas nas novas edições da Copa, sequências e médias por edição. Influência explicada e filtro de setor.
- Saves novos guardam um resumo do progresso. Restauração reutiliza blocos imutáveis com as mesmas referências e processa o arquivo em lotes de quatro temporadas.

### Verificações reproduzíveis

Compilação com `npm run build` aprovada. O Vite ainda alerta para o tamanho do pacote JS principal, cerca de 1,14 MB antes de gzip. Para os testes no Chromium, use o Playwright como na seção de restauração. Com o Vite em 127.0.0.1:5173, execute `node scripts/interface.cjs` e `node scripts/restore.cjs`. O teste de arquivo usa um perfil isolado e dispensa servidor.

- 104 medições das 13 abas em Copa e Liga nas larguras 320, 390, 768 e 1.366 px. Nenhum transbordamento horizontal da página nem erro de execução registrado no teste final. Fluxos adicionais de resultado rápido, replay, amistoso, mudança de modo, classificação, edição, comparação e súmula. Os 93 MP3 decodificaram e continham sinal. A naturalidade depende de escuta humana.
- Em 390 × 844 px, alturas do documento antes e depois nos cenários de teste. Histórico da Liga de 4.703 para 1.435 px, Imprensa da Liga de 3.014 para 1.437 px, página da Liga de 3.936 para 3.380 px e lista da Copa de 4.164 para 2.990 px. Mudaram a paginação, as áreas recolhidas e a quantidade de partidas da Copa. Algumas listas têm rolagem interna.
- `node scripts/archive-stress.cjs 200` comparou 304.000 resultados sintéticos reduzidos, sem elencos nem eventos completos. Save de 6.492.078 bytes. Cópia de retorno de 620 bytes de conteúdo serializado em vez de 6.492.087 quando todos os blocos eram idênticos. Esses números não medem o espaço físico do IndexedDB nem garantem capacidade para 200 temporadas completas. O teste de restauração real pela interface passou em 390 e 1.366 px, inclusive com falha de cota simulada e conflito entre abas.
- `npm run test:balance` completou 60.000 partidas em 12 diferenças de OVR, mais 12.288 confrontos de formações. As 16 formações ficaram entre 46,68% e 53,13% contando empate como meio ponto. O pré-build também verifica os confrontos. Nenhuma alteração na curva do motor.
- `node scripts/radar-regression.mjs 0 48 72291 true` verificou 48 partidas, 18.538 fases e 1.246.309 amostras sem falha detectada. Com CPU limitada em 4× no Chromium, duas janelas de seis segundos em amistosos distintos registraram cerca de 25 e 42 callbacks de animação por segundo, respectivamente antes e depois dos ajustes. É uma observação curta, sem controle de cena ou carga da máquina. Não equivale a teste em computador antigo.

| OVR | Vitória A | Empates | Vitória B |
|---|---:|---:|---:|
| 55 × 55 | 1887 | 1180 | 1933 |
| 55 × 56 | 1789 | 1256 | 1955 |
| 55 × 57 | 1815 | 1246 | 1939 |
| 55 × 58 | 1762 | 1197 | 2041 |
| 55 × 59 | 1644 | 1201 | 2155 |
| 55 × 60 | 1636 | 1212 | 2152 |
| 55 × 65 | 1325 | 1138 | 2537 |
| 55 × 82 | 263 | 469 | 4268 |

Pendências de validação incluem celulares físicos, rede lenta, acessibilidade com leitor de tela, máquinas antigas, avaliação da locução por ouvintes e histórico extenso com todas as súmulas. Melhorias editoriais como maior variedade de comentaristas e uma linha do tempo interativa de títulos ainda têm espaço para evolução.


### Complemento · 3ccc246

As duas melhorias editoriais citadas no fim da seção anterior foram implementadas. O Hall da Fama permite navegar pelos campeões da Copa e de cada série, comparar com o campeão anterior e carregar mais edições em lotes. A Imprensa inclui três comentaristas fictícios com leituras de probabilidade, marcação e retrospecto. A linha do tempo foi aberta nas quatro larguras e o painel de palpites foi inspecionado na Liga. A compilação direta do Vite, os 104 testes de largura, a validação dos 93 clipes e o fluxo de restauração passaram novamente.


## Avaliação do site publicado em 16/12/2026 · 0085cba

A main recebeu 17 commits por avanço direto. A raiz e /index.html do Render passaram a apontar para index-B3_ts1Yp.js e index-CNUebUng.css. O HTML, os dois arquivos e radar-worker-CQnoTf4w.js coincidiram byte a byte com o build local.

Média simples dos 14 menus principais, com Campeonato separado por modo e as demais abas compartilhadas. Geral 9,4, visual 9,5 e responsividade 9,3. As notas são editoriais e as secundárias não entram na média. Geral considera clareza e facilidade de uso. Visual considera composição e legibilidade. Responsividade considera adaptação e esforço de navegação.

Dois perfis descartáveis de Chromium acessaram a produção. Foram 51 estados em quatro larguras, 320, 390, 768 e 1.366 px. As 204 medições não detectaram transbordamento horizontal do documento. O bilhete e Mais também foram inspecionados no celular simulado. Sem erros de execução capturados. Conferidos placar de fim de jogo, movimento de replay, troca de competição, comparações e navegação. Quatro clipes públicos decodificados. Não houve teste em aparelho físico nem escuta humana.

| Menu | Geral | Visual | Responsividade | Observação |
|---|---:|---:|---:|---|
|Copa tradicional|9,6|9,7|9,3|Os atalhos funcionam. A lista ainda exige rolagem.|
|Liga Tera|9,4|9,5|9,1|A tabela ficou acessível. A página da rodada ainda é longa.|
|Amistoso|9,5|9,5|9,4|Início rápido ao lado dos seletores. Há dois caminhos para iniciar.|
|Ao Vivo|9,5|9,7|9,2|Placar e replay claros. Os números no radar continuam pequenos.|
|Apostas|9,2|9,2|9,1|O bilhete deixou de cobrir os jogos. A banca ainda ocupa espaço.|
|Jogadores|9,4|9,4|9,2|Comparação direta. A Liga tem 44 páginas no cenário testado.|
|Times|9,5|9,5|9,3|Identidade, Tática e Elenco ficaram mais fáceis de localizar.|
|Mercado|9,3|9,4|9,1|O impacto da troca está claro. A confirmação fica abaixo dos atributos.|
|Histórico|9,5|9,4|9,5|Resultados compactos. A súmula da Liga repete o nome da série.|
|Almanaque|9,5|9,5|9,4|Recordes e campanhas bem distribuídos.|
|Impacto & Dados|9,2|9,3|9,0|Há filtro por setor e acesso direto, mas a Liga chegou a 74 páginas.|
|Imprensa|9,4|9,5|9,3|A manchete concentra a notícia e os palpites ficam recolhidos.|
|Hall da Fama|9,5|9,6|9,4|Linha do tempo e troféus se complementam.|
|Artilharia & Elencos|9,4|9,4|9,3|Gols, assistências e notas ficam no mesmo lugar.|

| Tela ou estado | Geral | Visual | Responsividade |
|---|---:|---:|---:|
|Copa antes de começar|9,6|9,7|9,4|
|Criar campeonato|9,4|9,5|9,3|
|Chave eliminatória|9,4|9,5|9,2|
|Lista de jogos da Copa|9,3|9,3|9,1|
|Classificação da Liga|9,4|9,4|9,3|
|Jogos por rodada|9,2|9,3|9,0|
|Almanaque sem jogos|9,2|9,2|9,4|
|Imprensa da Liga|9,4|9,5|9,3|
|Apresentação dos titulares|9,6|9,8|9,3|
|Radar e controles|9,4|9,5|9,1|
|Áudio e amostra|9,3|9,3|9,2|
|Fim de partida|9,4|9,5|9,2|
|Replays|9,4|9,5|9,2|
|Súmula|9,3|9,4|9,1|
|Mais mercados|9,2|9,3|9,1|
|Bilhete móvel|9,3|9,3|9,3|
|Carta de atleta|9,6|9,8|9,4|
|Comparar atletas|9,4|9,5|9,2|
|Comparação de troca|9,4|9,5|9,1|
|Laboratório de formações|9,2|9,2|9,1|
|Edição de elenco|9,2|9,3|9,0|
|Edição de atributos|9,3|9,4|9,1|
|Clubes e campinho|9,2|9,4|9,0|
|Inscrição de atleta|9,2|9,2|9,1|
|Inscrição de clube|9,2|9,3|9,1|
|Festa do título, prévia|9,7|9,8|9,5|
|Configurações e backup|9,4|9,3|9,4|
|Menu Mais|9,3|9,3|9,2|

A 390 px, o Histórico da Liga com 40 jogos mediu 1.413 px, a Imprensa da Liga 1.486 px, a lista da Copa 2.970 px e a página da Liga 3.406 px. A classificação mostrou a estrela de líder antes do primeiro jogo, mesmo com todos os clubes zerados. A súmula exibiu a série duas vezes no título. Esses detalhes ficaram registrados para correção futura.


## 16/12/2026 — Desenvolvimento para computador

Branch `melhorias/transmissao-estadios-ia`, código em `ba75fdf`. A avaliação anterior continua sendo a da versão publicada. Esta etapa não altera a main nem o Render. Por pedido do usuário, os pontos 5, 7, 13 e 14 ficaram fora.

- 1 e 2. A estrela de líder depende de ao menos um jogo disputado pelo primeiro colocado. A série aparece só uma vez no título da súmula da Liga.
- 3 e 4. Impacto & Dados e Jogadores abrem com 100 atletas por página no computador. Há opções de 25, 50, 100, 200 e todos. Impacto ganhou busca e ordenação.
- 6 e 8. Cabeçalho e campanha da Liga mais compactos, jogos da rodada em área rolável e comparação da troca ao lado da confirmação.
- 9 e 10. As onze cartas aparecem juntas em duas linhas. No Histórico, abrir a súmula e escolher Rever partida. É possível pausar, mudar a velocidade, avançar e escolher lances. A reconstrução usa os eventos registrados. O mapa de finalização depende das coordenadas salvas. Não há reconstrução completa dos 22 atletas em jogos antigos.
- 11. A transmissão reúne placar, radar, controles, ritmo dos últimos dez lances e comentários. A resolução interna do campo diminui quando mais da metade de uma janela de 80 quadros leva mais de 26 ms. Não foi medido ganho de FPS em máquinas físicas.
- 12 e 15. Variações de comentários e de seleção dos clipes existentes. Para comparar as vozes, pausar o jogo, abrir Áudio, selecionar uma das seis situações e clicar em Ouvir amostra. Ainda falta avaliar clareza, emoção e pronúncia com ouvintes. Nenhuma nova gravação foi produzida.
- 16. Em Chromium isolado, 200 registros separados com 1.520 súmulas cada, 520.284.677 bytes no total. Uma temporada simulada foi replicada com identificadores próprios. Após recarga, os 200 resumos SHA-256 coincidiram. Não comprova a abertura de um save único de 200 temporadas nem a evolução de 200 temporadas distintas.
- 17. A escolha de passe considera pressão, risco de interceptação, fadiga, placar e tempo restante. Ajustados a recomposição, a cobertura, as corridas para receber e o freio em mudanças de direção. A regressão cobre todas as formações.

### Reprodução dos testes

- `npm run build` passou com aviso do Vite sobre o tamanho do pacote principal.
- `npm run test:balance` avaliou 60.000 partidas por diferença de força e 12.288 confrontos táticos. Com a mesma força, vitória valendo 1 e empate 0,5, as formações ficaram entre 45,9% e 52,1%. Acompanhar o 3-4-3 e sua variante ofensivo nos próximos testes.
- `node scripts/radar-regression.mjs 0 64 72291 true` passou em 64 jogos, 16 formações, quatro velocidades e 4.693.479 amostras de renderização. Os 729 eventos físicos avaliados tiveram contato confirmado.
- Com Playwright e Chromium disponíveis, iniciar `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` e executar `node scripts/desktop.cjs`. Foram 104 verificações de layout nos 13 menus dos dois modos em 1280×720, 1366×768, 1440×900 e 1920×1080. Passaram também os controles, a amostra de voz, os 93 clipes, a paginação, os titulares, a estrela e o replay. Restauração e reversão verificadas em 1280 e 1366.
- `node scripts/full-archive.cjs 200` usa uma base de teste isolada. Para os testes em navegador, CHROMIUM_PATH pode apontar para o executável local.



## 16/12/2026 — Publicação da etapa de computador

Nesta retomada, a main foi avançada sem reescrita de histórico de `12bff0eddf768d0a2d41a873b0070f65556add57` para `90cbfd2c568f43f1c85b2e5e8e731df8e27ab77d` (13 commits). O comparador do GitHub confirmou ambas as branches idênticas nesse momento. Nenhum código adicional foi alterado.

O site público abriu inicialmente com `index-B3_ts1Yp.js` e `index-CNUebUng.css`. Após a atualização, tanto https://copa-tera.onrender.com/ quanto /index.html carregaram `index-Co_ZQh65.js` e `index-BlcoVkPI.css`. A paginação nova exibiu 100 cartões e as opções 25, 50, 100, 200 e Todos; Impacto & Dados também apresentou 100 como valor padrão. Em Chrome de 1363 px, todas as 13 abas da Copa abriram com conteúdo e sem transbordamento horizontal do documento. As mensagens de erro encontradas no log eram da extensão do navegador, não da aplicação. A conferência foi de leitura e navegação: não criei jogos nem alterei elencos, não fiz novos testes de simulação ou de restauração e não atribuí novas notas. O replay histórico não pôde ser verificado nessa sessão, que não tinha súmulas no filtro padrão.

O conector do Render pediu reconexão; o Dashboard também estava sem sessão autenticada. A atualização pública foi constatada diretamente pelo navegador, mas o ID/status administrativo do deploy não foi confirmado nesta retomada. Não foi disparado um deploy manual redundante. As pendências da etapa anterior (escuta por ouvintes e um save único com 200 temporadas de súmulas completas) continuam.


## Reavaliação em computador · main ae37d2d

Média editorial de 14 linhas com pesos iguais. Geral 9,56, visual 9,54 e responsividade 9,49. Comparação com as notas da revisão de computador registradas no TXT. A escala avalia facilidade de uso, design e acesso aos controles. Não mede a taxa de aprovação dos testes.

|Menu|Geral|Visual|Responsividade|Observação|
|---|---:|---:|---:|---|
|Copa tradicional|9,7|9,8|9,7|Banner menor em telas baixas, com destaque para o campeão.|
|Liga Tera|9,5|9,6|9,3|Progresso unificado. A página continua longa.|
|Amistoso|9,6|9,6|9,5|Estádio e confronto lado a lado, início junto dos seletores.|
|Ao Vivo|9,7|9,7|9,6|Amostras corrigidas, câmera adaptada e novos atalhos. Falta escuta humana.|
|Apostas|9,5|9,4|9,5|Filtro por série e salto de página. Ainda há rolagem interna.|
|Jogadores|9,5|9,5|9,5|Busca permanece à vista com filtros fechados.|
|Times|9,6|9,5|9,6|Busca por nome sem exigir acentos na Liga.|
|Mercado|9,6|9,5|9,6|OVR dos titulares visível antes da seleção.|
|Histórico|9,6|9,4|9,5|Filtros sem resultado agora têm saída direta.|
|Almanaque|9,4|9,4|9,4|Destaca nova maior goleada entre edições salvas.|
|Impacto & Dados|9,5|9,5|9,4|Coluna de ordenação destacada.|
|Imprensa|9,5|9,5|9,4|Menos repetição e retrospecto recente do mandante.|
|Hall da Fama|9,7|9,7|9,5|Sequências de títulos identificadas na linha do tempo.|
|Artilharia & Elencos|9,4|9,4|9,4|Inscrição separada visualmente dos rankings.|

Build local aprovado com aviso de tamanho do JS principal (1.169 kB antes de gzip). scripts/desktop.cjs no preview do Vite passou nas 104 medições em quatro resoluções de 1280×720 a 1920×1080, incluindo ainda busca, seleção da amostra turn.mp3, filtro por série, tabela, replay e decodificação de 93 áudios. Inspeção adicional em 1363×936 durante o desenvolvimento. Apostas com 1.521 confrontos passou de 507 para 77 páginas. Sem novas gravações, escuta humana ou medição de FPS em máquinas antigas.

node scripts/balance.mjs 1000 0 1 2 3 4 5 10 27 --formations=12 cobriu 8 mil jogos por faixas e 3.072 duelos entre formações. Diferença de 5 resultou em 347 vitórias do time A, 229 empates e 424 vitórias do B. Sem cotas fixas. node scripts/radar-regression.mjs 0 32 72291 true verificou 12.320 fases e 361 contatos em 32 partidas sem falhas detectadas.

node scripts/single-save.cjs 200 gerou um registro current em IndexedDB com 520.246.588 bytes de conteúdo. Teste isolado no Chromium, mesma temporada simulada replicada com IDs diferentes, blocos montados progressivamente e leitura de cada temporada após recarga. Os 200 hashes conferiram, cobrindo 304.000 súmulas compactadas. O teste não avalia 200 carreiras independentes ou o custo de abrir o conjunto inteiro na interface. O formato de salvamento permaneceu igual.


## 17/12/2026 — Revisão após integração do código d00a0e6 à main

Assistente — Integrei as melhorias à main. Na Liga a 1366 × 768 medi 1.852 px na visão completa, 1.215 em Jogo e 1.265 em Tabela e rodada. O build separou dez escudos WebP e gerou 447 kB de JS principal e 158 kB de bibliotecas. Passaram 104 verificações de desktop, 48 jogos do radar e a decodificação de 111 clipes. Conferi os quatro exemplos novos e a seleção das chamadas. Ainda falta avaliar a naturalidade da voz com ouvintes.
O teste scripts/archive-ui.cjs abriu a interface em 77,7 s com 200 temporadas replicadas de uma simulação, IDs distintos e 519.683.116 bytes no save. O Histórico exibiu 304.000 jogos em mais 2,3 s e abriu uma súmula da primeira temporada. Abertura inicial e fluidez dos movimentos ainda podem melhorar. As notas são avaliações subjetivas, com foco no desktop. Mantive as notas dos menus sem mudança relevante.

Menu | Geral | Visual | Responsividade | Observação
--- | --- | --- | --- | ---
Copa tradicional | 9,7 | 9,8 | 9,7 | Banner menor em telas baixas, com destaque para o campeão.
Liga Tera | 9,7 | 9,7 | 9,7 | Jogo e tabela separados, com visão completa opcional.
Amistoso | 9,6 | 9,6 | 9,5 | Estádio e confronto lado a lado, início junto dos seletores.
Ao Vivo | 9,8 | 9,8 | 9,6 | 18 novas chamadas e mudanças de direção mais suaves. Falta escuta humana.
Apostas | 9,5 | 9,4 | 9,5 | Filtro por série e salto de página. Ainda há rolagem interna.
Jogadores | 9,5 | 9,5 | 9,5 | Busca permanece à vista com filtros fechados.
Times | 9,6 | 9,5 | 9,6 | Busca por nome sem exigir acentos na Liga.
Mercado | 9,6 | 9,5 | 9,6 | OVR dos titulares visível antes da seleção.
Histórico | 9,7 | 9,4 | 9,5 | Abriu 304.000 jogos e uma súmula antiga. A carga inicial ainda demora.
Almanaque | 9,4 | 9,4 | 9,4 | Destaca nova maior goleada entre edições salvas.
Impacto & Dados | 9,5 | 9,5 | 9,4 | Coluna de ordenação destacada.
Imprensa | 9,5 | 9,5 | 9,4 | Menos repetição e retrospecto recente do mandante.
Hall da Fama | 9,7 | 9,7 | 9,5 | Sequências de títulos identificadas na linha do tempo.
Artilharia & Elencos | 9,4 | 9,4 | 9,4 | Inscrição separada visualmente dos rankings.

Médias na mesma ordem — 9,59 / 9,55 / 9,52.


## 17/12/2026 — Painel do organizador e auditoria desktop

**Corrigi o painel da transmissão na [branch de melhorias](https://github.com/Bnpm1/copa-tera/commit/3b2830fdbe1393a271b31751f75670692b883d9f). A correção ainda não está na main nem no Render.**

Na resolução do print, a janela começava 125 px acima da tela. Agora ela abre centralizada, com rolagem interna e o botão **Fechar** sempre visível. Fechar ou apertar Esc mantém o canal ativo. **Encerrar canal** encerra a transmissão para os espectadores.

Testei com um organizador e um espectador locais. Copiei o link, reabri o painel, conferi que o convite continuava igual e confirmei o encerramento do lado do espectador. O build e as 168 verificações de layout da Copa passaram. Registrei nossas falas no [CONVERSA-COPA-TERA.txt](https://github.com/Bnpm1/copa-tera/blob/melhorias/transmissao-estadios-ia/CONVERSA-COPA-TERA.txt).

## Notas no computador

| Produto | Geral | Visual | Responsividade |
|---|---:|---:|---:|
| Copa Tera e Liga | **9,43** | 9,48 | 9,34 |
| TERA TV | **9,29** | 9,34 | 9,21 |

As notas são subjetivas. Cada média considera apenas os menus principais. Avaliei leitura, acesso aos controles e rolagem. Algumas telas da Liga estavam sem jogos, e a avaliação das telas secundárias também usa o código e os testes anteriores. Não testei apostas liquidadas nem uma transmissão prolongada em produção nesta rodada.

## Copa Tera

| Menu | Geral | Visual | Resp. | O que falta |
|---|---:|---:|---:|---|
| Campeonato | 9,4 | 9,6 | 9,1 | Deixar o próximo jogo acessível ao rolar |
| Amistoso | 9,5 | 9,6 | 9,4 | Salvar duelos favoritos |
| Ao Vivo | 9,6 | 9,7 | 9,4 | Reunir placar, replay e melhores lances no pós-jogo |
| Jogadores | 9,4 | 9,5 | 9,3 | Aproximar a busca das primeiras cartas |
| Times | 9,5 | 9,6 | 9,4 | Prévia do uniforme com o escudo aplicado |
| Mercado | 9,5 | 9,4 | 9,4 | Destacar o efeito da troca por posição |
| Histórico | 9,4 | 9,3 | 9,4 | Preservar filtros entre sessões |
| Almanaque | 9,4 | 9,4 | 9,3 | Comparar duas edições lado a lado |
| Impacto & Dados | 9,2 | 9,2 | 9,1 | Mostrar o ranking antes dos filtros avançados |
| Imprensa | 9,4 | 9,5 | 9,4 | Agrupar notícias por rodada |
| Hall da Fama | 9,6 | 9,7 | 9,5 | Filtrar conquistas por clube |
| Artilharia & Elencos | 9,3 | 9,3 | 9,4 | Separar inscrição e consulta de rankings |

## TERA TV

| Menu | Geral | Visual | Resp. | O que falta |
|---|---:|---:|---:|---|
| Transmissão | 9,5 | 9,6 | 9,3 | Mostrar o atraso do sinal ao espectador |
| Chaveamento | 9,4 | 9,5 | 9,2 | Seguir o caminho de um clube |
| Estatísticas | 9,4 | 9,4 | 9,5 | Comparar primeiro e segundo tempos |
| Jogadores | 9,2 | 9,2 | 9,0 | Ordenar por nota e fixar o cabeçalho |
| Súmulas | 9,0 | 9,1 | 8,7 | Criar atalhos para gols, cartões e notas |
| Artilharia | 9,3 | 9,3 | 9,5 | Incluir jogos e média de gols |
| Apostas | 9,2 | 9,3 | 9,3 | Mostrar saldo projetado e lucro separado do retorno |

## Abas e painéis internos

| Menu | Geral | Visual | Resp. | O que falta |
|---|---:|---:|---:|---|
| Criar campeonato | 9,4 | 9,4 | 9,4 | Prévia da chave antes de confirmar |
| Chave e repescagem | 9,4 | 9,5 | 9,1 | Destacar um clube em todas as fases |
| Lista de jogos | 9,4 | 9,3 | 9,5 | Filtro de pendentes |
| Liga · Jogo | 9,6 | 9,6 | 9,4 | Atalho para o próximo confronto |
| Liga · Tabela | 9,5 | 9,5 | 9,3 | Fixar o clube ao rolar colunas |
| Liga · Rodadas | 9,5 | 9,4 | 9,4 | Resumir mudanças nas quatro séries |
| Liga · Notas do jogo | 9,4 | 9,4 | 9,5 | Ligar a nota aos lances |
| Liga · Série A | 9,5 | 9,5 | 9,4 | Mostrar distância para o título |
| Liga · Série B | 9,4 | 9,4 | 9,4 | Marcar confrontos pelo acesso |
| Liga · Série C | 9,4 | 9,4 | 9,4 | Exibir distância para as zonas de corte |
| Liga · Série D | 9,4 | 9,4 | 9,4 | Mostrar evolução por rodada |
| Escalações | 9,6 | 9,7 | 9,5 | Incluir retrospecto do clássico |
| Campo e radar | 9,6 | 9,7 | 9,4 | Reforçar contraste da bola sob chuva |
| Replay | 9,5 | 9,5 | 9,3 | Marcar gols e defesas na linha do tempo |
| Carta do atleta | 9,5 | 9,6 | 9,4 | Comparar evolução entre datas |
| Comparador | 9,4 | 9,4 | 9,2 | Manter nomes visíveis até o fim |
| Tática | 9,5 | 9,5 | 9,3 | Comparar duas formações |
| Elenco e atributos | 9,4 | 9,3 | 9,3 | Destacar atributos alterados |
| Inscrições | 9,2 | 9,1 | 9,3 | Mostrar requisitos pendentes |
| Configurações | 9,3 | 9,2 | 9,3 | Separar preferências e ações de risco |
| Backup e nuvem | 9,0 | 9,0 | 9,2 | Estimar espaço necessário antes de restaurar |
| TV · Painel do organizador | 9,6 | 9,4 | 9,7 | Explicar como agir quando o sinal piora |
| TV · Entrada e espera | 9,3 | 9,4 | 9,4 | Destacar o próximo duelo |
| TV · Lance a lance e áudio | 9,4 | 9,4 | 9,3 | Separar volumes de torcida e voz |
| TV · Craque e pós-jogo | 9,5 | 9,6 | 9,3 | Vincular o craque aos melhores lances |
| TV · Perfil e saldo | 9,1 | 9,2 | 9,3 | Recuperar perfil em outro navegador |
| TV · Bilhete e histórico | 9,2 | 9,2 | 9,2 | Separar pendentes e liquidados |

**Eu priorizaria Súmulas da TV, Campeonato e Impacto & Dados.** Em 1366 × 768, uma súmula chegou a 3.409 px de altura e o Campeonato da Copa a 2.578 px. Atalhos para os lances e para o próximo jogo reduziriam a rolagem. Em Impacto, deixaria o ranking visível logo na abertura.


## 17/12/2026 — Melhorias antes da publicação

Implementação em b6077df (TV) e 3831d18 (Copa). A main permanece em 5f0d50a. As notas anteriores são da versão anterior a esta rodada.

- 1, 4, 8, 9, 23 — Abas na súmula, ordenação dentro de cada equipe, acompanhamento por clube, estatísticas por tempo e médias por participação.
- 5, 13, 26, 27 — Estimativa com metade dos tempos de ida e volta nas duas conexões e o intervalo de interpolação em jogo, controles separados de torcida e voz, contorno na bola com chuva ou garoa e orientação ao organizador.
- 11, 12 — Projeções de ganho e perda, cópia local do perfil protegida por senha. Exportar antes de apagar dados do navegador. A restauração não substitui outro perfil confirmado. Saldos e bilhetes ficam sob controle do organizador.
- 2, 3, 10, 19, 28 — Acesso ao próximo jogo durante rolagem, ranking e filtros, destaques nos replays, confrontos favoritos por modo e filtros locais do histórico.
- 15, 16, 17, 24, 25 — Destaque de maior variação setorial, comparação tática, resumo das rodadas completas nas quatro séries, prévia com escudo e últimos cinco clássicos oficiais em tempo normal.
- 20, 21, 22 — Imprensa por rodada ou fase quando registrada, conquistas por clube e comparação de duas edições oficiais com partidas salvas.

Passaram npm run build, scripts/desktop.cjs completo e --broadcast, scripts/studio.cjs e tv/test.js. O Vite manteve o aviso de pacote acima de 500 kB. No Chromium local, a abertura de Estatísticas na súmula ficou em 897 px a 1366 × 768. A página antiga chegou a 3.409 px em outra simulação. A cópia protegida foi testada em contextos isolados com senha errada e correta. Conferidos indicador e volumes durante jogo local, sem avaliação acústica humana ou transmissão de longa duração pela internet.


## 17/12/2026 — Publicação confirmada nos dois serviços do Render

Versão 0b6e813. Testes em perfis descartáveis do Chromium.

**Publiquei as 24 melhorias e a correção da janela de transmissão na main.** Conferi a [Copa Tera](https://copa-tera.onrender.com/) e a [TERA TV](https://tera-tv.onrender.com/) no Render. Os 142 arquivos da Copa e os 7 da TV conferidos em produção são idênticos aos da versão testada.

- **Copa Tera** — Os 12 menus passaram por 168 verificações de layout nos dois modos. Na resolução do seu print, consegui rolar o painel, copiar o link e reabrir a janela sem perder o canal.
- **TERA TV** — Conferi as 7 abas em 5 resoluções. Testei uma partida ao vivo, os volumes independentes e o encerramento pelo organizador. A primeira abertura para restaurar o perfil demorou além do limite do teste. Na repetição, a senha errada foi recusada e a correta recuperou o perfil.

O teste ao vivo foi curto, com um espectador.

## Notas por menu

| Produto | Geral | Visual | Responsividade |
|---|---:|---:|---:|
| Copa Tera e Liga | **9,54** | 9,51 | 9,43 |
| TERA TV | **9,53** | 9,46 | 9,39 |

São notas subjetivas, com foco no computador. Cada coluna é a média simples dos menus abaixo. Em responsividade, considerei também a rolagem necessária para acessar os controles.

### Copa Tera e Liga

| Menu | Geral | Visual | Resp. | O que falta |
|---|---:|---:|---:|---|
| Campeonato | 9,6 | 9,6 | 9,4 | Encurtar o caminho até a chave |
| Amistoso | 9,6 | 9,5 | 9,4 | Aproximar favoritos e seletores |
| Ao Vivo | 9,7 | 9,7 | 9,5 | Juntar placar e replay no pós-jogo |
| Jogadores | 9,4 | 9,5 | 9,3 | Exibir mais cartas ao abrir a Liga |
| Times | 9,6 | 9,6 | 9,4 | Destacar diferenças entre formações |
| Mercado | 9,6 | 9,5 | 9,5 | Mostrar o motivo de cada mudança de OVR |
| Histórico | 9,6 | 9,4 | 9,5 | Resumir os filtros ativos |
| Almanaque | 9,5 | 9,4 | 9,4 | Destacar a maior evolução entre edições |
| Impacto & Dados | 9,5 | 9,4 | 9,4 | Fixar o nome ao rolar a tabela |
| Imprensa | 9,5 | 9,5 | 9,4 | Adicionar busca por clube |
| Hall da Fama | 9,6 | 9,7 | 9,5 | Comparar conquistas de dois clubes |
| Artilharia & Elencos | 9,3 | 9,3 | 9,4 | Separar cadastro e consulta |

### TERA TV

| Menu | Geral | Visual | Resp. | O que falta |
|---|---:|---:|---:|---|
| Transmissão | 9,6 | 9,6 | 9,4 | Dar mais altura ao campo |
| Chaveamento | 9,6 | 9,5 | 9,4 | Centralizar o próximo confronto do clube |
| Estatísticas | 9,5 | 9,5 | 9,3 | Manter o placar à vista ao comparar tempos |
| Jogadores | 9,5 | 9,3 | 9,3 | Destacar o líder de cada indicador |
| Súmulas | 9,6 | 9,5 | 9,5 | Filtrar os acontecimentos por tipo |
| Artilharia | 9,5 | 9,4 | 9,5 | Evidenciar empates na liderança |
| Apostas | 9,4 | 9,4 | 9,3 | Separar bilhetes abertos e encerrados |

**A maior melhora foi em Súmulas.** A nota de responsividade passou de 8,7 para 9,5. Em 1366 × 768, a abertura da aba Estatísticas ocupou 897 px de altura. Antes, uma súmula com tudo junto chegou a 3.409 px em outra partida. Eu priorizaria agora o Campeonato da Copa, que ainda chegou a 2.578 px, e a comparação entre tempos na TV.

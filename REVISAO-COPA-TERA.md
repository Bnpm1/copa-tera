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

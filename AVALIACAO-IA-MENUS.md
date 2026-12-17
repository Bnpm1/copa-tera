# Copa Tera e Tera TV | 17 de dezembro de 2026

## Revisão de 17/12/2026 após a integração de c67b4ed

Notas de produto de 0 a 10. Considero legibilidade, acesso às ações, consistência do futebol, estabilidade no navegador e o que falta validar em produção. São avaliações subjetivas. As tabelas posteriores registram a revisão anterior.

| Área | Visual | Responsividade | Uso geral |
|---|---:|---:|---:|
| Copa Tera | 8,9 | 8,8 | 8,9 |
| Liga Tera | 8,7 | 8,5 | 8,6 |
| Tera TV | 9,0 | 8,9 | 8,9 |

| Categoria | Nota | Resultado e próximo passo |
|---|---:|---|
| IA coletiva | 8,9 | Segundo apoio rompe a linha e zagueiros cobrem o primeiro marcador. Medir se o time protege os dois corredores. |
| Disputas | 8,8 | Checagem ao longo de passes e erros de passe em jogo aberto no radar completo. Estender a chutes, passes auxiliares e bolas altas com disputa por altura. |
| Goleiros | 9,0 | Antecipação em cruzamentos pela ponta. Avaliar a decisão entre encaixar e espalmar. |
| Finalização e personalidade | 8,6 | Pé preferido estável estimado por posição e identificação do atleta, com efeito no chute angulado. Permitir edição manual. |
| Fluidez | 8,9 | Frenagem e troca de direção ajustadas. Medir as mudanças de velocidade mais bruscas em aparelhos intermediários. |
| Estatísticas e replay | 8,9 | Filtro por lance, velocidade independente, mapa por destino das ações e pressão por cinco minutos. O gráfico conta ações no terço final, sem rastreamento contínuo dos jogadores. |
| Cerimônia | 9,0 | Lista com jogo, minuto, autor e placar dos gols disponíveis. A TV recebe até 120 gols. Próxima etapa seria reproduzir os vídeos dos lances. |
| Entrada e perfis | 9,0 | O convite preenche só o canal. Nick digitado em cada abertura, com recuperação automática após perda de rede. O nick não comprova identidade nem torna o canal privado. |
| Transmissão | 8,3 | Ganho local pelo servidor. Falta comparar redes reais e validar o modo direto em navegadores de redes distintas. |
| Carregamento | 8,2 | O JS principal caiu de 520,48 para 423,45 kB. Com gzip, JS principal e CSS juntos passaram de 179,92 para 179,21 kB. Ainda vale carregar telas pouco usadas sob demanda. A TV adia os escudos até o envio do formulário e comprime os arquivos. |

### Evidências e limites

- No Chromium local com um espectador, a mediana do envio por WebSocket ao desenho interpolado caiu de 31,2 para 18,3 ms. O p95 caiu de 47,5 para 36,1 ms. Uma janela de oito segundos por versão, 791 e 917 desenhos. Inclui chamadas repetidas de desenho, sem medir o tempo até a exibição física da tela. Para repetir, execute `node scripts/tv-latency.cjs` com Vite na porta 5173 e a TV local na 8899 em modo de teste. Mantenha o script ao comparar com a versão antiga. O indicador anterior de 54 ms usava outro método.
- O modo direto é opcional nos dois lados e envia apenas os quadros. O organizador marca a opção antes de criar o canal e o espectador antes de assistir. Até oito conexões diretas por organizador, com exposição de IP entre pares e uso do STUN do Google. O canal de dados transferiu um quadro e mediu ida e volta em teste local isolado com Werift. O Chromium deste ambiente negociou oferta e resposta, sem rota direta. A transmissão pelo servidor funcionou nesse cenário.
- `node scripts/radar-regression.mjs 0 32 72291 true` percorreu 12.316 fases sem falhas detectadas. Foram 80 contatos novos, 69 desvios e 11 interceptações com domínio. Tempo regulamentar de 180 segundos em 1×. Estresse com equipes desiguais, sem inferir média de gols para o campeonato.
- `scripts/tv-profile.cjs` verificou recarga, outra aba, nick incorreto, saldo e novo convite. `DIRECT=1 ALL_GAMES=1 node scripts/tv.cjs` percorreu 18 partidas com dois espectadores, pausa, replay, campeão, reabertura da cerimônia e isolamento da Liga. O teste mais curto foi repetido após os ajustes finais do canal direto.
- Outras mudanças incluem busca por edição ou temporada no Hall, contador fixo de clubes na criação, posição e clube fixos na tabela completa, comparação compacta no Mercado, controles recolhíveis, destaque de líderes e empates na TV.
- O teste de interface percorreu 52 estados distintos em 320, 390, 768 e 1366 px. Nenhum excedeu a largura da janela. As faixas de lances no encerramento e no replay têm rolagem horizontal interna e seletor alternativo. A validação foi feita em Chromium, sem Safari ou celulares físicos. O build Vite e os testes do servidor passaram. A publicação no Render e a latência real dos convidados continuam sem confirmação.

## Revisão anterior

### Como ler as notas

Notas de 0 a 10 atribuídas após inspecionar a interface no Chromium e testar os fluxos principais. Visual considera legibilidade, hierarquia e consistência. Responsividade considera acesso aos controles, espaço ocupado e rolagem. Geral inclui a facilidade de concluir a tarefa, por isso pode diferir da média das outras duas. As notas são julgamentos de produto. Os testes automáticos não geram notas.

A inspeção final percorreu 52 telas ou estados em 320, 390, 768 e 1366 px no Chromium. Nenhuma das 208 verificações encontrou página mais larga que a janela. As faixas de lances continuam com rolagem interna e seletor alternativo. Foram revisadas capturas de 390 e 1366 px e os estados de final e cerimônia em teste separado. As telas abaixo incluem estados agrupados, abas secundárias e controles dentro da mesma página. Não testei celulares físicos nem Safari. As telas sem mudança relevante mantêm a avaliação anterior.

## Copa Tera

| Tela ou estado | Visual | Responsiva | Geral | Próximo passo para 10 |
|---|---:|---:|---:|---|
| Início | 9,0 | 8,8 | 8,9 | Separar melhor o campeão anterior da edição que vai começar. |
| Campeonato em andamento | 8,9 | 8,9 | 9,0 | Deixar a próxima partida acima do seletor de formato e mostrar a fase atual no atalho. |
| Criar campeonato | 8,5 | 8,0 | 8,3 | Mostrar quantos clubes já foram escolhidos durante a rolagem dos 12 seletores. |
| Amistoso | 8,6 | 8,5 | 8,5 | Aproximar a escolha dos times do placar e mostrar se o canal está aberto. |
| Ao Vivo | 9,1 | 8,7 | 8,9 | Recolher áudio e estádio em um toque para ganhar altura no celular. |
| Apresentação | 9,2 | 8,7 | 9,0 | Dar mais espaço aos nomes compridos na escalação de decisões. |
| Fim de jogo | 8,9 | 8,9 | 8,9 | Levar o resumo do MVP e o botão de próximo jogo para perto do placar. |
| Replay | 8,7 | 8,7 | 8,8 | Adicionar filtros por tipo e um controle de velocidade exclusivo do replay. |
| Jogadores | 8,7 | 8,6 | 8,6 | Manter filtros e comparação visíveis entre páginas. |
| Carta do atleta | 9,2 | 8,8 | 9,0 | Mostrar escala e datas no gráfico de evolução. |
| Times e identidade | 8,8 | 8,5 | 8,6 | Agrupar escudo, camisa e estádio em uma prévia única. |
| Tática | 8,7 | 8,1 | 8,4 | Mostrar a mudança de desenho no campo junto ao seletor de formação no celular. |
| Editar elenco | 8,6 | 8,6 | 8,6 | Destacar as alterações ainda não salvas e isolar a remoção. |
| Mercado | 8,6 | 8,1 | 8,3 | Manter os dois jogadores lado a lado em uma comparação compacta no celular. |
| Histórico | 8,4 | 8,5 | 8,4 | Destacar placar, fase e decisão por pênaltis antes dos filtros. |
| Almanaque | 8,3 | 8,3 | 8,3 | Mostrar o recorde principal antes dos painéis recolhidos. |
| Impacto & Dados | 8,4 | 8,1 | 8,2 | Explicar a pontuação ao lado do valor e permitir escolher colunas. |
| Imprensa | 9,0 | 8,7 | 8,9 | Criar uma capa própria para a final e uma retrospectiva por clube. |
| Hall da Fama | 9,0 | 8,9 | 9,1 | Incluir busca por edição e mostrar o que falta em arquivos incompletos. |
| Artilharia & Elencos | 8,4 | 8,2 | 8,3 | Dar mais espaço ao ranking e destacar os três primeiros. |
| Clubes e campinho | 8,7 | 8,1 | 8,4 | Deixar o campo visível antes dos controles de escudo. |
| Inscrever jogador ou clube | 8,6 | 8,5 | 8,6 | Exibir erros junto de cada campo antes do envio. |
| Configurações | 8,3 | 8,3 | 8,3 | Destacar a data do último backup e separar recuperação de reinício. |
| Estúdio de TV | 8,6 | 8,5 | 8,6 | Separar atraso de rede, preparação e reprodução no indicador. |
| Cerimônia do campeão | 9,3 | 8,8 | 9,1 | Oferecer avanço automático opcional e foto de cada premiado. Cerimônia do organizador inspecionada em desktop. |

## Liga Tera

A rodada usada na inspeção teve 40 jogos nas quatro séries. O Ao Vivo da Liga foi avaliado em espera e em partida no teste de isolamento. A Liga permanece fora do canal público.

| Tela | Visual | Responsiva | Geral | Próximo passo para 10 |
|---|---:|---:|---:|---|
| Campeonato e jogo | 8,8 | 8,3 | 8,5 | Diminuir a altura do resumo e dos filtros de série. |
| Tabela | 8,6 | 8,0 | 8,3 | Fixar posição e clube ao consultar as colunas. |
| Rodadas | 8,5 | 8,4 | 8,4 | Destacar a partida do clube selecionado. |
| Notas do jogo | 8,8 | 8,7 | 8,8 | Dar acesso à ficha do atleta por toque diretamente na nota. |
| Amistoso | 8,6 | 8,3 | 8,4 | Permitir busca entre os 80 clubes diretamente na seleção. |
| Ao Vivo | 8,6 | 8,2 | 8,4 | Na espera, mostrar série, rodada e estádio junto ao confronto. |
| Jogadores | 8,6 | 8,2 | 8,4 | Atalhos por série e clube para reduzir a paginação. |
| Times | 8,6 | 8,2 | 8,4 | Mostrar a série próxima ao clube em edição. |
| Mercado | 8,5 | 8,0 | 8,2 | Comparar setor e força antes e depois da troca em uma única tela. |
| Histórico | 8,5 | 8,4 | 8,4 | Agrupar a lista por série e rodada. |
| Almanaque | 8,4 | 8,3 | 8,3 | Explicitar se o recorde vale para uma série ou todas. |
| Impacto & Dados | 8,3 | 8,0 | 8,2 | Manter o filtro de série e o líder visíveis na rolagem. |
| Imprensa | 8,9 | 8,5 | 8,7 | Destacar acessos e quedas com a evolução na tabela. |
| Hall da Fama | 8,7 | 8,5 | 8,6 | Separar títulos da Copa e da Liga por competição. |
| Artilharia & Elencos | 8,4 | 8,0 | 8,2 | Mostrar a série e o clube de cada atleta em formato compacto. |

## Tera TV

| Tela ou estado | Visual | Responsiva | Geral | Próximo passo para 10 |
|---|---:|---:|---:|---|
| Convite e nick | 9,1 | 9,0 | 9,0 | Exibir o nome do canal antes de confirmar a entrada. |
| Espera | 8,8 | 8,7 | 8,7 | Mostrar se a próxima partida é amistoso ou Copa assim que for definida. |
| Apresentação | 9,2 | 8,8 | 9,0 | Ajustar nomes longos ao lado da formação e encurtar a entrada em telas baixas. |
| Transmissão | 9,2 | 8,9 | 9,0 | Recolher navegação e mixer. Testar em rede móvel e Safari. |
| Chaveamento | 9,0 | 8,8 | 8,9 | Mostrar miniatura do caminho até a final e manter a rodada selecionada ao voltar. |
| Estatísticas | 8,9 | 8,8 | 8,9 | Adicionar gráfico cumulativo por minuto para comparar períodos de pressão. |
| Jogadores | 8,8 | 8,9 | 8,9 | Permitir comparar dois atletas e aumentar a fonte das legendas. |
| Súmulas e estatísticas | 8,3 | 8,1 | 8,2 | Alinhar os números sob os escudos em duas colunas. |
| Súmulas e acontecimentos | 8,1 | 8,1 | 8,1 | Usar minuto e ícone em colunas próprias. |
| Súmulas e notas | 8,8 | 8,9 | 8,9 | Adicionar destaque por setor e comparação com a média do elenco. |
| Artilharia | 8,5 | 8,5 | 8,5 | Dar destaque aos líderes e indicar empates. |
| Apostas | 8,6 | 8,0 | 8,3 | Fixar o bilhete no rodapé ao escolher vários palpites. |
| Encerramento | 8,8 | 8,5 | 8,6 | Deixar placar e próximo jogo no mesmo bloco. |
| Final e taça | 9,4 | 9,0 | 9,2 | Oferecer retrospectiva de gols e transição automática opcional entre premiados. |

## IA e gameplay

| Componente | Nota | O que observei | Próximo passo para 10 |
|---|---:|---|---|
| Posição e desfecho | 9,0 | A simulação ao vivo verifica o início real da finalização, inclusive de cabeça e falta direta. O placar e as estatísticas seguem o resultado revisto. | Estender a leitura a cada toque e interceptação no meio do passe. |
| Goleiros | 8,9 | Ângulo, distância e corredor livre influenciam a saída. A defesa considera quatro zonas para espalmar. | Considerar o deslocamento do goleiro antes do chute e saídas em cruzamentos. |
| Movimentação coletiva | 8,6 | A formação reposiciona os atletas e o passador considera o próximo apoio. | Coordenar ultrapassagem, cobertura e terceiro homem na mesma sequência. |
| Decisões | 8,8 | A projeção do segundo passe estima a aproximação da marcação durante a primeira bola. | Avaliar o custo de perder a bola em contra-ataque. |
| Personalidade | 8,3 | Os perfis reagem a risco, atributos e confiança durante o jogo. | Registrar lado preferido e padrões recorrentes de cada atleta. |
| Bolas paradas | 8,5 | Foram observadas combinações no primeiro e segundo pau, faltas diretas e cruzadas. | Acrescentar escanteio curto e corrida para arrastar a marcação. |
| Adaptação tática | 8,9 | O time pode buscar o 4-3-3 ofensivo ou proteger com o 4-1-4-1. Há intervalo mínimo de 15 minutos simulados entre mudanças. | Detectar qual corredor está cedendo mais chances. |
| Contato e sobras | 8,6 | O rebote espalmado considera as posições, a velocidade, a reação e a força na disputa. | Atualizar a corrida caso alguém desvie no trajeto. |
| Pressão e confiança | 8,6 | Acertos, erros, participações em gols e defesas mudam a confiança individual com efeito limitado. | Tornar a variação visível e calibrar a recuperação após erro grave. |
| Finalizações e gestos | 8,6 | Chute, salto e mergulho usam movimentos de membros nos marcadores do radar 2D. | Animar a preparação do chute e distinguir o pé dominante. |
| Fluidez | 8,8 | Tempo redistribuído conforme os deslocamentos. As duas etapas preservam 90 segundos cada. | Reduzir picos remanescentes sem acelerar a bola e medir em aparelho de entrada. |

O modo ao vivo calcula a partida antes de exibi-la, em um worker. O contato é o instante da trajetória simulada. A verificação não depende da taxa de atualização da tela. O modo rápido usa projeções. Pênaltis e eventos como VAR continuam com regras próprias. A alteração no contato modifica decisões probabilísticas, sem impor uma taxa fixa de gols.

## Campeonato e Hall

Em **Campeonato**, termine todas as partidas, inclusive eventual disputa de terceiro lugar. **Finalizar e coroar campeão** grava o título ausente ou reabre a cerimônia. O registro automático continua ativo. **Cancelar edição sem campeão** arquiva uma competição incompleta.

Em **Hall da Fama**, **Recuperar título da edição #8** só aparece se o arquivo local contiver a decisão válida e o título estiver ausente. A recuperação usa o vencedor salvo, inclusive nos pênaltis, e não repete a evolução dos atletas. A final da chave superior, sozinha, não vale como título. Em pontos corridos, o arquivo precisa identificar o formato e comprovar o total de partidas. Sem os resultados salvos não é possível identificar o campeão. A edição real do usuário não foi acessada.

## Evidência dos testes

- Nas 60 partidas completas geradas com trajetória, 1.184 contatos conferidos coincidiram com a origem da finalização dentro de 0,01 unidade. A leitura alterou 71 desfechos. Foram 167 gols, 106 saídas, 86 rebotes e 65 outras sobras. Houve dois gols de falta direta e 16 em jogadas aéreas de faltas, escanteios e cruzamentos. É uma amostra pequena para estimar eventos raros.
- Em 32 partidas de regressão, 1.405.261 amostras de reprodução e 8.190.824 deslocamentos de jogadores em 1×, não houve falhas nas verificações do script. Os 90 minutos simulados ocuparam 180 segundos, além de intervalos, interrupções de exibição, acréscimos e eventual disputa por pênaltis. O maior deslocamento em 1/60 s passou de 18,80 para 5,97 unidades internas. A fração acima de três unidades passou de 1,82% para 1,31%. A medição de 5,21 era intermediária.
- Em 5.000 simulações rápidas, 14.187 gols e 508 gols de falta direta. Nas disputas de pênaltis, o primeiro lado teve 5.000 gols, 1.047 defesas e 584 erros. O outro teve 5.007 gols, 1.055 defesas e 528 erros. Com 27 pontos de diferença de OVR, o mais fraco venceu 257, empatou 474 e perdeu 4.269 em 5.000, cerca de 51, 95 e 854 por mil.
- Testes locais com dois espectadores, pausa, entrada tardia, replay, dois amistosos sem campeonato e Copa de 18 jogos com avanço até o fim. O teste de arquivo verificou a edição 8 sintética, a decisão por pênaltis, arquivos sem decisão, reabertura e evolução única.
- O teste acelerado do servidor distribuiu 72.000 quadros para dez espectadores no total em 24 partidas sintéticas. A duração de duas horas foi simulada. O teste de saldo e perfis também passou.
- O envio passou de 40 para 25 ms, com até 40 quadros por segundo. A espera mínima para interpolação caiu de 48 para 24 ms e aumenta com a irregularidade da rede. Pode haver aumento no consumo de banda. O visor estimou 62 ms antes e 54 ms depois em duas leituras locais sob cargas diferentes. Isso não mede o atraso real entre duas telas. O canal continua passando pelo servidor mesmo na mesma rede. A tentativa com o endereço de produção não abriu o convite neste ambiente. A validação do pacote usou uma cópia apontada para o servidor local.
- Build Vite aprovado, com aviso de tamanho do pacote principal. Os escudos e o código da aplicação ainda pesam na carga inicial.

## Reprodução local

Com as dependências do projeto instaladas, rode os comandos a partir da raiz. Para o teste visual, instale Playwright no ambiente de teste, indique um Chromium em CHROMIUM_PATH e rode o Vite em 127.0.0.1:5173 e a TV local na porta 8899 com LOCAL_TEST=1. Use apenas dados de teste. O diretório de imagens pode ser escolhido com AUDIT_DIR.

```sh
node scripts/kicks.mjs 5000
node scripts/kicks.mjs 60 --live
node scripts/balance.mjs 5000 27 0 5 10
node scripts/radar-regression.mjs 0 16 72291 true
node scripts/radar-regression.mjs 16 24 72291 true
node scripts/radar-regression.mjs 0 8 99 false
node scripts/crown.mjs
node scripts/audit-ui.cjs
ALL_GAMES=1 node scripts/tv.cjs
node scripts/tv-friendly.cjs
```

# TeraClub · Verificação da expansão

## Revisão de posições após c7d51f3

[Captura do TTS após trocar Fubuki de ZAG para LD](avaliacao-teraclub/continuacao/tts-posicoes.png). O ensaio usa o emulador, sem dados da competição real. A posição natural permanece ZAG até uma edição explícita. O teste também alterou posição natural e pé, salvou e verificou a persistência após recarga. Para reproduzir, use os emuladores e o build de teste descritos no guia. Antes das trocas, com uma segunda instância local do mesmo backend em PORT=8901, execute `node scripts/club-positions.mjs ../acessos-demo.jsonl`.

- Na revisão passaram 153 combinações de formação e largura, 45 telas, mouse, toque emulado, 85 combinações na Copa, proposta, contraproposta, arquivo e reabertura. O backend recusou mudança de atributo escondida em edição de posição, conversão de goleiro e mudança de pé de atleta recebido. O carregamento sob demanda de Competições reduziu a entrada do TeraClub a 11,63 kB gzip.
- Após remover a transição do fundo dos botões, axe em 1440×900 imediatamente após trocar de aba registrou 111 verificações de contraste aprovadas, 170 inconclusivas e zero violações detectadas. Não equivale a auditoria completa.
- Em convite isolado no Render, sem competição oficial, o espectador viu ENCERRADA 6.533 ms depois de pular o amistoso. O organizador conseguiu encerrar o canal. O teste consultou #status com intervalo de 250 ms e trouxe o espectador para frente. A espera anterior dependia do ciclo de animação em aba oculta ou procurava o texto em #phase. Uma repetição bem-sucedida não exclui atrasos maiores.
- Firefox 162 em Linux abriu e fechou o PiP no ensaio local. Safari e sessão prolongada em dispositivos físicos continuam sem certificação. Gemini permanece desligado até o titular configurar a chave restrita no Render pelo procedimento do guia.

## Entrega em produção · 20/12/2026

[Merge 33c5c7e](https://github.com/Bnpm1/copa-tera/commit/33c5c7e2f1a3730f4b9a9a65df8fe7fed9de2529) · [Medições e arquivos alterados](avaliacao-teraclub/continuacao/testes.json) · [42 respostas HTTPS](avaliacao-teraclub/continuacao/render.txt) · [Operação](TERACLUB.md)

O Render publicou os dois serviços. Comparei byte a byte as três entradas da Copa, todos os arquivos JS e CSS compilados e os arquivos públicos da TV. O endpoint de configuração passou de 503 para 200 com a origem da Copa. O Firebase confirmou a base gratuita, as regras e os vínculos. A carga inicial foi feita uma vez pelo administrador a partir do cadastro da Copa, sem tocar em saves particulares.

### Pontuação comparável

A referência é a matriz de dez itens por dimensão da avaliação original, mantida abaixo como histórico. Cada item exige evidência. Uma nota de cobertura em Chromium não representa satisfação dos presidentes nem certificação em todos os dispositivos.

| Dimensão | 54104bf | Publicação | Fundamento e limite |
|---|---:|---:|---|
| Visual | 8 | 8 | As oito características anteriores permanecem e o recorte agora coincide com a Copa. A análise automatizada de contraste em 1440×900 teve 112 elementos aprovados e 168 inconclusivos após as transições. A primeira amostra detectou contraste baixo na transição da navegação. Faltam inspeção completa e opinião dos presidentes. |
| Responsividade | 10 | 10 | Todos os cinco tamanhos originais e quatro novos passaram nos dois critérios. 45 vistas e 153 combinações de posição, sem estouro, com onze IDs, um goleiro e limite de 1% de interseção. Somente Chromium. |
| Funcionalidade | 9 | 9 | Nove fluxos demonstrados novamente. Gemini real permanece desligado. |
| Desempenho | 8 | 8 | Entradas da Copa e do TeraClub em 149,13 e 11,99 kB gzip. Importação sob demanda em 2,21 kB. As dependências são adicionais. Mantidos os demais critérios. Faltam saldo medido e duração prolongada em aparelho físico. |
| Segurança | 9 | 10 | Dez verificações da matriz. Com o Firebase real, as regras barraram a leitura de vínculo alheio e o acesso sem autenticação. A API recusou função administrativa ao presidente. Regras de escrita e concorrência testadas em emuladores. A nota mede estes testes, sem auditoria independente. |
| Integração | 9 | 9 | Os 14 logins reais leram o mesmo cadastro. A prova de campeonato completo até reabertura com edições e trocas foi local. Nenhuma partida fictícia entrou no histórico oficial. |

A meta conjunta de 9,50 não foi comprovada.

### Evidência por área

| Área | Evidência | Limite |
|---|---|---|
| [Meu clube](avaliacao-teraclub/continuacao/1440-0.png) | Onze retratos por clube, troca de senha, alternância entre 13 clubes e reentrada em perfil persistente. | Troca de senha em emulador. Código real de recuperação administrativa validado sem envio de e-mail. |
| [Minha escalação](avaliacao-teraclub/continuacao/1440-1.png) | Mesmo componente de Times, nove comparações diretas do CFC, arraste por mouse e toque simulado, clique, proteção do goleiro. [Celular](avaliacao-teraclub/continuacao/360-1.png) · [Tablet](avaliacao-teraclub/continuacao/768-1.png). | As posições e o tamanho das cartas se adaptam ao campo. Falta toque em aparelho físico. |
| [Importar por IA](avaliacao-teraclub/continuacao/1440-2.png) | Compressão, campos reconhecidos, incerteza, vínculo manual, prévia, descarte, 429 simulado e indisponibilidade real 503. | Sem inferência real. A permissão ampla para gestão de APIs foi bloqueada. |
| [Central de trocas](avaliacao-teraclub/continuacao/1440-3.png) | Comparação de 31 atributos, contraproposta, histórico, proteção de recebidos, duplicidade, disputa pelo mesmo jogador e IDs preservados. | Operações mutáveis em emuladores. Apelidos completamente diferentes ainda exigem conferência humana. |
| [Competições](avaliacao-teraclub/continuacao/1440-4.png) | Preparação, bloqueio, placar, arquivo de escalações e reabertura. | A página pública está em preparação. Rankings dependem dos resultados enviados. |
| CopaTera | Painel real autorizado, presidente bloqueado. 85 vistas de Times, três saídas de amistoso até Liga e Copa, 4.560 jogos restaurados, 9.592.321 bytes conferidos. | A restauração foi local. Não houve migração de usuários nem de históricos particulares. |
| [TeraTV](avaliacao-teraclub/continuacao/tv.png) | No Render, dois perfis de ensaio, histórico, Enter e Shift+Enter, retorno do nick, cinco larguras, abertura e fechamento do PiP, miniatura forçada e encerramento. | Chromium em Linux. A miniatura fica dentro da página. Safari, outros sistemas e suspensão do computador não certificados. |

**Motor.** O marcador travava entre companheiros no escanteio. O desvio agora afasta um jogador livre quando a obstrução persiste. Com a mesma semente de 24 jogos, positionNotReady e missingAerialContest passaram de uma ocorrência cada para zero. O pico de deslocamento manteve 2,95719. Foram 505.641 amostras e 56 gols contra 511.020 e 51. Outra semente somou 12 jogos e 250.627 amostras sem falhas. O teste de regressão manteve as mesmas asserções. O balanceamento completo também passou.

**Transmissão.** Em convites de ensaio na versão pública, com Chromium em janela num display Linux virtual, foram 107 quadros ao trocar a aba, 129 ao voltar, 93 minimizado e 96 ao restaurar em janelas de 3,5 s. Os estados de visibilidade e foco foram consultados diretamente. Na primeira execução, o clique adicional para fechar o convite ocorreu sob uma sobreposição após o apito final. O navegador fechou e a TV encerra salas órfãs após 90 segundos. Nas repetições, a entrega dos quadros continuou nas quatro situações, mas o teste acoplado ao fim antecipado do amistoso não confirmou encerramento. Na última observação, dois segundos após pular, a TV ainda mostrava PAUSADA. A Copa pausa enquanto calcula lances restantes. O teste local de fim antecipado até Liga e Copa passou. A suíte separada de chat encerrou o canal pelas ações da interface.

Localmente, o relay acelerado entregou 72.000 quadros e as quatro velocidades totalizaram 41.667. Dez páginas receberam 6.781 até o jogo seguinte em teste separado. Outro ensaio de 65,924 segundos mediu 7.560 quadros e 9.727.730 bytes com dez espectadores. A latência local de 410 amostras teve mediana de 35,63 ms e p95 de 78 ms. Com atrasos simulados de 15 e 185 ms, o espectador lento reconectou e os dois relógios pausaram em 04:32. A TV preserva WebSocket e WebRTC. Não há sinal de que o worker consiga impedir descarte de aba pelo sistema.

## Registro histórico da versão anterior · substituído pela entrega acima


Referência de 19/12/2026. Base Git [6dcc53e](https://github.com/Bnpm1/copa-tera/commit/6dcc53e), código [c57ef0b](https://github.com/Bnpm1/copa-tera/commit/c57ef0b), merge [34d4292](https://github.com/Bnpm1/copa-tera/commit/34d4292). [Operação, contas, cotas, rollback e testes](TERACLUB.md) · [Resultados medidos](avaliacao-teraclub/testes.json).

## Antes e depois

A nota mede **cobertura de aceitação da expansão**. Cada item demonstrado vale um ponto. Pendências ou testes incompletos valem zero. Ausência de TeraClub na base vale zero nos itens exclusivos do novo site. As notas anteriores da IA do jogo e da revisão das 55 telas têm outra metodologia. A meta conjunta de 9,50 não foi demonstrada.

| Dimensão | Base | Atual | Critérios com evidência e pendências |
|---|---:|---:|---|
| Visual | 0/10 | 8/10 | Novos elementos verificados na central e na escalação — escudo, cores, nome, resumo de OVR, títulos, retratos, destaque da seleção e campo com onze cartas. Faltam avaliação dos presidentes e auditoria completa de contraste. |
| Responsividade | 0/10 | 10/10 | Um ponto por largura com cinco abas sem estouro horizontal e um por largura com 17 formações válidas no CFC, 11 cartas e interseção de até 1% por par. Larguras 390, 768, 1024, 1366 e 1920 px em Chromium Linux. Não extrapolar para outros navegadores ou dispositivos físicos. |
| Funcionalidade | 0/10 | 9/10 | No TeraClub passaram login, reentrada, edição de identidade, formação, inversão em campo, confirmação, troca com contraproposta, prévia corrigível com resposta simulada e consulta ao arquivo. Falta OCR multimodal de uma imagem real pelo provedor. |
| Desempenho | 2/10 | 8/10 | Antes e depois, build e entrada da Copa comprimida abaixo de 155 kB. Agora também TeraClub abaixo de 12 kB gzip no arquivo de entrada, isolamento dos SDKs da carreira privada, nenhum bloco maior que 500 kB, relay com 72 mil entregas em dez conexões, dez páginas até o jogo seguinte e mais de 15 quadros em 3,5 s com rAF suspenso. Faltam consumo medido numa cota real e teste físico de longa duração. |
| Segurança | 1/10 | 9/10 | Isolamento de carreira já existia. Foram validados vínculo por UID, recusa de edição alheia, recusa de promoção a administrador, proibição de escrita direta, senha antiga revogada por recuperação, bloqueio de nomes duplicados, recusa de segundo aceite e cota persistente da IA. Falta validar as permissões no projeto real. |
| Integração | 1/10 | 9/10 | Cadastro compartilhado entre Copa e Liga preservado. Hoje há ainda assinatura do cadastro oficial, duas confirmações visíveis na Copa, atualização de nome, formação e onze por time na abertura da TV, resultado no TeraClub, arquivo e reabertura. Falta repetir com Firebase real e os endereços públicos. |

A coluna base dá crédito somente a critérios da expansão verificáveis na base. Os seis ensaios novos de desempenho não medidos no checkout inicial não indicam que os recursos anteriores falhavam. Não há média geral de satisfação atribuída ao grupo.

## Evidências

- [Central](avaliacao-teraclub/central.png) · [Escalação](avaliacao-teraclub/escalacao.png) · [Tablet](avaliacao-teraclub/tablet.png). Capturas do emulador. A escalação usa os esquemas da Copa e os retratos do projeto. O rodapé saiu da posição fixa depois que a inspeção revelou cobertura parcial do goleiro.
- O script de modelo confirmou a paridade do módulo gerado. 13 clubes por 17 formações, com 11 IDs distintos e goleiro. O teste de saves conferiu migração, restauração e diferença de OVR na Liga. O de regras conferiu isolamento, limpeza, Unicode, escrita antiga e fragmento ausente.
- 14 contas novas no Auth emulado. Dois presidentes e o organizador em contextos distintos. Login após recarga, desconexão e retorno, edição, confirmações, troca com contraproposta e leitura do histórico. O teste de recuperação trocou a senha de REU, recusou o token e a leitura anteriores e aceitou a nova sessão. Não houve envio real de e-mail.
- Duas propostas concorreram por um mesmo atleta em transações do Firestore emulado. Exatamente uma venceu. O conjunto dos 143 registros, com atributos e IDs, permaneceu idêntico após ordenar. Edição, oferta obsoleta, segundo aceite e edição durante a disputa foram recusados. O arquivo congelado foi comparado aos clubes de entrada.
- O ensaio da IA confirmou imagem comprimida, serviço desligado (503), cota local (429), resposta simulada com posição desconhecida, correção, vínculo e descarte. O cliente não salva automaticamente. O OVR sugerido é informativo. Não se deduzem 31 atributos a partir de uma nota.
- Na prévia compilada em localhost, duas confirmações chegaram à Copa. A TV recebeu os nomes alterados, 4-4-2 e 22 jogadores. PiP nativo abriu. A automação simulou a aba oculta suprimindo requestAnimationFrame e disparando visibilitychange, e recebeu 105 quadros em 3,5 s. Isso não valida suspensão real pelo sistema operacional. A partida de pontos corridos terminou, foi arquivada e a preparação reabriu.
- A suíte da TV passou em chat com cinco larguras, perfil restaurado inclusive após limpar a cópia de localStorage, sala e carteira, quatro formatos de chaveamento (85 jogos), relay acelerado de 72.000 entregas e dez páginas Chromium (14.071 quadros, reconexão de espectador e organizador, segundo jogo). O amistoso rápido, pulado e natural passou até Liga e primeira partida da Copa.
- O teste de frames entregou 41.667 quadros nas quatro velocidades. A primeira tentativa reutilizou o nick de retorno com tokens aleatórios distintos e foi recusada. O teste corrigido mantém o token. Os testes antigos de chat e perfil foram adaptados ao login persistente já presente no projeto. O teste da TV de dez páginas passou a usar a carta e o controle de velocidade visíveis. As execuções longas ocorreram ao longo do desenvolvimento. A jornada de integração, autenticação e chat foi repetida com os SDKs finais.
- O build passou com pré-build. JS principal da Copa passou de 390,22 para 397,87 kB e de 147,88 para 150,38 kB gzip. O JS próprio da entrada TeraClub tem 27,53 kB e 9,92 kB gzip. Os arquivos de dependências e os ativos adicionais estão no JSON. Os pacotes de autenticação e Firestore são carregados só no acesso oficial. Os dois manifestos de produção tiveram zero alertas no npm audit consultado.
- **Regressão do motor com duas falhas preexistentes.** Em `npm run test:radar`, a base e a versão com escalação manual produziram saídas idênticas, código de saída 1. Foram 24 partidas, 2.271 minutos simulados, 9.243 fases, 511.020 amostras e 51 gols. Persistem uma ocorrência de `positionNotReady` e uma de `missingAerialContest`. A comparação dos relatórios integrais está no JSON. Os critérios de validação do motor não foram relaxados.

## Restrições de uso

O administrador deve configurar o Firebase, ligar a API no Render e provisionar as contas reais. O script de recuperação requer acesso administrativo confiável. O Firestore acompanha a Copa presencial, sem publicação das carreiras particulares. A assinatura de um documento único foi escolhida para este grupo de 13 clubes. Consultas maiores, mais de uma competição simultânea ou escudos pesados exigiriam rever esse limite. A lista de ofertas recentes é visível aos membros. A auditoria detalhada é reservada ao administrador.

A ativação real, a identificação da conta administrativa, as cotas remanescentes, a disponibilidade regional do Gemini e os testes em tablets físicos, Safari e Windows não foram certificados. Nenhum plano pago foi contratado e nenhum faturamento foi habilitado.

## Publicação verificada

O GitHub recebeu a integração em `34d4292229e3bb3f1a914f72ce2eff4d85fc5e28`. O Render atualizou os dois serviços. Conferi por HTTPS os [20 recursos](avaliacao-teraclub/render.txt) listados, inclusive entrada da Copa, modo oficial, TeraClub, JS e CSS da TV. Todos coincidiram byte a byte com os arquivos validados. A coluna final do arquivo indica igualdade. Inicialmente o Chromium do ambiente rejeitou a cadeia TLS do proxy. Repeti a leitura no navegador entregando os corpos obtidos por curl com verificação TLS e tipos de conteúdo definidos no teste. Esse ensaio não comprova o transporte direto do navegador nem CORS em produção.

A Copa e a TV abriram. **O TeraClub e a administração estão publicados, mas sem login ativo.** A consulta pública a `/club/config` no servidor da TV com a origem da Copa retornou HTTP 503 e a mensagem “A organização ainda não ativou o TeraClub.” Conectar Firebase e Render e concluir [as etapas de ativação](TERACLUB.md) antes de distribuir o link aos amigos. As credenciais de teste são descartáveis e não abrem a produção.

## Comparação das cartas após 54104bf

[Ver os nove pares do CFC em 4-3-3](avaliacao-teraclub/cartas-cfc.jpg). Cada par mostra o campo da Copa à esquerda e o TeraClub à direita. O Chromium capturou os campos completos do build de a6fa17a. Em telas curtas, parte do campo pode exigir rolagem. A Copa reorganiza as cartas em duas colunas nas duas menores larguras. O TeraClub conserva as posições para o arraste.

Em 360×800, 390×844, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900, 1600×900 e 1920×1080, scripts/club-compare.mjs verificou nomes, retratos e recortes dos onze atletas. Os botões têm fundo transparente, sem imagem, borda ou sombra retangular. O tamanho e a posição variam conforme o campo. As 17 formações passaram nas nove resoluções no TeraClub.

O ensaio de duas sessões, as 14 contas e as trocas usaram Auth e Firestore emulados. A TeraTV local passou com dez espectadores, reconexão, segundo jogo e PiP. Em ensaio acelerado separado, o relay entregou 72.000 quadros para dez espectadores no total. A API pública respondeu 503 com a origem da Copa. A ativação e a validação em produção dependem da sessão administrativa.

## Expansão após 3b0922e

Código funcional em 7fcf17b. [Capturas e resultados](avaliacao-teraclub/expansao/). Testes de escrita apenas no projeto descartável demo-copa-tera. As telas de campeonatos mostram partidas locais. Os dois relatórios de npm run test:radar têm SHA-256 9c9f56ef728877f26298b6fc99aa29546a59d42ae551c5f324aa1966486016b6 em 3b0922e e na expansão. A suíte de 24 partidas falhou com 13 ocorrências de penaltyResult, 2 de penalty e 106 de detached. O motor permanece intacto. Não houve positionNotReady nem missingAerialContest nesse recorte.

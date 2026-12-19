# TeraClub · Verificação da expansão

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

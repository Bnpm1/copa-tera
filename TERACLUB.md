# TeraClub · Guia de operação

## Cotas de leitura por imagem

Cada clube tem uma primeira leitura diária reservada. As cinco extras são compartilhadas por ordem de entrada. A administração só usa extras, mesmo quando está visualizando um clube. Mantêm-se os limites de três leituras por conta e 18 para o grupo. Se cada presidente enviar três prints juntos uma vez, os 13 clubes usam 13 leituras para 39 prints e sobram cinco extras, desde que ninguém tenha usado extras antes.

Use **Consultar cota** para ver o consumo, a reserva, as extras ainda não debitadas, quantas delas estão em fila e o tempo até a renovação às 21h de Brasília (00h UTC). Os limites são internos. A disponibilidade do Gemini depende do Google. Uma tentativa encaminhada ao provedor pode gastar cota mesmo em caso de erro. **Ler neste aparelho** continua disponível sem cota do Gemini, conforme as permissões do clube.

O TeraClub respeita um intervalo mínimo de 15 segundos entre autorizações de leitura. Aguarde com a aba aberta. **Sair da fila** cancela a espera sem gastar cota. Depois do envio ao Gemini, a tentativa já foi debitada. Uma vaga sem contato por 35 segundos expira, inclusive se o navegador suspender a aba. A fila é diária e não passa da meia-noite UTC. Se a vaga expirar, entre novamente. Não há reenvio automático em caso de erro do provedor.

O Firestore mantém os contadores diários existentes e guarda apenas os identificadores e o prazo das vagas. Nenhum print é salvo na fila. No dia da atualização, leituras anteriores já contam para os limites. A reserva interna depende do saldo ainda disponível nesse primeiro dia.

## Conferência de elenco e propostas · 21/12/2026

Em **Importar por IA**, escolha até três recortes e use **Ler neste aparelho**. O navegador baixa apenas o motor compatível com o aparelho, com aceleração SIMD quando disponível. O processamento local compara português e inglês. Em tabelas reconhecidas com NOME e OVR, a posição horizontal ajuda a reconstruir as colunas mesmo quando a ordem muda. O sinal ∅ indica uma lacuna. Use **Só linhas para conferir** para ver alertas e volte à lista inteira antes de decidir. Confira também os números sem marcação. O OCR não grava no elenco nem concede edição de atributos.

Versão conferida em 3650b28, com TeraTV em 3a0880b sem mudanças na pasta tv/. Veja os [testes de publicação](avaliacao-teraclub/conferencia/render.txt).

Em **Avisos**, abra as propostas recebidas e use **Conferir jogadores** para ver a troca pela perspectiva do seu clube. O resumo separa ganhos, perdas e empates e mostra as quatro maiores variações. Expanda a comparação para conferir os 31 atributos. Responda na proposta original. A busca por nome, sigla ou jogador e os filtros de resultado e clube se aplicam aos registros já carregados. Carregue mais para incluir páginas anteriores.

Em **Competições**, abra **Recordes da edição** para ver médias, goleadas e líderes empatados. Compare outra edição para ver barras de gols e assistências quando o atleta estiver identificado nos dois rankings. A ausência de registro não vale zero.

Ao mudar de conta, respostas atrasadas da sessão anterior são descartadas. Uma operação já recebida pelo servidor pode ser concluída. Confira o histórico antes de repetir o envio.

A Copa privada fica em `/`. O modo presencial fica em `/?oficial` e exige a conta administrativa. Os presidentes entram em `/club/`. O espectador continua usando o convite da TeraTV. As duas entradas HTML saem do mesmo build Vite. Não há um terceiro processo nem um segundo banco de dados.

## Operação atual · 21/12/2026

**Ativo em produção.** [Presidentes](https://copa-tera.onrender.com/club/) · [Organização](https://copa-tera.onrender.com/?oficial) · [Copa privada](https://copa-tera.onrender.com/) · [TeraTV](https://tera-tv.onrender.com/). Para entrar numa partida, o espectador usa o convite gerado pelo organizador.

O projeto `copatera-845ef` está no Spark. O Firestore padrão Standard em São Paulo confirmou `freeTier=true`. Os provedores anônimo e e-mail/senha estão ativos. A API da TV respondeu 200 com a origem da Copa. Os 14 acessos foram criados e verificados. **Não repita o provisionamento nem a publicação inicial.** O cadastro inicial saiu da base oficial da Copa no código, com 143 IDs e o histórico incorporado. Não houve importação de carreiras particulares. A preparação começou com edição completa desativada.

1. Entregue privadamente um bloco por presidente. No TeraClub, use a sigla, entre e clique em **Meu clube → Alterar senha**. Use **Sair** em dispositivos compartilhados. Uma sessão no mesmo perfil pode continuar aberta.
2. Na organização, use o e-mail da conta do Render. Para recuperar, preencha o e-mail e abra **Recuperar acesso**. Para presidentes, confirme a identidade fora do jogo e use a recuperação assistida descrita adiante. O servidor permanente não pode criar contas nem trocar senhas por terceiros. Gere uma autorização temporária apenas durante a manutenção e remova-a ao fim.
3. A escalação usa o mesmo `PlayerFoil` da aba Times. Toque em duas cartas ou arraste uma para a outra. O goleiro não troca com um atleta de linha. Confira a ficha, salve o rascunho e confirme a escalação. Depois de uma troca, o presidente não pode renomear nem reescrever o atleta recebido, mesmo pela importação. O organizador deve conferir nomes antes de liberar edições e encerrar a janela de cadastro antes das trocas.
4. A TV executa com Usuário do Cloud Datastore e Leitor do Firebase Authentication. A identidade temporária foi removida. A chave de execução fica nos segredos da TV. Programe a rotação antes de 17/12/2036 e antecipe em caso de suspeita de exposição. A conta de dados tem alcance no banco inteiro, por isso nunca forneça a chave a clientes. O SDK Admin ignora regras de cliente.

### Escalação no celular e evolução individual

Abra **Minha escalação → Ver os 11 em lista** abaixo do campo. Cada linha mostra a função atual, o nome e o OVR. Selecione dois atletas de linha para inverter as vagas. Também funciona com Tab e Enter ou Espaço. O goleiro permanece no gol. Toque novamente na primeira linha para cancelar ou use **Desfazer**. Só a confirmação publica mudanças.

Na ficha, abra **Radar e comparação → Evolução na Copa**. Selecione as edições uma por vez. O gráfico reúne as cinco últimas consultadas em ordem de edição, mais o valor atual da ficha, que pode conter um rascunho. Cada edição nova consultada usa uma leitura de arquivo. Selecionar uma das cinco que já estão abertas reutiliza os dados. **Limpar comparação** fecha o gráfico e descarta a seleção local. Ao trocar de jogador as mesmas edições são consultadas pelo ID permanente. A falta de registro no ranking não significa zero gols.

### Posições e estádio

Em **Minha escalação**, toque em uma carta e depois em outra para inverter as funções. Toque na mesma carta para cancelar. Arrastar ou usar **Posição em campo** produz a mesma troca. A lista mostra quem ocupa cada vaga, inclusive quando há dois zagueiros. Confira o rascunho e clique em **Salvar alterações**. Para também indicar que está pronto para jogar, use **Confirmar escalação**.

A carta e a ficha mostram a função atual. **Posição natural** pertence ao cadastro e altera o cálculo do OVR. Mover o atleta no campo preserva esse cadastro. Altura e peso saíram da ficha e dados anteriores foram preservados. O estádio da aba Times aparece quando o clube não tem nome personalizado. Ao mudar os estádios no código, execute `node scripts/club-model.mjs` e valide com `npm run test:club-model`.

### Importação gratuita ativa

Teste real em 7fcd81c com a conta administrativa e o print fictício. A prévia retornou HTTP 200, reconheceu o 4-3-3 e os onze atletas, com 20 atributos corretos e dois campos omitidos. Nenhum jogador foi salvo. A amostra é uma tabela sintética, não uma garantia de precisão para fotos. A primeira tentativa falhou com 503. O backend atualizado distingue indisponibilidade, cota do provedor, restrições, timeout e resposta incompleta, sem expor a chave.

#### Permissões independentes a partir de 0cae059

1. Na preparação, entre como administrador no TeraClub, expanda **Organização** e confira a indicação de nomes e notas. Em **Abrir Copa** mantenha a edição completa protegida. Se aparecer **Proteger atributos e nomes**, esse botão fecha a edição ampla.
2. Use **Liberar leitura por IA** no painel Organização ou na administração presencial. Para desligar, use **Bloquear leitura por IA**. Isso não muda a autorização para editar nomes ou notas. Cada mudança é registrada na auditoria.
3. O presidente escolhe **Importar por IA**, recorta as imagens, confere os campos e vincula os titulares. Com o cadastro protegido, **Aplicar apenas escalação** usa as posições lidas para distribuir os 11 IDs na formação. Revise o campo antes de salvar. Não há gravação automática, nem alteração de OVR, nome, posição natural ou atributos pelo importador.
4. Se a organização também liberar a edição completa, o fluxo de revisão de nomes e notas continua disponível para atletas elegíveis. O bloqueio individual, o congelamento e o campeonato têm precedência. O início da competição fecha as duas permissões. O administrador mantém seu acesso durante a preparação. Estados antigos sem allowAI mantêm a autorização de leitura anterior até a primeira alteração de política.

#### Conferência de imagem

Mais dois ensaios em 21/12 UTC usaram [JPEGs menores](avaliacao-teraclub/precisao/compacto.json) e [colunas invertidas](avaliacao-teraclub/precisao/colunas.json). Cada chamada reconheceu 11 nomes, 11 posições, dez OVR e 20 atributos. As três ausências foram preservadas. As duas prévias foram descartadas. A cota interna atingiu 3/3 pessoais e 3/18 no grupo pelas três consultas desta rodada diária. O provedor pode aplicar outros limites.

Para repetir no emulador, use `scripts/club-variants.mjs` para criar somente os arquivos sintéticos e `scripts/club-accuracy.mjs resposta.json --fragments` para pontuar cada resposta. Não salve prévias de teste. O comparador aceita os dois novos layouts pois os valores de referência são os mesmos. Para a lógica local, execute `node scripts/club-ocr-review.mjs` e `node scripts/club-local-ocr.mjs CAMINHO_DEMO`.

A repetição real de 21/12 com os [três recortes fictícios](avaliacao-teraclub/permissoes/) acertou os 10 OVR e 20 atributos visíveis, respeitando as três ausências. [Resultado](avaliacao-teraclub/leitura-local/gemini.json). Revise cada linha antes de aplicar. A amostra não garante precisão para outros jogos ou fotos.

- **Ler imagem** envia uma montagem dos recortes ao Gemini. Uma solicitação consome uma unidade da cota interna mesmo se o provedor falhar. Não inclua informações pessoais.
- **Ler neste aparelho** usa Tesseract.js, com modelos em português e inglês. Baixa cerca de 9 MB do próprio site ao primeiro uso, sem enviar o print para reconhecimento ou consumir cota do Gemini. O texto fica temporariamente na tela. Use **Limpar leitura** ao terminar. ⚠ sinaliza baixa confiança, ausência ou divergência. Colchetes mostram alternativas, inclusive quando uma leitura sugere um número e outra encontra uma interrogação. Confira dígitos e acentos mesmo sem aviso. O texto não altera a prévia nem o cadastro. O botão respeita a mesma liberação de leitura.
- No celular, toque em uma carta para ler o nome, função e OVR acima do campo. Em **Meu clube**, selecione uma taça com arquivo para rever a campanha. A sequência de resultados começa pelo jogo mais recente e usa o placar antes dos pênaltis.
- Em **Competições**, abra uma edição, selecione outra em **Comparar confrontos e titulares com** e pesquise o nome ou a sigla no ranking. A comparação usa o ID do atleta. Nos arquivos antigos busca uma identificação única dentro do elenco daquela edição. Ausência de registro não significa zero. O ranking lista quem fez gol ou assistência.
- Em dispositivo compartilhado, prefira sair da conta ao concluir. A recuperação por e-mail destina-se ao administrador. Os presidentes devem procurar o organizador por canal conhecido.

#### Configuração ou rotação da chave pelo titular

A autorização automática não permitiu conceder administração ampla de APIs. Estes passos são para o titular da conta e dispensam outra identidade de administração. Não envie chaves pelo chat.

1. Abra [Google AI Studio](https://aistudio.google.com/api-keys) com a mesma conta. Acesse **Projects / Projetos → Import projects / Importar projetos**, selecione somente `copatera-845ef` caso ainda não apareça e confira o nível **Free**. Se exigir cartão, faturamento ou mudança de plano, pare. Avalie pessoalmente eventuais termos e o uso de dados pelo provedor.
2. Em **API Keys / Chaves de API → Create API key**, selecione esse projeto. Use uma chave própria para o TeraClub. Confira no Google Cloud em **APIs e serviços → Credenciais → nome da chave → Restrições de API → Restringir chave** que apenas **Generative Language API** está selecionada. Salve. Se o modelo `gemini-3.1-flash-lite` ou a cota gratuita estiverem indisponíveis, mantenha a integração desligada.
3. No [Render](https://dashboard.render.com/), abra **My Workspace → tera-tv → Environment → Edit**. Adicione `GEMINI_API_KEY` e cole a chave diretamente ali. Adicione `TERA_FREE_AI` com valor `1`. Preserve as demais variáveis. Selecione **Save and deploy** e aguarde **Live**. Não use variáveis VITE. Para desativar, retire a chave e a flag da TV e reimplante.
4. Entre como organizador no TeraClub em preparação. Use **Importar por IA** com um JPEG de nomes fictícios e posições visíveis. Confira a prévia e descarte o teste. Verifique cada vínculo, inclusive o goleiro, antes de aplicar dados autorizados ao rascunho. A leitura tem cota compartilhada, não envie documentos ou fotos pessoais. **Editar manualmente** continua disponível sem Gemini.

### Orçamento no primeiro cadastro

O estado inicial ocupou 31.531 bytes. Para 14 sessões e 100 alterações de tamanho semelhante, a distribuição seria de 44,1 MB em 1.400 entregas, mais abertura, reconexões, leituras de permissões, índices e protocolo. Estime 200 gravações para 100 alterações simples, além de arquivos, histórico e auditorias adicionais. Na TV, dez espectadores consumiram cerca de 9,7 MB de mensagens no ensaio local de 66 segundos. A taxa varia com a partida, velocidade, replays e WebRTC. Confira **Firestore → Uso** e **Render → Billing → Usage** antes dos eventos. Não houve leitura de saldo restante da conta nem contratação.

## Referência para uma implantação nova

1. Confirme o projeto Firebase correto e o plano Spark. Se o projeto já tiver Firestore, use o banco padrão existente. Não habilite faturamento, Storage, Functions, SMS, exportação gerenciada ou PITR. Em Authentication, habilite E-mail/senha e mantenha Anônimo para os saves antigos. Adicione o domínio da Copa aos domínios autorizados. Registre um aplicativo web se necessário e separe os valores públicos `projectId`, `apiKey` e `appId`.
2. No console do Firestore, copie as regras em produção como backup. Compare-as com [firestore.rules](firestore.rules). Se existirem regras extras, preserve-as após revisão e verifique se nenhuma permissão genérica permite escrever nos caminhos `tera*`. Publique a versão revisada. Alternativa via CLI autenticada, se o arquivo corresponde a todas as regras do projeto, é `firebase deploy --only firestore:rules --project SEU_ID`.
3. Use uma identidade de serviço dedicada ao backend. Para executar o servidor, dê apenas o acesso necessário de leitura/escrita no Firestore e leitura de usuários do Firebase Auth para validar revogação. Para provisionar ou recuperar contas, use uma identidade administrativa separada com gestão do Firebase Auth e acesso aos documentos. O Admin SDK não está sujeito às regras de cliente. Não conceda Owner. Guarde credenciais fora do repositório e nunca as cole no chat. Prefira credenciais padrão do ambiente se disponíveis.
4. No Render, preserve os dois serviços existentes. A Copa estática deve publicar `dist` com `npm ci && npm run build`. Confira que `/club/` serve `dist/club/index.html` antes de qualquer regra genérica de redirecionamento. Se preciso, crie uma reescrita específica de `/club/` para `/club/index.html` acima da regra genérica. A TV usa diretório raiz `tv`, build `npm ci`, start `npm start`. Use Node 22 ou superior, testado em 24.22.3. Não crie instância adicional.
5. Configure somente no backend da TV as variáveis da tabela e faça uma implantação. Não use os nomes de emulador em produção. A TV sem `TERA_PROJECT` continua funcionando e a API oficial responde 503. O login de presidentes e o modo presencial dependem da ativação.

| Variável | Valor |
|---|---|
| TERA_PROJECT | projectId do Firebase |
| TERA_WEB_KEY | apiKey pública do aplicativo web, usada no Auth |
| TERA_APP_ID | appId público |
| TERA_ACCOUNT | JSON completo da conta de serviço em variável secreta, se o ambiente não tiver credenciais padrão. Alternativa com arquivo secreto e GOOGLE_APPLICATION_CREDENTIALS apontando para ele |
| ADMIN_ORIGIN | Origem exata da Copa, padrão https://copa-tera.onrender.com sem barra final |
| TERA_FREE_AI e GEMINI_API_KEY | Opcionais. Deixe ausentes até confirmar cota gratuita em projeto sem faturamento. Para ativar, use 1 e a chave secreta restrita ao Gemini |
| LOCAL_TEST, FIRESTORE_EMULATOR_HOST e FIREBASE_AUTH_EMULATOR_HOST | Ausentes em produção |

### Contas prontas para distribuir

Execute na raiz do repositório em máquina administrativa confiável, com Node 22+ e arquivo de credencial protegido. Confira o projeto, a ausência de variáveis de emulador e a inexistência do arquivo de saída. Use um terminal privado. Exemplo para Bash com os valores substituídos localmente.

```bash
npm ci --prefix tv
export TERA_PROJECT='SEU_ID'
# Confira o ID no console Spark e digite-o novamente para confirmar o destino.
export TERA_CONFIRM_PROJECT='ID_CONFERIDO_NO_CONSOLE'
export TERA_ADMIN_EMAIL='SEU_EMAIL'
export GOOGLE_APPLICATION_CREDENTIALS="$HOME/privado/provisionamento.json"
node tv/club/accounts.js "$HOME/privado/acessos-iniciais.jsonl"
```

O comando cria a conta administrativa e as 13 contas KMK, MBJ, REU, CFC, PAR, JRF, MLB, XPP, SLF, TTS, IJU, GDF e LIM. Uma linha JSON por usuário, com login e senha aleatória. O arquivo nasce com criação exclusiva e permissão 0600 em Unix. A repetição com outro arquivo pula as contas vinculadas. Não adota contas preexistentes só pelo e-mail. Em caso de colisão, confira o UID no console antes de corrigir o cadastro. Não compartilhe a lista. Entregue somente a linha individual por um canal privado e peça a troca da senha em Meu clube. O e-mail técnico das siglas não recebe mensagens.

Para recuperar uma conta, confira a identidade do amigo por outro canal e execute `node tv/club/accounts.js "$HOME/privado/acessos-kmk-novo.jsonl" KMK` com as mesmas variáveis. O vínculo é suspenso durante a operação, a senha muda e as sessões anteriores são revogadas. Aguarde ao menos dois segundos antes do novo login. Se o comando for interrompido, repita com novo arquivo. Para o administrador use `admin` ou o fluxo de recuperação por e-mail da tela de login. A recuperação de um presidente é assistida. Não há tomada de posse pelo apelido.

### Primeira edição

- Abra [a organização](https://copa-tera.onrender.com/?oficial) com o e-mail administrativo. Confira os 13 times. O modo presencial inicia em armazenamento local separado. Para usar personalizações anteriores, exporte a carreira privada e importe uma cópia no modo presencial **antes** da publicação. Use uma cópia sem campeonato em aberto, com exatamente os 11 titulares de cada clube, um goleiro e escudos WebP de até 38 mil caracteres. Revise os dados e não restaure outra carreira durante o evento.
- Clique em **Publicar 13 clubes** uma única vez. Só o cadastro e os títulos são publicados. A escolha de quais clubes vão disputar cada edição continua na Copa. A lista de confirmações fica no painel TeraClub. A confirmação é informativa, o organizador pode iniciar sem unanimidade.
- Passe [o TeraClub](https://copa-tera.onrender.com/club/) aos presidentes após testar o login em dois navegadores. O administrador usa o mesmo site para selecionar qualquer clube e intervir nas propostas. Os presidentes podem consultar o elenco e o OVR dos demais na Central de trocas.
- Na preparação, os presidentes mudam identidade, formação e posição em campo. Também podem ajustar posição natural e pé dos atletas próprios, exceto os recebidos em troca. A posição natural do goleiro é fixa. Só **Liberar edição completa** permite alterar nome e os 31 atributos dos atletas elegíveis. O administrador deve abrir essa janela apenas para cadastro/revisão e fechá-la antes das trocas. Cada nome normalizado fica reservado ao ID original. O sistema não consegue identificar que dois apelidos totalmente diferentes representam a mesma pessoa real.
- O botão de criação da chave bloqueia as alterações por transação. Os dados do pré-jogo e da partida vêm do elenco congelado. A evolução da Copa é calculada separadamente e publicada ao fim. A Liga no armazenamento presencial conserva seu próprio treino por ID. O evento oficial é a Copa presencial, inclusive pontos corridos. A temporada de 80 clubes da Liga e as carreiras particulares não são publicadas.
- Resultados viajam por partida. Se houver falha, aguarde a reconexão e use **Reenviar resultado pendente**. O último jogo arquiva a edição, e **Reabrir preparação** libera os clubes. Guarde um backup da organização no início e ao longo da competição. Para trocar de computador, restaure essa cópia no modo oficial. Sem cópia, o administrador pode arquivar a edição interrompida apenas com os resultados já publicados.
- Na TV, abra o chat ao lado do campo. Enter envia e Shift+Enter insere nova linha. O PiP usa vídeo do canvas, com miniatura na página em navegadores sem suporte. O organizador pode mudar de aba deixando Ao Vivo aberto. Congelamento do processo, descarte de aba, suspensão da máquina e perda prolongada da rede ainda interrompem o envio.

## Dados e custos

Os números abaixo são limites públicos consultados em 19/12/2026. Confira o painel da conta antes do evento. O saldo efetivamente disponível e o plano de cada serviço não ficam no GitHub.

| Serviço | Referência e controle |
|---|---|
| [Firestore](https://firebase.google.com/docs/firestore/quotas) | Uma base gratuita por projeto, 1 GiB armazenado, 50.000 leituras, 20.000 gravações e 20.000 exclusões por dia, 10 GiB de saída por mês. Limite de 1 MiB por documento. A aplicação restringe o estado serializado a 900.000 bytes. |
| [Firebase Authentication](https://firebase.google.com/docs/auth/limits) | 100 criações de conta por IP por hora e 150 e-mails de redefinição por dia no Spark. Com Identity Platform no Spark, 3.000 ativos diários de nível 1. Sem autenticação por telefone. |
| [Render Free](https://render.com/docs/free) e [preços](https://render.com/pricing) | 750 horas de instância por workspace/mês. Serviço ocioso pode dormir após 15 min sem tráfego de entrada. Hobby anunciado com 5 GB de banda e 500 min de build padrão por mês. Verifique se a conta está no plano antigo e como o excesso é tratado. Não autorize gastos. A TV pode consumir a banda mesmo sem escrita no Firestore. |
| [Gemini](https://ai.google.dev/gemini-api/docs/pricing) e [limites](https://ai.google.dev/gemini-api/docs/rate-limits) | Gemini 3.1 Flash-Lite tem modalidade gratuita. A cota efetiva depende da região e do projeto no [AI Studio](https://aistudio.google.com/rate-limit). Limite local de 3 leituras por conta e 18 no total por dia UTC, mais 15 s entre chamadas no projeto. A cota real pode ser menor. Erros também contam localmente. No plano gratuito o conteúdo pode ser usado para aprimorar produtos. Envie só o recorte autorizado. |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) | Alternativa avaliada, sem uso. 500 builds/mês e 20 mil arquivos no plano gratuito. |

Cada navegador autenticado acompanha um documento com todo o cadastro e até 100 propostas recentes, mais as pendentes. Cada atualização pode retransmitir todo o documento. Com 14 sessões e 100 mudanças de 200 kB seriam cerca de 280 MB antes do protocolo, de novas conexões e do consumo das carreiras. Há ainda leituras de autorização. Cada alteração comum grava estado e auditoria. O aceite grava também o histórico permanente. A sessão de TV recebe os frames por WebSocket ou WebRTC, sem Firestore.

| Local | Responsabilidade |
|---|---|
| club/index.html, main.jsx, session.jsx, access.css e style.css | Login persistente, cinco abas, visual, cartas, imagens, histórico e assinatura Firestore |
| src/main.jsx, App.jsx, hidden-tick.js e studio-clock.js | Entrada administrativa, separação de saves, edição, apresentação, resultados e trabalho com aba oculta |
| tv/club/accounts.js, service.js, state.js, http.js, image.js e model.js | Contas, autorização e transações, domínio, API, Gemini e modelo comum gerado |
| tv/server.js e tv/public/index.html, style.css e viewer.js | Serviço opcional, canal da TV, chat, PiP e fase |
| firestore.rules e firebase.json | Isolamento, leituras oficiais e emuladores. Escritas oficiais só no servidor |
| scripts/club-*.mjs, firestore-test.mjs e tv-bracket, tv-chat, tv-frames, tv-profile e tv-ten | Geração, integração, regressão e atualização dos seletores de UI |
| vite.config.js, package.json e lockfiles de raiz e tv, .gitignore | Entradas do build, SDKs, dependências e artefatos locais |

Coleções oficiais — `teraClub/current`, `teraMembers`, `teraAccounts`, `teraTrades`, `teraAudit`, `teraArchives` e `teraUsage`. Só o UID vinculado recebe seu papel. A auditoria contém UID, versão, ação, clube, horário e proposta quando aplicável. A intervenção usa aceitar/recusar como administrador, não apaga o histórico. Uma reversão esportiva exige outra troca auditada. Os dados existentes em `copaTeraUsers` e `src/cloud-save.js` permanecem independentes.

## Reprodução segura

Em checkout limpo e isolado, instale `npm ci` e `npm ci --prefix tv`. Use Chromium instalado, Java 21 e Firebase CLI 14.27.0. Use somente o projeto demo descartável. Exporte em todos os terminais de teste as variáveis abaixo.

```bash
export TERA_PROJECT=demo-copa-tera
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8787
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
export TERA_ADMIN_EMAIL=organizador@example.com
export LOCAL_TEST=1
export CHROMIUM_PATH=/usr/bin/chromium
```

Mantenha em terminais separados `npx firebase-tools@14.27.0 emulators:start --only auth,firestore --project demo-copa-tera`, `node tv/server.js` e `npm run dev -- --host 127.0.0.1`. No quarto terminal, use um arquivo novo fora do repositório.

```bash
node tv/club/accounts.js ../acessos-demo.jsonl
node scripts/club-browser.mjs ../acessos-demo.jsonl --seed
# Para os testes de cartas, sirva também o build com npm run preview -- --host 127.0.0.1
# em outro terminal (porta 4173). Compare antes das trocas que alteram o elenco.
SHOTS=../capturas-kmk node scripts/club-compare.mjs ../acessos-demo.jsonl
CLUB_ID=CFC SHOTS=../capturas-cfc node scripts/club-compare.mjs ../acessos-demo.jsonl
node scripts/club-layout.mjs ../acessos-demo.jsonl
node scripts/club-cards.mjs ../acessos-demo.jsonl
node scripts/club-access.mjs ../acessos-demo.jsonl
node scripts/club-test.mjs ../acessos-demo.jsonl
node scripts/club-browser.mjs ../acessos-demo.jsonl
npm run test:club-model
node scripts/firestore-test.mjs
npm test --prefix tv
node tv/wallet.test.js
node tv/timeline.test.js
node scripts/tv-bracket.mjs
node scripts/tv-chat.cjs
node scripts/tv-ten.cjs
node scripts/tv-frames.mjs
node scripts/apos-amistoso.mjs
npm run test:radar
npm run build
```

O teste de recuperação rotaciona a senha de REU. Recomece com emuladores vazios e outro arquivo para repetir a bateria inteira. Para testar o build local, inicie `npm run preview -- --host 127.0.0.1` e use `TEST_PORT=4173 node scripts/club-browser.mjs ../acessos-demo.jsonl`. Após mudanças nas formações ou no cálculo de OVR, regenere o módulo com `node scripts/club-model.mjs` e verifique o diff.

### Salvamento de carreiras longas

A rodada ativa continua usando blocos de até dez jogos. Temporadas arquivadas usam até 80. A leitura aceita os dois tamanhos sem migração manual. Para testar em um perfil temporário persistente do Chromium, use `TEST_PERSISTENT=1 node scripts/single-save.cjs 200`. O perfil é descartado ao fechar. O modo padrão continua anônimo e pode ter cota reduzida. `node scripts/club-save-compat.mjs` exige o commit 5cedfd6 acessível localmente. Confira os resultados antes de qualquer mudança futura no formato de arquivos.

## Reversão

Desative a API removendo TERA_PROJECT do backend da TV e reimplante o serviço. Guarde o backup da organização e as regras anteriores. Para reverter o código, crie branch a partir da main atual, reverta o merge com `git revert -m 1 SHA_DO_MERGE`, execute os testes e integre por atualização normal. Para esta entrega, o merge é 33c5c7e e a base anterior é 54104bf. Revise a compatibilidade com os atletas já negociados antes de reabrir a escrita numa versão antiga. Em emergência, deixe o serviço oficial fechado até restaurar as proteções. Não apague coleções, usuários ou saves. O bundle inicial contém todo o histórico Git anterior, sem dados do Firebase.

## Atualização do TeraClub · operação e limites

- **Meu clube** mostra as cores, o estádio da Copa como padrão, uma ilustração da arena, troféus, os três maiores OVR atuais e campanha por edição. O estádio cadastrado pelo presidente tem prioridade.
- **Minha escalação** permite tocar em duas cartas ou arrastar, inclusive com toque. A faixa informa a vaga no esquema. A posição natural define o OVR e pode ser diferente. O goleiro permanece no gol. A ficha compara 31 atributos de dois titulares em sete grupos. Consulte uma edição para comparar a ficha atual com a congelada. Há tela cheia e até 30 passos de desfazer na sessão. Confira o resumo antes de confirmar.
- **Organização** abre o painel pelo TeraClub. Bloquear um clube impede ações daquele presidente e propostas com o clube. Propostas pendentes envolvidas expiram. Congelar a preparação suspende as edições e trocas de todos. Ao iniciar pela Copa, o bloqueio do campeonato substitui o congelamento manual. A liberação geral de edição completa e o campeonato continuam em /?oficial.
- **Auditoria e backup** usam acesso administrativo. O início grava uma cópia pré-Copa na mesma transação. Selecione a edição e o clube para restaurar apenas formação e vagas durante a preparação. O elenco deve ter os mesmos identificadores. Arquivos antigos sem backup usam os titulares congelados. Confirmações e propostas podem expirar. Nenhuma senha, resultado ou troca é restaurada. Trate o JSON baixado como privado. A recuperação de acesso continua no procedimento assistido deste guia.
- **Trocas** têm filtro de posição natural e OVR, caixas de propostas, barras para os atributos, dupla confirmação e destaque para a última chegada. Não há mercado financeiro, banco ou titulares adicionais.
- **Importar por IA** aceita até três imagens juntas. Recorte cada uma antes de ler. Uma montagem é enviada por solicitação. Consulte a cota no painel. Limites internos de três por usuário e 18 por grupo por dia UTC e 15 segundos entre chamadas. Pedidos ao provedor podem gastar cota mesmo com falha. A chave fica somente no backend. Não envie informações pessoais. A edição manual respeita as permissões do campeonato.
- **Competições** agrupa partidas por fase, permite ir à origem de uma vaga e comparar titulares e confrontos por edição. A comparação usa os dois IDs permanentes em qualquer ordem. Edições sem IDs usam o nome único do clube no cadastro congelado daquela edição. Nomes ambíguos ou vagas indefinidas não são associados. Os destaques refletem gols mais assistências. Durante a Copa o administrador pode colar o link de espectador de uma sala ativa para compartilhá-lo com os membros. Remova o link se a sala fechar antes do fim. O encerramento da Copa o remove automaticamente.
- **Avisos e aplicativo** usam a assinatura existente. Os avisos ficam dentro do aplicativo. Não há push externo. Rascunhos ficam no navegador por conta e clube e só são retomados na mesma versão. Se duas abas alterarem a mesma cópia, o salvamento pausa. Compare os dados nas janelas, escolha Usar versão da outra aba ou Manter minha versão e revise antes de publicar. Versões desatualizadas no servidor continuam bloqueadas. Descarte ou saia pelo botão Sair em aparelhos compartilhados. O manifesto e o service worker têm escopo /club/. A tela offline permite tentar novamente. Login, leitura inicial e gravação dependem de rede.

### Consumo incremental e retorno

Avisos, desfazer e refazer não gravam no Firestore. A cópia pré-Copa adiciona uma gravação por início. Com cópias de 200 kB, 100 inícios acrescentariam cerca de 20 MB antes de índices. Auditoria lê até 30 documentos por página. Cada consulta de cota lê o membro e o contador. Para 100 alterações comuns e 14 sessões, estime 1.400 leituras de atualização, 200 gravações e 280 MB com estado de 200 kB, além de autorizações, reconexões, transações e arquivos. É cenário de cálculo, sem medição da conta. Os quadros da TV continuam fora do banco.

Antes de reverter, interrompa novas alterações e baixe a cópia privada. O ponto anterior é 3b0922e. Reverter o merge com git revert -m 1 em branch revisada e publicar ambos os serviços preserva os dados, mas o servidor anterior não interpreta os novos bloqueios. Evite reverter com bloqueio manual vigente. Nunca execute seed ou restauração global como parte de um rollback.

### Validar a IA sem dados pessoais

[Baixe o print fictício](avaliacao-teraclub/expansao/elenco-ficticio.png). Com a chave restrita ativa no projeto sem faturamento, abra **Importar por IA**, selecione o arquivo e escolha **Ler imagem** uma única vez. Confira a formação 4-3-3, os 11 titulares, as posições, acentos e OVR de 70 a 80. Há 20 atributos preenchidos. A aceleração de Jade Celeste e a velocidade de Kiko Nuvem devem ficar ausentes. Não vincule esses nomes ao seu elenco. Saia da aba sem aplicar. Se a cota estiver esgotada, use a edição manual e aguarde a renovação.

Em ambiente local descartável, com preview em 4173, TeraTV de demonstração em 8899 e emuladores provisionados, os ensaios adicionais ficam em avaliacao-teraclub/expansao. Execute da raiz com node e passe como primeiro argumento o arquivo JSONL do emulador fora do repositório. O script image11.cjs intercepta o envio e simula a resposta de 11 linhas. O script ffclub11.cjs usa o Firefox do Playwright em nove tamanhos. Ambos recusam backend sem demo.

## Tática, fotos e atributos dos presidentes

- **Tática:** a aba Tática grava `strategy` e `gamePlans` no clube, com três eixos de -1 a 1. A Copa usa os mesmos campos na partida.
- **Fotos:** a ação `photo` guarda um WebP de até 30 KB em `teraPhotos/{resumo}` e o atleta recebe só o resumo. A leitura é pública em `GET /club/photo/{resumo}`. O navegador nunca lê a coleção diretamente, então não há regra nova para publicar.
- **Limites:** 60 fotos novas por clube por dia, contadas em `teraUsage/photos`.
- **Atributos e porte físico:** só o administrador altera, na tela e no servidor, mesmo com o cadastro liberado.

- **Importação do elenco:** a leitura devolve nome, posição e a área do retrato de cada carta. O navegador recorta o arquivo original e envia até onze fotos com a ação `photos`. Os nomes lidos ficam por 24 horas em `teraImports/{clube}`, e só eles podem ser aplicados sem a liberação de nomes. Arte original do personagem tem prioridade sobre o recorte.

Testes: `node --test tv/club/state.test.js club/print.test.js`.

## Contas, Teracoins e apostas da Tera TV

- **Contas:** até 15, com nick e senha. `teraViewers/{id}` guarda o resumo scrypt da senha e das sessões, e `teraUsage/viewers` controla as vagas na mesma transação do cadastro. O navegador só mantém a sessão da aba.
- **Carteiras:** `teraWallets/{id}` com saldo, bilhetes, ganhos e perdidos. As regras ficam em `tv/wallet.js`, sem rede, e toda mudança roda em transação.
- **Pagamento:** automático quando a transmissão publica o fim do jogo. Só uma transmissão de administrador, conferida pelo token do Firebase, abre apostas e paga.
- **Cashout:** `tv/public/cash.js` calcula o valor na tela e no servidor. A chance ao vivo vem de `src/odds.js` e fica suspensa em finalizações, pênaltis e disputa.
- **Cotações:** `node scripts/odds.mjs partidas.jsonl` compara o previsto com partidas simuladas.
- **Gestão:** Copa Tera → Campeonato → Organização. Senha nova e exclusão de conta ficam lá.
- **Firebase:** nenhuma regra ou índice novo. As coleções `tera*` novas só são acessadas pelo servidor.

Testes: `node --test tv/wallet.test.js`.

# TeraClub · Guia de operação

A Copa privada fica em `/`. O modo presencial fica em `/?oficial` e exige a conta administrativa. Os presidentes entram em `/club/`. O espectador continua usando o convite da TeraTV. As duas entradas HTML saem do mesmo build Vite. Não há um terceiro processo nem um segundo banco de dados.

## Ativação em produção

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
- Na preparação, os presidentes mudam identidade, formação e posição em campo. Só **Liberar edição completa e IA** permite alterar nome de atleta, posição natural, físico, pé e os 31 atributos. O administrador deve abrir essa janela apenas para cadastro/revisão e fechá-la antes das trocas. Cada nome normalizado fica reservado ao ID original. O sistema não consegue identificar que dois apelidos totalmente diferentes representam a mesma pessoa real.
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
node scripts/tv-profile.cjs
node scripts/tv-ten.cjs
node scripts/tv-frames.mjs
node scripts/apos-amistoso.mjs
npm run test:radar
npm run build
```

O teste de recuperação rotaciona a senha de REU. Recomece com emuladores vazios e outro arquivo para repetir a bateria inteira. Para testar o build local, inicie `npm run preview -- --host 127.0.0.1` e use `TEST_PORT=4173 node scripts/club-browser.mjs ../acessos-demo.jsonl`. Após mudanças nas formações ou no cálculo de OVR, regenere o módulo com `node scripts/club-model.mjs` e verifique o diff.

## Reversão

Desative a API removendo TERA_PROJECT do backend da TV e reimplante o serviço. Guarde o backup da organização e as regras anteriores. Para reverter o código, crie branch a partir da main atual, reverta o merge com `git revert -m 1 SHA_DO_MERGE`, execute os testes e integre por atualização normal. Se necessário, republique o build anterior de 6dcc53e. Não apague coleções, usuários ou saves. O bundle inicial contém todo o histórico Git anterior, sem dados do Firebase.

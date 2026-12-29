# Copa Tera no Pages

Produção em https://copa-tera.pages.dev/ com /club/ e /tv/. O projeto usa upload direto de dist. Para repetir com Node 24, execute npm ci, npm ci --prefix tv, npm run build:pages, node scripts/check-pages.mjs (Chromium em CHROME_PATH ou /usr/bin/chromium) e npx wrangler pages deploy dist --project-name copa-tera --branch main. Alterações no GitHub não atualizam o Pages automaticamente. A API de produção é https://tera-tv-tfy4.onrender.com. O Render continua servindo os endereços antigos. Distribua os links novos para reduzir tráfego.

## Caminho dos dados

- Vite/React compila index.html e club/index.html. O organizador executa a simulação, o radar e o relógio no navegador. src/App.jsx monta cup, info, live, frame e relatórios públicos. O segredo do host fica separado do ID de convite. A TV estática vem de tv/public e scripts/pages.mjs adapta caminhos, fotos, CSP e endpoint.
- tv/server.js usa HTTP Node e ws em /live. O WebSocket mantém a sala, placar, chat, sinalização, apostas e último estado para reconexão. Sem polling ou SSE para movimento. WebRTC envia poses diretamente quando disponível. O servidor espaça o backup para pelo menos 600 ms nesse caso (160 ms em clientes antigos) e descarta poses se a fila atingir 4096 bytes. Salas em memória expiram 180 s após saída do host e não sobrevivem ao reinício.
- TeraClub usa HTTP /club/config, /club/action e fotos, autenticação Firebase e assinaturas Firestore. tv/club e tv/accounts.js cuidam de acesso e persistência, tv/book.js e wallet.js das moedas. A origem exata do Pages foi adicionada à lista HTTP e WebSocket. Previews não recebem esse acesso.
- A verificação do estúdio continua a cada 17 ms. Agora há no mínimo 49 ms entre poses do mesmo passo estável, antes da serialização. Transições e atualizações de placar passam imediatamente. O array xy mantém o protocolo e troca três casas decimais por inteiros (erro máximo de meia unidade sobre o valor anterior). A bola conserva precisão. O espectador descarta duplicatas por seq e interpola jogadores e bola com requestAnimationFrame, com buffer de cerca de um intervalo para cadência lenta.
- Exemplo teórico em movimento contínuo a 60 Hz, sem transições, passa de cerca de 59 para 20 poses/s. O ganho real depende de poses repetidas, WebRTC, fotos e espectadores. Não há medição de banda de partida real. Cada espectador sem WebRTC ainda consome saída do Render. Manter uma instância evita dividir as salas.

## Verificação

Execute node --test src/*.test.js scripts/preliminary-seeding.test.mjs. Dentro de tv, execute TV_TEST_ORIGIN=https://copa-tera.pages.dev npm test e node --test timeline.test.js wallet.test.js public/goal-phrases.test.js. O teste de timeline usa emissor sintético acelerado, não mede fluidez visual. Para validar em partida real, abra o organizador pelo Pages e compartilhe o novo convite com dois espectadores. Verifique relógio, gol, pausa, replay e reconexão. Dados locais e sessões dos endereços antigos não são transferidos automaticamente.

## Transmissão econômica

O **Modo direto** vem marcado para o organizador e o espectador. Ambos podem desmarcá-lo antes de conectar. A aba preserva a escolha ao retomar a transmissão. O limite do estúdio é 15 conexões simultâneas. As demais usam o servidor. O modo direto compartilha IP entre as pontas. Não há relay TURN contratado. Uma rede que impede a conexão direta continua usando WebSocket.

O protocolo wire 1 é opcional e mantém compatibilidade com sessões antigas. No WebSocket, dois mapas de bits indicam os eixos alterados dos 22 atletas. Cada espectador tem uma referência independente, atualizada apenas quando o servidor envia um quadro. A cada 40 sequências o emissor manda uma pose completa. Estatísticas e escalações enviam diferenças sobre o último estado, com cópia completa quando menor. A entrada em uma sala recupera o último estado completo.

No WebRTC os quadros são independentes para tolerar perda e reordenação. Após 160 ms sem poses diretas durante o jogo, a TV pede a última pose ao servidor e volta ao fluxo normal. Se o sinal não voltar, pede nova negociação após 5,5 segundos. Uma falha no próprio WebSocket mantém as tentativas automáticas com espera crescente.

## Medição reproduzível

Na raiz, node tv/banda.mjs executa o jogo com dez clientes WebSocket. Requer o histórico com b04d9cb. O relógio avança só após cada pose processada pelo servidor. A simulação compara os protocolos antigo e atual e sinaliza WebRTC ativo sem transportar mídia durante a partida. Verifica o placar final, todas as atualizações de info e as coordenadas de cada pose recebida. Execute node --test tv/fallback.test.js para verificar falha e reconexão. Para testar 15 canais reais localmente, instale @roamhq/wrtc@0.10.0 em uma pasta de testes e execute node tv/peers.mjs com NODE_PATH apontando para o node_modules dessa instalação. A biblioteca de teste não é dependência de produção.

Para a migração opcional da API e da TV, siga [CLOUDFLARE.md](CLOUDFLARE.md). O build padrão acima continua apontando para o Render.

## Publicação com o Render e recuperação do canal

Sem VITE_EDGE, npm run build:pages busca a configuração pública de login em /club/config antes de compilar. Para compilar sem acesso ao Render, forneça VITE_FIREBASE_WEB_CONFIG com os três campos públicos projectId, apiKey e appId do Firebase Web de produção. O script valida o projeto e seleciona apenas esses campos. Nunca use a chave de uma conta de serviço.

Execute o deploy na raiz do repositório para incluir functions/live.js e functions/club/action.js. Nesse modo, dist/_routes.json inclui apenas /live e /club/action. As ações autenticadas do domínio de produção passam pelo Pages uma vez e o Render valida o token Firebase e as permissões. Uma resposta incerta exige conferir o estado antes de reenviar. O estúdio e o espectador alternam entre o Render e a função do Pages após falha de WebSocket no domínio de produção. A função valida a origem e encaminha o canal ao mesmo Render. Ela não armazena partidas nem substitui o servidor quando ele está indisponível. O modo opcional VITE_EDGE=1 usa outra rota e não é necessário para esse deploy.

Antes de publicar, execute node scripts/check-pages.mjs, node scripts/test-pages-login.mjs e node scripts/test-tv-route.mjs em sequência. Execute também node scripts/tv-playback.mjs e node scripts/cup-sync.mjs para validar a reprodução e o contrato de todos os formatos de Copa. Esses dois testes criam ambientes locais temporários.

## Integridade das partidas e testes

O organizador grava a semente, a versão do motor e as opções do confronto oficial na carreira privada antes do início. Uma nova tentativa da mesma partida usa essas opções e o elenco congelado daquela edição. A reprodução pressupõe a mesma versão do motor e os mesmos dados de entrada. Partidas antigas sem semente não podem ser reconstruídas por esse método. Ao mudar as regras, confira os jogos pendentes antes de alterar engineVersion.

Na quinta expulsão, a partida acaba por W.O. O placar passa a 3 × 0 para o adversário, salvo se a vantagem dele já for de três gols ou mais. O campo forfeit.playedScore conserva o placar de campo. Gols administrativos não são atribuídos a jogadores.

- Execute node scripts/engine-integrity.mjs, node scripts/tv-bracket.mjs e npm run test:radar para conferir a simulação e a privacidade da chave.
- Após o build do Pages, execute node scripts/worker-integrity.mjs e node scripts/mobile-access.mjs para verificar o Worker compilado e as telas pequenas. O Worker de simulação roda no navegador.
- Execute node --test scripts/pages-action.test.mjs tv/club/quota.test.js e node scripts/club-quota.mjs. Para testar o retorno de vagas pessoais em uma base descartável, use node scripts/import-failure.mjs com um emulador Firestore vazio na porta 8787. O teste cria documentos locais e usa respostas simuladas.

# Copa Tera no Pages

Produção em https://copa-tera.pages.dev/ com /club/ e /tv/. O projeto usa upload direto de dist. Para repetir com Node 24, execute npm ci, npm ci --prefix tv, npm run build:pages, node scripts/check-pages.mjs (Chromium em CHROME_PATH ou /usr/bin/chromium) e npx wrangler pages deploy dist --project-name copa-tera --branch main. Alterações no GitHub não atualizam o Pages automaticamente. A API de produção é https://tera-tv-tfy4.onrender.com. O Render continua servindo os endereços antigos. Distribua os links novos para reduzir tráfego.

## Caminho dos dados

- Vite/React compila index.html e club/index.html. O organizador executa a simulação, o radar e o relógio no navegador. src/App.jsx monta cup, info, live, frame e relatórios públicos. O segredo do host fica separado do ID de convite. A TV estática vem de tv/public e scripts/pages.mjs adapta caminhos, fotos, CSP e endpoint.
- tv/server.js usa HTTP Node e ws em /live. O WebSocket mantém a sala, placar, chat, sinalização, apostas e último estado para reconexão. Sem polling ou SSE para movimento. WebRTC envia poses diretamente quando disponível. O servidor espaça o backup para pelo menos 160 ms nesse caso e descarta poses se a fila atingir 4096 bytes. Salas em memória expiram 90 s após saída do host e não sobrevivem ao reinício.
- TeraClub usa HTTP /club/config, /club/action e fotos, autenticação Firebase e assinaturas Firestore. tv/club e tv/accounts.js cuidam de acesso e persistência, tv/book.js e wallet.js das moedas. A origem exata do Pages foi adicionada à lista HTTP e WebSocket. Previews não recebem esse acesso.
- A verificação do estúdio continua a cada 17 ms. Agora há no mínimo 49 ms entre poses do mesmo passo estável, antes da serialização. Transições e atualizações de placar passam imediatamente. O array xy mantém o protocolo e troca três casas decimais por inteiros (erro máximo de meia unidade sobre o valor anterior). A bola conserva precisão. O espectador descarta duplicatas por seq e interpola jogadores e bola com requestAnimationFrame, com buffer de cerca de um intervalo para cadência lenta.
- Exemplo teórico em movimento contínuo a 60 Hz, sem transições, passa de cerca de 59 para 20 poses/s. O ganho real depende de poses repetidas, WebRTC, fotos e espectadores. Não há medição de banda de partida real. Cada espectador sem WebRTC ainda consome saída do Render. Manter uma instância evita dividir as salas.

## Verificação

Execute node --test src/*.test.js scripts/preliminary-seeding.test.mjs. Dentro de tv, execute TV_TEST_ORIGIN=https://copa-tera.pages.dev npm test e node --test timeline.test.js wallet.test.js public/goal-phrases.test.js. O teste de timeline usa emissor sintético acelerado, não mede fluidez visual. Para validar em partida real, abra o organizador pelo Pages e compartilhe o novo convite com dois espectadores. Verifique relógio, gol, pausa, replay e reconexão. Dados locais e sessões dos endereços antigos não são transferidos automaticamente.

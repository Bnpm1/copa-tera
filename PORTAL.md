# Acesso ao Projeto Integrador

O portal protege a Copa, a TV e o Club antes dos logins próprios. A sessão dura oito horas por domínio. Um convite continua na mesma URL. Trocar a credencial ou a chave invalida os cookies anteriores na próxima requisição.

## Antes de publicar

1. Em cada projeto Cloudflare Pages ativo (incluindo a TV separada), configure os segredos de execução em Settings → Variables and Secrets, tanto em Production quanto em Preview. Use o mesmo `PI_USER` e `PI_PIN` (texto de seis dígitos) nos três sites. Para `PI_SECRET`, gere uma chave por ambiente com `openssl rand -hex 32`. Nunca use prefixo `VITE_`. Se faltar configuração, o Pages responde 503.
2. Em GitHub → Settings → Environments, defina também `PI_USER` e `PI_PIN` para o teste pós-publicação do workflow Cloudflare. A chave de assinatura fica só na hospedagem.
3. Se mantiver a TV antiga no Render, configure as três variáveis no serviço antes de atualizar. O portal protege as páginas e arquivos da TV nesse servidor. A API e o WebSocket diretos do Render permanecem disponíveis para o proxy com as verificações próprias. Prefira o modo Edge com o coordenador privado e retire do ar os endereços antigos após a migração. Revise também aliases, prévias antigas e qualquer hospedagem estática avulsa.
4. Siga PAGES.md ou CLOUDFLARE.md. Use `npm run build:pages` e publique com as Functions da raiz (ou o Worker gerado no modo Edge). Para a TV avulsa use `dist-viewer` como raiz com suas Functions e `public` como saída. Servir apenas os arquivos estáticos ignora o portal. Em Pages, configure a falha das Functions como **Fail closed** para impedir acesso estático quando a cota acabar. Todas as requisições passam a consumir cota.
5. Teste cada domínio em janela privada. Configure também limite de requisições por IP para POST /__pi no provedor quando disponível. O limite interno de cinco tentativas por cinco minutos vale por processo ou isolado e pode reiniciar. Uma senha compartilhada pode ser repassada. Preserve as regras do Firebase e restrinja a visibilidade do repositório se o código for confidencial.

## Testes locais

Com Node 24, instale com `npm ci` e rode `node --test scripts/portal.test.mjs`. Para testar no navegador crie `.env.local` na raiz com as três variáveis, uma por linha, e execute `VITE_EDGE=1 npm run build:pages` e `node --env-file=.env.local scripts/check-portal.mjs`. O teste usa Chromium. O servidor Vite de desenvolvimento e preview ativa o portal quando há variáveis PI configuradas. Sem elas, permanece disponível para testes locais dos logins originais. Não exponha o Vite na internet.

## Publicação atual

A produção usa projeto-faculdade.pages.dev (raiz e /integra/) e projeto-faculdade2.pages.dev (TV), no modo Pages com Render. O domínio anterior foi aposentado. Não execute o workflow legado de migração para o projeto antigo. Os endereços individuais dos builds não são entradas públicas.

Configure PI_PROXY como segredo compartilhado entre os dois projetos Pages e o serviço Render. No Render apenas /healthz responde sem essa chave. Para compilar, use PI_PROXY no ambiente do processo de build ou forneça VITE_FIREBASE_WEB_CONFIG com os campos públicos. Nunca use um prefixo VITE_ na chave do proxy. Publique a raiz com `wrangler pages deploy dist --project-name projeto-faculdade --branch main`, e dentro de dist-viewer execute `wrangler pages deploy public --project-name projeto-faculdade2 --branch main`.

A carreira compactada que ultrapassa seis blocos usa um índice v2. Os blocos novos são enviados antes da transação que altera a revisão visível. Restaure apenas versões do aplicativo que entendem o índice v2 depois que uma carreira grande for gravada.

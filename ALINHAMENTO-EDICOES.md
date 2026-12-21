# Uma Copa Tera, cinco títulos históricos

Histórico único: 1 Kamikaze, 2 Red Eyes, 3 Jalimrabei, 4 Kamikaze,
5 Banhaball. A próxima edição é a 6. Os demais clubes não têm títulos
históricos. Novos campeões só entram ao concluir futuras edições.

`/` e `/?oficial` passam a abrir a mesma sessão administrativa, o mesmo
armazenamento oficial e o mesmo estado do TeraClub. As permissões existentes
de administradores e presidentes continuam valendo. A carreira privada
antiga permanece no Firebase, mas deixa de ser a página inicial.

## Antes de publicar: administrador do Firebase

O código sozinho não altera os documentos existentes. Faça a migração antes
de publicar o frontend desta mudança. Não execute durante uma partida.
Confirme que o último campeonato oficial está encerrado e é o do Banhaball.

Na cópia do repositório, instale as dependências do serviço (`npm ci --prefix tv`).
Use as mesmas variáveis `TERA_PROJECT` e credenciais do serviço já configuradas
pelo administrador. Nunca coloque credenciais, backups ou tokens no Git.

O UID abaixo é o da conta administrativa que possui a carreira com as antigas
edições 7, 8 e 9. O projeto deve ser explicitamente igual a `TERA_PROJECT`.

```sh
node scripts/align-copa-firestore.mjs --project PROJETO --private-uid UID --backup /pasta-privada/conferencia.json
```

Sem `--apply`, o comando apenas lê o Firebase, confere as origens e salva uma
cópia local completa. Confira a lista dos cinco campeões, a próxima edição 6
e a quantidade de partidas em cada arquivo. Se faltar uma fonte ou houver
edições/campeões inesperados, a migração para sem gravar no servidor.

O estado oficial conferido tem os títulos #7 Kamikaze e #8 Banhaball, e
somente o arquivo de partidas #8. A carreira privada fornece os arquivos
7→1, 8→2 e 9→3. O título oficial #7 entra como edição 4 sem partidas, pois
não há arquivo de jogos para ele. O arquivo oficial #8 fornece a edição 5.

Depois da conferência, execute com outro nome de backup:

```sh
node scripts/align-copa-firestore.mjs --project PROJETO --private-uid UID --backup /pasta-privada/aplicacao.json --apply
```

A gravação é transacional e verifica se algum dado mudou durante a leitura.
Cria arquivos novos privados para as edições 1 a 3, um registro sem jogos
para o título oficial #7 como edição 4 e importa o arquivo oficial #8 como
edição 5. O estado compartilhado aponta para os cinco registros. Os documentos
antigos, os elencos atuais, as trocas e a carreira privada não são apagados
nem substituídos. O estado compartilhado anterior fica também em
`teraAudit/backup-copa-1-5-v1`. Uma nova execução após a migração é recusada.

Os arquivos privados importam partidas, placares e ranking disponíveis. Não
inventam tabela classificatória, vice, prêmios ou partidas ausentes. O backup
completo e a carreira original preservam os detalhes da simulação.

## Publicação e conferência

Publique o frontend Copa Tera e o serviço TeraTV do mesmo commit.
Abra o navegador que conduziu as edições oficiais: o cache local é preservado
em `copa-tera-before-copa-1-5-v1` antes de renumerar as partidas. A carreira
antiga em `copa-tera-v4` não é removida.

Confira `/`, `/?oficial` e a sala de troféus do TeraClub: Kamikaze 2 títulos;
Red Eyes, Jalimrabei e Banhaball 1 cada; demais clubes zero. Após reabrir a
preparação, o próximo campeonato deve ser o 6. Verifique os cinco arquivos
e os placares antes de iniciar outro campeonato.

O motor de partidas continua sendo operado pelo navegador organizador; esta
mudança unifica o acesso, o histórico oficial e a integração dos clubes, mas
não transforma a simulação local em um motor executado no servidor.

## Validação local

```sh
node --test scripts/edition-alignment.test.mjs scripts/private-career.test.mjs
node scripts/shared-clubs.mjs
node scripts/club-model.mjs --check
npx vite build
```

Os testes usam dados sintéticos. A migração de produção precisa ser executada
e conferida pelo administrador com acesso às fontes reais.

# Plano em etapas

Branch de trabalho: `claude/brave-mayer-caxnrj`. **Nada vai para a `main` sem pedido:** há campeonato rodando e o deploy pode atrapalhar. Uso só no computador, visual limpo, respostas em português simples.

## Como usar
Dê `/clear` e mande o prompt da próxima etapa (no fim do arquivo). Uma etapa por vez.

| Etapa | O que é | Estado |
|---|---|---|
| 1 | Trava nos pênaltis | Feita e publicada na `main` (`e6649f7`) |
| 2 | Transmissão em segundo plano e carta do gol na Tera TV | Feita nesta branch, ainda fora da `main` |
| 3 | Defesa bem mais solta | Feita nesta branch, ainda fora da `main` |
| 4 | Entrada e pré-jogo da Tera TV | Feita nesta branch, ainda fora da `main` |
| 5 | Avaliação de direção de arte (sem mudar código) | Feita nesta branch: site 7,6 |
| 6+ | Um lote aprovado da avaliação por vez | Lotes 1 a 10 feitos na branch; em andamento até 9 |

## Etapa 1 · Pênaltis (feita)
Causa: nos pênaltis a transmissão passava `null` para `breakAfter` (`src/extra-time.js`), que quebrava no primeiro quadro da 2ª cobrança. A animação parava e o resultado seguia. Conferido em um amistoso forçado a ir aos pênaltis: antes o campo parava, depois mexeu até o fim, na Copa e na Tera TV, sem erro. Depois do deploy, recarregar a página do organizador entre um jogo e outro.

## Etapa 2 · Transmissão e carta do gol (feita)
Conferido em teste local, com o organizador e um espectador no Chromium e o freio de segundo plano ligado:
- **Segundo plano funciona, sem mudança no código.** Com o organizador em outra guia ou com a janela minimizada, a apresentação levou o mesmo tempo, o amistoso foi até o fim com os pênaltis (cerca de 30 quadros por segundo na TV) e, depois de derrubar e religar o servidor, a transmissão voltou sozinha.
- **A carta do autor do gol aparece** (foto, número, nome e OVR), em 800, 1000, 1366 e 1920 px e também com as animações reduzidas. Nada mudou nela.
- **Corrigido:** ao fim de um amistoso a TV dizia "Campeonato encerrado". Agora diz "Partida encerrada"; o texto antigo fica só na grande final (`tv/public/viewer.js`).
- **`0 : 0` não é defeito:** é o placar do tempo normal; o quadro de fim de jogo mostra os pênaltis. O placar do topo não mostra.

Quem assiste não vê a carta quando: está em outra aba da TV (Apostas, Estatísticas, Jogadores), usa a miniatura (PiP), está com a guia escondida na hora do gol ou entrou depois dele. Se alguém não viu fora desses casos, anotar navegador, aba e momento.

O teste na nuvem não reproduz: computador suspenso, guia descartada ou congelada pela economia de memória ou de energia, Firefox e Safari. Também não foram testados um jogo de campeonato nem a grande final.

## Etapa 3 · Defesa bem mais solta (feita)
Com a bola perto ou dentro da área, só **zaga, laterais e volante** marcam. Os outros ficam à frente: não marcam, não pressionam e não fazem cobertura. Sem volante, o meia central mais recuado faz a função; sem laterais (três zagueiros), os alas marcam. Escanteios, faltas, pênaltis e duelos continuam como antes. Código: `forwards` e `boxed` em `radarPlanner` (`src/App.jsx`). Na falta, o marcador agora fica fixo ao lado da vítima.

Medido com o campo em 1.400 partidas de cada lado (mesma semente; o "depois" diverge lance a lance):

| | Antes | Depois |
|---|---|---|
| Atacantes e meias recuados perto da própria área, com a bola na área do rival | 1,9 a 2,0 | 0,8 a 0,9 |
| O mesmo, em jogadas de mais de 2 s | 1,2 a 1,4 | 0,7 a 0,8 |
| Gols por jogo | 2,30 a 2,44 | 2,31 a 2,47 |
| Chutes por jogo | 13,2 a 13,5 | 13,2 a 13,7 |
| Espera até o chute: média / 9 em cada 10 | 0,47 a 0,52 s / 1,3 a 1,5 s | 0,43 a 0,54 s / 1,3 a 1,5 s |

- **Demora para finalizar:** não mudei nada. A espera típica é de 0,1 s no motor; as longas que examinei são cobranças de falta, não a defesa recuando.
- **Simulação rápida** não usa o campo, então não muda (`npm run test:balance` passa).
- **Falhas do teste de campo** (`radar-regression.mjs`): as mesmas famílias já existiam antes. A falta com os dois jogadores um pouco perto demais apareceu 5 vezes em 1.400 partidas (antes, 2). Uma vez em 1.400, o cobrador de um tiro livre após impedimento ficou preso entre companheiros e a bola "pulou" até ele; não vi esse caso no código antigo.
- O `radar-regression.mjs` não rodava (faltavam funções importadas pelo jogo). Foi consertado.
- Conferido um amistoso no Chromium, sem erro de página. Não testados: jogo de campeonato, grande final e a Tera TV.

## Etapa 4 · Entrada e pré-jogo da Tera TV (feita)
- **Entrada:** saíram as duas cartas. O resto da tela não mudou.
- **A seguir** (antes e depois de cada jogo): o mesmo palco da aba Campeonato, com o estádio do mandante, as cores, os escudos, o OVR e o craque de cada lado.
- **Antes de existir a chave** (`#pre`): não há confronto nem craque; mostra o estádio e os escudos de todos os clubes.
- O organizador agora envia o craque e as cores do próximo jogo (`publicDuel` em `src/App.jsx`). Com a página antiga do organizador aberta, a TV mostra o palco só com escudos e nomes: **depois do deploy, recarregar a página do organizador** entre um jogo e outro.
- O desenho do estádio passou para `tv/public/stadium.js`, usado pela Copa, pelo TeraClub e pela TV. Conferido que os 15 estilos saem iguais aos de antes.
- Conferido em teste local, no Chromium, em 1366 e 1920 px (e 1000 px depois do jogo), sem erro de página, incluindo a tela de campeão; `tv/test.js` passa. Não testados: Liga, amistoso, Firefox e Safari.
- Visto e não mexido: no quadro "Craque da partida" um nome longo pode quebrar no meio da palavra ("Cachorr / o Orelha"). Entra na Etapa 5.

## Etapa 5 · Avaliação de direção de arte (feita)
Está em `AVALIACAO-DIRECAO-ARTE-FINAL.md`. Nenhum código mudou.
- **Notas:** Copa e Liga 7,5; TeraClub 7,7; Tera TV 7,9; **site 7,6**. A 9 chegaram só o gol da Copa e o da TV.
- A avaliação anterior dava 6,9. A diferença é quase toda de rigor entre as rodadas (+0,6 nas telas sem mudança de desenho), não melhora do site.
- **Defeito mais visível:** na TV, o nome do "Craque da partida" quebra no meio ("Ken Desarm / u"), no fim do jogo e na festa do campeão.
- **Outros:** o placar ao vivo da Copa conta menos chutes que a TV; "Todas · 0" na Central de trocas; aviso do Importar junto da área ativa; aceite da troca com caixas do navegador.
- **Lotes, em ordem:** 1 defeitos à vista · 2 fim de jogo e campeão · 3 TeraClub (fechar negócio e confirmar) · 4 fim de jogo e súmula da Copa · 5 Times · 6 telas de sistema · 7 sorteio e abertura · 8 Ao Vivo limpo (só entre edições) · 9 Liga e esperas · 10 arte própria.

## Lotes · meta 9 nos três sites
Pedido do dono: seguir lote por lote até Copa e Liga, TeraClub e Tera TV chegarem a 9, só na branch.
- **Lote 1 (feito):** craque da partida na TV com carta e nome sem quebrar; chutes do placar ao vivo iguais aos das Estatísticas; "Todas · N" conta o que a lista mostra; Importar indisponível sem área de envio. Conferido na tela; build e `tv/test.js` passam. `scripts/tv.cjs` ajustado ao novo texto da nota (não rodado).
- **Lote 2 (feito):** no fim do jogo na TV o craque vem antes do próximo jogo; festa do campeão em tela cheia na Copa e na TV, com raios e carta dos premiados. Conferido na tela em 1366 px; build e `tv/test.js` passam.
- **Lote 3 (feito):** aceitar troca abre a cena "Fechar negócio" com as duas cartas; "Confirmar escalação" sempre à vista. Troca conferida na tela. `scripts/club-browser.mjs` já falhava antes na leitura por IA (texto "Apenas formação e vagas" não existe e "Ler imagem" fica desligado), então o teste não chega às trocas.
- **Lote 6 (feito):** Organização com grade de escudos; "Ajustes" mais largo, com leitura primeiro; Estúdio com "No ar" e público em destaque; "Ir para" com cor por item. Conferido na tela; build passa.
- **Lote 4 (feito, menos a Súmula):** Estatísticas do fim de jogo em duas colunas com escudos e nomes dos clubes; craque sem repetição; replay abre no melhor lance. Conferido na tela; build passa.
- **Lote 5 (feito, sem fundir com Elencos):** Tática com o campo de cartas em duas colunas; Elenco com rosto e botões só na linha apontada; edição do clube recolhida. Conferido na tela; build passa. `scripts/tv.cjs` abre a edição antes de preencher (não rodado).
- **Lote 7 (feito):** sorteio confronto a confronto com "Pular", transmitido na Tera TV dentro do pacote `cup` (o `tv/server.js` não mudou); taça e entrada dos escudos antes da edição. Conferido com organizador e espectador, 10 e 13 clubes e com animações reduzidas. Para a TV mostrar, o servidor da Tera TV também precisa ser publicado.
- **Lote 9 (feito):** palco compacto na Liga, rodadas como placares com as cores dos clubes, forma em bolinhas, nota por faixa, estádio no Ao Vivo sem partida, refletor nas esperas da TV e link escondido quando o convite já vem preenchido.
- **Lote 8 (feito, após o fim do campeonato):** uma legenda de lance só, que entra deslizando; lances sem caixa; controles apagados até passar o mouse; apresentação sem blocos repetidos; na TV, sem controles nem placar 0:0 durante as escalações.
- **Segunda passada (feita):** Súmula larga com rostos na linha do tempo, nomes dos clubes nos filtros, Ajustes em duas colunas, Estúdio com monitor, Mercado com vitrine no topo, Editar clube em gaveta com prévia, moldura no enquadrar foto e a carta do site na carta oficial. Faltam: replay em fita, arte própria (lote 10) e juntar Times com Elencos.
- **Lote 10 (feito):** quatro cenas originais em `tv/public/art.js` (na lista `assets` de `tv/server.js`): telas vazias, abertura, Ao Vivo sem partida e festa do campeão.
- **Fusão (feita):** escudo, desenho tático e inscrição agora ficam em Times; o menu virou só "Artilharia".
- **Consertos pedidos (feitos, só na branch):** lance a lance da TV preso no primeiro jogo (a lista da Artilharia era pega no lugar da lista dos lances; o defeito também está na `main`); avisos de gol e cartão saíram do chat; ajuste de marcação pequeno na base do campo; nos pênaltis, quem espera fica em uma fila por time no meio-campo e a bola alta que entra não é mais desenhada acima da trave (só desenho: o resultado já estava certo nas 60 cobranças medidas).
- **Replay em fita (feito).** Com isso o plano das três frentes (telas fracas, arte, fusão) está concluído na branch. Nem todas as telas chegaram a 9: só os dois gols estão em 9. Falta reavaliar tudo.

## Ambiente de teste
Só dados de teste, nunca os de produção. Tudo a partir da raiz do repositório.
- Firebase CLI: instalar fora do repositório (`npm i firebase-tools@14`) e rodar `firebase emulators:start --project demo-copa-tera`.
- Variáveis: `TERA_PROJECT=demo-copa-tera FIRESTORE_EMULATOR_HOST=127.0.0.1:8787 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 TERA_ADMIN_EMAIL=organizador@example.com LOCAL_TEST=1 CHROMIUM_PATH=/opt/pw-browsers/chromium`. O `tv/server.js` precisa delas também.
- Contas: `node tv/club/accounts.js <arquivo novo fora do repositório>`. Depois `node tv/server.js`, `npm run dev` e `node scripts/club-browser.mjs <esse arquivo> --seed`.
- Organizador em `http://127.0.0.1:5173/?oficial`. No Playwright, `chromium.launch({executablePath:'/opt/pw-browsers/chromium'})`.
- Forçar pênaltis em teste: interceptar `src/App.jsx` no navegador e trocar `score[0]===score[1]&&!opts.draw?shootout(` por `true?shootout(`.
- O Importar por IA só funciona com a leitura liberada em Organização → Clubes e o campeonato em preparação.

## Prompts

**Etapa 2**
```
Leia o PLANO-ETAPAS.md na branch claude/brave-mayer-caxnrj e faça só a Etapa 2. Não envie nada para a main sem eu pedir: tenho campeonato rodando. Ao terminar, atualize o arquivo e pare.
```

**Etapa 3**
```
Leia o PLANO-ETAPAS.md na branch claude/brave-mayer-caxnrj e faça só a Etapa 3. Não envie nada para a main sem eu pedir: tenho campeonato rodando. Ao terminar, me mostre os números de antes e depois, atualize o arquivo e pare.
```

**Etapa 4**
```
Leia o PLANO-ETAPAS.md na branch claude/brave-mayer-caxnrj e faça só a Etapa 4. Não envie nada para a main sem eu pedir: tenho campeonato rodando. Ao terminar, me mande as capturas de antes e depois, atualize o arquivo e pare.
```

**Etapa 5**
```
Use a habilidade design:design-critique. Leia o PLANO-ETAPAS.md na branch claude/brave-mayer-caxnrj e faça só a Etapa 5: avaliar e sugerir, sem mudar código. Não envie nada para a main. Ao terminar, atualize o arquivo e pare.
```

**Etapa 6 em diante** (trocar N pelo número do lote)
```
Leia o PLANO-ETAPAS.md e o AVALIACAO-DIRECAO-ARTE-FINAL.md na branch claude/brave-mayer-caxnrj e faça só o lote N. Não envie nada para a main sem eu pedir. Ao terminar, mostre antes e depois, atualize o arquivo e pare.
```

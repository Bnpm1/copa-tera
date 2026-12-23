# Plano em etapas

Branch de trabalho: `claude/brave-mayer-caxnrj`. **Nada vai para a `main` sem pedido:** há campeonato rodando e o deploy pode atrapalhar. Uso só no computador, visual limpo, respostas em português simples.

## Como usar
Dê `/clear` e mande o prompt da próxima etapa (no fim do arquivo). Uma etapa por vez.

| Etapa | O que é | Estado |
|---|---|---|
| 1 | Trava nos pênaltis | Feita e publicada na `main` (`e6649f7`) |
| 2 | Transmissão em segundo plano e carta do gol na Tera TV | A fazer |
| 3 | Defesa bem mais solta | A fazer |
| 4 | Entrada e pré-jogo da Tera TV | A fazer |
| 5 | Avaliação de direção de arte (sem mudar código) | A fazer |
| 6+ | Um lote aprovado da avaliação por vez | Depois da 5 |

## Etapa 1 · Pênaltis (feita)
Causa: nos pênaltis a transmissão passava `null` para `breakAfter` (`src/extra-time.js`), que quebrava no primeiro quadro da 2ª cobrança. A animação parava e o resultado seguia. Conferido em um amistoso forçado a ir aos pênaltis: antes o campo parava, depois mexeu até o fim, na Copa e na Tera TV, sem erro. Depois do deploy, recarregar a página do organizador entre um jogo e outro.

## Etapa 2 · Transmissão e carta do gol
- A transmissão precisa continuar com o organizador em outra guia, com a janela minimizada ou em segundo plano. Código: `src/hidden-tick.js`, `src/studio-clock.js`, o envio `update` em `src/App.jsx` (perto da linha 6700), o desenho do campo em `LivePitch` e a reconexão em `tv/public/viewer.js`.
- A carta do autor do gol precisa aparecer para quem assiste: `matchEvents` em `tv/public/viewer.js`, `goal-card` em `tv/public/events-overlay.js`.
- Conferir também: na Etapa 1, ao acabar o amistoso o espectador leu `0 : 0` e "Campeonato encerrado". Ver se é texto escondido ou defeito.
- Computador suspenso ou guia descartada pelo navegador para de transmitir. Dizer o que o teste na nuvem não reproduz.

## Etapa 3 · Defesa bem mais solta
Pedido: quando o atacante chega na área e demora a chutar, quase o time todo recua, e isso quebra a lógica. Escolha feita: **na área, só zaga, laterais e volante marcam**.
- `radarPlanner`, função `shape`, em `src/App.jsx` (perto das linhas 2015 e 2052). Atacantes e os outros meias ficam à frente, fora da lista de marcação (`marks`) e da pressão (`press`). Hoje `marks` inclui os atacantes do time que defende e os puxa até o marcado.
- Ver também a demora do atacante para finalizar.
- Risco: a posição dos jogadores pode mudar defesas e placares. Medir antes e depois com `scripts/balance.mjs` e `scripts/radar-regression.mjs` e mostrar os números antes de publicar.

## Etapa 4 · Entrada e pré-jogo da Tera TV
- Tirar as duas cartas da entrada (`#lobby::before` e `::after`, `tv/public/neo.css`, perto da linha 2062).
- Deixar o pré-jogo, antes de a transmissão começar, parecido com o palco da aba Campeonato (`Arena` em `src/App.jsx`): escudos grandes, cores dos clubes, craque de cada lado. Telas: `intermission` em `tv/public/viewer.js` e `#pre` em `tv/public/index.html`. Se o craque não chegar ao espectador, o organizador passa a enviar esse dado.
- Capturas de antes e depois.

## Etapa 5 · Avaliação de direção de arte
Pedido original. **Só avaliar e sugerir, sem mudar código.** Meta: nota 9.
- Usar a habilidade `design:design-critique`, como Diretor de Arte Sênior, especialista em UI/UX de jogos e Motion Designer.
- Projeto: Copa e Liga Tera (`src/`), TeraClub (`club/`), Tera TV (`tv/`). Ler o `CRITICA-VISUAL.md` antes.
- Avaliar todas as telas e janelas, incluindo Ao Vivo antes, durante e no fim. Capturas novas em 1366 px, 1920 px onde o layout muda. Julgar pelas capturas e pelo código e dizer o que não deu para ver.
- Notas de 1 a 10 em 6 pilares: identidade temática, dinamismo/juice, hierarquia visual, tipografia, profundidade/acabamento, grid/respiro.
- Dar as notas **antes** de ler o `AVALIACAO-DIRECAO-ARTE-FINAL.md`. Lista de telas sem notas:
  `grep '^### [CKV][0-9]' AVALIACAO-DIRECAO-ARTE-FINAL.md | sed 's/ — média.*//'`
- Por tela: nota e motivo de cada pilar, média, ajuste visual e animação para todo pilar abaixo de 9, Top 1, e se falta estilo, redesenho ou arte nova.
- No fim: coesão do site, médias por área (Copa e Liga, TeraClub, Tera TV) e do site, e lotes em ordem de prioridade (o que muda, telas e arquivos, esforço, ganho, risco, arte nova). Separar o que chega a 9 só com código do que precisa de arte.
- Salvar em `AVALIACAO-DIRECAO-ARTE-FINAL.md`, guardando a avaliação atual no histórico do arquivo.
- Bug conhecido e aberto: na Central de trocas, "Todas · 0" conta só as propostas pendentes.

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

**Etapa 6 em diante**
```
Leia o PLANO-ETAPAS.md e o AVALIACAO-DIRECAO-ARTE-FINAL.md na branch claude/brave-mayer-caxnrj e faça só o lote N. Não envie nada para a main sem eu pedir. Ao terminar, mostre antes e depois, atualize o arquivo e pare.
```

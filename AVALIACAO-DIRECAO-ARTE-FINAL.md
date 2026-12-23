# Avaliação rigorosa de direção de arte: Copa e Liga Tera, TeraClub e Tera TV

Reavaliação depois da rodada de consertos, só de crítica: nenhum código mudou agora. Capturas novas do branch `claude/brave-mayer-caxnrj`, com emuladores e dados de teste, em 1366 px (e 1920 px onde o layout muda), julgadas junto com o código. São as mesmas 61 telas e janelas, com os mesmos 6 pilares.

**Ressalvas:** quem avalia é o mesmo assistente que fez os consertos, e **desta vez as notas não foram às cegas**: eu já conhecia as anteriores. Só mudei uma nota quando havia diferença visível na captura. O movimento foi julgado por sequências de quadros e pelo código, sem vídeo.

## Resumo

| Área | Telas | Identidade | Juice | Hierarquia | Tipografia | Profundidade | Grid | Média |
|---|---|---|---|---|---|---|---|---|
| Copa e Liga | 37 | 7,1 | 5,8 | 7,2 | 7,2 | 6,9 | 6,8 | **6,8** |
| TeraClub | 10 | 7,4 | 5,6 | 7,7 | 7,0 | 7,1 | 7,5 | **7,0** |
| Tera TV | 14 | 8,0 | 6,6 | 7,4 | 7,4 | 7,0 | 6,7 | **7,2** |
| **Site** | 61 | 7,4 | 6,0 | 7,3 | 7,2 | 7,0 | 6,9 | **6,9** |

**Antes dos consertos:** Copa e Liga 6,7; TeraClub 6,8; Tera TV 7,1; site 6,8.

**Piores telas:** Times: Elenco (tabela de edição) (4,3); Organização (4,8); Estúdio da TV (janela) (5,0); Fim de jogo: Estatísticas e Replay (5,3); Times: Tática (5,3); Configurações (janela) (5,3); Liga: rodadas e notas (5,5); Espera e "a seguir" (5,5).

**Chegaram a 9:** Momento do gol, Gol na TV.

- **O que os consertos resolveram:** nenhuma janela abre cortada nem quebra o layout. "Ir para" e o aceite da troca deixaram de ser as duas piores telas, e o Ao Vivo tem um placar e um relógio.
- **O que não mudou:** consertar defeito não dá vida. Dinamismo continua o pilar mais fraco (6,0), e os redesenhos (Times, Organização, Criar campeonato, Fim de jogo, Mercado) seguem pendentes.
- **19 telas subiram, 0 caíram, 42 ficaram iguais.** Média igual não garante que nada mudou dentro da tela.

### Consertados depois desta avaliação

Os defeitos 12, 13 e o nome cobrindo o OVR foram consertados depois de fechadas as notas; as notas e os textos por tela abaixo **não** foram refeitos.

- **13:** conferido no navegador: o aviso aparece sem internet e some quando a conexão volta.
- **12:** no campo de Times → Tática os nomes têm 12 px ou mais na tela, em 1366 e 1920. Nas miniaturas de comparação de formações ficam só as posições (os nomes já aparecem em texto abaixo).
- **OVR:** na escalação do TeraClub o nome agora cresce para baixo e não cobre o OVR de nenhuma das 11 cartas.

### Defeitos: estado depois de conferir na tela

| # | Defeito | Estado |
|---|---|---|
| 1 | "Ir para" cortada no topo | ✅ Resolvido |
| 2 | Campo da TV passando da tela em 768 px | ✅ Resolvido |
| 3 | Aviso do TeraClub em coluna alta | ✅ Resolvido |
| 4 | "Confirmar escalação" cobrindo conteúdo | ✅ Resolvido |
| 5 | Códigos internos no lugar do clube | ✅ Resolvido |
| 6 | Nota sobre o nome em Jogadores na TV | ✅ Resolvido |
| 7 | Linha do tempo de gols quebrada | ✅ Resolvido |
| 8 | "Reduzir animações" e linha do cabeçalho | ✅ Resolvido (conferido na rodada de consertos) |
| 9 | Dois relógios e dois placares | ✅ Resolvido no jogo ao vivo |
| 10 | "Criar campeonato" em duas linhas | ✅ Resolvido |
| 11 | Cartas cortadas na entrada da TV | ✅ Resolvido |
| 12 | Cartas vazando e nomes pequenos nos campos | ✅ Resolvido depois desta avaliação |
| 13 | Aviso "Aguarde a sincronização" preso | ✅ Resolvido depois desta avaliação |
| 14 | Proposta "Desatualizada" sem motivo | ✅ Resolvido ("Um dos elencos mudou depois do envio.") |

Antes marquei o 13 como "consertado no código". **Estava errado.** Reproduzi: sem internet, "Resultado Rápido" mostra o aviso; a conexão volta, aparece "Firebase sincronizado" e o aviso continua. Ele ficou na tela até durante um amistoso inteiro, empurrando o campo para baixo. A causa é o efeito em `src/App.jsx`, que só limpa o aviso quando o valor `synchronized` muda, e sem internet esse valor não muda.

**Defeitos encontrados agora (não consertei):**

| Defeito | Gravidade | Conserto sugerido |
|---|---|---|
| Minha escalação (TeraClub): nome de duas linhas cobre o OVR e a posição da carta. **Foi causado pelo meu conserto do 12.** | 🟡 Moderado | ✅ Feito depois desta avaliação. |
| Central de trocas: "Todas · 0" com uma troca aceita listada (o número conta só as pendentes). | 🟢 Menor | Rotular como pendentes ou contar tudo. |

### Hierarquia, leitura e acessibilidade

- **O que o olho pega primeiro:** acerta no Campeonato, no gol, no Hall e agora no Ao Vivo. Erra em Times (formulário antes do campo) e em Organização (tudo com o mesmo peso).
- **Leitura:** texto de 10 a 12 px continua comum em tabelas, cartas pequenas e janelas; nomes de cerca de 8 px no campo de Times → Tática.
- **1920 px:** o conteúdo para em cerca de 1290 px e a letra não cresce.
- **Não medido:** contraste por instrumento e tamanho dos alvos de clique.

## Como ler os planos de motion

- **E** = `cubic-bezier(.2,.8,.2,1)`, a curva que o site já usa. Vale quando o plano só traz a duração.
- **Mola** = `cubic-bezier(.34,1.56,.64,1)`, para premiar: gol, troca aceita, taça, cotação escolhida.
- Animar só `transform` e `opacity`, uma comemoração por vez, nada em repetição contínua com menos de 5 s.
- Tudo desliga com "Reduzir animações" e com a preferência do sistema.


## Copa Tera e Liga Tera

### C1 · Acesso da organização — média 8,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Túnel e gramado em perspectiva dão clima. O escudo ciano e branco é genérico e o título diz TeraClub numa porta que abre a Copa. | Emblema da Copa com a taça; título "Copa Tera · Organização". Motion: emblema entra em escala .9→1, 420 ms, mola. |
| Juice | 6 | Só o fundo se move; o botão Entrar não responde com nada além da cor. | Ao enviar, o botão vira barra de progresso e o túnel aproxima 1,06 em 500 ms antes de trocar de tela. |
| Hierarquia | 9 | Um cartão, um botão. | — |
| Tipografia | 8 | Rótulos claros; a linha "COPA TERA / ORGANIZAÇÃO" é fraca. | Linha superior em 14 px com a cor da Copa. |
| Profundidade | 8 | Cartão com sombra boa, mas chapado contra o túnel. | Borda superior com fio de luz da Copa e reflexo lento a cada 6 s. |
| Grid | 9 | Centralizado e respirado. | — |

**Top 1:** Trocar o escudo genérico pelo emblema da Copa e fazer o túnel "andar" até o campo ao entrar.

### C2 · Cabeçalho e menus — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Marca forte e linha de gramado. Os grupos abertos são uma lista de sistema; o seletor Copa/Liga quase não muda a cor do site. | Liga com cor própria na marca, na linha e no sublinhado. Motion: troca Copa/Liga varre a cor da esquerda para a direita, 420 ms. |
| Juice | 7 | Sublinhado desliza (220 ms) e a linha brilha. Abrir grupo é um "drop" curto, sem destaque. | Itens do grupo em cascata de 30 ms; ícone preenche no hover em 120 ms. |
| Hierarquia | 8 | Aba ativa clara. Três grupos fechados escondem 8 das 12 telas. | Grupo ativo mostra o nome da tela atual ao lado ("Elencos · Mercado"). |
| Tipografia | 8 | Legível; a 1366 px somem os ícones e sobra uma fileira de texto. | Manter ícones de 18 px a 1366 reduzindo o espaço entre itens. |
| Profundidade | 7 | Barra chapada; o menu aberto não tem camada nem arte. | Painel do grupo com 3 cartões (ícone 32 px, nome, número ao vivo) e desfoque atrás. |
| Grid | 8 | Bem alinhado; a divisória entre os dois blocos de abas parece solta. | Divisória com metade da altura e 16 px de cada lado. |

**Top 1:** Deixar o menu com cara de menu de jogo: ícone sempre visível e painel aberto com cartões grandes.

### C3 · Janela "Ir para" (Ctrl K) — média 6,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Janela inteira, com os ícones do menu e a mesma família de botões. | Faixa de título com o emblema da Copa; o item sob o mouse acende na cor da competição (140 ms). |
| Juice | 5 | Abre e filtra sem resposta própria (julgado pela captura parada). | Fundo escurece em 140 ms e painel sobe 12 px em 220 ms (E); resultados em cascata de 20 ms. |
| Hierarquia | 7 | Busca no topo e 13 destinos visíveis, todos com o mesmo peso. | Seção atual marcada e primeiro resultado em faixa acesa. |
| Tipografia | 7 | Nomes legíveis e pequenos. | Nome em 15 px e atalho à direita. |
| Profundidade | 7 | Painel com sombra sobre o fundo escurecido. | Fio de luz na borda superior. |
| Grid | 7 | Duas colunas regulares; a última linha fica com um só item. | Três colunas agrupadas como no menu. |

**Top 1:** Agrupar os destinos como no menu e marcar onde a pessoa está.

### C4 · Campeonato antes de criar a edição — média 6,7

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Campeão e clubes com cor própria; falta a taça e a sensação de estreia. | Taça ao centro com o campeão anterior. Motion: brilho atravessa a taça a cada 5 s. |
| Juice | 5 | Grade parada; só a cascata de entrada. | Escudos levantam 6 px com luz do clube no hover (140 ms); ao criar, escudos voam para a chave (600 ms, atraso 40 ms). |
| Hierarquia | 7 | Título e botão claros, porém distantes; o botão é pequeno. | Botão de 56 px sob o título, formato ao lado. |
| Tipografia | 8 | Título forte e "Criar campeonato" numa linha; OVR dos clubes miúdo. | OVR em 14 px e botão em 16 px. |
| Profundidade | 7 | Caixas azuis iguais. | Destaque com arte de estádio; clubes sem caixa dentro de caixa. |
| Grid | 6 | O cartão do campeão é alto e vazio; a lista sobra com buraco na última linha. | Campeão em faixa horizontal; 13 clubes em 7+6 centralizados. |

**Top 1:** Transformar em "abertura de temporada": taça grande, campeão a defender o título e um botão que domina.

### C5 · Criar campeonato (clubes e sorteio) — média 6,2

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | É um formulário com escudos. | Fundo de palco de sorteio com a taça. Motion: cada escudo gira em Y ao ser sorteado, 450 ms. |
| Juice | 4 | "Sortear confrontos" preenche dez listas de uma vez, sem suspense. | Revelar jogo a jogo, 500 ms cada, com clique para pular. |
| Hierarquia | 7 | Passos 1 e 2 claros; no sorteio, explicação e botões desligados vêm antes dos jogos. | Jogos em cima; regras numa linha; esconder botões indisponíveis. |
| Tipografia | 7 | Parágrafo longo; nomes cortados na lista. | Uma frase; nome sob o escudo em 14 px. |
| Profundidade | 6 | Caixa dentro de caixa. | Um único painel; confronto como cartela com brilho do clube. |
| Grid | 7 | Cinco colunas certas; janela corta o fim e rola por dentro. | Janela de 1100 px sem rolagem. |

**Top 1:** Fazer o sorteio ser um espetáculo: bolinhas ou cartas virando, um confronto por vez.

### C6 · Campeonato em andamento (palco e chave) — média 8,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Cores dos clubes, cartas dos craques, estádio e taça: é a melhor cara de jogo dos menus. | — |
| Juice | 8 | Caminho desenhado, próximo jogo pulsando, cartas flutuando. Resultado Rápido atualiza sem cerimônia. | Ao simular, placar carimba na chave (escala 1,4→1, 220 ms) e a linha do vencedor se desenha até a próxima casa (500 ms). |
| Hierarquia | 8 | Botão de jogar domina. A chave começa em 580 px e a final fica fora da primeira dobra. | Palco com 260 px quando houver chave; final sempre visível. |
| Tipografia | 8 | OVR e nomes fortes; nomes na chave com reticências. | Sigla de 3 letras mais escudo maior nas casas estreitas. |
| Profundidade | 9 | Luz, camadas e a casa da final em dourado. | — |
| Grid | 8 | Aviso, palco, "último resultado" e filtros empilham quatro faixas. | Último resultado vira linha dentro do palco; filtros na mesma linha do título da chave. |

**Top 1:** Fazer palco e chave caberem em 768 px: compactar o palco e a chave para ver a final sem rolar.

### C7 · Raio-X, titulares e retrospecto (abas do palco) — média 7,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cores dos clubes nas barras e campinho com cartas. | Raio-X com as duas cartas nas pontas. |
| Juice | 6 | Painel aparece e empurra tudo. | Deslizar de baixo do palco em 240 ms; barras crescem do centro (480 ms). |
| Hierarquia | 8 | Probabilidades grandes e claras. | Favorito com número maior e brilho. |
| Tipografia | 8 | Boa; a nota de rodapé é pequena e apagada. | 14 px e contraste maior. |
| Profundidade | 7 | Caixas iguais às do resto; titulares tem caixa dentro de caixa. | Sem moldura interna. |
| Grid | 7 | Titulares fica estreito com sobra à direita; retrospecto vazio mostra três zeros soltos. | Campinho em largura total; vazio com uma frase só. |

**Top 1:** Abrir essas abas dentro do palco, sem empurrar a chave.

### C8 · Festa do campeão — média 7,3

**Falta:** redesenho e arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Taça, raios, cor do clube e grito do campeão. | Arte de elenco erguendo a taça com as cartas. |
| Juice | 7 | Há confete e entrada em ordem, mas quase não se vê numa janela pequena. | Tela cheia; flash de 120 ms, taça sobe 700 ms com mola, confete em duas rajadas, premiados um a um. |
| Hierarquia | 7 | "CAMPEÃO" claro; "Continuar" fica abaixo do corte. | Botão fixo no rodapé. |
| Tipografia | 8 | Forte. | "CAMPEÃO" em 72 px. |
| Profundidade | 8 | Raios e gradiente bons. | Camadas com taça à frente e torcida atrás em paralaxe. |
| Grid | 6 | Coluna de 540 px com rolagem interna. | Duas colunas: clube e taça à esquerda, prêmios à direita. |

**Top 1:** Tela cheia com sequência: escuridão, taça, escudo, craques; a janela pequena desperdiça o maior momento.

### C9 · Amistoso — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Palco de versus com cartas e selo Clássico. | Selo Clássico com faíscas leves ao aparecer. |
| Juice | 8 | Cartas flutuam e há choque na entrada. | Trocar clube: escudo sai e entra em 280 ms; Sortear roda três escudos antes de parar. |
| Hierarquia | 7 | Sortear, Inverter e Salvar no topo brigam com o confronto. | Ferramentas viram ícones no canto. |
| Tipografia | 8 | Nomes e OVR fortes. | OVR com contagem na troca. |
| Profundidade | 8 | Bom; o retrospecto abaixo é um bloco cinza. | Retrospecto com faixas nas cores. |
| Grid | 7 | Três zeros e duas tiras "sem jogos" ocupam uma faixa inteira. | Sem jogos: uma linha. |

**Top 1:** Organizar o topo do palco: três botões de ferramenta competem com o confronto.

### C10 · Escolher clube (janela) — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Grade de escudos com cor. | Fundo com as duas cores do confronto. Escudos entram em cascata de 25 ms. |
| Juice | 6 | Sem reação além da borda. | Hover levanta 6 px (140 ms); escolhido dá um pulso 1→1,08→1. |
| Hierarquia | 8 | Selecionado claro. | Escurecer os outros 12%. |
| Tipografia | 8 | Legível; OVR pequeno. | OVR 16 px. |
| Profundidade | 7 | Plano. | Luz do clube sob o escudo. |
| Grid | 9 | Grade regular. | — |

**Top 1:** Mostrar o escolhido grande, com cor e craque, antes de confirmar.

### C11 · Ao Vivo sem partida — média 5,8

**Falta:** arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Ícone de play num retângulo. | Arte de estádio à noite, refletores apagados. |
| Juice | 3 | Nada se move. | Refletores acendem um a um (600 ms) e a torcida cintila. |
| Hierarquia | 8 | Dois botões claros. | Próximo jogo com escudos e um botão só. |
| Tipografia | 8 | Título bom; frase miúda. | 15 px. |
| Profundidade | 5 | Caixa com gradiente. | Profundidade com gramado em perspectiva. |
| Grid | 6 | Metade de baixo vazia. | Ocupar a altura da janela. |

**Top 1:** Estádio apagado em tela cheia, com o próximo jogo anunciado.

### C12 · Ao Vivo antes do jogo (apresentação dos times) — média 6,2

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Cartas no campo e cores; a coluna esquerda parece um painel. | Versus de abertura com os dois escudos e o estádio. |
| Juice | 7 | Cartas entram por setor, em ordem. | Cada carta cai com mola (320 ms, 80 ms entre elas); destaque do setor cresce 1,4 por 600 ms. |
| Hierarquia | 6 | Cinco abas de setor, um botão e um link competem; o campo é pequeno e os nomes das cartas não se leem. | Só o campo e o nome do setor; controles em "Pausar/Pular". |
| Tipografia | 5 | Texto de 10 a 11 px nas cartas e no quadro. | Mínimo 13 px; nome do atleta do setor em 28 px. |
| Profundidade | 6 | Três caixas empilhadas. | Sem caixas; holofote no setor apresentado. |
| Grid | 6 | Sobra à direita e a tela rola a 1366x768. | Campo ocupando a altura toda, centralizado. |

**Top 1:** Apresentação de transmissão em tela cheia: cartas grandes entrando setor por setor.

### C13 · Ao Vivo durante o jogo — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Gramado, torcida, placar nas cores e selo Ao Vivo. | Moldura da tela na cor de quem tem a bola, transição de 600 ms. |
| Juice | 8 | Replay, rótulos e lances animados. | Lance novo entra da direita (220 ms); número de chutes dá um salto. |
| Hierarquia | 8 | Um placar e um relógio; no gol o zoom ainda corta jogadores, e o painel direito compete um pouco. | Lance atual maior que o resto do painel. |
| Tipografia | 7 | Placar ótimo; lance a lance e contadores miúdos. | Lance atual em 17 px. |
| Profundidade | 8 | Campo com camadas; painel direito plano. | Lance de destaque com faixa do clube. |
| Grid | 7 | A 1366 o campo ocupa 610 px de largura e o painel tem vãos; controles viram uma fileira de nove itens. | Campo 70%; velocidade num seletor; "Leitura de jogo" dentro de Números. |

**Top 1:** Campo maior: a 1366 ele ocupa menos da metade da largura e sobra vão dos dois lados.

### C14 · Momento do gol — média 9,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 10 | Carta, "GOL", frase do personagem, clube e placar: identidade total. | — |
| Juice | 9 | Corte, carta, letras, replay lento e reposição. | Melhoria: partículas na cor do clube na batida (400 ms). |
| Hierarquia | 9 | A carta toma o campo e nada disputa. | — |
| Tipografia | 9 | "GOL" enorme e frase clara. | — |
| Profundidade | 9 | Camadas diagonais e luz. | — |
| Grid | 8 | Fica preso dentro do campo pequeno; a página ao redor não reage. | Na batida, placar escala 1,6→1 (300 ms) e a moldura da tela acende na cor do clube. |

**Top 1:** Somar um segundo de impacto antes da carta: tremor, clarão na cor do clube e placar estourando.

### C15 · Fim de jogo (placar e Lances) — média 7,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Escudos grandes, vencedor aceso, craque com carta. | — |
| Juice | 7 | Placar aparece sem contagem nem festa. | Placar conta (600 ms), selo "Vitória" carimba, carta do craque vira (450 ms), perdedor perde cor em 400 ms. |
| Hierarquia | 8 | Placar, craque e próximo jogo em ordem certa. | Próximo jogo mais leve que o craque. |
| Tipografia | 8 | Excelente no topo; lances em 13 px. | Lances em 15 px. |
| Profundidade | 8 | Bom no topo, plano abaixo. | Lances de gol com faixa do clube e rosto. |
| Grid | 7 | A linha dos gols está certa; o texto de quem não marcou fica solto na outra ponta e a lista rola dentro da página. | Uma coluna sob cada escudo, com rosto; sem rolagem interna. |

**Top 1:** Placar que conta, selo "Vitória" carimbando e gols sob cada escudo.

### C16 · Fim de jogo: Estatísticas e Replay — média 5,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | A tabela mostra o nome do clube; as barras seguem em cores genéricas e o replay é um formulário. | Cores e escudos dos clubes nas barras, mapas e tabela. |
| Juice | 4 | Barras e listas paradas. | Barras crescem do centro (480 ms); miniaturas levantam no hover e o replay abre com corte. |
| Hierarquia | 5 | Craque repetido logo abaixo do craque; três seletores antes de ver um lance. | Tirar a repetição; lances como cartões clicáveis. |
| Tipografia | 6 | Texto de 11 a 13 px em tabelas largas. | 15 px e números em 24 px. |
| Profundidade | 5 | Blocos de estilos diferentes empilhados. | Um painel, divisões por linha. |
| Grid | 5 | Página de quase duas telas e meia; mapas soltos. | Duas colunas: números e mapas. |

**Top 1:** Refazer como resumo de transmissão: três números grandes, e o replay como fita de miniaturas do campo.

### C17 · Janela Súmula — média 7,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Placar nas cores e craque com carta. | Arte de estádio atrás do placar; aparece em 260 ms. |
| Juice | 6 | Abre seca. | Placar entra dos dois lados (260 ms); craque depois (120 ms de atraso). |
| Hierarquia | 8 | Placar, linha dos gols e craque em ordem; o mapa ainda vem antes dos números. | Números antes do mapa. |
| Tipografia | 7 | Mapa e gols em 11 px. | Mínimo 13 px. |
| Profundidade | 7 | Caixa dentro da janela. | Sem moldura interna. |
| Grid | 6 | Janela estreita (500 px) com tudo empilhado. | 900 px em duas colunas. |

**Top 1:** Usar o mesmo cabeçalho grande do fim de jogo e tirar a rolagem interna.

### C18 · Times: Identidade — média 7,0

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Escudos em fila, notas por setor, uniforme e estádio. | Faixa lateral e número da camisa na cor do clube; a cor troca em 300 ms ao mudar de escudo. |
| Juice | 6 | Só hover das cartas. | Troca de clube: campo sai e cartas entram em cascata (40 ms). |
| Hierarquia | 7 | Clube e setores claros; o formulário disputa com o campo. | Formulário em "Editar". |
| Tipografia | 7 | Nomes nas cartas legíveis; rótulos de 11 px no resto. | Carta 20% maior, rótulo 13 px. |
| Profundidade | 7 | Estádio é um desenho plano e gigante; camisas parecem prévia. | Estádio como fundo do campo. |
| Grid | 7 | As cartas cabem no campo; o nome do goleiro encosta na borda de baixo e os blocos abaixo têm três alturas. | 2% a mais de margem embaixo; grade de duas colunas iguais. |

**Top 1:** Dividir: campo na primeira dobra e cadastro (nome, estádio, uniforme) num painel "Editar".

### C19 · Times: Tática — média 5,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Painel de configurações; o campo usa bolinhas. | Rostos no campo, cor do clube. |
| Juice | 5 | Trocar formação muda as bolinhas sem transição visível. | Jogadores deslizam até a nova posição (420 ms); setas de pressão pulsam. |
| Hierarquia | 5 | Técnico, plano, personalidade, formação e laboratório antes do que importa. | Três controles visíveis; resto em gavetas. |
| Tipografia | 5 | Nomes do campo saem com cerca de 8 px na tela e há muito texto de 10 a 12 px. | Mínimo 13 px na tela, valores 22 px. |
| Profundidade | 6 | Caixas e linhas finas. | Campo com gramado e luz. |
| Grid | 6 | Coluna esquerda longa, direita curta. | Campo em 62%, controles em 38%. |

**Top 1:** O campo manda: estratégia à direita em três barras grandes e o desenho reagindo.

### C20 · Times: Elenco (tabela de edição) — média 4,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 3 | Planilha administrativa, sem rosto nem cor. | Rosto com aro do clube em cada linha. |
| Juice | 3 | Nenhum movimento. | Linha selecionada desliza o painel (240 ms). |
| Hierarquia | 4 | 33 botões iguais; "Remover" em vermelho repete 11 vezes e é o que mais chama. | Ações no hover; remover dentro do painel. |
| Tipografia | 6 | Legível e miúda. | Nome 15 px, OVR 22 px dourado. |
| Profundidade | 4 | Campos e botões chanfrados em grade. | Linha sem caixa, separada por fio. |
| Grid | 6 | Alinhada, mas densa. | 56 px por linha. |

**Top 1:** Trocar a planilha por linhas com rosto e um painel lateral de edição do atleta escolhido.

### C21 · Jogadores — média 8,2

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Cartas com moldura em tudo: álbum de figurinhas. | — |
| Juice | 8 | Pódio entra em ordem, carta inclina e reflete (pelo código). | Ao filtrar, cartas reorganizam com 200 ms; virar a página desliza. |
| Hierarquia | 8 | Pódio claro; com todos em 62 o 1º não se justifica visualmente. | 1º maior que 2º e 3º. |
| Tipografia | 8 | Boa. | OVR do cartão em 24 px. |
| Profundidade | 9 | Metal, brilho e fundo do clube. | — |
| Grid | 7 | Grade de 100 cartas gera página de 7.000 px. | 24 por página, 6 colunas. |

**Top 1:** Primeira dobra com o pódio e a primeira fileira inteira de cartas.

### C22 · Comparação de atletas — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Carta contra carta e cores. | Um "VS" metálico no centro, que bate na entrada (220 ms, mola). |
| Juice | 6 | Barras aparecem prontas. | Barras crescem das pontas (480 ms); atributo vencedor pisca uma vez. |
| Hierarquia | 8 | Valores maiores destacados. | Veredito no topo ("vence em 4 de 7"). |
| Tipografia | 8 | Boa. | Valores em 24 px; o vencedor em 28 px, com salto de 1,15 em 180 ms. |
| Profundidade | 8 | Fundo nas duas cores. | Sombra sob as cartas. |
| Grid | 7 | Abre no meio da página e o botão de fechar fica no limite de 768 px. | Janela central sem rolagem. |

**Top 1:** Dar tela própria à comparação, com as cartas grandes e o vencedor de cada atributo aceso.

### C23 · Carta oficial do atleta (janela) — média 6,8

**Falta:** arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | A ficha usa outra linguagem: retrato redondo, diferente da carta do resto do site. | Mesma moldura da PlayerFoil, ampliada. |
| Juice | 6 | Abre seca. | Carta gira 90°→0 (450 ms) e reflexo atravessa. |
| Hierarquia | 8 | OVR e nome claros. | Posição e raridade abaixo do OVR; o OVR conta de 0 ao valor em 500 ms. |
| Tipografia | 7 | Atributos em 11 a 12 px. | Valores 24 px. |
| Profundidade | 8 | Gradiente de metal bom. | Holograma nas cartas raras. |
| Grid | 6 | Janela com cabeçalho repetido e rolagem. | Carta e radar lado a lado. |

**Top 1:** Carta grande com o retrato cheio, como a carta pequena; hoje é uma foto redonda numa moldura.

### C24 · Mercado — média 6,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Cartas na vitrine. | Palco de janela de transferências com as duas cores. |
| Juice | 5 | Parado. | Vitrine passa devagar; troca nova entra cruzando (700 ms). |
| Hierarquia | 6 | Botão claro; o bloco da troca é pequeno num canto. | Troca central, com data e ganho de OVR. |
| Tipografia | 8 | Boa. | Nomes da troca em 18 px e ganho de OVR em 32 px, contando em 500 ms. |
| Profundidade | 7 | Faixa de título boa; resto plano. | Vitrine sobre "balcão" iluminado. |
| Grid | 5 | Cartão de troca encostado à esquerda, vazio à direita. | Centralizar e usar a largura. |

**Top 1:** Última troca como manchete grande; hoje metade da tela é vazio e a vitrine fica cortada.

### C25 · Artilharia — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartas e metais. | Bola e chuteira de ouro como troféus de cada aba; giram 1 vez ao trocar (450 ms). |
| Juice | 8 | Pódio entra 3º, 2º, 1º. | Gols contam (500 ms) após a carta. |
| Hierarquia | 8 | Líder maior; botões de topo e abas são dois níveis parecidos. | Abas de topo como título. |
| Tipografia | 7 | Coluna de assistências em 12 px apagada. | 14 px. |
| Profundidade | 8 | Bom no pódio; lista com fios coloridos que parecem sublinhado. | Barra de gols atrás da linha, não embaixo. |
| Grid | 7 | Quatro faixas antes do pódio. | Uma barra de filtros. |

**Top 1:** Trocar o pódio de três caixas por um pódio de alturas diferentes.

### C26 · Elencos: clubes e campinho — média 6,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Campo com cartas legíveis. | Estádio do clube atrás do campo, com refletores acendendo em 500 ms. |
| Juice | 5 | Parado. | Cartas entram por setor (40 ms). |
| Hierarquia | 6 | Seletor, cabeçalho, envio de escudo e quatro notas antes do campo. | Escudos em fila; envio de escudo em "Editar". |
| Tipografia | 7 | Lista final miúda. | 15 px. |
| Profundidade | 7 | Caixas dentro de caixas. | Um nível. |
| Grid | 6 | Página de 1.900 px; lista repete o campo. | Lista em gaveta. |

**Top 1:** Unir com Times: é a mesma tela repetida; aqui, só consulta, com o clube em destaque.

### C27 · Impacto & Dados — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartas, líder e duelo. | Fundo de "sala de análise" com linhas de campo que se desenham em 800 ms. |
| Juice | 7 | Entrada em cascata; radar e barras sem destaque. | Radar se desenha (600 ms). |
| Hierarquia | 8 | Líder claro. | Os três números menores (gols, assistências, atletas) em escala menor; o líder conta primeiro. |
| Tipografia | 7 | Rótulos do radar minúsculos. | 13 px. |
| Profundidade | 8 | Cartões com cor. | Fio de luz na borda do líder, um reflexo a cada 6 s. |
| Grid | 7 | Tabela começa em 700 px; rodapé com vão. | Topo com 300 px de altura. |

**Top 1:** Radar e duelo com as cores reais dos dois clubes e a tabela logo na primeira dobra.

### C28 · Almanaque — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Placas de recorde e Bola de Ouro. | Placas com textura de metal gravado; reflexo atravessa no hover (500 ms). |
| Juice | 8 | Bola de Ouro revela uma a uma. | Placas viram em Y na entrada (400 ms). |
| Hierarquia | 7 | O placar recorde é pálido e as abas de baixo são formulário. | Recorde com escudos 96 px. |
| Tipografia | 7 | Rótulos pequenos; tabela em 11 px. | 13 px mínimo. |
| Profundidade | 8 | Metais bons. | Sombra e base de pedestal em cada placa; sobe 6 px no hover (160 ms). |
| Grid | 7 | Abas finais com vãos e barra de 0% solta. | Esconder gráficos sem dados. |

**Top 1:** Recorde de placar como placa heroica com os dois clubes nas cores.

### C29 · Imprensa — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Capa com craque, faixa de últimas e bastidores com rosto. | Cabeçalho próprio "Imprensa Tera" como logotipo. |
| Juice | 7 | Faixa corre; o resto é parado. | Cartões levantam 4 px; capa com zoom lento 1→1,04 em 8 s. |
| Hierarquia | 8 | Capa, três matérias, lista. | Manchete 30% maior que as matérias; texto da capa entra depois da carta (120 ms de atraso). |
| Tipografia | 8 | Boa; bastidores em 12 px. | 14 px. |
| Profundidade | 8 | Cores por matéria. | Textura de papel leve na capa; a carta projeta sombra e entra inclinada (320 ms). |
| Grid | 7 | Lista longa em 70% e "Próximos jogos" curto. | Bastidores em duas colunas. |

**Top 1:** Capa com cara de revista: foto/carta sangrando a borda e manchete em 48 px.

### C30 · Histórico — média 6,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Cores e rostos; muito parecido com extrato. | Faixa do vencedor mais forte. |
| Juice | 5 | Parado. | Hover abre a linha 8 px com "Rever" (160 ms). |
| Hierarquia | 7 | Placar no centro é bom; todas as linhas com o mesmo peso. | Finais e clássicos maiores. |
| Tipografia | 7 | Autor do gol em 11 px. | 13 px. |
| Profundidade | 7 | Linhas planas. | Luz do lado vencedor. |
| Grid | 8 | Lista limpa. | Fase como coluna em vez de título repetido. |

**Top 1:** Dar rosto de placar: escudos maiores e vencedor aceso.

### C31 · Hall da Fama — média 8,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Taça, campeão e dourado. | — |
| Juice | 8 | Brilho e confete. | Ranking enche em ordem (60 ms). |
| Hierarquia | 9 | Campeão, ranking, edições. | — |
| Tipografia | 8 | Forte; medalhas em emoji destoam. | Medalhas desenhadas. |
| Profundidade | 8 | Destaque ótimo; edições são caixas iguais. | Cor do campeão em cada placa. |
| Grid | 8 | Edição nova fica muito mais alta que as outras. | Altura igual, campanha em janela. |

**Top 1:** Edições como flâmulas ou placas com taça, em três colunas.

### C32 · Liga: tabela — média 6,5

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Marca Liga e escudos; o resto é igual à Copa. | Cor própria por série (A ouro, B prata, C bronze, D verde). |
| Juice | 5 | Simular rodada troca os números de uma vez. | Linhas reordenam com FLIP 600 ms; setas pulsam uma vez. |
| Hierarquia | 7 | Palco ocupa a primeira dobra; a tabela fica do 3º lugar para baixo escondida. | Palco em faixa de 180 px na Liga. |
| Tipografia | 7 | Números em 12 a 13 px. | Pontos 20 px. |
| Profundidade | 6 | Tabela lisa. | Líder com faixa do clube. |
| Grid | 7 | Seis gavetas iguais empilhadas depois. | Juntar em abas. |

**Top 1:** Tabela com faixas de zona, líder em destaque e linhas que sobem e descem ao simular a rodada.

### C33 · Liga: rodadas e notas — média 5,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Escudos e nomes dos clubes certos; os jogos seguem como grade de botões. | Cartão de jogo com as cores dos dois e o placar. |
| Juice | 3 | Parado. | Trocar rodada desliza os jogos (220 ms). |
| Hierarquia | 6 | O palco repete em todas as abas e empurra o conteúdo. | Sem palco em Notas. |
| Tipografia | 6 | Nomes pequenos. | 15 px. |
| Profundidade | 5 | Caixas chapadas. | Cartão de jogo com cores e placar. |
| Grid | 7 | Grade regular, última linha incompleta. | 5 colunas para 10 jogos. |

**Top 1:** Cartões de jogo com placar no lugar da grade de botões, e Notas sem o palco em cima.

### C34 · Organização — média 4,8

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 4 | Painel administrativo verde. | Selo da federação e cor própria. |
| Juice | 3 | Parado. | Contagem 0/13 como anel que enche (600 ms). |
| Hierarquia | 6 | Três números claros; botões de aba parecem ações. | Abas com sublinhado. |
| Tipografia | 6 | Textos de 11 a 12 px. | 14 px. |
| Profundidade | 4 | Caixas em caixas. | Um nível, fios. |
| Grid | 6 | 13 linhas de bloquear em duas colunas densas. | Grade de escudos com estado. |

**Top 1:** Painel de comando: três estados grandes no topo e as ações em seções com nome.

### C35 · Configurações (janela) — média 5,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Janela técnica. | Ícones próprios por seção. |
| Juice | 5 | Só as chaves animam. | Aba desliza (220 ms). |
| Hierarquia | 6 | Armazenamento em cima; o que a pessoa ajusta fica no meio. | "Aparência" primeiro. |
| Tipografia | 6 | Muito texto miúdo. | 14 px. |
| Profundidade | 5 | Caixas aninhadas. | Fios. |
| Grid | 5 | Coluna estreita com rolagem. | 640 px sem rolagem. |

**Top 1:** Separar em três abas curtas e tirar a rolagem.

### C36 · Estúdio da TV (janela) — média 5,0

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Janela de configuração. | Cor magenta da Tera TV e logo. |
| Juice | 4 | Criar a transmissão não tem momento. | Selo "NO AR" acende com flash (300 ms) e pulsa 1,6 s. |
| Hierarquia | 5 | Estado, conexão e explicações antes do link. | Link primeiro. |
| Tipografia | 5 | Parágrafos em 12 px. | Uma frase por bloco, 15 px. |
| Profundidade | 5 | Caixa em caixa. | Um nível. |
| Grid | 6 | Ok, denso. | 24 px entre blocos. |

**Top 1:** Painel "NO AR": selo pulsando, quantos assistem em número grande, link e copiar no topo.

### C37 · Telas vazias (Histórico, Almanaque, Impacto, Imprensa, Artilharia) — média 5,8

**Falta:** arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Cinco cópias com um ícone. | Mascote ou carta em silhueta com cena própria. |
| Juice | 3 | Paradas. | Ilustração respira (4 s) e botão tem brilho na entrada. |
| Hierarquia | 8 | Uma frase e um botão. | Ilustração apontando para o botão; botão pulsa uma vez após 1 s. |
| Tipografia | 8 | Boa; texto de apoio em 12 px. | 15 px. |
| Profundidade | 5 | Retângulo com gradiente. | Cena em duas camadas. |
| Grid | 6 | Metade inferior vazia. | Centralizar na altura. |

**Top 1:** Uma ilustração de personagem por tela, no lugar do ícone.


## TeraClub

### K1 · Acesso dos presidentes — média 8,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Túnel e gramado. | Os 13 escudos no arco do túnel. |
| Juice | 6 | Entrar não tem transição. | Escudo escolhido voa ao centro (420 ms) e a tela abre. |
| Hierarquia | 9 | Direto. | — |
| Tipografia | 8 | Boa. | Rótulos em 15 px e sigla em caixa alta automática; campo ganha borda da cor do clube em 200 ms. |
| Profundidade | 8 | Boa. | A cor do cartão segue o clube. |
| Grid | 9 | Centrado. | — |

**Top 1:** Escolher o clube clicando no escudo, em vez de digitar a sigla.

### K2 · Meu clube — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Capa com estádio, cor, carta do craque, onze e troféus. | — |
| Juice | 7 | Cascata de entrada; troféus e campo parados. | Troféus acendem em sequência (80 ms); cartas entram do goleiro ao ataque. |
| Hierarquia | 8 | Capa, onze e troféus em ordem; o botão de confirmar saiu de cima do conteúdo, mas fica longe do onze. | Barra fixa inferior com estado e botão. |
| Tipografia | 7 | Dados da capa e nomes nas cartas em 11 a 12 px. | 13 px mínimo. |
| Profundidade | 8 | Bom. | Sala de troféus com prateleira. |
| Grid | 7 | Coluna direita curta e vazia embaixo. | Campanha e próximo jogo preenchendo a altura. |

**Top 1:** Cartas e troféus com entrada própria: hoje a tela é bonita e parada.

### K3 · Editar clube — média 6,2

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Formulário; seletor de cor do navegador. | Amostras de cor grandes e prévia do uniforme. |
| Juice | 4 | Sem reação. | Capa muda de cor em 300 ms. |
| Hierarquia | 7 | Nada cobre o formulário; "Salvar" e "Confirmar escalação" não se distinguem pelo lugar. | Salvar dentro do formulário, confirmar na barra inferior. |
| Tipografia | 7 | Ok. | Rótulos em 15 px e aviso do que cada cor afeta. |
| Profundidade | 6 | Caixas lisas. | Painel lateral sobre a capa. |
| Grid | 7 | Formulário abre e empurra o campo. | Gaveta lateral. |

**Top 1:** Prévia ao vivo da capa enquanto troca cores e nome.

### K4 · Minha escalação — média 6,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartas e gramado. | Emblema d'água e cor do clube na moldura do campo; acende em 400 ms ao confirmar. |
| Juice | 7 | Troca por toque ou arraste; impacto não visto. | Carta inclina ao arrastar, vaga alvo acende e encaixa com mola (260 ms). |
| Hierarquia | 7 | O botão saiu de cima de "Posição em campo"; a ficha é mais alta que a tela. | Ficha com rolagem própria e campo fixo. |
| Tipografia | 6 | Nomes com 12 px, mas os de duas linhas cobrem a faixa de OVR e posição (defeito novo, causado pelo conserto 12). | Campo maior e nome numa linha, com o sobrenome; nunca sobre o OVR. |
| Profundidade | 7 | Painel direito cinza. | Cor do clube atrás da carta ativa. |
| Grid | 6 | Campo estreito (280 px) com sobra em volta. | Campo de 520 px. |

**Top 1:** Aumentar o campo para o nome não cobrir o OVR.

### K5 · Enquadrar foto — média 7,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Quadrado genérico. | Recorte com a moldura PlayerFoil. |
| Juice | 5 | Só o zoom. | "Usar esta foto": carta monta e brilha (400 ms). |
| Hierarquia | 9 | Imagem, zoom, dois botões. | — |
| Tipografia | 8 | Boa. | Uma frase só, em 15 px; o zoom mostra o valor ao arrastar. |
| Profundidade | 6 | Janela lisa. | Moldura com metal. |
| Grid | 8 | Compacta. | Prévia maior (360 px). |

**Top 1:** Mostrar a foto já dentro da moldura da carta.

### K6 · Tática — média 6,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Dois campos com rostos; topo parece formulário. | Ícone e cor por eixo. |
| Juice | 5 | Com "Auto" nada se mexe. | Rostos deslizam ao trocar formação (420 ms); linha de pressão sobe. |
| Hierarquia | 8 | Estratégia, comparação e notas por setor em ordem, sem botão por cima. | Barra inferior com estado e botão. |
| Tipografia | 6 | Posições e legendas em 10 a 11 px. | 13 px. |
| Profundidade | 7 | Campos com moldura boa. | Gramado com luz e sombra sob os rostos; área de pressão pinta em 420 ms. |
| Grid | 8 | Bem dividido. | Estratégia na mesma largura dos campos, sem a sobra à direita. |

**Top 1:** Barras de Risco, Amplitude e Pressão ligadas e o campo reagindo; hoje vêm apagadas.

### K7 · Importar por IA — média 7,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Três passos e três cartas-ícone. | Cartas em silhueta com moldura real. |
| Juice | 6 | No estado visto, parado (leitura indisponível no teste). | Borda tracejada corre; cartas em leque abrem no arraste (240 ms). |
| Hierarquia | 7 | Aviso amarelo de erro compete com o passo 1. | Estado indisponível dentro da própria área. |
| Tipografia | 7 | Rodapé em 11 px. | 13 px. |
| Profundidade | 7 | Painel plano. | Área com luz de scanner. |
| Grid | 8 | Claro. | Área de soltar ocupando a altura livre; cota numa linha. |

**Top 1:** Dar protagonismo à área de soltar e mostrar um exemplo de print.

### K8 · Central de trocas — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Cores dos dois lados, cartas e "+5 de OVR". | — |
| Juice | 7 | Escolha troca a carta sem voo. | Carta voa da grade até a mesa (380 ms, mola); "+5" conta e pulsa. |
| Hierarquia | 8 | Mesa clara; sem escolher, "Enviar proposta" parece ativo. | Desativar até ter duas cartas. |
| Tipografia | 6 | Cartas das grades com 10 a 11 px; datas miúdas. | Carta 20% maior. |
| Profundidade | 8 | Mesa com boa luz. | Reflexo de piso sob as duas cartas; a seta gira 180° ao montar (380 ms). |
| Grid | 8 | Duas grades simétricas. | Atributos do "chegando" ao lado, não abaixo. |

**Top 1:** Mesa de troca fixa no topo enquanto se rola os elencos.

### K9 · Aceite da troca e aviso de operação — média 6,2

**Falta:** motion.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Aviso pequeno e neutro, sem as cores nem os rostos da troca. | Aviso com os dois rostos e a cor de cada clube. |
| Juice | 4 | Nos quadros, "Processando…" vira "Operação registrada." e a lista troca de texto. Nada comemora. | Ao aceitar: cartas cruzam na mesa (700 ms, mola), impacto e escudo novo carimbando. |
| Hierarquia | 6 | O aviso é curto, mas aparece sobre cartas ou histórico; o contador diz "Todas · 0" com uma troca aceita listada. | Aviso no rodapé; contador com rótulo "Pendentes". |
| Tipografia | 8 | Legível, numa linha. | "Troca feita" em 18 px e os nomes em 14 px. |
| Profundidade | 6 | Caixa com borda e sombra curta. | Borda na cor do clube que recebe. |
| Grid | 7 | Não quebra mais o layout; a posição muda conforme a rolagem. | Rodapé central fixo, 560 px. |

**Top 1:** Encenar o aceite: cartas cruzando e o escudo novo carimbando.

### K10 · Competições — média 7,2

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Galeria de taças com destaque dos seus títulos. | Taça grande no destaque da edição, com brilho a cada 5 s. |
| Juice | 5 | Parada. | Seus títulos brilham em sequência. |
| Hierarquia | 8 | "Seu próximo jogo" em destaque (a captura anterior era de outro momento da Copa; o código não mudou). | Contagem de confirmados e botão "ver escalação". |
| Tipografia | 7 | Legendas em 11 px. | 13 px. |
| Profundidade | 8 | Cartões com cor. | Os títulos do seu clube em relevo dourado; sobem 6 px no hover. |
| Grid | 7 | Sexta edição sozinha na segunda linha. | Linha do tempo horizontal. |

**Top 1:** Edição atual com o próximo jogo e a chave do seu clube.


## Tera TV

### V1 · Entrada da Tera TV — média 7,3

**Falta:** arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | "Dia de jogo.", campo em linhas e duas cartas inteiras; a arte ainda é pequena para a tela. | Três cartas grandes ou o confronto do dia. |
| Juice | 6 | Flutuação discreta. | Linhas do campo se desenham (900 ms); cartas em leque. |
| Hierarquia | 8 | Título e formulário claros; o link preenchido ocupa lugar nobre. | Recolher o link quando veio no convite. |
| Tipografia | 8 | Ótimo título; aviso técnico em 12 px. | Modo direto em "Opções". |
| Profundidade | 7 | Bom cartão. | Refletores em duas camadas. |
| Grid | 7 | A 1366 a página rola e a direita tem vão. | Cartão de 640 px de altura. |

**Top 1:** Trocar as duas cartas pelo confronto do dia.

### V2 · Espera e "a seguir" — média 5,5

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Título bonito; confronto é uma linha pequena. | Versus nas cores com estádio. |
| Juice | 4 | Quase parado. | Escudos entram dos lados (420 ms, mola) e o "×" pulsa. |
| Hierarquia | 6 | "Ver chaveamento" é o único destaque. | Confronto como herói; cotações abaixo. |
| Tipografia | 7 | Boa. | Nomes 40 px. |
| Profundidade | 5 | Painel liso. | Estádio em camadas. |
| Grid | 5 | Metade de baixo vazia. | Usar a altura. |

**Top 1:** Pré-jogo de verdade: escudos de 160 px, cartas dos craques e contagem.

### V3 · Antes do jogo (apresentação na TV) — média 6,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Placar de TV e campo com cartas. | Arte do estádio do mandante atrás do campo; refletores acendem em 600 ms. |
| Juice | 7 | Entrada por setor. | Cartas com mola (80 ms); câmera aproxima o setor. |
| Hierarquia | 6 | Só escudo e rótulo à esquerda; campo cortado em 768 px. | Campo inteiro e carta destaque. |
| Tipografia | 6 | Nomes nas cartas minúsculos; contexto em caixa alta espaçada. | 13 px. |
| Profundidade | 6 | Fundo azul liso à esquerda. | Holofote. |
| Grid | 5 | O campo começa em 340 px e sai da tela. | Altura calc(100vh - 260px). |

**Top 1:** Uma cena só na altura da janela: campo ao lado e carta do atleta apresentado grande.

### V4 · Durante o jogo na TV — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Placar de transmissão, faixa de posse, torcida. | — |
| Juice | 8 | Lances entram, replay com selo. | Posse se move com 600 ms. |
| Hierarquia | 7 | Sem o mini placar; abas, contexto, placar e posse ainda gastam muita altura antes do campo. | Abas no cabeçalho; posse dentro do placar. |
| Tipografia | 7 | Placar ótimo; lances em 13 px para quem assiste de longe. | 16 px no atual. |
| Profundidade | 8 | Boa. | Painel de lances com faixa do clube no lance de gol, entrando em 220 ms. |
| Grid | 7 | Campo inteiro em 768 px; os controles ficam abaixo da dobra. | Modo cinema com controles sobre o campo. |

**Top 1:** Dar ao campo a altura que o topo gasta.

*Correção: a nota anterior (7,0) partia de uma captura feita durante o zoom do gol. As médias da Tera TV e do site mudam menos de 0,1 e não foram recalculadas.*

### V5 · Gol na TV — média 9,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 10 | Mesma carta e frase da Copa. | — |
| Juice | 9 | Corte, letras e replay. | — |
| Hierarquia | 9 | A carta toma o campo inteiro, visível em 768 px. | — |
| Tipografia | 9 | Ótima. | — |
| Profundidade | 9 | Camadas e luz. | — |
| Grid | 8 | Preso ao quadro do campo. | Centralizar na janela. |

**Top 1:** Gol ocupando a janela toda por 2,5 s, não só o quadro do campo.

### V6 · Chat da torcida — média 7,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartões de gol no meio da conversa. | Escudo do time de cada pessoa ao lado do nick; entra com a mensagem. |
| Juice | 7 | Gol entra como cartão. | Mensagem sobe 8 px (180 ms); reação sobe e some como balão (900 ms). |
| Hierarquia | 8 | O campo do topo agora diz "Buscar no chat"; o de escrever fica claro embaixo. | Busca atrás de um ícone. |
| Tipografia | 8 | Texto do filtro inteiro; rodapé em caixa alta espaçada. | Sem espaçamento, 13 px. |
| Profundidade | 7 | Painel liso. | Fundo com cachecol ou faixa de torcida discreta; cartão de gol com sombra e salto (260 ms). |
| Grid | 6 | Os destaques de Jogadores não se sobrepõem mais; com o chat aberto o chaveamento fica cortado ("Grande fina") e com nomes de poucas letras. | Painel sobreposto ou chave que encolhe. |

**Top 1:** Abrir o chat sem cortar o chaveamento.

### V7 · Fim de jogo na TV — média 6,5

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Placar sobre o campo e vencedor. | Cor do vencedor toma o fundo, da lateral dele, em 500 ms. |
| Juice | 6 | Aparece pronto. | Placar conta, carta do craque vira, perdedor apaga (400 ms). |
| Hierarquia | 6 | O placar aparece duas vezes e o craque fica no fim da página. | Craque ao lado do placar. |
| Tipografia | 8 | Forte. | Placar em 120 px na cena única; "Vitória" em 32 px. |
| Profundidade | 6 | Craque é um quadro de texto sem carta. | Carta oficial. |
| Grid | 5 | Campo, escalações, "a seguir" e craque empilhados em 1.600 px. | Duas colunas. |

**Top 1:** Uma cena de encerramento só: placar, craque com carta e próximo jogo, sem repetir.

### V8 · Festa do campeão na TV — média 6,2

**Falta:** redesenho e arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Taça, escudo e nome do clube; premiados só em texto. | Cartas dos premiados. |
| Juice | 6 | Pouco visível. | Mesma sequência pedida na Copa, com confete. |
| Hierarquia | 6 | Abaixo da festa continua o jogo inteiro. | Festa em tela cheia; jogo em "Ver a final". |
| Tipografia | 7 | "CAMPEÃO" forte; premiados miúdos. | Nome 28 px. |
| Profundidade | 6 | Painel roxo liso. | Raios e torcida. |
| Grid | 5 | Página longa com dois placares. | Uma dobra. |

**Top 1:** Cartas dos premiados no lugar do texto e tela só da festa.

### V9 · Chaveamento — média 7,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Taça e linhas. | Fundo de "noite de final" atrás da casa da final; a luz sobe em 600 ms. |
| Juice | 7 | Linhas e próximo jogo. | Seguir clube: caminho se desenha (600 ms). |
| Hierarquia | 8 | Final destacada. | Final com o dobro da altura das outras casas e os dois escudos; pulsa quando definida. |
| Tipografia | 6 | Nomes cortados em 7 letras e "A definir" quase invisível. | Sigla e escudo; contraste 4,5:1. |
| Profundidade | 7 | Casas apagadas. | Casas com faixa do clube e sombra; levantam 4 px no hover (140 ms). |
| Grid | 8 | A chave cabe na tela. | Crescer em 1920. |

**Top 1:** Acender o caminho do clube escolhido e aumentar as casas em 1920.

### V10 · Estatísticas — média 7,2

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cores dos clubes em tudo. | Escudos no topo de cada coluna; entram dos lados em 320 ms. |
| Juice | 7 | Barras crescem. | Números contam e o lado vencedor acende. |
| Hierarquia | 8 | Cinco cartões no topo. | Posse como o número herói, maior que os outros quatro. |
| Tipografia | 7 | Tabela por tempo e legendas em 11 a 12 px. | 13 px. |
| Profundidade | 7 | Caixas em caixas. | Um painel só, dividido por linhas; mapas sem moldura, pintando em 480 ms. |
| Grid | 6 | 1.900 px de altura; ocupação por jogador sobra no fim. | Ocupação numa aba. |

**Top 1:** Cinco números na primeira dobra ao lado do mapa.

### V11 · Jogadores da partida — média 8,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Cartas, cores e nota em cor. | — |
| Juice | 7 | Destaques entram em ordem. | Nota conta (500 ms). |
| Hierarquia | 8 | Craque maior; lados comparáveis. | Craque em altura maior que as tabelas; entra primeiro (320 ms) e os outros 120 ms depois. |
| Tipografia | 8 | Nomes e notas sem sobreposição, mesmo com o chat; nomes nas cartas pequenos. | Carta 20% maior. |
| Profundidade | 8 | Boa. | Brilho metálico no craque, um reflexo a cada 6 s. |
| Grid | 8 | Craque em faixa e dois destaques iguais. | Altura fixa nos destaques. |

**Top 1:** Carta maior no craque, com entrada própria.

### V12 · Súmulas — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Miniplacares, placar e craque. | Cabeçalho de estádio atrás do placar; troca de jogo desliza em 260 ms. |
| Juice | 6 | Parada. | Linha se desenha e rostos caem no minuto (80 ms cada). |
| Hierarquia | 8 | Ordem certa. | Placar maior que o craque; o craque entra 150 ms depois. |
| Tipografia | 7 | Minutos na linha minúsculos. | 14 px. |
| Profundidade | 8 | Boa. | Linha do tempo com marcos em relevo e sombra nos rostos. |
| Grid | 8 | Coluna clara. | Placar e craque lado a lado em 1366, estatísticas abaixo. |

**Top 1:** Linha do tempo grande, com minuto e nome, como narrativa do jogo.

### V13 · Artilharia — média 7,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Carta do líder. | Chuteira de ouro e passe de ouro no topo de cada coluna; brilham na entrada (500 ms). |
| Juice | 6 | Entrada apenas. | Número conta. |
| Hierarquia | 7 | Empatados viram tira cinza apagada, como item desativado. | Empate: cartas lado a lado. |
| Tipografia | 8 | Número grande dourado. | Nomes em 24 px e gols em 56 px, contando em 500 ms. |
| Profundidade | 7 | Tira cinza chapada. | Cor do clube. |
| Grid | 8 | Duas colunas iguais. | Pódio 2º-1º-3º em cada coluna, com alturas diferentes. |

**Top 1:** Pódio dos três em vez de um líder e tiras cinzas.

### V14 · Apostas — média 7,2

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Moeda dourada e bilhete picotado. | Escudos maiores, cara de casa de apostas do jogo. |
| Juice | 6 | Seleção acende; confirmar mostra só "Aposta registrada.". | Cotação voa ao bilhete (350 ms), carimbo (220 ms), saldo desce contando. |
| Hierarquia | 8 | Jogos e bilhete lado a lado. | Bilhete fixo ao rolar; o total possível em 32 px e salta ao mudar (180 ms). |
| Tipografia | 7 | Regras e detalhes em 11 px. | 13 px. |
| Profundidade | 7 | Lista lisa. | Jogo ao vivo com faixa do clube. |
| Grid | 8 | Bem alinhado. | Ranking ao lado dos bilhetes. |

**Top 1:** Dar emoção ao bilhete: cotação que entra voando, moedas e carimbo "Registrada".

## Coesão do site inteiro

Os três sites já parecem da mesma família: mesmo azul noturno, mesma letra, cartas de jogador e cores dos clubes (`tv/public/neo.css` veste os três). O que ainda separa:

| Ponto | Hoje | Padrão proposto |
|---|---|---|
| Três níveis de acabamento | Telas "de show" (gol, Campeonato, Hall), telas "de dados" planas e telas "de formulário" (Times, Organização, Criar campeonato, Configurações). | Todo formulário vira peça de jogo: carta, campo, ficha ou chave. |
| Campo | Cada tela tem um campo diferente (Times, Elencos, Tática, Ao Vivo, TV). | Um campo só, com a mesma perspectiva, marcador e tamanho de nome. |
| Placar | Formatos diferentes na Copa, na TV, na Súmula e nas listas. | Um componente de placar em três tamanhos. |
| Cor de competição | Copa e Liga quase iguais. | Cor própria para cada uma na marca, linha e troféu. |
| Cerimônia | Gol é grande; campeão é uma janela de uns 540 px com rolagem. | Campeão em tela cheia, mais forte que o gol. |
| Janelas | Tamanhos, cabeçalhos e entradas variados. | Três tamanhos, mesma entrada (fundo 140 ms, painel 220 ms, E). |
| Vazio e espera | Texto e ícone em caixa. | Uma ilustração própria por situação, com a próxima ação. |
| Movimento | Entrada bem cuidada, resposta fraca. | Kit único: hover de carta, número que conta, linha que reordena, troca de aba, comemoração. |

**Sem poluir:** o que falta é reação ao que acontece, não mais brilho parado.

### Médias por área e do site

| Área | Telas | Identidade | Juice | Hierarquia | Tipografia | Profundidade | Grid | Média |
|---|---|---|---|---|---|---|---|---|
| Copa e Liga | 37 | 7,1 | 5,8 | 7,2 | 7,2 | 6,9 | 6,8 | **6,8** |
| TeraClub | 10 | 7,4 | 5,6 | 7,7 | 7,0 | 7,1 | 7,5 | **7,0** |
| Tera TV | 14 | 8,0 | 6,6 | 7,4 | 7,4 | 7,0 | 6,7 | **7,2** |
| **Site** | 61 | 7,4 | 6,0 | 7,3 | 7,2 | 7,0 | 6,9 | **6,9** |

## Antes e depois

"Antes" é a avaliação feita antes dos consertos; "agora", esta. O "antes" já inclui a correção de V4, por isso a Tera TV aparece com 7,1 (o publicado era 7,0).

| Área | Antes | Agora |
|---|---|---|
| Copa e Liga | 6,7 | 6,8 |
| TeraClub | 6,8 | 7,0 |
| Tera TV | 7,1 | 7,2 |
| **Site** | 6,8 | 6,9 |

| Tela | Antes | Agora | Diferença |
|---|---|---|---|
| C1 · Acesso da organização | 8,0 | 8,0 | 0,0 |
| C2 · Cabeçalho e menus | 7,5 | 7,5 | 0,0 |
| C3 · Janela "Ir para" (Ctrl K) | 2,8 | 6,7 | +3,9 |
| C4 · Campeonato antes de criar a edição | 6,5 | 6,7 | +0,2 |
| C5 · Criar campeonato (clubes e sorteio) | 6,2 | 6,2 | 0,0 |
| C6 · Campeonato em andamento (palco e chave) | 8,3 | 8,3 | 0,0 |
| C7 · Raio-X, titulares e retrospecto (abas do palco) | 7,3 | 7,3 | 0,0 |
| C8 · Festa do campeão | 7,3 | 7,3 | 0,0 |
| C9 · Amistoso | 7,7 | 7,7 | 0,0 |
| C10 · Escolher clube (janela) | 7,7 | 7,7 | 0,0 |
| C11 · Ao Vivo sem partida | 5,8 | 5,8 | 0,0 |
| C12 · Ao Vivo antes do jogo (apresentação dos times) | 6,2 | 6,2 | 0,0 |
| C13 · Ao Vivo durante o jogo | 7,3 | 7,7 | +0,4 |
| C14 · Momento do gol | 9,0 | 9,0 | 0,0 |
| C15 · Fim de jogo (placar e Lances) | 7,7 | 7,8 | +0,1 |
| C16 · Fim de jogo: Estatísticas e Replay | 5,2 | 5,3 | +0,1 |
| C17 · Janela Súmula | 6,8 | 7,0 | +0,2 |
| C18 · Times: Identidade | 6,7 | 7,0 | +0,3 |
| C19 · Times: Tática | 5,3 | 5,3 | 0,0 |
| C20 · Times: Elenco (tabela de edição) | 4,3 | 4,3 | 0,0 |
| C21 · Jogadores | 8,2 | 8,2 | 0,0 |
| C22 · Comparação de atletas | 7,5 | 7,5 | 0,0 |
| C23 · Carta oficial do atleta (janela) | 6,8 | 6,8 | 0,0 |
| C24 · Mercado | 6,3 | 6,3 | 0,0 |
| C25 · Artilharia | 7,7 | 7,7 | 0,0 |
| C26 · Elencos: clubes e campinho | 6,5 | 6,5 | 0,0 |
| C27 · Impacto & Dados | 7,5 | 7,5 | 0,0 |
| C28 · Almanaque | 7,5 | 7,5 | 0,0 |
| C29 · Imprensa | 7,7 | 7,7 | 0,0 |
| C30 · Histórico | 6,8 | 6,8 | 0,0 |
| C31 · Hall da Fama | 8,3 | 8,3 | 0,0 |
| C32 · Liga: tabela | 6,5 | 6,5 | 0,0 |
| C33 · Liga: rodadas e notas | 5,3 | 5,5 | +0,2 |
| C34 · Organização | 4,8 | 4,8 | 0,0 |
| C35 · Configurações (janela) | 5,3 | 5,3 | 0,0 |
| C36 · Estúdio da TV (janela) | 5,0 | 5,0 | 0,0 |
| C37 · Telas vazias (Histórico, Almanaque, Impacto, Imprensa, Artilharia) | 5,8 | 5,8 | 0,0 |
| K1 · Acesso dos presidentes | 8,0 | 8,0 | 0,0 |
| K2 · Meu clube | 7,5 | 7,7 | +0,2 |
| K3 · Editar clube | 6,0 | 6,2 | +0,2 |
| K4 · Minha escalação | 6,5 | 6,8 | +0,3 |
| K5 · Enquadrar foto | 7,0 | 7,0 | 0,0 |
| K6 · Tática | 6,7 | 6,8 | +0,1 |
| K7 · Importar por IA | 7,0 | 7,0 | 0,0 |
| K8 · Central de trocas | 7,7 | 7,7 | 0,0 |
| K9 · Aceite da troca e aviso de operação | 4,2 | 6,2 | +2,0 |
| K10 · Competições | 7,0 | 7,2 | +0,2 |
| V1 · Entrada da Tera TV | 7,2 | 7,3 | +0,1 |
| V2 · Espera e "a seguir" | 5,5 | 5,5 | 0,0 |
| V3 · Antes do jogo (apresentação na TV) | 6,3 | 6,3 | 0,0 |
| V4 · Durante o jogo na TV | 7,3 | 7,7 | +0,4 |
| V5 · Gol na TV | 8,8 | 9,0 | +0,2 |
| V6 · Chat da torcida | 6,8 | 7,3 | +0,5 |
| V7 · Fim de jogo na TV | 6,5 | 6,5 | 0,0 |
| V8 · Festa do campeão na TV | 6,2 | 6,2 | 0,0 |
| V9 · Chaveamento | 7,3 | 7,3 | 0,0 |
| V10 · Estatísticas | 7,2 | 7,2 | 0,0 |
| V11 · Jogadores da partida | 7,7 | 8,0 | +0,3 |
| V12 · Súmulas | 7,5 | 7,5 | 0,0 |
| V13 · Artilharia | 7,3 | 7,3 | 0,0 |
| V14 · Apostas | 7,2 | 7,2 | 0,0 |

Uma rodada mais antiga, de 32 telas e com critério menos rigoroso, tinha dado 7,4 ao site. Ela está no histórico abaixo e não se compara direto com estas.

## O que fazer primeiro

1. **Contador da Central de trocas:** "Todas · 0" conta só as pendentes. Ajuste pequeno.
2. **Kit de motion compartilhado:** hover de carta, número contando, linha que reordena, aceite de troca, avanço na chave. É o que mais sobe o pilar mais fraco.
3. **Campeão em tela cheia** (Copa e TV): taça, elenco em cartas, confete. Precisa de arte nova.
4. **Times (Elenco e Tática) e Organização:** redesenho. Estão entre as notas mais baixas.
5. **Estúdio da TV, Configurações e Fim de jogo (Estatísticas e Replay):** redesenho ou estilo, conforme cada seção.
6. **Arte própria:** emblema da Copa e da Liga, estádio, taça e ilustrações de vazio e espera.
7. **Leitura e telas largas:** mínimo de 12 px na tela e layout que cresce em 1920.

## O que não consegui ver

- Leitura real do Gemini (aparece "Leitura indisponível" no teste), a conferência dos jogadores lidos e a melhoria por IA dentro desse fluxo nesta rodada.
- Áudio, narração e som de torcida.
- Disputa de pênaltis ao vivo, expulsão e lesão. O cartão amarelo só vi no chat da TV; "Aura ativada" vi no campo.
- Tela própria de intervalo: capturei o 44:58 e o 45+ e nenhuma apareceu.
- A carta de gol foi capturada num amistoso, não no jogo da Copa desta leva.
- Conexão direta entre redes (WebRTC) e fluidez em placa de vídeo real.
- Hover, inclinação das cartas, deslize das abas e varredura de entrada: julgados só pelo código.
- Telas de carregamento e a janela de reiniciar.
- Fim de temporada da Liga, acesso e rebaixamento e tabelas das séries A a C.
- Outros navegadores, outras larguras e a versão publicada no Render.

---

## Histórico: avaliação anterior

## Reavaliação de direção de arte, depois de levar as telas rumo ao 9

Capturas novas do branch `claude/brave-mayer-caxnrj`, com dados de teste, em 1366 px (parte também em 1920 px). Quem implementou também avaliou, então leia as notas com essa ressalva. O movimento foi julgado pelas capturas e pelo código, sem vídeo.

**Nenhuma tela chegou a 9.** Ajustes de estilo por cima do layout atual renderam cerca de meio ponto. Passar de 8,5 pede redesenho das telas e arte própria (estádio, torcida, taça, ilustrações).

- **Copa e Liga:** 7,5 (antes 7,2)
- **TeraClub:** 7,1 (antes 6,7)
- **Tera TV:** 7,3 (antes 6,8)
- **Site inteiro (32 telas):** 7,4 (antes 7,0)

### Copa e Liga

| Tela | Ident. | Dinam. | Hier. | Tipo. | Prof. | Grid | Nota | Antes | O que falta para 9 |
|---|---|---|---|---|---|---|---|---|---|
| Cabeçalho e navegação | 7 | 7 | 8 | 7 | 8 | 8 | **7,5** | 7,2 | Ainda é uma faixa lisa. Falta cara de estádio e diferença entre tela e menu suspenso. |
| Campeonato | 8 | 8 | 8 | 8 | 8 | 8 | **8,0** | 7,7 | A repescagem sem times continua ocupando espaço e nomes cortam na chave. |
| Amistoso | 8 | 7 | 8 | 8 | 8 | 7 | **7,7** | 7,7 | Sem histórico entre os dois, o retrospecto fica quase vazio. |
| Ao Vivo | 8 | 7 | 7 | 8 | 6 | 6 | **7,0** | 7,2 | Falta o que mais pesa: redesenhar a tela durante o jogo. Só mudei entrada e texto. |
| Times | 8 | 7 | 8 | 8 | 7 | 8 | **7,7** | 7,0 | O campo agora cabe; fundo chapado, sem perspectiva. |
| Jogadores | 8 | 8 | 8 | 8 | 8 | 8 | **8,0** | 7,8 | Filtros fechados e grade longa sem marco entre faixas de OVR. |
| Mercado | 8 | 8 | 7 | 8 | 8 | 7 | **7,7** | 6,7 | A vitrine preencheu a tela, mas ainda sobra espaço ao lado das trocas. |
| Artilharia e Elencos | 8 | 7 | 7 | 8 | 7 | 7 | **7,3** | 7,2 | Ainda há duas fileiras de controles antes do pódio. |
| Impacto e Dados | 8 | 7 | 8 | 8 | 8 | 8 | **7,8** | 7,3 | Radar pequeno e com rótulos miúdos. |
| Almanaque | 8 | 7 | 8 | 8 | 8 | 7 | **7,7** | 7,5 | O placar recorde ganhou destaque, mas não virou uma cena. |
| Imprensa | 8 | 8 | 8 | 8 | 7 | 8 | **7,8** | 7,5 | Faltam fotos nas matérias menores. |
| Histórico | 8 | 7 | 8 | 8 | 8 | 7 | **7,7** | 7,0 | Lista longa; só as fases finais se destacam. |
| Hall da Fama | 8 | 7 | 8 | 8 | 8 | 7 | **7,7** | 7,8 | Sem cena de taça para cada edição antiga. |
| Liga Tera | 8 | 7 | 8 | 8 | 7 | 7 | **7,5** | 7,3 | A tabela continua plana abaixo do palco. |
| Organização | 7 | 6 | 6 | 7 | 7 | 6 | **6,5** | 6,5 | É um painel de administração; sobra espaço nos cartões. |
| Súmula | 8 | 7 | 7 | 8 | 7 | 7 | **7,3** | 7,2 | A linha de gols fica estranha quando um time não marcou. |
| Criar campeonato | 7 | 6 | 7 | 7 | 7 | 6 | **6,7** | 5,7 | Melhorou muito, mas o primeiro passo e os seletores são de formulário. |
| Login | 8 | 8 | 7 | 8 | 8 | 7 | **7,7** | 7,3 | Cartão simples sobre o túnel. |

### TeraClub

| Tela | Ident. | Dinam. | Hier. | Tipo. | Prof. | Grid | Nota | Antes | O que falta para 9 |
|---|---|---|---|---|---|---|---|---|---|
| Meu clube | 8 | 6 | 8 | 8 | 7 | 7 | **7,3** | 7,0 | O campo começa abaixo da primeira tela. |
| Minha escalação | 7 | 7 | 8 | 8 | 7 | 7 | **7,3** | 6,8 | Coluna de ajustes com cara de formulário. |
| Tática | 7 | 6 | 6 | 7 | 7 | 6 | **6,5** | 6,3 | Controles automáticos apagados e campo cortado em 768 px de altura. |
| Importar por IA | 7 | 6 | 6 | 7 | 6 | 6 | **6,3** | 6,0 | A abertura do pacote não foi vista: a leitura fica bloqueada no teste. |
| Central de trocas | 8 | 7 | 8 | 8 | 7 | 7 | **7,5** | 7,3 | O aviso de chegada ainda empurra a mesa para baixo. |
| Competições | 8 | 7 | 8 | 8 | 7 | 7 | **7,5** | 7,0 | O destaque do próximo jogo só aparece com a Copa em andamento e não foi visto. |

### Tera TV

| Tela | Ident. | Dinam. | Hier. | Tipo. | Prof. | Grid | Nota | Antes | O que falta para 9 |
|---|---|---|---|---|---|---|---|---|---|
| Entrada | 8 | 8 | 7 | 8 | 7 | 7 | **7,5** | 7,3 | As cartas têm arte genérica, não os clubes do dia. |
| Transmissão encerrada | 8 | 7 | 7 | 8 | 7 | 7 | **7,3** | 6,5 | Campo apagado ocupa o centro depois do apito. |
| Chaveamento | 8 | 7 | 7 | 8 | 7 | 7 | **7,3** | 7,0 | Fases sem time só ficaram apagadas, não recolhidas. |
| Estatísticas | 7 | 6 | 7 | 7 | 7 | 6 | **6,7** | 6,2 | Os três números grandes resolveram o topo; o resto são barras finas. |
| Jogadores da partida | 8 | 7 | 8 | 8 | 7 | 7 | **7,5** | 6,7 | As tabelas continuam planas. |
| Súmulas | 8 | 7 | 7 | 8 | 7 | 7 | **7,3** | 7,0 | A linha do tempo ainda é fina e os lances se perdem. |
| Artilharia | 8 | 7 | 8 | 8 | 8 | 8 | **7,8** | 7,3 | Muitos empates deixam as barras iguais. |
| Apostas | 7 | 7 | 7 | 7 | 7 | 6 | **6,8** | 6,3 | Cotações em caixas simples e bilhete vazio até escolher. |

### Próximos passos, em ordem de ganho

1. **Ao Vivo durante o jogo:** placar grande, campo como peça principal e o resto em abas.
2. **Criar campeonato e TeraClub (Tática, Escalação, Importar):** trocar os formulários por peças de jogo.
3. **Arte própria:** fundo de estádio com torcida, taça e cartas da Tera TV com os clubes do dia.
4. **Ver em movimento:** gravar as transições e conferir o que as capturas não mostram (abertura do pacote, próximo jogo em Competições, PiP em janela real).

As tabelas ainda mais antigas, com ajuste visual e motion pilar por pilar, estão no histórico do Git deste arquivo.

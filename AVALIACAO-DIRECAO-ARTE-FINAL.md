# Avaliação rigorosa de direção de arte: Copa e Liga Tera, TeraClub e Tera TV

Avaliação nova, só de crítica: nenhum código mudou. Capturas tiradas agora do branch `claude/brave-mayer-caxnrj`, com emuladores e dados de teste, em 1366 px (e 1920 px onde o layout muda), julgadas junto com o código. São 61 telas e janelas, contra 32 da rodada anterior. As notas foram fechadas antes de abrir este arquivo.

**Ressalvas:** quem avalia é o mesmo assistente que implementou rodadas anteriores. O movimento foi julgado por sequências de quadros e pelo código, sem vídeo.

## Resumo

| Área | Telas | Identidade | Juice | Hierarquia | Tipografia | Profundidade | Grid | Média |
|---|---|---|---|---|---|---|---|---|
| Copa e Liga | 37 | 7,0 | 5,8 | 6,9 | 7,1 | 6,8 | 6,6 | **6,7** |
| TeraClub | 10 | 7,3 | 5,6 | 6,9 | 6,8 | 6,8 | 7,1 | **6,8** |
| Tera TV | 14 | 7,9 | 6,6 | 7,1 | 7,2 | 7,0 | 6,4 | **7,0** |
| **Site** | 61 | 7,2 | 5,9 | 7,0 | 7,1 | 6,8 | 6,6 | **6,8** |

**Piores telas:** Janela "Ir para" (Ctrl K) (2,8); Aceite da troca e aviso de operação (4,2); Times: Elenco (tabela de edição) (4,3); Organização (4,8); Estúdio da TV (janela) (5,0); Fim de jogo: Estatísticas e Replay (5,2); Times: Tática (5,3); Liga: rodadas e notas (5,3).

**Só uma tela chegou a 9:** o momento do gol. É o padrão a repetir no resto do site: carta grande, palavra enorme, cor do clube, replay.

- **Funciona:** cartas de jogador em todo lugar, cores dos clubes, palco e chave do Campeonato, Hall da Fama, Imprensa, Jogadores, mesa de trocas.
- **Falta vida:** o pilar mais fraco do site é Dinamismo (5,9). O site entra bem (cascata e barras) e depois fica parado: poucas respostas a clique, hover e resultado.
- **Maior risco:** há defeitos visíveis que pesam mais que qualquer polimento.

### Defeitos encontrados (consertar antes de enfeitar)

| # | Defeito | Gravidade | Conserto |
|---|---|---|---|
| 1 | Janela "Ir para" (Ctrl K) abre cortada no topo (-260 px). Ela é desenhada dentro do cabeçalho, e o desfoque dele (`src/index.css:213`) a prende. | 🔴 Crítico | Desenhar a janela fora do cabeçalho. |
| 2 | Na TV ao vivo, em 1366×768, o campo passa cerca de 25 px da tela. (Corrigido: a primeira versão dizia "só a metade", mas aquela captura foi tirada durante o zoom do gol.) | 🔴 Crítico | Placar compacto e campo limitado à altura da tela. |
| 3 | Aviso de operação do TeraClub vira uma coluna alta que cobre o conteúdo (`club/style.css:196` somado a `tv/public/neo.css:1813`). | 🔴 Crítico | Anular o `top` fixo no aviso flutuante. |
| 4 | Botão flutuante "Confirmar escalação" cobre troféus, seletor de posição, campo da Tática e formulário de editar clube. | 🟡 Moderado | Reservar espaço no rodapé ou mostrar só na escalação. |
| 5 | Notas dos jogadores mostram códigos internos ("XPP", "GEN-D-17") no lugar do nome do clube. | 🟡 Moderado | Trocar pelo nome e escudo. |
| 6 | Na TV, Jogadores: com o chat aberto, a nota cai em cima do nome nas cartas de destaque. | 🟡 Moderado | Cartas em coluna abaixo de certa largura. |
| 7 | Linha do tempo de gols quebra quando um time não marcou (fim de jogo e Súmula). | 🟡 Moderado | Eixo de 0 a 90 com os dois lados sempre presentes. |
| 8 | "Reduzir animações" não para a linha do cabeçalho: o seletor com `::after` dentro de `:is()` é inválido (`tv/public/neo.css:2024`). | 🟡 Moderado | Separar os dois seletores. |
| 9 | Ao Vivo na Copa mostra dois relógios diferentes (6′ e 05:42) e o placar duas vezes; a TV também repete o placar. | 🟡 Moderado | Um relógio e um placar. |
| 10 | "Criar campeonato" quebra em duas linhas a 1366. | 🟢 Menor | `white-space: nowrap`. |
| 11 | Cartas flutuantes da entrada da TV aparecem cortadas ou tortas. | 🟢 Menor | Afastar das bordas e reduzir a rotação. |
| 12 | No campo de Times, goleiro e atacante vazam; nomes de 6 a 11 px nos campos (7 a 9 px na escalação do TeraClub). | 🟡 Moderado | Margem interna no campo e nome com pelo menos 12 px. |
| 13 | "Aguarde a sincronização da edição oficial." ficou na tela ao trocar de aba depois de simulações rápidas. Pode ser efeito do teste. | 🟢 A confirmar | Sumir sozinho ao sincronizar. |
| 14 | Proposta antiga aparece "Desatualizada" sem dizer por quê; o campo do chat corta o texto "Nome ou mensagem". | 🟢 Menor | Dizer o motivo e encurtar o texto. |

#### Estado dos defeitos (rodada de consertos)

As notas deste relatório são de **antes** dos consertos; não reavaliei as telas.

| # | Estado | Como foi conferido |
|---|---|---|
| 1, 2, 3, 4, 6, 7, 10, 11, 12 | Consertado | Captura ou medição na tela, em 1366 px |
| 5, 8, 9 | Consertado | Captura, contagem de animações e busca pelos códigos na tela |
| 13 | Consertado no código | Não reproduzi o aviso preso para confirmar |
| 14 | Consertado no código | Não gerei uma proposta vencida para ver o motivo na tela |

Também nesta rodada:

- **Cartas:** cada retrato virou um arquivo de 720×720 (`tv/public/cartas/`, 154 arquivos, 5,4 MB), ampliado por IA, sem os restos de texto dos pôsteres. As folhas antigas continuam no repositório.
- **Fotos enviadas:** as novas são salvas em 720 px. As antigas continuam como estão até reenviar.
- **Importar por IA:** os recortes do print são melhorados no próprio navegador antes de aplicar (modelo de 18 MB, baixado na primeira vez). Testado com leitura simulada; a leitura real do Gemini não roda aqui.

### Hierarquia, leitura e acessibilidade

- **O que o olho pega primeiro:** acerta no Campeonato, no gol e no Hall. Erra no Ao Vivo (dois placares), em Times (formulário antes do campo) e em Organização (tudo com o mesmo peso).
- **Leitura:** nenhuma tela teve rolagem lateral em 1366 ou 1920. O problema é texto pequeno nos campos, cartas e tabelas do TeraClub e da TV.
- **1920 px:** o conteúdo para em cerca de 1290 px, com margens largas, e a letra não cresce.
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

### C3 · Janela "Ir para" (Ctrl K) — média 2,8

**Falta:** conserto de estilo (defeito).

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 3 | Não dá para ver a janela: aparecem só "Times" e "Mercado" no topo. | Renderizar fora do cabeçalho (o desfoque dele, src/index.css:213, prende a janela). |
| Juice | 2 | Nenhum retorno visível ao abrir. | Entrada: fundo escurece em 140 ms e painel sobe 12 px em 220 ms. |
| Hierarquia | 2 | O campo de busca, que é a ação, fica fora da tela. | Busca no topo, resultado selecionado em faixa acesa. |
| Tipografia | 5 | Só dois nomes legíveis. | Nome em 16 px e atalho à direita. |
| Profundidade | 3 | Parece erro de renderização. | Painel central de 640 px com sombra e borda de luz. |
| Grid | 2 | Topo cortado em -260 px. | Janela a 12% do topo, grade de 3 colunas. |

**Top 1:** Consertar a posição: a janela abre presa ao cabeçalho e só a última linha aparece.

### C4 · Campeonato antes de criar a edição — média 6,5

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Campeão e clubes com cor própria; falta a taça e a sensação de estreia. | Taça ao centro com o campeão anterior. Motion: brilho atravessa a taça a cada 5 s. |
| Juice | 5 | Grade parada; só a cascata de entrada. | Escudos levantam 6 px com luz do clube no hover (140 ms); ao criar, escudos voam para a chave (600 ms, atraso 40 ms). |
| Hierarquia | 7 | Título e botão claros, porém distantes; o botão é pequeno. | Botão de 56 px sob o título, formato ao lado. |
| Tipografia | 7 | "Criar campeonato" quebra em duas linhas a 1366. | white-space:nowrap e 16 px; OVR em 14 px. |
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

### C13 · Ao Vivo durante o jogo — média 7,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Gramado, torcida, placar nas cores e selo Ao Vivo. | Moldura da tela na cor de quem tem a bola, transição de 600 ms. |
| Juice | 8 | Replay, rótulos e lances animados. | Lance novo entra da direita (220 ms); número de chutes dá um salto. |
| Hierarquia | 6 | Placar aparece duas vezes e há dois relógios diferentes (6′ em cima, 05:42 no radar). No gol a câmera chega a cortar jogadores. | Tirar o mini placar e o relógio do radar; um só tempo. |
| Tipografia | 7 | Placar ótimo; lance a lance e contadores miúdos. | Lance atual em 17 px. |
| Profundidade | 8 | Campo com camadas; painel direito plano. | Lance de destaque com faixa do clube. |
| Grid | 7 | A 1366 o campo ocupa 610 px de largura e o painel tem vãos; controles viram uma fileira de nove itens. | Campo 70%; velocidade num seletor; "Leitura de jogo" dentro de Números. |

**Top 1:** Um placar e um relógio só, e o campo maior com esse espaço.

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

### C15 · Fim de jogo (placar e Lances) — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Escudos grandes, vencedor aceso, craque com carta. | — |
| Juice | 7 | Placar aparece sem contagem nem festa. | Placar conta (600 ms), selo "Vitória" carimba, carta do craque vira (450 ms), perdedor perde cor em 400 ms. |
| Hierarquia | 8 | Placar, craque e próximo jogo em ordem certa. | Próximo jogo mais leve que o craque. |
| Tipografia | 8 | Excelente no topo; lances em 13 px. | Lances em 15 px. |
| Profundidade | 8 | Bom no topo, plano abaixo. | Lances de gol com faixa do clube e rosto. |
| Grid | 6 | Linha dos gols quebrada ("—" à esquerda, ponto no meio, gols à direita) e lista com rolagem dentro da página. | Duas colunas sob cada escudo, com rosto; sem rolagem interna. |

**Top 1:** Consertar a aba Lances: a linha dos gols aparece como um traço e um ponto soltos.

### C16 · Fim de jogo: Estatísticas e Replay — média 5,2

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Cores azul e rosa genéricas, não as dos clubes; a tabela mostra "XPP" no lugar do clube. Replay é um formulário. | Cores e escudos dos clubes; nome do clube na tabela. |
| Juice | 4 | Barras e listas paradas. | Barras crescem do centro (480 ms); miniaturas levantam no hover e o replay abre com corte. |
| Hierarquia | 5 | Craque repetido logo abaixo do craque; três seletores antes de ver um lance. | Tirar a repetição; lances como cartões clicáveis. |
| Tipografia | 6 | Texto de 11 a 13 px em tabelas largas. | 15 px e números em 24 px. |
| Profundidade | 5 | Blocos de estilos diferentes empilhados. | Um painel, divisões por linha. |
| Grid | 5 | Página de quase duas telas e meia; mapas soltos. | Duas colunas: números e mapas. |

**Top 1:** Refazer como resumo de transmissão: três números grandes, e o replay como fita de miniaturas do campo.

### C17 · Janela Súmula — média 6,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Placar nas cores e craque com carta. | Arte de estádio atrás do placar; aparece em 260 ms. |
| Juice | 6 | Abre seca. | Placar entra dos dois lados (260 ms); craque depois (120 ms de atraso). |
| Hierarquia | 7 | Mesma linha de gols quebrada; mapa antes dos números. | Gols sob cada time; números antes do mapa. |
| Tipografia | 7 | Mapa e gols em 11 px. | Mínimo 13 px. |
| Profundidade | 7 | Caixa dentro da janela. | Sem moldura interna. |
| Grid | 6 | Janela estreita (500 px) com tudo empilhado. | 900 px em duas colunas. |

**Top 1:** Usar o mesmo cabeçalho grande do fim de jogo e tirar a rolagem interna.

### C18 · Times: Identidade — média 6,7

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Escudos em fila, notas por setor, uniforme e estádio. | Faixa lateral e número da camisa na cor do clube; a cor troca em 300 ms ao mudar de escudo. |
| Juice | 6 | Só hover das cartas. | Troca de clube: campo sai e cartas entram em cascata (40 ms). |
| Hierarquia | 7 | Clube e setores claros; o formulário disputa com o campo. | Formulário em "Editar". |
| Tipografia | 6 | Nomes nas cartas apertados; "4-3-3 · OVR" em 11 px. | Carta 20% maior, rótulo 13 px. |
| Profundidade | 7 | Estádio é um desenho plano e gigante; camisas parecem prévia. | Estádio como fundo do campo. |
| Grid | 6 | Cartas do goleiro e do atacante saem do campo; três alturas diferentes embaixo. | Margem interna de 8% no campo; grade de duas colunas iguais. |

**Top 1:** Dividir: campo na primeira dobra e cadastro (nome, estádio, uniforme) num painel "Editar".

### C19 · Times: Tática — média 5,3

**Falta:** redesenho.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Painel de configurações; o campo usa bolinhas. | Rostos no campo, cor do clube. |
| Juice | 5 | Trocar formação muda as bolinhas sem transição visível. | Jogadores deslizam até a nova posição (420 ms); setas de pressão pulsam. |
| Hierarquia | 5 | Técnico, plano, personalidade, formação e laboratório antes do que importa. | Três controles visíveis; resto em gavetas. |
| Tipografia | 5 | Muito texto de 10 a 12 px. | Mínimo 13 px, valores 22 px. |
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
| Grid | 7 | Abre no meio da página e o botão de fechar fica cortado em 768 px. | Janela central sem rolagem. |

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

### C33 · Liga: rodadas e notas — média 5,3

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | Grade de botões; código interno no lugar do clube. | Escudo e nome. |
| Juice | 3 | Parado. | Trocar rodada desliza os jogos (220 ms). |
| Hierarquia | 6 | O palco repete em todas as abas e empurra o conteúdo. | Sem palco em Notas. |
| Tipografia | 6 | Nomes pequenos. | 15 px. |
| Profundidade | 5 | Caixas chapadas. | Cartão de jogo com cores e placar. |
| Grid | 7 | Grade regular, última linha incompleta. | 5 colunas para 10 jogos. |

**Top 1:** Mostrar o nome do clube na tabela de notas (hoje aparece "GEN-D-17").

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

### K2 · Meu clube — média 7,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Capa com estádio, cor, carta do craque, onze e troféus. | — |
| Juice | 7 | Cascata de entrada; troféus e campo parados. | Troféus acendem em sequência (80 ms); cartas entram do goleiro ao ataque. |
| Hierarquia | 7 | Capa ótima; botão flutuante cobre conteúdo. | Barra fixa inferior com estado e botão. |
| Tipografia | 7 | Dados da capa e nomes nas cartas em 11 a 12 px. | 13 px mínimo. |
| Profundidade | 8 | Bom. | Sala de troféus com prateleira. |
| Grid | 7 | Coluna direita curta e vazia embaixo. | Campanha e próximo jogo preenchendo a altura. |

**Top 1:** Prender "Confirmar escalação" numa barra própria: o botão flutua sobre os troféus e a campanha.

### K3 · Editar clube — média 6,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 6 | Formulário; seletor de cor do navegador. | Amostras de cor grandes e prévia do uniforme. |
| Juice | 4 | Sem reação. | Capa muda de cor em 300 ms. |
| Hierarquia | 6 | "Confirmar escalação" flutua no meio do formulário e parece o "Salvar". | Salvar próprio; confirmar na barra inferior. |
| Tipografia | 7 | Ok. | Rótulos em 15 px e aviso do que cada cor afeta. |
| Profundidade | 6 | Caixas lisas. | Painel lateral sobre a capa. |
| Grid | 7 | Formulário abre e empurra o campo. | Gaveta lateral. |

**Top 1:** Prévia ao vivo da capa enquanto troca cores e nome.

### K4 · Minha escalação — média 6,5

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartas e gramado. | Emblema d'água e cor do clube na moldura do campo; acende em 400 ms ao confirmar. |
| Juice | 7 | Troca por toque ou arraste; impacto não visto. | Carta inclina ao arrastar, vaga alvo acende e encaixa com mola (260 ms). |
| Hierarquia | 6 | Botão flutuante cobre "Posição em campo". | Barra inferior. |
| Tipografia | 5 | A 1366 os nomes nas cartas ficam com 7 a 9 px. | Carta 30% maior. |
| Profundidade | 7 | Painel direito cinza. | Cor do clube atrás da carta ativa. |
| Grid | 6 | Campo estreito (280 px) com sobra em volta. | Campo de 520 px. |

**Top 1:** Campo na altura da janela e ficha do atleta ao lado, sem o botão por cima.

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

### K6 · Tática — média 6,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | Dois campos com rostos; topo parece formulário. | Ícone e cor por eixo. |
| Juice | 5 | Com "Auto" nada se mexe. | Rostos deslizam ao trocar formação (420 ms); linha de pressão sobe. |
| Hierarquia | 7 | Comparação clara; botão flutuante cobre o campo da direita. | Barra inferior. |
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

### K9 · Aceite da troca e aviso de operação — média 4,2

**Falta:** conserto de estilo (defeito) e motion.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 5 | O aviso é um bloco azul cobrindo nomes e botões. | Aviso de 48 px no rodapé com os dois rostos (tirar top:5px de club/style.css:196). |
| Juice | 4 | Nos quadros capturados a lista só troca de texto; aparece depois "Chegou por troca". | Ao aceitar: cartas cruzam na mesa (700 ms), impacto e escudo novo carimba. |
| Hierarquia | 3 | O aviso cobre o que acabou de acontecer; proposta antiga vira "Desatualizada" sem dizer por quê. | Aviso fora do conteúdo; motivo escrito na linha. |
| Tipografia | 7 | Texto do aviso legível. | Duas linhas: "Troca feita" em 18 px e os nomes em 14 px; entra de baixo em 220 ms. |
| Profundidade | 3 | Parece erro. | Sombra curta, borda do clube. |
| Grid | 3 | Quebra o layout. | Rodapé central, 560 px. |

**Top 1:** Consertar o aviso, que vira uma coluna de 320 px de altura no meio da tela.

### K10 · Competições — média 7,0

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Galeria de taças com destaque dos seus títulos. | Taça grande no destaque da edição, com brilho a cada 5 s. |
| Juice | 5 | Parada. | Seus títulos brilham em sequência. |
| Hierarquia | 7 | Destaque "Copa #7" grande e vazio. | Contagem de confirmados e botão "ver escalação". |
| Tipografia | 7 | Legendas em 11 px. | 13 px. |
| Profundidade | 8 | Cartões com cor. | Os títulos do seu clube em relevo dourado; sobem 6 px no hover. |
| Grid | 7 | Sexta edição sozinha na segunda linha. | Linha do tempo horizontal. |

**Top 1:** Edição atual com o próximo jogo e a chave do seu clube.


## Tera TV

### V1 · Entrada da Tera TV — média 7,2

**Falta:** arte nova.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 7 | "Dia de jogo." e campo em linhas; as cartas cortadas parecem imagem quebrada. | Arte com três cartas inteiras ou o confronto do dia. |
| Juice | 6 | Flutuação discreta. | Linhas do campo se desenham (900 ms); cartas em leque. |
| Hierarquia | 8 | Título e formulário claros; o link preenchido ocupa lugar nobre. | Recolher o link quando veio no convite. |
| Tipografia | 8 | Ótimo título; aviso técnico em 12 px. | Modo direto em "Opções". |
| Profundidade | 7 | Bom cartão. | Refletores em duas camadas. |
| Grid | 7 | A 1366 a página rola e a direita tem vão. | Cartão de 640 px de altura. |

**Top 1:** Refazer a arte da direita: as duas cartas flutuantes aparecem recortadas e tortas.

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

### V4 · Durante o jogo na TV — média 7,3 (corrigida)

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Placar de transmissão, faixa de posse, torcida. | — |
| Juice | 8 | Lances entram, replay com selo. | Posse se move com 600 ms. |
| Hierarquia | 6 | Nome do canal, abas, contexto, placar e posse consomem 345 px antes do campo. | Abas no cabeçalho; posse dentro do placar; campo com altura da janela. |
| Tipografia | 7 | Placar ótimo; lances em 13 px para quem assiste de longe. | 16 px no atual. |
| Profundidade | 8 | Boa. | Painel de lances com faixa do clube no lance de gol, entrando em 220 ms. |
| Grid | 6 | Campo cortado em cerca de 25 px e mini placar repetido dentro do campo. | Tirar o mini placar; modo cinema. |

**Top 1:** Campo inteiro na primeira dobra, com menos altura gasta acima dele.

*Correção: a nota anterior (7,0) partia de uma captura feita durante o zoom do gol. As médias da Tera TV e do site mudam menos de 0,1 e não foram recalculadas.*

### V5 · Gol na TV — média 8,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 10 | Mesma carta e frase da Copa. | — |
| Juice | 9 | Corte, letras e replay. | — |
| Hierarquia | 8 | Metade inferior pode sair da tela a 768 px. | Sobrepor a janela inteira por 2,5 s. |
| Tipografia | 9 | Ótima. | — |
| Profundidade | 9 | Camadas e luz. | — |
| Grid | 8 | Preso ao quadro do campo. | Centralizar na janela. |

**Top 1:** Gol em tela cheia da TV, não só dentro do campo cortado.

### V6 · Chat da torcida — média 6,8

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 8 | Cartões de gol no meio da conversa. | Escudo do time de cada pessoa ao lado do nick; entra com a mensagem. |
| Juice | 7 | Gol entra como cartão. | Mensagem sobe 8 px (180 ms); reação sobe e some como balão (900 ms). |
| Hierarquia | 7 | Campo "Nome ou mensagem" no topo parece onde se escreve. | Filtro atrás de um ícone. |
| Tipografia | 7 | Texto do filtro cortado; rodapé em caixa alta espaçada. | Sem espaçamento, 13 px. |
| Profundidade | 7 | Painel liso. | Fundo com cachecol ou faixa de torcida discreta; cartão de gol com sombra e salto (260 ms). |
| Grid | 5 | Aberto, aperta os destaques de Jogadores até os textos se sobreporem. | Painel sobreposto ou grade que quebra. |

**Top 1:** Chat encaixado sem espremer as telas, com rosto e cor por pessoa.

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
| Identidade | 7 | Taça, escudo e cor; premiados em texto e sigla. | Cartas e nome do clube. |
| Juice | 6 | Pouco visível. | Mesma sequência pedida na Copa, com confete. |
| Hierarquia | 6 | Abaixo da festa continua o jogo inteiro. | Festa em tela cheia; jogo em "Ver a final". |
| Tipografia | 7 | "CAMPEÃO" forte; premiados miúdos. | Nome 28 px. |
| Profundidade | 6 | Painel roxo liso. | Raios e torcida. |
| Grid | 5 | Página longa com dois placares. | Uma dobra. |

**Top 1:** Cartas dos premiados no lugar do texto "TTS · 3" e tela só da festa.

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

### V11 · Jogadores da partida — média 7,7

**Falta:** ajuste de estilo.

| Pilar | Nota | Motivo | Ajuste visual e motion |
|---|---|---|---|
| Identidade | 9 | Cartas, cores e nota em cor. | — |
| Juice | 7 | Destaques entram em ordem. | Nota conta (500 ms). |
| Hierarquia | 8 | Craque maior; lados comparáveis. | Craque em altura maior que as tabelas; entra primeiro (320 ms) e os outros 120 ms depois. |
| Tipografia | 7 | Nomes nas cartas em 11 px; no 2º e 3º o nome quebra e com chat a nota cobre o nome. | Nota abaixo do nome. |
| Profundidade | 8 | Boa. | Brilho metálico no craque, um reflexo a cada 6 s. |
| Grid | 7 | Três destaques de larguras e estilos diferentes. | grid 1.4fr 1fr 1fr com altura fixa. |

**Top 1:** Três destaques iguais em estrutura, sem texto sobreposto em qualquer largura.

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
| Cerimônia | Gol é grande; campeão é uma janela de uns 540 px com "Continuar" abaixo do corte. | Campeão em tela cheia, mais forte que o gol. |
| Janelas | Tamanhos, cabeçalhos e entradas variados. | Três tamanhos, mesma entrada (fundo 140 ms, painel 220 ms, E). |
| Vazio e espera | Texto e ícone em caixa. | Uma ilustração própria por situação, com a próxima ação. |
| Movimento | Entrada bem cuidada, resposta fraca. | Kit único: hover de carta, número que conta, linha que reordena, troca de aba, comemoração. |

**Sem poluir:** o que falta é reação ao que acontece, não mais brilho parado.

### Médias por área e do site

| Área | Telas | Identidade | Juice | Hierarquia | Tipografia | Profundidade | Grid | Média |
|---|---|---|---|---|---|---|---|---|
| Copa e Liga | 37 | 7,0 | 5,8 | 6,9 | 7,1 | 6,8 | 6,6 | **6,7** |
| TeraClub | 10 | 7,3 | 5,6 | 6,9 | 6,8 | 6,8 | 7,1 | **6,8** |
| Tera TV | 14 | 7,9 | 6,6 | 7,1 | 7,2 | 7,0 | 6,4 | **7,0** |
| **Site** | 61 | 7,2 | 5,9 | 7,0 | 7,1 | 6,8 | 6,6 | **6,8** |

## Comparação com a avaliação anterior

A anterior deu 7,4 ao site (Copa e Liga 7,5; TeraClub 7,1; Tera TV 7,3) em 32 telas. A queda não quer dizer que o site piorou: esta rodada é mais rigorosa, olha janelas e momentos que a outra não separava e encontrou defeitos que ela não viu. Onde uma linha junta várias telas novas, a nota é a média delas.

| Tela | Antes | Agora | Diferença |
|---|---|---|---|
| Cabeçalho e navegação (C2) | 7,5 | 7,5 | 0,0 |
| Campeonato (C6) | 8,0 | 8,3 | +0,3 |
| Amistoso (C9) | 7,7 | 7,7 | 0,0 |
| Ao Vivo (C11, C12, C13, C14, C15, C16) | 7,0 | 6,9 | −0,1 |
| Times (C18, C19, C20) | 7,7 | 5,4 | −2,3 |
| Jogadores (C21) | 8,0 | 8,2 | +0,2 |
| Mercado (C24) | 7,7 | 6,3 | −1,4 |
| Artilharia e Elencos (C25, C26) | 7,3 | 7,1 | −0,2 |
| Impacto e Dados (C27) | 7,8 | 7,5 | −0,3 |
| Almanaque (C28) | 7,7 | 7,5 | −0,2 |
| Imprensa (C29) | 7,8 | 7,7 | −0,1 |
| Histórico (C30) | 7,7 | 6,8 | −0,9 |
| Hall da Fama (C31) | 7,7 | 8,3 | +0,6 |
| Liga Tera (C32, C33) | 7,5 | 5,9 | −1,6 |
| Organização (C34) | 6,5 | 4,8 | −1,7 |
| Súmula (C17) | 7,3 | 6,8 | −0,5 |
| Criar campeonato (C5) | 6,7 | 6,2 | −0,5 |
| Login (C1) | 7,7 | 8,0 | +0,3 |
| Meu clube (K2) | 7,3 | 7,5 | +0,2 |
| Minha escalação (K4) | 7,3 | 6,5 | −0,8 |
| Tática (K6) | 6,5 | 6,7 | +0,2 |
| Importar por IA (K7) | 6,3 | 7,0 | +0,7 |
| Central de trocas (K8) | 7,5 | 7,7 | +0,2 |
| Competições (K10) | 7,5 | 7,0 | −0,5 |
| Entrada (V1) | 7,5 | 7,2 | −0,3 |
| Transmissão encerrada (V7) | 7,3 | 6,5 | −0,8 |
| Chaveamento (V9) | 7,3 | 7,3 | 0,0 |
| Estatísticas (TV) (V10) | 6,7 | 7,2 | +0,5 |
| Jogadores da partida (V11) | 7,5 | 7,7 | +0,2 |
| Súmulas (V12) | 7,3 | 7,5 | +0,2 |
| Artilharia (TV) (V13) | 7,8 | 7,3 | −0,5 |
| Apostas (V14) | 6,8 | 7,2 | +0,4 |

**Só nas 32 telas comparáveis:** Copa e Liga 7,1; TeraClub 7,1; Tera TV 7,2; site 7,1.

A anterior concluiu que passar de 8,5 pede redesenho e arte própria. Concordo. Acrescento que, antes disso, há defeitos baratos de consertar que ficaram de fora.

## O que fazer primeiro

1. **Consertar os defeitos 1 a 9.** Ajuste de estilo, o maior ganho pelo menor esforço.
2. **Ao Vivo, na Copa e na TV:** um placar, um relógio, campo inteiro na primeira tela e o resto em abas. Aproveitar para a apresentação antes do jogo e o fim com estatísticas visuais.
3. **Kit de motion compartilhado:** hover de carta, número contando, tabela reordenando, aceite de troca, avanço na chave.
4. **Campeão em tela cheia** (Copa e TV): taça, elenco em cartas, confete e "Continuar" sempre visível. Precisa de arte nova.
5. **Times (Identidade, Tática, Elenco) e Organização:** redesenho. Tática, Elenco e Organização estão entre as notas mais baixas.
6. **TeraClub:** Editar clube, Escalação e Tática com peças de jogo no lugar de campos de formulário.
7. **Arte própria:** emblema da Copa e da Liga, estádio com torcida, taça e ilustrações de vazio e espera.
8. **Leitura e telas largas:** nomes a partir de 12 px e layout que cresce em 1920.

## O que não consegui ver

- Leitura real do Gemini (apareceu "Leitura indisponível" no teste), o passo de recorte e a leitura local.
- Áudio, narração e som de torcida.
- Disputa de pênaltis ao vivo (só o resultado, 4×3), lance de cartão ou falta, lesão e expulsão.
- Tela própria de intervalo: capturei o 45+1 e nenhuma apareceu.
- Conexão direta entre redes (WebRTC) e fluidez em placa de vídeo real.
- Hover, inclinação das cartas, deslize das abas e varredura de entrada: julgados só pelo código.
- Telas de carregamento e a janela de reiniciar (só existe fora do modo oficial).
- Fim de temporada da Liga, acesso e rebaixamento e tabelas das séries A a C.
- Outros navegadores, outras larguras e a versão publicada no Render (usei o servidor de desenvolvimento).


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

# Crítica de direção de arte: Copa Tera, TeraClub e Tera TV

## Context
Você pediu nota rigorosa, menu por menu, antes de publicar. Avaliei 29 telas em 1366 px, com 8 jogos de uma Copa disputados, 2 rodadas da Liga e uma transmissão ao vivo. Boa parte desse visual fui eu que fiz, então a crítica vale para mim.

**Notas gerais:** Copa Tera **6,0** · TeraClub **5,9** · Tera TV **5,9** · Conjunto **5,9**

**Veredito:** o jogo rolando e as cartas têm cara de jogo. O resto ainda é um painel escuro bem arrumado. O problema não é cor nem fonte: é que quase tudo mora na mesma caixa azul, com o mesmo peso, e o personagem some fora da escalação.

### As 6 causas que derrubam quase todas as notas
| # | Causa | Correção geral |
|---|---|---|
| A | Tudo é caixa dentro de caixa | Máximo de 1 nível de painel por tela. Dentro dele, separar por espaço e linha fina |
| B | Filtros ocupam o lugar do conteúdo | Uma barra única de 44 px: busca, 2 filtros e ordenação. O resto em "Filtros" |
| C | Listas sem rosto: só nome e escudo | Carta ou retrato do personagem em todo ranking, súmula, troca e tabela |
| D | Botão usado como linha de lista | Criar o estilo "linha": sem chanfro nem brilho, destaque só ao passar o mouse e ao selecionar |
| E | Texto miúdo, claro sobre escuro | Mínimo de 13 px, corpo em 15 px, números de destaque em 28 px ou mais |
| F | Telas vazias sem vida | Um padrão só: arte do personagem ou taça, uma frase e uma ação |

---

# COPA TERA

## 1. Navegação e cabeçalho — Nota Média Geral: 7,3/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 8 | Aba ativa é clara, mas há duas faixas de menu empilhadas | Unir em uma faixa de 64 px: logo, abas, seletor Copa/Liga, TV |
| Tipografia | 8 | Legível; "Salvo neste navegador" é ruído | Trocar o texto por um ícone de nuvem com dica |
| Grid | 7 | Grande vazio entre os dois grupos de abas | Alinhar grupos à esquerda, ações à direita, `gap:28px` |
| Cores | 8 | Ciano só na ação, dourado na marca | Aba ativa também muda o ícone para ciano cheio |
| Acabamento | 7 | A marca muda de "Copa Tera" para "Fut Tera" no Amistoso | Fixar um nome só |
| Game feel | 6 | Sublinhado correto, sem emoção | Barra luminosa deslizando entre abas em 220 ms |

**Top 1:** unir as duas faixas em uma e devolver 44 px de altura para o conteúdo.

## 2. Campeonato — Nota Média Geral: 6,2/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O próximo jogo aparece quatro vezes: destaque, faixa, mando de campo e botão flutuante | Manter só no destaque; apagar "Caminho até a taça" e o botão flutuante |
| Tipografia | 7 | "Edição #6" é forte; nomes da chave quebram em duas linhas | Nome em 14 px com reticências e escudo maior |
| Grid | 5 | A chave, que é o coração da tela, começa na terceira dobra | Chave logo abaixo do destaque, em largura total |
| Cores | 7 | O botão vermelho de cancelar pesa mais que o andamento | Mover para um menu "···" com confirmação |
| Acabamento | 6 | "Finalizar" desalinhado dos vizinhos; traços soltos sem função | Alinhar pela base e remover os traços |
| Game feel | 7 | O destaque tem luz; a chave é plana | Caminho do vencedor aceso, taça no fim, escudo do perdedor apagado |

**Top 1:** subir a chave para a primeira dobra e eliminar as três repetições do próximo jogo.

## 3. Amistoso — Nota Média Geral: 6,8/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 7 | O confronto é claro, mas há dois botões de início em pontos distantes | Um só bloco de início, com velocidade e modo juntos |
| Tipografia | 7 | Nome do clube pequeno para o papel que tem | Nome em 34 px, OVR em 44 px |
| Grid | 6 | Busca e seletor fazem a mesma coisa; um clássico gera três faixas repetidas | Só o seletor com busca dentro; um selo "Clássico" |
| Cores | 8 | Cada lado ganha a cor do clube | Aumentar a cor do clube de um véu para 45% do cartão |
| Acabamento | 6 | "Raio-X", "Apresentar titulares" e traços vazios têm três estilos | Virar três botões iguais em uma linha |
| Game feel | 7 | Estádio e placar são ótimos, só que abaixo da dobra | Estádio vira o fundo do confronto |

**Top 1:** transformar o confronto em tela de "versus", com o estádio ao fundo e o craque de cada lado.

## 4. Ao Vivo e apresentação dos times — Nota Média Geral: 7,2/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 7 | O campo domina, mas o placar aparece duas vezes e o relógio três | Placar e relógio só na faixa do topo |
| Tipografia | 6 | Lances e nomes de setor muito pequenos | Lance atual em 17 px, demais em 14 px |
| Grid | 6 | "Estádio e áudio" e "Leitura de jogo" empurram o campo para baixo | Virar ícones na barra do campo |
| Cores | 8 | Cores dos clubes bem usadas; texto claro some em clube branco | Contorno escuro de 2 px nos nomes sobre cor clara |
| Acabamento | 7 | O fundo branco do "Mandante" na apresentação destoa | Usar a cor do clube com texto calculado por contraste |
| Game feel | 9 | Gramado, luz, torcida e carta de gol: aqui é jogo | Manter |

**Top 1:** remover placar e relógio repetidos e dar ao campo mais 90 px de altura.

## 5. Times — Nota Média Geral: 6,3/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | O campinho com as cartas começa no meio da tela | Título reduzido a uma linha; campo na primeira dobra |
| Tipografia | 6 | Nome nas cartas muito pequeno | Carta 25% maior, nome em 13 px |
| Grid | 6 | Escudo e nome do clube repetem logo abaixo na Tática; vagas repetem no Elenco | Um cabeçalho fixo do clube para as três abas |
| Cores | 7 | O campo é azul, igual ao painel | Mesmo gramado verde do jogo ao vivo |
| Acabamento | 6 | A barra ciana corta o "E" de "Editar elenco" | `padding-left:16px` no título |
| Game feel | 7 | Cartas fortes, com pouca reação | Carta sobe 6 px e brilha no mouse; entrada em cascata |

**Top 1:** escolher clube por uma fileira de 13 escudos grandes, no lugar da busca com seletor.

## 6. Jogadores — Nota Média Geral: 7,3/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 8 | O pódio funciona e a nota salta | 1º lugar 30% maior que os demais |
| Tipografia | 7 | A nota no cartão é pequena para o que representa | OVR em 26 px na fonte de destaque |
| Grid | 8 | Grade regular e com respiro | 5 colunas em vez de 6, com cartas maiores |
| Cores | 7 | Todos os cartões têm o mesmo azul | Fundo com a cor do clube a 22% |
| Acabamento | 8 | Coeso; "+ Comparar" se repete 100 vezes | Mostrar só ao passar o mouse |
| Game feel | 6 | Parece agenda de contatos | Trocar o círculo pela carta oficial |

**Top 1:** trocar a foto redonda pela carta com moldura, a mesma da escalação.

## 7. Mercado — Nota Média Geral: 4,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 4 | A escolha dos jogadores, que é a ação, fica no fim da tela | Duas cartas frente a frente no topo, com a seta de troca no meio |
| Tipografia | 6 | Tudo do mesmo tamanho | Nome em 26 px, diferença de OVR em 40 px |
| Grid | 4 | Quatro campos por lado, e "Confirmar" solto em uma caixa torta | Clicar na carta vazia abre a lista; botão central |
| Cores | 6 | Barras verdes padrão do navegador | Barras na cor de cada clube; ganho em verde, perda em coral |
| Acabamento | 5 | "Observar atletas" compete com a troca | Mover para dentro da lista de escolha |
| Game feel | 3 | É um formulário | Cartas se cruzam e batem ao confirmar |

**Top 1:** montar a mesa de troca com duas cartas grandes e apagar os seletores.

## 8. Artilharia e Elencos — Nota Média Geral: 5,2/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O Top 10 só aparece rolando; o pódio repete o que ele diz | Pódio com carta na primeira dobra, lista a partir do 4º |
| Tipografia | 6 | "1 gols" está errado e as linhas são miúdas | Corrigir o plural; número em 24 px |
| Grid | 5 | Quatro linhas de filtros antes do conteúdo | Barra única (causa B) |
| Cores | 6 | Metal do pódio quase invisível | Ouro, prata e bronze com luz de 40% |
| Acabamento | 5 | Medalhas em emoji ao lado de ícones próprios | Números em metal no lugar dos emojis |
| Game feel | 4 | O goleador não tem rosto | Retrato em todas as linhas |

**Top 1:** pódio dos três artilheiros com a carta de cada um.

## 9. Impacto e Dados — Nota Média Geral: 5,8/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | Quatro números com o mesmo peso | Destacar o líder de influência com carta; os outros três menores |
| Tipografia | 7 | Números bons; nomes sublinhados parecem link antigo | Nome em branco 600, sem sublinhado |
| Grid | 7 | Organizado, com rolagem dentro da rolagem | Tabela na altura natural, cabeçalho fixo |
| Cores | 6 | Tabela toda igual | Barra de influência na célula, na cor do clube |
| Acabamento | 6 | "Frente a frente" usa barras retas sem sentido | Barras partindo do centro, proporcionais |
| Game feel | 3 | É uma planilha escura | Retrato na linha, líder em faixa dourada, "Frente a frente" com cartas |

**Top 1:** "Frente a frente" virar duelo de cartas no topo da tela.

## 10. Almanaque — Nota Média Geral: 5,5/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | O placar recorde abre bem, depois tudo se nivela | Bola de Ouro logo abaixo do recorde |
| Tipografia | 6 | Três cores de título na mesma tela | Título sempre branco, categoria sempre cinza |
| Grid | 5 | Campanhas em caixas de tamanhos soltos e três gavetas seguidas | Duas colunas; as gavetas viram abas |
| Cores | 6 | Verde, amarelo, ciano e roxo sem regra | Dourado só para recorde |
| Acabamento | 5 | Barra verde fina destoa do sistema | Usar a barra padrão do projeto |
| Game feel | 5 | Falta orgulho nos recordes | Recordes como placas metálicas com a carta do dono |

**Top 1:** transformar os quatro recordes em placas com o personagem dono da marca.

## 11. Imprensa — Nota Média Geral: 4,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 4 | O mesmo jogo é manchete duas vezes na mesma tela | Uma manchete só, ocupando a primeira dobra |
| Tipografia | 5 | Notícias em corpo minúsculo e duas colunas apertadas | Título em 18 px, texto em 15 px |
| Grid | 4 | Oito blocos sem ordem clara | Capa, três matérias em cartão e o restante em lista |
| Cores | 6 | Filetes amarelo, ciano e bordô competem | Um filete, na cor do clube da matéria |
| Acabamento | 5 | Etiquetas com contorno parecem botão desligado | Etiqueta cheia, com ícone do tema |
| Game feel | 4 | Notícia sem imagem | Carta do personagem recortada na capa |

**Top 1:** capa de jornal esportivo com o personagem do jogo em destaque.

## 12. Histórico — Nota Média Geral: 4,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 4 | As partidas começam na segunda dobra | Lista no topo, estatísticas em uma linha |
| Tipografia | 6 | "8 jogos · 11 gols" aparece três vezes | Mostrar uma vez |
| Grid | 4 | Cinco blocos de filtro e gráfico antes do conteúdo | Barra única; o gráfico vai para uma gaveta |
| Cores | 6 | O gráfico ciano chama mais que os resultados | Cinza no gráfico, cor nos escudos |
| Acabamento | 5 | Barras do gráfico soltas dentro de caixas | Uma área única com linha de base |
| Game feel | 3 | É um extrato bancário | Placar na cor dos clubes, autor do gol com rosto, "Rever" ao passar o mouse |

**Top 1:** abrir a tela direto nas partidas, em placares coloridos.

## 13. Hall da Fama — Nota Média Geral: 7,8/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 9 | Campeão, ranking e edições: ordem perfeita | Manter |
| Tipografia | 8 | Forte e clara; "1 título" na ponta fica fraco | Número em 22 px dourado |
| Grid | 7 | Metade direita do destaque vazia; a 5ª edição fica sozinha | Taça grande à direita; edições em 3 colunas |
| Cores | 8 | O dourado finalmente significa algo | Cor do clube na borda de cada edição |
| Acabamento | 8 | O mais coeso da Copa | Trocar "Histórico oficial" por ícone |
| Game feel | 7 | Falta cerimônia | Taça com brilho lento e confete dourado leve ao abrir |

**Top 1:** colocar a taça iluminada no espaço vazio do destaque.

## 14. Liga Tera — Nota Média Geral: 5,3/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | A tabela começa na segunda dobra | Tabela no topo; as gavetas descem |
| Tipografia | 6 | Nomes com pesos diferentes, sem motivo | Peso 600 em todos |
| Grid | 5 | Sete faixas empilhadas antes da tabela | Temporada, série e rodada em uma linha |
| Cores | 6 | Zonas de título e queda não aparecem | Faixa lateral dourada, verde e coral nas posições |
| Acabamento | 6 | Quatro séries em botões e a ação em outro ciano | Séries como abas; ciano só em "Simular rodada" |
| Game feel | 4 | Tabela de portal | Setas de subida, líder com fundo da cor do clube |

**Top 1:** levar a classificação para a primeira dobra com as zonas coloridas.

## 15. Configurações e painel da Tera TV — Nota Média Geral: 5,0/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O link do espectador, que é o essencial, fica no fim | Link e "Copiar" no topo |
| Tipografia | 5 | Parágrafos longos e miúdos; dois textos colados sem espaço | Uma frase por bloco; separar conexão de apostas |
| Grid | 5 | Caixas dentro de caixas | Lista de opções com linha fina |
| Cores | 6 | Verde e ciano como fundo sem função | Só superfície neutra |
| Acabamento | 5 | Um texto antigo ainda diz que o saldo fica no navegador, o que não é mais verdade | Corrigir o texto |
| Game feel | 4 | Sem sensação de estar no ar | Selo "NO AR" pulsando, com contagem de quem assiste |

**Top 1:** painel "NO AR" com link, copiar e espectadores em destaque.

---

# TERACLUB

## 16. Meu clube — Nota Média Geral: 6,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 7 | O destaque do clube é bom; em seguida vem um formulário de cadastro | Onze inicial primeiro, dados em "Editar clube" |
| Tipografia | 7 | Clara; "Aguardando confirmação" quase invisível | Virar selo colorido com ação |
| Grid | 6 | Colunas com alturas desiguais deixam buracos | Campinho largo à esquerda, resumo à direita |
| Cores | 8 | Vermelho do clube bem usado | Levar a cor também para o botão principal |
| Acabamento | 6 | Botão de arquivo padrão do navegador; estádio oval parece rascunho | Botão próprio; usar o estádio ilustrado da Copa |
| Game feel | 6 | Falta o orgulho de ser presidente | Troféus e craque do time no destaque |

**Top 1:** abrir com o time em campo, não com o formulário.

## 17. Minha escalação — Nota Média Geral: 7,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 8 | O campo e a carta selecionada mandam | Salvar e confirmar fixos no rodapé da tela |
| Tipografia | 7 | Parágrafos de ajuda atrapalham o painel | Virar dica no ícone "?" |
| Grid | 7 | O campo não cabe inteiro em uma tela | Altura máxima `calc(100vh - 220px)` |
| Cores | 8 | O verde do campo destaca as cartas | Brilho da cor do clube atrás da carta ativa |
| Acabamento | 8 | Cartas excelentes | Setor do campo aceso ao arrastar |
| Game feel | 8 | Arrastar funciona e parece jogo | Carta inclina ao ser arrastada e encaixa com impacto |

**Top 1:** fazer o campo inteiro caber na tela sem rolar.

## 18. Tática — Nota Média Geral: 6,5/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | Os controles vêm desligados e a tela parece vazia | Mostrar os três eixos sempre, em modo automático |
| Tipografia | 7 | Boa | Valor do eixo em 22 px |
| Grid | 7 | Colunas claras, com sobra à direita | Comparação entre os dois campos |
| Cores | 7 | Só ciano | Risco em coral, amplitude em ciano, pressão em dourado |
| Acabamento | 7 | Consistente | Marcação no centro das barras |
| Game feel | 5 | Mexer não muda nada na tela | O campo reage: linha sobe com pressão, pontas abrem com amplitude |

**Top 1:** campo que responde ao vivo às três barras.

## 19. Importar por IA — Nota Média Geral: 4,0/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 3 | "Ler imagem", a ação principal, está apagada entre cinco botões iguais | Três passos numerados e um botão principal por passo |
| Tipografia | 5 | Quatro parágrafos antes de poder agir | Uma frase; aviso do Google em letra menor no fim |
| Grid | 4 | Tudo empilhado à esquerda | Área de soltar imagem com 260 px de altura |
| Cores | 6 | Nenhum destaque | Área tracejada ciana que acende ao arrastar |
| Acabamento | 4 | Seletor de arquivo do navegador, botões encostados | Botão próprio; leitura local em "Outras opções" |
| Game feel | 2 | O recurso mais mágico tem a tela mais sem graça | Linha de luz varrendo o print e cartas surgindo uma a uma |

**Top 1:** área grande de "solte o print aqui", com animação de leitura.

## 20. Central de trocas — Nota Média Geral: 6,0/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | As duas cartas estão certas; "Enviar proposta" fica a uma tela dali | Botão entre as duas cartas |
| Tipografia | 6 | Nome aparece na carta e de novo embaixo | Remover a repetição, mostrar diferença de OVR |
| Grid | 5 | 22 linhas em formato de botão | Grade de cartas pequenas (causas C e D) |
| Cores | 7 | O selecionado é claro | Cada lado na cor do clube |
| Acabamento | 6 | Botões de filtro encostam um no outro | `gap:10px` e quebra correta |
| Game feel | 6 | Boa base, falta tensão | Setas pulsando e carta virando ao trocar |

**Top 1:** escolher pelo rosto, em grade de cartas, e propor sem rolar a tela.

## 21. Competições — Nota Média Geral: 4,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 4 | O título "Preparação" não explica nada | Destaque com a edição atual e o próximo jogo do clube |
| Tipografia | 6 | Legível e sem ênfase | Campeões em 20 px com o ano em dourado |
| Grid | 6 | Lista larga e vazia | Linha do tempo horizontal de campeões |
| Cores | 5 | Só azul | Cor de cada campeão |
| Acabamento | 5 | "Atual" é um botão sozinho | Abas "Edição atual" e "Campeões" |
| Game feel | 2 | Uma lista de texto | Escudos, taça e marca nas edições que o seu clube ganhou |

**Top 1:** galeria de campeões com escudo, igual à do Hall da Fama.

---

# TERA TV

## 22. Entrada — Nota Média Geral: 7,5/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 8 | Título e entrada bem claros | Esconder o link quando ele já veio no convite |
| Tipografia | 7 | O aviso de conexão direta é técnico demais | Mover para "Opções" |
| Grid | 7 | Metade direita vazia | Próximo jogo, com os dois escudos |
| Cores | 8 | Atmosfera boa | Luz magenta quando estiver ao vivo |
| Acabamento | 8 | Limpo | Olho para mostrar a senha |
| Game feel | 7 | O campo ao fundo é estático | Linhas acendendo devagar, cartas flutuando à direita |

**Top 1:** ocupar a direita com o confronto do dia.

## 23. Transmissão e chat — Nota Média Geral: 7,5/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 8 | Campo e placar mandam | Tirar o segundo placar de cima do gramado |
| Tipografia | 6 | Lance a lance pequeno para quem assiste de longe | Lance atual em 18 px, demais em 15 px |
| Grid | 7 | A tela de espera deixa metade da página vazia | Confronto grande e contagem regressiva |
| Cores | 8 | Cores dos clubes funcionam | Contorno nos nomes sobre cor clara |
| Acabamento | 7 | "1 chutes" e chat com letra espaçada demais | Corrigir o plural e o espaçamento |
| Game feel | 9 | O melhor do projeto | Manter |

**Top 1:** a tela de espera virar pré-jogo de verdade, com escudos grandes.

## 24. Chaveamento — Nota Média Geral: 6,0/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | Títulos das fases aparecem duas vezes | Manter só acima das colunas |
| Tipografia | 6 | Placar pequeno | Placar em 20 px |
| Grid | 6 | A chave não cabe na tela | Reduzir o topo a uma linha e compactar os cartões |
| Cores | 7 | O vencedor em ciano funciona | Usar a cor do clube no vencedor |
| Acabamento | 6 | Cartões planos e linhas finas | Linha de 3 px acesa no caminho do vencedor |
| Game feel | 5 | Não leva o olho à final | Final maior, com taça e luz dourada |

**Top 1:** final em destaque com a taça e o caminho aceso até ela.

## 25. Estatísticas — Nota Média Geral: 4,5/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O mapa vem antes dos números que todos procuram | Cinco números principais no topo |
| Tipografia | 5 | Texto do mapa borrado e grande demais | Desenhar na resolução certa da tela |
| Grid | 4 | Coluna estreita no meio, com as laterais vazias | Duas colunas: números e mapa |
| Cores | 5 | Verde e laranja no mapa, azul e rosa nas barras | Cores dos clubes em tudo |
| Acabamento | 4 | "Volume de chutes" repetido; barras padrão do navegador | Remover a cópia e usar a barra do projeto |
| Game feel | 4 | Relatório | Barras crescem do centro ao abrir |

**Top 1:** refazer em duas colunas com as cores dos clubes.

## 26. Jogadores da partida — Nota Média Geral: 4,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 4 | Nada indica quem está decidindo o jogo | Três destaques no topo, com carta |
| Tipografia | 6 | Zeros têm o mesmo peso de um gol | Zero em cinza, valor em branco forte |
| Grid | 5 | Um time embaixo do outro | Os dois times lado a lado |
| Cores | 6 | Sem cor de clube | Faixa lateral na cor do clube |
| Acabamento | 4 | Cada nome é um botão chanfrado | Linha inteira clicável (causa D) |
| Game feel | 3 | Planilha | Retrato, nota em selo colorido, brilho em quem marcou |

**Top 1:** retrato e linha limpa no lugar dos botões.

## 27. Súmulas — Nota Média Geral: 5,7/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O placar da partida é uma linha de texto | Placar grande com escudos |
| Tipografia | 7 | Números claros; o "Δ" confunde | Remover o "Δ" |
| Grid | 6 | Seletor, dois botões e abas antes do conteúdo | Fileira de miniplacares para escolher o jogo |
| Cores | 6 | Verde e laranja sem relação com os clubes | Cores dos clubes |
| Acabamento | 6 | Correto e genérico | Craque com carta |
| Game feel | 4 | Falta o drama do jogo | Linha do tempo com gols e cartões |

**Top 1:** cabeçalho de placar com escudos e a carta do craque.

## 28. Artilharia da Tera TV — Nota Média Geral: 5,0/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 5 | O líder quase não se distingue | Líder em cartão grande com a carta |
| Tipografia | 6 | Gols com o mesmo tamanho do texto | Número em 26 px dourado |
| Grid | 5 | Colunas de larguras diferentes | `grid-template-columns:1fr 1fr` |
| Cores | 6 | Pouco destaque | Metais nos três primeiros |
| Acabamento | 4 | O escudo do Cartoon aparece esticado | `width:32px;height:32px;object-fit:contain` |
| Game feel | 4 | Lista sem rosto | Retrato em cada linha |

**Top 1:** corrigir o escudo esticado e pôr o rosto dos artilheiros.

## 29. Apostas — Nota Média Geral: 6,3/10
| Pilar | Nota | Por quê | O que mudar para 9+ |
|---|---|---|---|
| Hierarquia | 6 | O ranking empurra os jogos para baixo | Jogos e bilhete no topo; ranking abaixo |
| Tipografia | 6 | A cotação é menor que o nome do time | Cotação em 20 px, rótulo em 13 px |
| Grid | 6 | Um jogo por vez, em um seletor, atrapalha a múltipla | Lista de jogos com 1, X e 2 visíveis |
| Cores | 8 | Dourado para dinheiro, ciano para ação | Verde ou coral quando o cashout sobe ou cai |
| Acabamento | 6 | "Limpar seleções" tem uma faixa estranha; "Confirmar" fica aceso com apostas fechadas | Remover a faixa; apagar o botão |
| Game feel | 6 | Falta emoção | Cotação pisca ao mudar, moedas voam ao ganhar |

**Top 1:** mostrar todos os jogos de uma vez, com as três cotações em cada linha.

---

# Execução sugerida

Uma etapa por vez, com capturas de antes e depois e sua aprovação entre elas.

1. **Base (causas A, D, E, F) e defeitos:** `tv/public/neo.css`, que já atende aos três sites. Inclui escudo esticado, texto antigo do saldo, plurais, textos colados, marca trocada e faixa do bilhete.
2. **As sete piores:** Importar por IA, Estatísticas, Mercado, Imprensa, Histórico, Competições e Jogadores da partida.
3. **Rosto em tudo (causa C):** Artilharia (Copa e TV), Impacto, Almanaque, Súmulas, Jogadores e trocas. Reaproveita `PlayerFoil` e `PlayerPortrait` (`src/PlayerFoil.jsx`) e `artFinder` (`src/card-art.js`).
4. **Telas principais:** Campeonato, Liga, Times, Amistoso, Apostas, Chaveamento, Meu clube e Tática.
5. **Movimento e cerimônia:** troca de cartas, leitura do print, taça, pódio e transição de abas, sempre respeitando "Reduzir animações".

**Travas:** não mexo no simulador, nas velocidades, nas regras de aposta nem nos dados salvos. No campo ao vivo, só no que está em volta dele. Tom limpo, sem poluição, como você pediu na Fase 1.

## Verificação
- Refazer as mesmas 29 capturas depois de cada etapa e dar nota de novo, com os mesmos seis pilares.
- Auditoria de bordas e sobreposição em 1366 e 1920 px, contraste do texto e teste de cliques nas telas mexidas.
- Baterias da Copa, do TeraClub e da Tera TV, build e quadros por segundo da transmissão.

Depois disso, junto o branch à `main`, resolvendo o conflito com os 5 commits do Francisco.

---

# Etapa 1: notas depois da base

Notas dadas por mim, com os mesmos seis pilares. Copa Tera **6,0 → 6,3** · TeraClub **5,9 → 6,3** · Tera TV **5,9 → 6,4** · Conjunto **5,9 → 6,3**.

| Tela | Antes | Depois |
|---|---|---|
| 1. Navegação e cabeçalho | 7,3 | 7,5 |
| 2. Campeonato | 6,2 | 6,5 |
| 3. Amistoso | 6,8 | 7,0 |
| 4. Ao Vivo e apresentação dos times | 7,2 | 7,4 |
| 5. Times | 6,3 | 6,7 |
| 6. Jogadores | 7,3 | 7,5 |
| 7. Mercado | 4,7 | 5,2 |
| 8. Artilharia e Elencos | 5,2 | 5,6 |
| 9. Impacto e Dados | 5,8 | 6,0 |
| 10. Almanaque | 5,5 | 5,8 |
| 11. Imprensa | 4,7 | 5,0 |
| 12. Histórico | 4,7 | 5,0 |
| 13. Hall da Fama | 7,8 | 7,9 |
| 14. Liga Tera | 5,3 | 5,6 |
| 15. Configurações e painel da Tera TV | 5,0 | 6,0 |
| 16. Meu clube | 6,7 | 7,0 |
| 17. Minha escalação | 7,7 | 7,8 |
| 18. Tática | 6,5 | 6,8 |
| 19. Importar por IA | 4,0 | 4,4 |
| 20. Central de trocas | 6,0 | 6,8 |
| 21. Competições | 4,7 | 5,1 |
| 22. Entrada | 7,5 | 7,6 |
| 23. Transmissão e chat | 7,5 | 7,6 |
| 24. Chaveamento | 6,0 | 6,2 |
| 25. Estatísticas | 4,5 | 4,8 |
| 26. Jogadores da partida | 4,7 | 5,6 |
| 27. Súmulas | 5,7 | 6,3 |
| 28. Artilharia da Tera TV | 5,0 | 5,9 |
| 29. Apostas | 6,3 | 6,9 |

---

# Etapa 2: notas depois das sete piores telas

Notas dadas por mim, com os mesmos seis pilares. O movimento (cartas que se cruzam, contagens, cerimônias) fica para a Etapa 5, por isso nenhuma chega a 9 ainda.

| Tela | Etapa 1 | Etapa 2 | O que mudou |
|---|---|---|---|
| 7. Mercado | 5,2 | 8,0 | Mesa com duas cartas grandes nas cores dos clubes; escolha clicando nas cartas do elenco; efeito da troca nos dois times |
| 11. Imprensa | 5,0 | 7,9 | Uma capa só, com a carta do craque; três matérias; bastidores em lista com rosto |
| 12. Histórico | 5,0 | 7,8 | Abre direto nas partidas; uma barra de filtros; autor do gol com rosto; gráfico na gaveta |
| 19. Importar por IA | 4,4 | 7,9 | Três passos, área de soltar o print, recorte ao lado da imagem, luz de leitura |
| 21. Competições | 5,1 | 7,8 | Destaque da edição com o próximo jogo, abas e galeria de campeões com escudo |
| 25. Estatísticas | 4,8 | 7,9 | Cinco números no topo, duas colunas, mapas nítidos, tudo na cor dos clubes |
| 26. Jogadores da partida | 5,6 | 8,0 | Três destaques com carta, dois times lado a lado, rosto em cada linha, zeros apagados |

A aba Notas das Súmulas da Tera TV usa a mesma lista e ganhou o mesmo visual.

---

# Etapa 3: notas depois do rosto em tudo

Notas dadas por mim, com os mesmos seis pilares. O movimento continua para a Etapa 5.

| Tela | Etapas 1 e 2 | Etapa 3 | O que mudou |
|---|---|---|---|
| 6. Jogadores | 7,5 | 8,2 | A carta oficial no pódio e na grade; "Comparar" aparece ao passar o mouse; comparação carta contra carta |
| 8. Artilharia e Elencos | 5,6 | 8,0 | Quatro rankings em abas, pódio com carta, rosto do 4º em diante e nos elencos |
| 9. Impacto e Dados | 6,0 | 8,0 | Líder com a carta, duelo com barras nas cores dos clubes, tabela inteira com rosto e barra de influência |
| 10. Almanaque | 5,8 | 7,9 | Quatro placas de recorde com carta ou escudo, pódio da Bola de Ouro, o resto em cinco abas |
| 20. Central de trocas | 6,8 | 8,1 | Mesa com duas cartas e o ganho de OVR no meio; elencos em cartas; propostas em linhas com rosto |
| 27. Súmulas da Tera TV | 6,3 | 8,1 | Fileira de jogos com escudo, placar grande, craque com carta, linha do tempo com o rosto de quem fez o gol |
| 28. Artilharia da Tera TV | 5,9 | 8,0 | Gols e assistências lado a lado, líder com carta e rosto em cada linha |

A súmula da Copa também ganhou o craque com carta e o rosto em cada nota.

Correção junto: em Jogadores, comparar dois atletas derrubava a tela. O erro era anterior a esta etapa.

---

# Etapa 4: notas depois das telas principais

Notas dadas por mim, com os mesmos seis pilares. O movimento e as cerimônias continuam para a Etapa 5.

| Tela | Etapa 1 | Etapa 4 | O que mudou |
|---|---|---|---|
| 2. Campeonato | 6,5 | 8,3 | O próximo jogo no topo, com carta e cor dos dois clubes; a chave inteira logo abaixo, com o caminho aceso até a taça |
| 3. Amistoso | 7,0 | 8,2 | O mesmo palco do Campeonato; escolha do clube por escudo; o resultado aparece no próprio palco |
| 5. Times | 6,7 | 8,2 | Escudos em fila, notas por setor, campo grande com cartas legíveis e o estádio do clube |
| 14. Liga Tera | 5,6 | 8,0 | Uma barra com séries e abas; próximo jogo e tabela inteira na mesma vista; o resto em gavetas |
| 16. Meu clube | 7,0 | 8,2 | Capa com estádio e carta do craque; campo com o onze; troféus e campanha ao lado; formulário só em "Editar clube" |
| 18. Tática | 6,8 | 8,1 | Os ajustes à vista, dois campos que reagem na hora e a nota por setor dos dois lados |
| 24. Chaveamento da Tera TV | 6,2 | 8,2 | A mesma chave da Copa; dá para seguir um clube e ir ao próximo jogo |
| 29. Apostas | 6,9 | 8,0 | Todos os jogos com 1, X e 2 à vista; bilhete ao lado; regras no fim |

Correção junto: `scripts/balance.mjs` parava o `npm run build` por falta de uma função na lista do teste. O erro era anterior a esta etapa e o simulador não mudou.

---

# Etapa 5: notas depois do movimento e das cerimônias

Notas dadas por mim, com os mesmos seis pilares.

| Tela | Antes | Etapa 5 | O que mudou |
|---|---|---|---|
| 1. Navegação e abas dos três sites | 7,5 | 8,0 | A linha ciana desliza da aba antiga para a nova |
| 6. Jogadores | 8,2 | 8,4 | O pódio entra na ordem 3º, 2º, 1º |
| 7. Mercado | 8,0 | 8,8 | As cartas se cruzam, batem no meio e param no clube novo, com "Troca feita" |
| 8. Artilharia e Elencos | 8,0 | 8,2 | O mesmo pódio |
| 10. Almanaque | 7,9 | 8,4 | A Bola de Ouro revela as cartas uma a uma, com confete no fim |
| 13. Hall da Fama | 7,9 | 8,8 | Taça grande com brilho lento e confete dourado ao abrir |
| 19. Importar por IA | 7,9 | 8,6 | Luz de leitura com rastro e cartas surgindo uma a uma |
| 20. Central de trocas | 8,1 | 8,5 | Os rostos trocam de lado ao aceitar; propostas aceitas mostram o clube novo de cada um |
| 24. Chaveamento da Tera TV | 8,2 | 8,4 | A taça acende quando há campeão |
| 26. Jogadores da partida | 8,0 | 8,2 | Os destaques entram em ordem, só ao abrir a aba |
| 28. Artilharia da Tera TV | 8,0 | 8,2 | Os líderes entram por último |

A festa do campeão, que não tinha nota própria, agora segue uma ordem: taça, luz, clube e premiados com a carta. Na Tera TV ela segue a mesma ordem, com os premiados ainda em texto.

Correção junto: no Mercado, escolher dois jogadores apagava a tela inteira. A função `ComparePlayers` tinha sido removida por engano na Etapa 3 e voltou.

---

# Para retomar em outra conversa

- **Estado:** as seis fases do projeto estão prontas neste branch. As cinco etapas desta crítica estão prontas. A Etapa 5 foi aprovada e é a última. Tudo foi publicado na `main` em 23/12/2026.
- **Uma etapa por vez**, com capturas de antes e depois, e parar para aprovação.
- **Preferências:** só computador, visual limpo e ousado sem poluição, respostas em português simples.
- **O que a Etapa 1 deixou pronto para usar:** em `neo.css`, as seções "Linha de lista" e `.empty-state`; em `App.jsx`, `Empty` e `qtd(n,um,varios)`; em `tv/public/desk.js`, `empty()`. Mínimo de 13 px, menos nas cartas e no campo.
- **O que a Etapa 2 deixou pronto para usar:** em `neo.css`, `.one-bar` (barra única de 44 px), `.face` (rosto redondo com aro do clube), `.tag` e `.mirror` (barra dupla do centro); em `App.jsx`, `Face`, `athleteOf` e `headline`; em `tv/public/desk.js`, `face()` e `card()`; em `pitch.js`, `brighten()`. O placar da TV já recebe foto e OVR de cada atleta. Não use `--a` como cor: `broadcast.css` reserva esse nome para porcentagem.
- **O que a Etapa 3 deixou pronto para usar:** em `App.jsx`, `Stand` (pódio com cartas), `RowFace`, `MatchBest` (craque), `duelTones` e `dec`; em `neo.css`, `.stand`, `.face-rows`, `.face-duel`, `.mvp-card`, `.plates` e `.who`; em `pitch.js`, `apart()` (separa duas cores parecidas); em `desk.js`, `round()` e `moments()`. `studioCup()` também monta o relatório salvo no Firebase: foto e OVR entram só na transmissão, em `publicRanking`.
- **O que a Etapa 4 deixou pronto para usar:** `StadiumArt` (`src/Stadium.jsx`); em `App.jsx`, `Arena` (palco do jogo), `MoreMenu`, `GameReport`, `ClubSheet`, `CrestRow`, `Standings`, `Bracket` e `homeTones`; em `viewer.js`, `gameCard()`, `bracket()` e `wires()`; em `neo.css`, `.game-card`, `.cup-tree`, `.bet-game`, `.home-pitch` e `.axes`.
- **O que a Etapa 5 deixou pronto para usar:** em `tv/public/motion.js`, `calm()`, `slideTab()` e `arrive()`; em `App.jsx`, `GrandCup` e `Confetti` (com `gold`); em `neo.css`, a seção "Etapa 5". Animação nova precisa entrar também no bloco "Reduzir animações", no fim do arquivo. Arquivo novo em `tv/public` precisa entrar na lista `assets` de `tv/server.js`.
- **Ideias de movimento que ficaram de fora:** moedas ao ganhar, cotação piscando, setor do campo aceso ao arrastar.
- **Roteiros de navegador:** a Copa abre com login e lê a carreira do Firebase (`src/Private.jsx`). `App` não abre mais sem `career`: roteiro sem login precisa fornecer `career={store,initial,logout}`. Assim passaram `cards`, `titulares`, `identity`, `rates` e `table-pc`. `scripts/pc/carreira-local.mjs` entra pelo emulador. `scripts/pc/importacao-local.mjs` testa a importação do navegador, que não existe mais. Os `club-*.mjs` ainda não rodaram nas telas novas.
- **Falta e cartão:** no jogo, `side` e `name` são de quem sofreu. Quem levou o cartão é o outro lado.
- **Testes de navegador antigos:** `scripts/check.cjs`, `visual-regression.cjs` e `tv.cjs` param antes das telas desta etapa, em passos de versões anteriores (criar campeonato, `.squad-pulse`, entrar na sala).
- **Onde fica o visual:** `tv/public/neo.css` atende aos três sites. O prefixo `:root:root` vence os estilos antigos.
- **Capturas com dados:** na Copa, use "Resultado Rápido" para disputar jogos. O botão "Jogo" só rola a página.
- **Firebase de teste:** passos em `TERACLUB.md`.
- **Testes:** o "query oficial" voltou a passar com a junção. `scripts/firestore-rules.test.mjs` só roda com o emulador do Firebase e deixa uma carreira falsa nele; apague antes de abrir a Copa. `tv/test.js` roda de dentro de `tv/`.
- **Salvamento:** a carreira da Copa fica só no Firebase, igual para todos os administradores. Não há mais exportar, importar nem salvar no navegador.
- **Abertura e fim da edição:** com o Firebase vazio, `src/Private.jsx` cria a carreira sozinha; se a leitura falhar, não grava nada. Fechar a cerimônia do campeão espera o servidor confirmar o título, reabre a preparação e limpa a página para a próxima edição (`closing`, em `App.jsx`).
- **Aba Organização:** contas da Tera TV, clubes, backups, escalações confirmadas e Sair ficam em `tab==='org'`. No Campeonato sobra só `alerts`, a faixa que aparece quando algo trava a edição.
- **Publicação:** feita em 23/12/2026. A versão anterior da `main` é `3e74043`. Mudança nova vai para a `main` só com pedido.

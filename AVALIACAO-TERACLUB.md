# TeraClub · Verificação da expansão

## Fila e reservas de leitura


[Publicação de f0faef7 nos dois serviços](avaliacao-teraclub/cotas/render.txt) com 80 recursos idênticos, login real, contador atualizado e OCR sem novas requisições ao Gemini. Na consulta, três leituras da administração já consumidas foram reconhecidas e todas as 13 reservas estavam disponíveis.
[Resultado dos ensaios](avaliacao-teraclub/cotas/testes.txt) e [fila em 360 px](avaliacao-teraclub/cotas/fila.png). O teste de 13 pedidos concorrentes usa transações no emulador e avanço controlado do relógio. O teste em Chromium usa tempo real e Gemini simulado, com duas sessões distintas e intervalo medido de 15.305 ms. A publicação não amplia a cota gratuita. Estes testes não avaliam a precisão do modelo nem garantem disponibilidade do Google. Mantida a nota anterior de 9,36.

## Conferência sobre 36f4a73 · 21/12/2026 · 9,36 de 10

Mantive 103 de 110 nas mesmas onze áreas com peso igual. A nota é uma avaliação técnica. As melhorias reduziram trabalho de revisão, mas esses ensaios não medem o uso de imagens variadas pelos presidentes em seus aparelhos.

[Publicação conferida](avaliacao-teraclub/conferencia/render.txt) em 3650b28 para CopaTera e TeraClub. A TeraTV segue ativa em 3a0880b com a mesma árvore Git de tv/. Oitenta recursos coincidiram byte a byte. Login administrativo em produção, seis imagens sintéticas em dois lotes de OCR, lacunas, filtro e 11 cartas a 360 px verificados. Zero chamadas de ação durante as leituras.

| Área | Antes | Agora | Evidência e limite |
|---|---:|---:|---|
| Meu clube | 9,5 | 9,5 | [Escudo e estádio](avaliacao-teraclub/conferencia/hero-360.png), 13 clubes em três larguras. Falta observação de uso. |
| Escalação | 9,5 | 9,5 | [Campo](avaliacao-teraclub/conferencia/campo.png) com escudo e alternativa em lista. 153 combinações. Persistem nomes pequenos na carta compacta. |
| Importação | 9 | 9 | Duas novas tabelas com lacunas e ordem variável. Ainda há alternativas numéricas incorretas. |
| Trocas | 9,5 | 9,5 | [Impacto da troca](avaliacao-teraclub/conferencia/troca.png), filtros, contraproposta, aceite e concorrência em demonstração. Busca limitada às páginas carregadas. |
| Competições | 9,5 | 9,5 | [Recordes](avaliacao-teraclub/conferencia/recordes.png), empates e gráficos. Rankings incompletos limitam séries históricas. |
| Organização | 9,5 | 9,5 | Bloqueios, restauração e permissões independentes. Recuperação do presidente ainda assistida. |
| Avisos e rascunhos | 9,5 | 9,5 | Atalho para recebidas, leitura e conflito de versões entre abas. Sem fusão entre dispositivos. |
| Responsividade | 9,5 | 9,5 | 45 combinações de abas e largura. Sem celular físico. |
| Segurança | 9 | 9 | Rejeição de sessão antiga, isolamento, revogação no emulador e descarte de respostas tardias. Sem auditoria externa. |
| Desempenho e instalação | 9 | 9 | Instalação em perfil limpo do Chromium e abertura independente. Custo de OCR e bateria em aparelhos ainda desconhecido. |
| Copa e TV | 9,5 | 9,5 | Três saídas do amistoso, reconexão, outra aba e minimização. Contagem de quadros na rede não mede fluidez percebida. |

- [Ensaios e resultado da sala](avaliacao-teraclub/conferencia/ensaios.txt), [partidas](avaliacao-teraclub/conferencia/jogos.json) e [quadros](avaliacao-teraclub/conferencia/quadros.jsonl). As 32 sementes e as 24 partidas foram verificadas antes da integração de ac43edf. O motor permaneceu igual. Depois da integração passaram os três caminhos atualizados de amistoso, inclusive o pedido de pular durante o processamento. A recuperação de 200 temporadas é local, em IndexedDB.
- [OCR](avaliacao-teraclub/conferencia/ocr.txt), [compacto](avaliacao-teraclub/conferencia/ocr-compacto.txt) e [tabelas](avaliacao-teraclub/conferencia/ocr-tabelas.txt). Linhas marcadas caíram de 15 para 9 e de 13 para 10 nos dois primeiros lotes. A contagem inclui títulos e não mede precisão. Em Favo Azul permanece a disputa 75/79. Duas tabelas novas verificam colunas vazias sem deslocar os valores seguintes. Três repetições da versão portátil excederam 24 s sob carga. A versão SIMD passou no mesmo limite. O tempo de uma execução não garante desempenho em aparelhos reais. A cota pessoal era 3/3 e a coletiva 3/18 UTC. Nenhum pedido novo ao Gemini ou envio de imagem real.
- [Contraste](avaliacao-teraclub/conferencia/contraste.txt) e [axe](avaliacao-teraclub/conferencia/axe.txt). Em cinco abas a 1440 px houve 138 verificações aprovadas, 204 inconclusivas e nenhuma violação automática. Inspeção manual parcial. [Controle com a própria edição](avaliacao-teraclub/conferencia/controle.png) para confirmar a igualdade das barras. Um arquivo sem gols expôs uma premissa do teste, que agora exige ranking vazio nesse caso e ainda exige outra edição com artilharia.
- [PiP no Firefox](avaliacao-teraclub/conferencia/firefox.txt) aberto por 300 segundos e fechado. Os 3.519 quadros foram contados no WebSocket, sem medição de cada imagem exibida. [Janelas](avaliacao-teraclub/conferencia/janela.txt) e [rede simulada](avaliacao-teraclub/conferencia/rede.json). Sem aparelhos físicos, bateria ou rede celular real. Safari excluído pelo titular.

## Rodada de 21/12/2026 sobre 89b7d83 · 9,36 de 10

Estimativa técnica com as mesmas onze áreas e pesos iguais. A soma passou de 102,5 para 103 de 110. Atribuí meio ponto em **uso** na responsividade pela alternativa de escalação com texto legível, operável por teclado a 360 px. Os resultados do Gemini continuam restritos a tabelas sintéticas. Mantive as notas de importação e desempenho.

| Área | Antes | Agora | Evidência e limite |
|---|---:|---:|---|
| Meu clube | 9,5 | 9,5 | Campanha e taça vinculadas, 13 escudos e 143 retratos em demo. Arquivos antigos incompletos limitam a comparação. |
| Escalação | 9,5 | 9,5 | 153 combinações com os onze, um goleiro, mouse, toque e teclado. Os nomes na própria carta continuam pequenos em 360 px. |
| Importação | 9 | 9 | Dois novos pedidos reais completos. OCR com alternativas e alertas, ainda com erros e falsos avisos. |
| Trocas | 9,5 | 9,5 | Contraproposta, aceite, concorrência e repetição em demo. Falta observação com presidentes. |
| Competições | 9,5 | 9,5 | Histórico de cinco edições por ID e ranking. A falta de registro não permite atribuir zero. |
| Organização | 9,5 | 9,5 | Permissões separadas, bloqueios e restauração. Recuperação assistida dos presidentes. |
| Avisos e rascunhos | 9,5 | 9,5 | Leitura entre abas e resolução de conflitos. Sem fusão entre aparelhos. |
| Responsividade | 9 | 9,5 | Lista de 16 px, seleção com foco e troca sem arrastar. Nove telas em Chromium e WebKit Linux. Falta validar em aparelhos. |
| Segurança | 9 | 9 | Isolamento, regras, revogação e negativa de alterações no emulador. Sem auditoria externa. |
| Desempenho e instalação | 9 | 9 | Instalação no Chromium em perfil descartável. Dois modelos exigem mais processamento local. |
| Copa e TV | 9,5 | 9,5 | Três saídas de amistoso, troca de aba e minimização. Os quadros contabilizam a rede. Falta medir bateria, fluidez e rede móvel reais. |

### Publicação verificada

Merge `3a0880b` ativo na CopaTera e na TeraTV. [79 comparações](avaliacao-teraclub/precisao/render.txt) idênticas ao build, incluindo o modelo de português. Login de administrador, lista e campo com 11 titulares a 360 px sem rolagem horizontal. OCR de três fragmentos fictícios sem requisição à API de ações durante a leitura, inclusive com a cota pessoal de IA já esgotada. Nenhuma prévia foi salva.

### O que foi medido

- [Ensaio de interface e permissões](avaliacao-teraclub/precisao/ensaios.txt). Somente o emulador recebeu redefinições, campeonatos ou trocas de teste. O cadastro real permaneceu intacto. A Copa comum exige sessão administrativa conforme a atualização concorrente. O acesso real chegou à escolha de progresso, sem iniciar ou importar carreira.
- [Gramado](avaliacao-teraclub/precisao/campo.png), [lista](avaliacao-teraclub/precisao/lista.png) e [histórico](avaliacao-teraclub/precisao/evolucao.png). Na inspeção das capturas, a barra verde escura confundia-se com o trilho. Ajustei para menta, com contraste calculado de 7,85 para 1. [Nove pares opacos](avaliacao-teraclub/precisao/contraste.txt) passaram. [Axe](avaliacao-teraclub/precisao/axe.txt) em cinco abas a 1440 px registrou 136 elementos aprovados, 197 indeterminados e zero reprovações automáticas. A inspeção manual foi parcial. Fundos variáveis, artes e estados transitórios exigem revisão adicional.
- [Três fragmentos menores](avaliacao-teraclub/precisao/compacto.json) e [colunas reordenadas](avaliacao-teraclub/precisao/colunas.json). Dois HTTP 200 da versão 68fb8c5. Em cada um, 4-3-3, 11/11 nomes, 11/11 posições, 10/10 OVR, 20/20 atributos, 3/3 ausências, uma linha incerta e nenhum atributo extra. As imagens usam o mesmo elenco fictício. A cota interna estava em 1/3 e 1/18 e consumiu mais duas unidades. Nenhuma prévia aplicada.
- [OCR no Chromium](avaliacao-teraclub/precisao/ocr.txt) sem requisição de ação ou de serviço externo. Entre as alternativas aparecem Íris, 71 e 68, antes lidos como iris, a. e 3:. A divergência 75/79 demonstra que a primeira sugestão pode estar errada. O leitor não preenche o elenco. Duas execuções intermediárias durante carga alta excederam 24 s. A versão final passou com o limite original.
- [Salvamento longo](avaliacao-teraclub/precisao/salvamento.txt) no Chromium persistente sobre c2d3172. O teste usa uma temporada simulada como molde para 200 edições. Foram recuperadas 304 mil súmulas com 601.694.811 bytes verificados. A atualização posterior não alterou o empacotador. A compatibilidade em ambos os sentidos foi repetida sobre 89b7d83. Essa medição é de armazenamento local e não demonstra essa capacidade no Firestore da carreira privada.
- [OCR compactado](avaliacao-teraclub/precisao/ocr-compacto.txt). As alternativas incluem as siglas LE, VOL e PD quando a outra leitura diverge. Alertas em excesso ainda atrapalham a revisão. Execute `node scripts/club-local-ocr.mjs CAMINHO_DEMO --compact` para repetir.
- [TV e instalação](avaliacao-teraclub/precisao/tv.json). Em ambiente de teste, instalação, janela independente, chat em cinco larguras, saldo restaurado, 6.221 entregas em dez páginas e 42.100 quadros nas quatro velocidades. O Firefox 162.0.1 recebeu 3.827 quadros em 240 s de PiP sob carga. O Chromium em janelas recebeu 98 em outra aba e 95 minimizado, em períodos de 3,5 s. Os testes de TV foram realizados durante a calibração do motor. Esses totais variam com a carga e o cenário. Sem medição de quadros efetivamente desenhados, consumo de bateria, Safari real ou 4G físico.
- [Rede simulada](avaliacao-teraclub/precisao/rede.json). O build final retomou a conexão com atraso de 185 ms e sincronizou o relógio na pausa com o espectador de 15 ms.
- [32 sementes](avaliacao-teraclub/precisao/sementes.jsonl) com 1.399.058 amostras, 70 gols, 45 cobranças e zero falhas. O relatório da revisão intermediária c638593 indicou problemas de contato nos jogos 12 e 16. Em 89b7d83 apenas o 16 apresentou falha. A primeira tentativa de desobstrução alterou oito registros. A segunda, limitada às últimas 60 iterações, ainda falhou. A solução final preserva os 31 registros que já passavam e só recalcula uma aproximação bloqueada após esgotar a primeira tentativa. [Jogo 16](avaliacao-teraclub/precisao/recuperacao.json) sem perda de posse indevida. Os dois gols foram preservados e a disputa mudou de oito para sete cobranças. [Lote contínuo](avaliacao-teraclub/precisao/radar.json) com 24 jogos e 1.042.594 amostras sem falhas. As contagens são de outra revisão do motor e não medem desempenho por si mesmas.

## Avaliação após 5cedfd6 · 9,32 de 10

Estimativa técnica de 102,5 pontos em 110, com as mesmas onze áreas e pesos iguais. Os avanços de meio ponto seguem as evidências abaixo. Nenhum aumento por ampliar apenas a duração ou o volume dos testes. As seções anteriores são históricas.

| Área | Antes | Agora | Fundamento e pendência |
|---|---:|---:|---|
| Meu clube | 9 | 9,5 | Uso +0,5. Galeria navegável com acesso ao arquivo certo, gols, saldo e últimos resultados. Títulos sem arquivo ficam apenas na exposição. |
| Escalação | 9 | 9,5 | Uso +0,5. Faixa legível até 768 px com jogador, posição e OVR da carta selecionada. Os nomes no próprio campo continuam pequenos. |
| Importação | 7,5 | 9 | Funcionalidade +1 pela recuperação das notas e uso +0,5 pela alternativa local. Só dois modelos de imagem sintética foram aferidos. O reconhecimento local troca dígitos. |
| Trocas | 9,5 | 9,5 | Contraproposta, concorrência e duas confirmações passaram no emulador. Falta observação com presidentes. |
| Competições | 9 | 9,5 | Integração +0,5. Novos relatórios usam IDs de jogadores. Busca e comparação na tela de 360 px. Dados antigos sem vínculo seguro continuam incompletos. |
| Organização | 9,5 | 9,5 | Painel, políticas e restauração em demo. Recuperação assistida para presidentes. |
| Avisos e rascunhos | 9,5 | 9,5 | Conflito, escolha de versão e leitura sincronizada entre abas, sem fusão entre aparelhos. |
| Responsividade | 9 | 9 | Nove resoluções por navegador. Não testei Safari em iPhone ou iPad físico. |
| Segurança | 9 | 9 | Validação de vínculo e sessão, recuperação e isolamento em emuladores. Não houve auditoria externa. |
| Desempenho e instalação | 9 | 9 | Chromium instalado e aberto em janela independente. O leitor local adiciona aproximadamente 7 MB sob demanda. Cotas de armazenamento dependem do perfil. |
| Copa e TV | 9,5 | 9,5 | Dez páginas, quatro minutos em PiP no Firefox e retorno da minimização no Chromium. Quadros de rede não medem continuidade visual em aparelhos reais. |

### Evidências e reprodução

[Publicação de 68fb8c5](avaliacao-teraclub/leitura-local/render.txt) nos dois serviços Render. Conferidos 62 recursos, login real e leitura local dos três recortes em produção. Após consultar a cota, o teste bloqueou o endpoint de ações e registrou zero tentativas durante a leitura. Cota consultada em 21/12 UTC de 1/3 pessoal e 1/18 do grupo.

- [Escalação](avaliacao-teraclub/leitura-local/escalacao.png), [galeria](avaliacao-teraclub/leitura-local/galeria.png) e [comparação](avaliacao-teraclub/leitura-local/comparacao.png) em 360 px. São capturas do ambiente demo.
- [Gemini](avaliacao-teraclub/leitura-local/gemini.json). Em 21/12 UTC, nova sessão real na versão 0cae059, após uma abertura expirar antes do login. Cota inicial 0/3 e 0/18. Uma chamada com três partes da pasta permissoes, HTTP 200. O comando `node scripts/club-accuracy.mjs resposta-privada.json --fragments` confirmou 4-3-3, 11 nomes, 11 posições, 10/10 OVR, 20/20 atributos, três omissões preservadas e uma linha incerta. A prévia foi descartada. A API de imagem permaneceu igual nesta entrega.
- [Texto local dos três recortes](avaliacao-teraclub/leitura-local/ocr-e-interface.txt). A leitura no dispositivo perdeu acentos, leu um ponto de interrogação como 2 e trocou 75 por 79 em uma linha. Não alimenta o elenco. O teste de navegador monitorou a ausência de chamadas à API de ações durante a leitura.
- [Ensaios](avaliacao-teraclub/leitura-local/ensaios.txt). Nas cinco abas a 1440 × 900 o axe encontrou 133 elementos aprovados, 196 inconclusivos e zero reprovações automáticas de contraste. Na primeira rodada de layout a competição de outro ensaio bloqueou corretamente a formação. Após reabrir a preparação, as 153 combinações passaram isoladamente. Sem dados oficiais de teste.
- [32 partidas](avaliacao-teraclub/leitura-local/sementes.jsonl). A saída de `node scripts/club-seeds.mjs` coincide byte a byte com a referência, incluindo as 1.363.910 amostras de renderização, quatro velocidades e zero falhas. Os três caminhos de saída do amistoso passaram com Liga e Copa.

- [Transmissão nas quatro velocidades](avaliacao-teraclub/leitura-local/transmissao.jsonl) com reconexão e 41.628 quadros. Em um ensaio distinto, [dez páginas](avaliacao-teraclub/leitura-local/tv.json) receberam 7.171 entregas até o fim da primeira partida, com início da segunda. No teste acelerado foram 72 mil entregas. As contagens variam com o ritmo e a duração da partida.
- [Histórico de 200 temporadas](avaliacao-teraclub/leitura-local/salvamento.txt). A tentativa inicial anônima excedeu a cota. Em perfil persistente houve erro de gravação com 30.400 blocos. Uma reprodução sintética mostrou o limite de arquivos abertos do Chromium. Após agrupar até 80 jogos por bloco arquivado, a mesma carga persistente passou com 3.800 blocos, 601.699.406 bytes e 304 mil súmulas conferidas, geradas a partir de uma temporada de referência. A cota de janelas anônimas continua dependendo do navegador. O teste de compatibilidade cobriu arquivos menores antigos e novos, inclusive cópia e ponto de restauração.
- [Arquivos modificados](avaliacao-teraclub/leitura-local/arquivos.txt). Para repetir o teste do TTS, prepare a posição natural de Fubuki como ZAG no emulador. Uma rodada prévia deixou VOL no cadastro de teste e exigiu essa reposição antes da verificação.

## Avaliação de 0cae059 · 9,05 de 10

[Produção verificada](avaliacao-teraclub/permissoes/render.txt). Os dois serviços Render ativaram 0cae059. Os 56 recursos consultados foram idênticos ao build e aos arquivos da TV. A API apontou para produção. O login administrativo mostrou 13 clubes e os dois controles separados, ambos fechados para os presidentes durante a verificação. Nenhuma configuração real foi alterada.

Estimativa de maturidade com os mesmos pesos. A soma passou de 99 para 99,5 em 110. O arredondamento é feito após dividir por 11. A avaliação anterior abaixo fica como histórico.

| Área | Antes | Agora | Evidência e limite |
|---|---:|---:|---|
| Meu clube | 9 | 9 | Faixa nas cores do clube, escudos e 143 cartas nas 13 identidades. Falta medir contraste com personalizações externas. |
| Escalação | 9 | 9 | 153 combinações, clique, toque simulado e mouse. As cartas ainda têm texto pequeno em 360 px. |
| Importação | 8,5 | 7,5 | Menos um ponto de funcionalidade. A segunda amostra real perdeu as notas. A prévia tática protege o cadastro. |
| Trocas | 9 | 9,5 | Mais meio ponto de uso. Filtro de pendentes e contraproposta testados com duas sessões. Falta uso pelos presidentes. |
| Competições | 9 | 9 | Bloqueio, arquivo, confronto e reabertura em demo. Legados ambíguos continuam sem associação forçada. |
| Organização | 9 | 9,5 | Mais meio ponto de controle. Permissões separadas, bloqueios e auditoria. Recuperação de presidente ainda assistida. |
| Avisos e rascunhos | 9 | 9,5 | Mais meio ponto de integração. Leitura propagada entre abas, conflito e descarte testados. Sem fusão entre aparelhos. |
| Responsividade | 9 | 9 | 45 telas em cada motor, Chromium e WebKit Linux. Sem Safari físico. |
| Segurança | 9 | 9 | Escritas diretas e elevação recusadas em demo, senha antiga e sessão revogada rejeitadas. Sem auditoria independente. |
| Desempenho e instalação | 9 | 9 | Instalação Chromium em perfil temporário, janela independente e offline. Rede móvel pendente. |
| Copa e TV | 9,5 | 9,5 | 32 jogos sem falhas, PiP no Firefox por 180 segundos com 6.630 quadros de rede. Isso não mede quadros apresentados ou uma partida inteira. |

### Evidências desta rodada

- [Ensaios](avaliacao-teraclub/permissoes/ensaios.txt), [arquivos do merge](avaliacao-teraclub/permissoes/arquivos.txt), [escalação](avaliacao-teraclub/permissoes/escalacao.png) e cabeçalhos em [360](avaliacao-teraclub/permissoes/hero-360.png), [768](avaliacao-teraclub/permissoes/hero-768.png) e [1440](avaliacao-teraclub/permissoes/hero-1440.png).
- [32 sementes](avaliacao-teraclub/permissoes/sementes.jsonl). Reproduza com `node scripts/club-seeds.mjs` ou acrescente o índice 0 a 31. Quatro velocidades, 1.363.910 amostras, 82 gols e nove cobranças de desempate. Os primeiros 24 registros coincidem com o arquivo da rodada anterior.
- [Gemini real antes da correção](avaliacao-teraclub/permissoes/gemini.json). Um pedido com três recortes JPEG de qualidade 94, 24 e 62 em uma única montagem. HTTP 200, formação 4-3-3, 11/11 nomes e posições, 0/10 OVR, 0/20 notas individuais, 3/3 ausências preservadas. Uma linha marcada incerta. A resposta observada foi a prévia filtrada pelo servidor. Não há evidência suficiente para atribuir a perda ao modelo ou ao filtro. Nenhuma aplicação ao elenco.
- A conta administrativa chegou a 3/3 solicitações do dia UTC, grupo 3/18 no ensaio. Após o ajuste de instruções e conversão estrita de inteiros textuais, houve apenas testes locais. Após renovar a cota, enviar as três partes juntas, sem salvar. Aferir a resposta com `node scripts/club-accuracy.mjs arquivo-local.json --fragments`. Nunca incluir imagem pessoal, token ou senha nos relatórios.

## Validação após cb44db6 · 9,00 de 10

Esta seção atualiza as avaliações anteriores. Uso a mesma escala de cinco quesitos de até dois pontos por área, com o mesmo peso. A nota é uma estimativa técnica, não uma certificação. Total de 99/110 frente aos 95/110 anteriores. Mantive as notas sem evidência de avanço e registrei apenas os acréscimos abaixo.

| Área | Anterior | Atual | Evidência e limite |
|---|---:|---:|---|
| Escalação | 9 | 9 | Teclado, foco, contraste e movimento reduzido aprimorados. Faltam aparelhos físicos. |
| Organização | 9 | 9 | Login real da organização, permissões e restauração no emulador. Recuperação assistida. |
| Trocas | 9 | 9 | Concorrência e contrapropostas verificadas localmente. Falta teste de uso pelos presidentes. |
| Importação | 6,5 | 8,5 | Integração +1 e evidência +1. Resposta 200 real após um 503. A amostra sintética não representa a diversidade de prints reais. |
| Meu clube | 9 | 9 | Arena com camada escura para cores claras. Faltam mais personalizações reais. |
| Competições | 8,5 | 9 | Integração +0,5. Confrontos via ID e cadastro congelado. Não há como identificar sem ambiguidade todos os legados incompletos. |
| Avisos e rascunhos | 8,5 | 9 | Proteção +0,5. Duas abas disputaram o mesmo rascunho. Não há fusão automática entre dispositivos. |
| Responsividade | 9 | 9 | Cinco abas e nove tamanhos em Chromium e WebKit Linux. WebKit não certifica Safari ou iOS. |
| Segurança e dados | 9 | 9 | Escopo de backend mantido e erros do provedor tratados sem retornar detalhes privados. Falta revisão independente. |
| Desempenho e instalação | 8,5 | 9 | Integração +0,5. Instalação em perfil temporário Chromium e janela standalone verificadas. Não medi desempenho em rede celular. |
| Copa e TV | 9 | 9,5 | Evidência +0,5. PiP abriu e fechou no Firefox 162 com 2.277 quadros de rede em 90 segundos. Chromium recebeu 94 quadros em outra aba e 105 minimizado, em janelas de 3,5 segundos. Falta ensaio físico prolongado. |

### Evidências da versão

- [Teste real de IA](avaliacao-teraclub/sincronizacao/gemini.json). No projeto de produção, a organização leu o [print fictício](avaliacao-teraclub/expansao/elenco-ficticio.png) sem aplicar a prévia. Formação 4-3-3, 11/11 nomes exatos, 11/11 posições, 11/11 OVR, 20/20 notas, 2/2 ausências respeitadas e nenhum atributo adicional. A primeira chamada falhou com 503 genérico, sem causa confirmada. A segunda respondeu 200 após a troca da chave, a publicação e o intervalo entre tentativas. A aferição usa scripts/club-accuracy.mjs com o JSON de resposta. Não requer upload de credenciais. As duas tentativas contam para os limites internos de três por conta e dezoito por grupo no dia UTC.
- [Resultados locais](avaliacao-teraclub/sincronizacao/ensaios.txt) e [captura da escalação](avaliacao-teraclub/sincronizacao/escalacao.webp). A bateria do TeraClub inclui 153 combinações de largura e formação, 143 retratos, edição concorrente e reconexão. O axe encontrou 127 elementos aprovados e 192 inconclusivos em cinco telas a 1440 × 900. Sem reprovações automáticas, ainda há gradientes e animações a conferir manualmente.
- [Radar antes e depois do primeiro merge](avaliacao-teraclub/sincronizacao/radar.json). No lote original, 13 divergências na probabilidade dos pênaltis, duas defesas sem posse final e 106 amostras de posse distante passaram a zero. O ensaio separado de 208 cobranças verificou o contato real do goleiro. A versão concorrente 7fcd81c manteve essas correções e mostrou uma ocorrência adicional em uma falta. A nova rota contorna o companheiro sem deslocamento instantâneo e sem relaxar a condição de chegada.

- [Regressão combinada](avaliacao-teraclub/sincronizacao/radar-combinado.json). Nas 24 partidas com quatro velocidades, positionNotReady passou de uma ocorrência a zero. A execução corrigida teve 1.054.541 amostras de renderização e nenhuma falha. O lote mudou de 63 para 61 gols e de 9 para 38 cobranças de desempate. Os totais descrevem esses ensaios, sem comprovar equivalência estatística da jogabilidade. O caso isolado pode ser repetido com `node scripts/club-free-kick.mjs`.

### Controle por partida e produção

A sequência de sementes do lote contínuo divergiu no jogo 5, logo após a falta do jogo 4. Para separar esse efeito, repeti a regressão com [as 24 sementes originais](avaliacao-teraclub/sincronizacao/sementes.json), uma partida por chamada a runRadarRegression, com start igual a n, end igual a n + 1, seed igual a startSeed, stress ativo e velocidades 0,5 / 1 / 2 / 4. Resultado de 1.026.275 amostras de renderização sem falhas, 63 gols e nove cobranças de desempate no jogo 8, mesmos totais da referência 7fcd81c. Isso não garante igualdade lance a lance.

O merge 7d2ec67 foi publicado e preservado pelo merge concorrente a529600. O Render confirmou a529600 na Copa e 7fcd81c na TV, cuja pasta tv permaneceu idêntica. Os [56 recursos públicos](avaliacao-teraclub/sincronizacao/render.txt) coincidiram byte a byte com a cópia local. A API /club/config respondeu em produção e a tela de login abriu sem estouro horizontal em 360 × 800, 768 × 1024 e 1440 × 900. [Arquivos das duas integrações](avaliacao-teraclub/sincronizacao/arquivos.txt).

## Revisão de posições após c7d51f3

[Captura do TTS após trocar Fubuki de ZAG para LD](avaliacao-teraclub/continuacao/tts-posicoes.png). O ensaio usa o emulador, sem dados da competição real. A posição natural permanece ZAG até uma edição explícita. O teste também alterou posição natural e pé, salvou e verificou a persistência após recarga. Para reproduzir, use os emuladores e o build de teste descritos no guia. Antes das trocas, com uma segunda instância local do mesmo backend em PORT=8901, execute `node scripts/club-positions.mjs ../acessos-demo.jsonl`.

- Na revisão passaram 153 combinações de formação e largura, 45 telas, mouse, toque emulado, 85 combinações na Copa, proposta, contraproposta, arquivo e reabertura. O backend recusou mudança de atributo escondida em edição de posição, conversão de goleiro e mudança de pé de atleta recebido. O carregamento sob demanda de Competições reduziu a entrada do TeraClub a 11,63 kB gzip.
- Após remover a transição do fundo dos botões, axe em 1440×900 imediatamente após trocar de aba registrou 111 verificações de contraste aprovadas, 170 inconclusivas e zero violações detectadas. Não equivale a auditoria completa.
- Em convite isolado no Render, sem competição oficial, o espectador viu ENCERRADA 6.533 ms depois de pular o amistoso. O organizador conseguiu encerrar o canal. O teste consultou #status com intervalo de 250 ms e trouxe o espectador para frente. A espera anterior dependia do ciclo de animação em aba oculta ou procurava o texto em #phase. Uma repetição bem-sucedida não exclui atrasos maiores.
- Firefox 162 em Linux abriu e fechou o PiP no ensaio local. Safari e sessão prolongada em dispositivos físicos continuam sem certificação. Gemini permanece desligado até o titular configurar a chave restrita no Render pelo procedimento do guia.

## Entrega em produção · 20/12/2026

[Merge 33c5c7e](https://github.com/Bnpm1/copa-tera/commit/33c5c7e2f1a3730f4b9a9a65df8fe7fed9de2529) · [Medições e arquivos alterados](avaliacao-teraclub/continuacao/testes.json) · [42 respostas HTTPS](avaliacao-teraclub/continuacao/render.txt) · [Operação](TERACLUB.md)

O Render publicou os dois serviços. Comparei byte a byte as três entradas da Copa, todos os arquivos JS e CSS compilados e os arquivos públicos da TV. O endpoint de configuração passou de 503 para 200 com a origem da Copa. O Firebase confirmou a base gratuita, as regras e os vínculos. A carga inicial foi feita uma vez pelo administrador a partir do cadastro da Copa, sem tocar em saves particulares.

### Pontuação comparável

A referência é a matriz de dez itens por dimensão da avaliação original, mantida abaixo como histórico. Cada item exige evidência. Uma nota de cobertura em Chromium não representa satisfação dos presidentes nem certificação em todos os dispositivos.

| Dimensão | 54104bf | Publicação | Fundamento e limite |
|---|---:|---:|---|
| Visual | 8 | 8 | As oito características anteriores permanecem e o recorte agora coincide com a Copa. A análise automatizada de contraste em 1440×900 teve 112 elementos aprovados e 168 inconclusivos após as transições. A primeira amostra detectou contraste baixo na transição da navegação. Faltam inspeção completa e opinião dos presidentes. |
| Responsividade | 10 | 10 | Todos os cinco tamanhos originais e quatro novos passaram nos dois critérios. 45 vistas e 153 combinações de posição, sem estouro, com onze IDs, um goleiro e limite de 1% de interseção. Somente Chromium. |
| Funcionalidade | 9 | 9 | Nove fluxos demonstrados novamente. Gemini real permanece desligado. |
| Desempenho | 8 | 8 | Entradas da Copa e do TeraClub em 149,13 e 11,99 kB gzip. Importação sob demanda em 2,21 kB. As dependências são adicionais. Mantidos os demais critérios. Faltam saldo medido e duração prolongada em aparelho físico. |
| Segurança | 9 | 10 | Dez verificações da matriz. Com o Firebase real, as regras barraram a leitura de vínculo alheio e o acesso sem autenticação. A API recusou função administrativa ao presidente. Regras de escrita e concorrência testadas em emuladores. A nota mede estes testes, sem auditoria independente. |
| Integração | 9 | 9 | Os 14 logins reais leram o mesmo cadastro. A prova de campeonato completo até reabertura com edições e trocas foi local. Nenhuma partida fictícia entrou no histórico oficial. |

A meta conjunta de 9,50 não foi comprovada.

### Evidência por área

| Área | Evidência | Limite |
|---|---|---|
| [Meu clube](avaliacao-teraclub/continuacao/1440-0.png) | Onze retratos por clube, troca de senha, alternância entre 13 clubes e reentrada em perfil persistente. | Troca de senha em emulador. Código real de recuperação administrativa validado sem envio de e-mail. |
| [Minha escalação](avaliacao-teraclub/continuacao/1440-1.png) | Mesmo componente de Times, nove comparações diretas do CFC, arraste por mouse e toque simulado, clique, proteção do goleiro. [Celular](avaliacao-teraclub/continuacao/360-1.png) · [Tablet](avaliacao-teraclub/continuacao/768-1.png). | As posições e o tamanho das cartas se adaptam ao campo. Falta toque em aparelho físico. |
| [Importar por IA](avaliacao-teraclub/continuacao/1440-2.png) | Compressão, campos reconhecidos, incerteza, vínculo manual, prévia, descarte, 429 simulado e indisponibilidade real 503. | Sem inferência real. A permissão ampla para gestão de APIs foi bloqueada. |
| [Central de trocas](avaliacao-teraclub/continuacao/1440-3.png) | Comparação de 31 atributos, contraproposta, histórico, proteção de recebidos, duplicidade, disputa pelo mesmo jogador e IDs preservados. | Operações mutáveis em emuladores. Apelidos completamente diferentes ainda exigem conferência humana. |
| [Competições](avaliacao-teraclub/continuacao/1440-4.png) | Preparação, bloqueio, placar, arquivo de escalações e reabertura. | A página pública está em preparação. Rankings dependem dos resultados enviados. |
| CopaTera | Painel real autorizado, presidente bloqueado. 85 vistas de Times, três saídas de amistoso até Liga e Copa, 4.560 jogos restaurados, 9.592.321 bytes conferidos. | A restauração foi local. Não houve migração de usuários nem de históricos particulares. |
| [TeraTV](avaliacao-teraclub/continuacao/tv.png) | No Render, dois perfis de ensaio, histórico, Enter e Shift+Enter, retorno do nick, cinco larguras, abertura e fechamento do PiP, miniatura forçada e encerramento. | Chromium em Linux. A miniatura fica dentro da página. Safari, outros sistemas e suspensão do computador não certificados. |

**Motor.** O marcador travava entre companheiros no escanteio. O desvio agora afasta um jogador livre quando a obstrução persiste. Com a mesma semente de 24 jogos, positionNotReady e missingAerialContest passaram de uma ocorrência cada para zero. O pico de deslocamento manteve 2,95719. Foram 505.641 amostras e 56 gols contra 511.020 e 51. Outra semente somou 12 jogos e 250.627 amostras sem falhas. O teste de regressão manteve as mesmas asserções. O balanceamento completo também passou.

**Transmissão.** Em convites de ensaio na versão pública, com Chromium em janela num display Linux virtual, foram 107 quadros ao trocar a aba, 129 ao voltar, 93 minimizado e 96 ao restaurar em janelas de 3,5 s. Os estados de visibilidade e foco foram consultados diretamente. Na primeira execução, o clique adicional para fechar o convite ocorreu sob uma sobreposição após o apito final. O navegador fechou e a TV encerra salas órfãs após 90 segundos. Nas repetições, a entrega dos quadros continuou nas quatro situações, mas o teste acoplado ao fim antecipado do amistoso não confirmou encerramento. Na última observação, dois segundos após pular, a TV ainda mostrava PAUSADA. A Copa pausa enquanto calcula lances restantes. O teste local de fim antecipado até Liga e Copa passou. A suíte separada de chat encerrou o canal pelas ações da interface.

Localmente, o relay acelerado entregou 72.000 quadros e as quatro velocidades totalizaram 41.667. Dez páginas receberam 6.781 até o jogo seguinte em teste separado. Outro ensaio de 65,924 segundos mediu 7.560 quadros e 9.727.730 bytes com dez espectadores. A latência local de 410 amostras teve mediana de 35,63 ms e p95 de 78 ms. Com atrasos simulados de 15 e 185 ms, o espectador lento reconectou e os dois relógios pausaram em 04:32. A TV preserva WebSocket e WebRTC. Não há sinal de que o worker consiga impedir descarte de aba pelo sistema.

## Registro histórico da versão anterior · substituído pela entrega acima


Referência de 19/12/2026. Base Git [6dcc53e](https://github.com/Bnpm1/copa-tera/commit/6dcc53e), código [c57ef0b](https://github.com/Bnpm1/copa-tera/commit/c57ef0b), merge [34d4292](https://github.com/Bnpm1/copa-tera/commit/34d4292). [Operação, contas, cotas, rollback e testes](TERACLUB.md) · [Resultados medidos](avaliacao-teraclub/testes.json).

## Antes e depois

A nota mede **cobertura de aceitação da expansão**. Cada item demonstrado vale um ponto. Pendências ou testes incompletos valem zero. Ausência de TeraClub na base vale zero nos itens exclusivos do novo site. As notas anteriores da IA do jogo e da revisão das 55 telas têm outra metodologia. A meta conjunta de 9,50 não foi demonstrada.

| Dimensão | Base | Atual | Critérios com evidência e pendências |
|---|---:|---:|---|
| Visual | 0/10 | 8/10 | Novos elementos verificados na central e na escalação — escudo, cores, nome, resumo de OVR, títulos, retratos, destaque da seleção e campo com onze cartas. Faltam avaliação dos presidentes e auditoria completa de contraste. |
| Responsividade | 0/10 | 10/10 | Um ponto por largura com cinco abas sem estouro horizontal e um por largura com 17 formações válidas no CFC, 11 cartas e interseção de até 1% por par. Larguras 390, 768, 1024, 1366 e 1920 px em Chromium Linux. Não extrapolar para outros navegadores ou dispositivos físicos. |
| Funcionalidade | 0/10 | 9/10 | No TeraClub passaram login, reentrada, edição de identidade, formação, inversão em campo, confirmação, troca com contraproposta, prévia corrigível com resposta simulada e consulta ao arquivo. Falta OCR multimodal de uma imagem real pelo provedor. |
| Desempenho | 2/10 | 8/10 | Antes e depois, build e entrada da Copa comprimida abaixo de 155 kB. Agora também TeraClub abaixo de 12 kB gzip no arquivo de entrada, isolamento dos SDKs da carreira privada, nenhum bloco maior que 500 kB, relay com 72 mil entregas em dez conexões, dez páginas até o jogo seguinte e mais de 15 quadros em 3,5 s com rAF suspenso. Faltam consumo medido numa cota real e teste físico de longa duração. |
| Segurança | 1/10 | 9/10 | Isolamento de carreira já existia. Foram validados vínculo por UID, recusa de edição alheia, recusa de promoção a administrador, proibição de escrita direta, senha antiga revogada por recuperação, bloqueio de nomes duplicados, recusa de segundo aceite e cota persistente da IA. Falta validar as permissões no projeto real. |
| Integração | 1/10 | 9/10 | Cadastro compartilhado entre Copa e Liga preservado. Hoje há ainda assinatura do cadastro oficial, duas confirmações visíveis na Copa, atualização de nome, formação e onze por time na abertura da TV, resultado no TeraClub, arquivo e reabertura. Falta repetir com Firebase real e os endereços públicos. |

A coluna base dá crédito somente a critérios da expansão verificáveis na base. Os seis ensaios novos de desempenho não medidos no checkout inicial não indicam que os recursos anteriores falhavam. Não há média geral de satisfação atribuída ao grupo.

## Evidências

- [Central](avaliacao-teraclub/central.png) · [Escalação](avaliacao-teraclub/escalacao.png) · [Tablet](avaliacao-teraclub/tablet.png). Capturas do emulador. A escalação usa os esquemas da Copa e os retratos do projeto. O rodapé saiu da posição fixa depois que a inspeção revelou cobertura parcial do goleiro.
- O script de modelo confirmou a paridade do módulo gerado. 13 clubes por 17 formações, com 11 IDs distintos e goleiro. O teste de saves conferiu migração, restauração e diferença de OVR na Liga. O de regras conferiu isolamento, limpeza, Unicode, escrita antiga e fragmento ausente.
- 14 contas novas no Auth emulado. Dois presidentes e o organizador em contextos distintos. Login após recarga, desconexão e retorno, edição, confirmações, troca com contraproposta e leitura do histórico. O teste de recuperação trocou a senha de REU, recusou o token e a leitura anteriores e aceitou a nova sessão. Não houve envio real de e-mail.
- Duas propostas concorreram por um mesmo atleta em transações do Firestore emulado. Exatamente uma venceu. O conjunto dos 143 registros, com atributos e IDs, permaneceu idêntico após ordenar. Edição, oferta obsoleta, segundo aceite e edição durante a disputa foram recusados. O arquivo congelado foi comparado aos clubes de entrada.
- O ensaio da IA confirmou imagem comprimida, serviço desligado (503), cota local (429), resposta simulada com posição desconhecida, correção, vínculo e descarte. O cliente não salva automaticamente. O OVR sugerido é informativo. Não se deduzem 31 atributos a partir de uma nota.
- Na prévia compilada em localhost, duas confirmações chegaram à Copa. A TV recebeu os nomes alterados, 4-4-2 e 22 jogadores. PiP nativo abriu. A automação simulou a aba oculta suprimindo requestAnimationFrame e disparando visibilitychange, e recebeu 105 quadros em 3,5 s. Isso não valida suspensão real pelo sistema operacional. A partida de pontos corridos terminou, foi arquivada e a preparação reabriu.
- A suíte da TV passou em chat com cinco larguras, perfil restaurado inclusive após limpar a cópia de localStorage, sala e carteira, quatro formatos de chaveamento (85 jogos), relay acelerado de 72.000 entregas e dez páginas Chromium (14.071 quadros, reconexão de espectador e organizador, segundo jogo). O amistoso rápido, pulado e natural passou até Liga e primeira partida da Copa.
- O teste de frames entregou 41.667 quadros nas quatro velocidades. A primeira tentativa reutilizou o nick de retorno com tokens aleatórios distintos e foi recusada. O teste corrigido mantém o token. Os testes antigos de chat e perfil foram adaptados ao login persistente já presente no projeto. O teste da TV de dez páginas passou a usar a carta e o controle de velocidade visíveis. As execuções longas ocorreram ao longo do desenvolvimento. A jornada de integração, autenticação e chat foi repetida com os SDKs finais.
- O build passou com pré-build. JS principal da Copa passou de 390,22 para 397,87 kB e de 147,88 para 150,38 kB gzip. O JS próprio da entrada TeraClub tem 27,53 kB e 9,92 kB gzip. Os arquivos de dependências e os ativos adicionais estão no JSON. Os pacotes de autenticação e Firestore são carregados só no acesso oficial. Os dois manifestos de produção tiveram zero alertas no npm audit consultado.
- **Regressão do motor com duas falhas preexistentes.** Em `npm run test:radar`, a base e a versão com escalação manual produziram saídas idênticas, código de saída 1. Foram 24 partidas, 2.271 minutos simulados, 9.243 fases, 511.020 amostras e 51 gols. Persistem uma ocorrência de `positionNotReady` e uma de `missingAerialContest`. A comparação dos relatórios integrais está no JSON. Os critérios de validação do motor não foram relaxados.

## Restrições de uso

O administrador deve configurar o Firebase, ligar a API no Render e provisionar as contas reais. O script de recuperação requer acesso administrativo confiável. O Firestore acompanha a Copa presencial, sem publicação das carreiras particulares. A assinatura de um documento único foi escolhida para este grupo de 13 clubes. Consultas maiores, mais de uma competição simultânea ou escudos pesados exigiriam rever esse limite. A lista de ofertas recentes é visível aos membros. A auditoria detalhada é reservada ao administrador.

A ativação real, a identificação da conta administrativa, as cotas remanescentes, a disponibilidade regional do Gemini e os testes em tablets físicos, Safari e Windows não foram certificados. Nenhum plano pago foi contratado e nenhum faturamento foi habilitado.

## Publicação verificada

O GitHub recebeu a integração em `34d4292229e3bb3f1a914f72ce2eff4d85fc5e28`. O Render atualizou os dois serviços. Conferi por HTTPS os [20 recursos](avaliacao-teraclub/render.txt) listados, inclusive entrada da Copa, modo oficial, TeraClub, JS e CSS da TV. Todos coincidiram byte a byte com os arquivos validados. A coluna final do arquivo indica igualdade. Inicialmente o Chromium do ambiente rejeitou a cadeia TLS do proxy. Repeti a leitura no navegador entregando os corpos obtidos por curl com verificação TLS e tipos de conteúdo definidos no teste. Esse ensaio não comprova o transporte direto do navegador nem CORS em produção.

A Copa e a TV abriram. **O TeraClub e a administração estão publicados, mas sem login ativo.** A consulta pública a `/club/config` no servidor da TV com a origem da Copa retornou HTTP 503 e a mensagem “A organização ainda não ativou o TeraClub.” Conectar Firebase e Render e concluir [as etapas de ativação](TERACLUB.md) antes de distribuir o link aos amigos. As credenciais de teste são descartáveis e não abrem a produção.

## Comparação das cartas após 54104bf

[Ver os nove pares do CFC em 4-3-3](avaliacao-teraclub/cartas-cfc.jpg). Cada par mostra o campo da Copa à esquerda e o TeraClub à direita. O Chromium capturou os campos completos do build de a6fa17a. Em telas curtas, parte do campo pode exigir rolagem. A Copa reorganiza as cartas em duas colunas nas duas menores larguras. O TeraClub conserva as posições para o arraste.

Em 360×800, 390×844, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900, 1600×900 e 1920×1080, scripts/club-compare.mjs verificou nomes, retratos e recortes dos onze atletas. Os botões têm fundo transparente, sem imagem, borda ou sombra retangular. O tamanho e a posição variam conforme o campo. As 17 formações passaram nas nove resoluções no TeraClub.

O ensaio de duas sessões, as 14 contas e as trocas usaram Auth e Firestore emulados. A TeraTV local passou com dez espectadores, reconexão, segundo jogo e PiP. Em ensaio acelerado separado, o relay entregou 72.000 quadros para dez espectadores no total. A API pública respondeu 503 com a origem da Copa. A ativação e a validação em produção dependem da sessão administrativa.

## Expansão após 3b0922e

Código funcional em 7fcf17b. [Capturas e resultados](avaliacao-teraclub/expansao/). Testes de escrita apenas no projeto descartável demo-copa-tera. As telas de campeonatos mostram partidas locais. O JSON de npm run test:radar, da primeira chave até a última sem quebra de linha nem avisos do npm, tem SHA-256 a520669d23b6ee2bc6fbaa9d89a9b2a2bc564458fba7acf2e049a7bd83fae3f8 em 3b0922e e na expansão. A suíte de 24 partidas falhou com 13 ocorrências de penaltyResult, 2 de penalty e 106 de detached. O motor permanece intacto. Não houve positionNotReady nem missingAerialContest nesse recorte.

### Nota após a publicação · 8,64 de 10

A estimativa de maturidade anterior era 7,86. Para tornar a reavaliação verificável, usei cinco quesitos de 0 a 2 por área, em passos de 0,5. Dois pontos indicam que o fluxo central funcionou no cenário testado. Um ponto indica demonstração parcial. Zero indica ausência de comprovação. A média é simples, 95 pontos em 110 possíveis. Trata-se de uma avaliação técnica com julgamento qualitativo. A régua histórica de cobertura de aceitação no início deste documento permanece separada. A comparação com a estimativa anterior é indicativa.

| Área | Fluxo | Proteções | Clareza | Integração | Evidência | Nota | Limite observado |
|---|---:|---:|---:|---:|---:|---:|---|
| Minha escalação | 2 | 2 | 2 | 2 | 1 | 9 | 153 combinações e gestos emulados. Falta testar toque prolongado em aparelhos reais. |
| Organização | 2 | 2 | 1,5 | 2 | 1,5 | 9 | O bloqueio chega à segunda sessão e o backup restaurou a formação. Recuperação assistida e restauração limitada ao elenco compatível. |
| Trocas | 2 | 2 | 1,5 | 2 | 1,5 | 9 | Concorrência e expiração verificadas. Falta observar presidentes reais usando filtros e confirmação dupla. |
| Importar por IA | 1,5 | 2 | 1,5 | 1 | 0,5 | 6,5 | Corte, envio local, revisão simulada e limites passaram. Sem inferência real nem índice de acerto. |
| Meu clube | 2 | 2 | 1,5 | 2 | 1,5 | 9 | Estádio e 143 retratos conferidos. Faltam testes de leitura das cores escolhidas pelos presidentes. |
| Competições | 2 | 2 | 1,5 | 1,5 | 1,5 | 8,5 | O arquivo local e a origem dos jogos são navegáveis. Renomeações podem quebrar o histórico por nome. Os destaques premiam participação em gols. |
| Avisos e rascunhos | 2 | 1,5 | 1,5 | 2 | 1,5 | 8,5 | Recarregar, desfazer, refazer e descartar passaram. Falta resolver edições concorrentes em duas abas da mesma conta. |
| Responsividade | 2 | 2 | 1,5 | 2 | 1,5 | 9 | Cinco abas em nove resoluções em Chromium e Firefox. Safari e tablets físicos pendentes. |
| Segurança e dados | 2 | 2 | 1,5 | 2 | 1,5 | 9 | Regras, revogação, proibição de edição cruzada e backups privados passaram localmente. Sem auditoria independente. |
| Desempenho e instalação | 2 | 2 | 1,5 | 1,5 | 1,5 | 8,5 | Entrada de 11,49 kB gzip, sem contar dependências compartilhadas. Fallback offline testado. Instalação pelo sistema operacional e partida a frio ainda pendentes. |
| Integração Copa e TV | 2 | 2 | 1,5 | 2 | 1,5 | 9 | Copa local, TeraClub e TV sincronizados. Falta sessão prolongada em hardware real. As falhas preexistentes do motor seguem abertas. |

### Evidências e alcance

- [Resultados de teste](avaliacao-teraclub/expansao/resultados.txt), [41 arquivos do merge](avaliacao-teraclub/expansao/arquivos.txt), [55 recursos conferidos](avaliacao-teraclub/expansao/render.txt) e [tela pública](avaliacao-teraclub/expansao/entrada-render.webp). A API devolveu HTTP 200 para a origem da Copa com demo falso e o projeto esperado. Na conferência final usei um perfil descartável com as autoridades de certificação do ambiente de teste. O login carregou e o serviço de instalação ficou pronto nas três larguras públicas. Não foi feito novo login com senha real.
- [Meu clube](avaliacao-teraclub/expansao/1440-0.webp), [escalação](avaliacao-teraclub/expansao/1440-1.webp), [radar](avaliacao-teraclub/expansao/radar.webp), [importação](avaliacao-teraclub/expansao/1440-2.webp), [trocas](avaliacao-teraclub/expansao/1440-3.webp), [competições](avaliacao-teraclub/expansao/1440-4.webp), [partida arquivada](avaliacao-teraclub/expansao/arquivo.webp), [celular](avaliacao-teraclub/expansao/360-1.webp) e [tablet](avaliacao-teraclub/expansao/768-1.webp).
- O teste de contraste axe em Chromium a 1440 × 900 somou 126 elementos aprovados, nenhum reprovado automaticamente e 191 inconclusivos. As colunas no registro são violações, aprovações e itens incompletos. Falta inspeção manual de gradientes, cartas e transições.
- O Chromium com gerenciador de janelas no Linux recebeu 102 quadros em outra aba, 161 no retorno, 92 minimizado e 175 restaurado em amostras de 3,5 segundos. São entregas de rede, sem garantia de FPS de desenho. O teste separado com animação suspensa recebeu 103 quadros. PiP abriu e fechou em Chromium e Firefox 162.0.1. Miniatura alternativa verificada no Chromium. Suspensão do aparelho e descarte de abas pelo sistema não têm garantia de continuidade.
- A ingestão de prints reais depende da chave restrita no Render. A suíte usa imagens artificiais, simulação de resposta, cota e edição manual. Nenhum resultado simulado foi contabilizado como reconhecimento real.

No ensaio adicional com [print fictício](avaliacao-teraclub/expansao/elenco-ficticio.png), o navegador produziu um JPEG, recebeu uma resposta simulada com 11 linhas e apresentou 20 atributos. O teste exigiu que nomes e vínculos duplicados impedissem aplicar a prévia. O rascunho final foi descartado. O teste de dez páginas da TV registrou 5.701 entregas, uma reconexão de espectador, reconexão do organizador, pausa, segundo jogo e encerramento. Este total depende do ritmo do navegador e da partida. O ensaio separado de relay acelerado entregou 72.000 de 72.000 quadros a dez clientes.

A suíte tv-frames recebeu 22.266, 10.594, 5.396 e 2.940 quadros nas velocidades 0,5×, 1×, 2× e 4×, respectivamente. Foram 41.196 no total. As quatro verificações de sequência e de posição após reconexão passaram. O limite por passo normalizado permaneceu abaixo de 3. A quantidade de amostras varia com a linha do tempo do motor.

O teste single-save.cjs compactou e recuperou 200 temporadas, 304.000 súmulas e 636.505.545 bytes em armazenamento local. Conferiu a ordem e o conteúdo por hash. A carga reaproveita 1.520 partidas simuladas com identificadores de edição distintos. Não representa 304 mil simulações nem teste de uso da nuvem.

# Copa Tera, Liga Tera e Tera TV | Revisão de PC de 17/12/2026

| Área | Visual | Adaptação ao PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,83 | 8,88 | 8,83 |
| Liga Tera | 8,67 | 8,78 | 8,67 |
| Tera TV | 8,91 | 8,95 | 8,91 |
| Motor de jogo | — | — | 8,93 |

As notas são julgamentos de produto. Cada linha considera hierarquia e legibilidade, uso do espaço em diferentes monitores e facilidade para concluir a tarefa. A nota geral de uma tela inclui também estabilidade e fluxo de uso. Cada área usa média simples de suas linhas. A edição anterior usou outros tamanhos e critérios e pode ser consultada [no histórico](https://github.com/Bnpm1/copa-tera/blob/f54c8808dac5bfe0ca9680a17a85a4e2d18b7ced/AVALIACAO-IA-MENUS.md).

## O que foi validado

- **IA** — 32 jogos de estresse com semente 72291, 12.394 fases e 180 s regulamentares a 1×. Foram 89 bloqueios de chute no trajeto e 69 contatos em passes, sendo 52 desvios e 17 domínios. A leitura na saída da bola mudou o vencedor de 13 das 152 disputas aéreas. Pico de deslocamento de 5,59 unidades por quadro após corrigir as corridas de faltas levantadas. Os 142 gols são de uma bateria com disparidades extremas de força.
- **Equilíbrio** — Em 500 simulações rápidas com OVR igual foram 186 vitórias do time A, 135 empates e 179 vitórias do B. Com vantagem de 5 para B, foram 182, 118 e 200. Os 17 esquemas ficaram entre 47,8% e 52,9% de aproveitamento com vitória valendo 1 e empate 0,5. As partidas rápidas não calculam todas as trajetórias do radar.
- **PC** — O Chromium percorreu 52 estados em 1024, 1280, 1366, 1440 e 1920 px, totalizando 260 combinações distintas. Nenhuma página excedeu a janela. A faixa de replay tem rolagem interna no encerramento e na revisão dos lances, com seletor alternativo. Chat e cerimônia tiveram validação separada. A lista abaixo agrupa as áreas de produto, inclusive funções que compartilham uma tela.
- **Sala** — Dois contextos separados de navegador na mesma máquina e no mesmo IP local, nicks e saldos separados. Uma aba extra do mesmo perfil manteve a contagem em dois. A chave de perfil é privada do navegador e não vai no chat. O nick não equivale a uma senha. O organizador pode conversar, pausar, liberar ou limpar o chat. Os últimos 50 comentários ficam em memória por canal, com limite de 240 caracteres por mensagem e intervalo de 900 ms por perfil. O encerramento elimina o histórico no servidor. Não confundir uma perda temporária de sinal com o encerramento.
- **Transmissão** — Em um ensaio local de oito segundos pelo servidor, com uma TV em 1366 × 768 e chat fechado, foram 946 desenhos, mediana de 16,5 ms e p95 de 25,5 ms entre envio e desenho interpolado. Há desenhos repetidos. O teste não mede internet, monitor físico ou produção. Para repetir, use scripts/tv-latency.cjs com a janela ajustada a 1366 × 768. Resta comparar servidores e WebRTC nos PCs da turma.
- **Gols** — As trajetórias usam a bola, o autor e o goleiro amostrados no radar nas fases de preparação e chute. Os clipes ficam na memória da aba do organizador, até 180 gols recentes, com envio de até 60 na TV. Jogos rápidos e resultados reabertos após recarregar não têm animação gravada. O mapa individual de fim de partida usa uma posição por fase. Os mapas não representam rastreamento contínuo.
- **Execução** — Passaram o build do Vite, os testes do servidor e os fluxos de chat, saldo, troca de convite, pé dominante e Copa com 18 partidas, dois espectadores, final, retrospectiva animada e reabertura. A Liga ficou fora do canal. O pacote principal da Copa tem 432,94 kB, ou 156,08 kB com gzip. Ainda vale dividir os menus de uso ocasional.

## Próxima rodada sugerida

1. Resolver a chegada do goleiro antes do cabeceio. Registrar saída, encaixe, soco e segunda bola separadamente.
2. Estender os contatos contínuos a passes de apoio, cabeceios e faltas diretas. Conferir placar, árbitro, assistência e replay juntos.
3. Comparar as mesmas equipes e sementes nos modos rápido e ao vivo, com foco na conversão de chutes e no peso do OVR.
4. Medir latência com os PCs da turma, com e sem chat e com WebRTC ligado e desligado. Separar atraso da rede e tempo de desenho.
5. Incluir moderação individual e gravação opcional dos melhores lances por edição.

## Copa Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Início | 9,00 | 9,00 | 8,90 | Dar mais espaço à edição atual. |
| Campeonato | 9,00 | 9,10 | 9,10 | Destacar o caminho do clube selecionado. |
| Criar campeonato | 8,70 | 8,90 | 8,80 | Explicar as vagas preliminares junto à seleção. |
| Amistoso | 8,60 | 8,90 | 8,60 | Mostrar o estado do canal antes do apito. |
| Ao Vivo | 9,20 | 9,00 | 9,10 | Oferecer uma visão sem cabeçalho com atalho de teclado. |
| Apresentação | 9,20 | 9,10 | 9,10 | Acomodar nomes compridos sem diminuir todas as camisas. |
| Fim de jogo | 9,00 | 9,00 | 9,00 | Aproximar o mapa individual da nota. |
| Replay | 9,00 | 8,80 | 8,90 | Permitir avançar quadro a quadro pelas setas. |
| Jogadores | 8,70 | 8,90 | 8,80 | Fixar a comparação na troca de página. |
| Carta do atleta | 9,20 | 9,00 | 9,10 | Explicar a vantagem do pé dominante. |
| Times e identidade | 8,80 | 8,80 | 8,70 | Mostrar uniforme e escudo juntos. |
| Tática | 8,80 | 8,70 | 8,70 | Comparar o desenho antes e depois de uma alteração. |
| Editar elenco | 8,80 | 8,80 | 8,90 | Marcar cada atributo alterado antes de salvar. |
| Mercado | 8,70 | 8,80 | 8,70 | Explicar a mudança de força por setor. |
| Histórico | 8,50 | 8,80 | 8,60 | Localizar por adversário e fase. |
| Almanaque | 8,40 | 8,80 | 8,50 | Mostrar o recorde mais recente no topo. |
| Impacto e Dados | 8,50 | 8,70 | 8,50 | Explicar os pesos de cada indicador. |
| Imprensa | 9,00 | 9,00 | 8,90 | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 | 9,00 | 9,10 | Marcar edições com registros incompletos. |
| Artilharia e Elencos | 8,60 | 8,80 | 8,70 | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 | 8,80 | 8,70 | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,60 | 8,80 | 8,70 | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 | 8,70 | 8,50 | Exibir a data do último backup. |
| Estúdio da TV | 8,90 | 8,80 | 8,90 | Moderar por participante e acompanhar o chat sem abrir o estúdio. |
| Cerimônia | 9,30 | 9,00 | 9,20 | Guardar a trajetória junto com o arquivo da edição. |
| **Média** | 8,83 | 8,88 | 8,83 | 25 telas e estados |

## Liga Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Campeonato | 8,80 | 8,80 | 8,70 | Reduzir a altura do resumo de rodada. |
| Tabela | 8,80 | 9,00 | 8,90 | Destacar evolução desde a rodada anterior. |
| Rodadas | 8,60 | 8,80 | 8,60 | Atalho para o clube favorito. |
| Notas do jogo | 8,80 | 8,80 | 8,80 | Abrir a ficha do atleta ao clicar na nota. |
| Amistoso | 8,60 | 8,70 | 8,50 | Buscar entre os 80 clubes sem percorrer toda a lista. |
| Ao Vivo | 9,00 | 8,90 | 8,90 | Explicar a mudança de formação ao longo do jogo. |
| Jogadores | 8,60 | 8,80 | 8,70 | Manter o filtro de divisão entre consultas. |
| Times | 8,70 | 8,80 | 8,80 | Mostrar a divisão de cada clube ao editar. |
| Mercado | 8,60 | 8,70 | 8,60 | Comparar o impacto na tabela de forças. |
| Histórico | 8,50 | 8,70 | 8,50 | Agrupar partidas por rodada. |
| Almanaque | 8,40 | 8,70 | 8,50 | Separar recordes da divisão e do campeonato. |
| Impacto e Dados | 8,40 | 8,60 | 8,40 | Comparar tendências de duas divisões. |
| Imprensa | 8,90 | 8,80 | 8,80 | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 | 8,90 | 8,80 | Filtrar por série. |
| Artilharia e Elencos | 8,50 | 8,70 | 8,60 | Distinguir visualmente a divisão de cada líder. |
| **Média** | 8,67 | 8,78 | 8,67 | 15 telas e estados |

## Tera TV

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Convite e nick | 9,10 | 9,20 | 9,10 | Orientar recuperação de perfil quando o nick não confere. |
| Espera | 8,80 | 9,00 | 8,80 | Mostrar o próximo confronto assim que for definido. |
| Apresentação | 9,20 | 9,10 | 9,10 | Ajustar nomes longos no painel lateral. |
| Transmissão | 9,30 | 9,10 | 9,20 | Mostrar a rota e a variação de atraso por conexão. |
| Chat | 9,00 | 9,00 | 9,00 | Adicionar respostas e silenciamento individual. |
| Chaveamento | 9,00 | 9,00 | 9,00 | Preservar foco na fase escolhida após atualização. |
| Estatísticas | 9,10 | 8,90 | 9,00 | Comparar dois mapas individuais no mesmo campo. |
| Jogadores | 8,80 | 8,90 | 8,80 | Comparar atletas pelo setor. |
| Súmula e estatísticas | 8,50 | 8,80 | 8,60 | Alinhar indicadores com as cores dos clubes. |
| Súmula e acontecimentos | 8,30 | 8,70 | 8,50 | Separar minuto, jogador e descrição. |
| Súmula e notas | 8,90 | 8,90 | 8,90 | Mostrar diferença em relação à média do setor. |
| Artilharia | 8,80 | 9,00 | 8,90 | Filtrar gols por fase. |
| Apostas | 8,60 | 8,70 | 8,60 | Manter o bilhete visível durante a rolagem. |
| Encerramento | 8,90 | 8,90 | 8,90 | Integrar o placar à prévia do próximo jogo. |
| Final e taça | 9,40 | 9,10 | 9,30 | Mostrar os 22 jogadores na reconstrução dos gols. |
| **Média** | 8,91 | 8,95 | 8,91 | 15 telas e estados |

## Inteligência artificial

| Componente | Nota | Leitura e próximos ajustes |
|---|---:|---|
| Escolha do passe | 9,10 | Leitura de pressão, próximo apoio e risco de perder a bola sem cobertura. |
| Movimento coletivo | 9,00 | Apoio em profundidade e jogadores próximos nas bolas paradas. |
| Adaptação tática | 9,00 | Memória recente por corredor. Ainda falta acompanhar a troca de função de um adversário. |
| Disputas de passe | 8,90 | Cortes e desvios em passes de jogo aberto. Faltam passes intermediários das jogadas preparadas. |
| Bloqueios de chute | 9,10 | O contato pode anular a finalização antes de computar o placar. Estender a faltas diretas e cabeceios. |
| Goleiros | 9,00 | Leitura do ângulo e destino da sobra. Falta disputa direta pelo cruzamento. |
| Bola aérea | 8,90 | Posição na saída, impulsão, força e reação. O encontro no alto ainda é estimado. |
| Finalização | 9,00 | Comparação de centro e cantos com o goleiro e os defensores. Variar a preparação corporal. |
| Personalidade | 8,80 | Pé editável e traços individuais. Calibrar uso do pé fraco nos passes. |
| Bolas paradas | 8,80 | Escolha por distância e função. Ampliar repertório de bloqueios e corridas. |
| Confiança | 8,70 | Recuperação progressiva e crédito ao autor do corte. Separar confiança e cansaço. |
| Fluidez | 8,90 | Revisão das corridas na bola parada. Ampliar amostras em partidas com acréscimos curtos. |
| **Média** | 8,93 | Mesmo peso para os 12 componentes. |

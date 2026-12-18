# Copa Tera, Liga Tera e Tera TV | Revisão de PC de 17/12/2026

| Área | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,86 | 8,89 | 8,87 |
| Liga Tera | 8,69 | 8,78 | 8,69 |
| Tera TV | 8,93 | 8,97 | 8,96 |
| Motor de jogo | — | — | 9,05 |

As notas de 0 a 10 são uma avaliação de produto. Visual considera legibilidade, hierarquia e consistência. Responsividade considera o uso do espaço e o acesso aos controles em monitores de PC. Geral inclui facilidade de uso, estabilidade e utilidade das funções. As médias dão o mesmo peso a cada linha. As 55 avaliações de interface incluem áreas examinadas por leitura de código e testes de fluxo. A auditoria automática cobriu 52 telas e estados distintos. Mantive as notas anteriores de telas em que não identifiquei mudança relevante. A avaliação de IA passou de 12 para 15 componentes. [Revisão anterior](https://github.com/Bnpm1/copa-tera/blob/8298a9faa5cea8e9dbc381dff6c17552a7909b49/AVALIACAO-IA-MENUS.md).

## Resultados e limites

- **Motor de jogo** — 32 partidas de estresse com semente 72291, 12.384 fases, 276 contatos físicos confirmados e 180 segundos regulamentares a 1× em todas. Nenhum erro detectado. O pico de deslocamento individual foi de 6,13 unidades por quadro a 1×. Houve 106 gols em confrontos com disparidades extremas de força.
- **Trajetórias** — 470 intervenções em passes, incluindo 280 durante a construção. Foram 124 bloqueios de chute no trajeto, incluindo 40 cabeceios e 4 faltas diretas. Em 146 levantamentos com disputa ou saída do goleiro, houve 3 encaixes e 5 socos. A amostra de saídas é pequena para julgar a frequência ideal.
- **Decisão** — O motor projeta até três ações em rotas de passe. Avalia risco, espaço, reação defensiva e aproximação do gol. O goleiro decide na saída do cruzamento. A altura de contato ainda é estimada. A partida é planejada antes da exibição.
- **Resultado Rápido** — As partidas individuais passam pelo mesmo motor do Ao Vivo e pulam a exibição. Um teste local levou 2,7 s. Cada partida usa novos sorteios. O lote da Liga e as projeções táticas continuam simplificados e sem gravação das trajetórias. Em 500 simulações estatísticas de força igual, o clube A somou 185 vitórias, 120 empates e 195 derrotas. Com cinco pontos de vantagem para B, foram 177, 112 e 211. Entre 17 formações, o aproveitamento com meio ponto por empate variou de 45,2% a 54,7%.
- **Replays** — Gols, bolas na trave e defesas das novas partidas individuais ficam no save da edição, com 26 amostras de cada lance e os jogadores em campo. No Histórico, abra uma partida e escolha **Momentos decisivos → Rever lance**. A cerimônia usa os gols. A TV recebe até 60 animações recentes. A gravação depende da conservação do save ou do backup. Não há recuperação retroativa das trajetórias. Testei o replay do Resultado Rápido após recarregar o navegador.
- **Tera TV** — Copa de 18 partidas aceleradas com dois espectadores, pausa, entrada tardia, mapas simultâneos, replay de gol na cerimônia e isolamento da Liga. Após o último ajuste de passes e da faixa de replay, repeti o fluxo de dois jogos e a auditoria em Chromium. 52 estados em 1024, 1280, 1366, 1440 e 1920 px, sem transbordamento horizontal ou controles cortados detectados.
- **Chat e identidade** — Resposta com trecho da mensagem original, uma reação por perfil em cada mensagem, silenciamento por nick no navegador e reativação em grupo. As 50 mensagens mais recentes ficam na sala. Testes de nicks distintos no mesmo IP, aba duplicada, reconexão, saldo, chat, teclado, pausa, limpeza e encerramento passaram.
- **Atalhos** — F alterna tela cheia, C controla o chat, N alterna narração, T alterna torcida e H mostra ou oculta controles. Esc fecha o chat. Durante a digitação as letras ficam reservadas ao campo.
- **Latência** — O estúdio mostra o tempo de ida e volta informado por espectador e a rota. No modo servidor, o RTT cobre o trecho entre espectador e servidor. A estimativa do atraso de exibição fica separada. Em 947 desenhos de quadro no mesmo PC a 1366 × 768, contando repetições, a mediana do envio ao desenho foi de 16,4 ms e o p95 de 29 ms. Antes eram 16,5 e 25,5 ms. Sem evidência de redução geral. Rede externa, conexão direta entre PCs e implantação no Render ficaram sem validação nesta rodada.

## Próximas prioridades

1. Fazer a segunda bola ficar em disputa depois de desvios e socos. Medir quem recupera a posse e quanto tempo leva.
2. Incluir saídas incompletas do goleiro e medir encaixes, socos, falhas e gols por tipo de levantamento.
3. Testar a exploração do defensor vulnerável contra marcação dupla, inversão de corredores e trocas de posição.
4. Comparar o lote da Liga com o motor completo por faixa de força, conversão e mando de campo usando confrontos pareados.
5. Medir picos e perdas com vários PCs na rede usada pela turma e adicionar ao estúdio um gráfico por espectador.

## Copa Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Início | 9,00 | 9,00 | 8,90 | Dar mais espaço à edição atual. |
| Campeonato | 9,00 | 9,10 | 9,10 | Destacar o caminho do clube selecionado. |
| Criar campeonato | 8,70 | 8,90 | 8,80 | Explicar as vagas preliminares junto à seleção. |
| Amistoso | 8,60 | 8,90 | 8,60 | Mostrar o estado do canal antes do apito. |
| Ao Vivo | 9,30 | 9,00 | 9,20 | Mostrar o motivo de cada troca de marcação no replay. |
| Apresentação | 9,20 | 9,10 | 9,10 | Acomodar nomes compridos sem diminuir todas as camisas. |
| Fim de jogo | 9,10 | 9,00 | 9,20 | Comparar mapas por tempo de jogo. |
| Replay | 9,10 | 9,00 | 9,00 | Permitir avançar quadro a quadro pelas setas. |
| Jogadores | 8,70 | 8,90 | 8,80 | Fixar a comparação na troca de página. |
| Carta do atleta | 9,20 | 9,00 | 9,10 | Explicar a vantagem do pé dominante. |
| Times e identidade | 8,80 | 8,80 | 8,70 | Mostrar uniforme e escudo juntos. |
| Tática | 8,80 | 8,70 | 8,70 | Comparar o desenho antes e depois de uma alteração. |
| Editar elenco | 8,80 | 8,80 | 8,90 | Marcar cada atributo alterado antes de salvar. |
| Mercado | 8,70 | 8,80 | 8,70 | Explicar a mudança de força por setor. |
| Histórico | 8,80 | 8,80 | 8,90 | Filtrar as partidas com replay salvo. |
| Almanaque | 8,40 | 8,80 | 8,50 | Mostrar o recorde mais recente no topo. |
| Impacto e Dados | 8,50 | 8,70 | 8,50 | Explicar os pesos de cada indicador. |
| Imprensa | 9,00 | 9,00 | 8,90 | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 | 9,00 | 9,10 | Marcar edições com registros incompletos. |
| Artilharia e Elencos | 8,60 | 8,80 | 8,70 | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 | 8,80 | 8,70 | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,60 | 8,80 | 8,70 | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 | 8,70 | 8,50 | Exibir a data do último backup. |
| Estúdio da TV | 9,00 | 8,90 | 9,20 | Mostrar variação de RTT dos últimos 60 segundos. |
| Cerimônia | 9,40 | 9,00 | 9,30 | Mostrar nomes e números ao pausar o replay. |
| **Média** | 8,86 | 8,89 | 8,87 | 25 telas e estados |

## Liga Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Campeonato | 8,80 | 8,80 | 8,70 | Reduzir a altura do resumo de rodada. |
| Tabela | 8,80 | 9,00 | 8,90 | Destacar evolução desde a rodada anterior. |
| Rodadas | 8,60 | 8,80 | 8,60 | Atalho para o clube favorito. |
| Notas do jogo | 8,80 | 8,80 | 8,80 | Abrir a ficha do atleta ao clicar na nota. |
| Amistoso | 8,60 | 8,70 | 8,50 | Buscar entre os 80 clubes sem percorrer toda a lista. |
| Ao Vivo | 9,10 | 8,90 | 9,00 | Mostrar a mudança de formação durante a partida. |
| Jogadores | 8,60 | 8,80 | 8,70 | Manter o filtro de divisão entre consultas. |
| Times | 8,70 | 8,80 | 8,80 | Mostrar a divisão de cada clube ao editar. |
| Mercado | 8,60 | 8,70 | 8,60 | Comparar o impacto na tabela de forças. |
| Histórico | 8,70 | 8,70 | 8,70 | Distinguir lances com animação e registros das simulações em lote. |
| Almanaque | 8,40 | 8,70 | 8,50 | Separar recordes da divisão e do campeonato. |
| Impacto e Dados | 8,40 | 8,60 | 8,40 | Comparar tendências de duas divisões. |
| Imprensa | 8,90 | 8,80 | 8,80 | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 | 8,90 | 8,80 | Filtrar por série. |
| Artilharia e Elencos | 8,50 | 8,70 | 8,60 | Distinguir visualmente a divisão de cada líder. |
| **Média** | 8,69 | 8,78 | 8,69 | 15 telas e estados |

## Tera TV

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Convite e nick | 9,10 | 9,20 | 9,10 | Orientar recuperação de perfil quando o nick não confere. |
| Espera | 8,80 | 9,00 | 8,80 | Mostrar o próximo confronto assim que for definido. |
| Apresentação | 9,20 | 9,10 | 9,10 | Ajustar nomes longos no painel lateral. |
| Transmissão | 9,30 | 9,20 | 9,30 | Adicionar painel de atalhos acessível por teclado. |
| Chat | 9,10 | 9,00 | 9,30 | Permitir reativar um nick de cada vez. |
| Chaveamento | 9,00 | 9,00 | 9,00 | Preservar foco na fase escolhida após atualização. |
| Estatísticas | 9,20 | 9,00 | 9,20 | Sobrepor mapas em escala comum e filtrar por tempo. |
| Jogadores | 8,80 | 8,90 | 8,80 | Comparar atletas pelo setor. |
| Súmula e estatísticas | 8,50 | 8,80 | 8,60 | Alinhar indicadores com as cores dos clubes. |
| Súmula e acontecimentos | 8,30 | 8,70 | 8,50 | Separar minuto, jogador e descrição. |
| Súmula e notas | 8,90 | 8,90 | 8,90 | Mostrar diferença em relação à média do setor. |
| Artilharia | 8,80 | 9,00 | 8,90 | Filtrar gols por fase. |
| Apostas | 8,60 | 8,70 | 8,60 | Manter o bilhete visível durante a rolagem. |
| Encerramento | 8,90 | 8,90 | 8,90 | Integrar o placar à prévia do próximo jogo. |
| Final e taça | 9,50 | 9,10 | 9,40 | Navegar pelos gols por jogador e equipe. |
| **Média** | 8,93 | 8,97 | 8,96 | 15 telas e estados |

## Inteligência artificial

| Componente | Nota | Leitura e próximos ajustes |
|---|---:|---|
| Escolha do passe | 9,30 | Projeta até três ações e o fechamento das linhas. Incluir condução e tabela como alternativas ao terceiro toque. |
| Movimento coletivo | 9,10 | Apoio e cobertura por setor. Melhorar os movimentos simultâneos no lado oposto. |
| Adaptação tática | 9,10 | O time prioriza o corredor do defensor vulnerável se houver espaço. Medir a eficiência depois de uma troca de posição. |
| Disputas de passe | 9,30 | O primeiro corte cancela a sequência. Melhorar a disputa pela sobra de desvios que hoje voltam ao interceptador. |
| Bloqueios de chute | 9,20 | Inclui cabeceio e falta direta. Calcular com mais precisão altura dos saltos e rotações da barreira. |
| Goleiros | 9,10 | Saem, agarram ou socam conforme alcance e leitura. Adicionar a possibilidade de uma saída mal calculada. |
| Bola aérea | 9,00 | Considera impulsão, força e reação. Modelar o contato vertical em vez de estimar o vencedor pela posição de saída. |
| Finalização | 9,00 | Compara ângulos e espaços. Incluir o tempo necessário para ajeitar a bola antes de chutar. |
| Personalidade | 9,00 | Traços, técnica e pé influenciam a execução. Estender o custo do pé fraco aos lançamentos. |
| Bolas paradas | 9,00 | Usa o local de contato e verifica bloqueios. Variar corridas ensaiadas e número de jogadores na barreira. |
| Confiança | 8,70 | O autor do corte recebe crédito. Diferenciar melhor nervosismo e fadiga ao longo da partida. |
| Fluidez | 8,70 | O relógio regulamentar permaneceu estável. Redistribuir o tempo das aproximações nos acréscimos para evitar acelerações. |
| Drible | 9,10 | Agilidade altera a largura da mudança de direção. Equilíbrio e pé alteram rota e chance de sucesso. Incluir fintas encadeadas. |
| Marcação | 9,10 | Preserva o alvo por proximidade e ajusta perseguição à zona e ao perigo. Medir coberturas após inversão. |
| Coerência entre modos | 9,00 | Resultado Rápido individual e Ao Vivo usam o mesmo planejamento. Calibrar a Liga em lote por força e formação. |
| **Média** | 9,05 | 15 componentes com pesos iguais. |

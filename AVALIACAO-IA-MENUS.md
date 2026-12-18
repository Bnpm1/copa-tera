# Copa Tera, Liga Tera e Tera TV | Revisão de PC de 18/12/2026

| Área | Visual | Responsividade no PC | Geral |
|---|---:|---:|---:|
| Copa Tera | 8,92 | 8,92 | 8,92 |
| Liga Tera | 8,75 | 8,81 | 8,75 |
| Tera TV | 9,01 | 9,01 | 9,03 |
| Motor de jogo | — | — | 9,09 |

Avaliação de produto de 0 a 10. Visual considera legibilidade, hierarquia e consistência. Responsividade mede o acesso aos controles e o aproveitamento da tela no PC. Geral inclui estabilidade e facilidade de uso. Cada linha tem o mesmo peso na média da área. São 55 avaliações de interface e 17 de IA. Conservei notas onde a inspeção e os testes não indicaram mudança relevante. [Revisão anterior com 15 componentes de IA](https://github.com/Bnpm1/copa-tera/blob/9d9ba17e4e70b4614d2c6e4cc1b0db2a6f64fb6d/AVALIACAO-IA-MENUS.md).

## Mudanças e limites

**Partida progressiva.** O Ao Vivo inicia com três minutos simulados. Ao chegar ao último minuto de um trecho, o navegador solicita o próximo ao motor em segundo plano. O placar, a confiança, o desgaste e as leituras do adversário passam de trecho a trecho. O motor decide a cada lance e preserva o que o espectador já viu. Uma pausa pode deixar terminar um cálculo já solicitado. Pular para o fim conclui o restante. O Resultado Rápido individual continua calculando o jogo completo de uma vez.

**Segunda bola e goleiros.** Após desvios, bloqueios e socos, a disputa usa posição, velocidade, reação e força. Os dois candidatos se aproximam e a posse seguinte acompanha o vencedor. O vencedor é projetado antes da corrida. A tentativa de encaixe ou soco pode falhar e abrir espaço para o cabeceio. A física da bola inclui curva lateral, altura, gravidade e alcance vertical nos bloqueios. O campo continua em 2D. A trajetória é aproximada e o contato aéreo usa estimativas de alcance.

**Ataque e defesa.** A IA registra os corredores mais procurados, inversões e frequência de drible. As observações antigas perdem peso. A defesa desloca cobertura, guarda o lado oposto e aproxima um segundo marcador. O ataque pode usar tabelas, triangulações, infiltrações, fintas, proteção e segundo corte. A fadiga se acumula com o esforço, a confiança varia após as ações e a pressão do placar depende do momento e da calma. O mando representa o efeito da torcida.

**Como usar no PC.** Em Replay, escolha um lance e use Quadro anterior, Próximo quadro, o controle deslizante e Identificar jogador. Repetir lance reinicia a reprodução. A navegação por amostra usa a linha do tempo da partida atual no organizador. Os clipes históricos continuam compactados. No fim de jogo e na Tera TV, escolha jogador e período de forma independente nos dois mapas. Os mapas usam escalas relativas próprias. No estúdio, abra Recepção dos espectadores e Latência por espectador. O gráfico guarda até 60 segundos de amostras por nick durante a conexão, com lacunas quando faltam medições. RTT é o tempo de ida e volta informado pelo navegador até o servidor ou par direto.

## Testes

| Verificação | Resultado |
|---|---|
| Motor completo, 32 jogos de estresse | 12.477 fases, 253 contatos confirmados, 180 s regulamentares a 1× em todos e zero falhas nas verificações |
| Segunda bola | Ataque recuperou 238 das 611 sobras (39%). Defesa recuperou 373 |
| Criação | 45 tabelas, 44 triangulações com passe concluído e 114 sequências de drible |
| Goleiros | 5 socos, 3 encaixes e 1 saída malsucedida. Poucos exemplos para inferir taxa de erro |
| Contato em trajetória | 4.041 trajetórias amostradas, 135 bloqueios incluindo 39 cabeceios e 5 faltas diretas |
| Ao Vivo, 16 jogos de estresse | 517 trechos e 6.186 fases, 145 contatos confirmados, 180 s regulamentares e zero falhas nas verificações |
| Fluidez | O pico de deslocamento na bateria de 32 jogos caiu de 10,42 para 9,41 unidades por quadro após o ajuste desta rodada. A versão de 17/12 havia registrado 6,13 em outra sequência de lances. Ainda há acelerações visíveis |
| Partida no navegador sem pular | Em 4×, começou com 3 minutos preparados, pausou sem avançar e chegou ao minuto 95 em 32 trechos |
| Liga em lote | Na primeira amostra de 48 pares, médias de 3,13 contra 1,94 gols. Após ajuste, 2,10 contra 2,04 em 48 pares de calibração e 57 contra 56 gols em 24 pares separados. Os resultados não demonstram equivalência estatística |
| Equilíbrio | 500 partidas estatísticas com o mesmo OVR, 199 vitórias de A, 142 empates e 159 de B. Com B cinco pontos acima, 154, 141 e 205. As 17 formações tiveram de 43,3% a 56,6% dos pontos com meio ponto por empate |
| Interface | Chromium, 52 estados em cinco larguras (1024, 1280, 1366, 1440 e 1920 px). Sem alertas de corte ou transbordamento detectados. A análise das 55 áreas também inclui revisão de código |
| Tera TV e save | Copa de 18 jogos com saltos, dois espectadores, final, separação da Liga, controles de replay, seleção de tempos, chat, gráfico por perfil, reconexão e leitura de replay salvo após F5 |
| Ensaio de imagem local | 936 desenhos de quadro a 1366 × 768, incluindo repetições. Do envio ao desenho, mediana de 17,5 ms e p95 de 30,2 ms. A revisão anterior registrou 16,4 e 29 ms. Latência da internet não medida |
| Publicação | Build de produção e teste do servidor passaram. Rede dos usuários e implantação no Render sem validação |

Para repetir as baterias principais, use `node scripts/radar-regression.mjs 0 32 72291 true`, `node scripts/radar-regression.mjs 0 16 72291 true live` e `node scripts/balance.mjs 500 0 5 --formations=12`.

## Prioridades seguintes

1. Reavaliar a disputa da sobra durante a corrida, incluindo bloqueio de caminho, choque e domínio imperfeito.
2. Reduzir picos de movimento em lances densos e medir velocidade e aceleração no mesmo conjunto de trajetórias.
3. Diminuir o trecho antecipado da IA e permitir que o marcador reaja entre duas fintas.
4. Simular reação da torcida a gols, rivalidade e erros, além do mando de campo. Avaliar as saídas do goleiro com mais cruzamentos.
5. Ampliar a comparação dos motores por OVR, mando, formação, distribuição de placares e conversão de finalizações.

## Copa Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Início | 9,00 | 9,00 | 8,90 | Dar mais espaço à edição atual. |
| Campeonato | 9,00 | 9,10 | 9,10 | Destacar o caminho do clube selecionado. |
| Criar campeonato | 8,70 | 8,90 | 8,80 | Explicar as vagas preliminares junto à seleção. |
| Amistoso | 8,60 | 8,90 | 8,60 | Mostrar o estado do canal antes do apito. |
| Ao Vivo | 9,30 | 9,10 | 9,30 | Explicar a mudança de cobertura com um indicador temporário. |
| Apresentação | 9,20 | 9,10 | 9,10 | Acomodar nomes compridos sem diminuir todas as camisas. |
| Fim de jogo | 9,20 | 9,10 | 9,30 | Comparar intensidade absoluta dos dois mapas. |
| Replay | 9,20 | 9,10 | 9,20 | Permitir identificar o atleta clicando na camisa e retomar do quadro selecionado. |
| Jogadores | 8,70 | 8,90 | 8,80 | Fixar a comparação na troca de página. |
| Carta do atleta | 9,20 | 9,00 | 9,10 | Explicar a vantagem do pé dominante. |
| Times e identidade | 8,80 | 8,80 | 8,70 | Mostrar uniforme e escudo juntos. |
| Tática | 8,80 | 8,70 | 8,70 | Comparar o desenho antes e depois de uma alteração. |
| Editar elenco | 8,80 | 8,80 | 8,90 | Marcar cada atributo alterado antes de salvar. |
| Mercado | 8,70 | 8,80 | 8,70 | Explicar a mudança de força por setor. |
| Histórico | 8,80 | 8,80 | 8,90 | Filtrar as partidas com replay salvo. |
| Almanaque | 8,90 | 8,90 | 8,90 | Adicionar o momento em que cada recorde foi batido. |
| Impacto e Dados | 9,00 | 8,90 | 8,90 | Mostrar o vice-líder e a diferença para o primeiro. |
| Imprensa | 9,00 | 9,00 | 8,90 | Gerar uma capa específica para clássicos. |
| Hall da Fama | 9,10 | 9,00 | 9,10 | Marcar edições com registros incompletos. |
| Artilharia e Elencos | 8,60 | 8,80 | 8,70 | Adicionar filtro por fase. |
| Clubes e campinho | 8,80 | 8,80 | 8,70 | Permitir comparar duas formações lado a lado. |
| Inscrições | 8,60 | 8,80 | 8,70 | Mostrar todas as pendências antes do envio. |
| Configurações | 8,40 | 8,70 | 8,50 | Exibir a data do último backup. |
| Estúdio da TV | 9,20 | 9,00 | 9,30 | Comparar trajetos e sinalizar perdas por perfil. |
| Cerimônia | 9,40 | 9,00 | 9,30 | Mostrar nomes e números ao pausar o replay. |
| **Média** | 8,92 | 8,92 | 8,92 | 25 telas e estados |

## Liga Tera

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Campeonato | 8,80 | 8,80 | 8,70 | Reduzir a altura do resumo de rodada. |
| Tabela | 8,80 | 9,00 | 8,90 | Destacar evolução desde a rodada anterior. |
| Rodadas | 8,60 | 8,80 | 8,60 | Atalho para o clube favorito. |
| Notas do jogo | 8,80 | 8,80 | 8,80 | Abrir a ficha do atleta ao clicar na nota. |
| Amistoso | 8,60 | 8,70 | 8,50 | Buscar entre os 80 clubes sem percorrer toda a lista. |
| Ao Vivo | 9,10 | 8,90 | 9,10 | Mostrar a mudança de formação durante a partida. |
| Jogadores | 8,60 | 8,80 | 8,70 | Manter o filtro de divisão entre consultas. |
| Times | 8,70 | 8,80 | 8,80 | Mostrar a divisão de cada clube ao editar. |
| Mercado | 8,60 | 8,70 | 8,60 | Comparar o impacto na tabela de forças. |
| Histórico | 8,70 | 8,70 | 8,70 | Distinguir lances com animação e registros das simulações em lote. |
| Almanaque | 8,80 | 8,90 | 8,80 | Alternar recordes gerais e da série. |
| Impacto e Dados | 8,90 | 8,80 | 8,80 | Comparar tendências por divisão. |
| Imprensa | 8,90 | 8,80 | 8,80 | Acompanhar mudanças na zona de rebaixamento. |
| Hall da Fama | 8,80 | 8,90 | 8,80 | Filtrar por série. |
| Artilharia e Elencos | 8,50 | 8,70 | 8,60 | Distinguir visualmente a divisão de cada líder. |
| **Média** | 8,75 | 8,81 | 8,75 | 15 telas e estados |

## Tera TV

| Tela | Visual | Adaptação ao PC | Geral | Próxima melhoria |
|---|---:|---:|---:|---|
| Convite e nick | 9,10 | 9,20 | 9,10 | Orientar recuperação de perfil quando o nick não confere. |
| Espera | 8,80 | 9,00 | 8,80 | Mostrar o próximo confronto assim que for definido. |
| Apresentação | 9,20 | 9,10 | 9,10 | Ajustar nomes longos no painel lateral. |
| Transmissão | 9,30 | 9,20 | 9,30 | Adicionar painel de atalhos acessível por teclado. |
| Chat | 9,10 | 9,00 | 9,30 | Permitir reativar um nick de cada vez. |
| Chaveamento | 9,00 | 9,00 | 9,00 | Preservar foco na fase escolhida após atualização. |
| Estatísticas | 9,20 | 9,10 | 9,30 | Comparar dois tempos na mesma escala absoluta. |
| Jogadores | 8,80 | 8,90 | 8,80 | Comparar atletas pelo setor. |
| Súmula e estatísticas | 9,00 | 9,00 | 9,00 | Mostrar o histórico do indicador por tempo. |
| Súmula e acontecimentos | 8,90 | 9,00 | 9,00 | Permitir filtrar gols e decisões da arbitragem. |
| Súmula e notas | 9,00 | 8,90 | 9,00 | Destacar quem superou a média da posição. |
| Artilharia | 8,80 | 9,00 | 8,90 | Filtrar gols por fase. |
| Apostas | 8,60 | 8,70 | 8,60 | Manter o bilhete visível durante a rolagem. |
| Encerramento | 8,90 | 8,90 | 8,90 | Integrar o placar à prévia do próximo jogo. |
| Final e taça | 9,50 | 9,10 | 9,40 | Navegar pelos gols por jogador e equipe. |
| **Média** | 9,01 | 9,01 | 9,03 | 15 telas e estados |

## Inteligência artificial

| Componente | Nota | Leitura e próximos ajustes |
|---|---:|---|
| Escolha de passes | 9,30 | O passe considera risco e saídas seguintes. Aumentar o peso da orientação corporal do receptor. |
| Movimento coletivo | 9,20 | Tabelas e triângulos incluem intermediários que podem perder a bola. O momento de iniciar parte das tabelas depende do minuto. Trocar o gatilho por distância e pressão. |
| Adaptação tática | 9,20 | Memória recente de corredor, inversões e dribles. Acompanhar padrões por jogador e perceber quando o adversário mudou de estratégia. |
| Disputas de passe | 9,30 | Cortes interrompem a sequência e podem gerar nova disputa. Melhorar domínio de primeira e toques sob pressão. |
| Bloqueios | 9,20 | Altura e curva influenciam a possibilidade de bloqueio. Modelar a orientação da perna e do tronco. |
| Goleiros | 9,10 | Saída pode passar do ponto e deixar o gol aberto. Amostra de falhas pequena. Medir distância percorrida até o retorno à meta. |
| Bola aérea | 9,10 | Altura do cruzamento entra na comparação de impulsão. O vencedor do duelo ainda é estimado no lançamento. |
| Finalização | 9,00 | Inclui cobertura e gol aberto. Melhorar chutes de primeira e decisões de passe diante do goleiro. |
| Personalidade | 9,00 | Pé e atributos influenciam a curva e o drible. Dar estilos diferentes aos atletas com atributos parecidos. |
| Bolas paradas | 9,10 | Há liberação de espaço para o corredor preso junto à lateral. Ampliar as rotinas de falta curta. |
| Confiança e pressão | 9,00 | Fadiga por esforço, pressão do placar e confiança têm estados distintos. O efeito da torcida ainda é um bônus fixo de mando. |
| Fluidez | 8,60 | Aceleração limitada no início das corridas. Ainda há picos em trechos com muitas ações e pouco tempo disponível. |
| Dribles | 9,20 | Há proteção, finta e segundo corte. Hoje a sequência sucede uma decisão de duelo. Dar ao marcador nova tentativa a cada toque. |
| Marcação | 9,20 | O lado oposto guarda posição nas inversões e pode haver cobertura extra. Avaliar erros de troca de marcação. |
| Coerência entre modos | 9,00 | O lote usa uma taxa de criação menor para compensar a ausência de bloqueios físicos. Validar por força e formação. |
| Segunda bola | 9,00 | Os dois times concorrem por tempo estimado de chegada, reação e força. O próximo avanço é recalcular o vencedor se o caminho for bloqueado. |
| Decisão durante a partida | 9,00 | O Ao Vivo prepara três minutos por vez e mantém os trechos exibidos. Reduzir a antecipação com orçamento de tempo por ação. |
| **Média** | 9,09 | 17 componentes com pesos iguais. |

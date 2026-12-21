As notas são avaliações editoriais provisórias. As colunas de tela mostram anterior → atual. O teste de 11 tamanhos mede conteúdo, largura e cortes de botões. Ele não avalia beleza, fluidez ou navegação completa em cada tamanho. As notas de referência vêm de Impulso e continuam provisórias. A geometria é desta versão. A contagem de botões inclui controles da página inteira. As observações de implementação não equivalem à execução de cada interação em todas as larguras. Os ganhos medidos e os problemas pendentes aparecem separadamente. Geral segue a avaliação original de cada tela. Médias das linhas em IA, visual, responsividade e geral de telas, respectivamente, 9,710, 9,590, 9,444, 9,538.

## 21 critérios de IA

|Critério|Anterior|Atual|Δ|Evidência|Para chegar a 10|
|---|---|---|---|---|---|
|Escolha de passe|9,85|9,85|0,00|O volante pondera devolução curta e segurança da linha|Medir ganho por alternativa em posse pressionada.|
|Memória dos duelos|9,50|9,50|0,00|Sem nova comparação controlada de adversários|Isolar decisão após dois duelos contra o mesmo marcador.|
|Recuperação do goleiro|9,80|9,80|0,00|48/48 após queda e 12/12 aos 360 ms|Confirmar o efeito nos rebotes de partidas completas e testar outros atributos.|
|Segunda bola|9,80|9,80|0,00|O goleiro compara ponto inicial, meio e fim da sobra|Medir devoluções centrais e coberturas em disputa tripla.|
|Inércia|9,75|9,75|0,00|Passada externa e interna diferem na curva visual|Isolar distância de frenagem na física.|
|Corrida falsa|9,65|9,65|0,00|Comparação dirigida mantém a exigência de mesmo defensor|Demonstrar recepções e finalizações adicionais em pares equivalentes.|
|Domínio de bola|9,75|9,75|0,00|A devolução curta depende de risco e distância|Isolar perda no primeiro toque sob pressão.|
|Orientação corporal|9,55|9,55|0,00|Apoio do pé muda com o giro e a velocidade|Quantificar deslizamento e erro angular.|
|Decisão defensiva|9,95|9,95|0,00|O segundo perseguidor passa a fechar a linha por faixa|Preservar a média e cada caso de inferioridade.|
|Cara a cara|9,70|9,70|0,00|Apoio do cotovelo permite estender o braço livre|Medir saídas de gol por ângulo e velocidade.|
|Personalidade dos técnicos|9,55|9,55|0,00|Sem comparação controlada de treinadores|Diferenciar ritmo e substituições mantendo o elenco idêntico.|
|Contato físico|9,80|9,80|0,00|Resposta da luva varia com equilíbrio e fase de extensão|Rever desvios tangenciais e colisões simultâneas.|
|Dribles|9,60|9,60|0,00|Sem teste novo de drible|Comparar retenção de posse por lado e adversário.|
|Interceptações|9,70|9,70|0,00|A transmissão mostra risco estimado de corte|Confrontar a estimativa com interceptações no motor.|
|Construção coletiva|9,90|9,90|0,00|O volante pode devolver ao passador em corredor livre|Verificar efeito em triangulações e terceiro homem.|
|Bloqueios|9,75|9,75|0,00|Nova compressão da luva com apoio do punho|Separar bolas tangenciais das que atravessam a mão em movimento.|
|Bola aérea|9,80|9,80|0,00|O ajuste de recuperação inclui bolas colocadas|Isolar contatos no alto e disputas de cabeceio.|
|Bolas paradas|9,90|9,90|0,00|Rotina anterior de reposição mantida|Validar cobranças sob diferentes bloqueios.|
|Torcida e pressão|9,30|9,30|0,00|Sem teste controlado de mando ou torcida|Comparar decisões com carga emocional e atributos iguais.|
|Equilíbrio da Liga|9,50|9,50|0,00|Temporada virtual testa execução e memória|Comparar distribuição de pontos em temporadas independentes.|
|Adaptação coletiva|9,80|9,80|0,00|Segundo perseguidor considera distância lateral e saída projetada|Validar recuperação e proteção do corredor após perda.|

## 55 telas

|ID|Área|Tela|Visual|Responsividade|Geral|Δ V/R/G|Evidência|Para chegar a 10|
|---|---|---|---|---|---|---|---|---|
|0|FutTera|Início|9,55 → 9,55|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · 13–21 botões na página · Entrada validada em Auth e Firestore locais|Testar perda de conexão antes de abrir um painel|
|1|Copa|Campeonato|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 13–13 botões na página · Chaveamento com a competição em andamento|Aproveitar mais espaço na semifinal em telas baixas|
|2|Copa|Criar campeonato|9,60 → 9,60|9,65 → 9,65|9,65 → 9,65|0 / 0 / 0|11/11 · 18–18 botões na página · Sorteio de preliminar para 13 clubes|Cobrir teclado em todos os formatos|
|3|Copa|Amistoso|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|0 / 0 / 0|11/11 · 9–9 botões na página · Saída rápida, pulada e natural em scripts separados|Reduzir tempo de primeira partida em equipamento modesto|
|4|Copa|Ao Vivo|9,95 → 9,95|9,60 → 9,60|9,95 → 9,95|0 / 0 / 0|11/11 · 11–15 botões na página · Novo alcance de marcação nas opções de passe e apoio nas curvas|Sustentar 60 FPS inclusive no zoom|
|5|Copa|Apresentação|9,80 → 9,80|9,60 → 9,60|9,65 → 9,65|0 / 0 / 0|11/11 · 38–48 botões na página · Apresentação com as linhas da formação|Examinar transições das 17 formações em aparelho físico|
|6|Copa|Fim de jogo|9,50 → 9,50|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 27–27 botões na página · Súmula e placar com dados simulados|Atalho entre notas e lances sem perder rolagem|
|7|Copa|Replay|9,75 → 9,75|9,50 → 9,50|9,95 → 9,95|0 / 0 / 0|11/11 · 21–21 botões na página · Risco de corte anunciado por tracejado e X|Conferir o ponto de início de cada replay|
|8|Copa|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 47–207 botões na página · Catálogo com escudos e atributos|Navegar por todo o catálogo apenas com teclado|
|9|Copa|Carta do atleta|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · 0–0 botões na página · Retrato e identidade da carta|Testar nomes personalizados muito longos|
|10|Copa|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|0 / 0 / 0|11/11 · 18–18 botões na página · Uniformes e identidade do clube|Comparação lado a lado do kit antes de salvar|
|11|Copa|Tática|9,55 → 9,55|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 13–13 botões na página · Escalação de teste preservada|Mostrar o motivo da substituição de titular|
|12|Copa|Editar elenco|9,55 → 9,55|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 55–55 botões na página · Atalhos por setor com contagem imediata|Transferir a navegação entre campos de um atleta pelo teclado|
|13|Copa|Mercado|9,65 → 9,65|9,55 → 9,55|9,60 → 9,60|0 / 0 / 0|11/11 · 7–7 botões na página · Comparação de ganhos e perdas em cinco atributos|Mostrar impacto por função do atleta na formação|
|14|Copa|Histórico|9,60 → 9,60|9,50 → 9,50|9,70 → 9,70|0 / 0 / 0|11/11 · 43–43 botões na página · Componente de placar exato e última página testado a 360 e 1366 px|Paginar as partidas dentro de cada faixa de gols|
|15|Copa|Almanaque|9,50 → 9,50|9,40 → 9,40|9,35 → 9,35|0 / 0 / 0|11/11 · 3–3 botões na página · Aproveitamento, gols a favor e contra por edição|Identificar campanhas interrompidas em saves antigos|
|16|Copa|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 17–23 botões na página · Produção por setor acompanha os filtros|Acrescentar participação por 90 minutos com tempo válido|
|17|Copa|Imprensa|9,55 → 9,55|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · 1–1 botões na página · Placar com os dois escudos na manchete|Considerar a força do adversário no texto|
|18|Copa|Hall da Fama|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 11–11 botões na página · Campeão mais recente e acesso às edições|Comparar sequências de diferentes torneios|
|19|Copa|Artilharia e Elencos|9,40 → 9,40|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 7–7 botões na página · Alternância entre gols e assistências por setor|Fixar posição ao mudar de critério|
|20|Copa|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|0 / 0 / 0|11/11 · 0–0 botões na página · Escalação em campo|Testar troca por teclado em telas pequenas|
|21|Copa|Inscrições|9,60 → 9,60|9,60 → 9,60|9,50 → 9,50|0 / 0 / 0|11/11 · 6–6 botões na página · Inscrições com formulário existente|Tratar erro de validação junto ao campo correspondente|
|22|FutTera|Configurações|9,45 → 9,45|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 4–4 botões na página · A matriz monta o painel de save. A prévia de leitura fica no diálogo completo|Conferir recuperação offline de saves grandes|
|23|FutTera|Estúdio da TV|9,35 → 9,35|9,30 → 9,30|9,40 → 9,40|0 / 0 / 0|11/11 · 3–3 botões na página · Carregamento do transmissor sob demanda|Retomar após suspensão de aba em Safari|
|24|Copa|Cerimônia|9,85 → 9,85|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 2–2 botões na página · Elevação da taça respeita movimento reduzido|Conferir todas as premiações sob zoom|
|25|Liga|Campeonato|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|0 / 0 / 0|11/11 · 1–1 botões na página · Campanha e temporada em andamento|Comparar automaticamente edições completas consecutivas|
|26|Liga|Tabela|9,50 → 9,50|9,35 → 9,35|9,45 → 9,45|0 / 0 / 0|11/11 · 3–4 botões na página · Placar hipotético do próximo jogo sem gravar resultados|Projetar vários jogos da rodada juntos|
|27|Liga|Rodadas|9,55 → 9,55|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · 92–92 botões na página · Seleção de placar por resultado exato e páginas de seis|Separar partidas simuladas e pendentes no filtro por clube|
|28|Liga|Notas do jogo|9,65 → 9,65|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 0–0 botões na página · Seleção de notas por partida|Destacar variação da nota em relação às últimas cinco|
|29|Liga|Amistoso|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 9–9 botões na página · Amistoso com retorno à Série D|Repetir retorno após trocar de divisão durante temporada|
|30|Liga|Ao Vivo|9,90 → 9,90|9,55 → 9,55|9,85 → 9,85|0 / 0 / 0|11/11 · 11–15 botões na página · Campo da Liga com controle adaptativo|Medir velocidade de troca de times na mesma sessão|
|31|Liga|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0 / 0 / 0|11/11 · 47–207 botões na página · Busca de jogadores na Liga|Persistir seleção entre divisões sem ocultar resultados|
|32|Liga|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|0 / 0 / 0|11/11 · 55–55 botões na página · Atalhos no elenco de clubes da Liga|Confirmar trocas pendentes ao sair do editor|
|33|Liga|Mercado|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0 / 0 / 0|11/11 · 7–7 botões na página · Variação de atributos dos atletas da Liga|Conferir desequilíbrio financeiro em várias temporadas|
|34|Liga|Histórico|9,75 → 9,75|9,65 → 9,65|9,85 → 9,85|0 / 0 / 0|11/11 · 51–51 botões na página · Distribuição de placares na seleção da Liga|Ampliar navegação entre rodadas pela súmula|
|35|Liga|Almanaque|9,75 → 9,75|9,50 → 9,50|9,60 → 9,60|0 / 0 / 0|11/11 · 3–3 botões na página · Gráfico de rendimento por temporada|Diferenciar divisões em campanhas com acesso|
|36|Liga|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 17–23 botões na página · Participação por setor no recorte da Liga|Normalizar percentuais por minutos efetivos|
|37|Liga|Imprensa|9,65 → 9,65|9,45 → 9,45|9,60 → 9,60|0 / 0 / 0|11/11 · 5–5 botões na página · Manchete com placar da divisão|Criar linha do tempo de notícias por clube|
|38|Liga|Hall da Fama|9,50 → 9,50|9,30 → 9,30|9,35 → 9,35|0 / 0 / 0|11/11 · 11–11 botões na página · Paginação da galeria sem limite de seis edições|Validar mais de seis títulos por campeão usando teclado|
|39|Liga|Artilharia e Elencos|9,55 → 9,55|9,35 → 9,35|9,65 → 9,65|0 / 0 / 0|11/11 · 14–14 botões na página · Produção ofensiva agrupada por setor|Preservar seleção entre filtros de temporada|
|40|TV|Convite e nick|9,50 → 9,50|9,35 → 9,35|9,30 → 9,30|0 / 0 / 0|11/11 · 2–2 botões na página · Entrada do espectador e apelido|Confirmar reconexão no Safari de dispositivo físico|
|41|TV|Espera|9,45 → 9,45|9,30 → 9,30|9,25 → 9,25|0 / 0 / 0|11/11 · 9–9 botões na página · Sala antes do início da transmissão|Anunciar o início para leitores de tela|
|42|TV|Apresentação|9,85 → 9,85|9,55 → 9,55|9,75 → 9,75|0 / 0 / 0|11/11 · 25–25 botões na página · Escalações transmitidas no navegador|Conferir retratos em zoom de 150% no Windows|
|43|TV|Transmissão|9,95 → 9,95|9,55 → 9,55|9,95 → 9,95|0 / 0 / 0|11/11 · 14–14 botões na página · Desenho compartilhado com o FutTera estima o ponto de corte|Transmitir orientação real em vez de estimar pela trajetória|
|44|TV|Chat|9,35 → 9,35|9,25 → 9,25|9,35 → 9,35|0 / 0 / 0|11/11 · 19–19 botões na página · Chat na tela de transmissão|Conferir teclado virtual e mensagens longas em Safari|
|45|TV|Chaveamento|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0 / 0 / 0|11/11 · 14–14 botões na página · Chaveamento da transmissão|Acesso por teclado diretamente a cada etapa|
|46|TV|Estatísticas|9,60 → 9,60|9,35 → 9,35|9,55 → 9,55|0 / 0 / 0|11/11 · 8–8 botões na página · Estatísticas da transmissão|Conferir resumo ao voltar da tela cheia|
|47|TV|Jogadores|9,40 → 9,40|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · 30–30 botões na página · Consulta ao elenco na transmissão|Comparar titulares e reservas ao vivo|
|48|TV|Súmula e estatísticas|9,55 → 9,55|9,40 → 9,40|9,50 → 9,50|0 / 0 / 0|11/11 · 13–13 botões na página · Estatísticas na súmula|Fixar títulos ao rolar relatórios extensos|
|49|TV|Súmula e acontecimentos|9,55 → 9,55|9,40 → 9,40|9,70 → 9,70|0 / 0 / 0|11/11 · 14–14 botões na página · Eventos da partida|Manter posição após abrir e fechar replay|
|50|TV|Súmula e notas|9,55 → 9,55|9,35 → 9,35|9,50 → 9,50|0 / 0 / 0|11/11 · 35–35 botões na página · Notas dos atletas|Verificar alinhamento de apelidos compostos|
|51|TV|Artilharia|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · 8–8 botões na página · Artilharia no espectador|Preservar posição ao alternar divisão|
|52|TV|Apostas|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|0 / 0 / 0|11/11 · 22–22 botões na página · Interface de apostas sem movimentação real|Conferir saldo após reconexão em ambiente de testes isolado|
|53|TV|Encerramento|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0 / 0 / 0|11/11 · 15–15 botões na página · Fim da transmissão|Facilitar a volta à sala em orientação horizontal|
|54|TV|Final e taça|9,95 → 9,95|9,50 → 9,50|9,65 → 9,65|0 / 0 / 0|11/11 · 9–9 botões na página · Final e premiação da TV|Rever a taça e o pódio em Windows nativo|

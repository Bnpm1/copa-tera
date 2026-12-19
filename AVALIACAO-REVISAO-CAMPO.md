# FutTera • campo e acesso às competições
19 de dezembro de 2026 · versão d21ad77 · motor 595d82e

A referência para as notas e os jogos é 6820def. Encontrei 44002a9 e 5e1e47f na main e preservei ambos. A saída de tela cheia já estava em 44002a9. A divisão inicial do pacote e parte da lógica das mãos já estavam em 5e1e47f. Este ciclo inclui ee9a829, 595d82e e d21ad77. O código do motor ficou idêntico durante os testes finais de interface.

## Acesso após amistoso

O atalho de saída agora aparece no resultado rápido e ao vivo, recebe foco, abre a Liga na partida e diferencia Copa nova, encerrada com título e ativa. A montagem continua exigindo confirmação. Testei também fechar a montagem e voltar sem apagar a competição. O teste da primeira versão encontrou botões de 42 px em 360 px. Corrigi para 44 px.

Um clique no ambiente de desenvolvimento congestionado ultrapassou 20 s. Em outra rodada, a aba aberta durante a troca do pacote perdeu o menu. Reproduzi a remoção do menu simulando erro HTTP 404 de um arquivo de mercado. Agora a rejeição da importação exibe um aviso local. No ensaio controlado o botão da Liga passou de zero para um, sem erro de página. Foi possível entrar na Série D e chegar ao sorteio da Copa. É uma causa reproduzível compatível com o sintoma. Não há registro do navegador original para provar que era a única causa. Uma aba antiga ainda precisa carregar a versão nova. O painel afetado por arquivo ausente pode precisar de recarga depois de salvar.

## Resultados de campo

|Métrica|6820def|Atual|Leitura|
|---|---:|---:|---|
|Distância média entre defesa e meio com nove, dm|94,54|66,43|Média simples dos 18 cenários. Todos menores|
|Sete regressões, dm|104,05|65,18|Antes das regressões a média era 89,33|
|Recuperação em até 5 s|47/215|61/243|21,86% → 25,10%. Referência mais antiga 58/229 ou 25,33%|
|Laterais|1/22|3/28|Ainda abaixo de 4/18|
|Continuidade do volante|1/10|1/8|Uma única ocorrência|
|Corrida falsa com continuação|36/1.170|46/1.241|3,08% → 3,71%. Nos 18 pares, 1 com e 1 sem. Sem efeito causal demonstrado|
|Fechamento em jogo aberto|86,40%|83,71%|Regressão de 2,69 pontos percentuais nos 12 jogos|
|Distância à bola em preparação, dm|46,70|42,40|Melhor que a última, pior que 37,64. Mistura pré-falta e cobrança|
|Distância ao receptor, dm|56,09|53,48|53 observações antigas e 44 atuais|
|Defesas consecutivas|4|9|Chegou a 1 na primeira revisão. Em 5e1e47f eram 11|
|Sobras retidas pelo ataque|59/220|38/193|26,82% → 19,69%. A nova série independente deu 13/65|
|Gols com interseção das luvas|117|50|16 nos 100 jogos adicionais. Interseção não equivale a defesa certa|
|Chutes / gols / xG|3.848 / 619 / 637,12|3.771 / 576 / 622,27|Menos 43 gols, superestimativa de 46,27|
|Brier por chute|0,097890|0,090759|Menor é melhor. Mudaram os chutes gerados|
|100 independentes, chutes / gols / xG|1.356 / 230 / 218,13|1.246 / 204 / 206,28|Brier 0,098473 → 0,098319. Ganho pequeno|

### Individualização do 9 contra 11

Os pares alternam equipe e placar. A coluna inicial é a anterior a 6820def. O número de posses pode mudar, mesmo usando a mesma semente. Uma distância menor não prova cobertura de todos os passes.

|Semente|Cenário|Inicial|6820def|Atual|Leituras atuais|
|---|---:|---:|---:|---:|---:|
|723580|0|105.34|112.91|56.78|16|
|723580|1|73.4|106.55|68.22|119|
|723580|2|126.4|90.75|66.05|129|
|723580|3|108.69|79.08|57.21|119|
|723580|4|92.51|107.48|66.72|77|
|723580|5|108.08|71.47|59.35|102|
|98193|0|147.63|86.09|55.65|87|
|98193|1|89.09|92.8|59.73|120|
|98193|2|111.98|101.68|70.12|122|
|98193|3|88.89|106.36|72.55|101|
|98193|4|100.94|81.15|71.21|99|
|98193|5|110.56|100.08|63.18|97|
|121217|0|221.75|86.65|60.37|108|
|121217|1|98.91|122.3|65.36|107|
|121217|2|99.06|93.37|79.29|104|
|121217|3|143.02|86.34|81.9|98|
|121217|4|106.06|96.74|75.19|96|
|121217|5|77.14|79.92|66.91|111|

Na outra remoção, saíram os atletas nos índices 2 e 3 no lugar dos dois últimos. Distâncias das seis combinações em dm de 52,50, 53,99, 50,17, 44,37, 51,80 e 72,71.

### Calibração por técnica

Cada valor contém chutes / gols / xG. A linha de sobra cruza as técnicas. As sementes extras são distintas das de calibração, mas reutilizadas como referência histórica. Não constituem validação externa com futebol real.

|Técnica|300 anteriores|300 atuais|100 adicionais|
|---|---:|---:|---:|
|cabeça|269 / 52 / 49,28|286 / 52 / 54,15|106 / 21 / 18,70|
|cavadinha|135 / 53 / 51,70|137 / 53 / 53,28|48 / 21 / 20,96|
|colocada|158 / 34 / 33,58|172 / 20 / 30,16|77 / 7 / 11,98|
|coxa|52 / 8 / 11,34|57 / 7 / 13,30|14 / 2 / 2,69|
|forte|1404 / 144 / 158,61|1318 / 126 / 140,61|407 / 49 / 42,49|
|falta|114 / 2 / 3,53|134 / 1 / 3,30|37 / 0 / 0,90|
|peito|331 / 32 / 36,84|353 / 51 / 40,20|108 / 11 / 12,65|
|pênalti|143 / 121 / 124,31|144 / 123 / 126,48|47 / 40 / 40,52|
|rasteira|1242 / 173 / 167,93|1170 / 143 / 160,79|402 / 53 / 55,38|
|sobra|161 / 63 / 61,22|177 / 66 / 69,16|65 / 28 / 24,98|

### O que mudou e onde a simulação ainda falha

- 1–5. Bloco reduzido, jogador de pressão, fechamento da saída e cobertura em profundidade. As sete regressões dirigidas foram revertidas. O fechamento geral, as ações do volante e a vantagem das corridas continuam em aberto.
- 6–12. Rota de terceiro homem reavaliada na chegada, com impedimento, percepção, risco do treinador e resposta defensiva. A continuação dura uma ação. Não há prova de trocas longas autônomas, aprendizado profundo ou perfis técnicos distinguíveis em escala.
- 13–15. Acompanhamento do receptor antes do duelo, proteção do círculo de cobrança, movimentos de profundidade, retorno e abertura. Persistem diferenças entre marcação do receptor e distância à bola. Rotinas específicas existem, sem validação exaustiva de todas as combinações.
- 16–25. Mãos com início, direção e extensão independentes, bloqueio com a perna, trajetória examinada até a superfície, recuperação orientada à sobra e desvio conforme impacto. Uma revisão intermediária parava antes da superfície em 898 defesas. Outra favorecia as mãos em 580 de 586. Na final houve 1.010 contatos registrados em 1.010 defesas, 701 de mãos, 303 de pés e só 6 de corpo. Alguns desfechos e pontos de chegada ainda são escolhidos antes da física. Há aproximação residual e a checagem de linha não cobre toda penalidade e todo cruzamento.
- Nos 48 pares com mesmo goleiro, origem, alvo, tempo e trajetória até o primeiro impacto, 44 bloqueios em repouso e 26 depois do mergulho, contra 38 e 24 no controle de 5e1e47f. Quatro tempos, quatro destinos e três técnicas. A recuperação em inversão continua penalizada.
- [Câmera lenta](revisao-campo/luvas.html) contém as 51 interseções da bateria de 115. Abra o HTML localmente. As vistas são reconstruções relativas ao goleiro, não vídeos originais. Reprodução a 1/8 e verificação em três momentos. Houve 8 tangenciais, 19 parciais e 24 profundas. A [outra série](revisao-campo/intersecoes-117.csv) separa 117 casos por semente, jogo, chute, tempo, alturas e penetração. Foram 19 tangenciais, 47 parciais e 51 profundas. A classificação geométrica não determina por si só o erro do goleiro.
- 26–30. Recalibração contextual e diferenças de trajetória, rotação, atrito, frenagem e resposta ao impacto. Falta validar o xG de faltas com mais gols. Na semente 9405824 dois companheiros já próximos não podiam se afastar. Permitir saída progressiva corrigiu 30 ocorrências na mesma bateria, entre elas 25 amostras de bola descolada. Não se demonstrou ausência universal de deslizamento ou resposta exata a colisões múltiplas.
- 31–40. Setores do elenco, busca e comparação de troca, acervo ordenado, classificação por vizinhança, calendário de 38 rodadas, chance por minuto, salto no replay, informação da TV, corpo em corrida, orientação e confete. A matriz não equivale a reconstruir todas as 55 telas. Faltam animações específicas, estádios distintos por clube, clima, entradas e premiações.
- 41–50. Reutilização de objetos de desenho e camada de torcida, retirada de 177 linhas CSS duplicadas, telas secundárias sob demanda e proteção contra importação falha. Pacote de entrada 498,70 → 397,05 kB, gzip 178,99 → 150,01 kB. Parte da redução já estava na main antes deste ciclo. A biblioteca compartilhada e os módulos adiados continuam no total baixado conforme o uso.

### Validação

- 300 partidas de comparação, 100 extras, metade completas e metade progressivas em cada conjunto. Os 12 jogos detalhados à parte somaram 1.134 minutos, 84 contatos confirmados em 84 e 507.650 amostras de renderização com 0,5×, 1×, 2× e 4×. Passo máximo normalizado 2,9574 dm. Sem falhas nessa bateria. Os 400 jogos não foram renderizados integralmente em cada velocidade.
- Produção compilada. O balanceamento incluiu 17 formações com 204 participações por formação. Migração, restauração, 13 clubes, sete formatos, 78 jogos e 380 partidas na Série D passaram nos ensaios de compatibilidade. Sem mudança intencional nos formatos de salvamento, identidades, saldos ou escudos. Sem acesso ao save real do usuário.
- Produção após amistoso rápido, pulado e encerrado naturalmente em 4×, com botão de Liga, Série D, retorno, criação e primeiro jogo da Copa. Medição dos controles nas 11 larguras. Falha controlada de importação e teste de retorno sem apagar Copa ativa.
- [Matriz de 605 casos](revisao-campo/matriz.csv) com 55 vistas por 11 tamanhos no Chromium, de 360×800 a 1920×1080, sem estouro horizontal e sem cortes detectados pelo roteiro. A matriz foi gerada antes da última mudança de saídas e o novo painel foi conferido separadamente. Não prova a execução de todos os controles. Windows nativo a 125% e 150%, Safari real e hardware modesto físico indisponíveis.
- WebKit 26 no Linux passou em reconexão durante replay, sequência atrasada, retorno ao vivo, mudança de partida e login automático. Um ensaio de quadros teve timeout de 4 s. As repetições isoladas anteriores à retomada passaram com 22.502, 10.724, 5.459 e 2.966 quadros por velocidade, reconexão no intervalo. Carteiras e apostas passaram nos testes locais. Não houve validação na rede de trabalho.
- 10 espectadores, 72 mil entregas, 24 partidas, 7.200 s simulados em 71,2 s. RSS do servidor de 48.168 KiB a 60.076 no pico e 54.904 na última leitura. Heap após coleta em quatro ciclos de dez telas de 4.772, 4.840, 4.890 e 4.912 KiB. Não substitui um campeonato inteiro em tempo real.

Medição de desenho no canvas 1440×900, cinco segundos por velocidade em cada repetição. O percentil 95 representa o intervalo entre desenhos.

|Velocidade|FPS 1|FPS 2|p95 1, ms|p95 2, ms|
|---|---:|---:|---:|---:|
|0.5×|55.99|56.80|19.90|18.40|
|1×|57.80|58.59|19.20|17.90|
|2×|59.06|57.40|18.20|19.80|
|4×|56.80|56.80|20.10|20.80|

### Reprodução e evidências

[Amostras](revisao-campo/amostras.json) · [Registro técnico](revisao-campo/REGISTRO-TECNICO.txt)

Para cada lote, usar os valores de semente, stress e modalidade do JSON com `node scripts/radar-regression.mjs 0 25 SEMENTE STRESS MODALIDADE --audit`. A ordem das métricas de chutes é quantidade, gols, soma de xG e Brier. Repetir sem auditoria com 6 jogos e sementes 9234117 e 9405824, respectivamente full e live com stress. Usar também `node scripts/transicoes.mjs`, `node scripts/segunda-defesa.mjs`, `node scripts/marcacao-receptor.mjs` e `PRESS_SEED=723580 node scripts/duelos-dirigidos.mjs press 0`, variando os índices e sementes da tabela. Para produção, executar `npm run build`, `node scripts/pc/saidas-amistoso.mjs` e `node scripts/pc/painel-indisponivel.mjs`.

## Notas editoriais

Escala histórica preservada. Alteração de 0,05 para mudança localizada e até 0,15 para nova leitura ou fluxo diretamente verificado. Quando faltou evidência, mantive a nota. As médias não são probabilidades nem medidas objetivas de qualidade. A coluna geral é a média das notas gerais de tela, separada da IA. Metas não alcançadas.

|Grupo|Antes|Agora|Δ|Meta|
|---|---:|---:|---:|---:|
|IA|9,690|9,700|+0,010|9,90|
|Visual|9,546|9,575|+0,029|9,80|
|Responsividade|9,436|9,444|+0,008|9,85|
|Geral|9,494|9,521|+0,027|9,85|

### 21 critérios

|Critério|Anterior|Atual|Δ|Evidência e limite|
|---|---:|---:|---:|---|
|Escolha de passe|9,85|9,85|0,00|Passe de continuação reavaliado no recebimento. Falta medir a escolha com o mesmo marcador.|
|Memória dos duelos|9,50|9,50|0,00|Memória de confrontos preservada. Falta medir a ação seguinte do mesmo par.|
|Recuperação do goleiro|9,70|9,75|+0,05|Pé de apoio e reação após queda. Ainda perde defesas nas inversões curtas.|
|Segunda bola|9,75|9,75|0,00|Desvio depende do impacto. Faltam disputas pareadas com três concorrentes.|
|Inércia|9,75|9,75|0,00|Recupera separação sem salto. Faltam curvas sob fadiga em campo pesado.|
|Corrida falsa|9,65|9,65|0,00|Parceiro ocupa o espaço. Falta vantagem causal com a corrida ativada.|
|Domínio de bola|9,75|9,75|0,00|Teste de condução repetido após o travamento. Faltam giros de costas.|
|Orientação corporal|9,50|9,50|0,00|Rotação do desenho limitada. Falta medir alinhamento da passada ao apoio.|
|Decisão defensiva|9,90|9,95|+0,05|18 de 18 distâncias menores. Cobertura em jogo aberto ainda oscila.|
|Cara a cara|9,70|9,70|0,00|Bloqueio baixo com a perna. Isolar saídas frontais e encurtamento.|
|Personalidade dos técnicos|9,55|9,55|0,00|Risco e largura mudam o plano. Falta distinguir clubes com elenco idêntico.|
|Contato físico|9,75|9,80|+0,05|Dois atletas antes imóveis voltaram a andar. Contato de três corpos ainda aproximado.|
|Dribles|9,60|9,60|0,00|Sem comparação isolada de finta sob pressão.|
|Interceptações|9,70|9,70|0,00|Fechamento da saída. Recuperação em cinco segundos ainda abaixo da referência antiga.|
|Construção coletiva|9,90|9,90|0,00|Terceiro homem e rota alternativa. Continuidade do volante pouco amostrada.|
|Bloqueios|9,65|9,70|+0,05|Varredura até contato. Persistem lances com desfecho pré-selecionado.|
|Bola aérea|9,80|9,80|0,00|Escanteio e cruzamento destravados. Falta isolar disputa aérea no tráfego.|
|Bolas paradas|9,90|9,90|0,00|Marcador acompanha o receptor. Separar passe pré-falta da cobrança curta.|
|Torcida e pressão|9,30|9,30|0,00|Torcida em camada reutilizável. Sem nova prova de efeito sobre decisões.|
|Equilíbrio da Liga|9,50|9,50|0,00|Migração e calendário preservados. Falta equilíbrio de várias temporadas.|
|Adaptação coletiva|9,80|9,80|0,00|Comportamento muda conforme perdas. Falta comparar com a aprendizagem desligada.|

### 55 telas

IDs 0–24 da Copa, 25–39 da Liga, 40–54 da TV. Cada coluna mostra anterior → atual (diferença).

|ID|Tela|Visual|Responsividade|Geral|Evidência|Falta para 10|
|---|---|---|---|---|---|---|
|0|Início|9,55 → 9,55 (0,00)|9,45 → 9,45 (0,00)|9,45 → 9,45 (0,00)|Menu liberado após amistoso|Retorno após virada de fase|
|1|Campeonato|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,35 → 9,40 (+0,05)|Primeiro jogo após amistoso|Fases em janela baixa|
|2|Criar campeonato|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|9,60 → 9,65 (+0,05)|Criação e sorteio com 13|Foco após sorteio|
|3|Amistoso|9,40 → 9,45 (+0,05)|9,40 → 9,45 (+0,05)|9,35 → 9,45 (+0,10)|Saídas diretas após o resultado|Rolagem na escalação|
|4|Ao Vivo|9,85 → 9,90 (+0,05)|9,60 → 9,60 (0,00)|9,95 → 9,95 (0,00)|Passada e rotação|Fluidez a 4×|
|5|Apresentação|9,80 → 9,80 (0,00)|9,60 → 9,60 (0,00)|9,65 → 9,65 (0,00)|11 larguras, sem alteração específica avaliada|Conferir saída por teclado|
|6|Fim de jogo|9,35 → 9,50 (+0,15)|9,35 → 9,40 (+0,05)|9,40 → 9,50 (+0,10)|Chances por equipe e minuto|Próxima partida em janela baixa|
|7|Replay|9,70 → 9,75 (+0,05)|9,50 → 9,50 (0,00)|9,90 → 9,95 (+0,05)|Busca de chute e maior chance|Legendas nas trocas rápidas|
|8|Jogadores|9,50 → 9,50 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Manter filtros visíveis|
|9|Carta do atleta|9,50 → 9,55 (+0,05)|9,50 → 9,50 (0,00)|9,45 → 9,50 (+0,05)|Barras de atributos|Zoom com janela baixa|
|10|Times e identidade|9,90 → 9,90 (0,00)|9,75 → 9,75 (0,00)|9,85 → 9,85 (0,00)|11 larguras, sem alteração específica avaliada|Verificar escudos com alto contraste|
|11|Tática|9,55 → 9,55 (0,00)|9,45 → 9,45 (0,00)|9,55 → 9,55 (0,00)|11 larguras, sem alteração específica avaliada|Rever arraste nas bordas|
|12|Editar elenco|9,35 → 9,50 (+0,15)|9,30 → 9,40 (+0,10)|9,25 → 9,35 (+0,10)|Setores, OVR e edição em coluna|Ações fixas com teclado virtual|
|13|Mercado|9,50 → 9,60 (+0,10)|9,45 → 9,55 (+0,10)|9,45 → 9,55 (+0,10)|Busca e comparação dos dois lados|Propostas com nomes extensos|
|14|Histórico|9,50 → 9,55 (+0,05)|9,50 → 9,50 (0,00)|9,55 → 9,60 (+0,05)|Destaque respeita ordenação|Acervo extenso|
|15|Almanaque|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|11 larguras, sem alteração específica avaliada|Encurtar caminho até o recorde|
|16|Impacto e Dados|9,40 → 9,45 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,40 (+0,05)|Três líderes do filtro|Leitura dos gráficos sem cor|
|17|Imprensa|9,45 → 9,50 (+0,05)|9,35 → 9,35 (0,00)|9,35 → 9,40 (+0,05)|Resultados na capa|Manchetes longas|
|18|Hall da Fama|9,50 → 9,55 (+0,05)|9,35 → 9,35 (0,00)|9,30 → 9,35 (+0,05)|Cinco destaques|Filtro de edições|
|19|Artilharia e Elencos|9,40 → 9,40 (0,00)|9,30 → 9,30 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Fixar filtros em acervo longo|
|20|Clubes e campinho|9,60 → 9,60 (0,00)|9,55 → 9,55 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Conferir nomes nas laterais|
|21|Inscrições|9,60 → 9,60 (0,00)|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Destacar vagas restantes|
|22|Configurações|9,35 → 9,40 (+0,05)|9,30 → 9,30 (0,00)|9,25 → 9,30 (+0,05)|Seleção de cópia de segurança|Recuperação com arquivo inválido|
|23|Estúdio da TV|9,35 → 9,35 (0,00)|9,30 → 9,30 (0,00)|9,40 → 9,40 (0,00)|11 larguras, sem alteração específica avaliada|Testar prévia com chat|
|24|Cerimônia|9,80 → 9,85 (+0,05)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|Confete sobre o campo|Pódio em movimento reduzido|
|25|Campeonato|9,60 → 9,60 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|11 larguras, sem alteração específica avaliada|Destacar acesso e descenso|
|26|Tabela|9,40 → 9,50 (+0,10)|9,35 → 9,35 (0,00)|9,30 → 9,40 (+0,10)|Clubes vizinhos selecionáveis|Cabeçalho na rolagem|
|27|Rodadas|9,50 → 9,55 (+0,05)|9,50 → 9,50 (0,00)|9,50 → 9,55 (+0,05)|Calendário das 38 rodadas|Teste pelo teclado da campanha completa|
|28|Notas do jogo|9,60 → 9,60 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Explicar os critérios de desempate|
|29|Amistoso|9,45 → 9,50 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,55 (+0,05)|Ações pós-jogo compartilhadas|Comparar reservas no pré-jogo|
|30|Ao Vivo|9,80 → 9,85 (+0,05)|9,55 → 9,55 (0,00)|9,85 → 9,85 (0,00)|Passada e giro|Nomes longos a 4×|
|31|Jogadores|9,50 → 9,50 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Conferir filtros de divisão|
|32|Times|9,90 → 9,90 (0,00)|9,70 → 9,70 (0,00)|9,85 → 9,85 (0,00)|11 larguras, sem alteração específica avaliada|Conferir nomes extensos|
|33|Mercado|9,40 → 9,50 (+0,10)|9,40 → 9,50 (+0,10)|9,35 → 9,45 (+0,10)|Busca e comparação|Custo em janela baixa|
|34|Histórico|9,65 → 9,70 (+0,05)|9,65 → 9,65 (0,00)|9,70 → 9,75 (+0,05)|Destaque conforme ordenação|Agrupar por temporada|
|35|Almanaque|9,70 → 9,70 (0,00)|9,50 → 9,50 (0,00)|9,55 → 9,55 (0,00)|11 larguras, sem alteração específica avaliada|Medir busca em acervo longo|
|36|Impacto e Dados|9,40 → 9,45 (+0,05)|9,40 → 9,40 (0,00)|9,35 → 9,40 (+0,05)|Líderes pelo filtro|Eixos pelo teclado|
|37|Imprensa|9,55 → 9,60 (+0,05)|9,45 → 9,45 (0,00)|9,50 → 9,55 (+0,05)|Resultados da divisão|Persistência ao trocar série|
|38|Hall da Fama|9,45 → 9,50 (+0,05)|9,30 → 9,30 (0,00)|9,25 → 9,30 (+0,05)|Destaques históricos|Separar títulos por divisão|
|39|Artilharia e Elencos|9,55 → 9,55 (0,00)|9,35 → 9,35 (0,00)|9,65 → 9,65 (0,00)|11 larguras, sem alteração específica avaliada|Evitar quebra de coluna numérica|
|40|Convite e nick|9,50 → 9,50 (0,00)|9,35 → 9,35 (0,00)|9,25 → 9,30 (+0,05)|Login automático ao recarregar|Recuperação com perfil expirado|
|41|Espera|9,45 → 9,45 (0,00)|9,30 → 9,30 (0,00)|9,25 → 9,25 (0,00)|11 larguras, sem alteração específica avaliada|Indicar espera pelo organizador|
|42|Apresentação|9,85 → 9,85 (0,00)|9,55 → 9,55 (0,00)|9,75 → 9,75 (0,00)|11 larguras, sem alteração específica avaliada|Testar pular com teclado|
|43|Transmissão|9,85 → 9,90 (+0,05)|9,55 → 9,55 (0,00)|9,95 → 9,95 (0,00)|Replay e retomada real no WebKit|Safari e rede de trabalho|
|44|Chat|9,35 → 9,35 (0,00)|9,25 → 9,25 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Testar apelidos longos com foco no envio|
|45|Chaveamento|9,50 → 9,50 (0,00)|9,45 → 9,45 (0,00)|9,50 → 9,55 (+0,05)|Foco e repescagem|Percurso longo por teclado|
|46|Estatísticas|9,55 → 9,60 (+0,05)|9,35 → 9,35 (0,00)|9,50 → 9,55 (+0,05)|Chances já exibidas|Nomes em colunas estreitas|
|47|Jogadores|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Comparar reservas e titulares|
|48|Súmula e estatísticas|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Manter cabeçalho durante rolagem|
|49|Súmula e acontecimentos|9,55 → 9,55 (0,00)|9,40 → 9,40 (0,00)|9,70 → 9,70 (0,00)|11 larguras, sem alteração específica avaliada|Voltar ao lance após replay|
|50|Súmula e notas|9,55 → 9,55 (0,00)|9,35 → 9,35 (0,00)|9,50 → 9,50 (0,00)|11 larguras, sem alteração específica avaliada|Alinhar notas e nomes longos|
|51|Artilharia|9,40 → 9,40 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Preservar posição ao trocar série|
|52|Apostas|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|9,35 → 9,35 (0,00)|11 larguras, sem alteração específica avaliada|Testar estados de encerramento|
|53|Encerramento|9,45 → 9,45 (0,00)|9,40 → 9,40 (0,00)|9,40 → 9,40 (0,00)|11 larguras, sem alteração específica avaliada|Destacar retorno à sala|
|54|Final e taça|9,90 → 9,95 (+0,05)|9,50 → 9,50 (0,00)|9,65 → 9,65 (0,00)|Confete em primeiro plano|Taça no Windows a 150%|

# Campo Vivo · FutTera · 20/12/2026

Código em 6ebc7b0 e transmissão em d410551. Base 148caca, incluindo as cartas e posições do TeraClub. Os testes rodaram com dados locais. Os arquivos de configuração e cadastros reais ficaram intactos.

## Resultados e limites

O motor permite disputar a bola imediatamente após interceptação, protege o lado interno durante a condução, aproxima duas linhas com nove e mantém a rotação por até sete minutos da simulação. Considera três respostas rivais e guarda experiências por adversário com decaimento. Nos chutes comuns enquadrados, o lançamento segue até o gol ou contato. As cobranças diretas, entregas aéreas e disputa por pênaltis conservam decisões legadas. Há contato de luva, canela, tronco e pé. O ensaio pareado teve 47/48 em repouso e 34/48 após mergulho, antes 44 e 29.

Em doze jogos, 92,61% de fechamento em campo aberto, distância de preparo de 37,02 dm e 44/44 em saídas curtas. Nos 30 de semente 7831451, 349/1195 recuperações em 5 segundos (29,21%, antes 26,07%), 45/147 após perda de lateral (30,61%, antes 30,77%) e 14/35 continuidades de volante (40%, antes 63,41%). O teste dirigido de corridas falsas teve 0 recepções em ambos os grupos nos 20 registros emparelhados. Os experimentos posteriores de apoio ao volante e antebraço ficaram isolados por piora em outros indicadores.

Dois duelos curtos na bateria padrão exigiram abrir espaço na direção radial. O cenário 13 e as 24 partidas completas passaram após a correção. As simulações em lote 0–3, ensaios curtos e testes de navegação antecedem essa última alteração de contato.

### Distância entre linhas em dm · menor é melhor

|Semente|Cenário|Antes|Atual|Diferença|
|---|---:|---:|---:|---:|
|723580|0|47.11|34.94|-12.17|
|723580|1|55.20|31.32|-23.88|
|723580|2|49.06|42.29|-6.77|
|723580|3|53.89|36.33|-17.56|
|723580|4|56.56|34.35|-22.21|
|723580|5|48.57|37.59|-10.98|
|98193|0|61.99|26.43|-35.56|
|98193|1|66.11|47.85|-18.26|
|98193|2|58.10|41.05|-17.05|
|98193|3|61.66|34.76|-26.90|
|98193|4|51.23|39.60|-11.63|
|98193|5|54.59|32.58|-22.01|
|121217|0|63.52|34.90|-28.62|
|121217|1|63.62|37.07|-26.55|
|121217|2|68.88|45.45|-23.43|
|121217|3|81.22|31.14|-50.08|
|121217|4|64.46|39.90|-24.56|
|121217|5|55.75|35.36|-20.39|

### Finalizações

Cada grupo é apresentado separadamente. A versão experimental F completou 300 + 100 + 100 jogos, com 593/598,609, 180/190,678 e 195/206,944 em gols/xG. Esses números não representam o motor publicado. A amostra inédita do motor integrado usa uma sequência diferente. A tabela inclui só lotes completos na data de corte.

|Amostra|Jogos|Chutes|Gols|xG|Brier|Interseções|Consecutivas|Rebotes ao ataque|
|---|---:|---:|---:|---:|---:|---:|---:|---|
|Comparável|200|2370|387|404.715|0.110029|25|0|17/81|

|Técnica|Chutes|Gols|xG|Brier|
|---|---:|---:|---:|---:|
|cabeça|184|34|38.738|0.154929|
|cavadinha|93|42|37.14|0.298579|
|colocada|102|18|18.904|0.130348|
|coxa|42|2|8.833|0.085249|
|forte|832|101|91.434|0.095243|
|free|66|0|4.339|0.004966|
|peito|214|29|28.38|0.112825|
|pen|100|77|80.139|0.177118|
|rasteira|737|84|96.809|0.089812|

Na medição separada de 31 faltas, 31,15 dm até a bola e 52,29 dm até o receptor, pior que os 47,60 anteriores. Nos pares de segunda defesa por intervalo, repouso e repetição foram 11/3 a 360 ms, 12/7 a 620 ms, 12/12 a 1050 ms e 12/12 a 1750 ms. Cada grupo tem doze tentativas.

Os 41 casos anteriores têm classificação geométrica em intersecoes-41.csv. Não houve revisão visual individual conclusiva. O Brier de referência foi 0,101351. A precisão global e a frequência de segundas defesas seguem como riscos.

### Uso, transmissão e desempenho

Build de produção em 350,54 kB, 134,35 kB gzip (390,22 e 147,88 na referência). O teste de produção detectou ausência do VoicePanel no módulo sob demanda. A importação de classes corrigiu o erro. Quatro ciclos de navegação resultaram em 5077, 5174, 5207 e 5231 KiB após coleta. Produção, painel indisponível, consultas e saídas de amistoso passaram, incluindo tela cheia, criação com 13 clubes, Série D e súmulas. O teste de desenvolvimento expirou uma vez após a criação da Copa, sob carga simultânea. A repetição simultânea ao FPS expirou ao abrir Amistoso. O ensaio separado de produção passou nos três modos. Migração, 80 clubes, 17 formações dos dois lados, saldos e carteiras passaram em ensaios locais.

Dez espectadores em Chromium, reconexão de espectador e organizador, placar idêntico e segundo jogo. WebKit 26.0 com Playwright 1.57.0 e compilação 2227 passou com descarte de um terço dos quadros de replay e intervalos variáveis. Windows nativo e Safari real indisponíveis. A matriz é de desenvolvimento, anterior ao último ajuste de desempenho. As medições de geometria não cobrem todo o fluxo manual.

Último ponto da medição do relay em tempo real, 1620 s e 58088 KiB. A sessão de várias horas não está certificada.

FPS durante testes concorrentes em 0,5×, 1×, 2× e 4× — 35.05, 40.16, 28.2, 29.17

[Amostras](campo-vivo/amostras.json) · [Chutes](campo-vivo/chutes.csv) · [Matriz](campo-vivo/matriz.csv) · [Contatos](campo-vivo/intersecoes-41.csv) · [PC](campo-vivo/pc.jpg) · [Celular](campo-vivo/celular.jpg)

## Avaliação conservadora

Mantive as notas de referência quando não há base homogênea para atribuir diferenças numéricas. São valores provisórios, sem certificação das metas. As evidências abaixo apontam avanços e regressões. IA 9,710, visual 9,590, responsividade 9,444 e geral 9,538.

|IA|Antes|Atual provisória|Δ|Evidência e limite|
|---|---:|---:|---:|---|
|Escolha de passe|9,85|9,85|0,00|Três reações rivais, ainda há interceptações em saídas curtas|
|Memória dos duelos|9,50|9,50|0,00|Memória por dupla com decaimento, sem prova causal isolada|
|Recuperação do goleiro|9,80|9,80|0,00|34 de 48 após mergulho, faltam 13 para igualar o repouso|
|Segunda bola|9,80|9,80|0,00|Rebotes ofensivos e poucas segundas defesas|
|Inércia|9,75|9,75|0,00|Atrito tangencial, curvas ainda precisam de inspeção lenta|
|Corrida falsa|9,65|9,65|0,00|Sem vantagem nos pares dirigidos|
|Domínio de bola|9,75|9,75|0,00|Posse verificada, passes do volante interrompidos|
|Orientação corporal|9,55|9,55|0,00|Giro contínuo, falta avaliar as inversões no celular|
|Decisão defensiva|9,95|9,95|0,00|18 cenários melhores, validar também blocos com oito|
|Cara a cara|9,70|9,70|0,00|Chutes comuns livres, cobranças especiais ainda parcialmente previstas|
|Personalidade dos técnicos|9,55|9,55|0,00|Risco e largura por placar, substituições incompletas|
|Contato físico|9,80|9,80|0,00|Contato radial corrigido, faltam outras sementes|
|Dribles|9,60|9,60|0,00|Duelos por jogador, variar atributos extremos|
|Interceptações|9,70|9,70|0,00|Fechamento 92,61%, validar desvio após interceptação|
|Construção coletiva|9,90|9,90|0,00|Volantes 14/35, abaixo de 26/41|
|Bloqueios|9,75|9,75|0,00|Canela e tronco, ainda há interseções|
|Bola aérea|9,80|9,80|0,00|Rotas de escanteio revistas, resultado aéreo parcialmente previsto|
|Bolas paradas|9,90|9,90|0,00|44/44 saídas curtas, faltam rotinas de todos os tipos|
|Torcida e pressão|9,30|9,30|0,00|Sombras e público, sem validação emocional|
|Equilíbrio da Liga|9,50|9,50|0,00|Liga e migração testadas, faltam temporadas longas|
|Adaptação coletiva|9,80|9,80|0,00|Pressão melhor, laterais abaixo da referência|

|ID|Tela|Visual antes → atual|Responsividade antes → atual|Geral antes → atual|Δ V/R/G|Evidência|Limite|
|---:|---|---|---|---|---|---|---|
|0|Início|9,55 → 9,55|9,45 → 9,45|9,45 → 9,45|0/0/0|Atalho Ctrl K|Simular queda de conexão durante atualização do aplicativo|
|1|Campeonato|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0/0/0|Fluxos após amistoso|Testar todas as fases em janela baixa|
|2|Criar campeonato|9,60 → 9,60|9,65 → 9,65|9,65 → 9,65|0/0/0|Fluxos após amistoso|Testar todas as fases em janela baixa|
|3|Amistoso|9,45 → 9,45|9,45 → 9,45|9,45 → 9,45|0/0/0|Fluxos após amistoso|Trocar escalação usando teclado virtual|
|4|Ao Vivo|9,95 → 9,95|9,60 → 9,60|9,95 → 9,95|0/0/0|Orientação contínua e luz|Validar os movimentos a 4× em dispositivo modesto|
|5|Apresentação|9,80 → 9,80|9,60 → 9,60|9,65 → 9,65|0/0/0|Apresentação por linhas|Percurso completo pelo teclado|
|6|Fim de jogo|9,50 → 9,50|9,40 → 9,40|9,50 → 9,50|0/0/0|Fluxos após amistoso|Próxima partida em janela baixa|
|7|Replay|9,75 → 9,75|9,50 → 9,50|9,95 → 9,95|0/0/0|Orientação contínua e luz|Legendas nas trocas rápidas|
|8|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0/0/0|11 resoluções, sem reconstrução própria|Manter os filtros visíveis em listas extensas|
|9|Carta do atleta|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0/0/0|11 resoluções, sem reconstrução própria|Zoom com janela baixa|
|10|Times e identidade|9,90 → 9,90|9,75 → 9,75|9,85 → 9,85|0/0/0|Profundidade por setor|Verificar escudos com alto contraste|
|11|Tática|9,55 → 9,55|9,45 → 9,45|9,55 → 9,55|0/0/0|Profundidade por setor|Rever arraste nas bordas|
|12|Editar elenco|9,55 → 9,55|9,40 → 9,40|9,40 → 9,40|0/0/0|Profundidade por setor|Avaliar goleiro improvisado e edição simultânea de reservas|
|13|Mercado|9,65 → 9,65|9,55 → 9,55|9,60 → 9,60|0/0/0|Simulação de vagas|Conferir trocas em elencos muito grandes e teclado virtual|
|14|Histórico|9,60 → 9,60|9,50 → 9,50|9,70 → 9,70|0/0/0|Filtro de gols e súmulas|Persistir dupla por competição e medir décadas de arquivo|
|15|Almanaque|9,50 → 9,50|9,40 → 9,40|9,35 → 9,35|0/0/0|Placar recorde e escudos|Explicar comparações quando uma edição está incompleta|
|16|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0/0/0|Comparação por 90 minutos|Leitura dos gráficos sem cor|
|17|Imprensa|9,55 → 9,55|9,35 → 9,35|9,45 → 9,45|0/0/0|Caderno por clube|Narrar tendências contra adversários de forças diferentes|
|18|Hall da Fama|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0/0/0|Títulos por campeão|Comparar campeões em diversas divisões|
|19|Artilharia e Elencos|9,40 → 9,40|9,30 → 9,30|9,35 → 9,35|0/0/0|Busca e pódio|Fixar filtros em acervo longo|
|20|Clubes e campinho|9,60 → 9,60|9,55 → 9,55|9,50 → 9,50|0/0/0|11 resoluções, sem reconstrução própria|Conferir nomes nas laterais|
|21|Inscrições|9,60 → 9,60|9,60 → 9,60|9,50 → 9,50|0/0/0|11 resoluções, sem reconstrução própria|Destacar vagas restantes|
|22|Configurações|9,45 → 9,45|9,30 → 9,30|9,35 → 9,35|0/0/0|Inspeção da cópia|Recuperação assistida de arquivo inválido|
|23|Estúdio da TV|9,35 → 9,35|9,30 → 9,30|9,40 → 9,40|0/0/0|11 resoluções, sem reconstrução própria|Testar prévia com chat|
|24|Cerimônia|9,85 → 9,85|9,40 → 9,40|9,50 → 9,50|0/0/0|11 resoluções, sem reconstrução própria|Pódio em movimento reduzido|
|25|Campeonato|9,60 → 9,60|9,50 → 9,50|9,55 → 9,55|0/0/0|Fluxos após amistoso|Destacar acesso e descenso|
|26|Tabela|9,50 → 9,50|9,35 → 9,35|9,45 → 9,45|0/0/0|Teto de pontos|Fixar cabeçalho durante rolagem|
|27|Rodadas|9,55 → 9,55|9,50 → 9,50|9,60 → 9,60|0/0/0|Calendário com 38 rodadas|Navegar o calendário inteiro pelo teclado|
|28|Notas do jogo|9,65 → 9,65|9,45 → 9,45|9,55 → 9,55|0/0/0|11 resoluções, sem reconstrução própria|Explicar critérios e empates nas notas|
|29|Amistoso|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0/0/0|Fluxos após amistoso|Trocar escalação usando teclado virtual|
|30|Ao Vivo|9,90 → 9,90|9,55 → 9,55|9,85 → 9,85|0/0/0|Orientação contínua e luz|Validar os movimentos a 4× em dispositivo modesto|
|31|Jogadores|9,55 → 9,55|9,35 → 9,35|9,40 → 9,40|0/0/0|11 resoluções, sem reconstrução própria|Manter os filtros visíveis em listas extensas|
|32|Times|9,90 → 9,90|9,70 → 9,70|9,85 → 9,85|0/0/0|Profundidade por setor|Conferir nomes extensos|
|33|Mercado|9,55 → 9,55|9,50 → 9,50|9,50 → 9,50|0/0/0|Simulação de vagas|Conferir trocas em elencos muito grandes e teclado virtual|
|34|Histórico|9,75 → 9,75|9,65 → 9,65|9,85 → 9,85|0/0/0|Filtro de gols e súmulas|Persistir dupla por competição e medir décadas de arquivo|
|35|Almanaque|9,75 → 9,75|9,50 → 9,50|9,60 → 9,60|0/0/0|Placar recorde e escudos|Explicar comparações quando uma edição está incompleta|
|36|Impacto e Dados|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0/0/0|Comparação por 90 minutos|Eixos pelo teclado|
|37|Imprensa|9,65 → 9,65|9,45 → 9,45|9,60 → 9,60|0/0/0|Caderno por clube|Narrar tendências contra adversários de forças diferentes|
|38|Hall da Fama|9,50 → 9,50|9,30 → 9,30|9,35 → 9,35|0/0/0|Títulos por campeão|Comparar campeões em diversas divisões|
|39|Artilharia e Elencos|9,55 → 9,55|9,35 → 9,35|9,65 → 9,65|0/0/0|Busca e pódio|Evitar quebra de coluna numérica|
|40|Convite e nick|9,50 → 9,50|9,35 → 9,35|9,30 → 9,30|0/0/0|11 resoluções, sem reconstrução própria|Perfil expirado e sessão com duas abas|
|41|Espera|9,45 → 9,45|9,30 → 9,30|9,25 → 9,25|0/0/0|11 resoluções, sem reconstrução própria|Indicar espera pelo organizador|
|42|Apresentação|9,85 → 9,85|9,55 → 9,55|9,75 → 9,75|0/0/0|Apresentação por linhas|Testar pular com teclado|
|43|Transmissão|9,95 → 9,95|9,55 → 9,55|9,95 → 9,95|0/0/0|Orientação contínua e luz|Comparar atraso entre telas físicas na rede do usuário|
|44|Chat|9,35 → 9,35|9,25 → 9,25|9,35 → 9,35|0/0/0|Busca no chat|Testar apelidos longos com foco no envio|
|45|Chaveamento|9,50 → 9,50|9,45 → 9,45|9,55 → 9,55|0/0/0|11 resoluções, sem reconstrução própria|Percurso longo por teclado|
|46|Estatísticas|9,60 → 9,60|9,35 → 9,35|9,55 → 9,55|0/0/0|11 resoluções, sem reconstrução própria|Nomes em colunas estreitas|
|47|Jogadores|9,40 → 9,40|9,35 → 9,35|9,50 → 9,50|0/0/0|11 resoluções, sem reconstrução própria|Comparar reservas e titulares|
|48|Súmula e estatísticas|9,55 → 9,55|9,40 → 9,40|9,50 → 9,50|0/0/0|Avançar e voltar na súmula|Manter cabeçalho durante rolagem|
|49|Súmula e acontecimentos|9,55 → 9,55|9,40 → 9,40|9,70 → 9,70|0/0/0|Avançar e voltar na súmula|Voltar ao lance após replay|
|50|Súmula e notas|9,55 → 9,55|9,35 → 9,35|9,50 → 9,50|0/0/0|Avançar e voltar na súmula|Alinhar notas e nomes longos|
|51|Artilharia|9,40 → 9,40|9,35 → 9,35|9,35 → 9,35|0/0/0|Pesquisa por atleta ou clube|Preservar posição ao trocar série|
|52|Apostas|9,35 → 9,35|9,35 → 9,35|9,35 → 9,35|0/0/0|Teste de saldo e anulação|Conferência visual de saldo durante reconexão|
|53|Encerramento|9,45 → 9,45|9,40 → 9,40|9,40 → 9,40|0/0/0|11 resoluções, sem reconstrução própria|Destacar retorno à sala|
|54|Final e taça|9,95 → 9,95|9,50 → 9,50|9,65 → 9,65|0/0/0|11 resoluções, sem reconstrução própria|Taça no Windows a 150%|

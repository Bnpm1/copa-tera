# Auditoria da Copa Tera V3

## O que mudou em campo

Comparei o commit 9d2497f com esta revisão em 280 confrontos sintéticos por versão. Usei 120 sementes para calibrar e outras 160 para conferir o resultado. A série alterna elencos de base e elencos com um jogador ou setor reforçado. Os números descrevem essa amostra e não reproduzem uma partida específica da edição 14.

| Indicador | Antes | Revisão |
|---|---:|---:|
| Finalizações por partida | 24,65 | 25,46 |
| Chutes iniciados a pelo menos 22 m do centro do gol | 0,47 | 1,89 |
| Passes completos | 290,94 | 262,66 |
| Defesas dos goleiros | 12,96 | 11,53 |
| Gols | 3,12 | 3,28 |
| Diferença média de finalizações | 6,30 | 5,83 |
| Partidas com diferença de ao menos 10 chutes | 68 | 58 |
| Partidas com diferença de ao menos 17 chutes | 9 | 4 |
| Maior aura contínua de um jogador, em tempo simulado | 28min22s | 3min |

**Retração após o gol.** A V3 original reduzia a iniciativa do líder nos últimos 15 minutos do segundo tempo. A amostra não confirma recuo imediato generalizado. Na versão original quem liderava somava 8,23 chutes por jogo contra 7,09 de quem perdia, contando apenas momentos de vantagem. Agora o recuo é menor e fica restrito aos três minutos finais. Um centroavante oferece saída quando o time está pressionado. A formação, o nível e o plano tático continuam relevantes.

**Limite observado.** A semente copa-compare-v3-9 teve 26 a 0 em finalizações e dois gols. Nessa partida o primeiro time tem os onze reforçados. Ainda pode haver domínio extremo. A intervenção seguinte mais útil é medir perdas logo após a saída do goleiro e tempo para atravessar o meio por formação em elencos reais. Não há cotas de finalizações nem gol garantido para compensar o placar.

**Decisão e goleiros.** A bonificação de tabelas perto da área diminuiu. Meias e atacantes avaliam um chute mais longo com espaço, corredor livre e habilidade para isso. O goleiro acompanhava a projeção exata da trajetória e renovava a aura em toda defesa. Agora antecipa só parte do deslocamento, com alcance menor e bônus reservado a defesas mais difíceis. A dispersão dos arremates longos aumentou. O indicador de 22 m usa a origem do chute, sem recontar desvios. A categoria outside do motor também inclui tentativas junto à linha da área.

**Cruzamentos.** Antes, um atleta a 2,6 m podia ganhar a disputa aérea e a sobra era entregue ao mais próximo após 18 passos. Agora a disputa exige proximidade, o cruzamento perdido desce e quica, e o jogador precisa alcançar a sobra. Reinícios distantes usam corte de câmera em ambos os eixos. O teste acompanha a distância percorrida pela bola até o domínio.

**Aura e avisos.** A duração de seis minutos podia ser renovada indefinidamente. O novo bônus dura três minutos simulados, com quatro de descanso por atleta. A V3 atualizava os atributos sem emitir a ativação para o painel animado. Agora estúdio e TV recebem a ativação, com identificação por lance para separar avisos no mesmo minuto. Há avisos de chute para fora, trave, defesa, impedimento e gol anulado. Gols mantêm prioridade.

**Relógio.** A reprodução original reservava 70 ms por passo e acrescentava pausas por fase. A velocidade rotulada como 2× era 1,82×. Agora cada minuto tem 2.000 ms de movimento a 1×, repartidos entre os lances. Os 90 minutos somam 180 s a 1× ou 90 s a 2×. Nas primeiras quatro sementes, incluindo os acréscimos, o orçamento de movimento médio passou de 401,13 s a 185,50 s. Intervalo, replay, comemoração, pausa manual, prorrogação e eventuais atrasos do navegador ficam fora desse orçamento. A duração medida é a soma dos quadros, não um cronômetro de transmissão em produção.

## Retratos

As grafias Luka Podrić, Luka Podríc e Luka Podric encontram a mesma carta 10-4. Os 143 registros do catálogo apontam para imagens locais. Foram decodificados os 154 arquivos WebP da pasta de cartas do build. Dois caminhos podiam deixar o retrato desatualizado ou em branco. A atualização de identidade do elenco congelado ignorava a foto. Na TV uma URL enviada que falhasse ocultava a arte original. Agora a atualização confere clube, ID e nome normalizado, preservando os atributos e a escalação. A imagem local fica sob a remota. A causa exata do incidente do Luka depende do registro oficial e da resposta da imagem naquele momento, indisponíveis nesta revisão.

## Como reproduzir

Use Node 24, npm ci e npm ci --prefix tv. Execute os comandos abaixo na nova versão. Para comparar com a base, copie apenas lab/audit-tempo.mjs para o checkout antigo e repita os dois primeiros comandos. Cada linha representa uma partida. O campo peak usa segundos simulados. A duração só é coletada nas quatro primeiras partidas da série inicial.

```sh
node lab/audit-tempo.mjs 120
node lab/audit-tempo.mjs 160 audit-holdout-
node --test lab/*.test.mjs src/*.test.js
npm test --prefix tv
node scripts/tv-playback.mjs
```

O ensaio em Chromium valida o canal local, os dois avisos, a troca para WebSocket, tela cheia, miniplayer e replay. O endereço de configuração do Render devolveu HTTP 404 neste ambiente. A compilação usou os campos públicos do Firebase da versão anterior pelo script pages-login.mjs. O teste final em produção deve conferir a foto enviada, o tempo real no aparelho do organizador e a sincronia de um espectador remoto após atualizar tanto o site quanto a TV separada.

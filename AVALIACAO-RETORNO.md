# FutTera e Tera TV · Retorno

Base c638593. A rodada mantém a entrada de carreira privada. As alterações estão no FutTera, na camada de desenho compartilhada com a Tera TV e nos testes. Não há edição de TeraClub ou das regras de acesso.

[Notas interativas](retorno/notas.html) · [Avaliações em texto](retorno/notas.md) · [Registro da rodada](retorno/REGISTRO-TECNICO.txt) · [Histórico](CONVERSA-COPA-TERA.txt)

## Entrada e dados privados

O navegador de testes anterior fazia uma requisição ao serviço de configuração na porta 8899 e esperava Jogadores imediatamente. O cliente atual depende de uma sessão e da escolha de carreira na primeira utilização. A configuração local é fornecida pelo Playwright somente para a URL de configuração. As contas são descartáveis e a leitura e escrita passam pelos emuladores de Auth e Firestore com as regras do repositório. O cadastro do membro inclui a data de ingresso. O teste aceita apenas a confirmação de criação esperada para 13 clubes. Nenhuma credencial de produção é necessária.

É possível reproduzir com Java 21, Firebase CLI 14 e Chromium. No diretório do projeto, iniciar em um terminal e executar os testes em outro.

```sh
firebase emulators:start --only auth,firestore --project demo-futtera
```

```sh
export CHROMIUM_PATH=/usr/bin/chromium
npm run build
node --test scripts/private-career.test.mjs
node scripts/pc/painel-indisponivel.mjs
node scripts/pc/producao.mjs
node scripts/pc/consultas.mjs
node scripts/pc/importacao-local.mjs
node scripts/pc/saidas-amistoso.mjs
node scripts/apos-amistoso.mjs
```

A substituição do endpoint de configuração limita o alcance da verificação. Ela não comprova disponibilidade do serviço real, credenciais reais ou funcionamento da infraestrutura externa. O aplicativo ainda precisa do serviço para uso local fora desses testes.

## Jogo

No movimento de inversão, o braço livre pode completar a extensão antes do fim da recuperação do quadril. A diferença depende do equilíbrio, agilidade, reflexo e fadiga. A compressão da luva também considera a fase de alcance e o equilíbrio. No ponto de desvio, o goleiro compara a chegada dos rivais e dos companheiros no primeiro contato, durante o rolamento e na posição final da sobra.

|Intervalo do ensaio|Após queda em Impulso|Após queda em Retorno|
|---|---:|---:|
|360 ms|10/12|12/12|
|620 ms|12/12|12/12|
|1050 ms|12/12|12/12|
|1750 ms|12/12|12/12|

[48 pares](retorno/pares.json). A amostra usa uma queda anterior, uma bola devolvida e quatro durações de voo do segundo chute. Esses tempos não medem o intervalo total entre duas ações naturais. As duas correções ocorreram na rasteira e na colocada para o lado da inversão. Não se infere o número de defesas consecutivas em jogos completos a partir desse exercício.

O segundo perseguidor agora escolhe o ombro de pressão conforme o lado da fuga e a distância até o receptor. Um lateral fecha com menos folga. O volante pode priorizar a devolução curta quando a linha tem espaço e o risco de perda é baixo. A disputa entre passe direto e triangulação mudou. A variante de referência continua disponível contra o commit original.

## Telas e transmissão

- As rotas de passe mostram até três opções no campo de visão. O risco considera o tempo para a bola percorrer a linha a 22 m/s e a possibilidade de um rival alcançar o corte após 180 ms. São hipóteses gráficas. Uma linha tracejada com X identifica o ponto vulnerável sem depender só da cor.
- A filtragem pela distância e pelo ângulo ocorre antes da busca de interceptadores. O desenho das passadas diferencia a perna interna e externa durante a curva.
- Rodadas e histórico permitem escolher o placar exato e acessar todos os jogos da faixa. A galeria de campeões também recebeu paginação. O ensaio de 15 jogos navegou por teclado até a terceira página, abriu o jogo 14 e trocou o placar para abrir o jogo 15.

[360 px](retorno/placares-360.png) · [1366 px](retorno/placares-1366.png) · [Teste do componente](retorno/placares.txt)

A [matriz](retorno/matriz/chromium.json) registrou conteúdo sem estouro horizontal ou botões cortados nas 605 combinações. Foi iniciada antes do último ajuste de paginação, validado separadamente. Não equivale a inspecionar manualmente as 605 telas ou exercitar todos os fluxos. As notas permanecem provisórias. Windows nativo e Safari físico não estavam disponíveis.

## Validação do pacote

[Build completo](retorno/build.txt) com seis repetições por confronto de formações. O arquivo principal passou de 255,40 para 256,07 kB e de 97,14 para 97,34 kB gzip. O pacote provisório usado na primeira passagem pela navegação tinha 255,46 kB. O build completo inclui a paginação. O aumento de 0,67 kB continua distante da meta de redução.

Os [cinco testes da carreira privada](retorno/carreira.txt) passaram. As primeiras tentativas de acesso revelaram a exigência de data de ingresso do membro e o descarte automático da confirmação no Playwright. Ambas foram corrigidas no ambiente de teste. O [painel indisponível](retorno/painel-integrado.txt) e as [consultas](retorno/consultas.txt) passaram com autenticação emulada. O [teste de produção sob carga](retorno/producao.txt) abriu a carreira e fez quatro ciclos pelos dez painéis, mas excedeu 30 segundos ao pular a partida. Na [nova execução com as simulações pausadas](retorno/producao-isolada.txt), o worker, a abertura e o placar final passaram sem aumentar o prazo. O heap medido após coleta nos quatro ciclos foi de 6737, 6861, 6912 e 6934 KiB. Essa execução com menos carga não exclui novos timeouts.

## Como reproduzir as outras medições

```sh
export CHROMIUM_PATH=/usr/bin/chromium
PC_OUT=retorno/matriz PC_PACKETS=/tmp/ft-packets node scripts/pc/matriz-virada.mjs chromium
node scripts/pc/placares-retorno.mjs
node scripts/pc/webkit-replay.mjs /tmp/ft-packets
PC_FPS=1 node scripts/pc/clock.mjs
PC_FPS=1 PC_REVERSE=1 node scripts/pc/clock.mjs
TEMPORADA_LOG=retorno/temporada-nova.jsonl node scripts/pc/temporada-cliente.mjs
node scripts/segunda-defesa.mjs
bash scripts/retorno-motor.sh
export SERIE=retorno
seq 0 19 | xargs -P 3 -n 1 node scripts/defesa.mjs
python scripts/resumo-defesa.py
node scripts/rever-retorno.mjs
python scripts/notas-retorno.py
```

A reprodução dos lotes com arquivos existentes ignora os completos e confere o prefixo dos incompletos. Usar uma nova pasta de evidências ao alterar o motor. Os lotes 0–11 usam a série comparável, 12–15 a independente e 16–19 quatro sementes reservadas antes da simulação. O replay antigo congela somente o lance, sem projetar o restante da partida.

## Importação, WebKit e progressivo

A [importação](retorno/importacao.txt) criou uma carreira a partir de um save local de teste de 13 clubes com um clube renomeado. O navegador recarregou a página, encontrou o nome no elenco privado e confirmou igualdade da cópia local antes e depois de recarregar.

No [WebKit 27.2](retorno/webkit-original.txt), houve desconexão durante replay aos 5901 ms, retomada com a mesma identidade e recebimento de relatório sem clipes aos 8338 ms e retorno à transmissão ao vivo aos 8758 ms. A abertura da página vazia levou 5945 ms antes de iniciar o teste. O limite original de 18 s do observador e o de 30 s da navegação foram mantidos na repetição. A [medição separada](retorno/webkit-reconexao.txt) também passou. Houve três tentativas anteriores com falha de tempo na abertura ou conexão, incluindo duas com a página previamente criada. As medições aprovadas usaram menos carga de simulação. O lançamento via Playwright usa PW_WEBKIT=1 quando o navegador está instalado, sem WK_SPLIT na medição original.

O [progressivo](retorno/progressivo.txt) de 9405824 terminou seis jogos em 574 janelas com zero falhas nas velocidades 0,5×, 1×, 2× e 4×. O maior passo a 1× ficou em 2,958 dm. Foram incluídos os índices 1 e 4.

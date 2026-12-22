// Frase do gol ligada ao nome do atleta. A mesma entrada gera sempre a mesma
// frase, então a Copa Tera e a Tera TV mostram o mesmo texto sem combinar nada.
const plain=text=>String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const hash=text=>Array.from(text).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,7)

const names={
 // Super Loucos
 'saitama':'Um chute. Fim de papo.','zoro':'Se perdeu no campo e achou o gol','vegeta':'O príncipe não pede licença','all might':'Não tema: o gol chegou!',
 'ichigo':'Cortou a defesa ao meio','naruto uzumaki':'Mil clones e nenhum marcado','naruto':'Mil clones e nenhum marcado','gojo satoru':'Ninguém encosta nele','gojo':'Ninguém encosta nele',
 'goku':'O poder dele passou do limite!','pica pau biruta':'Bicou, riu e saiu comemorando','luffy gear 5':'Esticou a perna até o gol','luffy':'Esticou a perna até o gol','arale norimaki':'Partiu a defesa no meio, sorrindo',
 // Limoeiro
 'magali':'Comeu a bola e pediu mais!','xaveco':'O coadjuvante roubou a cena','capitao feio':'Sujou o placar do rival','anjinho':'Desceu do céu e mandou pra rede','milena':'Cuidou da bola até o fundo do gol',
 'chico bento':'Colheu o gol no pé, sô!','cascao':'Goleada só não vale se chover','floquinho':'Ninguém sabe de que lado ele chutou','cebolinha':'O plano infalível deu celto!','sansao':'Voou direto na cabeça do goleiro','monica':'Coelhada no ângulo!',
 // Red Eyes
 'dark hole':'Sugou a bola e a esperança do rival','magic cylinder':'Devolveu o ataque com juros','trap hole':'O zagueiro caiu na armadilha','mirror force':'Refletiu tudo para o fundo do gol','sakuretsu armor':'Armadilha ativada: destruiu a defesa!',
 'pote da ganancia':'Comprou duas e fez uma','zinedine zidane':'Classe não se marca, se aplaude','guerreiro elfo':'Lâmina leve, estrago pesado','dragao negro':'Olhos vermelhos, chama no canto!','mago negro':'Sumiu com a bola e apareceu com o gol','dragao branco':'Olhos azuis, rajada na rede!',
 // Kamikaze
 'muralha san':'A muralha saiu do lugar e marcou','kazu lateru':'Subiu pela lateral, desceu com o gol','ryu antepipa':'Empinou e guardou','taka carrinho':'Entrou de carrinho e tudo!','ken quebra galho':'Quebrou o galho e o goleiro','ken desarmu':'Desarmou a defesa inteira',
 'shiro passe':'Hoje o passe foi para a rede','kazu assistenzu':'Cansou de servir e fez o dele','naka rede':'O nome já avisava: na rede!','sujiro kimark':'Você já sabia quem ia marcar','ryu dribaru':'Driblou até a comemoração',
 // Banhaball
 'zeca salgadinho':'Crocante por fora, gol por dentro','peso alvares cabral':'Descobriu o caminho do gol','charlie brownie':'Doce para nós, amargo para eles','kong fu banha':'Golpe pesado, rede balançando','mano brownie':'Sobreviveu à marcação e guardou','rock balbanha':'Aguentou os doze rounds e nocauteou',
 'tetanic':'O goleiro afundou primeiro','zumbi dos jantares':'Voltou com fome de gol','cordilheira dos grandes':'Ninguém escala essa defesa como ele','bola 8':'Encaçapou no canto!','inchado de assis':'Olhos de ressaca, pé de artilheiro',
 // Assassins City
 'caca detento':'A bola tentou fugir e foi capturada','mata gordo':'Leve no toque, pesado no placar','fuma charrados':'Fumaça na área, bola na rede','caca cancelado':'Ninguém cancela esse gol','matador de desenho':'Riscou o goleiro do quadro','caca zequinha':'Achou o que procurava: o gol',
 'mata paranista':'Matou no peito e na torcida','brainrot killer':'Bugou a cabeça da zaga','mata japa':'Golpe seco, placar aberto','caca dragao':'Enfrentou a fera e voltou com o gol','pega ladrao':'Roubou a bola e ninguém viu',
 // Paranauê
 'cata vento':'Mudou o vento e o placar','mestre de obra':'Assentou no cantinho','zangao':'Ferroou e saiu voando','moises dos palmares':'Abriu a defesa ao meio','saulo':'Hoje o axé é dele','chicote':'Estalou no ângulo!','zum zum zum':'Capoeira na área derrubou mais um',
 'berimbau':'Deu o toque e a roda parou','dinelson':'Pequeno no espaço, gigante no lance','rabo de arraia':'Girou e acertou em cheio','meia lua pra frente':'Meia-lua, soco e gol!',
 // Milan B
 'peter chester':'Largou o salgadinho e marcou','articuno mendes':'Congelou o goleiro','william salibunda':'Protegeu com o corpo e guardou','bagriel gamalhaes':'Pescou o gol dentro da área!','achraf hakitico':'Pisou no acelerador e guardou','toni krocs':'Confortável até na finalização','belligordo':'Pesou no placar',
 'luka podric':'De bengala, ainda joga demais','pastel nedved':'Quentinho, direto da área','vitor nhoque':'Gol caseiro, receita da nonna','foden doku':'Marcou e ainda mostrou a língua',
 // Cartoon
 'musculoso':'Sabe quem mais fez gol? Minha mãe!','pairulito':'Que espetáculo! Que gol esplêndido!','coragem':'As coisas que ele faz por um gol!','johnny bravo':'Penteou o cabelo e a defesa','enzo savi do infinito':'Joias no punho, bola na rede','pe de pano':'Foi só no trote até o gol','pantera cor de pau':'Chegou de fininho e guardou',
 'pica sonica':'Passou, chutou, ninguém viu','mordecai':'Largou o serviço para fazer gol','urso polar':'Urso Polar fez gol. Urso Polar feliz.','rigby':'Hamboning na cara do goleiro!',
 // Tung Tung Sahurr
 'bolinha de golfe':'Buraco em um!','claude':'Pensou passo a passo e acertou','fubuki':'Nevasca na área, gol congelante!','sharex':'Print da jogada: gol','fortune dragon':'A sorte soltou o dragão','pantera cor de rosa':'Passo leve, golpe de mestre','spike spiegel':'Uma bala, um gol. Bang.','elgato sahur':'Tung, tung, tung... gol!','cachorro orelha':'Esse gol veio do céu','tralalero tralala':'Três pernas e nenhuma marcação',
 // Injustice
 'aracnideo':'Teceu a jogada e prendeu a bola na rede','doutor perdicao':'O diagnóstico é gol','golias esmeralda':'Não deixem ele irritado','relampago escarlate':'O replay ainda não alcançou','garras de aco':'Rasgou a marcação','cavaleiro das sombras':'Surgiu do escuro na segunda trave','mestre magnetico':'A bola foi atraída para o gol',
 'velocista sombrio':'Quando viram, já era','palhaco do caos':'Quem está rindo agora?','homem de aco':'É um pássaro? Um avião? É gol!','tita cosmico':'Estalou os dedos e a zaga sumiu',
 // Green Devils
 'sao marola':'Milagre com calma','cafumaca':'Sumiu na fumaça e apareceu na área','thiago seda':'Suave no toque, firme na rede','beckhambauer':'Elegância dos dois lados do campo','roberto carburador':'Bomba com motor envenenado','dichavinho':'Desmanchou a defesa em pedacinhos','toni kush':'Relaxado até na cara do goleiro','zinedine zaza':'Viajou, voltou e marcou',
 'garrincha de prensado':'Entortou meio mundo','ronaldo laricomeno':'Bateu a fome de gol','neymarola':'Foi na onda e guardou',
 // Jalimrabei
 'ronaldinho gaucho':'Olhou para um lado, marcou no outro'
}
// Cartas com nome de pessoas ligadas a crimes reais: só futebol, sem trocadilho.
const sober=new Set(['cachorro do goleiro bruno','elize matsunaga','doca urso','caveirao do bope','daniel alves','eric harris','p diddy','robinho','adriano da nobrega','ronnie lessa','pablo escobar'])
const plainGoal=['Finalização certeira no canto','Bola na rede, placar alterado','Chute limpo e gol confirmado','Apareceu na hora certa e marcou']
// Palavras que aparecem em nomes novos ou editados.
const themes=[
 [/\bdrag(ao|on)\b/,['Soltou fogo no ângulo','O dragão acordou com fome']],
 [/\b(rei|king|imperador|principe)\b/,['A coroa tem dono','Reina quem marca']],
 [/\b(mago|bruxo|feiticeir\w)\b/,['Isso aí é magia!','Tirou o gol da cartola']],
 [/\b(cachorro|cao|lobo|dog)\b/,['Farejou o gol de longe','Mordeu e não largou']],
 [/\b(gato|cat|pantera|tigre|leao|onca)\b/,['Bote perfeito','Pulou na frente e guardou']],
 [/\b(urso|touro|gorila|kong)\b/,['Força bruta no fundo da rede']],
 [/\b(ninja|samurai|san|kun)\b/,['Silêncio, lâmina e gol']],
 [/\b(raio|relampago|trovao|flash)\b/,['O som do gol chegou depois']],
 [/\b(mestre|doutor|professor|capitao)\b/,['Aula encerrada, placar alterado','Quem manda na área é ele']],
 [/\b(gelo|frost|neve)\b/,['Sangue frio, rede quente']],
 [/\b(fogo|chama|fire)\b/,['Incendiou o estádio']]
]
const sectors={
 GOL:['{n} largou as luvas e foi buscar','De uma área à outra: {n}!','{n} defende, ataca e decide'],
 ZAG:['{n} subiu e ninguém acompanhou','Zagueiro que marca vale dois: {n}','{n} trocou o corte pelo gol','A defesa também decide. Fala, {n}!'],
 MEI:['{n} viu o que ninguém viu','{n} pensou antes de todo mundo','O jogo passa por {n}. O gol também','{n} regeu e deu o acorde final'],
 ATA:['{n} não perdoa','Meio espaço basta para {n}','A área tem dono: {n}','{n} nasceu para esse barulho','Deixaram {n} sozinho. Pois é']
}
const sectorOf=pos=>pos==='GOL'?'GOL':['LD','LE','ZAG'].includes(pos)?'ZAG':['VOL','MC','MEI','ME','MD'].includes(pos)?'MEI':'ATA'
const extra=['','{n} de novo!','Hat-trick de {n}!','{n} perdeu a conta']

export function goalPhrase(name,pos,count=1){
 const key=plain(name),seed=hash(key+'/'+pos+'/'+count),pickOne=list=>list[seed%list.length]
 const short=String(name||'').trim().split(/\s+/).slice(0,2).join(' ')||'Ele'
 const fill=text=>text.replace('{n}',short)
 // No segundo gol a frase comenta a sequência, sem repetir a primeira.
 if(sober.has(key))return pickOne(plainGoal)
 if(count>1)return fill(extra[Math.min(count,4)-1])
 if(Object.hasOwn(names,key))return names[key]
 const theme=themes.find(([test])=>test.test(key))
 return fill(pickOne(theme?theme[1]:sectors[sectorOf(pos)]))
}
export const goalOrder=count=>count>1?count+'º gol no jogo':''

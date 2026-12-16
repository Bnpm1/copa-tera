// Generate short Portuguese calls at build time. No synthesis service runs at match time.
const fs = require('node:fs');
const synth = require('mespeak');
const dir='node_modules/mespeak/src/';
const config=fs.readdirSync(dir,{recursive:true}).find(s=>/config.*\.json$/i.test(s));
if(config)synth.loadConfig(JSON.parse(fs.readFileSync(dir+config,'utf8')));
else {console.log(fs.readdirSync(dir));synth.loadConfig();}
let voice;
try { voice = require('mespeak/voices/pt.json'); }
catch { voice = require('mespeak/voices/pt-pt.json'); }
synth.loadVoice(voice);
const calls={
 start:'Bola rolando na Copa Tera!',goal:'Gooooool!',red:'Cartão vermelho!',yellow:'Cartão amarelo!',
 save:'Que defesa!',post:'Na trave!',penaltyMiss:'Perdeu o pênalti!',var:'Gol anulado!',offside:'Impedimento!',
 shot:'Pra fora!',corner:'Escanteio!',dribble:'Belo drible!',block:'Bloqueou!',passMiss:'Errou o passe!',
 foul:'Falta!',pass:'Boa troca de passes.',build:'Trabalha a bola.',clearance:'Afasta a defesa!',
 half:'Intervalo!',second:'Começa o segundo tempo!',end:'Fim de jogo!',pen:'Converteu!',miss:'Perdeu!'
};
Object.assign(calls,{
  "cross": "Olha o cruzamento!",
  "tackle": "Que desarme!",
  "throw": "Lateral!",
  "goalkick": "Tiro de meta!",
  "start-KMK": "Bola rolando! Arena do Sol Nascente!",
  "goal-KMK": "Goooool do Kamikaze!",
  "start-MBJ": "Bola rolando! La Bombonerinha!",
  "goal-MBJ": "Goooool do Meia Boca Júnior!",
  "start-REU": "Bola rolando! Estádio do Olhar Rubro!",
  "goal-REU": "Goooool do Red Eyes United!",
  "start-CFC": "Bola rolando! Arena do Último Aviso!",
  "goal-CFC": "Goooool do Cancelados !",
  "start-PAR": "Bola rolando! Estádio Roda de Capoeira!",
  "goal-PAR": "Goooool do Paranauê Clube!",
  "start-JRF": "Bola rolando! Caldeirão do Jalimba!",
  "goal-JRF": "Goooool do Jalimrabei !",
  "start-MLB": "Bola rolando! San Siro B!",
  "goal-MLB": "Goooool do Milan B !",
  "start-XPP": "Bola rolando! Arena Pix na Conta!",
  "goal-XPP": "Goooool do Xupaypal!",
  "start-SLF": "Bola rolando! Hospício da Fiel Loucura!",
  "goal-SLF": "Goooool do Super Loucos !",
  "start-TTS": "Bola rolando! Arena do Tamborzão!",
  "goal-TTS": "Goooool do Tung Tung Sahurr!"
});
function render(){
fs.mkdirSync('public/voz',{recursive:true});
for(const [name,text] of Object.entries(calls)){
 const wav=Buffer.from(synth.speak(text,{rawdata:'array',speed:165,pitch:name.startsWith('goal')?67:45}));
 if(wav.length<500||wav.toString('ascii',0,4)!=='RIFF')throw Error('Voz inválida '+name);
 fs.writeFileSync('public/voz/'+name+'.wav',wav);
}

}
let countdown=40;const wait=setInterval(()=>{if(synth.isConfigLoaded()){clearInterval(wait);render();}else if(!countdown--)throw Error('config missing');},100);

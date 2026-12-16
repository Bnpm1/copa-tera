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
function render(){\nfs.mkdirSync('public/voz',{recursive:true});
for(const [name,text] of Object.entries(calls)){
 const wav=Buffer.from(synth.speak(text,{rawdata:'array',speed:165,pitch:name==='goal'?67:45}));
 if(wav.length<500||wav.toString('ascii',0,4)!=='RIFF')throw Error('Voz inválida '+name);
 fs.writeFileSync('public/voz/'+name+'.wav',wav);
}

}
let countdown=40;const wait=setInterval(()=>{if(synth.isConfigLoaded()){clearInterval(wait);render();}else if(!countdown--)throw Error('config missing');},100);

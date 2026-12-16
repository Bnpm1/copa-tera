// Generate short Portuguese calls at build time. No synthesis service runs at match time.
const fs = require('node:fs');
const synth = require('mespeak');
console.log(fs.readdirSync('node_modules/mespeak'),fs.readdirSync('node_modules/mespeak/voices'));synth.loadConfig();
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
fs.mkdirSync('public/voz',{recursive:true});
for(const [name,text] of Object.entries(calls)){
 const wav=Buffer.from(synth.speak(text,{rawdata:'array',speed:165,pitch:name==='goal'?67:45}));
 if(wav.length<500||wav.toString('ascii',0,4)!=='RIFF')throw Error('Voz inválida '+name);
 fs.writeFileSync('public/voz/'+name+'.wav',wav);
}

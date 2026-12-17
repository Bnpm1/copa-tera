// Chamadas em português brasileiro pré-geradas com Piper (pt_BR-faber-medium).
// Modelo e ficha técnica: https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium
// Cada MP3 é carregado separadamente pelo navegador, apenas quando usado.
const fs = require('node:fs');
const clips = {...require('./voz0.json'), ...require('./voz1.json'), ...require('./voz2.json'), ...require('./voz3.json'), ...require('./voz4.json')};
fs.mkdirSync('public/voz',{recursive:true});
for(const [name,data] of Object.entries(clips)){
 const mp3=Buffer.from(data,'base64');
 if(!/^[\w-]+$/.test(name)||mp3.length<1500||mp3.toString('ascii',0,3)!=='ID3')throw Error('Áudio inválido: '+name);
 fs.writeFileSync('public/voz/'+name+'.mp3',mp3);
}

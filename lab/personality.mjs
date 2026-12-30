// Keep the established career trait stable across transfers and training.
export function temperament(id){
 const index=Array.from(String(id)).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%4
 return ['Decisivo','Criativo','Ousado','Regular'][index]
}

export function playingStyle(id,pos,s,height=179){
 const trait=temperament(id)
 if(pos==='GOL')return s.pass+s.reaction+s.pace+(trait==='Ousado'?9:0)>s.handling+s.reflex+s.position?'Goleiro líbero':'Defensor de linha'
 if(pos==='ZAG')return s.pass+s.vision>s.physical+s.defend?'Zagueiro construtor':'Marcador'
 const options=[
  ['Finalizador',(s.finish+s.anticipation)/2+(pos==='CA'?4:0)],
  ['Especialista de longe',(s.longShot+s.power)/2],
  ['Armador',(s.vision+s.pass)/2+(trait==='Criativo'?4:0)],
  ['Driblador',(s.dribble+s.pace)/2+(trait==='Ousado'?4:0)]
 ]
 if(pos==='CA'||pos==='ATA')options.push(['Pivô',(s.physical+s.jump)/2+(height-179)*.55])
 if(['LE','LD','PE','PD'].includes(pos))options.push(['Cruzador',s.cross+2])
 if(pos==='VOL')options.push(['Marcador',s.defend+2])
 return options.reduce((a,b)=>b[1]>a[1]?b:a)[0]
}

export const styleNotes={
 Finalizador:'Ataca sobras na área e prefere concluir quando vê uma abertura.',
 'Especialista de longe':'Arrisca de mais longe quando encontra um corredor livre.',
 Armador:'Procura companheiros livres e passes para trás na área.',
 Driblador:'Conduz mais e tenta superar o marcador no mano a mano.',
 Pivô:'Oferece apoio de costas para o gol e protege a posse no contato.',
 Cruzador:'Procura o cruzamento quando recebe aberto.',
 Marcador:'Antecipa o deslocamento do adversário ao pressionar.',
 'Zagueiro construtor':'Procura passes verticais com a linha livre.',
 'Goleiro líbero':'Sai mais longe do gol para antecipar lançamentos.',
 'Defensor de linha':'Prioriza a cobertura da meta e encurta a distância perto do gol.'
}

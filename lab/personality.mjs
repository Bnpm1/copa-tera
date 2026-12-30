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

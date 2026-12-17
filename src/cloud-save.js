// Private, versioned saves. Publish all chunks and their manifest atomically.
export function cloudSave(db,fs,userId){
 const root=db.doc(fs,'copaTeraUsers',userId);
 const chunk=(key,i)=>db.doc(root,'chunks',key+'-'+i);
 function manifest(snapshot){
  if(!snapshot.exists())return null;
  const m=snapshot.data();
  if(!Number.isInteger(m.parts)||m.parts<1||m.parts>500||typeof m.generation!=='string')throw Error('Manifesto de carreira inválido');
  return m;
 }
 async function read(){
  for(let attempt=0;attempt<3;attempt++){
   const m=manifest(await db.getDoc(root));
   if(!m)return null;
   const docs=await Promise.all(Array.from({length:m.parts},(_,i)=>db.getDoc(chunk(m.generation,i))));
   if(docs.every(d=>typeof d.data()?.value==='string')){
    const data=JSON.parse(docs.map(d=>d.data().value).join(''));
    if(data.version!==4||data.updatedAt!==m.updatedAt)throw Error('Versão de carreira incompatível');
    return data;
   }
  }
  throw Error('Cópia incompleta. O progresso local foi mantido.');
 }
 async function write(data){
  const generation=crypto.randomUUID(),parts=JSON.stringify(data).match(/[\s\S]{1,180000}/gu);
  return db.runTransaction(fs,async tx=>{
   const old=manifest(await tx.get(root));
   if(old&&old.updatedAt>data.updatedAt)throw Error('Existe uma carreira mais recente na nuvem. Reconecte para atualizar.');
   if(parts.length+(old?.parts||0)>499)throw Error('Carreira grande demais para sincronizar. Exporte o backup local.');
   parts.forEach((value,i)=>tx.set(chunk(generation,i),{value}));
   tx.set(root,{parts:parts.length,generation,updatedAt:data.updatedAt});
   if(old)for(let i=0;i<old.parts;i++)tx.delete(chunk(old.generation,i));
  });
 }
 return {read,write};
}

// Keep the original data URIs for development. Production gets cacheable WebP files.
export default {
 plugins:[{
  name:'copa-club-crests',apply:'build',
  transform(code,id){
   if(!id.endsWith('/tv/public/crests.js'))return;
   const source=code.replace(/"([\w-]+)"\s*:\s*"data:image\/webp;base64,([a-zA-Z0-9+/=]+)"/g,(_,club,encoded)=>{
    const key=this.emitFile({type:'asset',name:club+'.webp',source:Buffer.from(encoded,'base64')});
    return JSON.stringify(club)+': import.meta.ROLLUP_FILE_URL_'+key;
   });
   return {code:source,map:null};
  }
 }],
 build:{rollupOptions:{output:{manualChunks(id){
  if(id.endsWith('/src/radar-worker.js'))return 'physics';
  if(id.includes('/tv/public/'))return 'broadcast';
  if(id.includes('/node_modules/'))return 'vendor';
 }}}}
};

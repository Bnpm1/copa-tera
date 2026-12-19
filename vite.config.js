// Keep the original data URIs for development. Production gets cacheable WebP files.
let clubSource
export default {
 worker:{format:'es'},
 plugins:[{
  // Keep the raw source executable by the offline match and migration suites.
  name:'club-data',apply:'build',enforce:'pre',
  resolveId(id){if(id==='virtual:clubs')return '\0clubs.js'},
  load(id){if(id==='\0clubs.js')return clubSource},
  transform(code,id){
   if(!id.endsWith('/src/App.jsx'))return
   const parts=[]
   const source=code.replace(/^const (RAW|previousSquads|POSTERS|TACTICS|OVR_WEIGHTS|plans)\s*=\s*[\[{][\s\S]*?^[\]}];/gm,(block,name)=>{
    parts.push('export '+block)
    return "import {"+name+"} from 'virtual:clubs';"
   })
   if(parts.length!==6)this.error('Verifique os dados de clubes e formações')
   clubSource=parts.join('\n')
   return {code:source,map:null}
  }
 },{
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
  if(id==='\0clubs.js')return 'clubs';
  if(id.endsWith('/src/radar-worker.js'))return 'physics';
  if(id.includes('/tv/public/'))return 'broadcast';
  if(id.includes('/node_modules/'))return 'vendor';
 }}}}
};

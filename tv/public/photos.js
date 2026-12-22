// Endereço das fotos enviadas pelos presidentes. A Tera TV está no mesmo servidor.
// Copa e TeraClub informam a origem ao iniciar.
let base=''
export const setPhotoBase=origin=>{base=origin}
export const photoURL=id=>/^[a-f0-9]{32}$/.test(id||'')?base+'/club/photo/'+id:null

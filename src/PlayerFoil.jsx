import React, { useState } from 'react'
import { photoURL } from '../tv/public/photos.js'
import { portraitStyle } from '../tv/public/limoeiro.js'
import { genericFace } from '../tv/public/portrait.js'

// Ordem: foto enviada, carta original e, só sem nenhuma das duas, o avatar.
export function PlayerPortrait({p,team,art}){
 const [failed,fail]=useState(null),src=p.preview||failed!==p.photo&&photoURL(p.photo)
 if(src)
  return <i aria-hidden="true" className="ft-face ft-photo" data-portrait="enviada"
   style={{backgroundImage:'url("'+src+'")',backgroundSize:'cover',backgroundPosition:'center'}}>
   <img src={src} alt="" hidden onError={()=>fail(p.photo)}/></i>
 if(art)
  return <i aria-hidden="true" className="ft-face ft-photo" data-portrait={art.row+'-'+art.column}
   style={portraitStyle(art.column,art.row)}/>
 return <svg className="ft-face" aria-hidden="true" viewBox="0 0 84 82" dangerouslySetInnerHTML={{__html:genericFace(p.id,p.pos,team.color)}}/>
}
export function PlayerFoil({team,p,pos,captain,number,art}){
 return <span className="player-foil" data-rarity={p.ovr>=60?'gold':undefined} data-club={team.id} data-long={p.name.length>16}>
  <PlayerPortrait art={art} p={p} team={team}/>
  {/* The TTS sheet has a position printed inside the portrait itself. */}
  {art?.row===4&&
   <span className="foil-slot" aria-hidden="true">{pos}</span>}
  {number!=null&&<em className="foil-number">#{number}</em>}
  <small>{p.ovr} · {pos}{captain?' ★':''}</small><b>{p.name}</b>
 </span>
}

import React from 'react'
import { portraitStyle } from '../tv/public/limoeiro.js'
import { genericFace } from '../tv/public/portrait.js'

export function PlayerPortrait({p,team,art}){
 if(art&&art.name===p.name&&art.column>=0)
  return <i aria-hidden="true" className="ft-face ft-photo" data-portrait={art.row+'-'+art.column}
   style={portraitStyle(art.column,art.row)}/>
 return <svg className="ft-face" aria-hidden="true" viewBox="0 0 84 82" dangerouslySetInnerHTML={{__html:genericFace(p.id,p.pos,team.color)}}/>
}
export function PlayerFoil({team,p,pos,captain,number,art}){
 return <span className="player-foil" data-club={team.id} data-long={p.name.length>16}>
  <PlayerPortrait art={art} p={p} team={team}/>
  {/* The TTS sheet has a position printed inside the portrait itself. */}
  {art?.name===p.name&&art.column>=0&&String(p.id).startsWith('TTS-')&&
   <span className="foil-slot" aria-hidden="true">{pos}</span>}
  {number!=null&&<em className="foil-number">#{number}</em>}
  <small>{p.ovr} · {pos}{captain?' ★':''}</small><b>{p.name}</b>
 </span>
}

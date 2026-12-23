import React, { useId } from 'react'
import { stadiumArt } from '../tv/public/stadium.js'
// Estádio ilustrado do mandante. Serve à Copa e ao TeraClub.
export const StadiumArt = React.memo(function StadiumArt({color,trim,style}){
 const id=useId().replace(/:/g,'')
 return <svg viewBox="0 0 760 160" className="stadium-art" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{__html:stadiumArt(id,color,trim,style)}}/>
})

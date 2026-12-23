import React, { useId } from 'react'
// Estádio ilustrado do mandante. Serve à Copa e ao TeraClub.
export const StadiumArt = React.memo(function StadiumArt({color,trim,style}){
 const id=useId().replace(/:/g,'')
 const rise=style%3*9;
 // Skyline silhouettes behind the home stand.
 const roof=[
 'M0 48 L48 22 96 48 M8 36L48 12 88 36 M48 12V0',
 'M0 50V20H20V28H42V36H68V44H96',
 'M0 48L16 10 35 39 48 16 61 39 80 10 96 48',
 'M0 45V16H96V45 M0 30H96',
 'M0 50Q48 -30 96 50 M8 50Q48 -16 88 50',
 'M0 40L24 12V42L48 4V42L72 12V42L96 25',
 'M0 46V13H96V46 M8 10V46 M88 10V46 M30 14V45 M66 14V45',
 'M0 48L36 12 56 32 76 12 96 32 M22 48L42 28 62 48',
 'M0 44Q12 -16 24 44Q36 -16 48 44Q60 -16 72 44Q84 -16 96 44',
 'M0 45V12Q48 -3 96 12V45 M0 12L16 46 32 12 48 46 64 12 80 46 96 12',
 'M0 39Q0 9 48 9T96 39Z M2 45H94 M6 50Q48 59 90 50 M30 19l4 1 M48 16l4 1 M65 21l3 -1',
 'M0 27Q48 -11 96 27Q48 68 0 27Z M48 10L55 27 48 44 41 27Z M8 21L0 7 28 13 M88 21L96 7 68 13',
 'M0 50V12H9V21H18V12H27V34H36V8L48 0 60 8V34H69V12H78V21H87V12H96V50 M41 50V38Q48 28 55 38V50',
 'M0 3Q0 43 48 44Q96 43 96 3L75 25 48 7 21 25Z M40 15L48 0 56 15 M48 9V56 M15 46Q48 59 81 46'
 ][style];
 return <svg viewBox="0 0 760 160" className="stadium-art" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs>
 <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor="#07102d"/><stop offset=".62" stopColor={color}/><stop offset="1" stopColor="#101e36"/></linearGradient>
 <pattern className="ct-stands" id={id+'seats'} width="42" height="14" patternUnits="userSpaceOnUse">{Array.from({length:18},(_,i)=><rect key={i} x={i%6*7+(i%3)} y={Math.floor(i/6)*4.6} width="4.7" height="3.2" rx="1" fill={[color,'#091626',trim,color,'#effcff','#223355'][(i*7+Math.floor(i/4)+style)%6]}/>)}</pattern>
 <linearGradient id={id+'light'} x2="0" y2="1"><stop stopColor="#dcffff" stopOpacity=".65"/><stop offset="1" stopColor="#d9ffff" stopOpacity="0"/></linearGradient>
 </defs>
 <rect width="760" height="160" fill={'url(#'+id+'sky)'}/>
 <circle cx="533" cy="57" r={style===0?40:23} fill={trim} opacity=".84"/>
 {Array.from({length:38},(_,i)=><rect key={i} x={i*20} y={44+(i*31+style*17)%29} width={14+i%7} height="70" fill="#0d1832"/>)}
 <g transform="translate(410 11)" fill="none" strokeLinejoin="round"><path d={roof} stroke="#091629" strokeWidth="7"/><path d={roof} stroke={trim} strokeWidth="2"/></g>
 {Array.from({length:13},(_,i)=><g key={i} transform={'translate('+(i*62)+' '+(65-Math.abs(i-6)*5)+')'}><path d="M0 0 V-21" stroke="#b3cdd9"/><path d="M1 -21l19 3 -2 10 -17 -3Z" fill={i%2?trim:color}/></g>)}
 <path d={'M0 22 Q380 '+(128+rise)+' 760 22 V160H0Z'} fill="#081326"/>
 <path d={'M0 37 Q380 '+(144+rise)+' 760 37 V160H0Z'} fill={'url(#'+id+'seats)'} />
 <path d={'M0 27 Q380 '+(130+rise)+' 760 27'} stroke={trim} strokeWidth="3" fill="none"/>
 <path d="M0 79Q380 158 760 79" fill="none" stroke="#142338" strokeWidth="10"/>
 <path d="M0 79Q380 158 760 79" fill="none" stroke={color} strokeWidth="6" strokeDasharray="51 3"/>
 {[120,640].map(x=><g key={x} transform={'translate('+x+' 18)'}><path d="M-21 0H21L103 131H-96Z" fill={'url(#'+id+'light)'}/><rect x="-25" y="-6" width="50" height="13" rx="3" fill="#c4eeff"/><path d="M-22 -3H22M-22 3H22" stroke="white" strokeWidth="4" strokeDasharray="4 2"/></g>)}
 <path d="M0 121Q380 175 760 121V160H0Z" fill="#0c664b"/><path d="M0 116Q380 172 760 116" fill="none" stroke={trim} strokeWidth="3"/>
 </svg>
})

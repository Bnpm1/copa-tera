// Cenas originais da Copa Tera: a mesma noite de estádio em todas.
const each=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const night=id=>`<defs>
<linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#070c24"/><stop offset=".7" stop-color="#1d2a63"/><stop offset="1" stop-color="#3a2a70"/></linearGradient>
<linearGradient id="${id}beam" x2="0" y2="1"><stop stop-color="#dff6ff" stop-opacity=".5"/><stop offset="1" stop-color="#dff6ff" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}grass" x2="0" y2="1"><stop stop-color="#1b8a5e"/><stop offset="1" stop-color="#0a3d2e"/></linearGradient>
<linearGradient id="${id}gold" x2="1"><stop stop-color="#8a5a12"/><stop offset=".3" stop-color="#ffd766"/><stop offset=".5" stop-color="#fff3c0"/><stop offset=".72" stop-color="#f2b233"/><stop offset="1" stop-color="#7a4a0c"/></linearGradient>
<radialGradient id="${id}glow"><stop stop-color="#ffd766" stop-opacity=".55"/><stop offset="1" stop-color="#ffd766" stop-opacity="0"/></radialGradient>
</defs>`
const sky=id=>`<rect width="640" height="360" fill="url(#${id}sky)"/>
${each(46,i=>`<circle cx="${(i*137)%640}" cy="${(i*53)%150}" r="${i%5?1:1.8}" fill="#fff" opacity="${.25+(i%4)*.15}"/>`)}
<path d="M0 214Q320 150 640 214V250H0Z" fill="#0b1230"/>
${each(150,i=>`<circle cx="${(i*89)%640}" cy="${204+(i*31)%34-Math.sin((i*89)%640/640*3.14)*28}" r="2" fill="${['#4a5a9e','#19e3ff','#ffcf4a','#8a5ad0'][i%4]}" opacity=".55"/>`)}
${[[70,1],[570,-1]].map(([x,d])=>`<path d="M${x} 62L${x+d*190} 300H${x+d*20}Z" fill="url(#${id}beam)"/><path d="M${x} 66V222" stroke="#2b3668" stroke-width="7"/><rect x="${x-34}" y="40" width="68" height="28" rx="5" fill="#1b2450" stroke="#56679f"/>${each(8,i=>`<circle cx="${x-24+(i%4)*16}" cy="${48+(i>3)*13}" r="5" fill="#eafcff"/>`)}`).join('')}
<path d="M0 240Q320 222 640 240V360H0Z" fill="url(#${id}grass)"/>
${each(6,i=>`<path d="M${i*128-30} 360L${250+i*30} 232H${265+i*30}L${i*128+34} 360Z" fill="#fff" opacity=".05"/>`)}`
const ball=(x,y,r)=>`<ellipse cx="${x}" cy="${y+r}" rx="${r*1.1}" ry="${r*.22}" fill="#02130e" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f4f8ff"/>
<path d="M${x} ${y-r*.42}l${r*.4} ${r*.29}-${r*.15} ${r*.47}h-${r*.5}l-${r*.15}-${r*.47}Z" fill="#17204a"/>
${each(5,i=>{const a=i*1.2566-1.5708;return `<path d="M${x+Math.cos(a)*r*.45} ${y+Math.sin(a)*r*.45}L${x+Math.cos(a)*r*.98} ${y+Math.sin(a)*r*.98}" stroke="#17204a" stroke-width="${r*.1}"/>`})}`
// Gol vazio com a bola parada: para telas sem partida e sem histórico.
export function emptyGoal(id){return night(id)+sky(id)+`
<g stroke="#cfe0ff" stroke-opacity=".35" fill="none">${each(13,i=>`<path d="M${170+i*25} 148L${196+i*21} 252"/>`)}${each(7,i=>`<path d="M${170+i*4} ${148+i*17}H${470-i*4}"/>`)}</g>
<path d="M170 272V148H470V272" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M120 296Q320 270 520 296" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
`+ball(378,292,26)}
// Taça no pedestal sob dois refletores: abertura da edição.
export function seasonStage(id){return night(id)+sky(id)+`
<circle cx="320" cy="150" r="150" fill="url(#${id}glow)"/>
<path d="M232 318L250 270H390L408 318Z" fill="#111a40" stroke="#ffcf4a" stroke-width="2"/><path d="M250 270H390L398 258H242Z" fill="#202d63"/>
<path d="M262 100H210Q212 162 276 174M378 100H430Q428 162 364 174" fill="none" stroke="url(#${id}gold)" stroke-width="11" stroke-linecap="round"/>
<path d="M308 188H332L336 232H304Z" fill="url(#${id}gold)"/><path d="M292 230H348L356 258H284Z" fill="url(#${id}gold)"/>
<path d="M258 80H382Q384 180 320 194Q256 180 258 80Z" fill="url(#${id}gold)"/>
<ellipse cx="320" cy="80" rx="62" ry="10" fill="#6b430b" stroke="#ffe9a3" stroke-width="3"/>
<path d="M320 106l9 22 24 2-18 16 6 24-21-13-21 13 6-24-18-16 24-2Z" fill="#7a4a0c" opacity=".6"/>
<path d="M274 92Q272 150 298 176" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>
${each(54,i=>`<rect x="${90+(i*97)%460}" y="${20+(i*61)%230}" width="5" height="11" rx="1" fill="${['#19e3ff','#ffcf4a','#ff5c9a','#fff'][i%4]}" opacity=".85" transform="rotate(${(i*47)%180} ${92+(i*97)%460} ${25+(i*61)%230})"/>`)}
`}
// Banco de reservas vazio: para listas sem atletas e buscas sem resultado.
export function emptyBench(id){return night(id)+sky(id)+`
<path d="M120 150Q320 112 520 150L505 172H135Z" fill="#243272" stroke="#8fb0ff" stroke-width="3"/>
<path d="M140 172V262M500 172V262" stroke="#8fb0ff" stroke-width="6"/>
${each(6,i=>`<rect x="${158+i*56}" y="194" width="42" height="40" rx="9" fill="#19e3ff" opacity=".85"/><rect x="${154+i*56}" y="234" width="50" height="14" rx="6" fill="#0f9fc4"/><path d="M${166+i*56} 248v16M${192+i*56} 248v16" stroke="#56679f" stroke-width="5"/>`)}
<path d="M132 266H508" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>
`+ball(560,300,18)}
// Pódio aceso com três degraus: campeão e premiações.
export function podiumNight(id){return night(id)+sky(id)+`
<circle cx="320" cy="170" r="150" fill="url(#${id}glow)"/>
${[[170,236,'#cbd5e1','2'],[270,200,`url(#${id}gold)`,'1'],[370,256,'#d59c78','3']].map(([x,y,c,n])=>`<rect x="${x}" y="${y}" width="100" height="${322-y}" fill="#141e4a"/><rect x="${x}" y="${y}" width="100" height="10" fill="${c}"/><text x="${x+50}" y="${y+52}" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-size="40" font-weight="700" fill="${c}">${n}</text>`).join('')}
<path d="M292 122H348Q348 170 320 176Q292 170 292 122ZM314 176H326L329 190H311ZM300 190H340V200H300Z" fill="url(#${id}gold)"/>
${each(48,i=>`<rect x="${110+(i*97)%420}" y="${16+(i*61)%170}" width="5" height="10" rx="1" fill="${['#19e3ff','#ffcf4a','#ff5c9a','#fff'][i%4]}" transform="rotate(${(i*47)%180} ${112+(i*97)%420} ${21+(i*61)%170})"/>`)}
`}

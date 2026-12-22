import { readFileSync } from 'node:fs'
// Keep the original data URIs for development. Production gets cacheable WebP files.
let clubSource
export default {
 worker:{format:'es'},
 plugins:[deferredScreens(),{
  name:'club-local-language',apply:'build',
  generateBundle(){
   for(const lang of ['eng','por'])this.emitFile({type:'asset',fileName:'club/ocr-v1/'+lang+'.traineddata.gz',
    source:readFileSync('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz')})
  }
 },{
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
 build:{rollupOptions:{input:{index:'index.html',club:'club/index.html'},output:{manualChunks(id){
  if(id==='\0clubs.js')return 'clubs';
  if(id.endsWith('/src/radar-worker.js'))return 'physics';
  if(id.includes('/tv/public/'))return 'broadcast';
  // Keep Firestore and its query dependencies off the private career's initial route.
  if(id.includes('/node_modules/@firebase/firestore/')||id.includes('/node_modules/firebase/firestore/'))return 'firestore-club';
  if(/\/node_modules\/(re2js|idb|tslib)\//.test(id))return 'club-deps';
  if(id.includes('/node_modules/@firebase/')||id.includes('/node_modules/firebase/'))return 'firebase-club';
  if(id.includes('/node_modules/tesseract.js/'))return 'text-reader';
  if(id.includes('/node_modules/'))return 'vendor';
 }}}}
};

// Keep the source usable by the offline simulation suites. In production only,
// defer infrequently opened dashboards. Parse compiled JSX so nested hooks,
// local bindings and function bodies stay intact.
function deferredScreens(){
 const groups={
  squads:'Comparison TacticalPitch BadgePreview SkillDelta TeamsEditor Market SigningPreview PlayerCatalog Roster MatchPlan FormationCards StrategyEditor SkillField PlanInfo ComparePlans ComparePlayers GrowthPlot OvrPlot PlayerCard',
  archive:'DuelBalance SeasonGraph ClubTimeline RoundEdition Hall TrophyRoom ClubHonors TitleTimeline HonourBoard SeasonRecords MatchHistory ArchiveReplay Records LazyMeetings HeadToHead GoldenBall EditionDuel ClubSeasons SavedClip',
  reports:'UnitStats GoalMix ZonePanel Matchup MatchReading LeagueChanges Press PressDesk Editorial Impact ImpactGraph ChampionshipEvaluation LeagueRatings RoundDesk TableTrend Streaks Campaign SeasonDigest PlayerRatings Discipline ShotReview MatchDigest MatchStats PlayerZones ResultDetails AthleteMatches',
  competition:'Race Forecast FixtureForecast SplitForm Standings Bracket ClubRoute MatchCard Stages GameList NextStage FormStrip DerbyForm',
  matchday:'Highlights GoalStamp FieldTools ChanceStrip Live LivePitch LiveShape LiveCommentary MatchPreview MatchPulse PreviewStats LineupBoard FriendlyForm FavoritePairs',
  replay:'ReplayPitch radarPlanner buildRadarTimeline planLiveMatch liveWindow',
  host:'Studio sendStudio publicStats studioReport studioInfo studioFrame',
  studio:'Setup StudioDialog StudioChat SignalHistory SavePanel Podium AwardReveal Confetti'
 }
 const modules=new Map()
 return {
  name:'defer-screens',apply:'build',enforce:'post',
  resolveId(id){if(modules.has(id))return id},
  load(id){return modules.get(id)},
  transform(code,id){
   if(!id.endsWith('/src/App.jsx'))return
   // The worker is built separately by Vite. The page only needs the
   // synchronous planner when replay data predates timelines, or as fallback.
   const planner=new Set(['sendStudio','publicStats','studioReport','studioInfo','studioFrame','radarPlanner','buildRadarTimeline','planLiveMatch','liveWindow'])
   const fallback='return planLiveMatch('
   if(!code.includes(fallback))this.error('Verifique a preparação sem Worker')
   code=code.replace(fallback,'return (await import("virtual:tera-replay.js")).planLiveMatch(')
   const body=this.parse(code).body
   const bindings=new Set(),functions=new Map(),exposed=new Set()
   for(const statement of body){
    const node=statement.declaration||statement
    if(node.type==='ClassDeclaration'&&node.id)bindings.add(node.id.name)
    if(node.type==='FunctionDeclaration'&&node.id){
     bindings.add(node.id.name)
     if(node===statement||planner.has(node.id.name))functions.set(node.id.name,{node,start:statement.start})
    }
    if(node.type==='VariableDeclaration')for(const d of node.declarations)if(d.id.name)bindings.add(d.id.name)
    if(node.type==='ImportDeclaration')for(const s of node.specifiers)bindings.add(s.local.name)
   }
   const already=new Set(body.filter(n=>n.type==='ExportNamedDeclaration').map(n=>n.declaration?.id?.name))
   const changes=[]
   for(const [key,names] of Object.entries(groups)){
    const selected=names.split(' ').filter(n=>functions.has(n))
    const url='virtual:tera-'+key+'.js'
    const source=selected.map(n=>{
     const {node:f,start}=functions.get(n)
     changes.push({start,end:f.end,replacement:planner.has(n)?'':'const '+n+'=deferScreen(()=>import('+JSON.stringify(url)+'),"'+n+'");'})
     return 'export '+code.slice(f.start,f.end)
    }).join('\n')
    const tokens=new Set(source.match(/[\w$]+/g))
    const shared=[...bindings].filter(n=>!planner.has(n)&&!selected.includes(n)&&tokens.has(n))
    shared.forEach(n=>!already.has(n)&&exposed.add(n))
    modules.set(url,'import {'+shared.join(',')+'} from '+JSON.stringify(id)+';\n'+source)
   }
   for(const {start,end,replacement} of changes.sort((a,b)=>b.start-a.start))code=code.slice(0,start)+replacement+code.slice(end)
   return code+'\n'+deferScreen.toString()+'\nexport {'+[...exposed].map(n=>n+' as '+n).join(',')+'};'
  }
 }
}
function deferScreen(load,name){
 // A tab may outlive a deployment. A missing secondary chunk must never
 // unmount the session, the save controls or the competition menu.
 const Screen=React.lazy(()=>load().then(m=>({default:m[name]}),error=>{
  console.error('FutTera · painel indisponível',name,error)
  return {default:function Unavailable(){
   return React.createElement('section',{role:'alert','data-unavailable':name,className:'tera-panel p-4'},
    React.createElement('strong',null,'Este painel não carregou.'),
    React.createElement('p',null,'O menu continua disponível. Confira a conexão. Se o jogo foi atualizado, salve o progresso e recarregue a página ao terminar a partida.'))
  }}
 }))
 return function Deferred(props){
  return React.createElement(React.Suspense,{fallback:React.createElement('div',{className:'skeleton-screen',role:'status'},React.createElement('span',null,'Carregando…'),React.createElement('i'),React.createElement('i'),React.createElement('i'))},React.createElement(Screen,props))
 }
}

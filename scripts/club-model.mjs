// Keep App.jsx runnable by source-based simulation suites and tv/ deployable on its own.
import { readFileSync, writeFileSync } from 'node:fs'
const source = readFileSync('src/App.jsx', 'utf8')
function part(start, end) {
  const begin = source.indexOf(start),
    stop = source.indexOf(end, begin + 1)
  if (begin < 0 || stop < 0) throw Error('Trecho ausente: ' + start)
  return source.slice(begin, stop)
}
const ids = Array.from(part('const RAW =', 'const POS=').matchAll(/\['([A-Z]{3})',/g), (m) => m[1])
const model =
  [
    '// Generated with node scripts/club-model.mjs from src/App.jsx',
    'export const ids=' + JSON.stringify(ids),
    part('const playerPrefix=', 'function captainSlot('),
    'export const portraitNames=' + JSON.stringify(Function(part('const RAW =', 'const POS=') + 'return Object.fromEntries(RAW.map(r=>[r[0],r[8].split("|").map(x=>x.split(":")[0])]))')()),
    'export const stadiumNames=' + JSON.stringify(Function(part('const GROUNDS=', 'function venue(') + 'return Object.fromEntries(Object.entries(GROUNDS).map(([id, g])=>[id,g[0]]))')()),
    'export const stadiumLooks=' + JSON.stringify(Function(part('const GROUNDS=', 'function venue(') + 'return Object.fromEntries(Object.entries(GROUNDS).map(([id, g])=>[id,g.slice(1,4)]))')()),
    'export {squadNo,originalShirt,transferShirt}',
    part('const POS=', 'const uid='),
    part('const DETAIL_GROUPS=', 'function detailProfile('),
    part('function groupRatings(', 'function withDetails('),
    part('const TACTICS=', 'function leftFoot('),
    part('const plans=', 'const four=TACTICS'),
    part('const four=TACTICS', 'function tacticalLineup('),
    part('function tacticalLineup(', 'function lineup('),
    part('function lineupCoordinates(', 'function openingSlots('),
    'export {POSTERS,SHIRTS,playerPrefix,POS,DETAIL_GROUPS,DETAIL_KEYS,OVR_WEIGHTS,calculateOverall,derivedAttrs,TACTICS,plans,mentality,tacticalLineup,lineupCoordinates}',
  ].join('\n') + '\n'
const target = 'tv/club/model.js'
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== model)
    throw Error('Regere o modelo oficial com node scripts/club-model.mjs')
} else writeFileSync(target, model)

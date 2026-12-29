export const defensiveAI = value => value * .7;

export function isPenaltyArea(point, side) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
  const x = side ? 1000 - point.x : point.x;
  return x >= 830 && x <= 975 && point.y >= 120 && point.y <= 430;
}

export function foulAreaBoost(depth) {
  return depth >= 80 ? .03 : 0;
}

export function penaltyFlight(chance, random = Math.random, live = false) {
  const lane = Math.floor(random() * 3);
  const diveLane = Math.floor(random() * 3);
  const sign = lane - 1;
  const dive = diveLane - 1;
  const matched = diveLane === lane;
  const roll = random();
  const missWide = (1 - chance) * .25;
  const missHigh = (1 - chance) * .10;
  const saveWindow = missWide + missHigh + 1.95 * (1 - chance);
  // No meio não existe chute ao lado: o erro sobe por cima do travessão.
  const outcome = roll < missWide ? (sign ? 'wide' : 'over')
    : roll < missWide + missHigh ? 'over'
    : !live && matched && roll < saveWindow ? 'save' : 'goal';
  const aimY = 275 + sign * (outcome === 'wide' ? 90 + random() * 8 : sign === 0 ? 0 : 22 + random() * 20);
  const aimHeight = outcome === 'over' ? 64 + random() * 10 : sign === 0 ? 3 + random() * 3 : 12 + random() * 10;
  const diveY = 275 + dive * (dive === 0 ? 0 : live ? 20 + 14 * roll : outcome === 'save' ? Math.abs(aimY - 275) : 32);
  return {outcome, aimY, aimHeight, diveY, lane: sign, diveLane: dive, matched, probability: chance, success: outcome === 'goal'};
}

// Calibração da partida Ao Vivo num lugar só. Nada aqui vale para a Liga em lote.
// scripts/ajustar-motor.mjs testa valores novos sem editar o arquivo.
export const LIVE = {
  shot: {        // chance de gol por posição e decisão de finalizar
    base: -.62, angle: 1.05, range: .0105, crowd: .75, keeper: .55, skill: .021, header: .5,
    take: .19,   // chance de gol a partir da qual o portador finaliza
    square: .05, // quanto o companheiro precisa ter a mais para receber
    far: 140,    // distância em que a pontaria começa a cair
    fade: .0003, // queda da pontaria por unidade além de `far`
    chip: .2,    // cavadinha quando o goleiro sai
    place: .8,   // o quanto a bola vai no canto
    aim: -.1, clearAim: .24, // bônus gradual com espaço e ângulo curto
    carrier: .6, // chance de o portador perto do gol ser o finalizador da jogada
  },
  long: {        // chute de fora da área
    from: 125, to: 285, // faixa de distância em que a vantagem vale
    aim: .19, skill: .003, place: .5, late: .5, // pontaria, atributo de longe, canto e atraso do goleiro
  },
  carry: {min: 765, max: 905, step: 270, early: 1.7}, // avanço antes do chute, em profundidade do campo
  through: {     // bola enfiada
    value: .13,  // nota mínima (chance de gol × chegar primeiro)
    try: .33,     // frequência com que um passador médio arrisca
    vision: .008,
    control: .5, // chance mínima de o corredor chegar antes
    speed: .105,
  },
  flow: {        // circulação da bola
    shoot: 600,  // antes desta profundidade ninguém arrisca por sorteio
    keep: 640,   // profundidade em que a posse não muda de lado sem disputa
    miss: .37,   // erro sorteado do passe; o corte continua na física
    reach: .7, extend: .5, touch: .5, // alcance do corte e risco no domínio
  },
  keeper: {
    dive: 1.27,   // alcance no tempo que ele tem para ler o chute
    track: .85,   // o quanto acompanha a bola antes do chute
    wide: 2.2,    // corpo aberto na defesa
    setPiece: .2, // quanto disso vale em falta direta e bola aérea
    burst: 2.4,   // arranque do salto em relação a quem corre livre
    hold: 1.4, steer: .3, flex: .16, // encaixe e quanto ele escolhe para onde vai o rebote
    hesitate: .3, // chance média de hesitar no um contra um
    spread: 19, narrow: .09, doubt: .05, // corpo aberto ao sair; efeito na pontaria
  },
  tactics: {     // efeito dos sliders no posicionamento, em unidades do campo
    line: 70,    // pressão: linha mais alta, com espaço nas costas
    riskBack: 70, riskMid: 55, riskFront: 12, riskGuard: 32, // risco: gente à frente, contra-ataque aberto
    wide: .28, wideBack: .14,                 // amplitude: time aberto, meio mais vazio
  },
  drama: {from: 75, risk: .75, press: .45, chances: 1.45, slip: 9}, // Drama Máximo: vale igual para os dois lados
  aura: {minutes: 6, GOL: 16, ZAG: 16, MEI: .57, ATA: 16},          // bônus curto por setor
  penalty: {burst: 2.2, read: .3, corner: 55}, // salto na cobrança (`read` quando acerta o canto) e mira do batedor
  foul: {        // bote atrasado
    beaten: .19, tackle: .08, gap: .003, // driblado, na dividida e pela diferença entre os dois
    box: 1.15,   // dentro da própria área: acima de 1, arrisca mais o bote
    card: .16, danger: .2, lastMan: .2,
  },
  freeKick: {from: 63, wide: 29, shoot: .72, goal: .074, aim: .37}, // cobrança direta
  pack: {relief: 0, screen: 1, trapper: 0, effort: .92}, // defensores em volta da bola
  crowd: {       // quantos podem ficar em volta da bola; os outros abrem espaço
    defend: 2, hunt: 3, // defensores na bola, e logo depois de perdê-la
    support: 1,  // companheiros em apoio curto
    guard: 110, open: 130, // distância mínima dos demais, sem e com a posse
    step: 60,    // o quanto cada um se afasta por lance
  },
  space: {reach: 26, react: .16, sharp: 5.2}, // mapa de espaço
};

const limit = (x, a, b) => Math.min(b, Math.max(a, x));

// Chance de gol por posição (xG) usada na decisão. O gol continua saindo da física da bola.
// `gap` é a distância do marcador, `open` a folga do caminho até o gol,
// `edge` a finalização menos o goleiro e `off` o quanto o goleiro está fora do centro.
export function shotOdds({x, y, side, gap = 60, open = 30, edge = 0, off = 0, header = false}, tune = LIVE.shot) {
  const dx = Math.max(1, side ? x - 25 : 975 - x), dy = y - 275;
  const arc = Math.atan2(90 * dx, dx * dx + dy * dy - 2025);
  const z = tune.base + tune.angle * Math.min(arc, 1.8) * 1.5 - tune.range * Math.max(0, Math.hypot(dx, dy) - 60)
    - tune.crowd * (limit(1 - gap / 70, 0, 1) + limit(1 - open / 24, 0, 1)) + tune.keeper * limit(off / 45, 0, 1)
    + tune.skill * limit(edge, -40, 40) - (header ? tune.header : 0);
  return 1 / (1 + Math.exp(-z));
}

// Mapa de espaço: probabilidade de `mine` chegar antes de `theirs` a um ponto.
// Cada jogador traz posição, velocidade (unidades por segundo) e reação (0 a 100).
export function arrivalTime(p, point, tune = LIVE.space) {
  const gap = Math.max(0, Math.hypot(p.x - point.x, p.y - point.y) - tune.reach * .5);
  return gap / Math.max(1, p.speed) + tune.react * (1.5 - (p.react ?? 60) / 100);
}
export function spaceControl(point, mine, theirs, delay = 0, tune = LIVE.space) {
  const first = group => group.reduce((best, p) => Math.min(best, arrivalTime(p, point, tune)), Infinity);
  // Quem chega antes da bola espera por ela.
  const a = Math.max(delay, first(mine)), b = Math.max(delay * .92, first(theirs));
  if (!Number.isFinite(b)) return 1;
  if (!Number.isFinite(a)) return 0;
  return 1 / (1 + Math.exp(tune.sharp * (a - b)));
}
// Melhor ponto de uma grade grossa para atacar o espaço.
export function bestSpace(points, mine, theirs, value, delay = () => 0, tune = LIVE.space) {
  let best = null;
  for (const point of points) {
    const control = spaceControl(point, mine, theirs, delay(point), tune), score = control * value(point);
    if (!best || score > best.score) best = {...point, control, score};
  }
  return best;
}


// Sample the first outward crossing, not the endpoint behind the net.
// Coordinates are in decimetres. Both shootout teams attack the right goal.
export function goalCrossing(xyz, side) {
  const line = side ? 25 : 975, sign = side ? -1 : 1;
  for (let i = 3; i < (xyz?.length ?? 0); i += 3) {
    const a = xyz[i - 3], b = xyz[i];
    if ((a - line) * sign > 0 || (b - line) * sign <= 0) continue;
    const t = (line - a) / (b - a);
    const y = xyz[i - 2] + t * (xyz[i + 1] - xyz[i - 2]);
    const height = xyz[i - 1] + t * (xyz[i + 2] - xyz[i - 1]);
    if (!(y > 230 && y < 320)) return 'wide';
    return height >= 0 && height < 24.4 ? 'goal' : 'over';
  }
  return 'wide';
}

export {forfeitScore} from '../tv/club/fixtures.js'

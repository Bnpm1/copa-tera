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
  const aimHeight = outcome === 'over' ? 64 + random() * 10 : sign === 0 ? 3 + random() * 3 : 20 + random() * 20;
  const diveY = 275 + dive * (dive === 0 ? 0 : live ? 20 + 14 * roll : outcome === 'save' ? Math.abs(aimY - 275) : 32);
  return {outcome, aimY, aimHeight, diveY, lane: sign, diveLane: dive, matched, probability: chance, success: outcome === 'goal'};
}

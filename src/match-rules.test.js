import test from 'node:test';
import assert from 'node:assert/strict';
import {goalCrossing, bestSpace, defensiveAI, foulAreaBoost, isPenaltyArea, penaltyFlight, shotOdds, spaceControl} from './match-rules.js';

test('a área de pênalti respeita a orientação dos dois ataques', () => {
  assert.equal(isPenaltyArea({x:900,y:275},0), true);
  assert.equal(isPenaltyArea({x:100,y:275},1), true);
  assert.equal(isPenaltyArea({x:700,y:275},0), false);
  assert.equal(isPenaltyArea({x:900,y:500},0), false);
});

test('faltas ficam um pouco mais prováveis perto da área e a IA usa 70% do atributo defensivo', () => {
  assert.equal(foulAreaBoost(79.99), 0);
  assert.equal(foulAreaBoost(80), .03);
  assert.ok(Math.abs(defensiveAI(80) - 56) < 1e-9);
});

test('pênalti pode ir no meio, passar por cima ou ser defendido no centro', () => {
  const centerGoal = penaltyFlight(.8, () => .4, true);
  assert.equal(centerGoal.lane, 0);
  assert.equal(centerGoal.aimY, 275);
  assert.equal(centerGoal.outcome, 'goal');
  const centerOver = penaltyFlight(.8, (() => { const values = [.4,.4,.06]; return () => values.shift() ?? .5; })(), true);
  assert.equal(centerOver.outcome, 'over');
  assert.ok(centerOver.aimHeight > 60);
  const centerSave = penaltyFlight(.8, (() => { const values = [.4,.4,.4]; return () => values.shift() ?? .5; })(), false);
  assert.equal(centerSave.outcome, 'save');
});

test('chute no meio nunca sai ao lado do gol', () => {
  let seed = 7;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const seen = {};
  for (let i = 0; i < 6000; i++) {
    const kick = penaltyFlight(.76, random, i % 2 === 0), key = kick.lane + ':' + kick.outcome;
    seen[key] = (seen[key] || 0) + 1;
  }
  assert.equal(seen['0:wide'], undefined);
  for (const key of ['0:goal', '0:over', '0:save', '-1:wide', '1:wide', '-1:goal', '1:goal']) assert.ok(seen[key] > 20, key);
});

test('a chance de gol cresce perto, no centro e com espaço, em qualquer OVR', () => {
  const at = (x, y, extra = {}) => shotOdds({x, y, side:0, gap:60, open:40, ...extra});
  assert.ok(at(900, 275) > at(800, 275) && at(800, 275) > at(650, 275));
  assert.ok(at(900, 275) > at(900, 400));
  assert.ok(at(900, 275, {gap:15}) < at(900, 275));
  assert.ok(at(900, 275, {edge:20}) > at(900, 275));
  assert.ok(at(900, 275) > .3 && at(650, 275) < .06);
  // O lado do campo não muda a conta.
  assert.equal(shotOdds({x:900,y:260,side:0}), shotOdds({x:100,y:260,side:1}));
});

test('o mapa de espaço favorece quem chega primeiro', () => {
  const a = {x:500, y:275, speed:110, react:60}, b = {x:700, y:275, speed:110, react:60};
  assert.ok(spaceControl({x:520, y:275}, [a], [b]) > .9);
  assert.ok(spaceControl({x:690, y:275}, [a], [b]) < .1);
  assert.ok(Math.abs(spaceControl({x:600, y:275}, [a], [b]) - .5) < .01);
  assert.equal(spaceControl({x:600, y:275}, [a], []), 1);
  assert.equal(bestSpace([{x:520,y:275},{x:690,y:275}], [a], [b], () => 1).x, 520);
});

test('gol exige cruzar a linha entre as traves e abaixo do travessão', () => {
  for (const side of [0, 1]) {
    const path = (y, z, end = 988, endY = y) =>
      [960, y, z, end, endY, z].map((v,i) => side && i%3===0 ? 1000-v : v);
    assert.equal(goalCrossing(path(275, 15), side), 'goal');
    assert.equal(goalCrossing(path(275, 15, 975), side), 'wide');
    for (const y of [25,230,320,525]) assert.equal(goalCrossing(path(y, 5), side), 'wide');
    assert.equal(goalCrossing(path(275, 25), side), 'over');
    assert.equal(goalCrossing(path(170, 6, 988, 275), side), 'wide');
    assert.equal(goalCrossing(path(275, 6, 988, 330), side), 'goal');
  }
});

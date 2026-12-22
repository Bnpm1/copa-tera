import test from 'node:test';
import assert from 'node:assert/strict';
import {defensiveAI, foulAreaBoost, isPenaltyArea, penaltyFlight} from './match-rules.js';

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

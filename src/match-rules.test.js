import test from 'node:test';
import assert from 'node:assert/strict';
import {defensiveAI, foulAreaBoost, isPenaltyArea, penaltyFlight} from './match-rules.js';

test('a área de pênalti respeita a orientação dos dois ataques', () => {
  assert.equal(isPenaltyArea({x:900,y:275},0), true);
  assert.equal(isPenaltyArea({x:100,y:275},1), true);
  assert.equal(isPenaltyArea({x:700,y:275},0), false);
  assert.equal(isPenaltyArea({x:900,y:500},0), false);
});

test('faltas ficam um pouco mais prováveis perto da área e defesa perde 10% de influência', () => {
  assert.equal(foulAreaBoost(79.99), 0);
  assert.equal(foulAreaBoost(80), .03);
  assert.equal(defensiveAI(80), 72);
});

test('pênalti pode ir no meio, passar por cima ou ser defendido no centro', () => {
  const centerGoal = penaltyFlight(.8, () => .4, true);
  assert.equal(centerGoal.lane, 0);
  assert.equal(centerGoal.aimY, 275);
  assert.equal(centerGoal.outcome, 'goal');
  const centerOver = penaltyFlight(.8, (() => { const values = [.4,.4,.06]; return () => values.shift() ?? .5; })(), true);
  assert.equal(centerOver.outcome, 'over');
  assert.equal(centerOver.aimHeight, 29);
  const centerSave = penaltyFlight(.8, (() => { const values = [.4,.4,.4]; return () => values.shift() ?? .5; })(), false);
  assert.equal(centerSave.outcome, 'save');
});

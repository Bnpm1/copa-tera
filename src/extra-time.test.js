import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceMatchEnd, EXTRA_TIME_MINUTES, extraTimePlaybackMs, shouldPlayExtraTime} from './extra-time.js';

test('prorrogação só vale para mata-mata da Copa depois das preliminares', () => {
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Quartas de final'}), true);
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Repescagem'}), true);
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Preliminar • Grupo A'}), false);
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:true,stage:'Rodada 1'}), false);
  assert.equal(shouldPlayExtraTime({kind:'friendly',draw:false,stage:'Amistoso'}), false);
});

test('os dois tempos somam 30 minutos de jogo e respeitam todas as velocidades', () => {
  assert.equal(EXTRA_TIME_MINUTES, 30);
  assert.deepEqual([.5,1,2,4].map(extraTimePlaybackMs), [120000, 60000/1.06, 60000/1.82, 15000]);
});

test('só acrescenta prorrogação se a partida elegível continuar empatada', () => {
  assert.deepEqual(advanceMatchEnd({minute:90,end:90,score:[1,1],extraTimeEnabled:true,extraTimeStarted:false}),
    {end:120,extraTimeStarted:true,extraTimePlayed:true});
  assert.deepEqual(advanceMatchEnd({minute:90,end:90,score:[2,1],extraTimeEnabled:true,extraTimeStarted:false}),
    {end:90,extraTimeStarted:false,extraTimePlayed:false});
  assert.deepEqual(advanceMatchEnd({minute:90,end:90,score:[0,0],penaltyAwarded:true,extraTimeEnabled:true,extraTimeStarted:false}),
    {end:91,extraTimeStarted:false,extraTimePlayed:false});
});

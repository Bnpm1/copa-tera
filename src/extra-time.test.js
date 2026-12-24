import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceMatchEnd, breakAfter, clockLabel, EXTRA_TIME_MINUTES, extraTimePlaybackMs, minuteLabel, periodOf, shouldPlayExtraTime, stoppageLabel, stoppageOf} from './extra-time.js';

test('prorrogação vale para todo mata-mata da Copa, inclusive a preliminar', () => {
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Quartas de final'}), true);
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Repescagem'}), true);
  assert.equal(shouldPlayExtraTime({kind:'cup',draw:false,stage:'Preliminar • Grupo A'}), true);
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

test('períodos, minutos e relógio descontam os acréscimos', () => {
  const at = minute => ({minute, firstEnd:47, secondEnd:94, extraHalf:109});
  assert.deepEqual([1,47,48,94,95,109,110,124].map(m => periodOf(at(m))), [1,1,2,2,3,3,4,4]);
  assert.deepEqual([46,48,94,95,109,110,124].map(m => minuteLabel(at(m))), ["45+1'","46'","90+2'","91'","105'","106'","120'"]);
  assert.equal(minuteLabel({minute:94, firstEnd:47}), "90+2'");
  assert.equal(minuteLabel({minute:0}), "0'");
  assert.equal(clockLabel(95*60, 3), '95:00');
  assert.equal(clockLabel(106*60, 3), '105+01:00');
});

test('há pausa no intervalo, antes da prorrogação e na troca de lado', () => {
  const marks = {firstEnd:47, secondEnd:94, extraHalf:109};
  assert.deepEqual([47,94,109].map(minute => breakAfter({...marks, minute}).ms), [4000,4000,2500]);
  assert.equal(breakAfter({...marks, minute:60}), null);
  assert.equal(breakAfter(undefined), null);
  assert.equal(breakAfter(null), null);
});

test('o acréscimo anunciado é o do tempo em curso', () => {
  // Primeiro tempo +1 e segundo +1: antes a placa somava os dois e mostrava +2.
  const marks = {firstEnd:46, end:92};
  assert.equal(stoppageOf({...marks, minute:46}), 1);
  assert.equal(stoppageOf({...marks, minute:92}), 1);
  assert.equal(stoppageLabel({...marks, minute:44}), '');
  assert.equal(stoppageLabel({...marks, minute:45}), '+1 de acréscimo');
  assert.equal(stoppageLabel({...marks, minute:60}), '');
  assert.equal(stoppageLabel({...marks, minute:90}), '');
  assert.equal(stoppageLabel({...marks, minute:91}), '+1 de acréscimo');
  assert.equal(stoppageLabel({minute:0, firstEnd:45, end:90}), '');
});
test('a prorrogação tem o próprio aviso', () => {
  const marks = {firstEnd:47, secondEnd:94, extraHalf:110, end:125};
  assert.equal(stoppageLabel({...marks, minute:94}), '+2 de acréscimo');
  assert.equal(stoppageLabel({...marks, minute:100}), 'Prorrogação');
  assert.equal(stoppageLabel({...marks, minute:110}), 'Prorrogação · +1 de acréscimo');
  assert.equal(stoppageLabel({...marks, minute:125}), 'Prorrogação');
});

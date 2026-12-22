export const EXTRA_TIME_MINUTES = 30;
// 1x was dragging while 2x ran ahead of play. Keep the two extremes unchanged.
export const broadcastRate = speed => speed === 1 ? 1.06 : speed === 2 ? 1.82 : speed;

export function shouldPlayExtraTime({kind, draw, stage}) {
  return kind === 'cup' && !draw && typeof stage === 'string' && !/preliminar/i.test(stage);
}

export function extraTimePlaybackMs(speed) {
  return EXTRA_TIME_MINUTES * 2000 / broadcastRate(speed);
}

export function advanceMatchEnd({minute, end, score, penaltyAwarded, extraTimeEnabled, extraTimeStarted}) {
  if (minute !== end) return {end, extraTimeStarted, extraTimePlayed: extraTimeStarted};
  if (penaltyAwarded) return {end: end + 1, extraTimeStarted, extraTimePlayed: extraTimeStarted};
  if (extraTimeEnabled && !extraTimeStarted && score[0] === score[1]) {
    return {end: end + EXTRA_TIME_MINUTES, extraTimeStarted: true, extraTimePlayed: true};
  }
  return {end, extraTimeStarted, extraTimePlayed: extraTimeStarted};
}

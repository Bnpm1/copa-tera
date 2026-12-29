export const EXTRA_TIME_MINUTES = 30;
// 1x was dragging while 2x ran ahead of play. Keep the two extremes unchanged.
export const broadcastRate = speed => speed === 1 ? 1.06 : speed === 2 ? 1.82 : speed;

// Todo mata-mata da Copa, inclusive a preliminar. Rodadas de pontos corridos não.
export function shouldPlayExtraTime({kind, draw, stage}) {
  return kind === 'cup' && !draw && typeof stage === 'string';
}

// Cada lance carrega os marcos conhecidos até ali: firstEnd (fim do 1º tempo),
// secondEnd (fim do tempo normal) e extraHalf (fim do 1º tempo da prorrogação).
export function periodOf({minute = 1, firstEnd, secondEnd, extraHalf} = {}) {
  if (minute <= (firstEnd ?? 45)) return 1;
  if (!secondEnd || minute <= secondEnd) return 2;
  return !extraHalf || minute <= extraHalf ? 3 : 4;
}
export const PERIODS = ['', '1º tempo', '2º tempo', 'Prorrogação 1º T', 'Prorrogação 2º T'];
export const PERIOD_LIMITS = [0, 45, 90, 105, 120];
// Minutos de acréscimo que já passaram e não contam no relógio oficial.
export function periodOffset(marks) {
  const period = periodOf(marks);
  return period === 1 ? 0 : period === 2 ? (marks.firstEnd ?? 45) - 45
    : period === 3 ? marks.secondEnd - 90 : marks.extraHalf - 105;
}
export function minuteLabel(marks) {
  const limit = PERIOD_LIMITS[periodOf(marks)], minute = (marks?.minute ?? 0) - (marks?.minute ? periodOffset(marks) : 0);
  return minute > limit ? `${limit}+${minute - limit}'` : `${minute}'`;
}
// Acréscimo do tempo em curso. Sai dos próprios marcos, então vale também para partidas já salvas.
export function stoppageOf({minute, firstEnd, secondEnd, extraHalf, end} = {}) {
  const period = periodOf({minute, firstEnd, secondEnd, extraHalf});
  const start = [0, 0, firstEnd ?? 45, secondEnd, extraHalf][period];
  const stop = [0, firstEnd ?? 45, secondEnd ?? end, extraHalf ?? end, end][period];
  return Math.max(0, (stop ?? 0) - (start ?? 0) - [0, 45, 45, 15, 15][period]) || 0;
}
// Aviso da placa: só aparece quando o tempo regulamentar daquele período acabou.
export function stoppageLabel(marks) {
  const added = stoppageOf(marks), period = periodOf(marks);
  const extra = period > 2 ? 'Prorrogação' : '';
  if (!added || !marks.minute || marks.minute - periodOffset(marks) < PERIOD_LIMITS[period]) return extra;
  return (extra ? extra + ' · ' : '') + '+' + added + ' de acréscimo';
}
export function clockLabel(seconds, period = 1) {
  const time = Math.max(0, Math.floor(seconds + 1e-6)), limit = PERIOD_LIMITS[period] * 60, rest = time > limit ? time - limit : time;
  return (time > limit ? limit / 60 + '+' : '') + String(Math.floor(rest / 60)).padStart(2, '0') + ':' + String(rest % 60).padStart(2, '0');
}
// Pausa mostrada depois do último lance de cada tempo.
export function breakAfter(event) {
  if (event?.periodFinal === false) return null
  // Nos pênaltis não há lance: a transmissão passa null.
  const {minute, firstEnd, secondEnd, extraHalf} = event || {};
  if (!minute) return null;
  if (minute === firstEnd) return {ms: 4000, banner: 'INTERVALO', label: 'INTERVALO  •  Troca de campo'};
  if (minute === secondEnd) return {ms: 4000, banner: 'PRORROGAÇÃO', label: 'PRORROGAÇÃO  •  Mais dois tempos'};
  if (minute === extraHalf) return {ms: 2500, banner: 'TROCA DE LADO', label: 'TROCA DE LADO  •  2º tempo da prorrogação'};
  return null;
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

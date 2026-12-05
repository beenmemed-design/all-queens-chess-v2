export const DEFAULT_TIME_CONTROL_ID = '3+5';

export const TIME_CONTROLS = Object.freeze({
  '1+2': Object.freeze({ id: '1+2', label: 'Yıldırım', initialMs: 60_000, incrementMs: 2_000 }),
  '3+5': Object.freeze({ id: '3+5', label: 'Standart', initialMs: 180_000, incrementMs: 5_000 }),
  '5+5': Object.freeze({ id: '5+5', label: 'Rahat', initialMs: 300_000, incrementMs: 5_000 }),
  '10+5': Object.freeze({ id: '10+5', label: 'Uzun', initialMs: 600_000, incrementMs: 5_000 })
});

const opposite = (side) => side === 'A' ? 'B' : 'A';

export function getTimeControl(id) {
  return Object.hasOwn(TIME_CONTROLS, id) ? TIME_CONTROLS[id] : null;
}

export function createClockState(timeControlId = DEFAULT_TIME_CONTROL_ID) {
  const control = getTimeControl(timeControlId);
  if (!control) throw new TypeError('INVALID_TIME_CONTROL');
  return {
    timeControlId: control.id,
    initialMs: control.initialMs,
    incrementMs: control.incrementMs,
    remainingMs: { A: control.initialMs, B: control.initialMs },
    status: 'waiting',
    runningSide: null,
    turnStartedAt: null
  };
}

export function startClock(clock, side, nowMs = Date.now()) {
  if (!clock || !['A', 'B'].includes(side)) throw new TypeError('INVALID_CLOCK_OR_SIDE');
  if (clock.status === 'finished') return { ...clock, remainingMs: { ...clock.remainingMs } };
  return {
    ...clock,
    remainingMs: { ...clock.remainingMs },
    status: 'running',
    runningSide: side,
    turnStartedAt: Math.trunc(nowMs)
  };
}

export function remainingTimeMs(clock, side, nowMs = Date.now()) {
  if (!clock || !['A', 'B'].includes(side)) return 0;
  const stored = Number(clock.remainingMs?.[side]);
  if (!Number.isFinite(stored) || stored < 0) return 0;
  if (clock.status !== 'running' || clock.runningSide !== side) return Math.trunc(stored);
  const startedAt = Number(clock.turnStartedAt);
  if (!Number.isFinite(startedAt)) return 0;
  return Math.max(0, Math.trunc(stored - Math.max(0, nowMs - startedAt)));
}

export function finishClock(clock) {
  if (!clock) return null;
  return {
    ...clock,
    remainingMs: { ...clock.remainingMs },
    status: 'finished',
    runningSide: null,
    turnStartedAt: null
  };
}

export function expireClock(clock, nowMs = Date.now()) {
  if (!clock || clock.status !== 'running' || !['A', 'B'].includes(clock.runningSide)) return null;
  const flagSide = clock.runningSide;
  if (remainingTimeMs(clock, flagSide, nowMs) > 0) return null;
  return {
    flagSide,
    winner: opposite(flagSide),
    clockState: finishClock({
      ...clock,
      remainingMs: { ...clock.remainingMs, [flagSide]: 0 }
    })
  };
}

export function advanceClockForMove(clock, side, nowMs = Date.now(), gameFinished = false) {
  if (!clock || clock.status !== 'running' || clock.runningSide !== side) {
    throw new Error('CLOCK_NOT_RUNNING_FOR_PLAYER');
  }
  const expired = expireClock(clock, nowMs);
  if (expired) return { ...expired, expired: true };

  const remaining = remainingTimeMs(clock, side, nowMs);
  const next = {
    ...clock,
    remainingMs: {
      ...clock.remainingMs,
      [side]: remaining + clock.incrementMs
    }
  };
  if (gameFinished) {
    return { expired: false, clockState: finishClock(next), winner: null, flagSide: null };
  }
  return {
    expired: false,
    clockState: startClock(next, opposite(side), nowMs),
    winner: null,
    flagSide: null
  };
}

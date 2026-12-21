import assert from 'node:assert/strict';
import { test } from 'node:test';
import { score, scoreGap } from '../bench/score.mjs';

const frame = (at, index) => ({ timeMs: at - 20, index });
const interval = (index, start, end) => ({ index, start: start * 16, end: end * 16 });

test('speech before the first display is blank, misses use a one-second penalty', () => {
  const trial = { words: [interval(3, 0, 60), interval(4, 60, 100)], moves: [] };
  const result = score(trial, [frame(40, 3), frame(60, null), frame(80, 2)]);
  assert.deepEqual(result, {
    speech: 1600,
    exact: 320,
    blank: 960,
    early: 0,
    pairs: 1,
    late: 320,
    far: 0,
    jumps: 0,
    misses: 1,
    delay: 16640,
    recoveries: [],
  });
});
test('early predictions, large wrong jumps and recoveries are distinct', () => {
  const trial = {
    words: [interval(0, 40, 200), interval(1, 200, 300), interval(9, 300, 460)],
    moves: [{ at: 4800 }],
  };
  const predictions = [1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 9, 9, 9, 9, 9];
  const trace = predictions.map((v, i) => frame(40 + 20 * i, v));
  const result = score(trial, trace);
  assert.equal(result.early, 1);
  assert.equal(result.jumps, 0);
  assert.equal(result.far, 960);
  assert.deepEqual(result.recoveries, [60]);
  trace[16].index = 22;
  const wrong = score(trial, trace);
  assert.equal(wrong.jumps, 1);
  assert.deepEqual(wrong.recoveries, [80]);
  assert.deepEqual(score(trial, trace.slice(0, -1)).recoveries, [null]);
  assert.deepEqual(score(trial, trace.slice(13)).recoveries, [null]);
});

test('two seconds of added silence do not erase the pre-pause reference', () => {
  const trial = {
    words: [interval(0, 40, 140), interval(1, 2140, 2300)],
    moves: [{ fromAt: 140 * 16, at: 2140 * 16 }],
  };
  const trace = Array.from({ length: 115 }, (_, i) =>
    frame(40 + 20 * i, i < 5 ? 0 : i < 106 ? null : 1),
  );
  assert.deepEqual(score(trial, trace).recoveries, [20]);
});

test('during pauses, visible, ahead and acoustic support have separate clocks', () => {
  const gap = { fromAt: 50 * 16, at: 110 * 16, from: 4 };
  const updates = [4, 5, null, 4].map((w, i) => ({
    ...frame(40 + 20 * i, w),
    evidenceTimeMs: i === 2 ? 50 : null,
  }));
  assert.deepEqual(scoreGap(gap, updates), { samples: 960, ahead: 320, visible: 640, cues: 1 });
});

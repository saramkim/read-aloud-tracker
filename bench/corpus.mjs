import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadTracker, tokenize } from 'read-aloud-tracker';
import { assemble } from './cases.mjs';
import { score, scoreGap } from './score.mjs';

const readers = JSON.parse(readFileSync(0, 'utf8'));
const tracker = await loadTracker();
const totals = { original: [], edited: [], interrupted: [] };
for (const [i, parts] of readers.entries()) {
  const clips = [],
    buffers = [];
  let start = 0,
    first = 0;
  for (const { text, audio, times } of parts) {
    assert.equal(tokenize(text).length, times.length);
    const buffer = Buffer.from(audio, 'base64');
    const end = start + buffer.length / 2;
    let last = 0;
    for (const [a, b] of times) {
      assert.ok(last <= a && a < b && b <= end - start);
      last = b;
    }
    clips.push({ first, start, end, times: times.map(([a, b]) => [a + start, b + start]) });
    buffers.push(buffer);
    start = end;
    first += times.length;
  }
  const text = parts.map((p) => p.text).join(' ');
  const bytes = Buffer.concat(buffers);
  const speech = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
  assert.equal(first, tokenize(text).length);
  const next = readers[(i + 1) % readers.length];
  const talk = Buffer.concat(next.map((p) => Buffer.from(p.audio, 'base64')));
  const other = new Int16Array(talk.buffer, talk.byteOffset, 64000);
  for (const [name, sequence] of [
    ['original', [0, 1, 2, 3]],
    ['edited', [0, 2, 1, 2, 3]],
    ['interrupted', [0, new Int16Array(32000), 1, other, 2, 3]],
  ]) {
    const trial = assemble(name, sequence, clips, speech);
    const session = tracker.createSession(text);
    const trace = session.push(trial.pcm);
    const metrics = score(trial, trace);
    if (name === 'interrupted') metrics.gaps = trial.moves.map((gap) => scoreGap(gap, trace));
    totals[name].push({
      start: parts[0].name,
      words: trial.words.length,
      samples: trial.pcm.length,
      ...metrics,
    });
  }
}
const round = (n) => Math.round(n * 100) / 100;
function summarize(rows) {
  const sum = (k) => rows.reduce((a, row) => a + row[k], 0);
  const pct = (k) => round((100 * sum(k)) / sum('speech'));
  const moves = (i) => {
    const times = rows
      .map((r) => r.recoveries[i])
      .filter((v) => v != null)
      .sort((a, b) => a - b);
    const mid = Math.floor(times.length / 2);
    return {
      successes: times.length,
      total: rows.length,
      medianMs: !times.length ? null : times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2,
    };
  };
  const exact = rows.map((r) => round((100 * r.exact) / r.speech));
  const summary = {
    readers: rows.length,
    seconds: round(sum('samples') / 16000),
    labeledSeconds: round(sum('speech') / 16000),
    words: sum('words'),
    exactPct: pct('exact'),
    readerRangePct: [Math.min(...exact), Math.max(...exact)],
    early: sum('early'),
    pairs: sum('pairs'),
    earlyPct: round((100 * sum('early')) / sum('pairs')),
    late2Pct: pct('late'),
    wrong4Pct: pct('far'),
    jumps: sum('jumps'),
    blankPct: pct('blank'),
    misses: sum('misses'),
    firstMs: round(sum('delay') / 16 / sum('words')),
  };
  if (rows[0].gaps) {
    function gap(i) {
      const total = (key) => rows.reduce((a, row) => a + row.gaps[i][key], 0);
      const fraction = (key) => round((100 * total(key)) / total('samples'));
      return {
        aheadPct: fraction('ahead'),
        visiblePct: fraction('visible'),
        cues: total('cues'),
        recovery: moves(i),
      };
    }
    Object.assign(summary, { silence: gap(0), otherVoice: gap(1) });
  } else if (rows[0].recoveries.length) Object.assign(summary, { skip: moves(0), back: moves(1) });
  return summary;
}
console.log(
  JSON.stringify(
    {
      original: summarize(totals.original),
      edited: summarize(totals.edited),
      interrupted: summarize(totals.interrupted),
    },
    null,
    2,
  ),
);

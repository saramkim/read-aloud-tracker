// All intervals are half-open in 16 kHz sample time. A 20 ms presentation
// delay is added to each decision. No retroactive credit for a prediction.
export function score({ words, moves }, updates) {
  const frames = updates.map((e) => ({ at: e.timeMs * 16 + 320, index: e.index }));
  let exact = 0,
    speech = 0,
    far = 0,
    late = 0,
    blank = 0,
    misses = 0,
    early = 0,
    pairs = 0,
    jumps = 0;
  let cursor = 0,
    delay = 0;
  const hits = [];
  for (const [i, word] of words.entries()) {
    const { start, end, index } = word;
    const previous = words[i - 1];
    speech += end - start;
    if (previous?.index === index - 1) {
      pairs++;
      if (frames.some((f) => f.index === index && f.at >= previous.start && f.at < start - 1280))
        early++;
    }
    while (cursor < frames.length && frames[cursor].at + 320 <= start) cursor++;
    let first = null,
      covered = 0;
    for (let j = cursor; j < frames.length && frames[j].at < end; j++) {
      const frame = frames[j];
      const a = Math.max(start, frame.at),
        b = Math.min(end, frame.at + 320);
      const duration = b - a;
      covered += duration;
      if (frame.index === null) {
        blank += duration;
        continue;
      }
      const diff = frame.index - index;
      if (diff === 0) {
        exact += duration;
        first ??= a;
        hits.push([a, b]);
      }
      if (diff <= -2) late += duration;
      if (Math.abs(diff) >= 4) {
        far += duration;
        const prior = frames[j - 1]?.index;
        if (frame.at >= start && prior != null && Math.abs(frame.index - prior) >= 4) jumps++;
      }
    }
    blank += end - start - covered;
    if (first === null) misses++;
    delay += first === null ? 16000 : Math.min(16000, first - start);
  }
  const streaks = [];
  for (const [a, b] of hits) {
    const prior = streaks.at(-1);
    if (prior && prior[1] === a) prior[1] = b;
    else streaks.push([a, b]);
  }
  // Ignore an inserted pause when looking for the last correct streak.
  // Measure both sides so that remaining on the destination by accident
  // cannot count as recovery. Require 80 ms of consecutive overlap.
  const recoveries = moves.map(({ at, fromAt = at }) => {
    const before = streaks.some(([a, b]) => Math.min(b, fromAt) - Math.max(a, fromAt - 32000) >= 1280);
    const after = streaks.find(([a, b]) => Math.min(b, at + 32000) - Math.max(a, at) >= 1280);
    return before && after ? (Math.max(at, after[0]) - at) / 16 : null;
  });
  return { speech, exact, blank, early, pairs, late, far, jumps, misses, delay, recoveries };
}

// During a gap the reader is not advancing. Separate anticipation from
// holding the previous word. Count only the overlap of visible time.
export function scoreGap({ fromAt, at, from }, updates) {
  let ahead = 0,
    visible = 0,
    cues = 0;
  for (const { timeMs, index, evidenceTimeMs } of updates) {
    const start = timeMs * 16 + 320;
    const dt = Math.max(0, Math.min(at, start + 320) - Math.max(fromAt, start));
    if (index != null) {
      visible += dt;
      if (index > from) ahead += dt;
    }
    if (evidenceTimeMs !== null && fromAt <= evidenceTimeMs * 16 && evidenceTimeMs * 16 < at) cues++;
  }
  return { samples: at - fromAt, ahead, visible, cues };
}

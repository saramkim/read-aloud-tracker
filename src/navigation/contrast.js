import { ROW } from './passages.js';

// Simultaneous evidence for both directions of an alias. When the global
// path finally moves, the only distinguishing sound may ALREADY have been
// heard. Saving a scalar per displacement lets a previously losing route
// vote without replaying audio, revising the past or chasing a winner.
export function contrast(
  words,
  {
    wrong = 0.2,
    slope = 0.55,
    universal = 0.02,
    quiet = 0.85,
    forget = 0.996,
    limit = 80,
    common = 0,
    neighbor = 0.65,
    center = 1,
    floor = 0,
    reset = 10,
    decay = 1,
  } = {},
) {
  const n = words.length;
  const charge = new Float32Array(2 * n),
    stamp = new Float64Array(2 * n);
  const position = new Int32Array(2 * n);
  let t = 0;
  function read(i, j) {
    const k = n + i - j;
    if (Math.abs(j - position[k]) > reset || t - stamp[k] > 400) return 0;
    return charge[k] * Math.pow(forget, t - stamp[k]);
  }
  function write(i, j, v) {
    const k = n + i - j;
    const a = Math.max(-limit, Math.min(limit, v));
    charge[k] = a;
    position[k] = j;
    stamp[k] = t;
    charge[2 * n - k] = -a;
    position[2 * n - k] = i;
    stamp[2 * n - k] = t;
  }
  function update(x, e) {
    t++;
    if (!e || e[0] < 0 || x[105] > quiet) return;
    const g = e[0];
    for (let k = ROW; k < e.length && e[k] >= 0; k += ROW) {
      const b = e[k];
      const diff = words[g] !== words[b];
      const l = words[g - 1] !== words[b - 1],
        r = words[g + 1] !== words[b + 1];
      const a = diff ? center : l || r ? neighbor : common;
      if (a === 0) continue;
      const acoustic = e[2] - e[k + 2] + wrong * (e[k + 3] - e[3]) + slope * (e[4] - e[k + 4]);
      const prior = universal * (e[1] - e[k + 1]);
      const value = Math.max(-3, Math.min(3, acoustic + prior - floor));
      write(g, b, decay * read(g, b) + a * value);
    }
  }
  return { update, read };
}

// Limit the displacement if a similar phrase closer to the previous
// reading position remains competitive. An isolated global optimum is
// untouched. No fixed page, future utterance or hard-coded distance to EOF.
export function counterpart(
  words,
  anchor,
  offsets,
  {
    cost = 8,
    normal = 0,
    safe = 5,
    span = 48,
    reach = 1.7,
    edge = 16,
    proof = 5,
    tail = 220,
    allow = 4,
    match = 2,
    similar = 0,
    reachText = 26,
    continuity = 0,
    resolve = 0,
    ...options
  } = {},
) {
  const { update, read } = contrast(words, options);
  const n = words.length;
  let last = anchor,
    shift = 0,
    source = -1,
    age = 0;
  return (w, x, e) => {
    update(x, e);
    age++;
    if (w < 0) return -1;
    // Different paths may describe the same repeated words in two
    // coordinate systems. If two independent peaks agree and their
    // translation stays on the current word, compare in that system
    // before accepting a small local jump from a third peak.
    if (resolve && age < tail && Math.abs(w - last) > 1 && Math.abs(w - last) <= resolve) {
      const g = x[7];
      if (g === x[6] && g === x[3] && Math.abs(g - last) >= edge && offsets[g]) {
        for (const d of offsets[g]) {
          const alt = g + d;
          if (Math.abs(alt - last) <= 1 && words[g] === words[alt] && read(g, alt) <= cost) {
            source = g;
            shift = d;
            age = 0;
            return (last = alt);
          }
        }
      }
    }
    if (age > tail || Math.abs(w - source) > allow || w + shift < 0 || w + shift >= n) shift = 0;
    if (shift && (!offsets[w]?.includes(shift) || read(w, w + shift) > cost + proof)) shift = 0;
    const d = Math.abs(w - last);
    if (!shift && d >= edge && offsets[w]) {
      let best = -Infinity;
      for (const delta of offsets[w]) {
        const alternate = w + delta;
        const move = Math.abs(alternate - last);
        if (move > span || reach * move >= d) continue;
        let count = 0;
        for (let j = -2; j <= 2; j++) if (words[w + j] && words[w + j] === words[alternate + j]) count++;
        if (count < match) continue;
        if (similar && move > safe) {
          // A single common phrase should not block a real long jump.
          // Text on both sides is known even before the reader gets there.
          let total = 0;
          for (let j = -reachText; j <= reachText; j++) {
            if (words[w + j] && words[alternate + j] === words[w + j]) total++;
          }
          if (total < similar) continue;
        }
        const advantage = read(w, alternate);
        // Close to the fork, the initial acoustic contrast may be
        // dominated by one consonant. A switch directly parallel to
        // the current word needs stronger evidence than a reacquisition.
        const bias = move <= 1 ? continuity : 0;
        const objective = (move <= safe ? cost + bias : normal) - advantage;
        if (objective >= 0 && objective > best) {
          best = objective;
          shift = delta;
        }
      }
    }
    age = 0;
    source = w;
    last = w + shift;
    return last;
  };
}

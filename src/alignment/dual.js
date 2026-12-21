// Express the learned phone posterior in the same coordinates as the
// pronunciation lattice. The two paths need not agree on a phone or a word.
import { align, lattice, Filter } from './filter.js';
import { flatten } from './pointer.js';
import { sparsePointer } from './sparse-pointer.js';
import { entire } from './global.js';
import { edges } from './edges.js';
import { branches } from './branches.js';

function phoneTrack(graph, text, anchor, sparse) {
  const track = new Filter(graph, anchor);
  const { word, m, first } = text;
  const age = new Float32Array(m);
  let last = anchor,
    prior = [];
  return (z, frame, obs) => {
    track.distribution = null;
    if (!z) return track;
    const result = sparse(frame, z);
    if (!result.updated) return track;
    track.distribution = result;
    const w = result.peak;
    track.occupied = 1 - obs.sil;
    track.probe = result.probe;
    track.mass = result.mass;
    track.lock = result.stable;
    track.progress = result.phase;
    if (w !== last && w !== last + 1) {
      track.origin = w;
      track.run = 0;
    }
    track.age = w === last ? track.age + 2 : 1;
    track.run += 2;
    track.peak = w;
    track.gain = 0.5 * result.logGain;
    track.log += 0.145 * (track.gain - track.log);
    track.quality += 0.04 * (track.gain - track.quality);
    track.recent += 0.22 * (track.occupied - track.recent);
    if (result.global) {
      // Only the winning word needs its detailed phase distribution. The
      // gap, exit and occupancy vectors are available for every occurrence.
      track.gap = result.gap;
      track.exit = result.exit;
      track.boundary = result.boundary;
      for (let j = first[w], end = first[w + 1] ?? m; j < end; j++) {
        const p = result.old[j];
        const shift = p / (Math.fround(result.previous?.[j] ?? 0) + p + 0.0001);
        track.flow[2 * j] = p * shift;
        track.flow[2 * j + 1] = p * (1 - shift);
      }
      last = w;
      return track;
    }
    let boundary = 0;
    {
      for (const w of prior) track.gap[w] = track.exit[w] = 0;
      prior = result.words;
    }
    for (const [a, b] of result.ranges ?? [[0, m]])
      for (let j = a; j < b; j++) {
        const p = result.old[j];
        const shift = p / (age[j] + p + 0.0001);
        age[j] = p;
        track.flow[2 * j] = p * shift;
        track.flow[2 * j + 1] = p * (1 - shift);
        if (j + 1 === m || word[j + 1] !== word[j]) {
          track.exit[word[j]] = p * (1 - shift) * 0.42;
          boundary += track.exit[word[j]];
        }
        if (first[word[j]] === j) track.gap[word[j]] = p * obs.sil;
      }
    track.boundary = boundary;
    last = w;
    return track;
  };
}

export function disagreement(diff, slow, fast, hold) {
  if (hold >= 0.996) return diff;
  return Math.abs(slow.peak - fast.peak) > 1 ? Math.min(100, diff + 1) : Math.max(0, diff - 3);
}

export function dual({ weights, meta, edge, scout }, forms, anchor, prior, config, restrict, prepared) {
  const baseline = align(forms, anchor, prior, config, restrict, prepared);
  const text = (prepared.text ??= flatten(forms)),
    graph = (prepared.main ??= lattice(forms, false));
  const learned = phoneTrack(
    graph,
    text,
    anchor,
    sparsePointer(weights, meta, text, anchor, config.pointer.neural),
  );
  const full = phoneTrack(
    graph,
    text,
    anchor,
    entire(scout.module, scout.bytes, scout.meta, text, anchor, config.scout.neural),
  );
  const reserve = branches(forms, text, config.reserve),
    relative = edges(edge.bytes, edge.meta, forms);
  let seen = 0,
    diff = 0;
  return (frame) => {
    const h = baseline(frame);
    h.edge = relative.step(frame);
    const tick = ++seen % 2 === 0;
    const primary = learned(tick ? h.slow.active : null, frame, h.obs);
    h.scout = full(tick, frame, h.obs);
    restrict.guide = h.scout.peak;
    restrict.focus = primary.peak;
    const lattice = h.slow;
    h.feedback = (output) => reserve(output, primary.distribution, lattice);
    h.fast = lattice;
    h.slow = primary;
    h.diff = diff = disagreement(diff, h.slow, h.fast, h.obs.hold);
    h.ratio = (h.fast.quality - h.slow.quality) * 5;
    return h;
  };
}

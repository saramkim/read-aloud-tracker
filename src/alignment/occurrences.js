// A word keeps its identity when the heads trade places. These measurements
// describe one occurrence, irrespective of the slot where the proposal arrived.
import { EDGE_SIZE } from './edges.js';
export const SLOTS = 8;
export const SIZE = 56;
export const slotSize = (cfg) => SIZE + (cfg?.edge ? EDGE_SIZE : 0) + (cfg?.scout ? 12 : 0);
export const LAGS = [2, 6, 14, 29];

function slot(s, a, b, n) {
  const i = (s < 4 ? a : b) + (s % 4) - 1;
  if (i < 0 || i >= n || (s >= 4 && i >= a - 1 && i <= a + 2)) return -1;
  return i;
}
const byte = (x) => Math.max(0, Math.min(255, Math.round(255 * x)));
const prob = (x) => byte(Math.sqrt(x ?? 0));

// Two candidate neighbourhoods, up to three votes at each occurrence.
// If the whole-script pointer already points near the primary path,
// offer the classical path. This avoids spending all slots on duplicates.
export function secondCenter({ slow, fast, scout }) {
  return scout && Math.abs(slow.peak - scout.peak) > 1 ? scout.peak : fast.peak;
}

export function describe(h, late, dest, offset = 0) {
  const { slow, fast, graph: g, anchor, obs } = h;
  const size = slotSize(h);
  const other = secondCenter(h);
  const pathsToMeasure = h.scout ? [slow, fast, h.scout] : [slow, fast];
  const { n, first, last, paths, offset: start, end, state } = g;
  for (let s = 0; s < SLOTS; s++) {
    let k = offset + s * size;
    const i = slot(s, slow.peak, other, n);
    if (i < 0) {
      dest.fill(0, k, k + size);
      continue;
    }
    dest[k++] = 255;
    dest[k++] = byte(g.duration[i] / 75);
    dest[k++] = i === anchor ? 255 : 0;
    dest[k++] = i === n - 1 ? 255 : 0;
    for (const path of pathsToMeasure) {
      const d = i - path.peak;
      dest[k++] = prob(path.mass[i]);
      dest[k++] = prob(path.mass[i - 1]);
      dest[k++] = prob(path.mass[i + 1]);
      dest[k++] = prob(path.gap[i]);
      dest[k++] = prob(path.exit[i] * 3);
      dest[k++] = prob(path.exit[i - 1] * 3);
      dest[k++] = byte(1 + 0.0625 * Math.log(path.mass[i] + 1e-9));
      dest[k++] = byte(0.5 + 0.125 * d);
      dest[k++] = d === 0 ? 255 : 0;
      dest[k++] = Math.abs(d) <= 2 ? byte(path.lock) : 0;
      dest[k++] = d === 0 ? byte(path.progress) : 0;
      dest[k++] = d === 0 ? byte(path.age / g.duration[i]) : 0;
    }
    const j = paths[i],
      a = start[j],
      b = end[j];
    const u = (state[Math.min(a + 2, b - 1)] + 1) >> 1;
    const v = (state[Math.max(a, b - 3)] + 1) >> 1;
    const mid = (state[a + ((b - a) >> 1)] + 1) >> 1;
    for (const ph of [last[i - 1], first[i], u, mid, v, last[i], first[i + 1]]) {
      dest[k++] = prob(late[ph]);
      dest[k++] = prob(obs.phone[ph]);
      dest[k++] = prob(obs.now[ph]);
      dest[k++] = prob(obs.forecast[ph]);
    }
    if (h.edge) {
      const scores = h.edge(i);
      for (let j = 0; j < scores.length; j++) dest[k++] = prob(scores[j]);
    }
    if (k !== offset + (s + 1) * size) throw Error('Occurrence feature layout');
  }
  return dest;
}

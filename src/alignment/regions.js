import { Filter, lattice } from './filter.js';
import { scan } from './coarse.js';

function history(forms, { depth = 86, budget = 3, penalty = 10, trust = 19, width = 6 }) {
  const past = [];
  let latest = null;
  function remember(slow, fast, obs) {
    if (latest) {
      latest.slow = slow.gain;
      latest.fast = fast.gain;
      past.push(latest);
      if (past.length > depth) past.shift();
    }
    latest =
      obs.hold < 0.996
        ? {
            weight: obs.weight.slice(),
            hold: obs.hold,
            blank: obs.blank,
            norm: obs.norm,
            drift: obs.drift,
            remaining: obs.remaining?.slice(),
          }
        : null;
  }
  function verify(pos) {
    const a = Math.max(0, pos - width),
      b = Math.min(forms.length, pos + 4);
    const graph = lattice(forms.slice(a, b));
    const test = new Filter(graph, 0, { restart: 0.00001, omit: 0.01 });
    test.gap.fill(0.42 / graph.n);
    test.flow.fill(0.58 / test.flow.length);
    let slow = 0,
      fast = 0;
    for (const obs of past) {
      test.step(obs);
      slow += test.gain - obs.slow;
      fast += test.gain - obs.fast;
    }
    return { a, b, slow, fast, test, center: pos };
  }
  function inject(path, segment, margin) {
    if (margin < -11) return;
    const { a, b, test } = segment;
    const gain = Math.exp(Math.min(4, margin));
    const off = path.graph.offset[path.graph.paths[a]];
    for (let i = a; i < b; i++) path.gap[i] += gain * test.gap[i - a];
    for (let i = 0; i < test.flow.length; i++) path.flow[off + i] += gain * test.flow[i];
  }
  const check = (fresh, slow, fast) => {
    if (past.length < 10 || !fresh.length) return;
    const matches = fresh.slice(0, budget).map(verify);
    for (const row of matches) {
      if (Math.abs(row.test.peak + row.a - row.center) > width) continue;
      inject(fast, row, row.fast - penalty);
      inject(slow, row, row.slow - trust);
    }
  };
  return { remember, check };
}

export function regions(
  forms,
  { cluster = 5, wing = 7, near = 30, period = 5, radius = 4, restore, coarse },
) {
  const n = forms.length;
  const scanner = scan(forms, coarse);
  const trace = history(forms, restore);
  const enabled = new Uint8Array(n);
  let islands = [],
    priorList = [],
    t = 0;
  function restrict(slow, fast, obs) {
    t++;
    if (obs.hold < 0.996) trace.remember(slow, fast, obs);
    const current = scanner(obs);
    const tick = (t - 1) % period === 0;
    if (!tick && !current) return;
    const offers = current ?? [];
    // Each offer must keep receiving acoustic support to remain active.
    for (const r of islands) r.strength *= 0.81;
    for (const { pos, score } of offers) {
      const quality = Math.min(8, Math.max(0.15, score - 3.6));
      let track = islands.find((x) => Math.abs(x.pos - pos) <= radius);
      if (!track) {
        track = { pos, strength: 0, birth: t };
        islands.push(track);
      }
      track.pos = pos;
      track.strength += quality;
      track.seen = t;
    }
    islands = islands
      .filter((r) => r.strength > 0.05 && t - r.seen < 125)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, cluster);
    const fresh = islands.filter((r) => !enabled[r.pos] && r.seen === t).map((r) => r.pos);
    const active = [];
    for (const j of priorList) enabled[j] = 0;
    function add(center, left, right) {
      const end = Math.min(n, center + right + 1);
      for (let j = Math.max(0, center - left); j < end; j++) {
        if (!enabled[j]) {
          enabled[j] = 1;
          active.push(j);
        }
      }
    }
    add(slow.peak, near, near);
    add(fast.peak, wing, wing);
    if (restrict.focus != null) add(restrict.focus, 16, 16);
    if (restrict.guide != null) add(restrict.guide, wing, wing);
    for (const r of islands) add(r.pos, wing, wing);
    active.sort((a, b) => a - b);
    slow.restrict(active, enabled);
    fast.restrict(active, enabled);
    priorList = active;
    if (obs.hold < 0.996) trace.check(fresh, slow, fast);
  }
  return restrict;
}

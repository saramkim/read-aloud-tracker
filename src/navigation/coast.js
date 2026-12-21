// A time-based stability check, separate from the neural search. The
// reference position spans several short hops. Abrupt proposals contesting
// the active region must pass a higher threshold than a clean reacquisition.
export function coast(
  anchor,
  {
    span = 7,
    close = 7,
    long = 7,
    against = 18,
    minimum = 5,
    stale = 120,
    outside = 0.12,
    credible = 0.36,
    near = 8,
    quick = 0.28,
    cold = 6,
    skip = 0.26,
    retreat = 0,
  } = {},
) {
  const recent = new Int32Array(span).fill(anchor);
  let t = 0,
    point = -1,
    force = 0,
    match = 0,
    miss = 0,
    votes = 0;
  return (x, ids, y, held, best, dark) => {
    if (Math.abs(held - recent[(t + span - 1) % span]) > 2) recent.fill(held);
    const old = recent[t];
    recent[t] = held;
    t = (t + 1) % span;
    const w = ids[best],
      d = w - held,
      drift = Math.max(w - old, d);
    const directional = (d > 0 && drift >= 2) || (d < 0 && retreat > 0);
    if (!directional) {
      point = -1;
      force = match = miss = votes = 0;
      return true;
    }
    const wide = d < 0 || drift >= 3;
    const adjacent = point === w || (point === w - 1 && point >= 0);
    if (!adjacent) {
      force = match = miss = votes = 0;
    }
    const z = 21 + 5 * best;
    const risk = wide ? y[z + 2] : y[z + 3];
    const away = y[4] + y[5];
    const agrees = (a) => Math.abs(a - w) < 2;
    const opposition = (a) => Math.abs(a - old) <= 1 && Math.abs(a - w) > 1;
    const on = Number(agrees(x[0])) + Number(agrees(x[6])) + Number(agrees(x[7]));
    const off = Number(opposition(x[0])) + Number(opposition(x[6])) + Number(opposition(x[7]));
    const claimed = x[3] === w;
    const evidence =
      y[best] + 0.5 * y[z + 4] + 0.16 * on + 0.32 * Number(claimed) - 0.48 - risk - 0.44 * away;
    const strong = on >= 2 && claimed;
    force = Math.max(0, force * 0.982 + evidence);
    match = strong ? match + 1 : Math.max(0, match - 0.85);
    votes = on >= 2 ? votes + 1 : Math.max(0, votes - 0.56);
    miss = off ? Math.min(1, miss + 0.25) : miss * 0.9;
    point = w;
    const released = Math.min(1, Math.max(0, (dark - stale) / 80));
    const bonus = drift > near && strong && risk < 0.025 ? quick : 1;
    let ok;
    if (!wide) {
      const high = y[z + 1] > skip && y[best] < 0.9;
      ok = force >= close * (1 - 0.6 * released) && (!high || match > close * 1.6);
    } else {
      const base = (d < 0 ? retreat : long) * bonus + against * miss;
      const floor = base * (1 - 0.7 * released);
      const enough = votes >= minimum * bonus || match >= cold * bonus;
      const clear = risk < outside || force > base * 2;
      ok = force >= floor && enough && clear && (claimed || y[best] > credible);
    }
    return ok;
  };
}

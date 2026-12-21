// A global path can recognize a long move before the original display
// settles. Count corroboration at the proposed destination, including
// contiguous words, while discounting common or still-ambiguous phrases.
export function patterns(words, width = 4) {
  const seen = new Map(),
    alias = new Uint8Array(words.length);
  for (let j = 0; j <= words.length - width; j++) {
    const key = words.slice(j, j + width).join(' ');
    const k = seen.get(key);
    if (k !== undefined && k + width <= j) {
      alias.fill(1, j, j + width);
      alias.fill(1, k, k + width);
    }
    if (k === undefined) seen.set(key, j);
  }
  return alias;
}

export function arrival(
  words,
  {
    edge = 9,
    run = 4,
    width = 4,
    repeat = 4,
    allow = 0.12,
    proof = 0.28,
    pre = 0.44,
    both = 1,
    trust = 0.74,
    bare = 14,
    ago = 60,
    healthy = 0,
    decay = 0.992,
    initial = 1,
    history = 0,
  },
) {
  const alias = patterns(words, width);
  let quality = initial,
    activity = 0;
  let point = -1,
    t = 0,
    progress = 0,
    rank = 0,
    other = 0,
    active = 0;
  return (x, ids, y, held) => {
    const g = x[7],
      far = g - held;
    if (healthy) {
      const k = ids.indexOf(held);
      const close = Math.abs(x[0] - held) < 2 && Math.abs(g - held) < 2;
      const strong = k >= 0 && y[k] + 0.5 * y[k * 5 + 25] > 0.7;
      const established = Number(close && x[3] >= 0 && strong);
      if (x[105] < 0.95) quality = decay * quality + (1 - decay) * established;
      activity = established ? activity + 1 : activity;
      if (quality < healthy && activity >= history) {
        point = -1;
        t = progress = rank = other = active = 0;
        return -1;
      }
    }
    if (Math.abs(far) < edge) {
      point = -1;
      t = progress = rank = other = active = 0;
      return -1;
    }
    if (g !== point && g !== point + 1) t = progress = rank = other = active = 0;
    if (g === point + 1 && rank > 3) progress++;
    if (g !== point) rank = 0;
    point = g;
    rank++;
    const matches = (k) => Number(Math.abs(k - g) < 2);
    const allies = matches(x[0]) + matches(x[6]);
    if (x[105] < 0.9 && x[134] > -0.19) {
      t++;
      other += allies;
      if (allies) active++;
    }
    const j = ids.indexOf(g);
    const extra = alias[g] ? repeat : 1;
    const ready = t >= run * extra && other >= both * run * extra;
    if (!ready && !(t >= bare * extra && progress && active >= 3 && x[134] > 0.2)) return -1;
    if (j < 0) return -1;
    const support = y[j] + 0.38 * y[25 + j * 5];
    const observed = x[3] === g;
    if (y[23 + 5 * j] > allow || support < (observed ? proof : pre)) return -1;
    if (!allies && support < trust && t < ago) return -1;
    return g;
  };
}

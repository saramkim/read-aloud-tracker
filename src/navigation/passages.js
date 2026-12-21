// Find overlapping copies by their displacement in the text. A candidate
// remains available for several words across a spelling change. Very common
// phrases have a hard fan-out cap. All matching is on known text only.
export const CAP = 8,
  ROW = 5,
  SPACE = (1 + CAP) * ROW;

export function overlaps(words, width = 4, reach = 7) {
  const n = words.length,
    offsets = Array(n),
    seen = new Map();
  let any = false;
  function add(i, j) {
    const d = j - i;
    if (Math.abs(d) < width) return;
    const end = Math.min(n, n - d, i + width + reach);
    for (let k = Math.max(0, -d, i - reach); k < end; k++) {
      const row = (offsets[k] ??= []);
      if (row.length < CAP && !row.includes(d)) {
        row.push(d);
        any = true;
      }
    }
  }
  // A ubiquitous refrain can exhaust the cap on both sides of the
  // first distinguishing word. Ignore keys for which all other copies
  // could never fit. The underlying whole-script search remains active.
  const keys = [],
    counts = new Map();
  for (let i = 0; i <= n - width; i++) {
    const k = words.slice(i, i + width).join(' ');
    keys.push(k);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (counts.get(k) < 2 || counts.get(k) > CAP + 1) continue;
    let indices = seen.get(k);
    if (!indices) seen.set(k, (indices = []));
    for (const j of indices) {
      add(i, j);
      add(j, i);
    }
    if (indices.length < CAP) indices.push(i);
  }
  return any ? offsets : null;
}

// Counterfactual acoustic evidence at far-apart occurrences, including a
// local pronunciation scorer that does not depend on the winning path.
export function comparisons(words, copies = overlaps(words)) {
  if (!copies) return null;
  const values = new Float32Array(SPACE);
  return ({ scout, edge }) => {
    const g = scout.peak,
      alternatives = copies[g];
    if (!alternatives) return null;
    const p = scout.mass;
    function compare(j, k) {
      const a = edge(j);
      values[k] = j;
      values[k + 1] = Math.log(1e-10 + p[j] + 0.3 * ((p[j + 1] ?? 0) + (p[j - 1] ?? 0)));
      values[k + 2] = Math.log(0.001 + a[14] + 0.33 * (a[13] + a[15]));
      values[k + 3] = Math.log(0.001 + a[17]);
      values[k + 4] = Math.log(0.001 + a[2] + a[8] + a[20]);
    }
    values.fill(0);
    compare(g, 0);
    let k = ROW;
    for (const d of alternatives) {
      compare(g + d, k);
      k += ROW;
    }
    if (k < SPACE) values[k] = -1;
    return values;
  };
}

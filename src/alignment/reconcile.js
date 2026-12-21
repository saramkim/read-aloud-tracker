// Two decoders only know the locations they proposed. The residual
// "elsewhere" class is different for every proposal set. Compare on a
// common partition of the script before redistributing any probability.

function occurrenceIndex(word, a, b) {
  const first = word - a + 1,
    second = word - b + 1;
  return first >= 0 && first < 4 ? first : second >= 0 && second < 4 ? 4 + second : -1;
}

export function reconcile({ weight, protect = 0.64, window }) {
  const out = new Float32Array(88);
  const map = new Int32Array(8),
    cell = new Float64Array(11);
  const pool = (x, y, w) => (1 - w) * x + w * y;
  return (a, b, p, c, d, q) => {
    if (p.length !== 88 || q.length !== 88) throw Error('Complete occurrence clocks required');
    for (let i = 0; i < 8; i++) {
      const word = (i < 4 ? a : b) + (i % 4) - 1;
      map[i] = occurrenceIndex(word, a, b) === i ? occurrenceIndex(word, c, d) : -1;
    }
    // A confident reader who hears the quieter voice should not be vetoed
    // just because the other decoder could not track that person at all.
    const trouble = Math.min(1, Math.abs(q[19] + q[20] - p[19] - p[20]));
    const rate = weight * (1 - protect * trouble);
    for (let offset = 0; offset < 88; offset += 11) {
      let first = 0,
        second = 0;
      for (let i = 0; i < 8; i++)
        if (map[i] >= 0) {
          first += p[offset + i];
          second += q[offset + map[i]];
        }
      const overlap = Math.min(first, second);
      const w = window ? rate * Math.max(0, Math.min(1, 2 * overlap - 0.35)) : rate;
      let norm = 0;
      for (let i = 0; i < 8; i++)
        if (map[i] >= 0) {
          const x = p[offset + i],
            y = q[offset + map[i]];
          cell[i] = pool(x, y, w);
          norm += cell[i];
        }
      // Both posteriors induce a mass on the complement of their
      // intersection. Preserve the conditional distribution there from p.
      const x = Math.max(0, 1 - first - p[offset + 9] - p[offset + 10]);
      const y = Math.max(0, 1 - second - q[offset + 9] - q[offset + 10]);
      cell[8] = pool(x, y, w);
      cell[9] = pool(p[offset + 9], q[offset + 9], w);
      cell[10] = pool(p[offset + 10], q[offset + 10], w);
      norm += cell[8] + cell[9] + cell[10];
      if (!(norm > 1e-12)) {
        for (let i = 0; i < 11; i++) out[offset + i] = p[offset + i];
        continue;
      }
      const factor = 1 / norm;
      let unshared = 0;
      for (let i = 0; i < 8; i++) if (map[i] < 0) unshared += p[offset + i];
      const scale = (cell[8] * factor) / Math.max(1e-20, unshared + p[offset + 8]);
      for (let i = 0; i < 8; i++)
        out[offset + i] = map[i] >= 0 ? cell[i] * factor : p[offset + i] * scale;
      out[offset + 8] = Math.max(0, cell[8] * factor - unshared * scale);
      for (let i = 9; i <= 10; i++) out[offset + i] = cell[i] * factor;
    }
    return out;
  };
}

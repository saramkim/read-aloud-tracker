// Condition on the word that would *actually* appear on screen.
// No text, future packet, time since the start, reference or position
// appears in this representation.
export function coordinates() {
  let before,
    age = 0;
  const values = [];
  const clip = (x) => Math.round(120 * Math.min(1, Math.max(-1, x)));
  return ({ breath, p, center, gap, display, outside }, base) => {
    const k = base == null ? 9 : base - center + 3;
    age = before === base ? age + 1 : 1;
    values.length = 0;
    values.push(
      ...breath,
      p[42],
      p[43],
      gap,
      outside,
      +Number.isInteger(display),
      base == null ? 1 : (base - center) / 4,
      base != null && before != null ? (base - before) / 2 : 0,
      Math.min(age, 30) / 30,
      Math.min(age, 7) / 7,
    );
    before = base;
    for (let j = k - 1; j <= k + 1; j++) {
      for (let i = 0; i < 6; i++) values.push(j < 0 || j >= 7 ? 0 : p[6 * j + i]);
    }
    for (let h = 44; h < 164; h += 20) {
      for (let i = h; i <= h + 10; i += 10) {
        for (let j = k - 1; j <= k; j++) values.push(j < 0 || j >= 7 ? 0 : p[i + j + 1]);
        values.push(p[i + 9]);
      }
    }
    if (values.length !== 76) throw Error('Unexpected pause field count ' + values.length);
    return Int8Array.from(values, clip);
  };
}

// Separate entering and leaving a correction. Once normal highlighting
// resumes, the same displayed word cannot cause another round trip.
export function pauseModel(network, settings = {}) {
  const sense = coordinates(),
    score = network(),
    x = new Float32Array(76);
  const { start = 0.78, keep = 0.42, on = 3, off = 1, confirm = 2, minimum = 6, release = 1 } = settings;
  let prior,
    age = 0,
    active = false,
    fired = false,
    run = 0,
    low = 0;
  return (record, w) => {
    const raw = sense(record, w);
    for (let k = 0; k < raw.length; k++) x[k] = raw[k] / 120;
    const p = score(x);
    age++;
    if (w !== prior) {
      prior = w;
      age = 1;
      active = fired = false;
      run = low = 0;
    }
    if (w == null || w === 0) return w;
    if (!fired) {
      run = p[on] >= start ? run + 1 : 0;
      if (age >= minimum && run >= confirm) fired = active = true;
    } else if (active) {
      low = p[off] < keep ? low + 1 : 0;
      if (low >= release) active = false;
    }
    return active ? w - 1 : w;
  };
}

// Integrate contradictory evidence even on ticks that do not change the
// highlight. Near forward skips can be noise or genuine rapid progress.
// A coherent new phrase and a lone high posterior receive different costs.
export function bearing({
  level = 0.5,
  scale = 1,
  rate = 0.009,
  start = 0.55,
  tax = 0,
  ahead = 30,
  back = 0,
  remote = 6,
  edge = 12,
  short = 16,
  boost = 17,
  minimum = 0,
  close = 0,
  burst = 0,
  decay = 0.983,
  dilute = 0,
  light = 0,
  slack = 0,
  fade = 170,
  steady = 0.9,
  low = 0.12,
  response = null,
} = {}) {
  let quality = start,
    charge = 0,
    coverage = 0,
    point = -1,
    last = -1,
    tenure = 0,
    age = 0;
  // Estimate how legible the sound itself is over a few seconds.
  // Text-matching confidence alone conflates a book change with poor audio.
  let legibility = 0.47,
    stress = 0;
  function update(x, ids, y, held) {
    const center = x[3] >= 0 ? x[3] : ids[0];
    const sig = (w) => Number(Math.abs(w - center) < 2);
    const count = sig(x[0]) + sig(x[6]) + sig(x[7]);
    const z = ids.indexOf(center);
    const weak = y[4] + y[5];
    const good = count >= 2 && z >= 0 && x[3] === center && y[z] + 0.5 * y[25 + 5 * z] > 0.67;
    if (x[105] < 0.9) {
      quality += rate * (Number(good) - quality);
    }
    let weight = Math.min(1, Math.max(0, (level - quality) * scale));
    if (response) {
      const { target = 0.4, range = 0.12, memory = 0.005, base = 0.35 } = response;
      legibility += memory * (x[107] - legibility);
      stress = Math.min(1, Math.max(0, (target - legibility) / range));
      weight += stress * (1 - weight) * base;
    }
    const speaks = x[105] < steady;
    if (center === held || Math.abs(center - point) > 1) {
      charge = coverage = tenure = 0;
      last = -1;
    }
    if (center === point + 1 && tenure > 5 && last !== point) {
      if (coverage > 3) charge += boost;
      last = point;
      tenure = 0;
      coverage = 0;
    }
    point = center;
    tenure++;
    age++;
    if (speaks && center !== held && z >= 0) {
      const reliability = y[z] + 0.43 * y[25 + z * 5] - 1.6 * y[23 + z * 5] - 0.66 * weak;
      const credit = reliability + 0.18 * count + 0.17 * Number(center === x[3]) - 0.63;
      charge = Math.max(0, charge * decay + credit);
      if (credit > 0.28) coverage++;
    }
    return weight;
  }
  function approve(w, held, x, ids, y, dark, weight) {
    const d = w - held,
      n = Math.abs(d);
    if (w < 0 || (d >= -1 && d < 2)) return true;
    const j = ids.indexOf(w);
    if (j < 0) return false;
    const far = n >= edge;
    const burden = far ? remote : d < 0 ? back : d === 2 ? close : ahead;
    const quiet = Math.min(1, Math.max(0, (dark - fade) / 80));
    const cold = age < short && far ? burst : 0;
    const ease = response && d > 0 && !far ? stress * response.catchUp : 0;
    const cost = (cold + burden * (minimum + weight * (1 - minimum))) * (1 - 0.8 * quiet) * (1 - ease);
    const strong = y[23 + 5 * j] < low && x[3] === w && x[134] > 0.4;
    return (Math.abs(point - w) <= 1 ? charge : 0) >= cost * (strong ? 1 - slack : 1);
  }
  return {
    update,
    approve,
    tax,
    dilute,
    light,
    get relief() {
      return response ? stress * response.release : 0;
    },
  };
}

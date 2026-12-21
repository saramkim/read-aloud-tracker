// Matched null model. The same acoustic evidence can also be explained by a
// phone loop with no text. Measure the added predictive value of word order.
const bound = (x, max = 1) => Math.max(-max, Math.min(x, max));
const logit = (p) => bound(Math.log((p + 0.0001) / (1.0001 - Math.min(1, p))) / 8);

function phoneLoop(prior) {
  const p = new Float64Array(79);
  for (let i = 1; i < 40; i++) p[2 * i - 1] = prior[i] / 0.85;
  let gap = 0;
  return ({ weight, blank, hold, norm }) => {
    if (hold >= 0.996) return 0;
    const still = 0.83 * hold * blank,
      advance = 1 - hold;
    let total = gap * blank,
      flow = 0;
    for (let i = 1; i < 40; i++) {
      const k = 2 * i;
      const a = p[k - 1] * advance * weight[k - 1],
        b = p[k] * advance * weight[k];
      const left = p[k - 1] * still,
        right = p[k] * still;
      p[k - 1] = left + 0.69 * a;
      p[k] = right + 0.69 * b + 0.31 * a;
      total += a + b + left + right;
      flow += 0.31 * b;
    }
    const q = 0.02 + 0.38 * advance;
    const inject = (0.88 * flow + q * gap * blank) / 0.85;
    gap = (0.12 * flow + (1 - q) * gap * blank) / total;
    for (let i = 1; i < 40; i++) {
      p[2 * i - 1] = (p[2 * i - 1] + inject * prior[i]) / total;
      p[2 * i] /= total;
    }
    return Math.log(total / norm);
  };
}

class History {
  last = -1;
  count = 0;
  chain = 0;
  quality = 0;
  speed = 1;
  depth = 0;
  lastAge = 0;
  same = 0;
  step(path, obs, base) {
    const w = path.peak;
    if (w !== this.last) {
      this.same = this.last === w - 1 ? this.same + 1 : 0;
      if (this.same && this.count > 4) {
        const rate = this.count / path.graph.duration[this.last];
        this.speed += 0.1 * (bound(rate, 2) - this.speed);
      }
      this.chain = this.same ? this.chain + this.count : 0;
      this.lastAge = this.count;
      this.last = w;
      this.count = 0;
    }
    if (obs.hold < 0.996) {
      this.count++;
      this.quality += 0.035 * (bound(path.gain - base, 2) - this.quality);
      this.depth = path.lock > 0.8 ? Math.min(60, this.depth + 1) : Math.max(0, this.depth - 2);
    }
  }
}

function describe(out, ch, h, obs, base) {
  const i = ch.peak;
  const { graph: g, progress: p, age, run, origin, exit, gap, mass } = ch;
  const d = g.duration[i],
    u = bound(age / d / 2);
  const end = (1 - p) * d;
  out.push(
    ch.lock,
    logit(ch.lock),
    ch.occupied ?? 0,
    ch.progress,
    bound(age / 24),
    bound(run / 80),
    bound((i - origin) / 5),
    bound(ch.gain / 3),
    bound(ch.log),
    bound(ch.quality),
    ch.boundary,
    bound(d / 50),
    u,
    bound(end / 12),
    bound((d - age) / 16),
    bound((g.duration[i + 1] ?? 0) / 50),
    bound((g.duration[i - 1] ?? 0) / 50),
    bound(ch.gain - base),
    h.quality,
    h.speed / 2,
    bound(h.chain / 70),
    bound(h.same / 5),
    bound(h.lastAge / 32),
    h.depth / 60,
  );
  for (let j = i - 1; j <= i + 1; j++) {
    const first = g.first[j],
      last = g.last[j];
    out.push(
      mass[j] ?? 0,
      gap[j] ?? 0,
      bound(4 * (exit[j] ?? 0)),
      obs.now[first] ?? 0,
      obs.forecast[first] ?? 0,
      obs.now[last] ?? 0,
      obs.phone[first] ?? 0,
      obs.phone[last] ?? 0,
    );
  }
  // Evaluate how well the latest short-horizon forecasts agree with the
  // entire local phone phase distribution, including alternate pronunciations.
  let now = 0,
    ahead = 0,
    lead = 0,
    weight = 0;
  for (let j = g.paths[i]; j < g.paths[i + 1]; j++) {
    for (let k = g.offset[j]; k < g.end[j]; k++) {
      const p = ch.flow[k],
        a = (g.state[k] + 1) >> 1;
      const next = k + 2 < g.end[j] ? (g.state[k + 2] + 1) >> 1 : (g.first[i + 1] ?? 0);
      now += p * obs.now[a];
      ahead += p * obs.now[next];
      lead += p * obs.forecast[next];
      weight += p;
    }
  }
  out.push(now / (weight + 0.01), ahead / (weight + 0.01), lead / (weight + 0.01));
}

export function attributes(prior, options = {}) {
  const nullModel = phoneLoop(prior);
  const slowHist = new History(),
    fastHist = new History();
  const whole = options.scout ? new History() : null;
  const short = [],
    long = [];
  let power = -8,
    delta = 0,
    velocity = 0,
    voicing = 0,
    energy = 0,
    last = -8,
    peak = -8;
  let age = 0;
  return ({ slow, fast, obs, graph, ratio, diff, anchor, mixAge, scout }) => {
    const base = nullModel(obs);
    slowHist.step(slow, obs, base);
    fastHist.step(fast, obs, base);
    const a = slow.peak,
      b = fast.peak;
    const log = Math.log(obs.rms + 0.00001);
    power += 0.05 * (log - power);
    peak = Math.max(peak - 0.009, log);
    delta += 0.075 * (Math.abs(log - power) - delta);
    velocity += 0.1 * (Math.abs(log - last) - velocity);
    voicing += 0.08 * (Number(obs.voiced) - voicing);
    energy += 0.02 * (obs.entropy - energy);
    age++;
    const trace = [
      obs.peak,
      obs.entropy / 4,
      obs.sil,
      obs.now[0],
      obs.progress[0],
      bound(base),
      bound(slow.gain - base),
      bound(fast.gain - base),
      slow.lock,
      fast.lock,
      Number(a === b),
      Number(Math.abs(a - b) < 2),
      slow.occupied ?? 0,
      fast.occupied ?? 0,
      bound(log - power),
      bound(log - last),
      bound((log - peak) / 4),
      slow.boundary,
    ];
    last = log;
    const x = [];
    for (let k = 0; k < trace.length; k++) {
      const v = trace[k];
      short[k] = (short[k] ?? 0) * 0.83 + 0.17 * v;
      long[k] = (long[k] ?? 0) * 0.974 + 0.026 * v;
      x.push(v, short[k], long[k]);
    }
    x.push(
      ...obs.progress,
      obs.forecast[0],
      bound((log + 4) / 5),
      bound((power + 4) / 5),
      bound(delta / 2),
      bound(velocity),
      voicing,
      energy / 4,
      bound(obs.quiet / 15),
      bound(obs.active / 50),
      bound(age / 120),
      bound((a - anchor) / 5),
      Number(a === anchor),
      Number(b === anchor),
      Number(a === graph.n - 1),
      Number(b === graph.n - 1),
      bound(mixAge / 40),
      bound(ratio / 8),
      bound(diff / 32),
      bound((a - b) / 4),
      slow.mass[b],
      fast.mass[a],
      bound((graph.n - a) / 5),
    );
    describe(x, slow, slowHist, obs, base);
    describe(x, fast, fastHist, obs, base);
    if (whole) {
      whole.step(scout, obs, base);
      describe(x, scout, whole, obs, base);
      const c = scout.peak;
      x.push(
        scout.mass[a],
        scout.mass[b],
        slow.mass[c],
        fast.mass[c],
        bound((a - c) / 4),
        bound((b - c) / 4),
        bound(slow.gain - scout.gain),
        bound(fast.gain - scout.gain),
      );
    }
    return x;
  };
}

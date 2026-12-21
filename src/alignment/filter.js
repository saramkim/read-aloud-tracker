// Posterior filtering over pronunciations. Each phone has two ordered phases.
// All current positions compete on one clock. Speech may pause inside a word.
import { phones } from '../audio/acoustic.js';

const EPS = 1e-20;
const clip = (x, hi = 1) => Math.max(-hi, Math.min(hi, x));
const vowel = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' '));

export function lattice(forms, alternates = true) {
  // Two small passes keep a long text out of growing JS arrays and
  // avoid copying the entire pronunciation lattice to a second buffer.
  const n = forms.length;
  let k = 0,
    size = 0;
  for (const variants of forms) {
    const count = alternates ? variants.length : 1;
    k += count;
    for (let j = 0; j < count; j++) size += 2 * variants[j].length;
  }
  const paths = new Int32Array(n + 1),
    end = new Int32Array(k),
    offset = new Int32Array(k);
  const share = new Float32Array(k),
    state = new Uint8Array(size),
    word = new Int32Array(size);
  const leave = new Float32Array(size),
    duration = new Float64Array(n);
  const first = new Uint8Array(n),
    last = new Uint8Array(n);
  let path = 0,
    at = 0;
  for (let i = 0; i < n; i++) {
    paths[i] = path;
    const variants = forms[i],
      count = alternates ? variants.length : 1;
    first[i] = variants[0][0];
    last[i] = variants[0].at(-1);
    let expected = 0;
    for (let j = 0; j < count; j++) {
      const pron = variants[j];
      offset[path] = at;
      share[path] = count === 1 ? 1 : j === 0 ? 0.64 : 0.36 / (count - 1);
      for (const p of pron) {
        const name = phones[p];
        const d =
          name === 'AH' ? 5.9 : vowel.has(name) ? 9.1 : name === 'S' || name === 'SH' ? 8.1 : 5.8;
        if (j === 0) expected += d;
        word[at] = word[at + 1] = i;
        state[at] = 2 * p - 1;
        state[at + 1] = 2 * p;
        leave[at] = leave[at + 1] = 2 / d;
        at += 2;
      }
      end[path++] = at;
    }
    duration[i] = expected;
  }
  paths[n] = path;
  return { n, paths, end, offset, share, state, leave, word, duration, first, last };
}

// The network is discriminative. Convert to softened likelihood ratios. A
// phase mistake is cheaper than a phoneme mistake; silence can freeze a path.
export function observation(prior, { temperature = 0.63, floor = 0.08, phase = 0.6 } = {}) {
  const weight = new Float64Array(79),
    phone = new Float32Array(40);
  let wet = 0,
    active = 0,
    quiet = 0;
  function step(frame) {
    const { state, now, progress, rms } = frame;
    const sil = state[0];
    let peak = 0,
      entropy = 0,
      total = 0,
      drift = 0;
    for (let j = 1; j < 40; j++) {
      const k = 2 * j,
        a = state[k - 1],
        b = state[k],
        p = a + b;
      phone[j] = p;
      drift += Math.sqrt(p * now[j]);
      peak = Math.max(peak, p);
      entropy -= p * Math.log(p + EPS);
      const inv = 1 / Math.max(0.005, prior[j]);
      weight[k - 1] = (floor + (p + phase * (a - b)) * inv) ** temperature;
      weight[k] = (floor + (p + phase * (b - a)) * inv) ** temperature;
      total += 0.5 * prior[j] * (weight[k - 1] + weight[k]);
    }
    const blank = (floor + sil / 0.15) ** temperature;
    const hold = rms < 0.00008 ? 1 : Math.min(0.997, sil ** 1.4);
    wet += 0.05 * (entropy - wet);
    const voiced = rms >= 0.00008 && now[0] < 0.63;
    if (voiced) {
      active++;
      quiet = 0;
    } else quiet++;
    return {
      weight,
      phone,
      now,
      late: frame.late,
      progress,
      blank,
      hold,
      peak,
      entropy,
      wet,
      voiced,
      quiet,
      active,
      drift: 1 - drift - Math.sqrt(now[0] * state[0]),
      remaining: frame.remaining,
      norm: Math.max(0.05, total + 0.15 * blank),
      sil,
      forecast: frame.forecast,
      rms,
    };
  }
  return step;
}

export class Filter {
  constructor(
    graph,
    anchor,
    { restart = 1e-12, omit = 0.0025, repeat = 0.02, tempo = 1, memory = 0, sync = 0 } = {},
  ) {
    this.graph = graph;
    this.restart = restart;
    this.omit = omit;
    this.repeat = repeat;
    this.tempo = tempo;
    this.sync = sync;
    this.motion = 0.22;
    this.memory = memory;
    if (memory) {
      this.bookmark = new Float64Array(graph.n);
      this.bookmark[anchor] = 1;
    }
    const { n, state } = graph;
    this.gap = new Float64Array(n);
    this.gap[anchor] = 1;
    this.flow = new Float64Array(state.length);
    this.mass = new Float64Array(n);
    this.exit = new Float64Array(n);
    this.peak = anchor;
    this.age = 0;
    this.run = 0;
    this.origin = anchor;
    this.gain = 0;
    this.lock = 0;
    this.log = 0;
    this.quality = 0;
    this.recent = 0;
    this.boundary = 0;
    this.progress = 0;
    this.active = null;
  }

  // A sorted set of disjoint text ranges. States which leave the set must
  // disappear completely, even if the same passage is proposed again later.
  restrict(indices, enabled) {
    if (this.memory) throw Error('Dense memory cannot be used with a sparse path');
    const { paths, offset, end } = this.graph;
    if (this.active)
      for (const i of this.active) {
        if (enabled[i]) continue;
        this.flow.fill(0, offset[paths[i]], end[paths[i + 1] - 1]);
        this.gap[i] = this.mass[i] = this.exit[i] = 0;
      }
    this.active = indices;
  }

  step(obs) {
    const { weight, blank, hold, norm } = obs;
    if (hold >= 0.996) return;
    const { n, paths, share, offset, end, state, leave } = this.graph;
    const { flow, gap, mass, exit } = this;
    let tempo = this.tempo;
    if (this.sync) {
      this.motion += 0.04 * (obs.drift - this.motion);
      const delta = obs.remaining
        ? 4 * (obs.remaining[1] + 0.5 * obs.remaining[2]) - 0.68
        : 2.1 * (obs.drift - 0.19);
      tempo *= Math.max(0.36, Math.min(1.96, 1 + this.sync * (delta + 0.8 * (this.motion - 0.2))));
    }
    let total = 0,
      spoken = 0,
      best = -1,
      peak = 0,
      boundary = 0;
    // A silence-like patch can keep lexical hypotheses alive but cannot
    // propel them forward. The gap states park mass before word entry.
    const still = 0.83 * hold * blank;
    const advance = 1 - hold;
    const active = this.active,
      count = active?.length ?? n;
    for (let z = 0; z < count; z++) {
      const i = active ? active[z] : z;
      let sum = 0,
        finish = 0;
      const b = gap[i] * blank;
      gap[i] = b;
      for (let j = paths[i]; j < paths[i + 1]; j++) {
        let arrive = 0;
        for (let k = offset[j]; k < end[j]; k++) {
          const prev = flow[k];
          const amount = prev * weight[state[k]] * advance;
          const next = amount * leave[k] * tempo;
          const held = prev * still;
          flow[k] = amount - next + held + arrive;
          arrive = next;
          sum += amount + held;
        }
        finish += arrive;
      }
      exit[i] = finish;
      mass[i] = sum;
      if (sum > peak) {
        peak = sum;
        best = i;
      }
      total += b + sum;
      spoken += sum;
      boundary += finish;
    }
    if (!(total > 1e-100)) throw Error('No paths');
    const inv = 1 / total;
    const { restart, repeat, omit } = this;
    const gapExit = 0.38 * advance + 0.02;
    const mix = restart * advance;
    const recall = this.memory * advance;
    const seed = mix / count,
      retained = (1 - mix - recall) * inv;
    if (!active) for (let k = 0; k < flow.length; k++) flow[k] *= retained;
    // Consume raw predecessor exits before overwriting them with posteriors.
    for (let z = count - 1; z >= 0; z--) {
      const i = active ? active[z] : z;
      const more = active ? active[z + 1] === i + 1 : i < n - 1;
      const before = active ? active[z - 1] === i - 1 : i > 0;
      const skip = active ? active[z - 2] === i - 2 : i > 1;
      const entering =
        exit[i] * (more ? repeat : 1) +
        (before ? exit[i - 1] * (1 - repeat - (more ? omit : 0)) : 0) +
        (skip ? exit[i - 2] * omit : 0);
      let start = (gap[i] * gapExit + 0.65 * entering) * retained + seed;
      if (recall) {
        const p = this.bookmark;
        start +=
          recall *
          (0.37 * p[i] +
            0.48 * (p[i - 1] ?? 0) +
            0.15 * (p[i + 1] ?? 0) +
            (i === 0 ? 0.15 * p[0] : 0) +
            (i === n - 1 ? 0.48 * p[n - 1] : 0));
      }
      gap[i] = (gap[i] * (1 - gapExit) + 0.35 * entering) * retained;
      mass[i] *= inv;
      exit[i] *= inv;
      for (let j = paths[i]; j < paths[i + 1]; j++) {
        if (active) for (let k = offset[j]; k < end[j]; k++) flow[k] *= retained;
        flow[offset[j]] += start * share[j];
      }
    }
    this.gain = Math.log(total / norm);
    this.boundary = boundary * inv;
    this.occupied = spoken * inv;
    this.log += 0.075 * (this.gain - this.log);
    this.quality += 0.02 * (this.gain - this.quality);
    this.recent += 0.12 * (this.occupied - this.recent);
    this.lock = peak / (spoken + EPS);
    if (best < 0 || spoken * inv < 0.01) return;
    if (recall && this.lock > 0.54 && obs.voiced && this.log > -0.08) {
      const strength = 0.016;
      for (let i = 0; i < n; i++) this.bookmark[i] *= 1 - strength;
      this.bookmark[best] += strength;
    }
    if (best !== this.peak && best !== this.peak + 1) {
      this.origin = best;
      this.run = 0;
    }
    this.run++;
    this.age = best === this.peak ? this.age + 1 : 1;
    this.peak = best;
    let position = 0,
      denom = 0;
    for (let j = paths[best]; j < paths[best + 1]; j++) {
      const length = end[j] - offset[j];
      for (let k = offset[j]; k < end[j]; k++) {
        position += (flow[k] * (k - offset[j] + 0.5)) / length;
        denom += flow[k];
      }
    }
    this.progress = position / (denom + EPS);
  }

  blend(other, rate) {
    if (this.active) {
      const { paths, offset, end } = this.graph;
      for (const i of this.active) {
        this.gap[i] += rate * (other.gap[i] - this.gap[i]);
        for (let j = offset[paths[i]]; j < end[paths[i + 1] - 1]; j++)
          this.flow[j] += rate * (other.flow[j] - this.flow[j]);
      }
      return;
    }
    for (const field of ['gap', 'flow']) {
      const x = this[field],
        y = other[field];
      for (let i = 0; i < x.length; i++) x[i] += rate * (y[i] - x[i]);
    }
  }
}

export function align(forms, anchor, prior, options, restrict, prepared) {
  const graph = (prepared.lattice ??= lattice(forms, options.alternates));
  const slow = new Filter(graph, anchor, { restart: 1e-24, ...options.slow });
  const fast = new Filter(graph, anchor, { restart: 1e-5, omit: 0.01, ...options.fast });
  const observe = observation(prior, options);
  let ratio = 0,
    diff = 0,
    age = 0,
    mixAge = 500;
  return (frame) => {
    const obs = observe(frame);
    restrict(slow, fast, obs);
    slow.step(obs);
    fast.step(obs);
    const distance = fast.peak - slow.peak;
    const apart = Math.abs(distance) > 1;
    if (obs.hold < 0.996) {
      ratio = clip(0.966 * ratio + fast.gain - slow.gain, 20);
      diff = apart ? Math.min(diff + 1, 100) : Math.max(0, diff - 3);
      age++;
      mixAge++;
      if (apart && diff >= 6 && fast.run >= 8 && fast.lock > 0.65 && ratio > 3) {
        // An alternative has to explain fresh frames to get any of the
        // incumbent mass. Never relabel already emitted frames.
        slow.blend(fast, 1e-3);
        mixAge = 0;
        ratio = 0;
      }
    }
    return { slow, fast, obs, graph, age, ratio, diff, mixAge, anchor };
  };
}

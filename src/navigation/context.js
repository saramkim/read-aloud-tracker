// Features can only read the current acoustic filter and its decoded
// word. They cannot inspect counts, labels, cut times, or future samples.
export const WIDTH = 72;
const clamp = (x, a = -1, b = 1) => Math.min(b, Math.max(a, x));
const strength = (p) => clamp(0.145 * Math.log(Math.max(1e-8, p)));
const conf = (p) => clamp(0.145 * Math.log((p + 0.0001) / Math.max(0.0001, 1.0001 - p)));

export function features({ anchor, words }) {
  const n = words.length;
  let previous = anchor,
    last = anchor,
    since = 0,
    stable = 0,
    age = 0;
  const x = new Float32Array(WIDTH);
  return (h, t, y) => {
    const { obs, slow, fast, scout } = h;
    const held = y.display ?? last;
    if (y.display !== null) last = y.display;
    const d = held - previous;
    previous = held;
    age = y.display === null ? age + 1 : 0;
    stable = d ? 0 : stable + 1;
    since = y.state === 'reading' ? 0 : since + 1;
    let at = 0;
    x[at++] = Number(y.display !== null);
    x[at++] = Number(y.state === 'reading');
    x[at++] = Number(y.evidence);
    x[at++] = clamp(d);
    x[at++] = clamp(Math.abs(d) / 4);
    x[at++] = clamp(since / 28);
    x[at++] = clamp(stable / 48);
    x[at++] = clamp(age / 30);
    x[at++] = obs.sil;
    x[at++] = obs.hold;
    x[at++] = obs.entropy / 4;
    x[at++] = obs.peak;
    x[at++] = clamp(obs.quiet / 20);
    x[at++] = clamp(Math.log(obs.rms + 0.00001) / 8);
    x[at++] = obs.now[0];
    x[at++] = obs.progress[0];
    for (const path of [slow, fast, scout]) {
      const sum = (path.mass[held - 1] ?? 0) + path.mass[held] + (path.mass[held + 1] ?? 0);
      const offset = path.peak - held;
      x[at++] = clamp(offset / 4);
      x[at++] = Number(Math.abs(offset) > 2);
      x[at++] = conf(path.lock);
      x[at++] = conf(path.mass[held]);
      x[at++] = conf(sum);
      x[at++] = clamp(path.gain / 3);
      x[at++] = clamp(path.log);
      x[at++] = clamp(path.quality);
      x[at++] = path.progress;
      x[at++] = clamp(path.age / 25);
    }
    const s = scout.probe;
    x[at++] = clamp((s?.similarity ?? 0) / 6);
    x[at++] = clamp((s?.response ?? 0) / 5);
    x[at++] = clamp((s?.strength ?? 0) / 8);
    x[at++] = strength(s?.arrival ?? 0);
    x[at++] = clamp((s?.surprise ?? 0) / 20);
    x[at++] = clamp(h.diff / 16);
    // "Wrong context" versus a word which is merely early or late.
    // All three calls reuse the edge projections.
    for (const w of [held - 1, held, held + 1]) {
      if (w < 0 || w >= n) {
        x.fill(-1, at, at + 6);
        at += 6;
        continue;
      }
      const q = h.edge(w);
      x[at++] = conf(q[12 + 5]);
      x[at++] = conf(q[12 + 2]);
      x[at++] = conf(q[2]);
      x[at++] = conf(q[24 + 2]);
      x[at++] = conf(q[12] + q[13]);
      x[at++] = conf(q[15] + q[16]);
    }
    x[at++] = clamp(t / 1800);
    x[at++] = clamp((n - 1 - held) / 4);
    if (at !== WIDTH) throw Error('Unexpected feature size');
    return x;
  };
}

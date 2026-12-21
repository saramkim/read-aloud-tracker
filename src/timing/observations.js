import { spellingKey } from '../text/tokenize.js';
import { acoustics } from '../audio/envelope.js';

const clamp = (v, n = 1) => Math.min(n, Math.max(-n, v));
const root = (v) => Math.sqrt(Math.max(0, v));
const logit = (p) => clamp(Math.log((0.001 + p) / (1.001 - p)) / 6);

// All coordinates are relative to a moving acoustic hypothesis. In particular
// the decoder never sees a chapter, word index, signal duration or clock.
export function observer(source, anchor, words) {
  const audio = acoustics();
  const length = words.map((w) => Math.min(1, spellingKey(w).length / 10));
  const punct = words.map((w, i) => +/[.,!?;:]/.test(source.slice(w.end, words[i + 1]?.start)));
  let prev = anchor,
    age = 0,
    pace = 0.13,
    clarity = 0.5;
  return (e, x, pcm) => {
    const top = x.slots.reduce((a, b) => (a[1] > b[1] ? a : b));
    const center = top[0] >= 0 ? top[0] : prev;
    const dist = (i) => (i == null || i < 0 ? 1 : clamp((i - center) / 5));
    const delta = center - prev;
    age = delta === 0 ? age + 1 : 0;
    if (delta >= 0 && delta < 3) pace += 0.018 * (delta - pace);
    clarity += 0.02 * (x.clarity - clarity);
    const data = [
      x.gap,
      logit(x.gap),
      x.voice,
      x.clarity,
      root(x.outside),
      clamp(x.quiet / 20),
      +e.evidence,
      +(e.display == null),
      clamp(age / 14),
      clamp(age / 4),
      pace * 4,
      clarity,
      ...[prev, e.display, x.fast, x.position, x.raw, ...x.peaks].map(dist),
    ];
    for (let j = center - 2; j <= center + 2; j++) {
      const s = x.slots.find((a) => a[0] === j && j >= 0);
      data.push(length[j] ?? 0, punct[j] ?? 0, Number(!!s));
      for (let k = 1; k <= 5; k++) data.push(s ? logit(s[k]) : 0);
    }
    data.push(...audio(pcm));
    prev = center;
    return { center, data };
  };
}

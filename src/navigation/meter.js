import { spellingKey } from '../text/tokenize.js';
// Online calibration of the reader's pace, conditioned on word length.
// Only the shadow cursor updates the clock. A silent pause or a relocation
// cannot be misinterpreted as an extraordinarily slow word.
import { phones } from '../audio/acoustic.js';

const byte = (v) => Math.round(255 * Math.max(0, Math.min(1, v)));
const signed = (v) => byte(0.5 + 0.5 * v);
const vowel = phones.map((p) => 'AEIOU'.includes(p[0]));
const stop = phones.map((p) => ['P', 'T', 'K', 'D', 'G', 'B', 'CH', 'JH'].includes(p));
export const EXTRA = 48;

export function meter(context, table, { clock = true, lexical = true } = {}) {
  const { words, forms, anchor } = context;
  const n = words.length;
  const time = new Float32Array(n);
  const traits = new Uint8Array(n * 8);
  for (let j = 0; j < n; j++) {
    const p = forms[j][0];
    const key = spellingKey(words[j]);
    const info = Object.hasOwn(table.terms, key)
      ? table.terms[key]
      : [87 + 53 * p.length, 114, 1000 * table.rate, 1000 * table.rate, 0];
    const [ms, sd, left, right, count] = info;
    time[j] = ms / 10;
    const q = j * 8;
    traits[q] = byte(ms / 700);
    traits[q + 1] = byte(sd / 240);
    traits[q + 2] = byte(Math.sqrt(left / 600));
    traits[q + 3] = byte(Math.sqrt(right / 600));
    traits[q + 4] = byte(Math.log(count + 1) / 10);
    traits[q + 5] = byte(p.length / 10);
    traits[q + 6] = vowel[p[0]] ? 255 : stop[p[0]] ? 0 : 128;
    traits[q + 7] = vowel[p.at(-1)] ? 255 : stop[p.at(-1)] ? 0 : 128;
  }
  const codes = new Uint8Array(n * 32);
  for (let j = 0; j < n; j++) {
    const lo = Math.max(0, j - 2),
      hi = Math.min(n, j + 2);
    codes.set(traits.subarray(lo * 8, hi * 8), j * 32 + 8 * (lo - j + 2));
  }
  let held = anchor,
    pace = 1,
    rhythm = 1,
    mad = 0.35,
    age = 0,
    span = 0,
    factor = 1;
  let quiet = 0,
    followingPause = 0,
    blank = 0,
    missed = 0,
    good = 0;
  const out = new Uint8Array(4 * EXTRA);
  return (x, ids) => {
    const marked = x[3];
    age++;
    followingPause *= 0.9;
    if (marked >= 0 && held !== marked) {
      const elapsed = age - blank;
      const ratio = elapsed / time[held];
      const regular = marked === held + 1 && quiet < 8 && elapsed > 4 && elapsed < 90;
      if (regular) {
        const drift = Math.min(0.6, Math.max(-0.6, ratio - pace));
        pace += drift * (good < 6 ? 0.18 : 0.056);
        mad += 0.1 * (Math.abs(drift) - mad);
        rhythm += 0.23 * Math.min(0.9, Math.max(-0.9, ratio - rhythm));
        good++;
      } else {
        rhythm = pace;
        followingPause = 1;
      }
      span = elapsed;
      factor = ratio;
      held = marked;
      age = missed = quiet = 0;
    }
    if (marked < 0) {
      blank++;
      missed++;
    } else blank = 0;
    if (x[104] > 0.62) quiet++;
    for (let k = 0; k < 4; k++) {
      const w = ids[k];
      let j = EXTRA * k;
      if (w < 0) {
        out.fill(0, j, j + EXTRA);
        continue;
      }
      if (lexical) out.set(codes.subarray(32 * w, 32 * w + 32), j);
      else out.fill(128, j, j + 32);
      j += 32;
      if (!clock) {
        out.fill(128, j, j + 16);
        continue;
      }
      const period = pace * time[held];
      const d = w - held;
      const onset = d === 0 ? 0 : d === -1 ? -span : d === 1 ? period : d > 0 ? 2 * period : -2 * span;
      out[j++] = byte(pace / 2);
      out[j++] = byte(rhythm / 2);
      out[j++] = byte(mad);
      out[j++] = byte(factor / 2);
      out[j++] = byte(followingPause);
      out[j++] = byte(quiet / 24);
      out[j++] = byte(missed / 34);
      out[j++] = byte(good / 24);
      out[j++] = byte(age / (period * 2));
      out[j++] = byte((age - quiet) / (period * 2));
      out[j++] = signed((age - period) / 22);
      out[j++] = signed((age - onset) / 14);
      out[j++] = signed((age - onset) / 40);
      out[j++] = signed((age - onset - time[w] * pace) / 22);
      out[j++] = signed((age - onset - time[w] * rhythm) / 22);
      out[j++] = signed((age - quiet - onset) / 22);
    }
    return out;
  };
}

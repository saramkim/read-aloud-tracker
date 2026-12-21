import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const read = (name, sha) => {
  const file = readFileSync(new URL('../sample/' + name, import.meta.url));
  assert.equal(createHash('sha256').update(file).digest('hex'), sha, 'Unexpected fixture ' + name);
  return file;
};
export const text = read(
  'shasta.txt',
  '82d055e647391083236f0f27f1d33623e4464a2ed07f94173a981547da0a441b',
)
  .toString()
  .trim();
const bytes = read('shasta.wav', 'dda16e625ceceb58a02ff8e2a9deb901cec698c23b4b6b213c1d86d57409e8ca');
export const speech = new Int16Array(bytes.buffer, bytes.byteOffset + 44, (bytes.byteLength - 44) / 2);
const clips = JSON.parse(
  read('intervals.json', 'ccd1fe4f6d35a45f4424a75ebad5a3b8900e3c5835cf1cfe1750b584d072c39e'),
);
assert.equal(clips.at(-1).end, speech.length);

export function assemble(name, sequence, clips, speech) {
  let at = 0,
    previous,
    fromAt;
  const chunks = [],
    words = [],
    moves = [];
  for (const clip of sequence) {
    if (clip instanceof Int16Array) {
      chunks.push(clip);
      at += clip.length;
      continue;
    }
    const { first, start, end, times } = clips[clip];
    chunks.push(speech.subarray(start, end));
    if (previous !== undefined && (first !== previous + 1 || fromAt !== at)) {
      moves.push({ fromAt, at, from: previous, to: first });
    }
    times.forEach(([a, b], i) =>
      words.push({ index: first + i, start: a - start + at, end: b - start + at }),
    );
    at += end - start;
    fromAt = at;
    previous = first + times.length - 1;
  }
  const pcm = new Int16Array(at);
  let pos = 0;
  for (const chunk of chunks) {
    pcm.set(chunk, pos);
    pos += chunk.length;
  }
  return { name, pcm, words, moves };
}

export function cases(useCTC = false) {
  const reference = useCTC ? clips.map((clip) => ({ ...clip, times: clip.ctc })) : clips;
  const make = (name, sequence) => assemble(name, sequence, reference, speech);
  const clean = make('original', [0, 1, 2]);
  const noise = make('noise', [0, 1, 2]);
  let state = 17;
  for (let i = 0; i < noise.pcm.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const value = noise.pcm[i] + Math.round((state / 2 ** 32 - 0.5) * 2400);
    noise.pcm[i] = Math.min(32767, Math.max(-32768, value));
  }
  return [
    clean,
    noise,
    make('pause', [0, new Int16Array(32000), 1]),
    make('skip', [0, 2]),
    make('reread', [0, 1, 0]),
  ];
}

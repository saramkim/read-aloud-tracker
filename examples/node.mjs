import { createReadStream, existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { loadTracker } from 'read-aloud-tracker';

// Run with a UTF-8 text file and raw mono PCM16 (16 kHz, little endian).
// In a source checkout, no arguments plays through the public test fixture.
const [transcript, audio] = process.argv.slice(2);
const sample = new URL('../sample/shasta.wav', import.meta.url);
if ((!audio && !existsSync(sample)) || Boolean(transcript) !== Boolean(audio)) {
  console.error('Usage: node examples/node.mjs passage.txt recording.s16le');
  process.exit(1);
}
const text = await readFile(transcript ?? new URL('../sample/shasta.txt', import.meta.url), 'utf8');
const tracker = await loadTracker();
const session = tracker.createSession(text);
// Only the bundled WAV has a known 44-byte header. Normal files must be
// decoded before use. Even-sized reads keep PCM16 samples intact.
const stream = createReadStream(audio ?? sample, { start: audio ? 0 : 44, highWaterMark: 2048 });
let previous = null;
for await (const chunk of stream) {
  if (chunk.length % 2) throw new RangeError('Truncated PCM16 sample');
  const pcm = new Int16Array(chunk.buffer, chunk.byteOffset, chunk.length / 2);
  for (const { index, timeMs } of session.push(pcm)) {
    if (index !== null && index !== previous) console.log(timeMs, index, session.words[index].text);
    previous = index;
  }
}

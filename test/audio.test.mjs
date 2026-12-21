import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../dist/assets/pcm.worklet.js', import.meta.url), 'utf8');
function collect(sampleRate, signal) {
  let Processor;
  const frames = [];
  runInNewContext(code, {
    sampleRate,
    AudioWorkletProcessor: class {
      port = {
        postMessage(samples, transfer) {
          frames.push(structuredClone(samples, { transfer }));
        },
      };
    },
    registerProcessor(name, value) {
      assert.equal(name, 'read-aloud-tracker-pcm');
      Processor = value;
    },
  });
  const tap = new Processor();
  assert.ok(tap.process([]));
  for (let i = 0; i < signal.length; i += 128) tap.process([[signal.subarray(i, i + 128)]]);
  for (const frame of frames) assert.ok(frame instanceof Int16Array && frame.length === 320);
  return frames;
}

test('hardware rates keep a sample-accurate clock and constant levels', () => {
  for (const hz of [8000, 16000, 22050, 44100, 48000, 96000]) {
    const frames = collect(hz, new Float32Array(hz).fill(0.5));
    assert.equal(frames.length, 50, hz.toString());
    assert.ok(frames.slice(1).every((frame) => frame.every((v) => v === 16384)));
  }
});
test('native rate clips samples, never wraps a loud signal', () => {
  const input = new Float32Array(320);
  input.set([1, 1.3, -1, -2, 0, 0.5]);
  assert.deepEqual([...collect(16000, input)[0].slice(0, 6)], [32767, 32767, -32768, -32768, 0, 16384]);
});
test('downsampling keeps speech and attenuates out-of-band tones', () => {
  function rms(hz) {
    const audio = Float32Array.from(
      { length: 4800 },
      (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * i) / 48000),
    );
    const frame = collect(48000, audio).at(-1);
    return Math.sqrt(frame.reduce((s, v) => s + v * v, 0) / frame.length);
  }
  assert.ok(rms(1000) > 11000);
  assert.ok(rms(13500) < 100);
});

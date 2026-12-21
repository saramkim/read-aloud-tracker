import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { loadTracker, tokenize, isMicrophoneSupported, createMicrophone } from 'read-aloud-tracker';
import { cases, text, speech } from '../bench/cases.mjs';
import { score } from '../bench/score.mjs';

const tracker = await loadTracker();

test('spelling and UTF-16 ranges survive layout and punctuation', () => {
  const original = "💬 “Don’t”\r\nre-enter Cafe\u0301. rock'n'roll\t42! 👓";
  const words = tokenize(original);
  assert.deepEqual(
    words.map((w) => w.text),
    ['Don’t', 're', 'enter', 'Cafe\u0301', "rock'n'roll", '42'],
  );
  assert.deepEqual(words[0], { text: 'Don’t', start: 4, end: 9 });
  for (const w of words) assert.equal(original.slice(w.start, w.end), w.text);
  assert.deepEqual(tracker.createSession(original).words, words);
  assert.throws(() => {
    words[0].start = 9;
  }, TypeError);
  assert.deepEqual(tokenize('… " " 🐿️'), []);
  assert.equal(tokenize('\u0302A’\u0302b')[0].text, 'A’\u0302b');
  assert.throws(() => tokenize(null), TypeError);
  assert.equal(tokenize("a'".repeat(20000) + 'a').length, 1);
});

test('no audio, no fabricated reading evidence', () => {
  for (const value of ['I', 'constructor 12 McQuade’s Zoë', 'the the the']) {
    const s = tracker.createSession(value);
    const trace = s.push(new Int16Array(16000));
    assert.ok(trace.every((e) => e.evidenceTimeMs === null && e.position === null && e.index === null));
    assert.equal(trace.at(-1).state, 'silent');
  }
});

test('arbitrary chunks, borrowed audio and independent readers give the same result', () => {
  const data = speech.subarray(0, 80000);
  const a = tracker.createSession(text),
    b = tracker.createSession(text);
  const expected = tracker.createSession(text).push(data);
  const frames = [];
  const buf = new Int16Array(1413);
  for (let i = 0; i < data.length; ) {
    const size = Math.min((i % 1413) + 1, data.length - i);
    buf.set(data.subarray(i, i + size));
    const out = a.push(buf.subarray(0, size));
    buf.fill(0); // immediately reuse the caller's buffer
    frames.push(...out);
    b.push(buf.subarray(0, 320));
    i += size;
  }
  assert.deepEqual(frames, expected);
  assert.deepEqual(a.push(new Int16Array()), []);
});

test('seek clears the partial packet, clock, pending viewport and previous inference', () => {
  const a = tracker.createSession(text);
  a.push(speech.subarray(0, 21900));
  a.setViewport(60, 85);
  a.seek(19);
  const b = tracker.createSession(text, { start: 19 });
  const next = speech.subarray(104000, 132800);
  assert.deepEqual(a.push(next), b.push(next));
  assert.deepEqual(a.push(new Int16Array(319)), []);
  const [step] = a.push(Int16Array.of(1));
  assert.equal(step.timeMs, 1820);
  assert.equal(step.interim, true);
});

test('viewport hints between packets take effect only at the next complete decision', () => {
  const a = tracker.createSession(text),
    b = tracker.createSession(text);
  const x = a.push(speech.subarray(0, 337));
  a.setViewport(40, 75);
  x.push(...a.push(speech.subarray(337, 640)));
  assert.deepEqual(x, b.push(speech.subarray(0, 640)));
  b.setViewport(40, 75);
  for (const s of [a, b]) {
    const step = s.push(speech.subarray(640, 960))[0];
    assert.equal(step.interim, true);
    assert.equal(step.evidenceTimeMs, null);
  }
  assert.deepEqual(a.push(speech.subarray(960, 10560)), b.push(speech.subarray(960, 10560)));
  a.setViewport(null);
});

test('real speech has bounded suggestions, fresh evidence and useful alignment', () => {
  const session = tracker.createSession(text);
  const trace = session.push(speech);
  assert.equal(trace.length, 1597);
  for (const [i, e] of trace.entries()) {
    assert.equal(e.timeMs, (i + 1) * 20);
    assert.equal(e.interim, i % 2 === 0);
    for (const value of [e.index, e.position])
      assert.ok(
        value === null || (Number.isInteger(value) && value >= 0 && value < session.words.length),
      );
    if (e.interim) {
      assert.equal(e.evidenceTimeMs, null);
      assert.equal(e.position, trace[i - 1]?.position ?? null);
      assert.equal(e.state, trace[i - 1]?.state ?? 'uncertain');
    }
  }
  const support = trace.filter((e) => e.evidenceTimeMs !== null);
  assert.ok(support.some((e) => e.evidenceTimeMs === e.timeMs));
  assert.ok(support.some((e) => e.evidenceTimeMs < e.timeMs));
  assert.equal(new Set(support.map((e) => e.evidenceTimeMs)).size, support.length);
  for (const e of support) {
    assert.equal(e.state, 'reading');
    assert.notEqual(e.position, null);
    assert.ok([0, 10, 20, 30].includes(e.timeMs - e.evidenceTimeMs));
  }
  assert.equal(trace.at(-1).index, 86);
  checkReading(cases()[0], trace);
});

// Fixed public recordings and automatic boundaries, without a device or a
// wall clock. Review a changed result against the same audio before updating it.
const reference = {
  //         exact %  early  late2 %  wrong4 %  jumps  misses  recovery ms
  original: [91.92,    2,     0,       0,        0,     0,      []],
  noise:    [85.25,    2,     0,       0,        0,     1,      []],
  pause:    [92.34,    1,     0,       0,        0,     0,      [360]],
  skip:     [88.89,    1,     1.75,    1.75,     0,     1,      [770]],
  reread:   [91.16,    1,     0,       1.04,     0,     1,      [900]],
};

function checkReading(trial, trace) {
  const r = score(trial, trace);
  const percent = (time) => Math.round((10000 * time) / r.speech) / 100;
  assert.deepEqual(
    [percent(r.exact), r.early, percent(r.late), percent(r.far), r.jumps, r.misses, r.recoveries],
    reference[trial.name],
    trial.name,
  );
}

for (const trial of cases().slice(1)) {
  test('fixed recording with ' + trial.name, () => {
    const session = tracker.createSession(text);
    checkReading(trial, session.push(trial.pcm));
  });
}

test('invalid inputs fail before consuming state or starting capture', async () => {
  assert.throws(() => tracker.createSession('…'), RangeError);
  const huge = 'A'.repeat(25000);
  assert.throws(() => tracker.createSession(huge), /512/);
  assert.throws(() => createMicrophone(huge, { onUpdate() {} }), /512/);
  assert.equal(tracker.createSession('a'.repeat(512)).words.length, 1);
  assert.throws(() => tracker.createSession('One.', { start: 1 }), RangeError);
  const session = tracker.createSession('Here we go!');
  for (const bad of [null, 0.1, -1, 3, NaN]) assert.throws(() => session.seek(bad), RangeError);
  for (const pair of [[2, 1], [-1, 1], [0, 3], [0], [null, 3]])
    assert.throws(() => session.setViewport(...pair), RangeError);
  for (const invalid of [new Float32Array(320), new Uint8Array(320), [1, 2], {}])
    assert.throws(() => session.push(invalid), TypeError);
  assert.equal(session.push(new Int16Array(320))[0].timeMs, 20);
  assert.equal(isMicrophoneSupported(), false);
  assert.throws(() => createMicrophone('Test'), TypeError);
  const mic = createMicrophone('Hello', { onUpdate() {} });
  await assert.rejects(mic.start(), /secure context/);
  assert.throws(() => mic.seek(0), /Start/);
  mic.stop();
  mic.stop();
});

test('model is verified and copied before use', async () => {
  const bytes = await readFile(new URL('../model/english.bin', import.meta.url));
  const loading = loadTracker({ model: bytes });
  bytes.fill(0);
  const copy = await loading;
  assert.equal(copy.createSession('Yes').words.length, 1);
  await assert.rejects(loadTracker({ model: bytes }), /checksum/);
  await assert.rejects(loadTracker({ model: bytes.subarray(0, 3) }), /checksum/);
});

test('browser loading captures mutable options before loading the inference code', async (t) => {
  const { loadTracker } = await import('../dist/index.js');
  const url = new URL('../model/english.bin', import.meta.url);
  const bytes = await readFile(url);
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (location) => {
    requests.push(String(location));
    return new Response(bytes);
  });

  const supplied = Uint8Array.from(bytes);
  const memory = loadTracker({ model: supplied });
  supplied.fill(0);
  await memory;
  for (const model of [new Int16Array(32), new Float32Array(5), {}, '', null]) {
    await assert.rejects(loadTracker({ model }), TypeError);
    assert.throws(() => createMicrophone('Reader', { onUpdate() {}, assets: model }), TypeError);
  }
  assert.deepEqual(requests, []);

  const address = url.href;
  const fromURL = loadTracker({ model: url });
  url.pathname = '/different.bin';
  await fromURL;
  assert.deepEqual(requests, [address]);
});

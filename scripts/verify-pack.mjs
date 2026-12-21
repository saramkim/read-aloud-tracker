import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const manifest = JSON.parse(readFileSync('package.json'));
const name = manifest.name;
const npm = (args, cwd) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
const result = JSON.parse(npm(['pack', '--json', '--ignore-scripts']));
const info = Array.isArray(result) ? result[0] : result[name];
const tar = resolve(info.filename);
assert.equal(info.version, manifest.version);
assert.equal(info.name, name);
const expected = [
  'LICENSE',
  'NOTICE',
  'README.md',
  'package.json',
  'licenses/AIR.txt',
  'licenses/Apache-2.0.txt',
  'licenses/CMUdict.txt',
  'licenses/CC-BY-4.0.txt',
  'licenses/CC-BY-SA-4.0.txt',
  'licenses/esbuild.txt',
  'docs/api.md',
  'docs/model.md',
  'docs/demo.jpg',
  'examples/browser.html',
  'examples/browser.js',
  'examples/microphone.ts',
  'examples/Reader.jsx',
  'examples/node.mjs',
  'dist/index.js',
  'dist/index.d.ts',
  'dist/node.js',
  'dist/inference.js',
  'dist/assets/english.bin',
  'dist/assets/tracker.worker.js',
  'dist/assets/pcm.worklet.js',
  'dist/shared.js',
];
assert.deepEqual(
  info.files.map((f) => f.path).sort(),
  expected.sort(),
  'Review any changes to shipped files',
);
assert.ok(!manifest.dependencies && !manifest.optionalDependencies && !manifest.peerDependencies);
assert.ok(!manifest.scripts.install && !manifest.scripts.postinstall && !manifest.scripts.preinstall);
const integrity = 'sha512-' + createHash('sha512').update(readFileSync(tar)).digest('base64');
assert.equal(info.integrity, integrity);

const tmp = mkdtempSync(join(tmpdir(), 'tracker-consumer-'));
try {
  writeFileSync(join(tmp, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  npm(['install', '--offline', '--ignore-scripts', '--no-fund', '--no-audit', tar], tmp);
  const root = join(tmp, 'node_modules', name);
  for (const file of expected) {
    assert.ok(
      readFileSync(join(root, file)).equals(readFileSync(file)),
      file + ' differs after installation',
    );
  }
  const tsc = resolve('node_modules/typescript/bin/tsc');
  copyFileSync('examples/microphone.ts', join(tmp, 'browser.ts'));
  writeFileSync(
    join(tmp, 'node.ts'),
    `
    import {loadTracker, type Session, type Word, type TrackingState} from '${name}';
    const tracker=await loadTracker();
    const session: Session=tracker.createSession("Follow this sentence");
    session.setViewport(1,2);
    session.setViewport(null);
    for(const event of session.push(new Int16Array(320))) {
      const state: TrackingState = event.state;
      const word: Word | null = event.index===null ? null : session.words[event.index];
      console.log(state,word);
    }
    // @ts-expect-error reject float samples
    session.push(new Float32Array(320));
    // @ts-expect-error callers cannot mutate the word list
    session.words.pop();
  `,
  );
  for (const [mode, entry] of [
    ['NodeNext', 'node.ts'],
    ['Preserve', 'browser.ts'],
  ]) {
    execFileSync(
      process.execPath,
      [tsc, '--ignoreConfig', '--noEmit', '--strict', '--target', 'ES2022', '--module', mode, entry],
      { cwd: tmp, stdio: 'inherit' },
    );
  }
  copyFileSync('sample/shasta.wav', join(tmp, 'audio.wav'));
  copyFileSync('sample/shasta.txt', join(tmp, 'text.txt'));
  writeFileSync(
    join(tmp, 'reader.mjs'),
    `
    import {readFileSync} from 'node:fs';
    import assert from 'node:assert/strict';
    import {loadTracker,tokenize,isMicrophoneSupported} from '${name}';
    const text=readFileSync('text.txt','utf8');
    assert.equal(tokenize(text).length,87);
    assert.equal(isMicrophoneSupported(),false);
    globalThis.fetch=()=>{throw Error('Unexpected network request')};
    const tracker=await loadTracker();
    const s=tracker.createSession(text);
    const buf=readFileSync('audio.wav');
    const events=s.push(new Int16Array(buf.buffer,buf.byteOffset+44,(buf.length-44)/2));
    assert.equal(events.length,1597);
    assert.equal(events.at(-1).index,86);
    assert.equal(s.words.at(-1).text,'silence');
    const path=new URL(import.meta.resolve('${name}/assets/english.bin'));
    const local=await loadTracker({model:path});
    assert.equal(local.createSession('Check').words.length,1);
  `,
  );
  execFileSync(process.execPath, ['reader.mjs'], { cwd: tmp, stdio: 'inherit' });
  writeFileSync(join(tmp, 'speech.s16le'), readFileSync(join(tmp, 'audio.wav')).subarray(44));
  const trace = execFileSync(
    process.execPath,
    [join(root, 'examples/node.mjs'), 'text.txt', 'speech.s16le'],
    { cwd: tmp, encoding: 'utf8' },
  );
  assert.match(trace, /\b86 silence\b/);
  console.log(
    JSON.stringify(
      {
        file: info.filename,
        files: expected.length,
        bytes: info.size,
        unpacked: info.unpackedSize,
        integrity,
      },
      null,
      2,
    ),
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

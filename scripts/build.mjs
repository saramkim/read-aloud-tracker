import { build } from 'esbuild';
import { mkdir, copyFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const model = await readFile('model/english.bin');
const format = JSON.parse(await readFile('model/format.json'));
if (createHash('sha256').update(model).digest('hex') !== format.sha256)
  throw new Error('Model integrity check failed');

await mkdir('dist/assets', { recursive: true });
await copyFile('model/english.bin', 'dist/assets/english.bin');
const options = {
  bundle: true,
  target: 'es2022',
  format: 'esm',
  charset: 'utf8',
  loader: { '.wasm': 'binary' },
  legalComments: 'inline',
};
await build({ ...options, entryPoints: ['src/node.js'], platform: 'node', outdir: 'dist' });
await build({
  ...options,
  entryPoints: { index: 'src/browser.js', inference: 'src/inference.js' },
  platform: 'browser',
  outdir: 'dist',
  splitting: true,
  chunkNames: 'shared',
});
await build({
  ...options,
  entryPoints: ['src/worker.js'],
  platform: 'browser',
  outfile: 'dist/assets/tracker.worker.js',
});
await copyFile('src/audio/worklet.js', 'dist/assets/pcm.worklet.js');
await copyFile('src/index.d.ts', 'dist/index.d.ts');

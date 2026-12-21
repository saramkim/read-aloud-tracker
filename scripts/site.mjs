import { pathToFileURL } from 'node:url';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Keep the browser demo self-contained even when hosted in a subdirectory.
// Never copy the checkout, development dependencies or arbitrary local files.
export const files = [
  'index.html',
  'demo/app.js',
  'demo/playback.js',
  'demo/sample-worker.js',
  'demo/style.css',
  'demo/mark.svg',
  'demo/shasta.svg',
  'demo/fonts/dm-sans.woff2',
  'demo/fonts/dm-sans-LICENSE.txt',
  'demo/fonts/source-serif-4.woff2',
  'demo/fonts/source-serif-4-LICENSE.txt',
  'sample/shasta.txt',
  'sample/shasta.wav',
  'sample/intervals.json',
  'dist/index.js',
  'dist/inference.js',
  'dist/shared.js',
  'dist/assets/english.bin',
  'dist/assets/pcm.worklet.js',
  'dist/assets/tracker.worker.js',
  'docs/api.md',
  'docs/model.md',
  'examples/Reader.jsx',
  'examples/browser.html',
  'examples/browser.js',
  'examples/microphone.ts',
  'NOTICE',
  'LICENSE',
  'licenses/AIR.txt',
  'licenses/Apache-2.0.txt',
  'licenses/CC-BY-4.0.txt',
  'licenses/CC-BY-SA-4.0.txt',
  'licenses/CMUdict.txt',
  'licenses/esbuild.txt',
];

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await import('./build.mjs');
  for (const file of files) {
    const target = join('site', file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(file, target);
  }
  console.log('Static demo built in site/');
}

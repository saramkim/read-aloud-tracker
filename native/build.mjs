import { execFileSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const directory = fileURLToPath(new URL('.', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'tracker-kernels-'));
const kernels = [
  ['predict', 'tiled', 'parameters bytes predict input output reset channels block'],
  ['global', 'global', 'advance heap scores table'],
  ['linear', 'dense', 'apply heap tile'],
];

try {
  for (const [source, name, exports] of kernels) {
    const output = join(out, name + '.wasm');
    execFileSync(
      process.env.PYTHON || 'python',
      [
        '-m',
        'ziglang',
        'cc',
        '-target',
        'wasm32-freestanding',
        '-O3',
        '-msimd128',
        '-ffp-contract=off',
        '-fno-strict-aliasing',
        '-nostdlib',
        '-Wl,--no-entry',
        '-Wl,--strip-all',
        ...exports.split(' ').map((symbol) => '-Wl,--export=' + symbol),
        '-o',
        output,
        source + '.c',
      ],
      { cwd: directory, stdio: 'inherit' },
    );
    const bytes = readFileSync(output);
    const hash = createHash('sha256').update(bytes).digest('hex');
    console.log(name, hash);
    const target = join(directory, name + '.wasm');
    if (process.argv.includes('--write')) copyFileSync(output, target);
    else if (!bytes.equals(readFileSync(target))) {
      throw Error('Binary differs from the checked-in kernel. Use ziglang 0.14.1.');
    }
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

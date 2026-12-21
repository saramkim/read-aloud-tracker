export { createMicrophone, isMicrophoneSupported } from './microphone.js';
import { readFile } from 'node:fs/promises';
import { loadModel } from './model/load.js';
export { tokenize } from './text/tokenize.js';

export async function loadTracker({ model } = {}) {
  if (model instanceof Uint8Array) return loadModel(Uint8Array.from(model));
  return loadModel(await readFile(model ?? new URL('./assets/english.bin', import.meta.url)));
}

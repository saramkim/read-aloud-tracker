import { assetURLs } from './assets.js';
export { tokenize } from './text/tokenize.js';
export { createMicrophone, isMicrophoneSupported } from './microphone.js';

export async function loadTracker({ model = assetURLs().model } = {}) {
  // Capture caller-owned inputs before the first await. A caller can reuse
  // its byte buffer or URL as soon as this function returns a promise.
  if (model instanceof Uint8Array) model = Uint8Array.from(model);
  else if (model instanceof URL) model = model.href;
  else if (typeof model !== 'string' || !model.trim())
    throw new TypeError('Expected model bytes or a URL');
  const { loadModel } = await import('./inference.js');
  return loadModel(model);
}

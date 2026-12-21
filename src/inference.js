import { loadModel as decode } from './model/load.js';

export async function loadModel(model) {
  if (model instanceof Uint8Array) return decode(model);
  const response = await fetch(model, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok)
    throw new Error('Read Aloud Tracker model request failed (HTTP ' + response.status + ')');
  return decode(new Uint8Array(await response.arrayBuffer()));
}

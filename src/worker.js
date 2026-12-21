import { loadModel } from './inference.js';

let session;
let revision;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'open') {
      const tracker = await loadModel(data.model);
      revision = 0;
      session = tracker.createSession(data.text, { start: data.start });
      self.postMessage({ type: 'ready', words: session.words.length });
    } else if (data.type === 'seek') {
      session.seek(data.index);
      revision = data.revision;
    } else if (data.type === 'viewport') {
      session.setViewport(data.first, data.last);
    } else if (data.type === 'pcm') {
      const [update] = session.push(data.samples);
      self.postMessage({ type: 'update', update, revision });
    }
  } catch (error) {
    self.postMessage({ type: 'error', message: error.message });
  }
};

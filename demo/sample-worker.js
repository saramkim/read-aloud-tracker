import { loadTracker } from '../dist/index.js';

let session;
self.onmessage = async ({ data }) => {
  try {
    if (data.text) {
      const tracker = await loadTracker();
      session = tracker.createSession(data.text);
      self.postMessage({ ready: true });
    } else if (data.start !== undefined) {
      session.seek(data.start);
    } else {
      const events = session.push(data.chunk);
      self.postMessage({ revision: data.revision, update: events.at(-1) });
    }
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};

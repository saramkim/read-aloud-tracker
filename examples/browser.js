// With a bundler, import from 'read-aloud-tracker' instead.
import { createMicrophone } from '../dist/index.js';

const output = document.querySelector('output');
const reading = document.querySelector('#reading');
const text = reading.textContent;
const mic = createMicrophone(text, {
  onUpdate({ index }) {
    if (index === previous) return;
    previous = index;
    const word = mic.words[index];
    if (!word) {
      reading.textContent = text;
      return;
    }
    const mark = document.createElement('mark');
    mark.textContent = word.text;
    reading.replaceChildren(text.slice(0, word.start), mark, text.slice(word.end));
  },
  onError: report,
});
let previous = null;
let run = 0;
function report(error) {
  output.textContent = error.message;
}
document.querySelector('#start').onclick = async () => {
  const request = ++run;
  output.textContent = 'Starting…';
  try {
    await mic.start();
    output.textContent = 'Listening';
  } catch (error) {
    if (request === run) report(error);
  }
};
document.querySelector('#stop').onclick = () => {
  run++;
  mic.stop();
  output.textContent = 'Stopped';
};

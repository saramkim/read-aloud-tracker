import { createMicrophone, isMicrophoneSupported, type Update } from 'read-aloud-tracker';

// Call once when mounting a reader. Call the returned function on unmount.
export function bindReader(text: string, output: HTMLElement, button: HTMLButtonElement) {
  let current: number | null = null;
  const report = (error: Error) => {
    output.textContent = error.message;
    current = null;
    button.textContent = 'Read aloud';
  };
  const mic = createMicrophone(text, {
    onUpdate({ index }: Update) {
      if (current === index) return;
      current = index;
      const word = index === null ? undefined : mic.words[index];
      if (!word) {
        output.textContent = text;
        return;
      }
      const highlight = document.createElement('mark');
      highlight.textContent = word.text;
      output.replaceChildren(text.slice(0, word.start), highlight, text.slice(word.end));
    },
    onError: report,
  });
  output.textContent = text;
  button.disabled = !isMicrophoneSupported();
  button.textContent = button.disabled ? 'Microphone unavailable' : 'Read aloud';
  let opening = false;
  let disposed = false;
  async function toggle() {
    if (opening || mic.listening) {
      opening = false;
      mic.stop();
      button.textContent = 'Read aloud';
      return;
    }
    opening = true;
    button.textContent = 'Cancel';
    try {
      await mic.start(current ?? 0);
      button.textContent = 'Stop';
    } catch (error) {
      if (opening && !disposed) report(error as Error);
    } finally {
      opening = false;
    }
  }
  button.addEventListener('click', toggle);
  return () => {
    disposed = true;
    button.removeEventListener('click', toggle);
    mic.stop();
  };
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createMicrophone } from 'read-aloud-tracker';

export default function Reader({ text }) {
  // A changed passage gets a new microphone and a fresh highlight.
  return <Passage key={text} text={text} />;
}

function Passage({ text }) {
  const micRef = useRef(null);
  const [word, highlight] = useState(null);
  const [button, label] = useState('Read aloud');
  const [error, report] = useState('');

  const stop = useCallback(() => {
    micRef.current?.stop();
    micRef.current = null;
    label('Read aloud');
    highlight(null);
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      micRef.current?.stop();
      micRef.current = null;
    };
  }, [stop]);

  async function toggle() {
    if (micRef.current) return stop();
    report('');
    let mic = null;
    function fail(error) {
      if (micRef.current !== mic) return;
      stop();
      report(error.message);
    }
    try {
      mic = createMicrophone(text, {
        onUpdate({ index }) {
          highlight(index === null ? null : mic.words[index]);
        },
        onError: fail,
      });
      micRef.current = mic;
      label('Cancel');
      await mic.start();
      if (micRef.current === mic) label('Stop');
    } catch (error) {
      fail(error);
    }
  }

  return (
    <section>
      <button type="button" onClick={toggle}>
        {button}
      </button>
      {error && <p role="alert">{error}</p>}
      <p>
        {word ? (
          <>
            {text.slice(0, word.start)}
            <mark>{word.text}</mark>
            {text.slice(word.end)}
          </>
        ) : (
          text
        )}
      </p>
    </section>
  );
}

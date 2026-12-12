// Renders soundscapes off the main thread so the app never stutters while a sound is prepared.
import { renderSoundscape } from './synth.js';

self.onmessage = ({ data }) => {
  const { id, kind, rate, seconds } = data;
  try {
    const [left, right] = renderSoundscape(kind, rate, seconds);
    self.postMessage({ id, left, right }, [left.buffer, right.buffer]);
  } catch (error) {
    self.postMessage({ id, error: String(error) });
  }
};

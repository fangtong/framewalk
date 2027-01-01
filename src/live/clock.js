// Audio devices report in blocks. Start on a real sample and wait for
// the device to advance before predicting the next pose. Until then
// repeating the first timestamp is normal, even for a local recording.
export function concertClock() {
  let sample, position, running;
  function advance(audio, delta) {
    const step = audio - sample;
    sample = audio;
    if (audio == null || position == null || delta <= 0 || delta > 0.085 || step < -0.003 || step > delta + 0.061) {
      running = false;
      position = audio;
      return position;
    }
    if (!running && step <= 0.0001) return position;
    running = true;

    // Follow the display refresh rate, gently correcting drift. Never let
    // a late block rewind a pose or let a stalled device lead by >24 ms.
    const prediction = position + delta;
    const error = audio - prediction;
    const amount = 1 - Math.exp(-delta / 0.156);
    const correction = Math.max(-delta * 0.076, Math.min(delta * 0.076, error * amount));
    const next = error > 0.061 ? audio : prediction + correction;
    position = Math.max(position, Math.min(next, audio + 0.024));
    return position;
  }
  // Only explicit seeks, loops or changes of recording reset the clock.
  advance.reset = () => {
    sample = position = undefined;
    running = false;
  };
  return advance;
}

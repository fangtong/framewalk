const pad = (n) => String(n).padStart(2, '0');

export function timestamp(t) {
  const ms = Math.round(t * 1000);
  return pad(Math.floor(ms / 60000)) + ':' + pad(Math.floor(ms / 1000) % 60) + '.' + String(ms % 1000).padStart(3, '0');
}

export function timecode(frame, fps) {
  return [Math.floor(frame / (fps * 60)), Math.floor(frame / fps) % 60, frame % fps].map(pad).join(':');
}

// Media elements can round a seek to the preceding audio sample.
export const indexAt = (items, t) => items.findLastIndex((item) => item.start <= t + 0.00003);

export function lineAt(lines, t) {
  const line = lines[indexAt(lines, t)];
  return line && t < line.end ? line : null;
}

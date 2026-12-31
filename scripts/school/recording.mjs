import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

export const music = '.sound/sky.mp3';
export function validateRecording() {
  const audio = readFileSync(music);
  assert.equal(
    createHash('sha256').update(audio).digest('hex'),
    'aabee3c3b9f328f32f6a903ce9fe6e6b799e3b05264fd2480de7166754c3a25d',
    '请使用分镜对应的完整录音。其他录音需重新核定字音和节奏标记。'
  );
  return audio;
}

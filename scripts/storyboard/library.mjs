import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { editions } from './edits.mjs';
import { readBoard, renderLibrary } from './render.mjs';

const dir = '分镜听审';
const index = join(dir, 'index.html');

export function availableEditions() {
  return Object.keys(editions).filter((id) => existsSync(join(dir, editions[id].stem + '-分镜.html')));
}

export async function publishLibrary() {
  const items = [];
  for (const id of availableEditions()) {
    const { stem, cover } = editions[id];
    const file = join(dir, stem + '-分镜.html');
    items.push({ ...readBoard(readFileSync(file, 'utf8')), id, cover });
  }
  assert(items.length, '还没有单曲听审页，请先生成分镜');
  mkdirSync(dir, { recursive: true });
  mkdirSync('.renders/storyboard', { recursive: true });
  const tmp = join('.renders/storyboard', 'index-' + process.pid + '.tmp');
  writeFileSync(tmp, await renderLibrary(items));
  renameSync(tmp, index);
  console.log(index, items.length + ' 个版本', items.reduce((n, item) => n + item.shots.length, 0) + ' 镜');
}

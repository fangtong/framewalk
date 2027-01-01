import { openFilm } from '../browser.mjs';
import { title } from '../../src/live/story.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const preview = process.env.PREVIEW === '1';
const portrait = process.env.PORTRAIT === '1';
const file = pathToFileURL(resolve((preview ? '.renders/' : '') + title + '.html')).href;
const { browser, page, errors } = await openFilm(
  portrait ? (preview ? 432 : 1008) : preview ? 1024 : 1920,
  2,
  false,
  file,
  'live'
);
await mkdir('.renders/live', { recursive: true });
try {
  const list = process.argv.slice(2);
  for (const [index, key] of (list.length ? list : ['bowl']).entries()) {
    const [set, seconds] = key.split(':');
    const data = await page.evaluate(
      (opts) => {
        window.cover(opts);
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.974).split(',')[1];
      },
      { set, portrait, at: seconds ? +seconds : undefined }
    );
    const dest = preview
      ? '.renders/live/' + (portrait ? 'port' : 'cover') + (index + 1) + '.jpg'
      : title + (portrait ? '-竖屏封面.jpg' : '-封面.jpg');
    await writeFile(dest, Buffer.from(data, 'base64'));
    console.log(dest, key);
  }
  if (errors.length) throw Error(errors.join(', '));
} finally {
  await browser.close();
}

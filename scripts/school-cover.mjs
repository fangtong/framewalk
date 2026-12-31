import { openCapture } from './browser.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sun } from '../src/school.js';
mkdirSync('.renders/sun', { recursive: true });
const width = Number(process.env.WIDTH || 1920);
const { page, browser, errors } = await openCapture('sun', width, 2);
try {
  const data = await page.evaluate(() => window.cover().toDataURL('image/jpeg', 0.965).split(',')[1]);
  if (errors.length) throw Error(errors.join('\n'));
  const file = width === 1920 ? sun.title + '-封面.jpg' : '.renders/sun/cover.jpg';
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(file);
} finally {
  await browser.close();
}

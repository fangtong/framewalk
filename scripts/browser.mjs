import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function openFilm(
  width = 1280,
  q = 2,
  auto = false,
  source = null,
  story = process.env.STORY || 'spring'
) {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.BROWSER || 'chrome',
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width, height: Math.round((width * 9) / 16) } });
    page.on('pageerror', (e) => {
      errors.push(String(e));
      console.error(e);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
        console.error(msg.text());
      } else if (msg.type() === 'warning' && !msg.text().includes('ReadPixels'))
        console.warn(msg.text().slice(0, 450));
    });
    const url = source
      ? new URL(source)
      : pathToFileURL(resolve(process.env.PREVIEW === '1' ? '.renders/index.html' : 'index.html'));
    if (!auto) url.search = 'capture=1&w=' + width + '&q=' + q + '&story=' + story;
    else if (typeof auto === 'string') url.search = auto;
    await page.goto(url.href);
    if (errors.length) throw Error(errors.join(' '));
    return { browser, page, errors };
  } catch (e) {
    await browser.close();
    throw e;
  }
}

export function openCapture(story, width, q = 2) {
  return openFilm(width, q, false, null, story);
}

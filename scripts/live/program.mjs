// Publish the illustrated script as a single portable document, using only
// images from the current 3D production and the listener's supplied recording.
import { openFilm } from '../browser.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { places, shots, title, markers, duration } from '../../src/live/story.js';
import { entrance } from '../../src/live/tour.js';
import { track } from './audio.mjs';
import { timestamp } from '../../src/storyboard/time.js';
import './script.mjs';

const raw = await readFile('docs/' + title + '-演唱会剧本.md', 'utf8');
const [preface, cast, ...acts] = raw.split('\n---\n')[0].split('\n## ');
assert.equal(acts.length, markers.length);
const text = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const num = (x) => String(x).padStart(2, '0');
const image = async (path) => 'data:image/jpeg;base64,' + (await readFile(path)).toString('base64');
const source = pathToFileURL(resolve(title + '.html')).href;
const { page, browser, errors } = await openFilm(960, 2, false, source, 'live');
const portraits = [],
  views = [];
try {
  async function snap(t) {
    return page.evaluate((sec) => {
      window.film.showLyrics = false;
      window.render(sec);
      return document.querySelector('canvas').toDataURL('image/webp', 0.905);
    }, t);
  }
  for (const [i, part] of cast.split('\n\n').slice(1).entries()) {
    const [, role, description] = part.match(/\*\*(.+)\*\*\s*(.+)/);
    const still = await snap(shots[[5, 64, 74, 91][i] - 1].hit);
    portraits.push(
      '<article><img alt="' +
        role +
        '" src="' +
        still +
        '"><h3>' +
        role +
        '</h3><p>' +
        text(description) +
        '</p></article>'
    );
  }
  for (const s of places) {
    const t = entrance(s);
    const alt = { daisy: 6.35, final: 163.092, solo: 110.726, answer: 151.171, pedal: 107.97 };
    const photo = await snap(alt[s.id] ?? t);
    views.push({ ...s, photo });
  }
  assert.equal(views.length, 48);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
const contents = [],
  body = [];
for (const [i, act] of acts.entries()) {
  const [heading, ...blocks] = act.trim().split('\n\n');
  const [at, name] = markers[i];
  assert(heading.endsWith(name));
  const group = views.filter((s) => s.chapter === i);
  const first =
    group.find(
      (s) => s.id === ['desk', 'daisy', 'alone', 'bloom', 'wheel', 'rings', 'candy', 'answer', 'bow'][i]
    ) ?? group[0];
  const para = blocks
    .map((b) =>
      b.startsWith('> ')
        ? '<blockquote>' +
          b
            .split('\n')
            .map((s) => text(s.slice(2)))
            .join('<br>') +
          '</blockquote>'
        : '<p>' + text(b) + '</p>'
    )
    .join('');
  const shot = shots[first.first];
  const when = timestamp(at).slice(0, 5);
  contents.push('<a href="#act' + i + '" data-index="' + i + '"><small>' + num(i + 1) + '</small>' + name + '</a>');
  const choices = group
    .map(
      (s) =>
        '<button type="button" data-stage="' +
        s.num +
        '" aria-pressed="' +
        (s === first) +
        '">' +
        s.name +
        '</button>'
    )
    .join('');
  const cues = group.map((s) => s.count).reduce((total, n) => total + n, 0);
  body.push(
    '<section class="act" id="act' +
      i +
      '">' +
      '<div class="copy"><div class="kicker"><span>第 ' +
      num(i + 1) +
      ' 幕</span> ' +
      when +
      ' — ' +
      timestamp(markers[i + 1]?.[0] ?? duration).slice(0, 5) +
      '　·　' +
      cues +
      ' 镜</div><h2>' +
      name +
      '</h2>' +
      para +
      '<button class="listen" data-start="' +
      at +
      '">▶　听这一幕</button></div>' +
      '<figure class="plate" data-first="' +
      first.num +
      '"><div class="photo"><img alt="' +
      first.name +
      '"><a class="enter" href="' +
      title +
      '.html?place=' +
      first.id +
      '"><span>走入舞台　↗</span></a></div>' +
      '<figcaption><b>' +
      first.name +
      '</b><a class="board" href="分镜听审/' +
      title +
      '-分镜.html#' +
      shot.number +
      '">看分镜　↗</a></figcaption>' +
      '<div class="buttons">' +
      choices +
      '</div></figure></section>'
  );
}
const parts = {
  TITLE: title,
  INTRO: text(preface.trim().split('\n\n').at(-1)),
  ART: await image(title + '-封面.jpg'),
  CAST: portraits.join(''),
  MENU: contents.join(''),
  ACTS: body.join(''),
  AUDIO: 'data:audio/mp4;base64,' + (await readFile(track)).toString('base64'),
  VIEWS: JSON.stringify(views).replaceAll('<', '\\u003c'),
  STYLE: await readFile('src/live/program.css', 'utf8'),
  SCRIPT: await readFile('src/live/program.js', 'utf8'),
};
const html = (await readFile('src/live/program.html', 'utf8')).replace(/\{\{(\w+)\}\}/g, (_, k) => {
  assert(Object.hasOwn(parts, k), k);
  return parts[k];
});
await writeFile(title + '-图文剧本.html', html);
console.log(title + '-图文剧本.html', views.length + ' 景', (Buffer.byteLength(html) / 1e6).toFixed(2) + ' MB');

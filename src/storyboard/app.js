import { mountBoard } from './board.js';
import { $, colors, number, searchTerms } from './navigation.js';
import { timestamp } from './time.js';

const data = JSON.parse($('data').textContent);
$('data').remove();
const label = (item) => [item.title, item.edition].filter(Boolean).join(' · ');

function homeLink(href) {
  if (!href) return;
  $('home').href = href;
  $('home').title = '返回听审目录';
  $('home').querySelector('span').textContent = '← 听审目录';
}

function album(item) {
  const { id, cover, stills, title, edition, shots, chapters, duration, lines } = item;
  const card = document.createElement('article');
  card.innerHTML = '<a class="album"><div class="cover"><img alt=""><time></time></div>' +
    '<div class="album-label"><h2></h2><strong></strong><i aria-hidden="true">→</i></div>' +
    '<p></p><span class="resume" hidden></span></a><nav></nav>';
  const link = card.querySelector('.album');
  link.href = '#' + id;
  link.querySelector('img').src = stills[cover].image;
  link.querySelector('time').textContent = timestamp(duration).slice(0, 5);
  link.querySelector('h2').textContent = title;
  link.querySelector('strong').textContent = edition;
  const sync = !lines.length ? '器乐配乐' :
    lines.every((l) => l.parts.every((s) => s.length === 1)) ? '逐字同步' : '词组同步';
  link.querySelector('p').textContent = chapters.length + ' 章 · ' + shots.length + ' 镜　' + sync;
  const nav = card.querySelector('nav');
  nav.setAttribute('aria-label', label(item) + ' 章节');
  colors(chapters);
  for (const [i, chapter] of chapters.entries()) {
    const row = document.createElement('a');
    row.href = '#' + id + '/' + (chapter.first + 1);
    row.style.setProperty('--tone', chapter.color);
    row.innerHTML = '<span></span><b></b><time></time>';
    row.querySelector('span').textContent = String(i + 1).padStart(2, '0');
    row.querySelector('b').textContent = chapter.name;
    row.querySelector('time').textContent = timestamp(chapter.start).slice(0, 5);
    nav.append(row);
  }
  $('albums').append(card);
  return card.querySelector('.resume');
}

function search(items) {
  const input = $('search'), results = $('matches');
  const terms = items.map(searchTerms);
  input.oninput = () => {
    const text = input.value.trim().toLowerCase();
    results.replaceChildren();
    results.hidden = !text;
    $('albums').hidden = Boolean(text);
    if (!text) return;
    for (const [j, item] of items.entries()) {
      const all = label(item).toLowerCase().includes(text);
      for (const [i, shot] of item.shots.entries()) {
        if (!all && !terms[j][i].includes(text)) continue;
        const link = document.createElement('a');
        link.href = '#' + item.id + '/' + (i + 1);
        link.innerHTML = '<img alt="" loading="lazy"><div><small></small><b></b><span></span></div><time></time>';
        link.querySelector('img').src = item.stills[i].thumb || item.stills[i].image;
        link.querySelector('small').textContent = label(item);
        link.querySelector('b').textContent = number(i) + '　' + shot.name;
        link.querySelector('span').textContent = shot.lyric.includes(text) ? shot.lyric : shot.accent;
        link.querySelector('time').textContent = timestamp(shot.start);
        results.append(link);
      }
    }
    if (!results.childElementCount) results.textContent = '没有找到匹配的镜头';
  };
  input.onkeydown = (e) => {
    if (!e.isComposing && e.key === 'Enter') results.querySelector('a')?.click();
  };
}

function library({ items, tracks }) {
  if (tracks) for (const item of items) item.audio = tracks[item.trackIndex];
  const resume = new Map(items.map((item) => [item, album(item)]));
  const positions = new Map();
  $('totals').textContent = new Set(items.map((item) => item.title)).size + ' 首曲目 · ' +
    items.length + ' 个版本 · ' + items.reduce((n, item) => n + item.shots.length, 0) + ' 镜';
  search(items);

  let player, current, scroll = 0;
  function route() {
    const [id, shot] = location.hash.slice(1).split('/');
    const item = items.find((entry) => entry.id === id);
    if (player) {
      const time = player.close();
      player = null;
      positions.set(current, time);
      const badge = resume.get(current);
      badge.hidden = !time;
      badge.textContent = '继续听审　' + timestamp(time).slice(0, 5);
    } else if (!$('library').hidden) scroll = window.scrollY;

    current = item;
    $('library').hidden = Boolean(item);
    if (!item) {
      document.title = '听审目录 · FrameWalk';
      window.scrollTo(0, scroll);
      return;
    }
    const t = item.shots[Number(shot) - 1]?.start ?? positions.get(item) ?? 0;
    player = mountBoard(item, t);
    homeLink('#');
    const menu = $('switch');
    for (const entry of items) menu.add(new Option(label(entry), entry.id));
    menu.hidden = false;
    menu.value = item.id;
    menu.onchange = () => location.hash = menu.value;
    window.scrollTo(0, 0);
  }
  history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', route);
  route();
}

if (data.items) library(data);
else {
  const position = () => data.shots[Number(location.hash.slice(1)) - 1]?.start ?? 0;
  const player = mountBoard(data, position());
  homeLink(data.home);
  window.addEventListener('hashchange', () => player.seek(position()));
}

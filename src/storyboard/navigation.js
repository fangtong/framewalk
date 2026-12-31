import { indexAt, timestamp } from './time.js';

export const $ = (id) => document.getElementById(id);
export const number = (i) => String(i + 1).padStart(3, '0');

const palette = ['#ffd084', '#87d6ca', '#acb5ff', '#f69fa6', '#8fcff6', '#eeabe6', '#bada94', '#ffb288'];

function observe(element, callback, signal) {
  const observer = new ResizeObserver(callback);
  observer.observe(element);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

export function searchTerms({ shots, chapters }) {
  return shots.map((s, i) =>
    [number(i), s.name, s.lens, s.accent, s.action, chapters[s.chapter].name, s.lyric].join(' ').toLowerCase()
  );
}

export function navigation({ chapters, shots, stills }, select, signal) {
  const list = $('list'), nav = $('acts'), query = $('query');
  const rows = [], tabs = [], groups = [];
  let active = -1, follow = true;

  function center() {
    const row = rows[active];
    if (row && !row.hidden) {
      list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight * 0.38;
    }
  }
  function setFollow(on) {
    follow = on;
    $('follow').setAttribute('aria-pressed', on);
    if (on) center();
  }
  $('follow').onclick = () => setFollow(!follow);
  list.addEventListener('wheel', () => setFollow(false), { passive: true });
  list.addEventListener('touchmove', () => setFollow(false), { passive: true });

  for (const [i, ch] of chapters.entries()) {
    const tab = document.createElement('button');
    const n = String(i + 1).padStart(2, '0');
    tab.innerHTML = '<span>' + n + '<time>' + timestamp(ch.start).slice(0, 5) + '</time></span><b></b>';
    tab.querySelector('b').textContent = ch.name;
    tab.style.setProperty('--tone', ch.color);
    tab.onclick = () => {
      if (query.value) search(false);
      select(ch.first);
      setFollow(true);
    };
    tabs.push(tab);
    nav.append(tab);

    const heading = document.createElement('h3');
    heading.style.setProperty('--tone', ch.color);
    heading.textContent = n + '　' + ch.name;
    groups.push(heading);
    list.append(heading);
    for (let j = ch.first; j < (chapters[i + 1]?.first ?? shots.length); j++) {
      const shot = shots[j];
      const row = document.createElement('button');
      row.className = 'item';
      row.innerHTML = '<img alt="" loading="lazy"><div><span><span class="num"></span><b></b></span>' +
        '<span><small></small><time></time></span></div>';
      if (stills[j]?.image) row.querySelector('img').src = stills[j].thumb || stills[j].image;
      else {
        row.querySelector('img').remove();
        row.classList.add('no-still');
      }
      row.querySelector('.num').textContent = number(j);
      row.querySelector('b').textContent = shot.name;
      row.querySelector('small').textContent = shot.accent;
      row.querySelector('time').textContent = timestamp(shot.start);
      row.title = shot.action;
      row.onclick = () => select(j);
      rows.push(row);
      list.append(row);
    }
  }
  const empty = document.createElement('p');
  empty.id = 'empty';
  empty.textContent = '没有匹配的镜头';
  list.append(empty);
  const terms = searchTerms({ shots, chapters });
  function filter() {
    const text = query.value.trim().toLowerCase();
    let count = 0;
    for (const group of groups) group.hidden = true;
    for (const [i, row] of rows.entries()) {
      row.hidden = !terms[i].includes(text);
      if (!row.hidden) {
        groups[shots[i].chapter].hidden = false;
        count++;
      }
    }
    empty.hidden = Boolean(count);
    $('count').textContent = count;
    list.scrollTop = 0;
    if (!text && follow) center();
  }
  function search(open) {
    $('filter').hidden = !open;
    $('find').setAttribute('aria-expanded', open);
    if (open) query.focus();
    else {
      query.value = '';
      filter();
      $('find').focus({ preventScroll: true });
    }
  }
  $('find').onclick = () => search($('filter').hidden);
  query.oninput = filter;
  query.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') search(false);
    if (event.key === 'Enter') {
      const first = rows.findIndex((b) => !b.hidden);
      if (first >= 0) select(first);
    }
  };
  filter();
  observe(list, () => { if (follow) center(); }, signal);
  function revealChapter() {
    const tab = tabs[shots[active]?.chapter];
    if (!tab) return;
    const x = tab.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    if (x < 0 || x + tab.offsetWidth > nav.clientWidth) {
      nav.scrollLeft += x - (nav.clientWidth - tab.offsetWidth) / 2;
    }
  }
  observe(nav, revealChapter, signal);

  return function highlight(i) {
    const ch = shots[i].chapter;
    const before = shots[active]?.chapter;
    if (ch !== before) {
      tabs[before]?.removeAttribute('aria-current');
      const tab = tabs[ch];
      tab.setAttribute('aria-current', 'true');
      document.documentElement.style.setProperty('--active', chapters[ch].color);
    }
    rows[active]?.removeAttribute('aria-current');
    rows[i].setAttribute('aria-current', 'true');
    active = i;
    if (ch !== before) revealChapter();
    if (follow) center();
  };
}

export function colors(chapters) {
  chapters.forEach((ch, i) => ch.color ??= palette[i % palette.length]);
}

export function waveform({ chapters, duration, wave }, seek, signal) {
  const band = $('band'), range = $('seek'), hover = $('hover');
  range.max = duration;
  range.oninput = () => seek(+range.value);
  range.onpointermove = (event) => {
    const r = range.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, event.clientX - r.left));
    hover.hidden = false;
    hover.textContent = timestamp(duration * x / r.width);
    hover.style.left = Math.max(44, Math.min(r.width - 44, x)) + 'px';
  };
  range.onpointerleave = range.onpointercancel = range.onpointerup = () => hover.hidden = true;

  // Draw the waveform only on resize. Playback moves the playhead and its translucent mask.
  observe(band, () => {
    const w = band.clientWidth, h = band.clientHeight, dpr = window.devicePixelRatio || 1;
    band.width = Math.round(w * dpr);
    band.height = Math.round(h * dpr);
    const c = band.getContext('2d');
    c.scale(dpr, dpr);
    const bars = Math.min(wave.length, Math.ceil(w / 3));
    for (let i = 0; i < bars; i++) {
      const samples = wave.slice(Math.floor(i * wave.length / bars), Math.floor((i + 1) * wave.length / bars));
      const height = 2 + (h - 5) * Math.max(...samples) / 255;
      c.fillStyle = chapters[indexAt(chapters, duration * i / bars)].color;
      c.fillRect(i * w / bars, (h - height) / 2, w / bars - 1, height);
    }
  }, signal);
  return (t, shot) => {
    range.value = t;
    range.setAttribute('aria-valuetext', timestamp(t));
    $('head').style.left = t / duration * 100 + '%';
    $('strip').style.transform = 'scaleX(' + (t - shot.start) / (shot.end - shot.start) + ')';
  };
}

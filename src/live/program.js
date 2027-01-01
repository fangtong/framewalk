const $ = (s) => document.getElementById(s);
const views = JSON.parse($('views').textContent);
const audio = $('song'),
  seek = $('seek'),
  follow = $('follow'),
  toggle = $('toggle'),
  now = $('locate');
const acts = [...document.querySelectorAll('.act')];
const links = [...document.querySelectorAll('.contents a')];
const reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
let following = false,
  current = null;
const path = (el) => el.getAttribute('href').split(/[?#]/)[0];
const reveal = (index) => {
  const link = links[index],
    list = link.parentElement;
  const x = link.offsetLeft + link.offsetWidth / 2 - list.clientWidth / 2;
  list.scrollTo({ left: x, behavior: 'instant' });
};
function select(v) {
  const plate = acts[v.chapter].querySelector('.plate');
  const photo = plate.querySelector('img'),
    door = plate.querySelector('.enter'),
    board = plate.querySelector('.board');
  if (plate.dataset.stage === String(v.num)) return;
  plate.dataset.stage = v.num;
  photo.src = v.photo;
  photo.alt = v.name;
  door.href = path(door) + '?place=' + v.id;
  door.setAttribute('aria-label', '走入' + v.name);
  board.href = path(board) + '#' + (v.first + 1);
  plate.querySelector('figcaption b').textContent = v.name;
  for (const b of plate.querySelectorAll('[data-stage]'))
    b.setAttribute('aria-pressed', String(+b.dataset.stage === v.num));
}
function setFollow(on) {
  following = on;
  follow.setAttribute('aria-pressed', String(on));
}
function locate(v) {
  select(v);
  reveal(v.chapter);
  acts[v.chapter].scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
}
function stamp(s) {
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}
function update() {
  const t = audio.currentTime;
  const v = views.findLast((scene) => scene.start <= t + 0.00003) ?? views[0];
  if (current !== v) {
    const change = current?.chapter !== v.chapter;
    current = v;
    now.querySelector('b').textContent = v.name;
    for (const [i, l] of links.entries()) {
      if (i === v.chapter) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
    if (following) {
      select(v);
      if (change) locate(v);
    }
  }
  const end = audio.duration || views.at(-1).end;
  seek.max = end;
  seek.value = t;
  seek.style.setProperty('--done', Math.min(100, (t / end) * 100) + '%');
  $('clock').textContent = stamp(audio.ended ? Math.round(end) : t) + ' / ' + stamp(Math.round(end));
  const paused = audio.paused;
  now.querySelector('small').textContent = paused ? (t > 0 ? '原声暂停' : '演出原声') : '正在演出';
  toggle.setAttribute('aria-label', paused ? '播放原声' : '暂停原声');
  toggle.textContent = paused ? '▶' : 'Ⅱ';
}
async function play() {
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') now.querySelector('small').textContent = '请点播放重试';
  }
}
for (const plate of document.querySelectorAll('.plate')) {
  select(views[+plate.dataset.first]);
  for (const b of plate.querySelectorAll('[data-stage]'))
    b.onclick = () => {
      setFollow(false);
      select(views[+b.dataset.stage]);
    };
}
for (const button of document.querySelectorAll('.listen'))
  button.onclick = () => {
    audio.currentTime = +button.dataset.start;
    setFollow(true);
    update();
    locate(current);
    play();
  };
for (const a of links)
  a.onclick = () => {
    setFollow(false);
    reveal(+a.dataset.index);
  };
for (const a of document.querySelectorAll('a:not([href^="#"])')) a.addEventListener('click', () => audio.pause());
for (const name of ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'seeked'])
  audio.addEventListener(name, update);
toggle.onclick = () => (audio.paused ? play() : audio.pause());
seek.oninput = () => {
  audio.currentTime = Number(seek.value);
  update();
};
follow.onclick = () => {
  setFollow(!following);
  if (following) locate(current);
};
now.onclick = () => locate(current);
for (const evt of ['wheel', 'touchmove']) window.addEventListener(evt, () => setFollow(false), { passive: true });
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault();
    toggle.click();
  }
  if (['PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) setFollow(false);
});
window.addEventListener('pagehide', () => audio.pause());
update();

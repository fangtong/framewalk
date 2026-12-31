import { Film, films } from './film.js';
import { Engine } from './world.js';
import { Tour } from './roam.js';
import { sites, MAIN } from './visit.js';
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const params = new URLSearchParams(location.search);

if (params.has('capture')) {
  // Clock-free path for deterministic offline rendering and frame inspection.
  const movie = films[params.get('story')] || films.spring;
  const { duration, chapters } = movie;
  const maxWidth = movie === films.full ? 1280 : 1920;
  const film = (window.film = new Film(
    canvas,
    Math.min(maxWidth, Number(params.get('w') || maxWidth)),
    Number(params.get('q') || 2),
    null,
    movie
  ));
  window.render = (t) => film.render(Math.max(0, Math.min(duration, t)));
  window.timeline = { duration, chapters };
} else {
  try {
    const engine = new Engine(canvas, 640, 0);
    const tour = new Tour(engine, canvas, watch);
    function watch(story, at = 0) {
      if (story === 'midnight') story = 'zt';
      tour.leave();
      player(engine, story, at, (id, continuing) => {
        // Keep the very same audio element and playback position when a
        // listener steps out of the movie and into the set.
        tour.music = !!continuing;
        tour.movieTrack = continuing;
        if (continuing) tour.track = continuing;
        tour.enter(sites.has(id) ? id : id >= 100 ? 102 : MAIN);
      });
    }
    const where = Number(params.get('place') || document.body.dataset.home);
    if (params.has('film'))
      watch(['midnight', 'zt', 'full'].includes(params.get('film')) ? params.get('film') : 'spring');
    else tour.enter(sites.has(where) ? where : MAIN);
    if (params.has('test')) window.tour = tour;
  } catch (error) {
    console.error(error);
    $('stage').hidden = true;
    $('oops').hidden = false;
  }
}

function player(engine, story, initialTime, explore) {
  const movie = films[story],
    { duration, chapters } = movie;
  const stage = $('stage'),
    track = $(movie.track || 'track'),
    seek = $('seek'),
    picker = $('file');
  const width = () =>
    Math.min(story === 'full' ? 1280 : 1920, Math.max(640, stage.clientWidth * window.devicePixelRatio));
  document.title = movie.title + ' · 动画';
  document.body.classList.remove('exploring');
  document.body.classList.add('film-mode');
  const tall = matchMedia('(max-aspect-ratio:4/5) and (min-height:540px)');
  $('phone-name').textContent = story === 'spring' ? movie.title : '荒诞乐园';
  $('phone-version').textContent =
    story === 'spring' ? '体素动画 · 1′31″' : story === 'full' ? 'ZT · 完整版 · 3′11″' : 'ZT · 短版 · 30 秒';
  stage.setAttribute('aria-label', movie.title);
  stage.dataset.cut = story;
  canvas.setAttribute('aria-label', '播放《' + movie.title + '》');
  seek.max = duration;
  $('switch-cut').hidden = !movie.lyrics;
  $('switch-cut').textContent = story === 'full' ? '播放短版 · 30 秒' : '播放完整版 · 3′11″';
  $('cc').hidden = !movie.lyrics;
  track.pause();
  track.loop = false;
  track.muted = false;
  track.volume = 1;
  track.currentTime = initialTime;
  const controller = new AbortController();
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: controller.signal });
  engine.resize(width(), innerWidth < 700 ? 0 : 1);
  const film = new Film(canvas, width(), 1, engine, movie);
  const original = track.src;
  if (params.has('test')) window.playerFilm = film;
  let time = initialTime,
    lastTick = 0,
    playing = false,
    loading = false,
    loop = true,
    dragging = false,
    localURL,
    noticeTimer,
    hideTimer;
  let prev = 0,
    prevX = 0,
    section = -1,
    hideHint = false,
    autoPause = false,
    token = 0,
    seconds = 0,
    frames = 0;
  function note(text) {
    $('notice').textContent = text;
    $('notice').hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($('notice').hidden = true), 1900);
  }
  function wake() {
    stage.classList.remove('sleeping');
    clearTimeout(hideTimer);
    if (playing && !dragging)
      hideTimer = setTimeout(() => {
        if (!dragging && playing) stage.classList.add('sleeping');
      }, 1900);
  }
  function syncIcons() {
    $('playIcon').style.display = playing ? 'none' : '';
    $('pauseIcon').style.display = playing ? '' : 'none';
    $('soundOn').style.display = track.muted ? 'none' : '';
    $('soundOff').style.display = track.muted ? '' : 'none';
    $('hint').hidden = !track.muted || hideHint;
    $('loop').setAttribute('aria-pressed', String(loop));
    $('volume').setAttribute('aria-pressed', String(!track.muted));
    $('cc').setAttribute('aria-pressed', String(film.showLyrics));
  }
  function stamp(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }
  function toggleCaptions() {
    if (!movie.lyrics) return;
    film.showLyrics = !film.showLyrics;
    syncIcons();
    wake();
    draw();
  }
  const lineButtons = [$('phone-prev'), $('phone-now'), $('phone-next')];
  function phoneLines() {
    // Keep the opening independent of the song, including the next-line
    // preview on portrait phones. The two prologue shots remain seekable.
    const prologue = movie.pickup && time < movie.pickup;
    const lines = film.showLyrics && !localURL && !prologue && movie.lyrics;
    const idx = lines ? lines.findIndex((l) => time >= l.at && time < l.end) : -1;
    const toGo = lines && idx < 0 ? lines.findIndex((l) => l.at > time) : -1;
    const showCue = lines && idx < 0;
    const n = toGo < 0 ? (lines?.length ?? 0) : toGo;
    const content = lineButtons.map((_, j) => {
      if (!lines) {
        const entry = chapters[section + j - 1];
        if (!entry) return null;
        return { at: entry[0], text: prologue && j === 1 ? '✦  ' + entry[1] + '  ✦' : entry[1] };
      }
      if (showCue)
        return j === 1
          ? { text: '✦  ' + chapters[section][1] + '  ✦', at: chapters[section][0] }
          : lines[j === 0 ? n - 1 : n];
      return lines[idx + j - 1];
    });
    const label = String(section + 1).padStart(2, '0') + ' / ' + chapters.length;
    if ($('phone-count').textContent !== label) $('phone-count').textContent = label;
    lineButtons.forEach((el, j) => {
      const line = content[j],
        text = line?.text || '';
      if (j === 1 && line?.strikes) {
        // The portrait player keeps the whole current line below the film.
        // On the same clock as the marquee, light one syllable per attack.
        if (el.cueTime !== line.at || el.childElementCount !== line.strikes.length) {
          const spans = Array.from(text, (ch) => {
            const span = document.createElement('span');
            span.textContent = ch;
            return span;
          });
          el.replaceChildren(...spans);
        }
        const active = line.strikes.findLastIndex((t) => time >= t);
        for (let k = 0; k < el.children.length; k++) {
          const state = k < active ? 'sung' : k === active ? 'singing' : '';
          if (el.children[k].className !== state) el.children[k].className = state;
        }
      } else if (el.textContent !== text || el.childElementCount) el.textContent = text;
      if (el.disabled !== !line) el.disabled = !line;
      el.cueTime = line?.at;
    });
  }
  for (const el of lineButtons)
    el.onclick = () => {
      if (el.cueTime != null) jump(el.cueTime + 0.003);
    };
  function draw() {
    film.externalCaptions = tall.matches;
    film.captionOffset = 0;
    if (movie.lyrics && !tall.matches) {
      const h = stage.clientHeight;
      const inset = stage.classList.contains('sleeping')
        ? 0
        : Math.max(
            0,
            h - $('timeline').offsetTop - $('bar').offsetTop + (film.marquee ? 1 - h * 0.072 : 13 - h * 0.058)
          );
      film.captionOffset = Math.min(0.43, (2 * inset) / Math.max(1, h));
    }
    film.render(time);
    $('elapsed').style.width = (time / duration) * 100 + '%';
    if (!dragging) seek.value = time;
    const newSection = film.index;
    if (newSection !== section) {
      section = newSection;
      $('sequence').textContent = chapters[section][1];
    }
    if (tall.matches) phoneLines();
    const total = stamp(Math.round(duration));
    const value = (time >= duration - 0.001 ? total : stamp(time)) + ' / ' + total;
    if ($('readout').textContent !== value) $('readout').textContent = value;
  }
  function startMusic() {
    if (time >= track.duration) return;
    if (Math.abs(track.currentTime - time) > 0.053) track.currentTime = time;
    const gen = ++token;
    track.play().catch((error) => {
      if (gen !== token || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        track.muted = true;
        track.play().catch(() => {});
        syncIcons();
        wake();
      } else if (!localURL) note('配乐暂时无法播放，可继续观看画面');
    });
  }
  function frame(now) {
    if (!playing) return;
    let dt = Math.max(0, (now - lastTick) / 1000);
    lastTick = now;
    if (!dragging) {
      if (!track.paused && !track.seeking && track.readyState >= 2 && track.currentTime > 0)
        time = track.currentTime;
      else time += dt;
      if (time >= duration - 0.001 || (track.ended && !localURL && time > duration - 0.25)) {
        if (loop) {
          time = 0;
          track.currentTime = 0;
          startMusic();
        } else {
          time = duration;
          draw();
          pause();
          return;
        }
      }
      draw();
      // Prebuild the next set off the critical frame whenever the browser has time.
      const next = chapters[section + 1];
      if (!loading && next && next[0] - time < 1.292 && !film.cache.has(section + 1)) {
        const current = section;
        loading = true;
        (window.requestIdleCallback || window.setTimeout)(() => {
          loading = false;
          if (section === current && playing) film.scene(current + 1);
        });
      }
      if (dt > 0 && dt < 0.36) {
        seconds += dt;
        frames++;
      }
      if (seconds > 2.4) {
        const fps = frames / seconds;
        if (fps < 32 && film.engine.width > 800) film.engine.resize(film.engine.width * 0.78, fps < 22 ? 0 : 1);
        frames = 0;
        seconds = 0;
      }
    }
    if (playing) prev = requestAnimationFrame(frame);
  }
  function play() {
    if (playing) return;
    if (time >= duration - 0.001) {
      time = 0;
      draw();
    }
    playing = true;
    autoPause = false;
    startMusic();
    syncIcons();
    wake();
    lastTick = performance.now();
    prev = requestAnimationFrame(frame);
  }
  function pause() {
    playing = false;
    token++;
    cancelAnimationFrame(prev);
    track.pause();
    syncIcons();
    wake();
  }
  function jump(t) {
    time = Math.min(duration, Math.max(0, t));
    lastTick = performance.now();
    if (!dragging) {
      if (Number.isFinite(track.duration) && time >= track.duration) track.pause();
      else {
        track.currentTime = time;
        if (playing && track.paused) startMusic();
      }
    }
    draw();
    wake();
  }
  function sound() {
    track.muted = !track.muted;
    hideHint = true;
    if (!track.muted && playing && track.paused) startMusic();
    syncIcons();
    wake();
  }
  function toggle() {
    playing ? pause() : play();
  }
  function repeat() {
    loop = !loop;
    syncIcons();
    note(loop ? '循环播放已开启' : '播放完毕后暂停');
    wake();
  }
  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.body.requestFullscreen)
      document.body.requestFullscreen().catch(() => note('浏览器未允许全屏'));
    else if (document.body.webkitRequestFullscreen) document.body.webkitRequestFullscreen();
    else note('可将手机横屏观看');
  }
  function resetSound() {
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = null;
    film.showLyrics = true;
    syncIcons();
    track.src = original;
    picker.value = '';
    track.load();
    jump(0);
    note('已恢复动画配乐');
  }
  async function load(file) {
    if (!file) return;
    const url = URL.createObjectURL(file),
      test = new Audio();
    test.preload = 'metadata';
    test.onerror = () => {
      if (controller.signal.aborted) {
        URL.revokeObjectURL(url);
        return;
      }
      URL.revokeObjectURL(url);
      note('无法读取这段音频，原配乐保持不变');
    };
    test.onloadedmetadata = () => {
      if (controller.signal.aborted) {
        URL.revokeObjectURL(url);
        return;
      }
      if (localURL) URL.revokeObjectURL(localURL);
      localURL = url;
      film.showLyrics = false;
      token++;
      track.src = url;
      track.muted = false;
      track.load();
      hideHint = true;
      syncIcons();
      jump(0);
      play();
      note('已载入本地配乐 · 按 O 恢复');
    };
    test.src = url;
  }
  $('bar').hidden = false;
  $('visit').hidden = false;
  function leavePlayer(next) {
    const continuing = !next && playing && !track.paused && !track.muted && !localURL ? track : null;
    if (continuing) {
      playing = false;
      token++;
      cancelAnimationFrame(prev);
    } else pause();
    controller.abort();
    clearTimeout(hideTimer);
    clearTimeout(noticeTimer);
    if (localURL) {
      URL.revokeObjectURL(localURL);
      track.src = original;
      picker.value = '';
    }
    $('switch-cut').hidden = true;
    delete stage.dataset.cut;
    document.body.classList.remove('film-mode');
    for (const id of ['bar', 'visit', 'notice', 'hint']) $(id).hidden = true;
    const id = movie.ids[film.index];
    film.clear();
    if (next) player(engine, next, 0, explore);
    else explore(id, continuing);
  }
  $('visit').onclick = () => leavePlayer();
  $('switch-cut').onclick = () => leavePlayer(story === 'full' ? 'zt' : 'full');
  $('cc').onclick = toggleCaptions;
  $('play').onclick = toggle;
  $('volume').onclick = sound;
  $('hint').onclick = sound;
  $('fullscreen').onclick = full;
  $('loop').onclick = repeat;
  $('load').onclick = () => {
    picker.value = '';
    picker.click();
  };
  picker.onchange = () => load(picker.files[0]);
  listen(seek, 'pointerdown', () => {
    dragging = true;
    token++;
    track.pause();
    wake();
  });
  listen(seek, 'input', () => jump(Number(seek.value)));
  function finishScrub() {
    if (dragging) {
      dragging = false;
      jump(Number(seek.value));
    }
  }
  listen(window, 'pointerup', finishScrub);
  listen(window, 'pointercancel', finishScrub);
  listen(stage, 'pointermove', (e) => {
    if (e.pointerType !== 'touch' && Math.abs(prevX - e.clientX) > 1) {
      prevX = e.clientX;
      wake();
    }
  });
  listen(canvas, 'click', (e) => {
    if (!tall.matches && stage.classList.contains('sleeping') && e.pointerType === 'touch') wake();
    else toggle();
  });
  listen(canvas, 'dblclick', full);
  listen(window, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.tagName === 'BUTTON' && e.code === 'Enter') return;
    if (e.target === seek && e.key.startsWith('Arrow')) return;
    const fn = {
      Space: toggle,
      KeyM: sound,
      KeyF: full,
      ArrowLeft: () => jump(time - 5),
      ArrowRight: () => jump(time + 5),
      KeyL: repeat,
      KeyR: () => jump(0),
      KeyO: resetSound,
      KeyV: () => $('visit').click(),
      KeyC: toggleCaptions,
      Home: () => jump(0),
      End: () => jump(duration),
    }[e.code];
    if (fn) {
      e.preventDefault();
      fn();
      if (!controller.signal.aborted) wake();
    }
  });
  listen(stage, 'dragover', (e) => {
    e.preventDefault();
    stage.classList.add('drag');
    wake();
  });
  listen(stage, 'dragleave', () => stage.classList.remove('drag'));
  listen(stage, 'drop', (e) => {
    e.preventDefault();
    stage.classList.remove('drag');
    load(e.dataTransfer.files[0]);
  });
  listen(document, 'visibilitychange', () => {
    if (document.hidden && playing) {
      autoPause = true;
      pause();
    } else if (!document.hidden && autoPause) play();
  });
  listen(window, 'resize', () => {
    film.engine.resize(width());
    draw();
  });
  listen(canvas, 'webglcontextlost', (e) => {
    e.preventDefault();
    pause();
    note('正在恢复图形环境');
  });
  listen(canvas, 'webglcontextrestored', () => location.reload());
  draw();
  syncIcons();
  wake();
  play();
}

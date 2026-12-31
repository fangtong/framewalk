import { indexAt, lineAt, timecode, timestamp } from './time.js';
import { $, number, colors, navigation, waveform } from './navigation.js';

export function mountBoard(model, position = 0) {
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  document.body.append($('player-template').content.cloneNode(true));
  const { title, edition, duration, fps, shots, lines, chapters, stills, movie } = model;
  const audio = $('audio'), video = $('video'), words = $('words');
  let media = audio, current = -1, loop = false, lastLine, lastPart = -1;
  let animation, pendingTime;

  document.title = [title, edition, '分镜听审', 'FrameWalk'].filter(Boolean).join(' · ');
  $('title').textContent = title;
  $('edition').textContent = edition ?? '';
  $('edition').hidden = !edition;
  $('stats').textContent = chapters.length + ' 章　' + shots.length + ' 镜　' + fps + ' fps';
  $('duration').textContent = ' / ' + timestamp(duration);
  words.parentElement.classList.toggle('has-lyrics', lines.length > 0);
  $('guideLyrics').textContent = lines.length
    ? '歌词按原片的' + (lines.every((l) => l.parts.every((s) => s.length === 1)) ? '逐字' : '词组') +
      '时间标记单独高亮。定帧内的文字保留成片在落点时的样子。'
    : '本片为器乐配乐。画面中的文字为片内设计，动作落点按成片标注。';
  if (!movie) {
    $('mode').hidden = $('guideMedia').hidden = $('guideMode').hidden = $('guideMode').nextElementSibling.hidden = true;
  }
  colors(chapters);
  const highlight = navigation(model, select, signal);
  const progress = waveform(model, seek, signal);

  function showPicture() {
    const shot = shots[current];
    const image = stills[current]?.image;
    video.hidden = media !== video;
    $('still').hidden = media === video || !image;
    $('slate').hidden = media === video || Boolean(image);
    if (image) {
      $('still').src = image;
      $('still').alt = shot.name + ' · ' + shot.accent;
    } else {
      $('slateTitle').textContent = shot.name;
      $('slateText').textContent = shot.action;
    }
  }

  function caption(t, shotChanged) {
    const line = lineAt(lines, t);
    if (line !== lastLine || (!line && shotChanged)) {
      lastLine = line;
      lastPart = -1;
      words.classList.toggle('quiet', !line);
      if (line) {
        words.replaceChildren(...line.parts.map((part) => {
          const el = document.createElement('span');
          el.textContent = part;
          return el;
        }));
      } else {
        words.textContent = !lines.length ? '器乐配乐' : t < lines[0].start ? '前奏' :
          t >= lines.at(-1).end ? '尾声' : '间奏';
      }
    }
    if (!line) return;
    const part = line.times.findLastIndex((time) => time <= t);
    if (part !== lastPart) {
      lastPart = part;
      for (const [i, el] of Array.from(words.children).entries()) {
        el.className = i === part ? 'singing' : i < part ? 'sung' : '';
      }
    }
  }

  function paint(t) {
    const i = indexAt(shots, t), shot = shots[i];
    const changed = current !== i;
    if (changed) {
      current = i;
      highlight(i);
      showPicture();
      $('shotid').textContent = number(i);
      $('scene').textContent = shot.name;
      $('lens').textContent = shot.lens;
      $('frames').textContent = shot.out - shot.frame + ' 帧';
      $('cuts').textContent = timecode(shot.frame, fps) + ' – ' + timecode(shot.out, fps);
      $('accent').textContent = shot.accent;
      $('hitTime').textContent = timestamp(shot.hit);
      $('diamond').style.left = (shot.hit - shot.start) / (shot.end - shot.start) * 100 + '%';
      $('span').style.left = shot.start / duration * 100 + '%';
      $('span').style.width = (shot.end - shot.start) / duration * 100 + '%';
      $('note').textContent = shot.action;
      $('prev').disabled = i === 0;
      $('next').disabled = i === shots.length - 1;
    }
    caption(t, changed);
    $('time').textContent = timestamp(t);
    progress(t, shot);
  }

  function seek(seconds) {
    const t = Math.max(0, Math.min(duration, seconds));
    pendingTime = media.readyState === 0 ? t : undefined;
    if (pendingTime === undefined) {
      // A seek to e.g. 1/60 can round down to 16666 µs and display the previous frame.
      // Land just inside the requested MP4 frame, keeping the audio-only timeline unchanged.
      const boundary = Math.abs(t * fps - Math.round(t * fps)) < 1e-7;
      media.currentTime = media === video && boundary && t > 0 ? Math.min(duration, t + 0.0001) : t;
    }
    paint(t);
  }
  function select(i) {
    if (shots[i]) seek(shots[i].start);
  }
  function tick() {
    cancelAnimationFrame(animation);
    const t = Math.min(duration, pendingTime ?? media.currentTime);
    const shot = shots[current];
    if (loop && !media.paused && t >= shot.end - 0.00003) seek(shot.start);
    else paint(t);
    if (!media.paused) animation = requestAnimationFrame(tick);
  }
  function warning(message) {
    $('warning').textContent = message;
    $('warning').hidden = !message;
  }
  async function play() {
    const source = media;
    if (source.ended || source.currentTime >= duration) seek(loop ? shots[current].start : 0);
    try {
      await source.play();
    } catch (e) {
      if (source === media && e.name !== 'AbortError') warning('无法播放，请检查本地媒体或换用浏览器打开。');
    }
  }
  function toggle() {
    if (media.paused) play();
    else media.pause();
  }
  function updatePlay() {
    $('play').setAttribute('aria-label', media.paused ? '播放' : '暂停');
    $('play').querySelector('use').setAttribute('href', media.paused ? '#i-play' : '#i-pause');
  }
  function switchTo(next) {
    if (media === next || !movie) return;
    const t = pendingTime ?? media.currentTime;
    const resume = !media.paused;
    media.pause();
    media = next;
    const showingMovie = media === video;
    if (showingMovie && !video.getAttribute('src')) video.src = movie;
    showPicture();
    $('byMovie').setAttribute('aria-pressed', showingMovie);
    $('byShot').setAttribute('aria-pressed', !showingMovie);
    media.defaultPlaybackRate = media.playbackRate = +$('speed').value;
    warning('');
    seek(t);
    updatePlay();
    if (resume) play();
  }

  for (const source of [video, audio]) {
    source.onloadedmetadata = () => {
      if (source !== media) return;
      if (pendingTime !== undefined) seek(pendingTime);
      if (source === video && Math.abs(video.duration - duration) > 0.05) video.onerror();
    };
    source.onplay = source.onpause = source.onseeked = () => {
      if (source !== media) return;
      updatePlay();
      tick();
    };
    source.ontimeupdate = () => {
      if (source === media && document.hidden && !source.paused) tick();
    };
    source.onended = () => {
      if (source !== media) return;
      if (loop) {
        seek(shots[current].start);
        play();
      } else paint(duration);
    };
  }
  video.onerror = () => {
    if (media !== video) return;
    switchTo(audio);
    video.removeAttribute('src');
    warning('无法读取匹配的轻量版 MP4，已切回内嵌定帧。请把听审页放回项目的分镜听审目录。');
  };
  audio.onerror = () => media === audio && warning('浏览器无法解码内嵌音频，请用支持此格式的浏览器打开。');

  $('play').onclick = $('picture').onclick = toggle;
  $('prev').onclick = () => select(current - 1);
  $('next').onclick = () => select(current + 1);
  $('hit').onclick = () => seek(shots[current].hit);
  $('loop').onclick = () => {
    loop = !loop;
    $('loop').setAttribute('aria-pressed', loop);
  };
  $('speed').onchange = () => media.playbackRate = +$('speed').value;
  $('byShot').onclick = () => switchTo(audio);
  $('byMovie').onclick = () => switchTo(video);
  $('help').onclick = () => $('guide').showModal();
  const keys = {
    Space: toggle, ArrowLeft: $('prev').onclick, ArrowRight: $('next').onclick,
    KeyH: $('hit').onclick, KeyL: $('loop').onclick, KeyV: () => switchTo(media === video ? audio : video),
    Slash: $('find').onclick,
  };
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || $('guide').open ||
        e.target === $('query') || e.target.tagName === 'SELECT') return;
    if (e.target === $('seek') && e.key.startsWith('Arrow')) return;
    const action = e.key === '?' ? $('help').onclick : keys[e.code];
    if (!action) return;
    e.preventDefault();
    if (!e.repeat || e.key.startsWith('Arrow')) action();
  }, { signal });

  audio.src = model.audio;
  seek(position);
  return {
    seek,
    close() {
      const time = pendingTime ?? media.currentTime;
      lifecycle.abort();
      cancelAnimationFrame(animation);
      media = null;
      for (const el of [audio, video]) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
      $('player').remove();
      return time >= duration ? 0 : time;
    },
  };
}

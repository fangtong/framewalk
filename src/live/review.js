// The two views share every decoded frame and a single audio clock.
(() => {
  const $ = (id) => document.getElementById(id);
  const { reels, checks: q, stats } = JSON.parse($('reels').textContent);
  $('reels').remove();
  const video = $('source'),
    bar = $('scrub');
  const ctx = [$('a'), $('b')].map((c) => c.getContext('2d', { alpha: false }));
  let index = 0,
    position = 0,
    ready = false,
    cue = true,
    rate = 1,
    gen = 0;
  const rates = [1, 0.5, 0.25];
  const label = (n) => ('0' + n).slice(-2);
  const stamp = (f) =>
    label(Math.floor(f / 3600)) +
    ':' +
    label(Math.floor(f / 60) % 60) +
    '.' +
    String(Math.round(((f % 60) * 1000) / 60)).padStart(3, '0');
  function paint(frame) {
    for (const [i, c] of ctx.entries()) {
      const { width: w, height: h } = c.canvas;
      c.drawImage(frame, i * w, 0, w, h, 0, 0, w, h);
    }
  }
  function locate(frame) {
    const clip = reels[index];
    const n = Math.max(0, Math.min(frame, clip.frames - 1));
    position = n;
    bar.value = n;
    bar.style.setProperty('--fill', (100 * n) / (clip.frames - 1) + '%');
    const t = stamp(n + clip.start);
    $('seekTime').textContent = t;
    bar.setAttribute('aria-valuetext', t);
    const entry = stats ? '把明年唱给你-精华版.html?film=encore&t=' : '把明年唱给你.html?film=live&t=';
    $('goto').href = entry + ((clip.start + n) / 60).toFixed(9);
    if (stats) {
      const k = clip.start + n - stats.current.first;
      const indicator = $('here');
      const active = k >= 0 && k < stats.current.speed.length;
      indicator.style.visibility = active ? 'visible' : 'hidden';
      if (active) indicator.setAttribute('transform', 'translate(' + pointX(k) + ',0)');
    }
  }
  function present(t) {
    if (!ready || video.readyState < 2 || video.seeking) return;
    paint(video);
    locate(Math.round(t * 60));
  }
  function follow(seq) {
    if (seq !== gen || video.paused) return;
    if ('requestVideoFrameCallback' in video) {
      video.requestVideoFrameCallback((_, metadata) => {
        if (seq !== gen || video.paused) return;
        present(metadata.mediaTime);
        if (!video.paused) follow(seq);
      });
    } else
      requestAnimationFrame(() => {
        if (seq !== gen || video.paused) return;
        present(video.currentTime);
        if (!video.paused) follow(seq);
      });
  }
  function icons() {
    const text = video.paused ? '播放' : '暂停';
    $('play').querySelector('span').textContent = text;
    $('play').setAttribute('aria-label', text);
    $('play')
      .querySelector('use')
      .setAttribute('href', video.paused ? '#icon-play' : '#icon-pause');
  }
  function setRate(n) {
    rate = n;
    video.playbackRate = n;
    $('speed').textContent = n + '×';
  }
  function start() {
    if (cue || video.ended || position >= reels[index].frames - 1) {
      video.currentTime = 0;
      locate(0);
    }
    cue = false;
    video.play().catch((e) => {
      if (e.name !== 'AbortError') $('explain').textContent = '请点播放，或使用新版浏览器打开本地文件。';
    });
  }
  function toggle() {
    if (video.paused) start();
    else seek(position);
  }
  function seek(n) {
    // Freeze the last presented image. currentTime can be between images
    // or a callback ahead of the canvas when the viewer hits pause.
    gen++;
    video.pause();
    cue = false;
    locate(n);
    video.currentTime = (position + 0.07) / 60;
  }
  function side(selected) {
    $('pictures').dataset.side = selected;
    for (const b of document.querySelectorAll('.tabs button'))
      b.setAttribute('aria-pressed', String(b.dataset.side === selected));
  }
  function choose(j, play = false) {
    video.pause();
    gen++;
    index = j;
    ready = false;
    cue = true;
    const clip = reels[j];
    for (const [k, b] of Array.from($('choices').children).entries())
      b.setAttribute('aria-current', String(j === k));
    $('number').textContent = label(j + 1);
    $('reel').textContent = clip.name;
    $('point').textContent = clip.headline;
    $('explain').textContent = clip.caption;
    $('walk').href = '把明年唱给你.html?place=' + clip.place;
    $('walk').textContent = '走进' + clip.stage + ' ↗';
    bar.max = clip.frames - 1;
    locate(clip.focus);
    const poster = new Image();
    poster.onload = () => {
      if (j === index && !ready && cue) paint(poster);
    };
    poster.src = clip.poster;
    video.src = clip.src;
    video.load();
    video.playbackRate = rate;
    if (play) start();
    else video.currentTime = (clip.focus + 0.07) / 60;
    icons();
  }
  function highlight(i) {
    choose(i, true);
    if (innerWidth < 881) $('deck').scrollIntoView({ block: 'start' });
  }
  video.addEventListener('seeked', () => present(video.currentTime));
  video.addEventListener('loadeddata', () => {
    ready = true;
    present(video.currentTime);
  });
  video.addEventListener('play', () => {
    icons();
    if (!video.paused) follow(++gen);
  });
  video.addEventListener('pause', icons);
  video.addEventListener('ended', () => {
    icons();
    locate(reels[index].frames - 1);
  });
  video.addEventListener('error', () => {
    if (video.error) $('explain').textContent = '这段对照无法读取，请打开同目录的演唱会视频。';
  });
  $('play').onclick = toggle;
  $('pictures').onclick = toggle;
  $('speed').onclick = () => setRate(rates[(rates.indexOf(rate) + 1) % rates.length]);
  $('prev').onclick = () => seek(position - 1);
  $('next').onclick = () => seek(position + 1);
  $('loop').onclick = () => {
    video.loop = !video.loop;
    $('loop').setAttribute('aria-pressed', String(video.loop));
  };
  bar.oninput = () => seek(+bar.value);
  for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => side(b.dataset.side);
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') {
      e.preventDefault();
      toggle();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      seek(position + (e.key === 'ArrowLeft' ? -1 : 1));
    } else if (/^[1-8]$/.test(e.key)) highlight(+e.key - 1);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !video.paused) seek(position);
  });
  for (const [i, r] of reels.entries()) {
    const b = document.createElement('button');
    b.innerHTML =
      '<img alt="" src="' +
      r.thumb +
      '"><span><b>' +
      r.name +
      '</b><time>' +
      stamp(r.start + r.focus) +
      '</time></span><small>' +
      label(i + 1) +
      '</small>';
    b.onclick = () => highlight(i);
    $('choices').append(b);
  }
  $('jumpBowl').onclick = () => {
    setRate(0.5);
    side('pair');
    choose(
      reels.findIndex((r) => r.key === 'bowl'),
      true
    );
    $('deck').scrollIntoView({ block: 'start' });
  };
  $('vocals').textContent =
    '全场 ' +
    q.voice +
    ' 个字由星澜做口型，另有 ' +
    q.respond +
    ' 个字留给台下。两次递麦共 ' +
    q.closed +
    ' 帧保持收声。快速连字仍会共用相近的嘴形。';
  $('instruments').textContent =
    '核对了 ' +
    q.drums +
    ' 次落槌、' +
    q.strums +
    ' 次过弦和 ' +
    q.piano +
    ' 次触键。依据混合录音编排触点和力度，吉他把位与琴键保留了表演设计。';
  $('ink').textContent =
    '全场有 ' +
    q.waves +
    ' 处颜色随声音铺开，' +
    q.observed +
    ' 处跟着录音中的重音，另两处配合开麦和踩踏板。精华保留 ' +
    q.flashes +
    ' 次。后段烟花与着色叠在一起，画面略密。';
  $('qa').textContent =
    '全场 ' +
    q.frames.toLocaleString('en-US') +
    ' 帧，抽查 ' +
    q.examined +
    ' 段声音与原录音的时间偏移，最大为 ' +
    q.time +
    ' 个采样点。48 处舞台的 144 个机位均可进入。';
  const trace = q.colors,
    begin = trace[0][0];
  $('coverage').textContent =
    (stats
      ? '竖屏 00:24.350 到 00:24.550，画面中高彩度像素从 '
      : '全场 02:16.033 到 02:16.233，画面中高彩度像素从 ') +
    trace[1][1] +
    '% 增至 ' +
    trace[4][1] +
    '%。按 ' +
    (stats ? '81 × 144' : '144 × 81') +
    ' 缩略帧统计，像素的红、绿、蓝三个通道中，最大值与最小值相差超过 86 就计入。';
  const x = (t) => 28 + (t - begin) * 330,
    y = (n) => 142 - n * 1.47;
  const d = trace.map(([t, n]) => x(t).toFixed(2) + ',' + y(n).toFixed(2)).join(' ');
  $('trace').innerHTML =
    '<defs><linearGradient id="light" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#61e7dd" stop-opacity=".29"/><stop offset="1" stop-color="#61e7dd" stop-opacity=".015"/></linearGradient></defs>' +
    [0, 25, 50, 75].map((n) => '<path d="M28 ' + y(n) + 'H493" stroke="#383847"/>').join('') +
    '<polygon fill="url(#light)" points="' +
    d +
    ' 484.5,142 28,142"/><polyline points="' +
    d +
    '" fill="none" stroke="#91edd5" stroke-linejoin="round" stroke-width="3"/>' +
    trace
      .map(
        ([t, n], i) =>
          '<circle cx="' +
          x(t) +
          '" cy="' +
          y(n) +
          '" r="' +
          ([1, 4, 7].includes(i) ? 5 : 3) +
          '" fill="' +
          ([1, 4, 7].includes(i) ? '#ffd57f' : '#91edd5') +
          '"/>'
      )
      .join('') +
    [1, 4, 7, 9]
      .map((i) => {
        const [t, n] = trace[i];
        return (
          '<text x="' +
          (x(t) - (i === 1 ? 20 : 0)) +
          '" y="' +
          (y(n) - 14) +
          '" text-anchor="middle" fill="#fff0d4">' +
          n +
          '%</text><text x="' +
          x(t) +
          '" y="164" fill="#acacba" text-anchor="middle">+' +
          (t - begin).toFixed(2) +
          's</text>'
        );
      })
      .join('');
  const pointX = (i) => 40 + (451 * i) / (stats.current.speed.length - 1);
  if (stats) {
    const { previous, current, selected } = stats;
    const i = selected - current.first;
    const describe = (q) => Math.abs(q).toFixed(1);
    $('goto').textContent = '定位到精华版 ↗';
    $('measure').textContent =
      '竖屏 35.78 秒，上版向下移动 ' +
      describe(previous.speed[i]) +
      ' 像素，下一帧却向上移了 ' +
      describe(previous.speed[i + 1]) +
      ' 像素。新版这两帧分别向下移动 ' +
      describe(current.speed[i]) +
      ' 和 ' +
      describe(current.speed[i + 1]) +
      ' 像素，随后逐渐抬头。';
    const value = (x, y) => x + ' → <b>' + y + '</b>';
    for (const { label, before: a, after: b } of stats.rows) {
      const row = document.createElement('tr');
      const col = [
        label,
        value(a.flagged, b.flagged),
        value(a.p99.toFixed(2), b.p99.toFixed(2)),
        value(a.peak.toFixed(1), b.peak.toFixed(1)),
      ];
      for (const html of col) {
        const td = document.createElement('td');
        td.innerHTML = html;
        row.append(td);
      }
      $('numbers').append(row);
    }
    const pointY = (d) => 142 - 6.85 * d;
    const curve = (s, tint) =>
      '<polyline fill="none" stroke="' +
      tint +
      '" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.75" points="' +
      s.speed.map((v, k) => pointX(k) + ',' + pointY(v)).join(' ') +
      '"/>' +
      '<circle cx="' +
      pointX(i) +
      '" cy="' +
      pointY(s.speed[i]) +
      '" r="4.4" fill="' +
      tint +
      '"/>';
    const note = (x, y, label, tint = '#acacba') =>
      '<text x="' + x + '" y="' + y + '" fill="' + tint + '" text-anchor="middle">' + label + '</text>';
    const peach = '#ffa779',
      green = '#91edd5';
    $('line').innerHTML =
      note(48, 18, '像素 / 帧') +
      note(399, 18, '━ 上版', peach) +
      note(467, 18, '━ 新版', green) +
      [-6, 0, 6, 12]
        .map(
          (v) =>
            '<path d="M40 ' +
            pointY(v) +
            'H491" stroke="' +
            (v ? '#383847' : '#6b6a7c') +
            '"/>' +
            note(19, pointY(v) + 4, v)
        )
        .join('') +
      '<path id="here" d="M0 34V188" stroke="#efebd4" stroke-opacity=".65" stroke-dasharray="4 4"/>' +
      curve(previous, peach) +
      curve(current, green) +
      [0, 6, 12, 18, 24]
        .map((k) =>
          note(pointX(k), 208, ((k + current.first) / 60).toFixed(2) + 's', k === i ? '#ffd57f' : undefined)
        )
        .join('');
    $('jumpSail').onclick = () => {
      setRate(0.25);
      side('pair');
      choose(
        reels.findIndex((r) => r.key === 'sail'),
        true
      );
      $('deck').scrollIntoView({ block: 'start' });
    };
    setRate(0.5);
  }
  const preset = reels.findIndex((r) => r.key === location.hash.slice(1));
  choose(preset < 0 ? (stats ? reels.findIndex((r) => r.key === 'sail') : 1) : preset);
})();

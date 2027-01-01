import { T, PI, sin, cos, abs, max, min, clip, mix } from './world.js';
import { buildSet, movieFor, films, parks } from './film.js';
import { City, EYE } from './collision.js';
import { concertClock } from './live/clock.js';
import { MAIN, sites, prepareVisit, durationAt } from './visit.js';

const $ = (id) => document.getElementById(id);
const V = T.Vector3;
const rideStops = { plane: 203, wheel: MAIN, palm: MAIN, coaster: 135, carousel: 122 };
const repeatShow = new Map([
  [100, '再选一次模型'],
  [101, '穿过时钟'],
  [103, '白兔出场'],
  [104, '再变一次'],
  [112, '再开一次锁'],
  [114, '再接一次'],
  [115, '再谢一次幕'],
  [117, '看见票根'],
  [119, '再喂一张票'],
  [130, '让玫瑰绽放'],
  [134, '梦见乐园'],
  [136, '月亮出摊'],
  [137, '再盖一次章'],
  [139, '让皮箱起飞'],
  [140, '买棒棒糖'],
  [141, '再寄一次信'],
  [142, '再跳一支舞'],
  [143, '开启派对'],
  [144, '再碰一次杯'],
  [145, '再收一颗糖'],
]);
const rides = new Set(['coaster', 'carousel', 'plane']);
const moveKeys = new Set([
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'KeyQ',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
]);
const nomotion = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer:coarse), (max-width:680px)');
export class Tour {
  constructor(engine, canvas, watch) {
    this.engine = engine;
    this.canvas = canvas;
    this.watch = watch;
    this.camera = new T.PerspectiveCamera(58, 1, 0.049, 320);
    this.keys = new Set();
    this.position = new V();
    this.vel = new V();
    this.pad = new T.Vector2();
    this.pointers = new Map();
    this.music = true;
    this.active = false;
    this.frame = this.frame.bind(this);
    const template = $('world-link');
    this.worldLinks = parks.map((target) => {
      const button = template.content.firstElementChild.cloneNode(true);
      button.id = 'switch-' + target.world;
      button.dataset.dest = target.home;
      button.querySelector('use').setAttribute('href', '#park-' + target.world);
      button.querySelector('span').textContent = target === films.spring ? '心愿广场' : target.title;
      button.title = '进入《' + target.title + '》';
      button.onclick = () => this.enter(target.home);
      template.before(button);
      return { button, target };
    });
    this.events();
  }
  enter(id, spot, resume, edition) {
    if (!sites.has(id)) id = MAIN;
    this.closePanels();
    this.cancel();
    this.release();
    this.active = true;
    // A visit from the player inherits the frame we left. Never mutate the
    // map's default time or a later visit would start in a different pose.
    this.site = { ...sites.get(id) };
    this.resume = resume;
    this.movie = movieFor(id);
    this.story = resume?.story ?? edition ?? this.site.cut ?? this.movie.world;
    this.offset = films[this.story].sceneOffset ?? films[this.story].pickup ?? 0;
    const night = this.movie === films.midnight;
    const timed = !!this.site.scene;
    if (timed && resume)
      this.site.pose = clip((films[this.story].setTime?.(resume.time) ?? resume.time) - this.offset - this.site.scene.start, 0, durationAt(id) - 0.0001);
    $('live-angle').hidden = !this.site.angles;
    $('watch-full').hidden = !night;
    $('watch-encore').hidden = this.movie !== films.concert || id !== this.movie.home || !!resume;
    $('watch-here').hidden = !resume && (!timed || id === this.movie.home);
    $('watch-here').textContent = resume ? '接着看' : '从本场看';
    $('watch').querySelector('span').textContent = night ? '短版' : timed ? '看全片' : '看动画';
    $('roam').hidden = false;
    $('roam').classList.toggle('dream', night);
    $('roam').classList.toggle('song', timed);
    $('roam').dataset.parkId = this.movie.world;
    $('roam').classList.remove('clean', 'traveled');
    $('stage').classList.remove('sleeping');
    document.body.classList.add('exploring');
    this.canvas.setAttribute('aria-label', this.site.title + '，拖动环视，WASD 移动');
    $('stage').setAttribute('aria-label', this.movie.title + ' · 场景漫游');
    if (!night && (!timed || this.movieTrack !== $(films[this.story].track))) this.movieTrack = null;
    if (this.story === 'encore') this.movieTrack = $('encoreTrack');
    document.title = this.site.title + ' · ' + this.movie.title;
    $('place-name').textContent = this.site.title;
    for (const { button, target } of this.worldLinks) button.hidden = target === this.movie;
    $('touch-tips').hidden = false;
    $('toast').hidden = true;
    this.scale = 1;
    this.resize();
    this.w = buildSet(this.engine, id, prepareVisit);
    this.basePalette = null;
    this.lastWeather = 0;
    this.elapsed = 0;
    this.dt = 0;
    this.pulse = 0;
    this.weather = 0;
    this.hit = -10;
    this.transition = 0;
    this.modal = null;
    this.cue = null;
    this.w.frame(this.site.pose, durationAt(id), this.baseClock());
    this.city = new City(this.w, this.site);
    this.home();
    this.setMusic(this.music || !$('music-prompt').hidden);
    if (this.site.angles && this.track.hasAttribute('src') && !(resume && this.music)) {
      this.track.currentTime = resume?.time ?? films[this.story].startFor?.(id) ?? this.site.scene.start;
    }
    this.resetTimer();
    if (spot) this.perform(spot);
    this.paint();
    this.then = performance.now();
    this.next = requestAnimationFrame(this.frame);
  }
  watchHere(keepPause = false) {
    if (this.resume) {
      const { story, time, muted, paused } = this.resume;
      const at = this.music && this.track && !this.track.paused ? this.track.currentTime : time;
      this.watch(story, at, { muted: !!muted && !this.music, paused: keepPause && paused && !this.music });
    } else if (this.site.scene && this.site.id !== this.movie.home) {
      this.watch(this.story, this.offset + this.site.scene.start);
    } else this.watch(this.story);
  }
  baseClock() {
    if (this.site.scene) return this.site.scene.start + this.site.pose;
    return this.movie.chapters[this.movie.ids.indexOf(this.site.id)][0] + this.site.pose;
  }
  release() {
    cancelAnimationFrame(this.next);
    if (this.w) this.w.free();
    this.w = null;
    this.city = null;
  }
  leave() {
    this.active = false;
    $('music-prompt').hidden = true;
    this.closePanels();
    this.cancel();
    this.release();
    clearTimeout(this.tipTimer);
    clearTimeout(this.toastTimer);
    this.track?.pause();
    if (this.track) this.track.loop = false;
    $('roam').hidden = true;
    $('toast').hidden = true;
  }
  size() {
    return $('stage').clientWidth / Math.max(1, $('stage').clientHeight);
  }
  resize() {
    const ratio = this.size(),
      maxPixels = touch.matches ? 1152000 : 2130000;
    const px = min(window.devicePixelRatio || 1, 2);
    const target = Math.min(1920, $('stage').clientWidth * px, Math.sqrt(maxPixels * ratio), 1920 * ratio);
    this.engine.resize(max(240, target * this.scale), this.scale < 0.79 ? 0 : 1, ratio);
    this.camera.aspect = ratio;
    this.cost = 0;
    this.frames = 0;
    this.focal();
  }
  focal() {
    const f = this.site?.fov || 57;
    const vfac = clip(1.4 / this.camera.aspect, 1, this.site?.id === 217 ? 2.86 : 1.88);
    this.baseFov = (2 * Math.atan(Math.tan((f * PI) / 360) * vfac) * 180) / PI;
    this.camera.fov = clip(this.baseFov * (this.zoom || 1), 22, 105);
    this.camera.updateProjectionMatrix();
  }
  setLook(eye, look) {
    this.position.fromArray(eye);
    const d = new V().fromArray(look).sub(this.position).normalize();
    this.pitch = Math.asin(clip(d.y, -1, 1));
    this.yaw = Math.atan2(-d.x, -d.z);
  }
  home() {
    const s = this.site;
    this.attached = null;
    this.goal = null;
    this.vel.set(0, 0, 0);
    this.stepOffset = 0;
    this.zoom = 1;
    this.w.performing = false;
    this.w.frame(s.pose, durationAt(s.id), this.baseClock() + this.elapsed);
    this.focal();
    let eye = s.eye,
      look = s.look;
    if (!eye) {
      const c = this.w.camera;
      eye = c.position.toArray();
      look = c.getWorldDirection(new V()).multiplyScalar(14).add(c.position).toArray();
    }
    if (s.angles) {
      this.floorY = this.w.concertLift;
      this.angle = 0;
      s.fov = Math.max(37, this.w.camera.fov + 2);
      this.focal();
      const local = ([x,y,z]) => [x, y - this.floorY, z];
      this.initialCamera = { label: '导播机位', eye: local(eye), look: local(look), fov: s.fov };
      this.showNextAngle();
    }
    const feet = s.type === 'walk' && this.city.safeSpot(...eye);
    this.setLook(feet || eye, look);
    this.fly = !feet;
    this.hit = -10;
    this.performanceStart = undefined;
    this.grounded = !!feet;
    this.touchTravel = false;
    this.targetMarker(null);
    this.modes();
  }
  showNextAngle() {
    const next = this.site.angles[this.angle] ?? this.initialCamera;
    $('live-angle').title = '换机位 · ' + next.label + '（X）';
    $('live-angle').setAttribute('aria-label', $('live-angle').title);
  }
  changeAngle() {
    if (!this.site.angles) return;
    this.angle = (this.angle + 1) % (this.site.angles.length + 1);
    const view = this.site.angles[this.angle - 1] ?? this.initialCamera;
    const raised = ([x,y,z]) => [x, y + this.w.concertLift, z];
    this.cancel();
    this.setLook(raised(view.eye), raised(view.look));
    this.zoom = 1;
    this.site.fov = view.fov;
    this.fly = true;
    this.grounded = false;
    this.stepOffset = 0;
    this.focal();
    this.modes();
    this.showNextAngle();
    this.note(view.label);
  }
  modes() {
    $('walk').setAttribute('aria-pressed', String(!this.fly && !this.attached));
    $('fly').setAttribute('aria-pressed', String(this.fly && !this.attached));
    $('vertical-tip').innerHTML = this.fly ? '<kbd>空格 / Q</kbd> 升降' : '<kbd>空格</kbd> 跳跃';
    $('down').hidden = !this.fly;
    $('walk').disabled = this.site.onlyAir === true;
    $('touch-lift').hidden = !!this.attached;
    $('pad').hidden = !!this.attached;
  }
  setFly(fly) {
    if (this.attached) this.exitSeat();
    if (!fly && this.site.onlyAir) {
      this.note('这里是空中场景，可以按空格上升、Q 下降');
      return;
    }
    if (this.fly === fly) return;
    if (!fly) {
      if (this.site.angles) {
        if (this.performanceStart != null && this.elapsed - this.performanceStart < durationAt(this.site.id) &&
          ['wind','air','wings'].includes(this.site.scene.id)) {
          this.note('升降台移动中，停稳后可步行');
          return;
        }
        this.city = new City(this.w, this.site);
        this.site.land = [0.556, this.w.concertLift + 1.903, this.site.id === 400 ? 3.79 : 2.377];
      }
      let landing = this.city.safeSpot(this.position.x, this.position.y - 0.41, this.position.z, 3.81);
      if (!landing && (this.site.land || this.site.type === 'walk'))
        landing = this.city.safeSpot(...(this.site.land || this.site.eye), 4);
      if (!landing) {
        this.note('脚下没有落脚点，飞近地面后再试');
        return;
      }
      this.position.fromArray(landing);
      this.grounded = true;
    }
    this.fly = fly;
    this.goal = null;
    this.vel.set(0, 0, 0);
    this.modes();
    if (touch.matches) this.note(fly ? '用右侧箭头升降' : '点击右侧箭头跳跃');
    else this.note(fly ? '飞行 · 空格上升，Q 下降' : '步行 · 空格跳跃');
  }
  jump() {
    if (!this.fly && this.grounded && !this.attached) {
      this.vel.y = 5.27;
      this.grounded = false;
    }
  }
  look(dx, dy) {
    this.yaw -= dx;
    this.pitch = clip(this.pitch - dy, -1.529, 1.529);
  }
  move(dt) {
    const on = (key) => (this.keys.has(key) ? 1 : 0);
    const side = on('KeyD') - on('KeyA') + this.pad.x,
      front = on('KeyW') - on('KeyS') - this.pad.y;
    const h = on('Space') - max(on('KeyQ'), on('ControlLeft'), on('ControlRight'));
    const boost = on('ShiftLeft') || on('ShiftRight');
    this.look((on('ArrowRight') - on('ArrowLeft')) * 1.78 * dt, (on('ArrowDown') - on('ArrowUp')) * 1.31 * dt);
    if (this.attached) return;
    const p = this.position,
      v = this.vel;
    const speed = (this.fly ? 7.81 : 4.08) * (boost ? 2.11 : 1) * (this.fly ? this.site.speed || 1 : 1);
    let x = side * cos(this.yaw) - front * sin(this.yaw),
      z = -front * cos(this.yaw) - side * sin(this.yaw);
    if (side || front) this.goal = null;
    if (this.goal) {
      const dx = this.goal.x - p.x,
        dz = this.goal.z - p.z,
        d = Math.hypot(dx, dz);
      if (d < 0.2) this.goal = null;
      else {
        x = (dx / d) * min(1, d * 3);
        z = (dz / d) * min(1, d * 3);
      }
    }
    const lim = max(1, Math.hypot(x, z));
    const k = 1 - Math.exp(-dt * 16.4);
    v.x = mix(v.x, (speed * x) / lim, k);
    v.z = mix(v.z, (speed * z) / lim, k);
    if (this.fly) {
      v.y = mix(v.y, h * speed * 0.83, k);
      const n = max(1, Math.ceil(abs(v.y * dt) / 0.092));
      for (let i = 0; i < n; i++) {
        const y = p.y + (v.y * dt) / n;
        if (this.city.canFly(p.x, y, p.z)) p.y = y;
        else {
          v.y = 0;
          break;
        }
      }
    } else {
      const old = p.y;
      v.y = max(-13, v.y - dt * 13.84);
      const next = old + v.y * dt;
      const ground = this.city.support(p.x, p.z, old - EYE + 0.08);
      if (v.y > 0 && this.city.intersects(p.x, p.z, old + 0.042, next + 0.085)) v.y = 0;
      else if (next - EYE <= ground) {
        p.y = ground + EYE;
        v.y = 0;
        this.grounded = true;
      } else {
        p.y = next;
        this.grounded = false;
      }
      if (p.y < this.city.floorLimit + 0.38) {
        this.home();
        return;
      }
    }
    if (Math.hypot(v.x, v.z) > 0.012) {
      const before = p.y;
      const moved = this.city.move(p, v.x * dt, v.z * dt, this.fly);
      if (!moved && this.goal) this.goal = null;
      if (moved && this.grounded) this.pulse += Math.hypot(v.x, v.z) * dt * 2.43;
      if (!this.fly) this.stepOffset = clip(this.stepOffset + before - p.y, -0.31, 0.32);
    }
    this.stepOffset *= Math.exp(-dt * 14);
  }
  pose() {
    if (this.performanceStart !== undefined) {
      const t = this.elapsed - this.performanceStart;
      return min(t, durationAt(this.site.id) - 0.063);
    }
    if (this.site.id === MAIN && this.elapsed - this.hit < 2.66) return max(0, this.elapsed - this.hit);
    return this.site.pose;
  }
  focusSeat() {
    if (!this.attached) return;
    const w = this.w;
    if (rides.has(this.attached)) {
      if (this.attached === 'plane') this.position.set(-0.723, 1.197, 0.042);
      else if (this.attached === 'coaster') this.position.set(0.685, 3.051, 0.612);
      else this.position.set(0.474, 2.693, 0.395);
      this.car.localToWorld(this.position);
      this.car.getWorldQuaternion(this.seatRotation);
    }
    if (this.attached === 'wheel') {
      this.position.set(0, 0.516, 0.788);
      this.car.localToWorld(this.position);
    }
    if (this.attached === 'palm') {
      const girl = w.cast[1];
      girl.root.getWorldPosition(this.position);
      this.position.add(new V(-0.648, 2.433, 4.318));
    }
  }
  exitSeat() {
    if (!this.attached) return;
    const { p, pitch, yaw, fly } = this.saved;
    this.attached = null;
    this.car = null;
    this.position.copy(p);
    this.pitch = pitch;
    this.yaw = yaw;
    this.fly = fly;
    this.zoom = this.saved.zoom;
    this.focal();
    this.grounded = !fly;
    this.modes();
  }
  ride(kind) {
    const stop = rideStops[kind];
    if (this.site.id !== stop) {
      this.enter(stop, kind);
      return;
    }
    this.exitSeat();
    this.goal = null;
    this.hit = -10;
    this.saved = { p: this.position.clone(), pitch: this.pitch, yaw: this.yaw, fly: this.fly, zoom: this.zoom };
    this.attached = kind;
    this.vel.set(0, 0, 0);
    this.w.frame(this.site.pose, durationAt(stop), this.baseClock() + this.elapsed);
    if (rides.has(kind)) {
      this.car = this.w.vehicle;
      this.seatRotation = new T.Quaternion();
      this.focusSeat();
      this.yaw = kind === 'plane' ? -0.807 : kind === 'carousel' ? -1.77 : -1.575;
      this.pitch = kind === 'plane' ? -0.476 : kind === 'carousel' ? -0.251 : -0.403;
      this.zoom = kind === 'plane' ? 1.083 : kind === 'carousel' ? 1.32 : 1.493;
      this.focal();
      this.modes();
      this.traveled();
      this.note(
        kind === 'plane'
          ? '纸飞机 · 拖动环视，按 E 落地'
          : kind === 'carousel'
            ? '旋转木马 · 拖动环视'
            : '过山车 · 拖动环视'
      );
      return;
    }
    if (kind === 'wheel') {
      const v = new V();
      this.car = this.w.ferris.cars.reduce((a, b) =>
        a.getWorldPosition(v).y < b.getWorldPosition(new V()).y ? a : b
      );
    }
    this.focusSeat();
    this.zoom = kind === 'palm' ? 1.2 : 1.08;
    this.focal();
    if (kind === 'wheel') this.setLook(this.position.toArray(), [0, 4.88, 1]);
    else
      this.setLook(this.position.toArray(), [
        this.position.x - 0.043,
        this.position.y - 0.421,
        this.position.z - 4.3,
      ]);
    this.modes();
    this.traveled();
    this.note(kind === 'wheel' ? '摩天轮 · 拖动环视' : '掌心 · 拖动环视');
  }
  perform(action) {
    this.closePanels();
    this.cancel();
    if (Object.hasOwn(rideStops, action)) this.ride(action);
    else if (action === 'replay') {
      if (!repeatShow.has(this.site.id) && !this.site.scene) return;
      if (this.site.angles) {
        if (this.music) this.track.currentTime = films[this.story].startFor?.(this.site.id) ?? this.site.scene.start;
        if (['wind','air','wings'].includes(this.site.scene.id)) this.setFly(true);
      }
      this.performanceStart = this.elapsed;
      this.traveled();
    } else if (action === 'nightCatch') {
      this.enter(114);
      this.performanceStart = 0;
    } else if (typeof action === 'function') action();
    else if (action === 'full') this.watch('full');
    else if (action === 'leave') this.exitSeat();
    else if (action === 'circus') this.enter(102);
    else if (action === 'catch') {
      if (this.site.id !== MAIN) this.enter(MAIN);
      this.home();
      this.hit = this.elapsed;
    } else if (action === 'view') {
      if (this.site.id !== MAIN) this.enter(MAIN);
      this.home();
      this.setFly(true);
      this.setLook([-6.1, 13.54, 24.33], [0, 7.35, 0]);
      this.zoom = 0.811;
      this.focal();
    } else if (action === 'home') this.home();
    else if (typeof action === 'number') this.enter(action);
  }
  nearby() {
    if (this.attached)
      return {
        title: {
          plane: '回到地面',
          wheel: '离开摩天轮',
          palm: '回到地面',
          coaster: '离开过山车',
          carousel: '离开木马',
        }[this.attached],
        action: 'leave',
      };
    let best = 3.65,
      cue = null;
    for (const s of this.w.pins) {
      const d = Math.hypot(s.x - this.position.x, s.y - this.position.y, s.z - this.position.z);
      if (d < best && d < (s.radius ?? 3.65)) {
        cue = s;
        best = d;
      }
    }
    if (
      this.site.id === MAIN &&
      !cue &&
      this.position.z < 8 &&
      this.position.z > 3.8 &&
      abs(this.position.x) < 3.27
    )
      cue = { title: '去手心', action: 'palm' };
    if (
      this.site.id === MAIN &&
      !cue &&
      this.position.z > 14 &&
      this.position.z < 18 &&
      abs(this.position.x) < 3.2 &&
      this.elapsed - this.hit > 3
    )
      cue = { title: '再接一次', action: 'catch' };
    const id = this.site.id;
    if (!cue && id === 135) cue = { title: '坐过山车', action: 'coaster' };
    if (!cue && id === 122) cue = { title: '坐上木马', action: 'carousel' };
    if (
      !cue &&
      (repeatShow.has(id) || this.site.scene) &&
      (this.performanceStart === undefined || this.elapsed - this.performanceStart >= durationAt(id))
    ) {
      cue = { title: repeatShow.get(id) ?? this.site.action ?? '重演这一场', action: 'replay' };
    }
    return cue;
  }
  weatherCycle() {
    this.weather = (this.weather + 1) % 4;
    this.note(['场景原色', '日光', '晚霞', '星夜'][this.weather]);
  }
  paint(delta = 0) {
    const w = this.w,
      c = this.camera,
      t = this.pose(),
      g = this.baseClock() + this.elapsed;
    if (this.movie === films.midnight) {
      const score = this.track === $('ztTrack') ? films.zt : films.full;
      w.beat = this.music && this.track ? score.beatAt(this.track.currentTime) : undefined;
    }
    const length = durationAt(this.site.id);
    const clock =
      this.site.scene && this.performanceStart != null
        ? this.site.scene.start + t + max(0, this.elapsed - this.performanceStart - length)
        : g;
    w.performing = this.performanceStart != null && this.elapsed - this.performanceStart < length;
    let picture = t;
    if (this.site.angles) {
      const song = films[this.story];
      const syncConcert = (w.syncConcert ??= concertClock());
      const at = syncConcert(
        this.music && !this.track.paused ? this.track.currentTime : undefined,
        this.track?.seeking ? 0 : delta
      );
      // A highlight can reuse a camera from a different chorus. Only
      // transfer its beat offset while we are in the matching set.
      const cue = at == null ? null : song.stageCue?.(at);
      w.concertTime = at == null ? undefined : song.originalTime?.(at) ?? at;
      w.venueTime = cue?.time ?? at;
      const local = w.venueTime == null ? -1 : w.venueTime - this.site.scene.start;
      w.followingSong = local >= 0 && local < length;
      w.beatOffset = w.followingSong ? (cue?.beatOffset ?? 0) : 0;
      if (w.followingSong) picture = local;
    }
    w.frame(picture, length, clock);
    if (this.site.angles && this.fly) {
      this.position.y += w.concertLift - this.floorY;
      this.floorY = w.concertLift;
    }
    // Update character collision boxes while a trick or a ride is moving.
    if (w.cast.length && (this.movie !== films.spring || this.elapsed - this.hit < 2.74)) this.city.cast(w);
    if (this.weather) {
      w.theme(['', 'day', 'rose', 'night'][this.weather]);
      w.shadow = this.weather === 3 ? 0.21 : this.baseShadow;
      if (w.seaMesh) w.waterColor = [0, 0x1ca6d3, 0xbb718e, 0x242565][this.weather];
    } else {
      if (!this.basePalette) {
        this.basePalette = w.palette.slice();
        this.baseShadow = w.shadow;
        this.baseWater = w.waterColor;
      }
      if (this.lastWeather) {
        w.palette = this.basePalette.slice();
        w.shadow = this.baseShadow;
        w.waterColor = this.baseWater;
      }
    }
    this.lastWeather = this.weather;
    w.fx.streak = 0;
    w.fx.flash = 0;
    w.fx.focus = 0;
    w.fx.vignette = 0.33;
    this.focusSeat();
    const shake =
      nomotion.matches || this.fly || !this.grounded || this.attached
        ? 0
        : min(0.023, Math.hypot(this.vel.x, this.vel.z) * 0.0048);
    c.position.copy(this.position);
    c.position.y += shake * sin(this.pulse * 2) + this.stepOffset;
    c.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    if (rides.has(this.attached)) c.quaternion.premultiply(this.seatRotation);
    const shot = w.camera;
    w.camera = c;
    this.engine.draw(w, clock);
    w.camera = shot;
    this.targetMarker(this.goal);
    const cue = this.nearby();
    if (cue?.title !== this.cue?.title || $('interact').hidden === !!cue) {
      $('interact').hidden = !cue;
      if (cue) $('interact').querySelector('span').textContent = cue.title;
    }
    this.cue = cue;
    this.updateSun();
  }
  updateSun() {
    const night = this.w.palette[6] > 0.48;
    $('sun-shape').style.display = night ? 'none' : '';
    $('moon-shape').style.display = night ? '' : 'none';
  }
  targetMarker(goal) {
    const marker = $('destination');
    if (!goal) {
      marker.hidden = true;
      return;
    }
    const p = new V(goal.x, goal.y + 0.041, goal.z).project(this.camera);
    marker.hidden = p.z > 1 || p.z < 0 || abs(p.x) > 1 || abs(p.y) > 1;
    marker.style.left = (p.x + 1) * 50 + '%';
    marker.style.top = (1 - p.y) * 50 + '%';
  }
  frame(now) {
    if (!this.active) return;
    this.next = requestAnimationFrame(this.frame);
    const delta = (now - this.then) / 1000;
    this.then = now;
    if (document.hidden || this.modal || !(delta > 0)) return;
    const dt = min(0.083, delta);
    this.elapsed += dt;
    const n = Math.ceil(dt * 90);
    for (let i = 0; i < n; i++) this.move(dt / n);
    this.paint(delta);
    if (delta < 0.315) {
      this.cost += delta;
      this.frames++;
    }
    if (this.cost > 3.1) {
      const fps = this.frames / this.cost;
      if (fps < 31 && this.scale > 0.57) {
        this.scale *= 0.816;
        this.resize();
      }
      this.frames = 0;
      this.cost = 0;
    }
  }
  photo() {
    this.paint();
    const file = this.site.title + '-' + Date.now() + '.png';
    this.canvas.toBlob((blob) => {
      if (!blob) {
        this.note('浏览器未能生成照片');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      this.note('已拍下无界面照片');
    }, 'image/png');
  }
  setMusic(on) {
    const prompt = $('music-prompt');
    prompt.hidden = true;
    const track =
      this.movie === films.midnight
        ? this.movieTrack === $('ztTrack')
          ? this.movieTrack
          : $('nightTrack')
        : this.movieTrack || $(this.movie.track ?? 'track');
    if (!track.hasAttribute('src')) {
      if (on) this.note('未载入配乐，可在影片中拖入本地录音');
      on = false;
    }
    if (track !== this.track) {
      this.track?.pause();
      track.currentTime = 0;
    }
    this.track = track;
    track.muted = false;
    track.loop = true;
    track.volume = 0.58;
    if (on)
      track.play().catch((error) => {
        // A scene change or a manual pause can cancel a pending play().
        if (!this.active || this.track !== track || !this.music || error.name === 'AbortError') return;
        this.setMusic(false);
        if (error.name === 'NotAllowedError') prompt.hidden = false;
      });
    else track.pause();
    this.music = on;
    $('roam-sound').setAttribute('aria-pressed', String(on));
    $('roam-sound').setAttribute('aria-label', on ? '关闭音乐' : '开启音乐');
    $('roam-sound').title =
      (on ? '关闭' : '播放') +
      (this.movie === films.midnight ? ' ZT《荒诞乐园》' : this.movie === films.concert ? '《' + this.movie.title + '》' : this.site.scene ? '《太阳当空照》' : '音乐') +
      '（B）';
    $('sound-slash').style.display = on ? 'none' : '';
  }
  note(str) {
    $('toast').textContent = str;
    $('toast').hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => ($('toast').hidden = true), 1860);
  }
  resetTimer() {
    clearTimeout(this.tipTimer);
    this.tipTimer = setTimeout(() => $('roam').classList.add('traveled'), 7300);
  }
  traveled() {
    $('roam').classList.add('traveled');
  }
  renderMap(park) {
    const movie = films[park];
    const dark = movie === films.midnight;
    const places = $('places'),
      actions = $('shortcuts');
    places.replaceChildren();
    actions.replaceChildren();
    document
      .querySelectorAll('[data-park]')
      .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.park === park)));
    actions.classList.toggle('midnight', dark);
    const school = movie === films.school;
    actions.classList.toggle('song', school || movie === films.concert);
    const options = movie === films.concert
      ? [['看全场', () => this.watch('live')], ['精华 60 秒', () => this.watch('encore')], ['霓虹巡游', 421], ['吉他独奏', 429], ['跨年烟花', 445]]
      : school
      ? this.schoolActions()
      : dark
        ? [
            ['午夜入口', 102],
            ['坐过山车', 'coaster'],
            ['坐上木马', 'carousel'],
            ['再接一次', 'nightCatch'],
            ['完整 MV', 'full'],
          ]
        : [
            ['回到桥头', 17],
            ['坐摩天轮', 'wheel'],
            ['去手心', 'palm'],
            ['再接一次', 'catch'],
            ['空中全景', 'view'],
          ];
    for (const [title, type] of options) {
      const q = document.createElement('button');
      q.textContent = title;
      q.dataset.action = typeof type === 'function' ? 'play-' + park : type;
      q.onclick = () => this.perform(type);
      actions.append(q);
    }
    const entries = [...sites.values()].filter((s) => movieFor(s.id) === movie);
    for (const s of entries) {
      const btn = document.createElement('button');
      const label = document.createElement('span');
      if (window.thumbnails?.[s.id]) {
        const img = new Image();
        img.alt = '';
        img.src = window.thumbnails[s.id];
        img.draggable = false;
        btn.append(img);
      }
      label.textContent = s.title;
      btn.append(label);
      btn.dataset.place = s.id;
      btn.title = s.title + ' · ' + (s.type === 'fly' ? '空中出发' : '步行出发');
      if (this.site.id === s.id) {
        btn.setAttribute('aria-current', 'true');
        const mark = document.createElement('b');
        mark.textContent = '在这里';
        btn.append(mark);
      }
      btn.onclick = () => this.perform(s.id);
      places.append(btn);
    }
    places.scrollTop = 0;
    if (this.modal?.open) this.showCurrentPlace();
  }
  showCurrentPlace() {
    const active = $('places').querySelector('[aria-current]');
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  schoolActions() {
    const options = [
      ['明天小学', 203],
      ['坐纸飞机', 'plane'],
      ['看影子', 238],
      ['写封信', 233],
      ['看全片', () => this.watch('sun')],
    ];
    if (this.movie === films.school && this.site.mate != null) {
      const target = this.site.mate;
      // A matched shot and a regular shortcut can point to the same room.
      const at = options.findIndex(([, id]) => id === target);
      if (at >= 0) [options[2], options[at]] = [options[at], options[2]];
      options[2] = ['对照 · ' + sites.get(target).title, target];
    }
    return options;
  }
  openPanel(id) {
    if (this.modal) {
      this.closePanels();
      return;
    }
    if (document.pointerLockElement) document.exitPointerLock();
    this.cancel();
    if (id === 'atlas') this.renderMap(this.movie.world);
    this.modal = $(id);
    this.modal.showModal();
    if (id === 'atlas') this.showCurrentPlace();
  }
  closePanels() {
    if (this.modal?.open) this.modal.close();
    this.modal = null;
  }
  cancel() {
    this.keys.clear();
    this.vel.set(0, 0, 0);
    this.goal = null;
    this.pointers.clear();
    this.canvas.classList.remove('panning');
    this.stickId = null;
    this.pad.set(0, 0);
    $('thumb').style.transform = '';
  }
  events() {
    const c = this.canvas;
    const active = () => this.active && !this.modal;
    $('live-angle').onclick = () => this.changeAngle();
    $('watch').onclick = () => this.watch(this.story === 'encore' ? 'live' : this.story);
    $('watch-full').onclick = () => this.watch('full');
    $('watch-encore').onclick = () => this.watch('encore');
    $('watch-here').onclick = () => this.watchHere();
    $('map-button').onclick = () => this.openPanel('atlas');
    $('help-button').onclick = () => this.openPanel('guide');
    $('photo-button').onclick = () => this.photo();
    $('time-button').onclick = () => this.weatherCycle();
    $('roam-sound').onclick = () => this.setMusic(!this.music);
    $('music-prompt').onclick = () => this.setMusic(true);
    // Touch activation is available on release. Never undo a manual mute.
    $('stage').addEventListener('pointerup', (e) => {
      if (active() && !$('music-prompt').hidden && !e.target.closest('button')) this.setMusic(true);
    });
    $('interact').onclick = () => this.cue && this.perform(this.cue.action);
    $('walk').onclick = () => this.setFly(false);
    $('fly').onclick = () => this.setFly(true);
    $('home-button').onclick = () => this.perform('home');
    $('screen-button').onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen)
        document.documentElement.requestFullscreen().catch(() => this.note('当前浏览器不支持全屏'));
      else this.note('可用浏览器菜单进入全屏');
    };
    $('lock-button').onclick = () => {
      this.closePanels();
      if (c.requestPointerLock) c.requestPointerLock()?.catch(() => this.note('可按住鼠标拖动环视'));
      else this.note('可按住鼠标拖动环视');
    };
    for (const dialog of [$('atlas'), $('guide')]) {
      dialog.addEventListener('close', () => {
        if (this.modal === dialog) this.modal = null;
      });
      dialog.addEventListener('click', (e) => {
        if (e.target.closest('[data-dismiss]')) this.closePanels();
        if (e.target === dialog) {
          const b = dialog.getBoundingClientRect();
          if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
            this.closePanels();
        }
      });
    }
    for (const btn of document.querySelectorAll('[data-park]'))
      btn.onclick = () => this.renderMap(btn.dataset.park);
    window.addEventListener('keydown', (e) => {
      if (!this.active || e.metaKey || e.altKey) return;
      if (this.modal) {
        if (e.code === 'KeyM' || e.code === 'Slash') this.closePanels();
        return;
      }
      if (e.ctrlKey && e.code !== 'ControlLeft' && e.code !== 'ControlRight') return;
      if (moveKeys.has(e.code)) {
        if (!$('music-prompt').hidden) this.setMusic(true);
        this.keys.add(e.code);
        e.preventDefault();
        this.traveled();
        if (e.code === 'Space' && !e.repeat) this.jump();
        return;
      }
      if (e.repeat) return;
      const fn = {
        KeyV: () => this.watchHere(true),
        KeyX: () => this.changeAngle(),
        KeyF: () => this.setFly(!this.fly),
        KeyR: () => this.perform('home'),
        KeyM: () => this.openPanel('atlas'),
        KeyL: () => (document.pointerLockElement ? document.exitPointerLock() : $('lock-button').click()),
        KeyB: () => this.setMusic(!this.music),
        KeyG: () => $('screen-button').click(),
        KeyT: () => this.weatherCycle(),
        KeyP: () => this.photo(),
        KeyH: () => $('roam').classList.toggle('clean'),
        KeyE: () => this.cue && this.perform(this.cue.action),
        Slash: () => this.openPanel('guide'),
        Escape: () => {
          this.exitSeat();
          $('roam').classList.remove('clean');
        },
      }[e.code];
      if (fn) {
        e.preventDefault();
        fn();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.cancel());
    window.addEventListener('resize', () => {
      if (this.active) this.resize();
    });
    document.addEventListener('visibilitychange', () => {
      if (!this.active) return;
      this.cancel();
      if (document.hidden) this.track.pause();
      else if (this.music) this.setMusic(true);
    });
    c.addEventListener('webglcontextlost', (e) => {
      if (this.active) {
        e.preventDefault();
        this.note('图形环境暂时不可用，正在恢复');
      }
    });
    c.addEventListener('webglcontextrestored', () => {
      if (this.active) location.reload();
    });
    c.addEventListener('contextmenu', (e) => {
      if (active()) e.preventDefault();
    });
    c.addEventListener(
      'wheel',
      (e) => {
        if (!active()) return;
        e.preventDefault();
        this.zoom = clip(this.zoom * Math.exp(e.deltaY * 0.0011), 0.37, 1.53);
        this.focal();
      },
      { passive: false }
    );
    document.addEventListener('mousemove', (e) => {
      if (active() && document.pointerLockElement === c) this.look(e.movementX * 0.0024, e.movementY * 0.0024);
    });
    c.addEventListener('pointerdown', (e) => {
      if (!active() || document.pointerLockElement) return;
      c.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, drag: false });
      c.classList.add('panning');
      if (this.pointers.size > 1) for (const p of this.pointers.values()) p.drag = true;
    });
    c.addEventListener('pointermove', (e) => {
      if (!active()) return;
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      if (this.pointers.size === 1) {
        if (!p.drag && Math.hypot(dx, dy) < 3) return;
        p.drag = true;
        const k = (e.pointerType === 'touch' ? 0.0051 : 0.00396) * this.zoom;
        this.look(dx * k, dy * k);
        this.traveled();
      } else {
        const q = [...this.pointers.values()].find((t) => t !== p);
        const ratio =
          max(7, Math.hypot(q.x - p.x, q.y - p.y)) / max(7, Math.hypot(q.x - e.clientX, q.y - e.clientY));
        this.zoom = clip(this.zoom * ratio, 0.37, 1.53);
        this.focal();
      }
      p.x = e.clientX;
      p.y = e.clientY;
    });
    const release = (e) => {
      const p = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (!this.pointers.size) c.classList.remove('panning');
      if (!active() || e.type !== 'pointerup' || !p || p.drag || e.button !== 0) return;
      if (this.attached || this.fly) return;
      const b = c.getBoundingClientRect();
      const ndc = { x: ((e.clientX - b.left) * 2) / b.width - 1, y: 1 - ((e.clientY - b.top) * 2) / b.height };
      this.goal = this.city.project(this.camera, ndc);
      if (!this.goal && e.pointerType === 'touch') this.note('划动看四周，摇杆可移动');
      if (this.goal) this.traveled();
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(type, release);
    const pad = $('pad');
    const stick = (e) => {
      if (this.stickId !== e.pointerId) return;
      const r = pad.getBoundingClientRect();
      const k = r.width * 0.328;
      this.pad
        .set((e.clientX - r.left - r.width / 2) / k, (e.clientY - r.top - r.height / 2) / k)
        .clampLength(0, 1);
      $('thumb').style.transform = 'translate(' + this.pad.x * k + 'px,' + this.pad.y * k + 'px)';
    };
    pad.onpointerdown = (e) => {
      pad.setPointerCapture(e.pointerId);
      this.stickId = e.pointerId;
      stick(e);
      this.traveled();
    };
    pad.onpointermove = stick;
    pad.onlostpointercapture = () => {
      this.stickId = null;
      this.pad.set(0, 0);
      $('thumb').style.transform = '';
    };
    for (const [id, key] of [
      ['up', 'Space'],
      ['down', 'KeyQ'],
    ]) {
      const b = $(id);
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        this.keys.add(key);
        if (id === 'up') this.jump();
      };
      b.onlostpointercapture = () => this.keys.delete(key);
    }
  }
}

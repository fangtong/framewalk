import { PI, sin, cos, tint } from './world.js';
import { label, words } from './type.js';
import { pot } from './town.js';
import { skyline, tree, clouds } from './sky/campus.js';
import { clock, bird, flower, plane } from './sky/props.js';

const warm = 0xffedc1,
  wood = 0x94543c,
  ink = 0x215c5e;
export function bookcase(w, x, y, z, angle = 0, size = 1, night = false) {
  const n = w.node(x, y, z, size).rot(0, angle),
    frame = night ? 0x513743 : wood;
  for (const d of [-1, 1]) n.box(1.55 * d, 1.667, 0, 0.13, 3.39, 0.78, frame);
  n.box(0, 1.691, -0.352, 3.07, 3.36, 0.117, night ? 0x323346 : 0x663d37);
  for (let i = 0; i < 5; i++) {
    const h = i * 0.794 + 0.143;
    n.box(0, h, 0, 3.25, 0.119, 0.835, frame);
    if (i === 4) break;
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * 0.209,
        height = w.world.rand(0.391, 0.656);
      const c = [0xc87044, 0x45899b, 0xdfaf59, 0x774260, 0x67824e, 0xd2b793][(i * 5 + j * 5) % 6];
      n.box(x, h + height / 2 + 0.067, 0.073, 0.195, height, 0.497, night ? tint(c, 0.62) : c).box(
        x,
        h + 0.176,
        0.334,
        0.15,
        0.043,
        0.016,
        warm
      );
    }
  }
  pot(n, -1.037, 3.39, -0.025, 0.523);
  return n;
}
function door(w, x, z, name, dest, angle = PI, night = false, radius = 2.78) {
  const n = w.node(x, 0, z).rot(0, angle);
  const frame = night ? 0x775345 : wood;
  n.box(0, 1.83, 0, 2.46, 3.66, 0.215, frame)
    .box(0, 1.737, 0.116, 2.131, 3.451, 0.069, night ? 0x433039 : 0xc57d47)
    .box(0, 2.58, 0.155, 1.743, 1.198, 0.04, night ? 0x376082 : 0x72bec8, 0, 0, 0, 0.19)
    .box(0, 2.62, 0.192, 0.058, 1.19, 0.052, frame)
    .box(0, 2.58, 0.201, 1.74, 0.062, 0.05, frame)
    .box(-0.803, 1.413, 0.204, 0.168, 0.366, 0.097, 0x593b34)
    .box(-0.67, 1.433, 0.324, 0.434, 0.092, 0.091, 0xffbd45)
    .box(0, 3.83, 0.082, 2.31, 0.618, 0.176, 0x245669);
  label(n, name, 0, 3.845, 0.18, 1.976, 0.397, null, '#fff5c1');
  w.pins.push({ x: x + 0.48 * sin(angle), y: 1.6, z: z + 0.48 * cos(angle), title: name, action: dest, radius });
}
function planks(w, width, depth, center, night) {
  w.box(0, -0.244, center, width, 0.309, depth, wood);
  const rows = Math.ceil(depth / 0.852),
    spacing = depth / rows;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < 5; j++)
      w.box(
        ((j - 2) * width) / 5,
        -0.054,
        center + (i - (rows - 1) / 2) * spacing,
        width / 5 - 0.009,
        0.106,
        spacing - 0.009,
        tint(night ? 0x573e43 : 0xb88054, w.world.rand(0.88, 1.04))
      );
}
export function chalkboard(w, x, y, z, angle = PI) {
  const n = w.node(x, y, z).rot(0, angle);
  n.box(0, 0, 0, 6.8, 2.92, 0.163, wood)
    .box(0, 0, 0.09, 6.56, 2.684, 0.094, 0x174b45)
    .box(0, -1.39, 0.176, 6.879, 0.139, 0.419, 0xc28b51);
  const chalk = { res: 23, flat: true, stroke: false, face: 0xffedb7, bottom: 0xe7edcd, lit: 0.63, spacing: 1.189 };
  words(n, '第一课', -1.694, 0.78, 0.152, 0.378, chalk);
  words(n, '明天', -0.52, -0.214, 0.152, 0.747, chalk);
  n.box(-0.51, -0.76, 0.172, 2.24, 0.035, 0.026, 0xffefa9, 0, 0, 0, -0.033, 0.579);
  for (let j = 0; j < 5; j++) n.box(1.586 + 0.27 * j, -1.24, 0.23, 0.217, 0.079, 0.089, j % 2 ? warm : 0xffcf65);
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    n.box(2.17 + 0.485 * sin(a), 0.18 + 0.485 * cos(a), 0.16, 0.127, 0.044, 0.026, 0xffe69c, 0, 0, -a, 0.58);
    if (i % 4 === 0)
      n.box(2.17 + 0.742 * sin(a), 0.18 + 0.742 * cos(a), 0.16, 0.042, 0.249, 0.024, 0xffe69c, 0, 0, -a, 0.6);
  }
  return n;
}
// The film camera needs an open fourth wall for reverse angles. Close that
// wall when walking, and put a real exit to the next set in each room.
export function closeRoom(w, night = false, other = 209, back = 9.06) {
  const upper = night ? 0x434867 : 0xf2d4a3,
    lower = night ? 0x302b48 : 0x36948d;
  const n = w.node(0, 0, back);
  n.box(0, 3.014, 0, 15.828, 6.029, 0.298, upper)
    .box(0, 0.557, -0.121, 15.87, 1.141, 0.145, lower)
    .box(0, 1.17, -0.154, 15.87, 0.117, 0.154, wood)
    .box(0, 6.143, -6.38, 16.02, 0.341, 13.847, night ? 0x33354f : 0xf4d29e);
  for (const d of [-1, 1]) {
    n.box(d * 7.86, 3.012, -2.56, 0.377, 6.024, 5.14, upper).box(
      d * 7.713,
      0.571,
      -2.56,
      0.231,
      1.184,
      5.14,
      lower
    );
    n.box(d * 3.895, 5.92, -6.013, 0.46, 0.146, 8.34, night ? 0x8796b8 : 0xfff2ca, 0, 0, 0, night ? 0.3 : 0.93);
  }
  door(w, -5.456, back - 0.206, '明天小学', 203, PI, night);
  door(
    w,
    5.454,
    back - 0.206,
    other === 234 ? '晨光站台' : other === 251 ? '再听一遍' : other === 240 ? '回到课堂' : '翻开本子',
    other,
    PI,
    night
  );
  if (night) {
    bookcase(w, 0, 0, back - 0.674, PI, 1.282, true);
    for (const d of [-1, 1]) pot(w, d * 3.03, 0, back - 0.938, 1.093);
  } else chalkboard(w, 0, 2.908, back - 0.231);
  bookcase(w, -7.004, 0, 3.041, PI / 2, 1.063, night);
  bookcase(w, 7.006, 0, 3.047, -PI / 2, 1.051, night);
}
// Approach the desk from the upper gallery. The two side flights lead
// to the doors and the front steps let the visitor walk up to the keys.
function landing(w) {
  const rise = 0.27,
    tread = 0.48,
    count = 7;
  const h = count * rise,
    edge = 6.117,
    depth = 1.452;
  const top = edge + depth / 2;
  for (let j = 0; j < count; j++) {
    const y = rise * (j + 1),
      z = edge - tread * (count - j - 0.5);
    w.box(0, y / 2, z, 6.641, y, tread - 0.001, 0x69484b).box(
      0,
      y - 0.026,
      z - tread / 2 + 0.021,
      6.65,
      0.051,
      0.043,
      0xc78b67
    );
  }
  w.box(0, h / 2, top, 6.641, h, depth, 0x654252);
  for (let i = 0; i < 8; i++)
    w.box(0, h + 0.005, edge + (depth * (i + 0.5)) / 8, 6.57, 0.01, depth / 8 - 0.01, i % 2 ? 0x725059 : 0x805b5a);
  for (const d of [-1, 1]) {
    for (let j = 1; j < count; j++) {
      const y = rise * (count - j),
        x = d * (3.321 + tread * (j - 0.5));
      w.box(x, y / 2, top, tread - 0.001, y, depth, 0x754956).box(
        x + d * 0.217,
        y - 0.026,
        top,
        0.043,
        0.051,
        depth,
        0xc78b67
      );
    }
  }
}
function bedroom(w) {
  planks(w, 14, 10.3, 3.379, true);
  w.box(0, 4.23, -1.494, 14, 0.89, 0.323, 0x393955)
    .box(0, 4.737, 3.411, 14.3, 0.239, 10.19, 0x2c2d49)
    .box(0, 2.359, 8.39, 14, 4.74, 0.3, 0x393955);
  for (const d of [-1, 1]) {
    const g = w.node(d * 6.91, 0, 3.428).rot(0, (-d * PI) / 2);
    g.box(0, 0.573, 0, 10.25, 1.14, 0.241, 0x31384e).box(0, 4.219, 0, 10.24, 1.091, 0.244, 0x393955);
    for (const k of [-1, 1]) {
      g.box(3.666 * k, 2.36, 0, 3.024, 2.633, 0.241, 0x393955).box(
        1.945 * k,
        2.39,
        0.217,
        0.566,
        2.838,
        0.28,
        0x67485a
      );
      for (let i = 0; i < 4; i++) g.box(1.743 * k + i * 0.149 * k, 2.15, 0.463, 0.147, 3.522, 0.109, 0x4b3f63);
    }
    g.box(0, 2.39, 0, 0.107, 2.58, 0.253, 0x788798).box(0, 2.87, 0, 4.65, 0.119, 0.289, 0x6d7183);
  }
  for (let j = -2; j <= 2; j++)
    w.box(0, 0.013, 3.831 + j * 0.642, 5.128, 0.033, 0.642, j % 2 ? 0x695370 : 0x74495c);
  bookcase(w, 3.284, 0, 7.523, PI, 1.038, true);
  bookcase(w, -4.663, 0, -0.794, 0, 1.099, true);
  skyline(w, true, -6, 24);
  door(w, -2.56, 8.189, '回到课堂', 216, PI, true);
  door(w, 0.877, 8.189, '明天小学', 203, PI, true, 2.07);
}
function onPage(w, s, api) {
  // In the macro takes the map is built at pencil scale. The tabletop itself
  // is solid and walkable, with a larger room beyond its bevelled edges.
  const old = s.id === 223 || s.id === 250;
  const room = w.node(0, -1.92, 0);
  room.box(0, -0.145, 0, 27, 0.272, 20, old ? 0x49374a : 0xbb8252);
  for (const d of [-1, 1]) {
    room
      .box(0, 5.434, 9.66 * d, 26.34, 11.42, 0.531, old ? 0x343244 : 0xf0c588)
      .box(13.11 * d, 5.434, 0, 0.427, 11.42, 19.533, old ? 0x454461 : 0xe7bc8a);
    for (const k of [-1, 1]) room.box(8.367 * d, 0.968, 4.06 * k, 0.262, 1.871, 0.42, wood);
  }
  room.box(0, 11.16, 0, 27, 0.307, 20, old ? 0x343248 : 0xffedc3);
  for (const d of [-1, 1]) {
    bookcase(room, 5.156 * d, 0, -8.367, 0, 2.187, old);
    bookcase(room, 11.783 * d, 0, 1.458, (-d * PI) / 2, 2.283, old);
    const g = room.node(d * 5.05, 0, 9.22).rot(0, PI);
    g.box(0, 5.674, 0, 8.371, 5.77, 0.223, 0x6e493d).box(
      0,
      5.674,
      0.13,
      8.08,
      5.48,
      0.134,
      old ? 0x324f7c : 0x7ecbfa,
      0,
      0,
      0,
      old ? 0.2 : 0.74
    );
    for (const i of [-1, 0, 1]) g.box(1.99 * i, 5.663, 0.314, 0.16, 5.61, 0.188, warm);
    g.box(0, 6.763, 0.32, 8.17, 0.151, 0.141, warm);
  }
  const face = clock(w, 0, 4.72, -8.728, 1.362);
  const craft = plane(w, 1.364);
  w.tick((_, __, t) => {
    face.hand.rotation.z = -0.215 * t;
    craft.at(3.416 * sin(t * 0.55), 3.78 + 0.43 * cos(t * 0.97), 6.28).rot(0, PI - 0.192 * sin(t), 0.106 * cos(t));
  });
  for (const d of [-1, 1]) {
    const other = d < 0 ? 203 : s.id === 242 ? 250 : 240;
    api.pointerSign(w, 4.651 * d, 1.48, api.sites.get(other).title, other, (-d * PI) / 2, d < 0 ? ink : 0x90422a);
    w.pins.at(-1).radius = 2.21;
  }
  // Steps at both ends prevent a walk off the page from becoming a trap.
  for (const d of [-1, 1])
    for (let j = 0; j < 7; j++) w.box(d * (9.198 + 0.407 * j), -0.241 - j * 0.259, 0, 0.408, 0.188, 2.75, wood);
}
function carriage(w, id) {
  const skin = 0x7b91a2;
  w.box(0, 1.017, 5.739, 40, 2.068, 0.22, skin)
    .box(0, 5.026, 5.739, 40, 1.504, 0.246, skin)
    .box(0, 5.822, 5.179, 40, 0.197, 1.461, 0x526479)
    .box(0, 4.775, 5.58, 40, 0.21, 0.157, 0x297ba2);
  for (const d of [-1, 1]) {
    w.box(19.81 * d, 2.911, 1.524, 0.31, 5.969, 8.845, 0x4b586e);
    door(w, 19.488 * d, 1.773, d < 0 ? '明天小学' : '晨光站台', d < 0 ? 203 : 234, (-d * PI) / 2, true);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 4.24,
      n = w.node(x, 0, 5.524).rot(0, PI);
    n.box(2.04, 3.073, 0, 0.279, 2.619, 0.27, skin);
    if (i % 2) {
      n.box(0, 2.176, 0.091, 3.941, 4.321, 0.178, 0x6a8091).box(0, 2.188, 0.187, 0.056, 4.378, 0.127, 0x1f3349);
      for (const d of [-1, 1]) n.box(d * 0.948, 3.189, 0.224, 1.547, 1.616, 0.07, 0x27374f);
      label(n, '下一站  ·  明天小学', 0, 4.814, 0.181, 3.513, 0.482, '#1c2843', '#9effe2');
      w.pins.push({ x, y: 1.59, z: 4.97, title: '在明天小学下车', action: 203, radius: 2.09 });
    } else {
      const map = n.node(0, 1.342, 0.146);
      map.box(0, 0, 0, 3.176, 0.963, 0.083, 0x295374).box(0, -0.048, 0.061, 2.836, 0.061, 0.053, 0x9bdee6);
      for (let j = -2; j <= 2; j++) {
        map.box(j * 0.58, -0.043, 0.105, 0.129, 0.128, 0.091, j === 0 ? 0xffba51 : 0xeae9cc, 0, 0, 0, 0.6);
        label(
          map,
          ['家', '小院', '学校', '公司', '终点'][j + 2],
          j * 0.58,
          0.193,
          0.111,
          0.437,
          0.185,
          null,
          '#d0f5f8'
        );
      }
      for (let j = 0; j < 5; j++)
        n.box(0.68 * j - 1.38, 4.764, 0.135, 0.125, 0.102, 0.081, j === 2 ? 0xff9856 : 0xb2ede4, 0, 0, 0, 0.78);
    }
  }
}
export function furnish(w, s, api) {
  switch (s.scene.set) {
    case 'paper':
    case 'exercise':
      onPage(w, s, api);
      break;
    case 'room':
    case 'desk':
    case 'desks':
      closeRoom(w, s.scene.set === 'room', s.id === 251 ? 234 : s.id >= 234 ? 250 : 209);
      if (s.scene.set === 'room' || s.id === 239 || s.id === 243) landing(w);
      break;
    case 'bed':
      bedroom(w);
      break;
    case 'train':
      carriage(w, s.id);
      break;
    default:
      return false;
  }
  return true;
}

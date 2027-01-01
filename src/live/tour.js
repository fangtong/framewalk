import { shots } from './story.js';
import { solos } from './band.js';

// The cut that shows the set best isn't always the last cut. For instance,
// one festival scene ends inside the drum kit. Keep those inserts in the
// movie but start a visitor at the front of that stage.
const openingViews = new Set([
  'desk',
  'duet',
  'flag',
  'roof',
  'cafe',
  'rain',
  'radio',
  'alone',
  'ice',
  'calendar',
  'wheel',
  'float',
  'surf',
  'pinball',
  'run',
  'pedal',
  'solo',
  'strings',
  'rings',
  'comet',
  'moon',
  'candy',
  'sugar',
  'bowl',
  'answer',
]);
export function entrance(scene) {
  if (scene.id === 'daisy') return 6.35;
  if (scene.id === 'bow') return 169.375;
  if (scene.id === 'bloom') return shots[scene.first + 1].hit;
  if (scene.id === 'final') return 162.817;
  return openingViews.has(scene.id) ? shots[scene.first].hit : scene.entry;
}
// Additional angles are in metres relative to the movable platform.
// Each one becomes a new starting point for free movement.
const camera = (label, eye, look, fov = 45) => ({ label, eye, look, fov });
const keys = camera('键盘手身边', [5.06, 2.62, 2.39], [2.732, 1.421, -0.427], 52);
const cat = camera('红吉他旁', [-4.989, 1.996, 2.67], [-2.594, 1.408, 0.156], 51);
const drums = camera('鼓手身边', [-3.35, 4.188, 0.45], [-1.423, 2.268, -2.48], 56);
const behind = camera('台上看观众', [2.944, 4.456, -2.828], [0.364, 2.152, 3.413], 57);
const dressingRoom = {
  desk: [
    camera('导播室全景', [-4.662, 5.322, 7.762], [0, 2.542, -0.233], 44),
    camera('开场键上方', [2.236, 3.368, 2.807], [1.484, 1.641, 1.172], 52),
  ],
  heart: [camera('延伸台前', [-0.642, 1.838, 10.126], [0.115, 1.852, 5.438]), behind],
  wave: [
    camera('延伸台侧面', [3.376, 1.778, 8.21], [0.211, 1.794, 5.465]),
    camera('乐队看向看台', [1.98, 3.674, 1.62], [-0.389, 2.419, 7.864], 53),
  ],
  answer: [camera('延伸台全景', [3.42, 3.844, 6.675], [0, 1.424, -1.137], 55), behind],
  goodnight: [
    camera('晚安特写', [-1.628, 1.69, 4.252], [-1.907, 1.31, 0.017], 39),
    camera('星空全景', [-4.933, 3.494, 13.159], [0.916, 2.004, -1], 36),
  ],
  alone: [
    camera('唯一的听众', [0.146, 1.742, 7.39], [0.128, 1.82, 0.75], 34),
    camera('灯光师视角', [4.317, 5.098, 4.172], [-0.513, 1.47, 0.342], 44),
  ],
  pedal: [
    camera('效果器全景', [1.188, 1.47, 4.748], [-0.182, 1.028, 0.263], 43),
    camera('拨片特写', [-0.892, 1.397, 3.182], [-0.332, 1.132, 0.828], 37),
  ],
};
const features = {
  daisy: cat,
  wind: keys,
  sail: camera('右侧鼓架', [-1.127, 4.747, 1.125], [-1.434, 2.363, -2.657], 48),
  keys,
  flag: drums,
  surf: cat,
  tunnel: camera('隧道入口', [0.345, 5.564, 8.969], [0, 1.899, -5.959], 52),
  slots: keys,
  run: drums,
  moon: camera('月牙琴台', [4.334, 2.224, 2.822], [2.162, 1.383, -0.543], 49),
  aurora: keys,
  sugar: drums,
  gold: drums,
  wings: cat,
  final: keys,
  bow: drums,
  under: camera('桥下鼓手', [-1.926, 4.923, 0.277], [-2.674, 2.31, -1.778], 40),
  rent: camera('对面楼上', [4.194, 6.144, 12.925], [0, 1, -0.13], 47),
  radio: camera('直播间侧面', [-2.96, 2.25, 3.851], [0.039, 1.866, 0.33], 47),
};
export function visitStage(scene) {
  const { id, action, start, place } = scene;
  const at = entrance(scene),
    isSolo = solos.has(id);
  const pair = ['duet', 'cafe', 'tunnel', 'bow', 'candy'].includes(id);
  const front = isSolo
    ? camera('琴颈特写', [2.077, 1.934, 2.944], [0.166, 1.133, 0.951], 43)
    : camera(
        '第一排',
        [pair ? 0.517 : -0.867, 1.754, 5.314],
        [pair ? 0.725 : id === 'boss' ? 1.88 : 0, 1.78, 1.005],
        47
      );
  const side = isSolo
    ? camera('独奏台侧面', [-3.717, 1.854, 3.981], [0, 1.388, 0.062], 37)
    : camera('舞台侧面', [4.582, 3.129, 4.586], [0, 1.735, 0.216], 49);
  return {
    id: place,
    title: scene.name,
    pose: at - start,
    type: 'fly',
    scene,
    cut: 'live',
    action,
    angles: dressingRoom[id] ?? [front, features[id] ?? side],
  };
}

import { nearest, hits } from './pulse.js';

// Source, dye pair, reach in metres, lifetime, amount of pigment and
// how far the unpainted set should fade towards pencil. Times use the
// recording clock. The quiet verses and both hand-offs have room to breathe.
const cues = {
  mic: [[0.195, 'pin', 'sun', 2.74, 0.555, 0.58, 0.77]],
  daisy: [
    [1.847, 'flower', 'sun', 10.7, 1.165, 1, 0.97],
    [4.9, 'floor', 'rose', 8, 0.733, 0.54, 0.28],
  ],
  duet: [[9.765, 'heart', 'rose', 6.811, 1.032, 0.666, 0.48]],
  sail: [[13.302, 'floor', 'sea', 9.617, 1.078, 0.56, 0.366]],
  keys: [
    [20.34, 'keys', 'mint', 2.979, 0.78, 0.838, 0.637],
    [21.688, 'floor', 'sun', 10.482, 0.865, 0.651, 0.315],
  ],
  flag: [
    [29.189, 'drum', 'sea', 2.28, 0.412, 0.835, 0.698],
    [29.624, 'drum', 'sea', 2.902, 0.418, 0.867, 0.715],
    [30.071, 'drum', 'mint', 3.206, 0.411, 0.923, 0.732],
    [30.514, 'drum', 'sun', 2.555, 0.419, 0.704, 0.429],
  ],
  under: [
    [45.069, 'drum', 'sea', 2.597, 0.8, 0.838, 0.93],
    [45.95, 'drum', 'rose', 3.82, 0.97, 0.799, 0.87],
    [46.829, 'floor', 'sea', 8.124, 0.796, 0.647, 0.725],
    [47.715, 'floor', 'sea', 9.41, 0.804, 0.742, 0.743],
    [48.596, 'floor', 'mint', 11.94, 0.927, 0.787, 0.76],
  ],
  bloom: [
    [71.984, 'floor', 'sea', 9.941, 1.001, 0.883, 0.896],
    [73.312, 'floor', 'rose', 12.689, 0.866, 0.82, 0.768],
    [74.191, 'floor', 'rose', 18.956, 1.493, 1, 0.866],
  ],
  wheel: [[75.95, 'back', 'sun', 18.03, 1.124, 0.856, 0.795]],
  surf: [
    [87.43, 'floor', 'sea', 9.19, 0.829, 0.786, 0.592],
    [88.779, 'pick', 'sea', 2.297, 0.726, 0.894, 0.794],
  ],
  slots: [[96.753, 'floor', 'sun', 10.56, 0.807, 0.672, 0.446]],
  run: [[103.301, 'drum', 'rose', 2.486, 0.54, 0.784, 0.643]],
  pedal: [
    [103.96, 'pedal', 'rose', 0.754, 0.59, 0.735, 0.812],
    [105.071, 'pick', 'sun', 1.344, 0.678, 0.876, 0.744],
  ],
  solo: [
    [105.95, 'pick', 'rose', 6.89, 0.904, 0.899, 0.797],
    [107.714, 'pick', 'rose', 2.678, 0.728, 0.782, 0.7],
    [108.598, 'pick', 'sun', 2.863, 0.746, 0.706, 0.628],
  ],
  strings: [
    [109.479, 'pick', 'rose', 12.803, 1.091, 0.766, 0.781],
    [111.247, 'pick', 'sea', 5.833, 0.933, 0.909, 0.837],
    [112.13, 'pick', 'rose', 7.711, 0.763, 0.771, 0.685],
  ],
  rings: [
    [113.014, 'pick', 'sea', 12.146, 1.293, 0.764, 0.722],
    [114.779, 'pick', 'sun', 6.607, 1.042, 0.948, 0.873],
  ],
  comet: [[116.546, 'pick', 'sun', 9.76, 1.189, 0.856, 0.725]],
  aurora: [
    [124.041, 'keys', 'mint', 3.745, 0.908, 0.713, 0.634],
    [125.139, 'keys', 'mint', 11.173, 1.369, 0.74, 0.572],
  ],
  sugar: [
    [130.579, 'floor', 'rose', 9.266, 0.926, 0.584, 0.383],
    [131.546, 'drum', 'mint', 3.004, 0.413, 0.843, 0.684],
    [131.984, 'drum', 'sun', 3.513, 0.445, 0.745, 0.61],
  ],
  bowl: [
    [132.425, 'back', 'sea', 31.699, 1.545, 1, 0.979],
    [135.731, 'floor', 'rose', 8.934, 0.803, 0.692, 0.466],
  ],
  wings: [[137.937, 'floor', 'sun', 18.421, 1.25, 0.713, 0.58]],
  heart: [[141.247, 'runway', 'rose', 13.873, 1.365, 0.789, 0.742]],
  wave: [
    [143.009, 'pit', 'sea', 23.77, 1.593, 0.89, 0.86],
    [144.775, 'runway', 'mint', 8.738, 0.823, 0.705, 0.626],
  ],
  gold: [
    [150.074, 'pick', 'sun', 3.831, 0.882, 0.904, 0.935],
    [151.401, 'drum', 'rose', 2.666, 0.417, 0.772, 0.623],
    [151.838, 'drum', 'sun', 3.65, 0.516, 0.836, 0.611],
    [152.842, 'floor', 'sun', 12.079, 1.015, 0.639, 0.471],
  ],
  change: [[155.365, 'back', 'sun', 16.614, 1.412, 0.745, 0.643]],
  final: [
    [158.68, 'floor', 'rose', 13.126, 0.875, 0.922, 0.639],
    [159.776, 'back', 'sun', 29.013, 1.333, 0.818, 0.634],
  ],
  bow: [[164.633, 'pick', 'sun', 7.436, 0.958, 0.523, 0.382]],
};
export const dyes = {
  sea: [0x038aff, 0x4130e3, 0x03e7ff, 0xbdfaff],
  sun: [0xff500e, 0xff3261, 0xffb610, 0xffef89],
  rose: [0xfe166f, 0x7828e7, 0xff578d, 0xffcca3],
  mint: [0x00d5b5, 0x035bfa, 0x21f4ed, 0xcaffb1],
};
export const colors = Object.fromEntries(
  Object.entries(cues).map(([id, list]) => [
    id,
    list.map(([sec, anchor, ink, radius, life, strength, gray]) => {
      const beat = nearest(sec);
      const at = ['pin', 'pedal'].includes(anchor) ? sec : beat.at;
      const hand = anchor === 'drum' ? hits.findIndex((list) => list.some((e) => Math.abs(e.at - at) < 1e-5)) : -1;
      if (anchor === 'drum' && hand < 0) throw Error('Missing stick hit ' + at);
      return { at, anchor, ink, radius, life, strength, gray, hand, measured: beat.value > 0 && at === beat.at };
    }),
  ])
);

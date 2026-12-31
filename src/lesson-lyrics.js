// Position each phrase against the blocking, not against the bottom of the
// screen. Coordinates are fractions of the film gate. The last two columns
// describe the object carrying the line and the roll of the lettering.
const positions = [
  // Morning train, classroom on the other side of the glass
  [0.499, 0.847, 89, 'honey', 'rays', 0.008],
  [0.499, 0.841, 87, 'honey', 'smile', -0.011],
  [0.46, 0.841, 83, 'chalk', 'hop', 0.016],
  [0.5, 0.862, 81, 'blue', 'hush', 0.006],
  [0.51, 0.868, 84, 'chalk', 'hush', 0],
  [0.508, 0.827, 87, 'honey', 'line', -0.017],
  [0.234, 0.484, 79, 'blue', 'knock', 0.087],
  [0.496, 0.837, 83, 'chalk', 'step', 0.009],
  // Clock and the little shadow
  [0.479, 0.838, 90, 'honey', 'peek', 0.024],
  [0.482, 0.853, 87, 'chalk', 'hush', -0.012],
  [0.488, 0.839, 81, 'blue', 'hush', 0.005],
  [0.452, 0.873, 76, 'honey', 'wave', -0.015],
  [0.716, 0.797, 77, 'chalk', 'hush', -0.023],
  [0.482, 0.841, 82, 'chalk', 'walk', 0.008],
  [0.5, 0.868, 79, 'honey', 'step', 0.027],
  [0.746, 0.846, 90, 'honey', 'line', -0.076],
  [0.494, 0.845, 81, 'blue', 'hush', 0.005],
  [0.492, 0.842, 78, 'chalk', 'hush', 0.014],
  // Two desks
  [0.501, 0.852, 87, 'honey', 'rays', -0.013],
  [0.184, 0.267, 74, 'honey', 'smile', 0.043],
  [0.504, 0.854, 85, 'chalk', 'hop', 0.026],
  [0.5, 0.843, 82, 'blue', 'hush', 0.006],
  [0.49, 0.865, 82, 'chalk', 'hush', -0.008],
  [0.266, 0.186, 77, 'honey', 'line', 0.031],
  [0.496, 0.834, 85, 'blue', 'knock', 0.023],
  [0.496, 0.839, 82, 'chalk', 'step', 0.011],
  // A child falling asleep, the adult awake
  [0.488, 0.851, 89, 'honey', 'rays', 0.009],
  [0.5, 0.859, 81, 'chalk', 'hush', -0.023],
  [0.5, 0.828, 88, 'chalk', 'hop', 0.018],
  [0.49, 0.855, 79, 'blue', 'hush', -0.012],
  [0.481, 0.854, 81, 'honey', 'step', 0.008],
  [0.575, 0.833, 83, 'chalk', 'hush', 0.024],
  [0.5, 0.867, 83, 'honey', 'wave', 0.013],
  [0.51, 0.842, 84, 'honey', 'line', -0.016],
  // Same shoulder, another strap
  [0.499, 0.841, 79, 'blue', 'hush', 0.013],
  [0.5, 0.846, 80, 'blue', 'hush', -0.019],
  [0.498, 0.846, 81, 'chalk', 'hush', 0.004],
  [0.517, 0.831, 77, 'blue', 'wave', 0.024],
  [0.479, 0.848, 82, 'chalk', 'hush', 0.006],
  [0.511, 0.842, 79, 'blue', 'walk', 0.018],
  [0.49, 0.834, 80, 'chalk', 'hush', 0.004],
  [0.713, 0.833, 82, 'honey', 'line', -0.058],
  [0.496, 0.855, 76, 'blue', 'hush', 0.012],
  [0.493, 0.842, 78, 'chalk', 'hush', 0.011],
  // The run back
  [0.474, 0.858, 89, 'honey', 'rays', 0.015],
  [0.489, 0.852, 84, 'honey', 'smile', -0.014],
  [0.502, 0.838, 83, 'chalk', 'hop', 0.006],
  [0.501, 0.863, 77, 'chalk', 'hush', 0.012],
  [0.489, 0.854, 82, 'honey', 'step', -0.006],
  [0.499, 0.843, 89, 'honey', 'line', 0.009],
  [0.477, 0.862, 81, 'blue', 'knock', 0.007],
  [0.495, 0.856, 86, 'chalk', 'step', -0.009],
  // Leave the adult's face, the handwriting and her final gesture clear
  [0.693, 0.803, 82, 'honey', 'rays', -0.037],
  [0.503, 0.849, 81, 'chalk', 'hush', 0.018],
  [0.5, 0.84, 83, 'chalk', 'hop', 0.016],
  [0.484, 0.855, 79, 'blue', 'hush', -0.014],
  [0.518, 0.845, 78, 'chalk', 'hush', 0.016],
  [0.518, 0.854, 78, 'chalk', 'hush', 0.017],
  [0.324, 0.158, 73, 'honey', 'hush', 0.019],
  [0.5, 0.888, 76, 'chalk', 'hush', -0.016],
];
// The line breaks follow breaths. The second idea arrives on the syllable
// that starts it, leaving the first on screen so the whole thought is legible.
const arrangements = {
  0: [
    [0, 2, 0.139, 0.404, 121, 'honey', 0.019, 10, 'rays'],
    [2, 6, 0.166, 0.567, 88, 'chalk', 0.045, 10, 'rays'],
  ],
  2: [
    [0, 3, 0.398, 0.838, 80, 'chalk', 0.018, 2, 'hush'],
    [3, 6, 0.597, 0.815, 102, 'honey', -0.014, 9, 'hop'],
  ],
  4: [
    [0, 3, 0.192, 0.579, 84, 'chalk', 0.057, 1, 'hush'],
    [3, 6, 0.203, 0.738, 98, 'honey', 0.049, 3, 'line'],
  ],
  6: [
    [0, 4, 0.19, 0.394, 83, 'blue', 0.101, 5, 'knock'],
    [4, 6, 0.235, 0.576, 119, 'honey', 0.097, 4, 'knock'],
  ],
  8: [
    [0, 4, 0.406, 0.836, 86, 'chalk', -0.024, 8, 'peek'],
    [4, 7, 0.619, 0.813, 99, 'honey', 0.052, 15, 'peek'],
  ],
  10: [
    [0, 5, 0.165, 0.456, 77, 'blue', 0.045, 3, 'hush'],
    [5, 8, 0.162, 0.616, 92, 'chalk', 0.021, 4, 'hush'],
  ],
  12: [
    [0, 4, 0.155, 0.577, 75, 'chalk', 0.021, 0, 'hush'],
    [4, 6, 0.154, 0.735, 97, 'honey', 0.027, 8, 'frown'],
  ],
  14: [
    [0, 3, 0.374, 0.825, 83, 'chalk', 0.013, 6, 'step'],
    [3, 7, 0.584, 0.805, 94, 'honey', -0.003, 8, 'line'],
  ],
  15: [
    [0, 3, 0.809, 0.682, 78, 'chalk', 0.056, 3, 'hush'],
    [3, 5, 0.782, 0.835, 111, 'honey', 0.057, 7, 'rays'],
  ],
  17: [
    [0, 3, 0.738, 0.209, 100, 'honey', -0.043, 7, 'hush'],
    [3, 9, 0.769, 0.353, 77, 'chalk', -0.034, 4, 'hush'],
  ],
  20: [
    [0, 3, 0.387, 0.845, 85, 'chalk', 0.018, 2, 'hush'],
    [3, 6, 0.594, 0.827, 102, 'honey', -0.014, 9, 'hop'],
  ],
  23: [
    [0, 2, 0.154, 0.183, 95, 'honey', 0.045, 8, 'rays'],
    [2, 6, 0.187, 0.326, 79, 'chalk', 0.043, 2, 'hush'],
  ],
  26: [
    [0, 2, 0.151, 0.289, 110, 'honey', 0.05, 12, 'rays'],
    [2, 6, 0.179, 0.458, 89, 'chalk', 0.03, 5, 'hush'],
  ],
  27: [
    [0, 2, 0.556, 0.832, 97, 'honey', 0.026, 2, 'hush'],
    [2, 6, 0.747, 0.843, 83, 'blue', 0.009, 3, 'frown'],
  ],
  28: [
    [0, 3, 0.398, 0.854, 80, 'blue', 0.029, 2, 'hush'],
    [3, 6, 0.583, 0.839, 92, 'chalk', -0.011, 6, 'hop'],
  ],
  30: [
    [0, 3, 0.387, 0.845, 80, 'chalk', 0.03, 2, 'hush'],
    [3, 6, 0.59, 0.826, 98, 'honey', -0.015, 4, 'step'],
  ],
  31: [
    [0, 4, 0.188, 0.44, 80, 'blue', 0.024, 4, 'hush'],
    [4, 6, 0.197, 0.612, 105, 'chalk', 0.012, 6, 'frown'],
  ],
  33: [
    [0, 2, 0.165, 0.236, 90, 'chalk', 0.004, 4, 'hush'],
    [2, 4, 0.166, 0.412, 116, 'honey', 0.047, 7, 'rays'],
    [4, 7, 0.176, 0.58, 89, 'chalk', 0.018, 3, 'line'],
  ],
  34: [
    [0, 4, 0.403, 0.858, 80, 'blue', 0.027, 3, 'hush'],
    [4, 7, 0.61, 0.842, 84, 'chalk', -0.032, 2, 'hush'],
  ],
  37: [
    [0, 2, 0.149, 0.492, 89, 'blue', 0.048, 6, 'wave'],
    [2, 7, 0.168, 0.649, 74, 'chalk', 0.076, 4, 'wave'],
  ],
  40: [
    [0, 3, 0.406, 0.865, 78, 'blue', -0.012, 4, 'hush'],
    [3, 7, 0.603, 0.846, 88, 'chalk', 0.004, 6, 'hush'],
  ],
  41: [
    [0, 3, 0.779, 0.716, 75, 'chalk', 0.074, 1, 'hush'],
    [3, 5, 0.754, 0.855, 94, 'honey', 0.093, 7, 'line'],
  ],
  43: [
    [0, 3, 0.148, 0.34, 89, 'honey', 0.026, 6, 'hush'],
    [3, 5, 0.148, 0.482, 75, 'chalk', 0.019, 2, 'hush'],
    [5, 9, 0.16, 0.607, 77, 'chalk', 0.01, 4, 'hush'],
  ],
  44: [
    [0, 2, 0.176, 0.292, 117, 'honey', 0.032, 7, 'rays'],
    [2, 6, 0.224, 0.458, 96, 'chalk', 0.039, 7, 'rays'],
  ],
  46: [
    [0, 3, 0.401, 0.853, 83, 'chalk', 0.015, 1, 'hush'],
    [3, 6, 0.6, 0.834, 93, 'honey', -0.008, 5, 'hop'],
  ],
  48: [
    [0, 3, 0.213, 0.558, 83, 'chalk', 0.067, 6, 'hush'],
    [3, 6, 0.204, 0.715, 102, 'honey', 0.06, 7, 'line'],
  ],
  49: [
    [0, 2, 0.425, 0.834, 103, 'honey', 0.03, 7, 'rays'],
    [2, 6, 0.605, 0.823, 85, 'chalk', -0.012, 5, 'hush'],
  ],
  52: [
    [0, 2, 0.769, 0.35, 102, 'honey', -0.037, 6, 'rays'],
    [2, 6, 0.751, 0.518, 82, 'chalk', -0.043, 3, 'hush'],
  ],
  55: [
    [0, 3, 0.771, 0.469, 80, 'blue', -0.032, 3, 'hush'],
    [3, 7, 0.776, 0.607, 84, 'chalk', -0.025, 2, 'hush'],
  ],
  57: [
    [0, 4, 0.228, 0.204, 74, 'chalk', 0.03, 4, 'hush'],
    [4, 6, 0.198, 0.337, 93, 'honey', 0.043, 4, 'hush'],
  ],
};
export function schoolLyrics(lyrics) {
  if (positions.length !== lyrics.length) throw Error('Missing school lyric staging');
  return lyrics.map((v, line) => {
    const [x, y, size, style, mode, tilt] = positions[line],
      count = v.strikes.length;
    if (count !== v.parts.length) throw Error('Missing strike in line ' + line);
    const arc = mode === 'rays' ? 17 : mode === 'hop' ? 6 : mode === 'wave' ? 12 : 2;
    return {
      start: v.at,
      end: v.end,
      line,
      specs: arrangements[line] ?? [[0, count, x, y, size, style, tilt, arc, mode]],
    };
  });
}

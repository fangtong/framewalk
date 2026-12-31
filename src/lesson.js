import { T } from './world.js';
import { daylight } from './sky/campus.js';
import { glass, crossing, pavement, clockRoom } from './school-road.js';
import { desks, exercise } from './classroom.js';

import { train } from './school/train.js';
import { garden } from './school/garden.js';
import { road } from './school/road.js';
import { paper } from './school/paper.js';
import { desk, bed, roomAtNight } from './school/interiors.js';

const locations = { train, garden, road, paper, desk, bed, room: roomAtNight };
const stations = { glass, crossing, pavement, clock: clockRoom, desks, exercise };
export function buildLesson(o) {
  const { w, scene } = o;
  const location = locations[scene.set];
  daylight(w, 0);
  w.footlights = new T.Vector3(0, location ? 1.6 : 1.83, 0);
  const play = (location || stations[scene.set])(o);
  return (t, now) => {
    w.muted = 0;
    w.iris = location ? 1.05 : 0.76;
    play(t, now);
  };
}

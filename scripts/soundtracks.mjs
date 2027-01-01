import { existsSync } from 'node:fs';
import { buildSound } from './school-audio.mjs';
import { music } from './school/recording.mjs';
import { edition, encoreAudio, recording } from './live/audio.mjs';

// The player and storyboard must use the same edit, including its prologue.
// Only rebuild mixes on workstations that have the original recordings.
export const sunMix = () => existsSync(music) ? buildSound() : 'assets/sun.m4a';
export const liveMix = () => existsSync(recording) ? edition() : 'assets/live-stage.m4a';
export const encoreMix = () => existsSync(recording) ? encoreAudio() : 'assets/live-encore.m4a';

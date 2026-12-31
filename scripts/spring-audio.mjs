// Keep the supplied recording local. Do not overwrite the distributable instrumental.
import { existsSync } from 'node:fs';

const original = '.sound/spring-original.m4a';
export const springVocals = existsSync(original);
export const springAudio = springVocals ? original : 'assets/spring.mp3';
export const springMime = springVocals ? 'audio/mp4' : 'audio/mpeg';

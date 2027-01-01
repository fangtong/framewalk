import { existsSync } from 'node:fs';

// Pages has no .sound directory. Keep the original take and its captions
// together unless the instrumental edition is explicitly requested.
const local = '.sound/spring-original.m4a';
const original = existsSync(local) ? local : 'assets/spring-original.m4a';
export const springVocals = process.env.SPRING_INSTRUMENTAL !== '1';
export const springAudio = springVocals ? original : 'assets/spring.mp3';
export const springMime = springVocals ? 'audio/mp4' : 'audio/mpeg';

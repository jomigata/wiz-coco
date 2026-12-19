#!/usr/bin/env node
/**
 * sceneKey별 일러스트 1차 세트: mood 베이스 jpg를 scenes/{sceneKey}.jpg 로 복사.
 * 개별 장면 일러스트가 준비되면 같은 파일명으로 교체.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public', 'ego-ok', 'four-moods');
const scenesDir = join(publicDir, 'scenes');

const KEYS = [
  'hui-fc-express',
  'hui-np-share',
  'hui-a-contained',
  'hui-ac-modest',
  'hui-low-energy',
  'hui-default',
  'nu-cp-boundary',
  'nu-cp-critic',
  'nu-a-cool',
  'nu-u-skeptic',
  'nu-np-suppress',
  'nu-default',
  'ai-ac-hurt',
  'ai-ac-guilt',
  'ai-i-low',
  'ai-fc-muted',
  'ai-np-tired',
  'ai-default',
  'le-fc-play',
  'le-a-calm',
  'le-balanced',
  'le-np-warm',
  'le-low-energy',
  'le-default',
];

const moodOf = (key) => key.split('-')[0];

mkdirSync(scenesDir, { recursive: true });

for (const key of KEYS) {
  const mood = moodOf(key);
  const src = join(publicDir, `mood-${mood}.jpg`);
  const dest = join(scenesDir, `${key}.jpg`);
  if (!existsSync(src)) {
    console.warn(`skip ${key}: missing ${src}`);
    continue;
  }
  copyFileSync(src, dest);
  console.log(`ok ${key}`);
}
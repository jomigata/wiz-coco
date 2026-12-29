import { describe, expect, it } from 'vitest';
import {
  dedupeDialogueScenesPreserveOrder,
  dialogueScene,
  dialogueSceneDedupeKey,
  isSimilarDialogueScene,
  pickDiverseDialogueScenes,
} from './egoOkClientTherapyDialogueScene';

describe('dialogueSceneDedupeKey', () => {
  it('ignores context label when comparing', () => {
    const a = dialogueScene('상담실', [
      { role: '상담사', text: '안녕하세요.' },
      { role: '내담자', text: '네.' },
    ]);
    const b = dialogueScene('직장', [
      { role: '상담사', text: '안녕하세요.' },
      { role: '내담자', text: '네.' },
    ]);
    expect(dialogueSceneDedupeKey(a)).toBe(dialogueSceneDedupeKey(b));
    expect(isSimilarDialogueScene(a, b)).toBe(true);
  });
});

describe('pickDiverseDialogueScenes', () => {
  it('caps at three and prefers different context buckets', () => {
    const scenes = [
      dialogueScene('상담실·연습', [{ role: '상담사', text: 'A1' }]),
      dialogueScene('직장·회의', [{ role: '내담자', text: 'B1' }]),
      dialogueScene('가정·저녁', [{ role: '내담자', text: 'C1' }]),
      dialogueScene('카페·혼자', [{ role: '내담자', text: 'D1' }]),
      dialogueScene('상담실·복기', [{ role: '상담사', text: 'E1' }]),
    ];
    const picked = pickDiverseDialogueScenes(scenes, 3);
    expect(picked).toHaveLength(3);
    expect(picked).toContain(scenes[0]);
    expect(picked).toContain(scenes[1]);
    expect(picked).toContain(scenes[2]);
  });
});

describe('dedupeDialogueScenesPreserveOrder', () => {
  it('keeps first of identical workplace-style scenes', () => {
    const workplace = dialogueScene('직장·추가 업무', [
      { role: '상대자', text: '이번만 부탁인데, 금요일까지 ○○ 자료 부탁드려요.' },
      { role: '내담자', text: '(속으로 옛말이 올라옴) 그깟 거 아무려면 어때…' },
      { role: '내담자', text: '이번 주는 일정이 꽉 차서 어렵습니다. 월요일에 다시 얘기할게요.' },
    ]);
    const dup = dialogueScene('직장·추가 업무 (복사)', [
      { role: '상대자', text: '이번만 부탁인데, 금요일까지 ○○ 자료 부탁드려요.' },
      { role: '내담자', text: '(속으로 옛말이 올라옴) 그깟 거 아무려면 어때…' },
      { role: '내담자', text: '이번 주는 일정이 꽉 차서 어렵습니다. 월요일에 다시 얘기할게요.' },
    ]);
    const unique = dialogueScene('가정', [{ role: '내담자', text: '다른 장면입니다.' }]);
    expect(dedupeDialogueScenesPreserveOrder([workplace, dup, unique])).toHaveLength(2);
  });
});
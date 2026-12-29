import {
  areDialogueScenesSimilar,
  dedupeClientTherapyDialogueSceneGroups,
  dedupeDialogueScenes,
  dialogueScene,
} from './egoOkClientTherapyDialogueScene';
import { buildDefaultTermScenes } from './egoOkClientTherapyTermPopupScenes';

describe('dedupeDialogueScenes', () => {
  it('removes exact duplicates', () => {
    const a = dialogueScene('상담실', [{ role: '상담사', text: '안녕하세요.' }]);
    expect(dedupeDialogueScenes([a, a, a])).toHaveLength(1);
  });

  it('treats same dialogue with different context as duplicate', () => {
    const body = [
      { role: '상담사' as const, text: '실제로 말이 나오기 쉬운 상황 하나만 골라 주세요.' },
      { role: '내담자' as const, text: '직장에서 추가 업무 맡을 때요.' },
    ];
    const a = dialogueScene('상담실·A', body);
    const b = dialogueScene('상담실·B', body);
    expect(areDialogueScenesSimilar(a, b)).toBe(true);
    expect(dedupeDialogueScenes([a, b])).toHaveLength(1);
  });
});

describe('dedupeClientTherapyDialogueSceneGroups', () => {
  it('merges similar default scenes across terms', () => {
    const title = '배꼽·내복 등 유머 연습';
    const groups = dedupeClientTherapyDialogueSceneGroups([
      { term: '배꼽', scenes: buildDefaultTermScenes('배꼽', title) },
      { term: '내복', scenes: buildDefaultTermScenes('내복', title) },
    ]);
    const total = groups.reduce((n, g) => n + g.scenes.length, 0);
    expect(total).toBeLessThan(6);
    expect(total).toBeGreaterThanOrEqual(3);
  });
});
import { describe, expect, it } from 'vitest';
import { buildDialogueScenesFromPlaybookTopic, parseDialogueScene } from './egoOkClientTherapyDialogueScene';
import { filterCounselObservationForEgoScale } from './egoOkSelfHelpCounselObservation';
import { testClientTherapyPlaybook } from './egoOkSelfHelpTherapyRecommended';

describe('filterCounselObservationForEgoScale', () => {
  it('drops guidance that mentions other ego axes', () => {
    const { guidanceLines } = filterCounselObservationForEgoScale('FC', 'FC 즐거움 유지.', [
      'FC · 지금 5단계를 유지하는 것이 좋습니다.',
      'CP↔NP: CP가 높습니다.',
      '• 배꼽·유머 연습으로 웃음을 회복합니다.',
    ]);
    expect(guidanceLines).toContain('FC · 지금 5단계를 유지하는 것이 좋습니다.');
    expect(guidanceLines.some((l) => l.includes('CP↔NP'))).toBe(false);
    expect(guidanceLines.some((l) => l.startsWith('• '))).toBe(true);
  });
});

describe('buildDialogueScenesFromPlaybookTopic', () => {
  it('embeds playbook steps in three scenes', () => {
    const example = {
      title: '거절·선 긋기 한 문장 리허설',
      playbook: testClientTherapyPlaybook('선 긋기를 짧게 연습합니다.', [
        '부담된 부탁을 하나 고릅니다.',
        '짧은 거절 문장을 적습니다.',
        '혼잣말로 한 번 읽습니다.',
        '느낌을 한 줄 기록합니다.',
      ]),
    };
    const scenes = buildDialogueScenesFromPlaybookTopic(example);
    expect(scenes).toHaveLength(3);
    const blob = scenes.join('\n');
    expect(blob).toContain(example.playbook.steps[0]);
    expect(blob).toContain(example.playbook.steps[1]);
    expect(blob).toContain(example.playbook.steps[3]);
    const contexts = scenes.map((s) => parseDialogueScene(s).contextLabel);
    expect(new Set(contexts).size).toBe(3);
  });

  it('differs between two practice topics', () => {
    const a = buildDialogueScenesFromPlaybookTopic({
      title: '주제 A',
      playbook: testClientTherapyPlaybook('pa', ['a1', 'a2', 'a3', 'a4']),
    });
    const b = buildDialogueScenesFromPlaybookTopic({
      title: '주제 B',
      playbook: testClientTherapyPlaybook('pb', ['b1', 'b2', 'b3', 'b4']),
    });
    expect(a.join()).not.toBe(b.join());
  });
});
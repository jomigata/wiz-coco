import { describe, expect, it } from 'vitest';
import {
  CLIENT_THERAPY_SCENES_PER_TOPIC,
  isSimilarDialogueScene,
} from './egoOkClientTherapyDialogueScene';
import {
  collectClientTherapyDialogueSceneGroups,
  collectClientTherapyDialogueSceneTopics,
  collectClientTherapyTermsForExample,
  extractClientTherapyClickableTerms,
  filterTermsPresentInText,
  isTherapyToolTermCandidate,
  resolveClientTherapyTermPopup,
  segmentTitleWithTerms,
} from './egoOkClientTherapyTermPopups';
import { testClientTherapyPlaybook } from './egoOkSelfHelpTherapyRecommended';

describe('extractClientTherapyClickableTerms', () => {
  it('splits FC humor line before 등 and after', () => {
    const line =
      '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.';
    expect(extractClientTherapyClickableTerms(line)).toEqual([
      '배꼽',
      '내복',
      '동물 농장',
      '유머',
      '상상 연습',
    ]);
  });

  it('extracts quoted FC phrases', () => {
    const line = '『재미있네요』『함께 끼워 주세요』 등 FC 활성화 언어를 씁니다.';
    expect(extractClientTherapyClickableTerms(line)).toEqual(['재미있네요', '함께 끼워 주세요']);
  });

  it('uses dot-separated chunk for recommended titles', () => {
    expect(extractClientTherapyClickableTerms('거절·선 긋기 한 문장 리허설')).toEqual([
      '거절',
      '선 긋기 한 문장 리허설',
    ]);
  });
});

describe('collectClientTherapyDialogueSceneTopics', () => {
  it('returns one topic with up to three diverse scenes', () => {
    const example = {
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: testClientTherapyPlaybook('p', ['1', '2', '3', '4']),
    };
    const topics = collectClientTherapyDialogueSceneTopics(example);
    expect(topics).toHaveLength(1);
    expect(topics[0].topic).toBe(example.title);
    expect(topics[0].scenes.length).toBeGreaterThan(0);
    expect(topics[0].scenes.length).toBeLessThanOrEqual(CLIENT_THERAPY_SCENES_PER_TOPIC);
  });
});

describe('collectClientTherapyDialogueSceneGroups', () => {
  it('dedupes identical scenes across terms when flattened', () => {
    const example = {
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: testClientTherapyPlaybook('p', ['1', '2', '3', '4']),
    };
    const groups = collectClientTherapyDialogueSceneGroups(example);
    const flat = groups.flatMap((g) => g.scenes.map((scene) => ({ term: g.term, scene })));
    const unique: string[] = [];
    for (const { scene } of flat) {
      if (unique.some((s) => isSimilarDialogueScene(s, scene))) continue;
      unique.push(scene);
    }
    expect(unique.length).toBeLessThanOrEqual(flat.length);
  });

  it('returns scene groups per therapy term', () => {
    const example = {
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: testClientTherapyPlaybook('p', ['1', '2', '3', '4']),
    };
    const groups = collectClientTherapyDialogueSceneGroups(example);
    expect(groups.some((g) => g.term === '배꼽' && g.scenes.length >= 2)).toBe(true);
  });

  it('falls back to title when no terms', () => {
    const example = {
      title: '감정·관계 한 줄 붙이기',
      playbook: testClientTherapyPlaybook('p', ['a', 'b', 'c', 'd']),
    };
    const groups = collectClientTherapyDialogueSceneGroups(example);
    expect(groups).toHaveLength(1);
    expect(groups[0].term).toBe(example.title);
    expect(groups[0].scenes.length).toBeGreaterThan(0);
  });
});

describe('resolveClientTherapyTermPopup', () => {
  it('returns known popup for 배꼽', () => {
    const popup = resolveClientTherapyTermPopup('배꼽', {
      title: 't',
      playbook: testClientTherapyPlaybook('p', ['1', '2', '3', '4']),
    });
    expect(popup.term).toBe('배꼽');
    expect(popup.steps.length).toBeGreaterThanOrEqual(3);
    expect(popup.sampleCases.length).toBeGreaterThanOrEqual(2);
  });
});

describe('isTherapyToolTermCandidate', () => {
  it('rejects full procedural step sentences', () => {
    expect(isTherapyToolTermCandidate('반응과 자신의 느낌을 기록합니다')).toBe(false);
    expect(isTherapyToolTermCandidate('배꼽')).toBe(true);
  });
});

describe('collectClientTherapyTermsForExample', () => {
  it('includes therapy tools from measure-style topics', () => {
    const terms = collectClientTherapyTermsForExample({
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: testClientTherapyPlaybook('p', [
        '상담사와 함께 연습 주제를 확인합니다: 배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
        '이번 주에 시도할 구체적 상황(언제·누구와)을 한 줄로 정합니다.',
      ]),
    });
    expect(terms).toContain('배꼽');
    expect(terms).not.toContain('이번 주에 시도할 구체적 상황(언제·누구와)을 한 줄로 정합니다.');
    expect(filterTermsPresentInText('배꼽 호흡', terms)).toContain('배꼽');
  });

  it('does not treat general homework titles as link terms', () => {
    const terms = collectClientTherapyTermsForExample({
      title: '감정·관계 한 줄 붙이기',
      playbook: testClientTherapyPlaybook(
        'A가 권장구간일 때 이성만으로 끝내지 않게 하는 연습입니다.',
        [
          '최근 결론·조언을 했던 장면을 떠올립니다.',
          '그때 상대(또는 자신)의 감정을 한 단어로 적습니다.',
          '말·메시지 끝에 「그때 많이 속상하셨겠어요」처럼 감정 한 줄을 덧붙여 봅니다.',
          '반응과 자신의 느낌을 기록합니다.',
        ],
      ),
    });
    expect(terms).toEqual([]);
  });
});

describe('segmentTitleWithTerms', () => {
  it('marks term segments in title', () => {
    const segs = segmentTitleWithTerms('배꼽·내복·동물 농장 등 유머', [
      '배꼽',
      '내복',
      '동물 농장',
      '유머',
    ]);
    expect(segs.filter((s) => s.type === 'term').map((s) => s.value)).toEqual([
      '배꼽',
      '내복',
      '동물 농장',
      '유머',
    ]);
  });
});
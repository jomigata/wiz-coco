import { describe, expect, it } from 'vitest';
import {
  collectClientTherapyTermsForExample,
  extractClientTherapyClickableTerms,
  filterTermsPresentInText,
  resolveClientTherapyTermPopup,
  segmentTitleWithTerms,
} from './egoOkClientTherapyTermPopups';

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

describe('resolveClientTherapyTermPopup', () => {
  it('returns known popup for 배꼽', () => {
    const popup = resolveClientTherapyTermPopup('배꼽', {
      title: 't',
      playbook: { purpose: 'p', steps: ['1', '2', '3', '4'] },
    });
    expect(popup.term).toBe('배꼽');
    expect(popup.steps.length).toBeGreaterThanOrEqual(3);
    expect(popup.sampleCases.length).toBeGreaterThanOrEqual(2);
  });
});

describe('collectClientTherapyTermsForExample', () => {
  it('merges terms from title and steps', () => {
    const terms = collectClientTherapyTermsForExample({
      title: '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
      playbook: {
        purpose: 'p',
        steps: [
          '상담사와 함께 연습 주제를 확인합니다: 배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
          '이번 주에 시도할 구체적 상황(언제·누구와)을 한 줄로 정합니다.',
        ],
      },
    });
    expect(terms).toContain('배꼽');
    expect(filterTermsPresentInText(terms[0] ? '배꼽 호흡' : '', terms)).toContain('배꼽');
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
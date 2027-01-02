import {
  joinReportNoteLines,
  normalizeReportProse,
  parseReportProseStructure,
} from './egoOkReportProseFormat';

const SAMPLE_BEFORE =
  '에너지가 꽤 과한 편입니다, 강한 세계에 깊이 들어가면 환상·회피가 커질 수 있어 주변 지지가 필요합니다. 『멋대로 해』 『손해 본다』 등 AC 억압·독단 언어를 줄입니다, · 방약무인·완고·타인 감정 무시 태도를 줄이고, 잘못을 시인합니다, · 과한 자기비하·『어차피 나 같은 것은』 말 대신 구체적 요청을 연습합니다.';

describe('egoOkReportProseFormat', () => {
  it('normalizes terminal commas and inline list markers', () => {
    const out = normalizeReportProse(SAMPLE_BEFORE);
    expect(out).not.toMatch(/입니다,/);
    expect(out).toContain('『멋대로 해』, 『손해 본다』');
    expect(out).toContain('\n• 방약무인');
  });

  it('bridges energy-step sentence into following strength hint', () => {
    const merged = joinReportNoteLines([
      '부정 %가 51% 이상일 때는 FC 에너지를 무리하게 키우기보다 자기비판·무기력·회피를 살피고 부정적인 표현·생각을 먼저 보고, FC 단계·에너지는 그다음에 한 단계 맞춥니다.',
      '개방적 태도로 주변에 즐거움을 줍니다.',
    ]);
    expect(merged).toMatch(
      /FC 단계·에너지는 그다음에 한 단계 맞춤으로써, 개방적 태도로 주변에 즐거움을 줍니다\./,
    );
    expect(merged).not.toMatch(/맞춥니다\.\s+개방적/);
  });

  it('splits diagnosis and action bullets', () => {
    const { diagnosis, bullets } = parseReportProseStructure(SAMPLE_BEFORE);
    expect(diagnosis).toMatch(/에너지가 꽤 과한 편입니다\./);
    expect(diagnosis).not.toMatch(/방약무인/);
    expect(bullets.length).toBeGreaterThanOrEqual(2);
    expect(bullets[0]).toMatch(/방약무인/);
  });
});
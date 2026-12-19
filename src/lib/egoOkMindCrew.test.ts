import {
  buildMindCrewScene,
  clampMindCrewScore,
  mindCrewCharacterSrc,
  mindCrewLevelBounds,
  mindCrewScoreToHeadY,
  mindCrewScoreToHeightPx,
  MIND_CREW_CANVAS,
} from '@/lib/egoOkMindCrew';
import { computeEgoOkReport } from '@/lib/egoOkScoring';
import fs from 'fs';
import path from 'path';

function makeReportWithRawScores(scores: Record<'CP' | 'NP' | 'A' | 'FC' | 'AC', number>) {
  // Build deterministic report and override egogram raw scores for pure coordinate testing
  const answers: Record<string, number> = {};
  for (let i = 0; i < 99; i++) answers[String(i)] = 3;
  const report = computeEgoOkReport(answers, 'female');
  report.egogram = report.egogram.map((s) => ({
    ...s,
    raw: scores[s.id],
  }));
  return report;
}

describe('egoOkMindCrew', () => {
  it('maps scores 10..50 linearly to proportional height and headY matching 243+ recommended bounds', () => {
    expect(clampMindCrewScore(5)).toBe(10);
    expect(clampMindCrewScore(55)).toBe(50);
    expect(mindCrewScoreToHeightPx(50)).toBe(MIND_CREW_CANVAS.maxCharHeight);
    expect(mindCrewScoreToHeightPx(25)).toBe(Math.round(MIND_CREW_CANVAS.maxCharHeight / 2));

    const bounds = mindCrewLevelBounds();
    expect(bounds.recommendedMin).toBe(24);
    expect(bounds.recommendedMax).toBe(36);

    // 37점은 A/B 경계(36.5)보다 위(Y가 작음), 36점은 권장구간 안(Y가 큼)
    expect(mindCrewScoreToHeadY(37)).toBeLessThan(bounds.yABBoundary);
    expect(mindCrewScoreToHeadY(36)).toBeGreaterThan(bounds.yABBoundary);
    // 24점은 B/C 경계(23.5)보다 위(권장구간 안), 23점은 부족(C level)
    expect(mindCrewScoreToHeadY(24)).toBeLessThan(bounds.yBCBoundary);
    expect(mindCrewScoreToHeadY(23)).toBeGreaterThan(bounds.yBCBoundary);
  });

  it('builds dynamic scene slots with score-matched character paths and non-overlapping badges', () => {
    const report = makeReportWithRawScores({ CP: 43, NP: 20, A: 33, FC: 28, AC: 42 });
    const scene = buildMindCrewScene(report);

    expect(scene.slots).toHaveLength(5);
    expect(scene.bannerTitle).toContain('내 안의 5인 마음 크루');
    expect(scene.slots[0].id).toBe('CP');
    expect(scene.slots[0].charSrc).toBe('/ego-ok/mind-crew/characters/cp/43.png');
    expect(scene.slots[0].bandTag).toBe('[과잉]');
    expect(scene.slots[1].charSrc).toBe('/ego-ok/mind-crew/characters/np/20.png');
    expect(scene.slots[1].bandTag).toBe('[부족]');
    expect(scene.slots[2].charSrc).toBe('/ego-ok/mind-crew/characters/a/33.png');
    expect(scene.slots[2].bandTag).toBe('[권장]');
    expect(scene.slots[3].charSrc).toBe('/ego-ok/mind-crew/characters/fc/28.png');
    expect(scene.slots[3].bandTag).toBe('[안정]');
    expect(scene.slots[4].charSrc).toBe('/ego-ok/mind-crew/characters/ac/42.png');

    for (const slot of scene.slots) {
      expect(slot.badgeTopY).toBeGreaterThan(MIND_CREW_CANVAS.ribbonBottomY);
      expect(slot.footY - slot.headY).toBe(slot.charHeightPx);
    }
  });

  it('verifies all 205 (41 scores x 5 scales) pre-generated character PNGs and stage background exist', () => {
    const publicRoot = path.join(process.cwd(), 'public');
    expect(fs.existsSync(path.join(publicRoot, 'ego-ok', 'mind-crew', 'stage-bg.png'))).toBe(true);

    const scales = ['CP', 'NP', 'A', 'FC', 'AC'] as const;
    let total = 0;
    for (const id of scales) {
      for (let score = 10; score <= 50; score++) {
        const rel = mindCrewCharacterSrc(id, score).replace(/^\//, '');
        expect(fs.existsSync(path.join(publicRoot, rel))).toBe(true);
        total++;
      }
    }
    expect(total).toBe(205);
  });
});

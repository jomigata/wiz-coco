import {
  formatPlus243NineStageDigitLabel,
  isPlus243RecommendedStage,
  PLUS243_RECOMMENDED_STAGE_MAX,
  PLUS243_RECOMMENDED_STAGE_MIN,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 권장 구간 — 설명·코멘트 기본 표기 (단계 범위는 별도 안내·범례에서만) */
export const PLUS243_RECOMMENDED_RANGE_LABEL = '권장구간';

export type Plus243StageWordingContext = {
  scaleId?: EgoScaleId | string;
  stage?: Plus243Stage;
};

export function plus243BandParenLabel(stage: Plus243Stage): string | null {
  if (isPlus243RecommendedStage(stage)) return null;
  return stage <= 3 ? '부족' : '과잉';
}

/** 검사 결과 척도 — `CP (7단계)` */
export function formatScaleIdWithExactStage(scaleId: string, stage: Plus243Stage): string {
  return `${scaleId} (${stage}단계)`;
}

/** 상담 과제 — 이 내담자 243+ 9단계 표기 (예: CP (1단계)·243+ 「C1」). 지수 −/+는 리포트 차트용이라 문장에는 넣지 않음 */
export function formatCounsel243PlusResultPhrase(
  scaleId: string,
  tier: Pick<Plus243Tier, 'letter' | 'stage'>,
): string {
  const nine = formatPlus243NineStageDigitLabel(tier);
  return `${formatScaleIdWithExactStage(scaleId, tier.stage)}·243+ 「${nine}」`;
}

/** 리포트·상담 문구의 레거시 구간 표기를 243+ 규칙으로 통일 */
export function applyPlus243StageWording(text: string, ctx: Plus243StageWordingContext = {}): string {
  if (!text?.trim()) return text;

  const rec = PLUS243_RECOMMENDED_RANGE_LABEL;
  let s = text;

  s = s.replace(/권장구간\s*4~6단계/g, rec);
  s = s.replace(/권장\s*구간\s*\(\s*4~6단계\s*\)/g, rec);
  s = s.replace(/권장\s*구간\s*\(\s*4,\s*5,\s*6단계\s*\)/g, rec);
  s = s.replace(/권장\s*\(\s*4~6\s*\)/g, rec);
  s = s.replace(/권장\s*\(\s*4~6단계\s*\)/g, rec);
  s = s.replace(/권장\s*4~6(?:단계)?(?![점])/g, rec);
  s = s.replace(/4~6단계\s*권장/g, rec);
  s = s.replace(/4~6\s*권장/g, rec);
  s = s.replace(/(?<![0-9])4~6단계(?![점])/g, rec);

  s = s.replace(/현재\s*(\d)단계\s*\(\s*과잉\s*7~9(?:단계)?\s*\)/g, '현재 $1단계 (과잉)');
  s = s.replace(/현재\s*(\d)단계\s*\(\s*부족\s*1~3(?:단계)?\s*\)/g, '현재 $1단계 (부족)');
  s = s.replace(/현재\s*(\d)단계\s*\(\s*권장구간\s*4~6단계\s*\)/g, '현재 $1단계');

  s = s.replace(/\(과잉\s*7~9(?:단계)?\)/g, '(과잉)');
  s = s.replace(/\(부족\s*1~3(?:단계)?\)/g, '(부족)');
  s = s.replace(/과잉\s*7~9단계/g, '과잉');
  s = s.replace(/부족\s*1~3단계/g, '부족');

  const scaleId = ctx.scaleId;
  const stage = ctx.stage;
  if (scaleId && stage != null) {
    const id = scaleId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`과잉\\s*${id}\\s*\\(\\s*7~9단계\\s*\\)`, 'g'), `과잉 ${scaleId} (${stage}단계)`);
    s = s.replace(new RegExp(`${id}\\s*부족\\s*\\(\\s*1~3\\s*\\)`, 'g'), `${scaleId} (${stage}단계)`);
    s = s.replace(new RegExp(`${id}\\s*낮음\\s*\\(\\s*1~3\\s*\\)`, 'g'), `${scaleId} (${stage}단계)`);
    s = s.replace(new RegExp(`7~9단계\\s*${id}`, 'g'), `${scaleId} (${stage}단계)`);
    s = s.replace(new RegExp(`${id}\\s*\\(\\s*7~9단계\\s*\\)`, 'g'), `${scaleId} (${stage}단계)`);
    s = s.replace(new RegExp(`^${id}\\s*부족\\s*시`, 'g'), `${scaleId} (${stage}단계)·부족 시`);
    s = s.replace(
      new RegExp(`어른\\(${id}\\)\\s*점수가\\s*낮으면\\(1~3단계\\)`, 'g'),
      `어른(${scaleId}) 점수가 낮으면 (${stage}단계)`,
    );
    s = s.replace(
      new RegExp(`어른\\(${id}\\)\\s*점수가\\s*높으면\\(7~9단계\\)`, 'g'),
      `어른(${scaleId}) 점수가 높으면 (${stage}단계)`,
    );
    s = s.replace(new RegExp(`7~9단계\\s*${id}는`, 'g'), `${scaleId} (${stage}단계)는`);
  }

  if (stage != null) {
    s = s.replace(/7~9단계(?=\s*(?:NP|FC|AC|CP|A)는)/g, `${stage}단계`);
  }

  s = s.replace(/모두\s*부족\(1~3단계\)/g, '모두 부족');
  s = s.replace(/부족\(1~3단계\)/g, '부족');
  s = s.replace(/과잉\(7~9단계\)/g, '과잉');

  s = s.replace(/지금\s*(\d)단계\(권장\s*4~6\)/g, `지금 $1단계 (${rec})`);
  s = s.replace(/(\d)단계\(권장\s*4~6\)/g, `$1단계 (${rec})`);

  s = s.replace(/권장구간\s*\(\s*4,\s*5,\s*6단계\s*\)/g, '권장구간');
  s = s.replace(/권장\s*구간\s*\(\s*4[,.]?\s*5[,.]?\s*6단계\s*\)/g, '권장구간');
  s = s.replace(/권장\s*구간\s*\(\s*4~6단계\s*\)/g, '권장구간');
  s = s.replace(/\(권장구간\)\s*\(권장구간\)/g, '(권장구간)');

  return s;
}

/** 상담사 과제 문장 — 검사 결과 단계·243+ 표기·CP 조합 보정 */
export function personalizeCounselorTaskLine(
  line: string,
  scaleId: EgoScaleId,
  tier: Pick<Plus243Tier, 'letter' | 'stage'>,
  peerStages?: Partial<Record<EgoScaleId, Plus243Stage>>,
): string {
  const stage = tier.stage;
  let s = applyPlus243StageWording(line, { scaleId, stage });
  const scaleEsc = scaleId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  s = s.replace(
    new RegExp(`현재\\s*${scaleEsc}\\s*단계·243\\+\\s*표기\\(A9~C1\\)`, 'g'),
    `현재 ${formatCounsel243PlusResultPhrase(scaleId, tier)}`,
  );
  s = s.replace(/현재\s*단계·243\+\s*표기\(A9~C1\)/g, `현재 ${formatCounsel243PlusResultPhrase(scaleId, tier)}`);

  s = s.replace(/인접 단계\(현재\+1\)/g, () => {
    const target = Math.min(9, stage + 1) as Plus243Stage;
    return `인접 단계(${target}단계)`;
  });
  s = s.replace(/인접 단계\(현재−1\)/g, () => {
    const target = Math.max(1, stage - 1) as Plus243Stage;
    return `인접 단계(${target}단계)`;
  });

  s = s.replace(
    new RegExp(`현재\\s*${scaleEsc}\\s*단계(?!\\s*\\()`, 'g'),
    `현재 ${formatScaleIdWithExactStage(scaleId, stage)}`,
  );

  const cp = peerStages?.CP;
  if (cp != null) {
    s = s.replace(/CP가\s*과잉\(7~9\)일\s*때만/g, `CP (${cp}단계)·과잉일 때만`);
    s = s.replace(/CP도\s*부족\(1~3\)이면/g, `CP (${cp}단계)·부족이면`);
  }
  return s;
}

/** 괄호 안 짧은 권장 표기 — 예: 주력·낮은 쪽 에너지 줄 `(권장구간)` */
export function plus243RecommendedRangeMeta(): string {
  return '(권장구간)';
}

/** @deprecated use PLUS243_RECOMMENDED_RANGE_LABEL */
export function plus243RecommendedStagesListLabel(): string {
  return `${PLUS243_RECOMMENDED_STAGE_MIN},${PLUS243_RECOMMENDED_STAGE_MAX}단계`;
}
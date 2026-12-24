import type { OkScaleId } from '@/lib/egoOkScoring';
import type { LifePositionKind } from '@/lib/egoOkScoring';

/**
 * 인생태도(오케이그램): U+−U−(타인) · I+−I−(자기)
 * 문안 규칙: 자기·타인을 함께 쓸 때는 항상 **자기 → 타인** 순서
 */
export function okLifeAxes(uPlus: number, uMinus: number, iPlus: number, iMinus: number) {
  const uGap = uPlus - uMinus;
  const iGap = iPlus - iMinus;
  return { uGap, iGap, uOthersPositive: uGap >= 0, iSelfPositive: iGap >= 0 };
}

/** 자기·타인 축 방향 라벨 — 항상 쌍으로 표시 (자기 → 타인) */
export function lifePositionSelfOtherPoleLabels(uGap: number, iGap: number): {
  selfLabel: string;
  otherLabel: string;
  pairDisplay: string;
} {
  const selfLabel = iGap >= 0 ? '자기 긍정' : '자기 부정';
  const otherLabel = uGap >= 0 ? '타인 긍정' : '타인 부정';
  return {
    selfLabel,
    otherLabel,
    pairDisplay: `${selfLabel} · ${otherLabel}`,
  };
}

/** 인생태도 판정 코드 — `자기긍정·타인부정` */
export function lifePositionJudgmentCode(uGap: number, iGap: number): string {
  const self = iGap >= 0 ? '자기긍정' : '자기부정';
  const other = uGap >= 0 ? '타인긍정' : '타인부정';
  return `${self}·${other}`;
}

export function lifePositionJudgmentBracket(uGap: number, iGap: number): string {
  return `「${lifePositionJudgmentCode(uGap, iGap)}」`;
}

/** 판정 극에 대응하는 오케이그램 척도 — 자기 긍정 I+, 타인 부정 U− 등 */
export function lifePositionDominantOkScaleIds(uGap: number, iGap: number): {
  selfOkgram: 'I+' | 'I−';
  otherOkgram: 'U+' | 'U−';
} {
  return {
    selfOkgram: iGap >= 0 ? 'I+' : 'I−',
    otherOkgram: uGap >= 0 ? 'U+' : 'U−',
  };
}

export function classifyOkLifePosition(uGap: number, iGap: number): { kind: LifePositionKind; summary: string } {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) {
    return {
      kind: '자타긍정',
      summary: '오케이그램에서 자기(I+·I−)·타인(U+·U−) 축 모두 긍정 방향입니다.',
    };
  }
  if (!uPos && !iPos) {
    return {
      kind: '자타부정',
      summary: '오케이그램에서 자기·타인 축 모두 부정 방향입니다.',
    };
  }
  if (uPos && !iPos) {
    return {
      kind: '타인긍정',
      summary: '오케이그램에서 자기 축은 부정, 타인 축은 긍정입니다.',
    };
  }
  return {
    kind: '자기긍정',
    summary: '오케이그램에서 자기 축은 긍정, 타인 축은 부정입니다.',
  };
}

/** 오케이 막대 표시 순서 (위→아래: U−, U+, I+, I−) */
export const OK_BAR_DISPLAY_ORDER: OkScaleId[] = ['U-', 'U+', 'I+', 'I-'];

/** 막대 끝 괄호 라벨 */
export const OK_BAR_POLE_LABEL: Record<OkScaleId, string> = {
  'U-': '타인부정',
  'U+': '타인긍정',
  'I+': '자기긍정',
  'I-': '자기부정',
};

export function lifeDirectionPhrase(kind: LifePositionKind): string {
  switch (kind) {
    case '자타긍정':
      return '자기긍정+타인긍정';
    case '자타부정':
      return '자기부정+타인부정';
    case '타인긍정':
      return '자기부정+타인긍정';
    case '자기긍정':
      return '자기긍정+타인부정';
    default:
      return kind;
  }
}

function uAxisConfidenceBullet(uGap: number): string {
  if (uGap >= 5) {
    return (
      '타인 축(U+−U−)이 충분히 긍정 방향이라, ' +
      '「당신도 OK」 쪽 인생태도를 잘 유지하고 있습니다.'
    );
  }
  if (uGap >= 0) {
    return (
      '타인 축은 긍정이나, U+(타인 긍정)을 조금 더 키우거나 U−(타인 부정)을 낮추는 것이 ' +
      '안정적인 타인 태도 유지에 도움이 됩니다.'
    );
  }
  return (
    'U−가 U+보다 커 타인 축이 부정 쪽입니다. U+를 키우고 U−에 해당하는 과한 비판·거리두기는 ' +
    '낮추는 방향을 상담에서 짚습니다.'
  );
}

function iAxisConfidenceBullet(iGap: number): string {
  if (iGap >= 5) {
    return (
      '자기 축(I+−I−)이 충분히 긍정 방향이라, ' +
      '「나도 OK」 쪽 인생태도를 잘 유지하고 있습니다.'
    );
  }
  if (iGap >= 0) {
    return (
      '자기 축은 긍정이나, I+(자기 긍정)을 조금 더 키우고 I−(자기 부정)을 낮추는 것이 ' +
      '자기 수용 쪽으로 가는 데 도움이 됩니다.'
    );
  }
  return (
    'I−가 I+보다 커 자기 축이 부정 쪽입니다. I+를 키우고 I−에 해당하는 자기비하·억압은 ' +
    '낮추는 방향을 함께 정리합니다.'
  );
}

export type OkLifeOverviewBlock = {
  heading: string;
  bullets: string[];
};

export function buildOkLifeOverviewBlock(
  kind: LifePositionKind,
  uGap: number,
  iGap: number,
): OkLifeOverviewBlock {
  const judgment = lifePositionJudgmentBracket(uGap, iGap);
  const poles = lifePositionSelfOtherPoleLabels(uGap, iGap);
  const lead =
    kind === '자타긍정'
      ? `인생태도 판정 ${judgment} (${poles.pairDisplay})입니다.`
      : `인생태도 판정 ${judgment} — ${poles.pairDisplay} 쪽으로 형성되어 있습니다.`;
  return {
    heading: `인생태도 : ${judgment}`,
    bullets: [lead, iAxisConfidenceBullet(iGap), uAxisConfidenceBullet(uGap)],
  };
}

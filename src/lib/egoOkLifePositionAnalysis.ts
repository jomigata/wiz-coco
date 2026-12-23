import { egogramLifeAxes, lifeDirectionPhrase } from '@/lib/egoOkOkLifePosition';
import type { EgoOkReport, LifePositionKind } from '@/lib/egoOkScoring';

export type LifePositionAxisId = 'overall' | 'u' | 'i';

export type LifePositionAxisBand = 'favorable' | 'mild' | 'caution' | 'risk';

export const LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN = 5;
export const LIFE_POSITION_AXIS_GAP_CAUTION_MAX = -1;

export const LIFE_POSITION_AXIS_GAP_RULES: readonly {
  band: LifePositionAxisBand;
  rangeLabel: string;
  label: string;
}[] = [
  { band: 'favorable', rangeLabel: '+5 이상', label: '권장 방향' },
  { band: 'mild', rangeLabel: '0 ~ +4', label: '미세 조정' },
  { band: 'caution', rangeLabel: '−1 ~ −4', label: '주의' },
  { band: 'risk', rangeLabel: '−5 이하', label: '부정 우세' },
];

export type LifePositionAnalysisRow = {
  id: LifePositionAxisId;
  ordinalLabel: string;
  title: string;
  subtitle: string;
  positiveShort: string;
  negativeShort: string;
  positiveScore: number;
  negativeScore: number;
  axisGap: number;
  band: LifePositionAxisBand;
  bandLabel: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  watchSignals: string[];
  counselPoints: string[];
};

function classifyAxisBand(gap: number): { band: LifePositionAxisBand; bandLabel: string } {
  const rule =
    gap >= LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN
      ? LIFE_POSITION_AXIS_GAP_RULES[0]
      : gap >= 0
        ? LIFE_POSITION_AXIS_GAP_RULES[1]
        : gap >= LIFE_POSITION_AXIS_GAP_CAUTION_MAX
          ? LIFE_POSITION_AXIS_GAP_RULES[2]
          : LIFE_POSITION_AXIS_GAP_RULES[3];
  return { band: rule!.band, bandLabel: rule!.label };
}

function formatAxisGapSigned(gap: number): string {
  if (gap === 0) return '±0';
  return `${gap > 0 ? '+' : ''}${gap}`;
}

const KIND_PROFILE: Record<
  LifePositionKind,
  { band: LifePositionAxisBand; strengths: string[]; weaknesses: string[]; counsel: string[] }
> = {
  자타긍정: {
    band: 'favorable',
    strengths: [
      '나와 타인 모두를 비교적 긍정적으로 바라보려는 인생태도가 형성되어 있습니다.',
      '스트레스 상황에서도 관계와 자기 존재감을 함께 지키려는 기반이 있습니다.',
    ],
    weaknesses: ['과도한 낙관이나 피로 누적 시 방어가 약해질 수 있으니 점검이 도움이 됩니다.'],
    counsel: [
      '현재 균형이 잘 유지되고 있다고 인정하고, 유지에 도움이 되는 습관을 한 가지 짚습니다.',
      '타인·자기 축 모두에서 무리 없이 에너지가 쓰이는지 일상 패턴을 짧게 돌아봅니다.',
    ],
  },
  자타부정: {
    band: 'risk',
    strengths: ['불안·경계가 높을수록 자기 보호를 먼저 하려는 신호로 이해할 수 있습니다.'],
    weaknesses: [
      '나와 세상을 함께 힘들게 느끼기 쉬운 방어적 기질이 깔릴 수 있습니다.',
      '비판·순응이 쌓이면 관계·자존감이 함께 낮아지기 쉽습니다.',
    ],
    counsel: [
      '「지금 가장 힘든 축(타인/자기)」을 함께 명명하고, 부담을 한 단계 낮추는 작은 행동을 정합니다.',
      'NP·FC를 키우고 CP·AC에 대한 과한 자기압박을 완화하는 연습을 상담 주제로 둡니다.',
    ],
  },
  자타평평형: {
    band: 'mild',
    strengths: ['극단으로 치우치지 않고 상황에 맞게 태도를 조절하려는 면이 있습니다.'],
    weaknesses: ['방향성이 흐려지면 관계·자기 요구를 동시에 놓치기 쉽습니다.'],
    counsel: [
      '타인 축·자기 축 중 이번 주에 더 손보고 싶은 쪽을 하나만 고릅니다.',
      '작은 선택에서 「나에게 / 상대에게」 무엇이 더 맞는지 한 문장으로 말해 보게 합니다.',
    ],
  },
  타인긍정: {
    band: 'caution',
    strengths: ['남을 믿고 돕는 쪽으로 마음이 기울어 관계 형성에 유리한 면이 있습니다.'],
    weaknesses: ['스스로를 소홀히하거나 욕구를 누르기 쉽습니다.', '자기(FC−AC) 축이 부정 쪽이면 내적 불만이 쌓일 수 있습니다.'],
    counsel: [
      '돌봄·배려 뒤에 남은 찜찜함이 있는지 묻고, 거절·휴식 한 가지를 구체적으로 정합니다.',
      'FC를 키우고 AC 순응을 한 단계 낮추는 행동을 이번 주에 시도해 봅니다.',
    ],
  },
  타인부정: {
    band: 'risk',
    strengths: ['거리두기가 필요한 관계에서 스스로를 지키려는 방어가 작동할 수 있습니다.'],
    weaknesses: ['타인을 과하게 경계·비판하기 쉬워 신뢰 형성이 어려울 수 있습니다.'],
    counsel: [
      'NP를 키우고 CP 비판·통제를 낮추는 「안전한 사람 한 명」 상호작용을 짧게 설계합니다.',
      '비판이 습관이 되지 않았는지 최근 대화 한 가지를 예로 들어 점검합니다.',
    ],
  },
  자기긍정: {
    band: 'caution',
    strengths: ['자기 원칙과 자유를 지키려는 태도가 보입니다.', '자기(FC−AC) 축이 긍정 방향이면 창의·자존감 자원이 있습니다.'],
    weaknesses: ['남을 경계하거나 거리두기 쉬운 면이 있습니다.', '타인 축이 부정이면 고립·오해가 생기기 쉽습니다.'],
    counsel: [
      '자기 기준이 타인에게도 과하지 않은지, U축 대화로 균형을 짚습니다.',
      '관계에서 「거리 + 존중」을 유지하는 한 가지 표현을 연습합니다.',
    ],
  },
  자기부정: {
    band: 'risk',
    strengths: ['약함을 인정하려는 쪽으로 해석할 여지가 있어 솔직한 대화로 이어질 수 있습니다.'],
    weaknesses: ['자기비판·순응이 높으면 우울·무기력으로 이어지기 쉽습니다.'],
    counsel: [
      'FC 활력을 키우고 AC 자기속박을 낮추는 활동 하나를 날짜와 함께 정합니다.',
      '「나는 괜찮다」에 가까운 경험을 최근 일주일에서 하나 찾아 말해 보게 합니다.',
    ],
  },
};

function axisRowCopy(
  axis: 'u' | 'i',
  gap: number,
  positiveScore: number,
  negativeScore: number,
  band: LifePositionAxisBand,
): Pick<LifePositionAnalysisRow, 'summary' | 'strengths' | 'weaknesses' | 'watchSignals' | 'counselPoints'> {
  const gapLabel = formatAxisGapSigned(gap);
  const posName = axis === 'u' ? 'NP' : 'FC';
  const negName = axis === 'u' ? 'CP' : 'AC';
  const axisName = axis === 'u' ? '타인(U)' : '자기(I)';
  const summary =
    gap >= LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN
      ? `${axisName} 축은 ${posName} ${positiveScore}점 · ${negName} ${negativeScore}점, 차이 ${gapLabel}로 긍정 방향이 충분합니다.`
      : gap >= 0
        ? `${axisName} 축은 ${posName} ${positiveScore}점 · ${negName} ${negativeScore}점, 차이 ${gapLabel}로 긍정이 약간 앞섭니다. 미세 조정이 도움이 됩니다.`
        : gap > LIFE_POSITION_AXIS_GAP_CAUTION_MAX
          ? `${axisName} 축은 ${negName} ${negativeScore}점이 ${posName} ${positiveScore}점보다 높아 차이 ${gapLabel}입니다. 부정 쪽 기울기에 주의합니다.`
          : `${axisName} 축은 ${negName} 쪽이 뚜렷히 우세(차이 ${gapLabel})합니다. 방향 전환이 상담 핵심입니다.`;

  const strengths =
    gap >= 0
      ? [`${posName} 쪽 에너지가 ${negName}보다 높아 ${axis === 'u' ? '돌봄·신뢰' : '자유·자기수용'} 쪽이 상대적으로 살아 있습니다.`]
      : [`${negName} 에너지가 높을 때 위험 신호를 일찍 알아차릴 수 있습니다.`];

  const weaknesses =
    gap >= LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN
      ? []
      : gap >= 0
        ? [`${negName} 에너지가 ${posName}에 가까워 완전한 ${axis === 'u' ? '타인긍정' : '자기긍정'}까지는 더 다듬을 여지가 있습니다.`]
        : [`${negName} 우세로 ${axis === 'u' ? '비판·경계' : '순응·자기비하'} 패턴이 강해지기 쉽습니다.`];

  const watchSignals =
    band === 'favorable'
      ? [`${axisName} 축 균형이 양호합니다. 급격한 스트레스만 주의하면 됩니다.`]
      : [
          `${axisName} 축 차이 ${gapLabel} — ${band === 'risk' ? '상담 우선순위를 높입니다' : '일상에서 반복 장면을 짚어 봅니다'}.`,
        ];

  const counselPoints =
    axis === 'u'
      ? gap >= 5
        ? ['타인 축 방향을 유지하며 NP·CP 균형을 주기적으로 확인합니다.']
        : gap >= 0
          ? ['NP에 조금 더 마음을 쓰고 CP 과한 비판·통제에는 무관심을 두는 연습을 합니다.']
          : ['NP를 키우고 CP를 낮추는 대화·행동 목표를 한 가지 정합니다.']
      : gap >= 5
        ? ['자기 축 방향을 유지하며 FC·AC 균형을 주기적으로 확인합니다.']
        : gap >= 0
          ? ['FC를 조금 더 키우고 AC 과한 순응·자기억압을 낮추는 연습을 합니다.']
          : ['FC를 키우고 AC를 낮추며, 순응 뒤 쌓인 불만을 짧게 말하는 연습을 합니다.'];

  return { summary, strengths, weaknesses, watchSignals, counselPoints };
}

export function lifePositionBandTone(band: LifePositionAxisBand): string {
  if (band === 'favorable') return 'text-emerald-300/95';
  if (band === 'mild') return 'text-sky-300/95';
  if (band === 'caution') return 'text-amber-300/95';
  return 'text-rose-300/95';
}

export function buildLifePositionOverviewSummary(rows: LifePositionAnalysisRow[]): string {
  const overall = rows.find((r) => r.id === 'overall');
  const alertAxes = rows.filter((r) => r.id !== 'overall' && r.band !== 'favorable');
  if (!overall) return '';
  if (alertAxes.length === 0) {
    return `인생태도 「${overall.title}」 — 타인·자기 축 모두 권장 방향에 가깝습니다. 유지·강화 대화가 적합합니다.`;
  }
  const worst = [...alertAxes].sort((a, b) => Math.abs(b.axisGap) - Math.abs(a.axisGap))[0]!;
  return `인생태도 「${overall.title}」 · 조정 권장 ${alertAxes.length}축 · 우선 ${worst.ordinalLabel} ${worst.bandLabel}`;
}

export function buildLifePositionAnalysisRows(report: EgoOkReport): LifePositionAnalysisRow[] {
  const np = report.egogram.find((s) => s.id === 'NP')!.raw;
  const cp = report.egogram.find((s) => s.id === 'CP')!.raw;
  const fc = report.egogram.find((s) => s.id === 'FC')!.raw;
  const ac = report.egogram.find((s) => s.id === 'AC')!.raw;
  const { uGap, iGap } = egogramLifeAxes(np, cp, fc, ac);
  const { kind, summary: kindSummary } = report.lifePosition;
  const profile = KIND_PROFILE[kind] ?? KIND_PROFILE.자타평평형;
  const direction = lifeDirectionPhrase(kind);

  const uBand = classifyAxisBand(uGap);
  const iBand = classifyAxisBand(iGap);

  const overall: LifePositionAnalysisRow = {
    id: 'overall',
    ordinalLabel: '종합',
    title: kind,
    subtitle: report.lifePosition.summary,
    positiveShort: '타인+자기 긍정',
    negativeShort: '—',
    positiveScore: 0,
    negativeScore: 0,
    axisGap: uGap + iGap,
    band: profile.band,
    bandLabel: kind,
    summary:
      kind === '자타긍정'
        ? `인생태도 「${kind}」(${direction}). ${kindSummary}`
        : `인생태도 「${kind}」(${direction}) 쪽입니다. ${kindSummary}`,
    strengths: profile.strengths,
    weaknesses: profile.weaknesses,
    watchSignals: profile.weaknesses.length
      ? [`「${kind}」에서는 ${profile.weaknesses[0]}`]
      : ['현재 인생태도 방향이 안정적입니다.'],
    counselPoints: profile.counsel,
  };

  const uCopy = axisRowCopy('u', uGap, np, cp, uBand.band);
  const uRow: LifePositionAnalysisRow = {
    id: 'u',
    ordinalLabel: '타인(U)',
    title: '타인(U) 축',
    subtitle: 'NP − CP (양육 − 비판)',
    positiveShort: 'NP',
    negativeShort: 'CP',
    positiveScore: np,
    negativeScore: cp,
    axisGap: uGap,
    band: uBand.band,
    bandLabel: uBand.bandLabel,
    ...uCopy,
  };

  const iCopy = axisRowCopy('i', iGap, fc, ac, iBand.band);
  const iRow: LifePositionAnalysisRow = {
    id: 'i',
    ordinalLabel: '자기(I)',
    title: '자기(I) 축',
    subtitle: 'FC − AC (자유 − 순응)',
    positiveShort: 'FC',
    negativeShort: 'AC',
    positiveScore: fc,
    negativeScore: ac,
    axisGap: iGap,
    band: iBand.band,
    bandLabel: iBand.bandLabel,
    ...iCopy,
  };

  return [overall, uRow, iRow];
}
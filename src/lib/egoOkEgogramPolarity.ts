import { explainEgogramPolarityLikert } from '@/lib/egoOkLikertInterpretation';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 부정성 비율(긍정+부정 합 대비) 구간 */
export type EgogramNegativeBand =
  | 'within40'
  | '41-45'
  | '46-50'
  | '51-55'
  | '56-60'
  | 'over60';

export type EgogramPolarityRow = {
  id: EgoScaleId;
  label: string;
  positiveRaw: number;
  negativeRaw: number;
  total: number;
  positivePct: number;
  negativePct: number;
  band: EgogramNegativeBand;
  bandLabel: string;
  /** ≤40%: 긍정 장점 · 그 외: 주의·대책 */
  strengths: string[];
  cautions: string[];
  remedies: string[];
  /** 5지선다 동의 척도 기준 긍·부정 % 설명 */
  positivePctExplain: string;
  negativePctExplain: string;
  scaleLikertContext: string;
};

const BAND_LABEL: Record<EgogramNegativeBand, string> = {
  within40: '부정 40% 이하 (권장)',
  '41-45': '부정 41~45% (경미 주의)',
  '46-50': '부정 46~50% (주의)',
  '51-55': '부정 51~55% (강한 주의)',
  '56-60': '부정 56~60% (고강도 주의)',
  over60: '부정 60% 초과 (즉시 개입 권고)',
};

/** 부정성 탭 해석 기준 표 — 자아별 긍·부정 5문항 합(각 5~25점) 비율 */
export const EGOGRAM_POLARITY_INTERPRETATION_RULES: readonly {
  band: EgogramNegativeBand;
  negativePctRange: string;
  label: string;
  meaning: string;
}[] = [
  {
    band: 'within40',
    negativePctRange: '40% 이하',
    label: '권장 구간',
    meaning: '긍정 진술 동의가 상대적으로 많음',
  },
  {
    band: '41-45',
    negativePctRange: '41~45%',
    label: '경미 주의',
    meaning: '부정 진술 비중이 조금 높아짐',
  },
  {
    band: '46-50',
    negativePctRange: '46~50%',
    label: '주의 요함',
    meaning: '부정·제약 쪽 자아상이 절반에 가까움',
  },
  {
    band: '51-55',
    negativePctRange: '51~55%',
    label: '강한 주의',
    meaning: '부정 진술이 긍정보다 우세',
  },
  {
    band: '56-60',
    negativePctRange: '56~60%',
    label: '고강도 주의',
    meaning: '부정 반응이 뚜렷히 많음',
  },
  {
    band: 'over60',
    negativePctRange: '61% 이상',
    label: '즉시 개입 권고',
    meaning: '부정 진술이 압도적으로 많음',
  },
];

/** 권장 부정 비율 상한(이하) — 해석 기준·상담 포인트와 동일 */
export const EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT = 40;

/** 실제 부정% − 권장 상한 — 상담 포인트 차이 표기 */
export function negativePctGapFromRecommended(negativePct: number): number {
  return negativePct - EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT;
}

export function formatNegativePctGapFromRecommended(negativePct: number): string {
  const gap = negativePctGapFromRecommended(negativePct);
  if (gap === 0) return '±0%';
  return `${gap > 0 ? '+' : ''}${gap}%`;
}

/** 권장(40%) 대비 차이 % — 11%↑ 붉게, 10%↓ 녹색 */
export function negativePctGapDisplayToneClass(gap: number): string {
  if (gap >= 11) return 'text-rose-400';
  return 'text-emerald-400';
}

/** 상담 순서(속마음) — 부정성 요약에 쓸 4자아 + 권장 대비 차이 하한 */
export const EGOGRAM_POLARITY_COUNSEL_FLOW_GAP_MIN = 11;
const COUNSEL_FLOW_POLARITY_SCALE_IDS: readonly EgoScaleId[] = ['CP', 'NP', 'FC', 'AC'];

/** 상담 순서 첫 줄 — 11%↑ 전부, 없으면 4자아 중 부정% 최고 1개 (U±·I± 없이 CP 등만) */
export function buildEgogramPolarityCounselFlowTopic(egogram: EgoOkScaleScore[]): string | null {
  const rows = buildEgogramPolarityRows(egogram).filter((row) =>
    COUNSEL_FLOW_POLARITY_SCALE_IDS.includes(row.id),
  );
  if (!rows.length) return null;

  const ranked = rows
    .map((row) => ({ row, gap: negativePctGapFromRecommended(row.negativePct) }))
    .sort((a, b) => b.gap - a.gap || b.row.negativePct - a.row.negativePct);

  const notice = ranked.filter((m) => m.gap >= EGOGRAM_POLARITY_COUNSEL_FLOW_GAP_MIN);
  const picks = notice.length > 0 ? notice : ranked.slice(0, 1);
  const chips = picks.map(
    (m) => `${m.row.id} ${formatNegativePctGapFromRecommended(m.row.negativePct)}`,
  );
  return `부정성 ${chips.join(' · ')}`;
}

export function classifyEgogramNegativePct(negativePct: number): EgogramNegativeBand {
  if (negativePct <= 40) return 'within40';
  if (negativePct <= 45) return '41-45';
  if (negativePct <= 50) return '46-50';
  if (negativePct <= 55) return '51-55';
  if (negativePct <= 60) return '56-60';
  return 'over60';
}

type ScaleCopy = {
  strengths: string[];
  byBand: Record<Exclude<EgogramNegativeBand, 'within40'>, { cautions: string[]; remedies: string[] }>;
};

const SCALE_COPY: Record<EgoScaleId, ScaleCopy> = {
  CP: {
    strengths: [
      '원칙·규칙을 세워 조직과 역할을 안정시키는 힘',
      '책임감과 완결성으로 위기 시 방향을 잡는 리더십',
      '규범을 통해 타인을 보호하려는 건강한 부모 기능',
    ],
    byBand: {
      '41-45': {
        cautions: ['비판 톤이 잦아지면 관계가 방어적으로 굳어질 수 있습니다.'],
        remedies: ['피드백 전 “의도(돕기)”를 한 문장으로 말한 뒤 요청하세요.'],
      },
      '46-50': {
        cautions: ['옳고 그름에 집착하면 유연성과 공감이 줄어듭니다.'],
        remedies: ['규칙 1개를 협의·조정 가능한 항목으로 바꿔 보세요.'],
      },
      '51-55': {
        cautions: ['통제·잔소리로 인식되어 친밀감이 떨어지기 쉽습니다.'],
        remedies: ['주 1회 “칭찬·인정만” 대화 시간을 따로 잡으세요.'],
      },
      '56-60': {
        cautions: ['타인의 자율을 위협하는 CP가 되기 쉬워 갈등이 반복됩니다.'],
        remedies: ['상담에서 비판적 부모가 자주 켜지는 상황을 기록하고, 대체 문장 3개를 연습하세요.'],
      },
      over60: {
        cautions: ['비판적 부모가 관계·팀 분위기를 지속적으로 위축시킬 수 있습니다.'],
        remedies: ['즉시 「멈춤·호흡·다시 말하기」 루틴과 구조화된 분노·비판 관리 상담을 권합니다.'],
      },
    },
  },
  NP: {
    strengths: [
      '타인을 돌보고 정서적 안전감을 주는 능력',
      '공감·격려로 관계 회복과 협력을 이끄는 힘',
      '온기 있는 양육적 부모로 조직 문화를 부드럽게 만듦',
    ],
    byBand: {
      '41-45': {
        cautions: ['과잉 배려가 자신의 한계를 넘어설 수 있습니다.'],
        remedies: ['돕기 전 “오늘 내가 줄 수 있는 시간”을 먼저 정하세요.'],
      },
      '46-50': {
        cautions: ['거절할 때 죄책감이 커지거나, 남을 기쁘게 하려는 태도가 앞설 수 있습니다.'],
        remedies: ['“아니오” 대신 “이때는 가능/불가” 형태로 선 긋기를 연습하세요.'],
      },
      '51-55': {
        cautions: ['타인 문제를 떠안아 번아웃·억울함·불만으로 이어지기 쉽습니다.'],
        remedies: ['돌봄 일지를 쓰며 감정 노동량을 가시화하세요.'],
      },
      '56-60': {
        cautions: ['돌봄만 앞세우는 태도로 고정되면 관계가 불균형하고 의존적으로 변합니다.'],
        remedies: ['상담에서 역할 재분담·자기 돌봄 계획을 구체화하세요.'],
      },
      over60: {
        cautions: ['과보호·과개입이 상대 성장을 막고 관계 갈등을 키울 수 있습니다.'],
        remedies: ['즉시 돌봄 중단·위임 연습과 양육적·비판적 부모 균형 코칭을 병행하세요.'],
      },
    },
  },
  A: {
    strengths: [
      '사실·데이터 기반으로 문제를 분석하는 냉정함',
      '감정과 분리해 합리적 선택을 내리는 어른 기능',
      '중재·협상에서 객관성을 유지하는 힘',
    ],
    byBand: {
      '41-45': {
        cautions: ['감정 표현이 줄면 “차갑다”는 인상을 줄 수 있습니다.'],
        remedies: ['결론 전 감정 한 줄(인정)을 습관화하세요.'],
      },
      '46-50': {
        cautions: ['지나친 이성화로 관계 니즈를 놓치기 쉽습니다.'],
        remedies: ['대화 목표를 “해결”과 “연결” 둘 다로 설정하세요.'],
      },
      '51-55': {
        cautions: ['감정 회피·거리두기가 커질 수 있습니다.'],
        remedies: ['주 1회 감정 라벨링(이름 붙이기) 연습을 권합니다.'],
      },
      '56-60': {
        cautions: ['어른 기능이 방어적 냉소로 변질될 수 있습니다.'],
        remedies: ['상담에서 이성(어른) 중심만 쓰는 대화 패턴과 켜지는 상황을 분석하세요.'],
      },
      over60: {
        cautions: ['감정 단절·무관심으로 위기 신호를 놓칠 위험이 큽니다.'],
        remedies: ['정서 교류 훈련·신체감각 기반 접근 등 이성과 감정을 잇는 상담을 권합니다.'],
      },
    },
  },
  FC: {
    strengths: [
      '창의·유희·즉흥성으로 관계에 활력을 줌',
      '새 아이디어·실험 정신으로 변화를 주도',
      '진솔한 감정 표현으로 친밀감을 높임',
    ],
    byBand: {
      '41-45': {
        cautions: ['즉흥성이 커지면 약속·일정 관리가 흔들릴 수 있습니다.'],
        remedies: ['중요 일정만 “고정 블록”으로 달력에 넣으세요.'],
      },
      '46-50': {
        cautions: ['충동·지름길 선택이 늘 수 있습니다.'],
        remedies: ['결정 전 10분 지연 규칙을 적용해 보세요.'],
      },
      '51-55': {
        cautions: ['쾌락·회피 쪽 FC가 강해져 책임 회피로 보일 수 있습니다.'],
        remedies: ['즐거움 활동과 의무 활동을 1:1 짝지어 계획하세요.'],
      },
      '56-60': {
        cautions: ['규칙·타인 기대를 무시하는 행동으로 갈등이 커질 수 있습니다.'],
        remedies: ['상담에서 자유로운 아이 에너지가 과하게 튀는 상황·대가를 기록하고 대체 행동을 설계하세요.'],
      },
      over60: {
        cautions: ['무모·중독적 패턴(과소비·과음 등) 위험 신호를 점검해야 합니다.'],
        remedies: ['즉시 안전 계획·충동 조절 프로토콜과 전문 연계를 검토하세요.'],
      },
    },
  },
  AC: {
    strengths: [
      '협력·순응으로 팀 조화와 신뢰를 만듦',
      '규칙·역할을 지켜 안정적 수행을 보장',
      '타인 눈치를 빠르게 읽어 갈등을 완화',
    ],
    byBand: {
      '41-45': {
        cautions: ['착한 아이가 과해지면 자기 욕구 표현이 줄어듭니다.'],
        remedies: ['작은 요청 1가지를 매일 명확히 말하는 연습을 하세요.'],
      },
      '46-50': {
        cautions: ['불만을 삼키며 수동·우울감이 쌓일 수 있습니다.'],
        remedies: ['「나-전달」 3문장 틀(사실·느낌·요청)을 일지에 써 보세요.'],
      },
      '51-55': {
        cautions: ['과하게 맞추거나 자기를 깎아내리는 태도가 자존감을 깎을 수 있습니다.'],
        remedies: ['거절·지연 응답 연습과 순응하는 아이·비판적 부모(내면 비판)를 나누어 보세요.'],
      },
      '56-60': {
        cautions: ['억압·희생이 폭발적 수동공격·신체화로 이어질 수 있습니다.'],
        remedies: ['상담에서 억압 감정·몸 신호를 추적하고 자기주장 훈련을 권합니다.'],
      },
      over60: {
        cautions: ['자기 부정·공포 기반 순응이 관계·진로 선택을 크게 제한할 수 있습니다.'],
        remedies: ['즉시 자기주장·선 긋기 집중 상담과 243+·속마음 탭을 함께 참고하세요.'],
      },
    },
  },
};

export function buildEgogramPolarityRows(egogram: EgoOkScaleScore[]): EgogramPolarityRow[] {
  return egogram.map((s) => {
    const total = s.positiveRaw + s.negativeRaw;
    const positivePct = total > 0 ? Math.round((s.positiveRaw / total) * 100) : 0;
    const negativePct = total > 0 ? Math.round((s.negativeRaw / total) * 100) : 0;
    const band = classifyEgogramNegativePct(negativePct);
    const copy = SCALE_COPY[s.id];
    const strengths = copy.strengths;
    let cautions: string[] = [];
    let remedies: string[] = [];
    const likert = explainEgogramPolarityLikert(
      s.id,
      s.positiveRaw,
      s.negativeRaw,
      positivePct,
      negativePct,
    );

    if (band === 'within40') {
      cautions = [
        `부정 ${negativePct}%이며, 5지선다 기준 부정 진술 동의 비중이 40% 이하입니다. 긍정 ${positivePct}%와 함께 건설적 ${s.id} 사용이 상대적으로 많습니다.`,
      ];
      remedies = ['강점을 구체적 행동으로 유지(칭찬, 선 긋기, 휴식, 계획)하세요.'];
    } else {
      const tier = copy.byBand[band];
      cautions = [
        likert.negativePctExplain,
        ...tier.cautions,
      ];
      remedies = tier.remedies;
    }
    return {
      id: s.id,
      label: s.label,
      positiveRaw: s.positiveRaw,
      negativeRaw: s.negativeRaw,
      total,
      positivePct,
      negativePct,
      band,
      bandLabel: BAND_LABEL[band],
      strengths,
      cautions,
      remedies,
      positivePctExplain: likert.positivePctExplain,
      negativePctExplain: likert.negativePctExplain,
      scaleLikertContext: likert.scaleContext,
    };
  });
}

export const NEGATIVE_BAND_ATTENTION_RANK: Record<EgogramNegativeBand, number> = {
  within40: 0,
  '41-45': 1,
  '46-50': 2,
  '51-55': 3,
  '56-60': 4,
  over60: 5,
};

/** 상담 시 주의·관심이 필요한 자아 — 부정 41% 이상, 부정 %·구간 강도 순 */
export function buildEgogramPolarityCounselFocusRows(egogram: EgoOkScaleScore[]): EgogramPolarityRow[] {
  return buildEgogramPolarityRows(egogram)
    .filter((row) => row.band !== 'within40')
    .sort((a, b) => {
      if (b.negativePct !== a.negativePct) return b.negativePct - a.negativePct;
      return NEGATIVE_BAND_ATTENTION_RANK[b.band] - NEGATIVE_BAND_ATTENTION_RANK[a.band];
    });
}

export function polarityRowCounselSnippet(row: EgogramPolarityRow): string {
  const tierLine = row.cautions.find((line) => !/^부정 \d+%/.test(line) && !line.includes('5지선다'));
  return tierLine ?? row.remedies[0] ?? '';
}

const POLARITY_TOPIC_TRAIT_SHORT: Record<EgoScaleId, string> = {
  CP: '규칙·책임',
  NP: '돌봄·격려',
  A: '생각·판단',
  FC: '표현·즐거움',
  AC: '배려·맞춤',
};

/** 종합 해석 상담 주제 — 부정 % 이 값 이상만 카드 표시 */
export const POLARITY_COUNSEL_TOPIC_MIN_NEGATIVE_PCT = 56;

const BAND_TOPIC_SHORT: Record<EgogramNegativeBand, string> = {
  within40: '권장',
  '41-45': '경미 주의',
  '46-50': '주의',
  '51-55': '강한 주의',
  '56-60': '고강도 주의',
  over60: '즉시 개입',
};

/** 종합 해석 「상담에 꼭 필요한 주제」 — TopicCard와 동일 필드, 주의 자아만(1~2문장) */
export type EgogramPolarityCounselTopic = {
  title: string;
  label: string;
  evidence: string;
  counsel: string;
  priority: boolean;
};

export function buildEgogramPolarityCounselTopics(
  egogram: EgoOkScaleScore[],
): EgogramPolarityCounselTopic[] {
  return buildEgogramPolarityCounselFocusRows(egogram)
    .filter((row) => row.negativePct >= POLARITY_COUNSEL_TOPIC_MIN_NEGATIVE_PCT)
    .map((row) => {
      const caution = polarityRowCounselSnippet(row);
      const remedy = row.remedies[0] ?? '';
      return {
        title: `부정성(${row.id}) 주의 - ${POLARITY_TOPIC_TRAIT_SHORT[row.id]}`,
        label: `${row.id} 부정 ${row.negativePct}% · ${BAND_TOPIC_SHORT[row.band]}`,
        evidence: caution,
        counsel: remedy,
        priority: true,
      };
    });
}

export function buildEgogramPolarityOverviewSummary(egogram: EgoOkScaleScore[]): string {
  const rows = buildEgogramPolarityRows(egogram);
  const focus = rows.filter((row) => row.band !== 'within40');
  if (!focus.length) {
    return '5지선다 부정 진술 동의는 5자아 모두 40% 이하(권장)입니다. 9단계 상담과 함께 각 자아의 긍정 기능·강점 유지를 보면 됩니다.';
  }
  const peak = [...rows].sort((a, b) => b.negativePct - a.negativePct)[0]!;
  const strongCount = focus.filter((row) => NEGATIVE_BAND_ATTENTION_RANK[row.band] >= 3).length;
  const strongPart = strongCount ? ` 그중 강한 주의 이상 ${strongCount}곳이며,` : '';
  return (
    `5자아 중 부정 41% 이상이 ${focus.length}곳입니다.${strongPart} 가장 높은 부정 비율은 ` +
    `${peak.id} ${peak.negativePct}%입니다. 아래에서 주의·관심 자아와 5자아 상세 해석을 순서대로 확인하세요.`
  );
}

/** 부정성 탭 메트릭 줄 — 해석 기준 표의 구간·짧은 라벨 */
export function egogramPolarityBandChipCopy(band: EgogramNegativeBand): {
  label: string;
  range: string;
} {
  const rule = EGOGRAM_POLARITY_INTERPRETATION_RULES.find((r) => r.band === band);
  return {
    label: rule?.label ?? band,
    range: rule?.negativePctRange ?? '',
  };
}

/** 해석 기준 구간 순서 — 권장(1) ~ 즉시 개입(6) */
export function egogramPolarityBandStarCount(band: EgogramNegativeBand): number {
  const idx = EGOGRAM_POLARITY_INTERPRETATION_RULES.findIndex((r) => r.band === band);
  return idx >= 0 ? idx + 1 : 1;
}

/** 해석 기준·차트 — 40↓녹색 · 50↓하늘 · 60↓분홍 · 61↑주황 */
export type NegativePctColorTier = 'recommended' | 'cautionSky' | 'cautionPink' | 'intervention';

export function negativePctColorTierFromBand(band: EgogramNegativeBand): NegativePctColorTier {
  if (band === 'within40') return 'recommended';
  if (band === '41-45' || band === '46-50') return 'cautionSky';
  if (band === '51-55' || band === '56-60') return 'cautionPink';
  return 'intervention';
}

export function negativePctColorTierFromPct(negativePct: number): NegativePctColorTier {
  return negativePctColorTierFromBand(classifyEgogramNegativePct(negativePct));
}

export function negativePctTierBarClass(band: EgogramNegativeBand): string {
  switch (negativePctColorTierFromBand(band)) {
    case 'recommended':
      return 'bg-emerald-500';
    case 'cautionSky':
      return 'bg-sky-500';
    case 'cautionPink':
      return 'bg-pink-500';
    default:
      return 'bg-orange-500';
  }
}

export function negativePctTierTextClassOnDark(band: EgogramNegativeBand): string {
  switch (negativePctColorTierFromBand(band)) {
    case 'recommended':
      return 'text-emerald-300';
    case 'cautionSky':
      return 'text-sky-300';
    case 'cautionPink':
      return 'text-pink-300';
    default:
      return 'text-orange-300';
  }
}

export function negativePctTierTextClassOnLight(negativePct: number): string {
  switch (negativePctColorTierFromPct(negativePct)) {
    case 'recommended':
      return 'text-emerald-700';
    case 'cautionSky':
      return 'text-sky-700';
    case 'cautionPink':
      return 'text-pink-600';
    default:
      return 'text-orange-600';
  }
}

export function negativeBandTone(band: EgogramNegativeBand): string {
  const text = negativePctTierTextClassOnDark(band);
  switch (negativePctColorTierFromBand(band)) {
    case 'recommended':
      return `${text} ring-emerald-500/30`;
    case 'cautionSky':
      return `${text} ring-sky-500/30`;
    case 'cautionPink':
      return `${text} ring-pink-500/35`;
    default:
      return `${text} ring-orange-500/40`;
  }
}

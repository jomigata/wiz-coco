import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type {
  BookletScaleId,
  BookletValidityStatus,
  ClientBookletProfile,
} from '@/lib/egoOkClientBooklet/types';

export type PrimaryBand = '높음' | '보통' | '낮음';

export type PrimaryEgoRow = {
  id: BookletScaleId;
  name: string;
  raw: number;
  /** 합계 10~50을 0~100으로 둔 위치. 규준 백분위·T점수가 아님 */
  slot: number;
  band: PrimaryBand;
  level: 'A' | 'B' | 'C';
  plusDigit: string;
  plusLabel: string;
  positive: number;
  negative: number;
  negPercent: number;
};

export type PrimaryValidityRow = {
  code: string;
  name: string;
  value: string;
  cut: string;
  status: BookletValidityStatus;
  read: string;
};

export type PrimaryFinding = {
  area: string;
  result: string;
  cause: string;
  brief: string;
};

export type PrimaryReadout = {
  profile: ClientBookletProfile;
  trustLine: string;
  validityRows: PrimaryValidityRow[];
  egoRows: PrimaryEgoRow[];
  loudId: BookletScaleId;
  quietId: BookletScaleId;
  findings: PrimaryFinding[];
  limits: string[];
};

const NAME: Record<BookletScaleId, string> = {
  CP: 'CP 통제적 부모',
  NP: 'NP 양육적 부모',
  A: 'A 성인',
  FC: 'FC 자유 아동',
  AC: 'AC 순응 아동',
};

const ORDER: BookletScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function bandOf(raw: number): PrimaryBand {
  if (raw >= 33) return '높음';
  if (raw <= 22) return '낮음';
  return '보통';
}

function slotOf(raw: number): number {
  const clamped = Math.min(50, Math.max(10, raw));
  return Math.round(((clamped - 10) / 40) * 100);
}

function statusKo(status: BookletValidityStatus): string {
  if (status === 'invalid') return '무효';
  if (status === 'caution') return '주의';
  return '정상';
}

function scaleRow(profile: ClientBookletProfile, id: BookletScaleId): PrimaryEgoRow {
  const scale = profile.scales.find((item) => item.id === id);
  const raw = scale?.raw ?? 0;
  const positive = scale?.positive ?? 0;
  const negative = scale?.negative ?? 0;
  const plus = rawScoreToPlus243Tier(raw);
  const total = Math.max(positive + negative, 1);
  return {
    id,
    name: NAME[id],
    raw,
    slot: slotOf(raw),
    band: bandOf(raw),
    level: scale?.level ?? 'C',
    plusDigit: plus.digitLabel,
    plusLabel: plus.label,
    positive,
    negative,
    negPercent: Math.round((negative / total) * 100),
  };
}

function validityRows(profile: ClientBookletProfile): PrimaryValidityRow[] {
  const v = profile.validity;
  return [
    {
      code: 'IMC',
      name: '반응 성실도',
      value: `20·50·80번 · ${statusKo(v.imc)}`,
      cut: '지정 응답 이탈 시 주의/무효',
      status: v.imc,
      read:
        v.imc === 'normal'
          ? '지시 문항에 기대한 응답이 유지되어 문항 읽기 신뢰는 유지됩니다.'
          : '지시 문항 이탈이 있어 무성의·오독 가능성을 1차 판독에 반영합니다.',
    },
    {
      code: 'L',
      name: '사회적 바람직성',
      value: `${v.lieScore}/15`,
      cut: '11점 이상 방어·위장 가능',
      status: v.lie,
      read:
        v.lieScore >= 11
          ? '바람직성 점수가 절단점 이상입니다. 완벽성 위장·인상 관리가 프로파일을 평탄화했을 수 있습니다.'
          : '바람직성 점수는 절단점 아래입니다. 사회적 포장이 주된 왜곡원으로 보이지 않습니다.',
    },
    {
      code: 'F',
      name: '비전형 왜곡',
      value: `${v.infreqScore}/15`,
      cut: '9점 이상 극단·무작위 가능',
      status: v.infreq,
      read:
        v.infreqScore >= 9
          ? '드문 문항에 동의가 많습니다. 고통 호소 또는 무작위 응답을 감별해야 합니다.'
          : '비전형 문항 동의는 절단점 아래입니다. 극단 호소가 전면을 덮지는 않습니다.',
    },
    {
      code: 'VRIN',
      name: '일관성',
      value: `불일치 ${v.vrinMismatch}쌍`,
      cut: '1쌍 주의 · 2쌍 이상 무효 경향',
      status: v.vrin,
      read:
        v.vrinMismatch >= 2
          ? '대립 쌍 불일치가 2쌍 이상입니다. 프로파일 수치 해석은 보류하는 쪽이 안전합니다.'
          : v.vrinMismatch === 1
            ? '대립 쌍 1개가 어긋났습니다. 조건부 해석과 응답 속도 점검이 필요합니다.'
            : '대립 쌍 불일치가 없습니다. 응답 방향은 서로 맞게 이어집니다.',
    },
  ];
}

function trustLine(profile: ClientBookletProfile): string {
  const v = profile.validity.overall;
  if (v === 'invalid') return '종합 타당도 무효. 아래 수치는 기록용이며 성격 결론으로 쓰지 않습니다.';
  if (v === 'caution') return '종합 타당도 주의. 수치는 제시하되 방어·기울기를 원인 설명에 포함합니다.';
  return '종합 타당도 정상. 1차 판독으로 프로파일 비교가 가능합니다.';
}

function findings(profile: ClientBookletProfile, rows: PrimaryEgoRow[]): PrimaryFinding[] {
  const loud = [...rows].sort((a, b) => b.raw - a.raw)[0];
  const quiet = [...rows].sort((a, b) => a.raw - b.raw)[0];
  const negHeavy = [...rows].sort((a, b) => b.negPercent - a.negPercent)[0];
  const cp = rows.find((row) => row.id === 'CP')!;
  const np = rows.find((row) => row.id === 'NP')!;
  const adult = rows.find((row) => row.id === 'A')!;
  const ok = profile.ok;
  const selfGap = ok.selfPlus - ok.selfMinus;
  const otherGap = ok.otherPlus - ok.otherMinus;

  const parentDynamic =
    cp.raw - np.raw >= 8
      ? 'CP가 NP보다 분명히 높아 통제·규칙이 돌봄보다 앞섭니다. 비판이 보호를 대체하는 부모 자아 역동입니다.'
      : np.raw - cp.raw >= 8
        ? 'NP가 CP보다 분명히 높아 돌봄이 원칙·책임보다 앞섭니다. 선 긋기보다 수용이 먼저 나오는 부모 자아 역동입니다.'
        : 'CP와 NP 차이가 크지 않아 부모 자아 안에서 원칙·책임과 돌봄이 함께 있습니다.';

  return [
    {
      area: '타당도',
      result: trustLine(profile),
      cause:
        profile.validity.lieScore >= 11
          ? 'L 상승은 평가 상황에서 자신을 단정하게 보이려는 방어로 설명하는 편이 맞습니다.'
          : profile.validity.vrinMismatch >= 1
            ? 'VRIN 불일치는 문항을 반대 방향으로 읽지 못했거나 응답이 흔들린 결과일 수 있습니다.'
            : '타당도 척도가 절단점 안에 있어, 점수 패턴을 응답 태도가 만든 가짜 상승으로 보기는 어렵습니다.',
      brief:
        profile.validity.overall === 'invalid'
          ? '해석 보류. 수면·속도 확인 후 재검사. 성격 개입 계획을 이 수치에 묶지 않습니다.'
          : '타당도 주의 척도만 면담에서 먼저 확인하고, 정상 척도는 프로파일 비교에 사용합니다.',
    },
    {
      area: `${loud.id} 상위`,
      result: `${loud.name} ${loud.raw}점 · 위치 ${loud.slot} · ${loud.band} · 243+ ${loud.plusDigit}.`,
      cause: `${loud.name}가 가장 활성화되어 스트레스 시 이 기능이 먼저 마이크를 잡습니다. 부정 비율 ${loud.negPercent}%.`,
      brief: `개입 초점은 ${loud.id}를 없애는 것이 아니라, 한 단계 낮추거나 인접 자아(특히 A)가 끼어들 시간을 만드는 것입니다.`,
    },
    {
      area: `${quiet.id} 하위`,
      result: `${quiet.name} ${quiet.raw}점 · 위치 ${quiet.slot} · ${quiet.band} · 243+ ${quiet.plusDigit}.`,
      cause: '저활성은 능력 부재보다, 그 기능이 최근에 쓰이지 않거나 다른 자아가 자리를 차지한 상태에 가깝습니다.',
      brief: `회기당 ${quiet.id} 행동 하나를 과제로 고정합니다. 점수 자체를 숙제로 주지 않습니다.`,
    },
    {
      area: '부모 자아 CP–NP',
      result: `CP ${cp.raw} (${cp.level}/${cp.plusLabel}) · NP ${np.raw} (${np.level}/${np.plusLabel}).`,
      cause: parentDynamic,
      brief: '차이 8점 이상이면 높은 쪽을 낮추기보다 낮은 쪽에 한 문장 과제를 줍니다.',
    },
    {
      area: '성인 A 조율',
      result: `A ${adult.raw}점 · 긍정 ${adult.positive} / 부정 ${adult.negative}.`,
      cause:
        adult.band === '낮음'
          ? '성인 자아가 낮아 부모·아동 자아의 자동 반응이 걸러지지 않기 쉽습니다.'
          : '성인 자아가 중간 이상이라 사실과 선택을 개입의 축으로 쓸 수 있습니다.',
      brief: '결정 장면에서 사실 한 줄과 욕구 한 줄을 나누는 60초 절차만 안내합니다.',
    },
    {
      area: '긍정/부정',
      result: `부정 비율이 가장 큰 척도 ${negHeavy.id} ${negHeavy.negPercent}% (부정 ${negHeavy.negative} · 긍정 ${negHeavy.positive}).`,
      cause:
        negHeavy.negPercent >= 55
          ? '해당 자아는 에너지가 있어도 부정 진술 동의로 쓰이고 있어, 자기비판이나 소진된 사용일 수 있습니다.'
          : '부정 비율이 과반을 넘긴 척도가 두드러지지 않습니다. 사용 방식은 비교적 수용된 쪽에 가깝습니다.',
      brief: '부정 비율 55% 이상 척도는 강점 코칭보다 소진·자기공격 여부를 먼저 묻습니다.',
    },
    {
      area: '오케이 좌표',
      result: `I+ ${ok.selfPlus} / I− ${ok.selfMinus} (차 ${selfGap}) · U+ ${ok.otherPlus} / U− ${ok.otherMinus} (차 ${otherGap}) · ${ok.position}.`,
      cause:
        selfGap >= 0 && otherGap < 0
          ? '자기는 유지하고 타인에게는 선을 긋는 좌표입니다. 비판이 자기보호로 기능할 수 있습니다.'
          : selfGap < 0 && otherGap >= 0
            ? '타인은 괜찮게 두고 자신은 낮추는 좌표입니다. 맞추기와 자기검열이 같이 있기 쉽습니다.'
            : selfGap >= 0 && otherGap >= 0
              ? '자기·타인 모두 긍정 축이 앞섭니다. 갈등 회피나 거절·선 긋기 지연이 숨은 비용일 수 있습니다.'
              : '자기·타인 부정 축이 앞섭니다. 위축과 불신이 서로를 강화하는 좌표입니다.',
      brief: '좌표를 고치라고 하지 말고, 이번 주 거리 한 칸(가까이/나란히/한 걸음)만 실험으로 제안합니다.',
    },
  ];
}

export function buildPrimaryReadout(profile: ClientBookletProfile): PrimaryReadout {
  const egoRows = ORDER.map((id) => scaleRow(profile, id));
  const loudId = [...egoRows].sort((a, b) => b.raw - a.raw)[0].id;
  const quietId = [...egoRows].sort((a, b) => a.raw - b.raw)[0].id;
  return {
    profile,
    trustLine: trustLine(profile),
    validityRows: validityRows(profile),
    egoRows,
    loudId,
    quietId,
    findings: findings(profile, egoRows),
    limits: [
      '척도 위치는 합계 10~50을 0~100으로 펼친 값이며 인구 규준 T점수나 백분위가 아닙니다.',
      '243패턴(A/B/C)은 성별 절단, 243+는 합계 9단계입니다. 둘을 같은 등급으로 읽지 않습니다.',
      'IMC는 20·50·80, L은 10·40·70(15점, 11점 절단), F는 30·60·90(15점, 9점 절단), VRIN은 대립 쌍입니다.',
      '이 보고서는 1차 판독이며 진단·의료·법적 판단을 대체하지 않습니다.',
    ],
  };
}

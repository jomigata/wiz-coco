export type BookletValidityStatus = 'normal' | 'caution' | 'invalid';

export type BookletScaleId = 'CP' | 'NP' | 'A' | 'FC' | 'AC';

export type BookletScale = {
  id: BookletScaleId;
  /** 10~50 합계 */
  raw: number;
  /** 긍정 5문항 합 (5~25) */
  positive: number;
  /** 부정 5문항 합 (5~25) */
  negative: number;
  /** 243패턴 A/B/C */
  level: 'A' | 'B' | 'C';
};

export type ClientBookletProfile = {
  id: string;
  /** 화면용 짧은 이름. 샘플 전환·실제 검사 구분 */
  sourceLabel: string;
  clientName: string;
  reportDate: string;
  /** 없으면 null */
  birthYear: number | null;
  /** 원문. 화면에서는 남/여로 줄입니다. */
  gender: string;
  validity: {
    overall: BookletValidityStatus;
    imc: BookletValidityStatus;
    lie: BookletValidityStatus;
    infreq: BookletValidityStatus;
    vrin: BookletValidityStatus;
    /** 바람직성 원점수 / 15 */
    lieScore: number;
    /** 비전형 원점수 / 15 */
    infreqScore: number;
    /** 일관성 불일치 쌍 수 */
    vrinMismatch: number;
  };
  scales: BookletScale[];
  ok: {
    selfPlus: number;
    selfMinus: number;
    otherPlus: number;
    otherMinus: number;
    /** 예: 자기긍정 · 타인긍정 */
    position: string;
  };
};

export type BookletMark = 'rose' | 'green' | 'sky' | 'amber' | 'violet';

export type BookletEnergyBand = 'A' | 'B' | 'C';

export type BookletQuad = 'pp' | 'pn' | 'np' | 'nn';

export type BookletBlock =
  | { type: 'p'; text: string }
  | { type: 'note'; text: string; variant?: 'meta' }
  | { type: 'stats'; items: { label: string; value: string }[] }
  | { type: 'lights'; items: { label: string; status: BookletValidityStatus }[] }
  | {
      type: 'vbars';
      items: { label: string; value: number; max: number; tone: BookletMark }[];
    }
  | {
      type: 'glance';
      facts: { label: string; value: string; tone?: BookletValidityStatus }[];
      /** 243+ 문자 등급. A 높음 · B 보통 · C 낮음. okValue는 A열만 없음 */
      scores: {
        label: string;
        /** 하단 축. 예: CP/U− */
        axis: string;
        value: number;
        band: BookletEnergyBand;
        energy: string;
        okValue: number | null;
      }[];
      title: string;
    }
  | {
      type: 'hbars';
      title?: string;
      items: { label: string; value: number; max: number; tone: BookletMark }[];
    }
  | {
      type: 'versus';
      leftLabel: string;
      leftValue: number;
      rightLabel: string;
      rightValue: number;
      max: number;
      caption: string;
    }
  | { type: 'quad'; active: BookletQuad }
  | { type: 'meter'; label: string; value: number; max: number; tone: BookletMark; caption: string }
  | { type: 'dual'; client: string; counselor: string; clientTitle?: string; counselorTitle?: string }
  | {
      type: 'stack';
      items: { label: string; positive: number; negative: number }[];
    }
  | { type: 'terms'; rows: { easy: string; pro: string; now: string }[] }
  | { type: 'box'; title: string; lines: string[] }
  | { type: 'checks'; title: string; items: string[] }
  | { type: 'write'; title: string; hint: string; rows: number };

export type BookletPageModel = {
  no: number;
  chapter: string;
  title: string;
  blocks: BookletBlock[];
};

export type ClientBooklet = {
  profile: ClientBookletProfile;
  pages: BookletPageModel[];
};

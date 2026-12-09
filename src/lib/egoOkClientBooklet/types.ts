export type BookletValidityStatus = 'normal' | 'caution' | 'invalid';

export type BookletScaleId = 'CP' | 'NP' | 'A' | 'FC' | 'AC';

export type BookletScale = {
  id: BookletScaleId;
  raw: number;
};

export type ClientBookletProfile = {
  id: string;
  /** 화면용 짧은 이름. 샘플 전환·실제 검사 구분 */
  sourceLabel: string;
  clientName: string;
  reportDate: string;
  validity: {
    overall: BookletValidityStatus;
    imc: BookletValidityStatus;
    lie: BookletValidityStatus;
    infreq: BookletValidityStatus;
    vrin: BookletValidityStatus;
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

export type BookletQuad = 'pp' | 'pn' | 'np' | 'nn';

export type BookletBlock =
  | { type: 'p'; text: string }
  | { type: 'note'; text: string }
  | { type: 'stats'; items: { label: string; value: string }[] }
  | { type: 'lights'; items: { label: string; status: BookletValidityStatus }[] }
  | {
      type: 'vbars';
      items: { label: string; value: number; max: number; tone: BookletMark }[];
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

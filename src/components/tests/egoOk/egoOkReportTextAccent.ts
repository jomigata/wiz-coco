/**
 * 이고-오케 상담 리포트(탭 1~10) 본문 강조색 — 일률 규칙
 *
 * 강조 대상 (이 목록만 색·medium 굵기, 나머지는 본문색):
 * 1. 자아 기호: CP, NP, A, FC, AC
 * 2. 자아·243 고정 명칭(Plus243KeyText 토큰)
 * 3. 극성: (긍정), (부정) / 문맥상 「긍정」「부정」 라벨
 * 4. 단계·구간: N단계, N~M단계, 권장 구간, 권장|부족|과잉|매우 낮음 등 243 구간어
 * 5. 부정성 판정: 권장, 경미 주의, 주의, 강한 주의, 고강도 주의, 즉시 개입, N%
 * 6. 상담 주의 구: 주의·개입, 주의·비판 (문장 내 고정 표현만)
 *
 * 강조하지 않음: 일반 어휘(돌봄, 에너지, 협조, 확인, 활용 등), 구두점만 있는 토큰
 *
 * 문장당 강조 개수(자동): 짧은 문장 1 · 보통 2 · 긴 문장 3 (`egoOkReportAccentRender.tsx`)
 */

import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 다크 패널 — 채도를 낮춘 통일 팔레트 */
export const EGO_OK_REPORT_ACCENT = {
  scale: {
    CP: '#e8a0ab',
    NP: '#7dceb0',
    A: '#9ec9ef',
    FC: '#e8c96a',
    AC: '#b8a8e8',
  } satisfies Record<EgoScaleId, string>,
  positive: '#8ecae6',
  negative: '#e8a0a8',
  stage: '#dcc68a',
  band: {
    ok: '#8fd9b0',
    mild: '#e8c96a',
    caution: '#e8b86a',
    alert: '#e89898',
  },
  punctuation: 'rgba(148, 163, 184, 0.5)',
} as const;

export function egoOkReportAccentScaleId(id: string): string | undefined {
  if (id === 'CP' || id === 'NP' || id === 'A' || id === 'FC' || id === 'AC') {
    return EGO_OK_REPORT_ACCENT.scale[id];
  }
  return undefined;
}

/** 부정성 %·구간 라벨 */
export function egoOkReportAccentPolarityToken(part: string): string | undefined {
  const scale = egoOkReportAccentScaleId(part);
  if (scale) return scale;
  if (part === '권장') return EGO_OK_REPORT_ACCENT.band.ok;
  if (part === '경미 주의') return EGO_OK_REPORT_ACCENT.band.mild;
  if (part === '주의') return EGO_OK_REPORT_ACCENT.band.caution;
  if (part === '강한 주의' || part === '고강도 주의' || part === '즉시 개입') {
    return EGO_OK_REPORT_ACCENT.band.alert;
  }
  if (part === '부정') return EGO_OK_REPORT_ACCENT.negative;
  if (/^\d+%$/.test(part)) return EGO_OK_REPORT_ACCENT.negative;
  if (part === '5자아') return EGO_OK_REPORT_ACCENT.positive;
  return undefined;
}

/** 이고그램 해석 문장(Scale 포스터) — 최소 강조 */
export function egoOkReportAccentEgogramToken(token: string): string | undefined {
  if (token === ' — ' || token === ' · ') return EGO_OK_REPORT_ACCENT.punctuation;
  const scale = egoOkReportAccentScaleId(token);
  if (scale) return scale;
  if (/\(긍정\)$/.test(token)) return EGO_OK_REPORT_ACCENT.positive;
  if (/\(부정\)$/.test(token)) return EGO_OK_REPORT_ACCENT.negative;
  if (
    /^\d+단계$/.test(token) ||
    /^\d+~\d+단계$/.test(token) ||
    token === '권장 구간' ||
    token === '4~6단계' ||
    token === '6단계 이하' ||
    token === '6단계 방향'
  ) {
    return EGO_OK_REPORT_ACCENT.stage;
  }
  if (token === '주의·개입' || token === '주의·비판') return EGO_OK_REPORT_ACCENT.band.caution;
  if (token === '긍정·부정') return EGO_OK_REPORT_ACCENT.positive;
  if (token === '비판·통제' || token === '비판·제약') return EGO_OK_REPORT_ACCENT.negative;
  if (token === '돌봄·격려' || token === '배려·돌봄') return EGO_OK_REPORT_ACCENT.positive;
  if (token === '위축·반발') return EGO_OK_REPORT_ACCENT.band.caution;
  if (token === '강점 활용' || token === '강점') return EGO_OK_REPORT_ACCENT.band.ok;
  if (token === '권장' || token === '부족' || token === '과잉' || token === '매우 낮음') {
    return egoOkReportAccentPlus243Band(token);
  }
  if (token === '주의') return EGO_OK_REPORT_ACCENT.band.caution;
  if (token.startsWith('「') && token.endsWith('」')) return EGO_OK_REPORT_ACCENT.scale.AC;
  if (token.startsWith('AC ') || token === 'AC 억압·독단 언어') return EGO_OK_REPORT_ACCENT.scale.AC;
  if (token.startsWith('CP ')) return EGO_OK_REPORT_ACCENT.scale.CP;
  if (token.startsWith('NP ')) return EGO_OK_REPORT_ACCENT.scale.NP;
  if (token.startsWith('FC ')) return EGO_OK_REPORT_ACCENT.scale.FC;
  if (token.startsWith('A ') && token.length > 2) return EGO_OK_REPORT_ACCENT.scale.A;
  if (token === '구체적 요청' || token === '잘못을 시인' || token === '자기주장') return EGO_OK_REPORT_ACCENT.band.ok;
  if (token === '죄책감·자기비하' || token === '욕구불만·불안' || token === '협조·타협' || token === '규칙 준수') {
    return EGO_OK_REPORT_ACCENT.scale.AC;
  }
  return undefined;
}

function egoOkReportAccentPlus243Band(token: string): string | undefined {
  if (token === '권장' || token === '유지') return EGO_OK_REPORT_ACCENT.band.ok;
  if (token === '부족' || token === '매우 낮음') return EGO_OK_REPORT_ACCENT.band.mild;
  if (token === '과잉' || token === '주의' || token === '급선무') return EGO_OK_REPORT_ACCENT.band.alert;
  return undefined;
}

export type Plus243KeyAccentPalette = {
  cp: string;
  np: string;
  a: string;
  fc: string;
  ac: string;
  stage: string;
  ok: string;
  low: string;
  high: string;
};

export function plus243KeyAccentPaletteDark(): Plus243KeyAccentPalette {
  const { scale, stage, band } = EGO_OK_REPORT_ACCENT;
  return {
    cp: scale.CP,
    np: scale.NP,
    a: scale.A,
    fc: scale.FC,
    ac: scale.AC,
    stage,
    ok: band.ok,
    low: band.mild,
    high: band.alert,
  };
}
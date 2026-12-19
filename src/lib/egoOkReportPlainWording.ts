/**
 * 검사 **결과 화면** — CP·부모 축에서 「기준」처럼 딱딱한 말을 내담자용 쉬운 말로 통일.
 * (문항 본문, 채점·타당도 「채점 기준」, UI 「해석 기준」 패널 제목 등은 대상 아님)
 */
const CP_PLAIN_REPLACEMENTS: [RegExp, string][] = [
  [/기준을\s*세우고/g, '규칙과 약속을 지키며'],
  [/기준을\s*세우는/g, '규칙과 약속을 지키는'],
  [/기준과\s*따뜻함/g, '원칙·책임과 따뜻함'],
  [/기준과\s*비판/g, '원칙·책임과 비판'],
  [/기준과\s*온기/g, '규칙 감각과 온기'],
  [/기준보다/g, '원칙·책임보다'],
  [/기준·지적/g, '원칙·책임과 지적'],
  [/기준이나\s*강조/g, '원칙·책임이나 강조'],
  [/기준이\s*흐려/g, '규칙 감각이 흐려'],
  [/자기\s*기준과/g, '자기 원칙과'],
  [/통제·기준이/g, '통제·규칙이'],
  [/기준과\s*돌봄/g, '원칙·책임과 돌봄'],
  [/기준·조율/g, '규칙·조율'],
  [/기준이\s*선명/g, '지킬 규칙이 분명'],
  [/필요할\s*때\s*기준이/g, '필요할 때 규칙 감각이'],
  [/기준이\s*약해/g, '규칙 감각이 약해'],
];

/** 화면에 노출하기 전 CP 맥락 「기준」 치환 */
export function applyEgoOkReportPlainWording(text: string): string {
  if (!text) return text;
  let out = text;
  for (const [re, rep] of CP_PLAIN_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out;
}

/** 작업·대체 기록용 (내담자 결과 카피) */
export const EGO_OK_CP_PLAIN_WORDING_MAP: { before: string; after: string; note: string }[] = [
  { before: '기준을 세우고 / 기준을 세우는', after: '규칙과 약속을 지키며 / 지키는', note: 'CP·부모 축 장점·윤곽' },
  { before: '기준과 따뜻함 / 기준과 돌봄', after: '원칙·책임과 따뜻함 / 돌봄', note: 'CP↔NP 균형' },
  { before: '기준과 비판 / 기준·지적', after: '원칙·책임과 비판 / 원칙·책임과 지적', note: 'CP가 앞설 때' },
  { before: '기준보다', after: '원칙·책임보다', note: 'NP·돌봄과 비교' },
  { before: '기준과 온기', after: '규칙 감각과 온기', note: '역N형·낮은 부모축' },
  { before: '자기 기준과', after: '자기 원칙과', note: '인생태도·자기긍정' },
  { before: '통제·기준', after: '통제·규칙', note: '1차 리드아웃 부모 역동' },
  { before: '기준이 흐려 / 기준이 약해', after: '규칙 감각이 흐려 / 약해', note: '243+ 상담 요약' },
  { before: '기준이 선명 / 필요할 때 기준이', after: '지킬 규칙이 분명 / 필요할 때 규칙 감각이', note: '내담자 부록 코칭(CP)' },
  { before: '기준이나 강조', after: '원칙·책임이나 강조', note: 'CP·NP 대화 패턴' },
  { before: '기준·조율', after: '규칙·조율', note: '상담 주제 제목' },
];
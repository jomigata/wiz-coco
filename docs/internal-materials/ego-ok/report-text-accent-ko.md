# 이고-오케 상담 리포트 (탭 1~10) — 본문·강조 규칙

구현: `src/components/tests/egoOk/egoOkReportTextAccent.ts`, `egoOkReportReadable.tsx`

## 줄간격

- 일반 본문: `leading-[1.65]`
- compact 탭: `leading-[1.55]` (snug 사용 안 함)
- 목록 항목 간: `space-y-2.5` ~ `space-y-3`

## 강조색 (다크 패널)

| 역할 | 예 |
|------|-----|
| 자아 CP·NP·A·FC·AC | 통일 파스텔 5색 |
| (긍정) / 긍정 라벨 | 하늘 계열 |
| (부정) / 부정 % | 연한 장미 |
| N단계·권장 구간 | 연한 황토 |
| 권장·주의·강한 주의 등 판정어 | 녹→황→장미 단계 |
| 일반 단어(돌봄, 에너지, 확인 등) | **강조 안 함** |

강조 시 굵기·간격: `font-medium tracking-wide mx-0.5`

## 문장당 강조 개수

- 본문은 **문장 단위로 이어지게** 렌더링하고, 문장마다 후보 토큰 중 색을 입힌다 (`splitReportSentences` + 인라인 span).
- 개수는 **문장 길이(공백 제외)에 따라 자동**: 약 42자 미만 **1개**, 42~87자 **2개**, 88자 이상 **3개** (`accentMaxForSentence`).
- 긴 문장에서는 **문자 위치 간격**을 두고 고르게 고른 뒤 색 적용 (`pickSpreadHighlightIndices`).
- 우선순위 예: 자아 기호 → (긍정)/(부정) → 「인용」·AC 억압… → N단계·N% → 권장/부족/과잉 → 주의 계열 → 긴 고정 구

## 적용 컴포넌트

- `Plus243KeyText` / `Plus243CounselTopicText`
- `PolarityInsightRich`
- `RichEgogramText` (자아 분석 포스터)
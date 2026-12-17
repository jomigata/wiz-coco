# 이고-오케 상담 리포트 (탭 1~10) — 본문·강조 규칙

구현: `egoOkReportTextAccent.ts`, `egoOkReportAccentRender.tsx`, `egoOkReportReadable.tsx`, `src/lib/egoOkReportProseFormat.ts`

## 본문 가독성 후처리 (4규칙)

1. **문장부호**: 종결 어미 뒤 `,` → `.` · `입니다, 그리고` → 문장 분리
2. **가운뎃점**: 단어 연결(환상·회피)은 유지 · 나열용 `, ·` / `· 행동`은 줄바꿈 + 불릿(`EgoOkReportReadableLines`)
3. **공백·겹괄호**: 연속 공백 1칸 · `『A』 『B』` → `『A』, 『B』`
4. **구조**: `parseReportProseStructure` → 진단 문단 + 행동 불릿 (`EgoOkReportFormattedProse`)

데이터: `joinReportNoteLines` · `buildPlus243StageGuidance`의 실천 항목은 `•` 별도 줄.

## 줄간격

- 일반 본문: `leading-[1.65]`
- compact 탭: `leading-[1.55]` (snug 사용 안 함)
- **불릿 목록**(행동 지침 등): `leading-[1.5]` / compact `leading-[1.45]` · 항목 간 `space-y-2` / compact `space-y-1.5`

## 강조색 (다크 패널)

| 역할 | 예 |
|------|-----|
| 자아 CP·NP·A·FC·AC | 통일 파스텔 5색 |
| (긍정) / 긍정 라벨 | 하늘 계열 |
| (부정) / 부정 % | 연한 장미 |
| N단계·권장 구간 | 연한 황토 |
| 권장·주의·강한 주의 등 판정어 | 녹→황→장미 단계 |
| 「인용 구」·상담 핵심 구(구체적 요청 등) | 자아/행동 계열 (과도 남발 금지) |
| 일반 단어(돌봄, 에너지, 확인 등) | **강조 안 함** |

강조 시 굵기·간격: `font-medium tracking-wide mx-0.5`

## 문장·가독성 규칙 (`egoOkReportAccentRender.tsx`)

1. **문장 연결**: 마침표·줄바꿈 단위로 나눈 뒤 이어 붙여 한 흐름으로 읽히게 함(문장 사이 공백 유지).
2. **문장당 개수**  
   - 짧은 문장(약 22자 미만): **최대 1개**  
   - 보통: **최대 2개**  
   - 긴 문장(약 82자 이상): **최대 3개**, 토큰 사이 **최소 간격(글자 수 비율)** 으로 한쪽에 몰리지 않게 함.
3. **위치 분산**: 각 강조의 상대 위치를 시작/중간/끝 밴드로 나눔. **같은 밴드가 3문장 연속**이면 다음 문장에서는 그 밴드를 피함(시작만·중간만 반복되는 «계단» 방지).
4. **우선순위**: 자아 기호 → 「인용」→ (긍정)/(부정) → N단계·N% → 권장/부족/과잉 → 주의 계열 → 긴 고정 구.
5. **혼잡 방지**: 후보 토큰이 많아도 위 개수·간격·연속 위치 규칙이 우선.

## 적용 컴포넌트

- `EgoOkReportAccentBody` / `Plus243KeyText` / `Plus243CounselTopicText`
- `PolarityInsightRich`
- `RichEgogramText` (자아 분석 포스터)
- `EgoOkReportReadableLines` (불릿 본문)
- `EgoOkValiditySection` 지표 설명
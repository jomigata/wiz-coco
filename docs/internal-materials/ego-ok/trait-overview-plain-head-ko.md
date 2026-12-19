# 전체적인 성격특성 · 그래프 좌측 장점·단점

탭 **전체적인 성격특성** 상단 블록(그래프 왼쪽)의 **장점·단점** 문장은 `buildMultidimensionalPlainStrengths` / `buildMultidimensionalPlainWeaknesses` (`egoOkTraitOverviewPlainBlend.ts`)로 생성합니다.

## 중요도 (문장 가중치 순)

1. **에너지 합·평균 단계** — 매우 낮으면(전 자아 부족) 장·단점은 「영향 미미」 전용 문단, 이후 항목은 가중치 축소
2. **쌍 관계** — 부모(CP↔NP)·아이(FC↔AC)·판단(A) 상대 높낮이. 단계 차가 0~1이면 **높은 쪽이 낮은 쪽에 잠깐 스며드는** 완성 문장 (`한 걸음 높아`, `잠깐 끌려` 등)
3. **부정성 사용 빈도** — 긍·부 %, 부정 특성 카피(완성 문장)
4. **오케이** — U+/U−/I+/I−, 인생태도 방향

## 출력 규칙

- 완전한 **문장** 2~3개(마침표). `·`로 형용사를 이어 붙이지 않음
- **쉬운 말**: CP·부모 축 성격 설명에서 「기준」 대신 **원칙·책임**, **규칙과 약속**, **규칙 감각** (`egoOkReportPlainWording.ts` · 최종 출력에 `applyEgoOkReportPlainWording`)
- **가운뎃점 나열**: 「죄책감·남을 …」처럼 **·로만 이어 붙이지 않음** — `softenPlainMiddotEnumerations`로 **이거나·과** 등 문장 연결
- 금지: 자아 코드, %, 점, 단계, 243, 이고/오케이그램, N형, 깨진 조각(「려는」「을 쓰려는」「로 고정」)
- `isValidClause` + `sanitizeTraitOverviewPlainText` 통과

## 연동

`buildTraitOverviewHeadBlocks` → UI `EgoOkReportTraitOverviewSection`

## 희·노·애·락 (MVP)

그래프 우측 하단: [`four-moods-trait-overview-mvp-ko.md`](./four-moods-trait-overview-mvp-ko.md) · `buildFourMoodCards` · `EgoOkTraitFourMoodsPanel`
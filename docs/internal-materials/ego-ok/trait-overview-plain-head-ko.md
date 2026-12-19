# 전체적인 성격특성 · 그래프 좌측 장점·단점

탭 **전체적인 성격특성** 상단 블록(그래프 왼쪽)의 **장점·단점** 문장은 `buildMultidimensionalPlainStrengths` / `buildMultidimensionalPlainWeaknesses` (`egoOkTraitOverviewPlainBlend.ts`)로 생성합니다.

## 입력(내부만, 문장에 노출 금지)

- 다섯 자아 각각: 243+ 단계(에너지), 긍·부 %, 매뉴얼 강점·주의, 부정성 특성 카피
- 곡선 형태(분류만)
- 오케이 네 막대(U+/U−/I+/I−) 상대 높낮이, 인생태도 축(uAxis/iAxis)

## 출력 규칙

- **2문장** × 장점 / 단점
- **쉬운 성격 단어·동사** 위주 (예: 따뜻함, 기준, 충동, 억누름)
- 금지: 자아 코드, %, 점, 단계, 243, 이고/오케이그램, N형 등 전문 라벨
- 최종 `sanitizeTraitOverviewPlainText` 통과

## 연동

`buildTraitOverviewHeadBlocks` → UI `EgoOkReportTraitOverviewSection`
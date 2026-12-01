# 99문항 화면 줄바꿈 기준

`scripts/ego-ok-reading-wrap.mjs` · `scripts/build-items-99-final.mjs` · 검사 화면 `egoOkQuestionReading.tsx`

소스: `items-99-source.tsv` (한 줄 = 문항 1개, `@` = 강제 줄바꿈)

## 원칙

1. **가능하면 2줄** — 쉼표(`, `) 뒤·문장 단락 경계에서 끊어 읽기 쉽게 한다.
2. **쉼표가 있으면 우선 쉼표** — 40자 이하라도 쉼표로 2줄이 맞으면 줄바꿈을 넣는다.
3. **좁은 화면** — 한 줄이 너무 길어 **3줄 이상**이 필요하면, 단어 중간이 아니라 **쉼표·단락**을 따라 여러 줄로 나눈다 (`applyCommaParagraphReflow`).

상수(저장 기본): `READING_SINGLE_LINE_MAX = 40`, `READING_LINE_MAX = 42`  
런타임: 뷰포트 너비 → `estimateCharsPerLine` (약 17px 고딕)

## 빌드 규칙 (우선순위)

| 순서 | 조건 | `readingText` |
|------|------|----------------|
| 1 | `@` 포함 | `@` → `\n` |
| 2 | 쉼표 1개, 2줄 각 42자 이하 | 그 쉼표 뒤에서 줄바꿈 |
| 3 | 쉼표 2개 이상 | 42자 이내 2줄이 되는 쉼표 위치 중 균형이 가장 좋은 곳 |
| 4 | 위가 안 되면 | 쉼표 단위로 3줄 이상 패킹 (`packLinesAtCommas`) |
| 5 | 쉼표 없음 | `@` 또는 길이에 따라 공백 2줄 (55·61은 `@`) |
| 6 | 쉼표 없음, 40자 초과 | 공백 균형 2줄 |

## `@` 강제 줄바꿈 (타당도·쉼표 없는 2줄)

| No | `@` 위치 (앞절 끝) |
|----|-------------------|
| 55 | …속에서 |
| 61 | …말을 |
| 78 | …착각해, |

(기타 타당도 문항은 쉼표만으로 2줄 처리되는 경우가 많음.)

## 검사 화면 타이포 (가독성)

`src/lib/egoOkQuestionReadingStyles.ts` — Noto Sans KR(`font-sans`), **400** 굵기 + 약한 `text-shadow`, `line-height: 1.7`, 자간 `0.018em`, 어간 `0.06em`, 쉼표 뒤 U+2009. 의미 줄 사이 **추가 gap 없음**.

## 갱신

문구·`@` 변경 후: `npm run build:ego-ok-items-99`
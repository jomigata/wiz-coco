# 이고-OK · CP~AC 분석 탭 「지금 상태」교차 주의 문안

5~9번 탭(비판적 부모 CP, 양육적 부모 NP, 성인 A, 자유로운 아이 FC, 순응하는 아이 AC) 상단 **지금 상태** 블록은 `buildPlus243StageGuidance` → `adaptCrossScaleCautionLines` 로 원고 주의 문장을 **실제 검사 단계**에 맞게 고친다.

## 원칙

1. **현재 탭 자아의 단계·패턴만 우선**으로 설명한다. 상대 척도가 **권장 구간(4~6)** 이면 `N단계(권장 구간)`처럼 단계를 **굳이 나열하지 않는다**.
2. **현재 척도가 권장(4~6)이면** 7단계 이상·과잉 쪽 부정 특성(거절 못함, 과보호, 무감정 등)을 **이미 나타난 것처럼 쓰지 않는다**. 요약은 `RECOMMENDED_STAGE_TRAIT` 한 줄을 쓰고, 주의는 `cautionsForStage`로 과잉 전제 문장을 걸러 낸다.
3. 설명글 기본 표기는 **`권장구간`만** 쓰고, 같은 말 뒤에 `(4,5,6단계)`를 반복하지 않는다.
4. **검사 결과에 없는 패턴**과의 대비 문구를 넣지 않는다.  
   예: CP 과잉 + AC 권장일 때 「참다가 폭발하는 조합보다」는 **CP·AC 둘 다 과잉**일 때만 해당한다.
5. 원고의 「○가 높은데 △가 낮으면」 같은 **가정형** 문장은, 단계가 맞을 때만 **팩트 문장**(각 자아 N단계로 …)으로 바꾸고, 맞지 않으면 **탭 자아 중심 한 줄**(먼저 ○ 에너지를 한 단계 키우는 것이 중요)로 대체한다. 해당 자아 **부정 %가 51% 이상**(51–60, 61%↑)이면 에너지 키우기·내리기 문장은 `describeStatus*`(`egoOkPolarityPlus243Adjust`)로 **부정적인 표현·생각을 먼저** 본 뒤 단계·에너지를 맞추는 순서와 같은 뜻으로 쓴다. 41–50%는 기존 에너지 우선 문구를 유지한다.
6. 「~보다」「가정 비교보다」는 **둘 다 부족(1~3)** 처럼 비교 자체가 무의미할 때, 또는 상담 우선순위 안내로만 제한적으로 쓴다.

## 구현 위치

| 역할 | 파일 · 심볼 |
|------|-------------|
| 교차 주의 보정 | `src/lib/egogramManualNineStage.ts` · `adaptCrossScaleCautionLines`, `cpAcTogetherHighCautionLine`, `npDeficitCpCautionLine`, `cpDeficitFcCautionLine`, `fcDeficitCpAcCautionLine`, `acDeficitFcTraitLine`, `aExcessFcCautionLine` |
| 지금 상태 조립 | `buildPlus243StageGuidance(scaleId, stage, stages, negativeBand)` — `egogramNegativeBandForScale` |
| 부정·에너지 문장 | `egoOkPolarityPlus243Adjust.ts` · `describeStatusScaleEnergyRaiseLine` 등 |
| UI | `EgoOkCounselorReport.tsx` · `consolidatePlus243ScaleNotes` |

## 대표 케이스

| 탭 | 원고 패턴 | 결과가 맞을 때 | 상대가 권장(4~6)일 때 |
|----|-----------|----------------|------------------------|
| CP | CP·AC 함께 높음 | **지금 상태**는 CP 과잉만(단계·통제 패턴). 둘 다 7+ → **특징** 주의 줄에 CP·AC 겹침·참다가 터짐 | CP만 7+, AC 4~6 → CP 과잉·통제 패턴만 |
| NP | CP 높은데 NP 낮음 | CP 7+, NP 1~3 → 단계 병기 | CP 4~6 → NP 낮음 + 키우기 우선 |
| CP | CP 낮고 FC 높음 | CP 1~3, FC 7+ → 병기 | FC 4~6 → CP 낮음 + 키우기 우선 |
| FC | AC·CP 높으면 약한 FC | FC 1~3, CP·AC 7+ → 억압·스트레스 | FC 1~3, CP 7+, AC 4~6 → FC 낮음 + CP만 |
| A | FC 낮으면 일중독 | A 7+, FC 1~3 → 일 몰입 경향 | A 7+, FC 4~6 → 감정·관계 균형만 |
| AC | AC 낮고 FC 높음(특성) | AC 1~3, FC 7+ → 병기 | AC 1~3, FC 4~6 → AC 낮음 중심 |

## 테스트

`src/lib/plus243Recommended.test.ts` — CP 과잉·AC 권장, NP/FC 부족 교차 등.

## 연계 이고그램과 구분

연계 블록 문안은 [linkage-counsel-wording-ko.md](./linkage-counsel-wording-ko.md) 및 `.cursor/rules/ego-ok-linkage-counsel-wording.mdc` 를 따른다. **지금 상태**는 **단일 탭 자아 해석**이므로 위 원칙을 우선한다.
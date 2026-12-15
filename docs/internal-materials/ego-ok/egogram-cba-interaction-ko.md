# 이고그램 C–B–A 구간별 상호작용 원칙

5개 자아상태(CP, NP, A, FC, AC)의 **9단계**를 다음 **활성 구간**으로 나눕니다.

| 구간 | 단계 | 역할 |
|------|------|------|
| **C** (저활성) | 1~3 | 기능 부족·위축 |
| **B** (권장) | 4~6 | 안정적 사용·조율 목표 |
| **A** (고활성) | 7~9 | 과잉·에너지 집중 |

구현: `src/lib/egoOkCbaInteraction.ts` (`cbaBandFromStage`, `buildEgogramPairInfluence`, `describeDirectedCbaInteraction`)

---

## 기본 역학 규정

1. **발현 측이 B(권장)**  
   자기 기능을 안정적으로 쓰며 다른 자아상태에 **과도한 부담·부정적 압력**을 주지 않습니다.

2. **발현 측이 A(고활성)**  
   에너지 과잉으로 다른 자아상태에 **부정적 영향**을 주기 쉽습니다.  
   - **수신 측 B:** 완충력이 있어 영향이 **상대적으로 작음**  
   - **수신 측 C:** 지지 기반이 약해 부정적 영향이 **크게** 나타남

3. **발현 측이 C(저활성)**  
   기능 부족으로 주변 균형이 흔들리거나, 상대 **고활성** 요인의 영향을 쉽게 받으며 **동반 위축**이 생길 수 있습니다.

4. **확장 범위**  
   CP·NP·A·FC·AC 간 **방향성 있는 20쌍**(5×4) 전체에 대해, 각 자아의 긍정·부정 특성 키워드를 반영한 역동 문장으로 매핑할 수 있습니다.  
   (`listDirectedEgoScalePairs`, `describeDirectedCbaInteraction`)

---

## 코드·문안 작업 시

- 상담 브리프·243+ 종합해석·역동 메모: **`buildEgogramPairInfluence`** 또는 **`describeDirectedCbaInteraction`** 을 우선 사용한다.  
- 9단계 구간 판정은 `egogram243Plus` / `egogramManualNineStage`의 부족·권장·과함 판정과 **동일**하다 (C=deficit, B=normal, A=excess).  
- 보고서 전반 규칙: [ok-egogram-report-rules-ko.md](./ok-egogram-report-rules-ko.md)
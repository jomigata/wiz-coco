# 이고-오케이 패턴 표기 규칙 (FC 결핍형)

## 금지·대체

| 사용 금지 (UI·리포트·신규 문서) | 대체 표기 |
|--------------------------------|-----------|
| 자폐증형, 자폐자형 | **FC 결핍형** (또는 *감정·표현(FC) 결핍형*) |
| 자폐적인 (형용사) | **폐쇄적인** |
| 자폐증 환자 (임상 단정) | FC가 극단적으로 낮을 때 **전문 지원 검토** 등 중립 문구 |

의학적 자폐 스펙트럼 진단과 무관한 **TA 이고그램 44형(FC−)** 용어임을 상담 시 안내한다.

## AC(순응 아이) 맞춤 표현

- 관계·타인 기대 맥락의 **맞추려는 / 맞추려고 / 맞추려** → **눈치보거나 맞추려…** (예: `타인 기대에 눈치보거나 맞추려`).
- **예외**: 문항 16 `양보해 맞추려는`(상호 양보), 타당도 `무리하게 맞추려`, A척도 절차 `기준을 맞추`, N형 `다 맞추려다` 등.
- 정제: `applyAcComplianceWording` — `sanitizeEgoOkPatternCopy`에서 함께 적용.

## 구현

- 정제 함수: `src/lib/egoOkPatternWording.ts` — `sanitizeEgoOkPatternCopy`, `applyAcComplianceWording`
- 44형 데이터: `docs/internal-materials/ego-ok/patterns-44.json`
- 243+ 본문: `docs/internal-materials/ego-ok/patterns-243-reports.json`
- 표시 파이프: `formatPattern44DisplayName`, `resolveReportBasicPatternName`, `egoOkScoring` 패턴 sections

## 한 줄 요약 예

- 변경 전: `전체적으로 자폐증형 형태의 사람입니다.`
- 변경 후: `전체적으로 FC 결핍형 형태의 사람입니다.`
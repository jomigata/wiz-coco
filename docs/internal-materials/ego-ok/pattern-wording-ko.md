# 이고-오케이 패턴 표기 규칙 (FC 결핍형)

## 금지·대체

| 사용 금지 (UI·리포트·신규 문서) | 대체 표기 |
|--------------------------------|-----------|
| 자폐증형, 자폐자형 | **FC 결핍형** (또는 *감정·표현(FC) 결핍형*) |
| 자폐적인 (형용사) | **폐쇄적인** |
| 자폐증 환자 (임상 단정) | FC가 극단적으로 낮을 때 **전문 지원 검토** 등 중립 문구 |

의학적 자폐 스펙트럼 진단과 무관한 **TA 이고그램 44형(FC−)** 용어임을 상담 시 안내한다.

## 구현

- 정제 함수: `src/lib/egoOkPatternWording.ts` — `sanitizeEgoOkPatternCopy`
- 44형 데이터: `docs/internal-materials/ego-ok/patterns-44.json`
- 243+ 본문: `docs/internal-materials/ego-ok/patterns-243-reports.json`
- 표시 파이프: `formatPattern44DisplayName`, `resolveReportBasicPatternName`, `egoOkScoring` 패턴 sections

## 한 줄 요약 예

- 변경 전: `전체적으로 자폐증형 형태의 사람입니다.`
- 변경 후: `전체적으로 FC 결핍형 형태의 사람입니다.`
- 44형·뱅크 형태명 + 상세 입력 시:  
  `전체적으로 FC 결핍형 형태의 사람입니다. (AAACA · B+·B+·B·C+·B · CP 우세 · 인생태도 타인+·자기− · 오케이 U+·I− · CP부정42%)`  
  — `buildPatternFormOpeningDetailParen` / `buildPatternFormTypeOpening(..., detail)`
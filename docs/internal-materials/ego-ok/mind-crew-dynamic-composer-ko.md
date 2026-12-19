# 5인 마음 크루 동적 합성 · 리포트별 이미지 생성 설계

탭 **전체적인 성격특성** 하단 **「나의 네 가지 모습」** 영역에 검사 리포트(`EgoOkReport`)의 5개 이고그램 점수(`CP · NP · A · FC · AC`, 각 10~50점)에 맞춰 캐릭터 크기·243+ 권장구간·텍스트·점수 오버레이를 실시간으로 합성하고, 리포트별 PNG 이미지까지 생성하는 파이프라인입니다.

---

## 1. 단일 진실 좌표계 (`1024 × 768`, 4:3)

코드(`src/lib/egoOkMindCrew.ts`)와 에셋 빌더(`scripts/build-ego-ok-mind-crew-assets.ps1`)가 동일한 상수를 공유합니다.

| 항목 | 값 (px) | 설명 |
|------|---------|------|
| 캔버스 크기 | `1024 × 768` | 기준 첨부 이미지와 동일한 4:3 비율 |
| 상단 리본 영역 | `y = 46 ~ 108` (중앙 `77`) | 동적 패턴 타이틀 오버레이 |
| 발끝 기준선 (`footY`) | `y = 656` | 5인 캐릭터 모두 단상 윗면 `y=656`에 발바닥 정렬 |
| 최대 캐릭터 높이 (`score=50`) | `440 px` | `headY(50) = 656 - 440 = 216` (리본과 108px 여유) |
| 5인 슬롯 X 중심 | `CP: 156 · NP: 327 · A: 498 · FC: 669 · AC: 840` | 등간격 `171px`, 우측 레벨 라벨 여백 확보 |
| 하단 단상 정면 | `y = 685 ~ 768` (중앙 `726`) | 점수·단계·상태 태그 2줄 오버레이 |

### 높이·머리끝선 비례 공식

점수 \(s \in [10, 50]\) (정수 클램프)에 대해:

\[
H(s) = \operatorname{round}\!\left(\frac{s}{50} \times 440\right), \qquad \operatorname{headY}(s) = 656 - H(s)
\]

- `score = 50` → `H = 440px`, `headY = 216`
- `score = 37` → `H = 326px`, `headY = 330` (A level 진입)
- `score = 36` → `H = 317px`, `headY = 339` (B level 권장 상한)
- `score = 24` → `H = 211px`, `headY = 445` (B level 권장 하한)
- `score = 23` → `H = 202px`, `headY = 454` (C level 진입)
- `score = 10` → `H = 88px`, `headY = 568` (최소값)

---

## 2. 243+ 권장구간(4~6단계 · 24~36점) A / B / C level 가이드선

`src/lib/egogram243Plus.ts`의 단일 기준(`plus243RecommendedRawRange() = 24~36`)을 그대로 적용합니다.

| 구간 | 점수 · 243+ 단계 | 캔버스 Y 경계 | 배경 표현 |
|------|------------------|---------------|-----------|
| **A level (과잉)** | `37 ~ 50점` (7~9단계) | `y = 216.0 ~ 334.8` | 50점 연한 실선 + 우측 `A level / 37~50 과잉` |
| **B level (243+ 권장구간)** | `24 ~ 36점` (4~6단계) | `y = 334.8 ~ 449.2` (`36.5점` ~ `23.5점`) | 반투명 주황 띠 + 주황 점선 경계 (`Plus243FocusChart`와 동일 톤) + 우측 `B level / 24~36 권장` |
| **C level (부족)** | `10 ~ 23점` (1~3단계) | `y = 449.2 ~ 568.0` | 10점 연한 실선 + 우측 `C level / 10~23 부족` |

캐릭터 이미지의 발바닥을 `footY = 656`에 맞추면 **머리끝선이 점수에 해당하는 A/B/C level 구간 및 243+ 권장구간 점선과 1픽셀 오차 없이 일치**합니다.

---

## 3. 사전 생성 에셋 구조 (`41 × 5 = 205` PNG + 배경)

```text
public/ego-ok/mind-crew/
├─ reference-attached.jpg           # 기준 첨부 이미지 (A·C·B⁺·B·A)
├─ stage-base.jpg                   # 캐릭터·글자 없는 빈 무대 베이스
├─ stage-bg.png                     # 1024×768 최종 무대 배경 (243+ 권장구간 A/B/C 선 포함)
├─ masters/
│  └─ {cp,np,a,fc,ac}.png           # 5인 투명 배경 마스터 (머리끝~발끝 타이트 크롭)
└─ characters/
   ├─ cp/{10..50}.png               # 41개 (height = Round(score/50 * 440))
   ├─ np/{10..50}.png               # 41개
   ├─ a/{10..50}.png                # 41개
   ├─ fc/{10..50}.png               # 41개
   └─ ac/{10..50}.png               # 41개
```

재생성 명령:

```bash
npm run build:ego-ok-mind-crew-assets
```

---

## 4. 화면 레이어 합성 & 텍스트·점수 오버레이

`EgoOkMindCrewStage` (`src/components/tests/egoOk/EgoOkMindCrewStage.tsx`):

1. **Layer 1 (배경)**: `stage-bg.png` (`aspect-ratio: 1024 / 768`)
2. **Layer 2 (캐릭터 5인)**: 리포트 점수에 맞는 `/ego-ok/mind-crew/characters/{scale}/{score}.png` 5장을 `bottom = (768 - 656)/768`, `height = charHeightPx/768`, `left = centerX/1024`로 배치
3. **Layer 3 (SVG 오버레이, `viewBox="0 0 1024 768"`)**:
   - **상단 리본 배너**: `내 안의 5인 마음 크루 (A·C·B⁺·B·A 패턴)` (리포트별 `pattern243Plus` 위첨자 표기)
   - **머리 위 이름표 배지**: 캐릭터 `headY` 바로 위(`headY - 14 - 64`, 리본 하단 `118px` 이상 보장)에 각 척도 고유 파스텔 배지(`CP 원칙·책임`, `NP 배려·공감`, `A 이성·합리`, `FC 표현·즐거움`, `AC 협조·신중`)를 동적 배치
   - **하단 단상 점수·상태**: `CP: 43 (A)` / `[과잉]`·`[권장]`·`[안정]`·`[부족]` (색상 구분)

---

## 5. 리포트별 이미지 생성 (`Canvas PNG`)

- `renderMindCrewReportToCanvas(scene)` / `generateMindCrewReportPngDataUrl(scene)` (`src/lib/egoOkMindCrew.ts`)
- 화면에서 **「리포트 이미지 저장 (PNG)」** 버튼 클릭 시 서버 과금 없이 브라우저 Canvas API로 배경 + 5개 캐릭터 PNG + 모든 텍스트·배지·점수 오버레이를 `1024×768` 단일 PNG 파일(`ego-ok-mind-crew-{patternCode}.png`)로 합성해 즉시 다운로드합니다.
- 향후 인쇄/PDF 리포트나 카카오톡/이메일 공유 카드가 필요하면 동일한 `generateMindCrewReportPngDataUrl(scene)` 출력을 그대로 재사용할 수 있습니다.

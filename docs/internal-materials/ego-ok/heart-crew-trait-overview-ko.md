# 전체적인 성격특성 — 다섯 크루 일러스트

**나의 네 가지 모습(희·노·애·락)** 대신 **나 안의 다섯 크루** 로 교체 (2025-12).

## 구현

| 파일 | 역할 |
|------|------|
| `egoOkHeartCrewScene.ts` | `buildHeartCrewScene(report)` — 주력/가장자리·단계·소품·내레이션 |
| `EgoOkHeartCrewPanel.tsx` | 그래프 아래 섹션 UI |
| `heartCrew/HeartCrewSvgStage.tsx` | 점수 반영 SVG 무대 (계단 A/B/C, 5인) |
| `public/ego-ok/heart-crew/reference-five-crew-poster.jpg` | 참고 포스터 텍스처(22% 오버레이) |

## N형 사례 (CP31/NP34/A29/FC23/AC29)

- **NP** `lead` — 보온병·담요·하트, 크기·밝기 ↑  
- **FC** `soft-edge` — 랜턴·스케치북, 가장자리·크기 ↓  
- **CP·A·AC** `balanced` — 규칙책·태블릿·순응 자세  
- 상담 브릿지: FC 한 단계 키우기 질문

## 후속 (고해상도 일러스트)

- `sceneKey`별 AI/디자인 24+ 장면은 **선택** — 현재는 **벡터+소품**으로 점수·역할 차별화  
- 교체 시 `members[].props` / `poseLine` 과 맞는 `public/ego-ok/heart-crew/scenes/{sceneKey}.jpg` 추가 가능
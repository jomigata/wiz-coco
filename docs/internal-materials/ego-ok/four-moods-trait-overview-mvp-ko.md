# 전체적인 성격특성 — 희·노·애·락 MVP 와이어프레임

탭 **전체적인 성격특성** — 장점·단점·그래프 행 **아래 전체 폭** 1줄(희→노→애→락).  
구현: `EgoOkTraitFourMoodsPanel` + `buildFourMoodCards` (`egoOkFourMoodScenes.ts`).

## 레이아웃 (와이어프레임, 폭 16.75rem = 그래프와 동일)

```text
┌─────────────────────────────┐
│  [ CP NP A FC AC 막대 그래프 ]  │  ← 기존 Plus243FocusChart
│  주황 점선 안이 권장 구간입니다.   │
├─────────────────────────────┤
│ 나의 네 가지 모습              │  ← 섹션 제목 (11px semibold sky)
│ 희·노·애·락으로 보는 나         │  ← 부제 (10px slate)
│ [喜 희][怒 노][哀 애][乐 락]  │  ← 가로 1줄, 동일 높이 정사각 일러스트
│  캡션(2줄 clamp) × 4         │
├─────────────────────────────┤
│ ※ 기억을 돕는 비유 그림이며,   │  ← 면책 9px
│   성격을 단정하지 않습니다.    │
└─────────────────────────────┘
```

모바일: 동일 2×2 (폭 max-w-full, 그래프와 함께 중앙 정렬).

## UI 고정 문구 (모든 사용자 동일)

| 요소 | 문구 |
|------|------|
| 섹션 제목 | **나의 네 가지 모습** |
| 섹션 부제 | **희·노·애·락으로 보는 나** |
| 면책 | **※ 기억을 돕는 비유 그림이며, 성격을 단정하지 않습니다.** |
| 일러스트 (UI) | `public/ego-ok/four-moods/trait-overview-mind-crew.webp` — **4컷 대신 1장**(마음 크루). 희·노·애·락 **캡션·sceneKey**는 리포트별 유지. |
| 일러스트 (레거시) | `mood-*.jpg`, `scenes/*.jpg` — sceneKey 파이프라인·폴백용 |

## 카드 고정 골격 (4종)

| id | 한자 | 제목 | 부제 (상황 설명) |
|----|------|------|------------------|
| hui | 喜 | 희 | 좋은 일이 생겼을 때 |
| nu | 怒 | 노 | 어긋나거나 불공정할 때 |
| ai | 哀 | 애 | 서운하거나 외로울 때 |
| le | 乐 | 락 | 편히 쉬고 즐길 때 |

**희 vs 락**: 부제만으로 구분 — 희는 **사건·성취**, 락은 **일상·여유**.

## 캡션·상세 문구 풀 (규칙이 골라 1개씩 노출)

### 희 (喜)

| sceneKey | 캡션 (카드에 표시) | 상세 (탭/호버 확장용, MVP는 title 속성) |
|----------|-------------------|----------------------------------------|
| hui-fc-express | 기쁠 때 표정과 말이 먼저 나가는 편입니다. | 즐거움을 숨기기보다 드러내 관계를 밝게 만듭니다. |
| hui-np-share | 좋은 소식을 나누며 주변 분위기를 살리는 편입니다. | 칭찬과 격려로 기쁨을 함께 키우려 합니다. |
| hui-a-contained | 기쁨을 차분히 삼키고 행동으로 보여 주는 편입니다. | 크게 떠들기보다 계획과 실행에 옮깁니다. |
| hui-ac-modest | 기쁠 때도 눈치를 보며 조용히 웃는 편입니다. | 자기 자리를 지키며 상대 기분을 먼저 봅니다. |
| hui-low-energy | 기쁨도 작고 조용하게 표현하는 편입니다. | 에너지가 낮을 때는 크게 드러나지 않습니다. |
| hui-default | 좋은 일이 있으면 마음이 밝아지는 편입니다. | 상황에 맞게 기쁨을 나누거나 간직합니다. |

### 노 (怒)

| sceneKey | 캡션 | 상세 |
|----------|------|------|
| nu-cp-boundary | 규칙이 어긋나면 말이 단단해지기 쉽습니다. | 원칙과 약속을 지키려는 마음이 앞섭니다. |
| nu-cp-critic | 불공정하다고 느끼면 바로잡으려는 편입니다. | 비판 톤이 강해지면 관계가 경직될 수 있습니다. |
| nu-a-cool | 억울할 때 감정보다 이치를 먼저 꺼내는 편입니다. | 차갑게 들릴 수 있어 말투를 돌보면 좋습니다. |
| nu-u-skeptic | 실망이 쌓이면 경계와 거리가 먼저 생깁니다. | 사람을 의심하기보다 사실 확인이 필요합니다. |
| nu-np-suppress | 화가 나도 일단 참고 맞추다가 나중에 터지기 쉽습니다. | 거절하지 못해 속으로 쌓일 수 있습니다. |
| nu-default | 불편할 때 몸이 긴장하고 말이 짧아지기 쉽습니다. | 쉬어 가며 경계를 말로 풀어 주면 좋습니다. |

### 애 (哀)

| sceneKey | 캡션 | 상세 |
|----------|------|------|
| ai-ac-hurt | 서운함을 삼키다 혼자 잠기기 쉽습니다. | 말하지 못한 마음이 쌓이면 힘이 빠집니다. |
| ai-ac-guilt | 거절 뒤 오래 미안해하며 움츠러들 수 있습니다. | 착한 역할에 맞추다 자존감이 줄 수 있습니다. |
| ai-i-low | 부족하다는 느낌에 눈물이 가까워지기 쉽습니다. | 스스로를 돌보는 말이 먼저 필요합니다. |
| ai-fc-muted | 슬플 때 표현이 막혀 더 답답하게 느껴질 수 있습니다. | 작은 말 한마디로 풀 수 있는 경우가 많습니다. |
| ai-np-tired | 남 일까지 떠안다 지쳐 서운해지기 쉽습니다. | 도와주기 전에 내 한계를 먼저 봅니다. |
| ai-default | 외롭거나 서운할 때 조용히 물러나는 편입니다. | 가까운 사람에게 마음을 조금만 나눠 봅니다. |

### 락 (乐)

| sceneKey | 캡션 | 상세 |
|----------|------|------|
| le-fc-play | 일상에서 놀이와 웃음으로 긴장을 푸는 편입니다. | 별일 없어도 가볍게 즐길 거리를 찾습니다. |
| le-a-calm | 혼자만의 시간에 생각을 정리하며 쉬는 편입니다. | 조용한 취미가 마음을 채웁니다. |
| le-balanced | 무리 없이 사람과도 혼자도 편한 편입니다. | 에너지가 고르게 흐를 때 안정감이 큽니다. |
| le-np-warm | 따뜻한 대화와 소소한 만남이 쉼이 됩니다. | 관계 속 여유가 즐거움입니다. |
| le-low-energy | 쉬는 것이 최고의 즐거움에 가깝습니다. | 몸과 마음을 회복하는 데 시간을 씁니다. |
| le-default | 바쁘지 않을 때 마음이 느슨해지는 편입니다. | 작은 즐거움을 의식적으로 챙기면 좋습니다. |

## 선택 규칙 (요약)

1. **에너지 매우 낮음** (`mean 243+ stage` 기준, plain blend와 동일): 희·락에 `*-low-energy` 우선, 노·애는 `suppress`/`quiet` 계열 가중.
2. 그 외 각 상황별 **가중치 상위 sceneKey** 1개 (CP/NP/A/FC/AC 단계, 긍·부%, U±/I±).
3. 동점 시 우선순위: 희 `fc>np>a>ac`, 노 `cp>a>u->np`, 애 `ac>i->fc>np`, 락 `fc>a>np>balanced`.

## 일러스트 경로 (sceneKey 1차 세트)

| 우선 | 경로 |
|------|------|
| 1 | `public/ego-ok/four-moods/scenes/{sceneKey}.jpg` |
| 2 (폴백) | `public/ego-ok/four-moods/mood-{hui\|nu\|ai\|le}.jpg` |

시드: `node scripts/seed-ego-ok-four-mood-scenes.mjs` — 베이스 4컷을 24 `sceneKey`로 복사. 장면별 일러스트가 준비되면 **같은 파일명**으로 교체.

코드: `resolveSceneIllustrationSrc` · UI `onError` → 폴백.

### 검사 결과가 그림에 반영되는 방식 (현재)

| 반영 항목 | 내담자에게 보이는 것 | 비고 |
|-----------|---------------------|------|
| `sceneKey` | `/scenes/{sceneKey}.jpg` URL + **틴트 색**(`SCENE_FRAME_ACCENT`) + **소품 라벨**(layers.props) | 점수·장단점에 따라 24종 중 4개 선택 |
| 캡션 | 카드 아래 문장 | `buildFourMoodCards` |
| 숨은 특성 | 모서리 반투명 배지 | `hiddenTraitTag` |

**같은 그림만 보이던 이유**: 24 `sceneKey` 파일이 seed 시 **희·노·애·락 베이스 4장 복사본**이라 픽셀이 동일했음. 로직은 이미 `sceneKey`까지 적용 중이었고, **틴트·소품·캡션**으로 차이를 보이게 함.

**완전히 다른 일러스트**를 원하면: `SCENE_LAYER_BIBLE` 기준으로 **24장 개별 제작** 후 `public/ego-ok/four-moods/scenes/`에 덮어쓰기 (또는 AI·레이어 합성 파이프라인).

---

## 장점·단점·숨은 특성 → visualTag → 4컷 (매핑 표 초안)

### 파이프라인

```text
buildTraitOverviewPlainStrengthsWeaknesses(report)
  → tagsFromTraitCopy(장점, 단점)     … 키워드 태그
buildFourMoodCards(report)
  → sceneKey (척도·긍부·오케이 가중)
  → mergeVisualTags(sceneKey, copyTags)
  → resolveHiddenTraitTag(report)     … 전역 1개
  → hiddenTraitOverlayForMood(…, 희|노|애|락) … 카드별 반투명 소품
  → SCENE_LAYER_BIBLE[sceneKey].layers
```

구현: `egoOkFourMoodVisualTags.ts` · `egoOkFourMoodScenes.ts` · `FourMoodCard` 필드  
`visualTags`, `layers`, `hiddenTraitTag`, `illustrationSrc`.

### A. 장점·단점 문장 키워드 → visualTag (`TRAIT_COPY_KEYWORD_TAGS`)

| 패턴(요약) | visualTag |
|------------|-----------|
| 따뜻·배려·돌봄·격려·나누 | `strength-warmth`, `joy-share` |
| 규칙·약속·원칙·책임·질서 | `strength-order`, `anger-boundary` |
| 판단·차분·사실·정리·합리 | `strength-think`, `joy-quiet` |
| 창의·즐거움·표현·웃음·활력 | `strength-creative`, `leisure-play` |
| 협력·맞춤·조율·양보 | `strength-cooperate`, `joy-modest` |
| 에너지 매우 낮·조용·위축 | `energy-low`, `leisure-rest` |
| 경직·위축·비판·단단·집착 | `weakness-rigid`, `anger-critic` |
| 자기비하·과순응·부족·자존감 | `weakness-doubt`, `sorrow-guilt` |
| 지치·소진·떠안·미루 | `weakness-exhaust`, `sorrow-burnout` |
| 의심·실망·경계 | `weakness-suspicion`, `anger-distance` |
| 차갑·감정과 놀이 약 | `anger-cool`, `sorrow-muted` |

### B. sceneKey → 기본 visualTag + 레이어 (요약)

전체 24행은 `SCENE_LAYER_BIBLE` 소스와 동일. 열: **표정 · 포즈 · 소품 · 조명 · 거리**.

| sceneKey | visualTag (기본) | 소품 예 |
|----------|------------------|---------|
| hui-fc-express | joy-express, strength-creative | 색종이, 창문 |
| hui-np-share | joy-share, strength-warmth | 음료 두 잔 |
| hui-a-contained | joy-quiet, strength-think | 체크리스트 |
| hui-ac-modest | joy-modest, strength-cooperate | 문틈, 꽃 |
| hui-low-energy | joy-quiet, energy-low | 담요 |
| hui-default | joy-express | 축하 배너 |
| nu-cp-boundary | anger-boundary, strength-order | 규칙 카드 |
| nu-cp-critic | anger-critic, weakness-rigid | 서류 |
| nu-a-cool | anger-cool, strength-think | 노트북 |
| nu-u-skeptic | anger-distance, weakness-suspicion | 닫힌 노트 |
| nu-np-suppress | anger-suppress, weakness-exhaust | 쌓인 서류 |
| nu-default | anger-boundary | 시계 |
| ai-ac-hurt | sorrow-withdraw, weakness-exhaust | 빈 의자 |
| ai-ac-guilt | sorrow-guilt, weakness-doubt | 스마트폰 |
| ai-i-low | sorrow-self-doubt, weakness-doubt | 거울 |
| ai-fc-muted | sorrow-muted | 막힌 마이크 실루엣 |
| ai-np-tired | sorrow-burnout, weakness-exhaust | 도움 스티커 |
| ai-default | sorrow-withdraw | 비 오는 창 |
| le-fc-play | leisure-play, strength-creative | 취미 도구 |
| le-a-calm | leisure-calm, strength-think | 책·차 |
| le-balanced | leisure-balance | 산책 |
| le-np-warm | leisure-warm, strength-warmth | 벤치 |
| le-low-energy | leisure-rest, energy-low | 베개 |
| le-default | leisure-rest | (여유) |

### C. 숨은 특성 (`hiddenTraitTag`) — 반투명 소품 UI

| hiddenTraitTag | 조건(요약) | UI 라벨 | 주로 붙는 컷 |
|----------------|------------|---------|----------------|
| hidden-ac-compliance | AC 3~5단계 + 부정 % ≥52 | 맞춤 | 애, 노, (희) |
| hidden-np-overgive | NP 3~5 + 부정 % 높음 | 돌봄 | 애 |
| hidden-cp-sharp | CP 3~5 + 부정 % 높음 | 원칙 | 노 |
| hidden-fc-blocked | FC 낮음 + 부정 % | 표현 | 락, 애 |
| hidden-u-cynic | U− 오케이 편차 | 거리 | 노 |
| hidden-i-insecure | I− 오케이 편차 | 자신감 | 애, 희 |
| hidden-a-detached | M형 + A↑ 아이↓ | 생각 | 노 |

카드 우측 상단 등 **반투명 배지** (`HIDDEN_TRAIT_OVERLAY`) — 호버 시 `title`로 설명.

## 상담사·내담자

- 내담자: 카드 **캡션 + 일러스트**; 숨은 특성은 **작은 라벨**만.
- 상담사 확장(후속): `visualTags[]` · `layers` JSON · `sceneKey` (디버그/인쇄).
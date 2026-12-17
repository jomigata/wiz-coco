# GitHub Actions 실행 기록 정리

저장소 push마다 CI·배포 등 여러 워크플로가 돌면 **Actions** 목록이 수백~수천 건까지 쌓일 수 있습니다. GitHub UI에는 **일괄 삭제**가 없어 스크립트·워크플로로 정리합니다.

## 자동 (권장)

워크플로 **🧹 Prune Actions runs** (`prune-actions-runs.yml`)

| 실행 방법 | 보존 규칙 |
|-----------|-----------|
| **매일 04:00·16:00 KST** (`cron: 0 19 * * *`, `0 7 * * *`) | 저장소 전체 최신 **10건** (`global`, keep=10) — Actions **All workflows** 목록이 대략 10개 수준 |
| **Run workflow** (수동) | 기본값 동일: **global**, keep=**10** (mode·keep 변경 가능) |

수동 실행: [Actions → 🧹 Prune Actions runs → Run workflow](https://github.com/jomigata/wiz-coco/actions/workflows/prune-actions-runs.yml)

### 매일 자동 실행이 안 될 때

- 스케줄 워크플로는 **기본 브랜치(`main`)** 에 있는 YAML 기준으로 GitHub가 실행합니다.
- 저장소가 오랫동안 비활성일 때 GitHub가 스케줄을 지연할 수 있습니다. push·수동 Run이 있으면 다시 정상화되는 경우가 많습니다.
- **하루 2회**(04:00·16:00 KST) 스케줄입니다. 목록이 다시 불어나면 Actions에서 **Run workflow** 로 즉시 정리할 수 있습니다.

## 로컬 한 번에 정리

```bash
# 스케줄·npm 기본과 동일 (저장소 전체 10건)
node scripts/prune-github-actions-runs.mjs --keep=10 --mode=global

# 워크플로마다 각 10건씩 남기기
node scripts/prune-github-actions-runs.mjs --keep=10 --mode=workflow

# 삭제 대상만 확인
node scripts/prune-github-actions-runs.mjs --dry-run --keep=10 --mode=global
```

`gh auth login` — `repo`, `workflow` 권한 필요.

대량 삭제는 API 제한 때문에 **수분~수십분** 걸릴 수 있습니다 (`PRUNE_DELAY_MS` 기본 250ms).

## npm

```bash
npm run gh:prune-runs          # global keep 10 (일일 스케줄과 동일)
npm run gh:prune-runs:dry
npm run gh:prune-runs:global   # global keep 10 (별칭)
```
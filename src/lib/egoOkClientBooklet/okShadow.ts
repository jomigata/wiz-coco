/** 그림자 높이 = 오케이 + (오케이 − 이고) × 2. 예: U− + ((U− − CP) × 2) */
export function okShadowScore(ego: number, ok: number): number {
  return ok + (ok - ego) * 2;
}

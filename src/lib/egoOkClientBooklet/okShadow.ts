/** 오케이그램 그림자 높이. 이고그램과의 차이를 약 3배로 벌려 비교가 보이게 한다. */
export function okShadowScore(ego: number, ok: number): number {
  return ego + (ok - ego) * 3;
}

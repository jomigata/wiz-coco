/** KTAA 종합 그래프: 29 눈금이 29.5에 있을 때 23~29 원점수를 23~29.5 플롯 구간에 균등 배치 */
export const KTAA_PLOT_BAND_23_29 = { low: 23, high: 29, plotHigh: 29.5 } as const;

export function ktaaCompositeScoreToPlotY(score: number): number {
  const { low, high, plotHigh } = KTAA_PLOT_BAND_23_29;
  if (score <= low) return score;
  if (score >= high) return score === high ? plotHigh : score;
  return low + ((score - low) * (plotHigh - low)) / (high - low);
}
import {
  classifyInnerMindBand,
  formatInnerMindGapPct,
  innerMindGapPercent,
  innerMindCounselLineForScaleReport,
  type InnerMindGapBand,
} from '@/lib/egoOkInnerMind';
import { lifeDirectionPhrase } from '@/lib/egoOkOkLifePosition';
import {
  buildPolarityReadingSections,
  describePolarityCounselForScaleOverview,
  EGO_POLARITY_READING_TRAITS,
} from '@/lib/egoOkScaleTraitNarrative';
import { buildTraitScalePolaritySideLinesFromReport } from '@/lib/egoOkTraitOverviewSummary';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type { EgoOkReport, EgoScaleId, LifePositionKind } from '@/lib/egoOkScoring';

export type LifePositionAxisId = 'overall' | 'u' | 'i';

export type LifePositionAnalysisRow = {
  id: LifePositionAxisId;
  chartLabel: string;
  title: string;
  subtitle: string;
  positiveShort: string;
  negativeShort: string;
  positiveScore: number;
  negativeScore: number;
  /** 긍정극 − 부정극 (NP−CP · FC−AC) */
  poleGap: number;
  gapPct: number;
  band: InnerMindGapBand;
  bandLabel: string;
  summaryLine: string;
  positiveBody: string;
  negativeBody: string;
  positiveObservation?: string;
  negativeObservation?: string;
  counselLines: string[];
};

function stripPolarityTraitLead(line: string): string {
  const colon = line.indexOf(': ');
  return colon >= 0 ? line.slice(colon + 2) : line;
}

function formatLifePositionGapSigned(poleGap: number, gapPct: number): string {
  return formatInnerMindGapPct(poleGap, gapPct);
}

const KIND_COUNSEL: Record<LifePositionKind, { strengths: string; caution: string; counsel: string[] }> = {
  자타긍정: {
    strengths: '나와 타인을 함께 긍정적으로 보려는 태도가 안정적으로 깔려 있습니다.',
    caution: '과도한 낙관·방어 누락 시 피로가 쌓일 수 있습니다.',
    counsel: [
      '유지에 도움이 되는 습관을 하나 짚고, 타인·자기 축 모두 무리 없는지 짧게 점검합니다.',
      '243+ 권장 구간 자아가 인생태도를 뒷받침하는지 5~9번 자아 요약과 연결해 봅니다.',
    ],
  },
  자타부정: {
    strengths: '위험 신호를 일찍 감지하려는 방어가 작동할 수 있습니다.',
    caution: '나와 세상을 함께 부정적으로 볼 때 우울·관계 단절이 심화되기 쉽습니다.',
    counsel: [
      'NP·FC를 키우고 CP·AC 압박을 낮추는 목표를 한 가지씩 정합니다.',
      '부정성·속마음 탭에서 CP·AC 쌍을 우선 상담 주제로 둡니다.',
    ],
  },
  자타평평형: {
    strengths: '극단 치우침 없이 상황에 맞게 조절하려는 면이 있습니다.',
    caution: '방향이 흐려지면 요구·거절을 동시에 놓치기 쉽습니다.',
    counsel: ['이번 주는 타인 축 또는 자기 축 중 하나만 구체적으로 다룹니다.'],
  },
  타인긍정: {
    strengths: '돌봄·신뢰 쪽으로 관계를 맺으려는 경향이 있습니다.',
    caution: '자기(FC−AC) 축이 약하면 소진·불만 누적이 쉽습니다.',
    counsel: [
      'NP 강점을 인정하되 FC·자기 욕구 선 긋기를 함께 연습합니다.',
      '속마음 NP↔U+ 쌍과 자아 NP 탭 상담 포인트를 연결합니다.',
    ],
  },
  타인부정: {
    strengths: '경계·비판으로 자신을 지키려는 측면이 있습니다.',
    caution: '타인 불신이 고정되면 협력·친밀이 어렵습니다.',
    counsel: ['CP 부정성 상담과 U− 속마음 쌍을 함께 다룹니다.', '안전한 관계 한 곳에서 NP 경험을 짧게 설계합니다.'],
  },
  자기긍정: {
    strengths: '자기 원칙·자유를 지키려는 태도가 있습니다.',
    caution: '타인 축이 부정이면 고립·오해가 생기기 쉽습니다.',
    counsel: ['FC·I+ 강점을 살리되 관계 거리 조절 문장을 연습합니다.', 'A 자아·성인 기능과 균형을 짚습니다.'],
  },
  자기부정: {
    strengths: '약함을 솔직히 다룰 여지가 있습니다.',
    caution: '자기비하·순응이 높으면 무기력으로 이어지기 쉽습니다.',
    counsel: ['FC 상승·AC 완화 목표와 부정성 AC 블록을 연결합니다.', '속마음 AC↔I− 불일치가 있으면 우선 확인합니다.'],
  },
};

function buildAxisRow(
  id: 'u' | 'i',
  positiveId: EgoScaleId,
  negativeId: EgoScaleId,
  report: EgoOkReport,
): LifePositionAnalysisRow {
  const posScale = report.egogram.find((s) => s.id === positiveId)!;
  const negScale = report.egogram.find((s) => s.id === negativeId)!;
  const poleGap = posScale.raw - negScale.raw;
  const absGap = Math.abs(poleGap);
  const gapPct = innerMindGapPercent(posScale.raw, negScale.raw, absGap);
  const { band, bandLabel } = classifyInnerMindBand(gapPct);
  const gapSigned = formatLifePositionGapSigned(poleGap, gapPct);
  const axisName = id === 'u' ? '타인(U)' : '자기(I)';
  const formula = id === 'u' ? 'NP−CP' : 'FC−AC';
  const traitsPos = EGO_POLARITY_READING_TRAITS[positiveId];
  const traitsNeg = EGO_POLARITY_READING_TRAITS[negativeId];
  const polarityPos = buildPolarityReadingSections(positiveId, posScale);
  const polarityNeg = buildPolarityReadingSections(negativeId, negScale);
  const sidePos = buildTraitScalePolaritySideLinesFromReport(posScale, report);
  const sideNeg = buildTraitScalePolaritySideLinesFromReport(negScale, report);
  const innerCounselPos = innerMindCounselLineForScaleReport(report, positiveId);
  const innerCounselNeg = innerMindCounselLineForScaleReport(report, negativeId);
  const polarityOverviewPos = describePolarityCounselForScaleOverview(positiveId, posScale, rawScoreToPlus243Tier(posScale.raw).stage);
  const polarityOverviewNeg = describePolarityCounselForScaleOverview(negativeId, negScale, rawScoreToPlus243Tier(negScale.raw).stage);

  const counselLines = [
    `${axisName} 축 ${formula} 차이 ${gapSigned}(${bandLabel}) — ${poleGap >= 0 ? `${positiveId} 긍정 극이 앞섭니다` : `${negativeId} 부정 극이 앞섭니다`}.`,
    polarityOverviewPos ? `부정성(${positiveId}): ${polarityOverviewPos}` : '',
    polarityOverviewNeg ? `부정성(${negativeId}): ${polarityOverviewNeg}` : '',
    innerCounselPos ? `속마음: ${innerCounselPos}` : '',
    innerCounselNeg ? `속마음: ${innerCounselNeg}` : '',
    ...polarityPos.counselLines.slice(0, 1),
    ...polarityNeg.counselLines.slice(0, 1),
  ].filter(Boolean);

  const poleLead =
    poleGap > 0
      ? `${positiveId} ${posScale.raw}점이 ${negativeId} ${negScale.raw}점보다 커 긍정 극이 우세합니다.`
      : poleGap < 0
        ? `${negativeId} ${negScale.raw}점이 ${positiveId} ${posScale.raw}점보다 커 부정 극이 우세합니다.`
        : `${positiveId}와 ${negativeId} 점수가 같아 축 균형에 가깝습니다.`;

  return {
    id,
    chartLabel: id === 'u' ? 'U' : 'I',
    title: id === 'u' ? '타인(U) 축' : '자기(I) 축',
    subtitle: formula,
    positiveShort: positiveId,
    negativeShort: negativeId,
    positiveScore: posScale.raw,
    negativeScore: negScale.raw,
    poleGap,
    gapPct,
    band,
    bandLabel,
    summaryLine: `이번 검사 ${axisName}(${formula})은 ${gapSigned}로 ${bandLabel}입니다. ${poleLead}`,
    positiveBody: stripPolarityTraitLead(traitsPos.positive),
    negativeBody: stripPolarityTraitLead(traitsNeg.negative),
    positiveObservation: sidePos.positiveLine,
    negativeObservation: sideNeg.negativeLine,
    counselLines,
  };
}

export function buildLifePositionOverviewSummary(rows: LifePositionAnalysisRow[], kind: LifePositionKind): string {
  const axes = rows.filter((r) => r.id !== 'overall');
  const alert = axes.filter((a) => a.band === 'notice' || a.band === 'urgent');
  if (alert.length === 0) {
    return `인생태도 「${kind}」 — 타인·자기 축 차이%가 대부분 ${axes[0]?.bandLabel ?? '동일수준'}에 가깝습니다.`;
  }
  const peak = [...alert].sort((a, b) => b.gapPct - a.gapPct)[0]!;
  return `인생태도 「${kind}」 · 조정 권장 ${alert.length}축 · 우선 ${peak.title} ${formatLifePositionGapSigned(peak.poleGap, peak.gapPct)}(${peak.bandLabel})`;
}

export function buildLifePositionAnalysisRows(report: EgoOkReport): LifePositionAnalysisRow[] {
  const kind = report.lifePosition.kind;
  const profile = KIND_COUNSEL[kind] ?? KIND_COUNSEL.자타평평형;
  const uRow = buildAxisRow('u', 'NP', 'CP', report);
  const iRow = buildAxisRow('i', 'FC', 'AC', report);
  const peakPct = Math.max(uRow.gapPct, iRow.gapPct);
  const { band, bandLabel } = classifyInnerMindBand(peakPct);
  const direction = lifeDirectionPhrase(kind);

  const overall: LifePositionAnalysisRow = {
    id: 'overall',
    chartLabel: 'Σ',
    title: kind,
    subtitle: `인생태도 · ${direction}`,
    positiveShort: '—',
    negativeShort: '—',
    positiveScore: 0,
    negativeScore: 0,
    poleGap: report.lifePosition.uAxis + report.lifePosition.iAxis,
    gapPct: peakPct,
    band,
    bandLabel: kind,
    summaryLine: `${report.lifePosition.summary} (타인 축 ${report.lifePosition.uAxis >= 0 ? '+' : ''}${report.lifePosition.uAxis} · 자기 축 ${report.lifePosition.iAxis >= 0 ? '+' : ''}${report.lifePosition.iAxis})`,
    positiveBody: profile.strengths,
    negativeBody: profile.caution,
    positiveObservation: uRow.poleGap >= 0 && iRow.poleGap >= 0 ? '이고 축 양쪽 모두 긍정 방향 성분이 우세하거나 균형에 가깝습니다.' : undefined,
    negativeObservation:
      uRow.poleGap < 0 || iRow.poleGap < 0
        ? '타인 또는 자기 축에서 부정 극(CP·AC) 쪽 기울기가 있어 인생태도 조정이 필요할 수 있습니다.'
        : undefined,
    counselLines: [
      `종합 판정 ${kind} — ${profile.strengths}`,
      ...profile.counsel,
      `타인 축: ${uRow.summaryLine}`,
      `자기 축: ${iRow.summaryLine}`,
    ],
  };

  return [overall, uRow, iRow];
}

export function orderLifePositionChartRows(rows: LifePositionAnalysisRow[]): LifePositionAnalysisRow[] {
  const order: LifePositionAxisId[] = ['u', 'i'];
  return order.map((id) => rows.find((r) => r.id === id)).filter(Boolean) as LifePositionAnalysisRow[];
}

export function orderLifePositionAnalysisRows(rows: LifePositionAnalysisRow[]): LifePositionAnalysisRow[] {
  const overall = rows.find((r) => r.id === 'overall');
  const axes = rows.filter((r) => r.id !== 'overall').sort((a, b) => b.gapPct - a.gapPct);
  return overall ? [overall, ...axes] : axes;
}

export function lifePositionRowBandTone(band: InnerMindGapBand): string {
  if (band === 'aligned') return 'text-emerald-300/95';
  if (band === 'mild') return 'text-sky-300/95';
  if (band === 'notice') return 'text-amber-300/95';
  return 'text-rose-300/95';
}
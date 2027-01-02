import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import {
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  type EgogramNegativeBand,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  buildPolarityPlus243RegulationPlan,
  formatPolarityPlus243GlancePriorityChain,
} from '@/lib/egoOkPolarityPlus243Bridge';
import { polaritySelfHelpDaPolish } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { isPlus243RecommendedStage, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';

/** 한눈 요약·상담 우선 — 부정 51% 이상(강한 주의 이상) */
export const POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT = 51;

const POLARITY_GLANCE_MAX_LINES = 2;
const POLARITY_GLANCE_SIGNAL_BRIEF_MAX = 64;
const POLARITY_GLANCE_OVERVIEW_BRIEF_MAX = 72;

export type PolarityAtAGlanceSection = {
  key: 'overview' | 'signals' | 'counsel';
  label: string;
  lines: string[];
};

const POLARITY_GLANCE_SCALE_ORDER = EGO_SCALE_PATTERN_ORDER as readonly EgoScaleId[];

function polarityGlanceBandShort(band: EgogramNegativeBand): string {
  return EGOGRAM_POLARITY_INTERPRETATION_RULES.find((rule) => rule.band === band)?.label ?? band;
}

function polarityGlanceClampLines(lines: string[], max = POLARITY_GLANCE_MAX_LINES): string[] {
  return lines.filter(Boolean).slice(0, max);
}

function polarityGlanceFirstSentence(text: string): string {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^[^.!?]+(?:[.!?]|$)/);
  return (match?.[0] ?? trimmed).trim();
}

function polarityGlanceClampBrief(text: string, max = POLARITY_GLANCE_SIGNAL_BRIEF_MAX): string {
  const polished = polaritySelfHelpDaPolish(text);
  if (polished.length <= max) return polished;
  const slice = polished.slice(0, max - 1);
  const cut = slice.replace(/\s+\S*$/, '').trim();
  const base = cut.length >= 12 ? cut : slice.trim();
  return polaritySelfHelpDaPolish(base);
}

function orderPolarityGlanceRows(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  return POLARITY_GLANCE_SCALE_ORDER.flatMap((id) => (byId[id] ? [byId[id]!] : []));
}

function polarityGlanceSortByNegative(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const order = (id: EgoScaleId) => POLARITY_GLANCE_SCALE_ORDER.indexOf(id);
  return [...rows].sort(
    (a, b) => b.negativePct - a.negativePct || order(a.id) - order(b.id),
  );
}

function polarityGlanceFocusRows(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  return rows.filter((row) => row.band !== 'within40');
}

function polarityGlancePriorityRows(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  return polarityGlanceSortByNegative(
    rows.filter((row) => row.negativePct >= POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT),
  );
}

function polarityGlancePriorityChain(rows: EgogramPolarityRow[]): string {
  return polarityGlancePriorityRows(rows)
    .map((row) => `${row.id}(${polarityGlanceBandShort(row.band)})`)
    .join(' → ');
}

function polarityGlanceSignalTag(row: EgogramPolarityRow): string {
  return `${row.id}(${polarityGlanceBandShort(row.band)})`;
}

function polarityGlanceSignalBrief(
  row: EgogramPolarityRow,
  scale?: EgoOkScaleScore,
): string {
  if (scale && row.band !== 'within40') {
    const plan = buildPolarityPlus243RegulationPlan(scale, row);
    return polarityGlanceClampBrief(
      `${plan.priorityOrderLabel} — ${plan.polarityRegulation.replace(/^부정 \d+%\([^)]+\) — /, '')}`,
    );
  }
  if (scale && !isPlus243RecommendedStage(rawScoreToPlus243Tier(scale.raw).stage)) {
    const plan = buildPolarityPlus243RegulationPlan(scale, row);
    return polarityGlanceClampBrief(plan.energyRegulation);
  }
  if (row.band === '41-50') {
    return polarityGlanceClampBrief(
      `부정 ${row.negativePct}%는 주의 구간이라 더 오르지 않게 살핀다`,
    );
  }
  const source = row.cautions.find((line) => !/^부정 \d+%/.test(line)) ?? row.cautions[0] ?? '';
  if (source.trim()) return polarityGlanceClampBrief(polarityGlanceFirstSentence(source));
  return polarityGlanceClampBrief('부정 동의가 늘기 쉬우니 한 가지 대안 말을 정한다');
}

function polarityGlanceOneSignalClause(row: EgogramPolarityRow, scaleById?: Record<EgoScaleId, EgoOkScaleScore>) {
  return `${polarityGlanceSignalTag(row)}—${polarityGlanceSignalBrief(row, scaleById?.[row.id])}`;
}

function polarityGlanceGroupedSignalTag(rows: EgogramPolarityRow[]): string {
  const ordered = polarityGlanceSortByNegative(rows).sort(
    (a, b) =>
      POLARITY_GLANCE_SCALE_ORDER.indexOf(a.id) - POLARITY_GLANCE_SCALE_ORDER.indexOf(b.id),
  );
  const bandShort = polarityGlanceBandShort(ordered[0]!.band);
  if (ordered.every((row) => polarityGlanceBandShort(row.band) === bandShort)) {
    return `${ordered.map((row) => row.id).join('·')}(${bandShort})`;
  }
  return ordered.map((row) => polarityGlanceSignalTag(row)).join('·');
}

function polarityGlanceGroupedSignalClauses(
  sorted: EgogramPolarityRow[],
  scaleById?: Record<EgoScaleId, EgoOkScaleScore>,
): string[] {
  const briefToRows = new Map<string, EgogramPolarityRow[]>();
  const briefOrder: string[] = [];
  for (const row of sorted) {
    const brief = polarityGlanceSignalBrief(row, scaleById?.[row.id]);
    if (!briefToRows.has(brief)) {
      briefToRows.set(brief, []);
      briefOrder.push(brief);
    }
    briefToRows.get(brief)!.push(row);
  }
  return briefOrder.map((brief) => {
    const group = briefToRows.get(brief)!;
    if (group.length === 1) return polarityGlanceOneSignalClause(group[0]!, scaleById);
    return `${polarityGlanceGroupedSignalTag(group)}—${brief}`;
  });
}

function polarityGlanceSignalLines(
  priority: EgogramPolarityRow[],
  scaleById?: Record<EgoScaleId, EgoOkScaleScore>,
): string[] {
  const sorted = polarityGlanceSortByNegative(priority);
  if (!sorted.length) return [];
  const clauses = polarityGlanceGroupedSignalClauses(sorted, scaleById);
  if (clauses.length <= 2) return polarityGlanceClampLines(clauses);
  const mid = Math.ceil(clauses.length / 2);
  return polarityGlanceClampLines([clauses.slice(0, mid).join(' · '), clauses.slice(mid).join(' · ')]);
}

/** 고정 주의 신호 문장 — 테스트·UI 공통 */
export function polarityGlanceSignalProseLine(text: string): string {
  return polarityGlanceClampBrief(text);
}

function polarityGlanceCounselLines(
  priority: EgogramPolarityRow[],
  scaleById?: Record<EgoScaleId, EgoOkScaleScore>,
): string[] {
  if (!priority.length) return [];
  const ranked = polarityGlanceSortByNegative(priority)
    .map((row) => ({
      row,
      scale: scaleById?.[row.id],
      rank: scaleById?.[row.id]
        ? buildPolarityPlus243RegulationPlan(scaleById[row.id]!, row).priorityRank
        : row.negativePct,
    }))
    .sort((a, b) => b.rank - a.rank);
  const top = ranked[0]!.row;
  const topScale = ranked[0]!.scale;
  const focus = ranked.map((m) => m.row.id).join('·');
  let lead: string;
  if (topScale) {
    const plan = buildPolarityPlus243RegulationPlan(topScale, top);
    lead = polaritySelfHelpDaPolish(
      `${focus} — ${plan.priorityOrderLabel}. 에너지: ${plan.energyRegulation.replace(/^9단계 \d+\([^)]+\) — /, '9단계 — ')}`,
    );
  } else {
    lead = polaritySelfHelpDaPolish(
      `우선 ${focus}에서 부정 말·행동을 한 가지 바꾸고 아래 자율치료 예시를 골라 쓴다`,
    );
  }
  const lines = [polarityGlanceClampBrief(lead, POLARITY_GLANCE_OVERVIEW_BRIEF_MAX)];
  if (topScale) {
    const plan = buildPolarityPlus243RegulationPlan(topScale, top);
    lines.push(
      polarityGlanceClampBrief(
        polaritySelfHelpDaPolish(`부정성: ${plan.polarityRegulation}.`),
        POLARITY_GLANCE_OVERVIEW_BRIEF_MAX,
      ),
    );
  } else {
    const topRemedy = polarityGlanceFirstSentence(top.remedies[0] ?? '');
    if (topRemedy) {
      const tail = polarityGlanceClampBrief(topRemedy);
      if (!lead.includes(tail.slice(0, 10))) lines.push(tail);
    }
  }
  return polarityGlanceClampLines(lines);
}

/**
 * 부정성 탭 — 5자아 한눈 요약 (현황 / 주의 신호 / 상담 방향)
 *
 * - 상담 우선은 부정 51% 이상; 41~50%(주의)는 보조만
 * - 문안은 평서형 「~다.」 (말줄임 없음)
 */
export function buildPolarityAtAGlanceSections(
  rows: EgogramPolarityRow[],
  egogram?: readonly EgoOkScaleScore[],
): PolarityAtAGlanceSection[] {
  const scaleById = egogram
    ? (Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>)
    : undefined;
  const ordered = orderPolarityGlanceRows(rows);
  if (!ordered.length) {
    return [{ key: 'overview', label: '현황', lines: ['부정성 비교 데이터가 없다.'] }];
  }

  const focus = polarityGlanceFocusRows(ordered);
  const priority = polarityGlancePriorityRows(ordered);
  const mildOnly = ordered.filter((row) => row.band === '41-50');
  const widespread = focus.length >= 3;

  let overviewLines: string[];
  if (focus.length === 0) {
    overviewLines = polarityGlanceClampLines([
      polaritySelfHelpDaPolish(
        'CP·NP·A·FC·AC 다섯 자아 모두 부정 40% 이하(권장)이다. 9단계 상담과 함께 각 자아의 긍정 기능·강점 유지를 본다',
      ),
    ]);
  } else if (priority.length === 0) {
    const mildIds = mildOnly.map((row) => row.id).join('·');
    overviewLines = [
      polaritySelfHelpDaPolish(
        `부정 41% 이상은 ${mildIds} 등 주의(50% 이하)뿐이다. 51% 이상은 없으니 이번 주 부정 말·생각만 짧게 확인하면 된다`,
      ),
    ];
  } else {
    const lead = widespread
      ? polaritySelfHelpDaPolish(
          '다섯 자아 중 부정이 권장을 넘는 곳이 여럿이라 부정 패턴이 겹치기 쉽다',
        )
      : polaritySelfHelpDaPolish('부정 51% 이상인 자아가 있어 주의가 필요하다');
    const chain243 = scaleById ? formatPolarityPlus243GlancePriorityChain(ordered, scaleById) : '';
    const second = chain243
      ? polaritySelfHelpDaPolish(
          `우선순위(9단계↔부정 %): ${chain243}`,
        )
      : polaritySelfHelpDaPolish(
          `우선 부정 ${POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT}% 이상 ${polarityGlancePriorityChain(ordered)} 순으로 상담 주제를 잡는다`,
        );
    overviewLines = polarityGlanceClampLines([
      polarityGlanceClampBrief(lead, POLARITY_GLANCE_OVERVIEW_BRIEF_MAX),
      polarityGlanceClampBrief(second, POLARITY_GLANCE_OVERVIEW_BRIEF_MAX),
    ]);
  }

  let signalLines: string[];
  if (focus.length === 0) {
    signalLines = polarityGlanceClampLines([
      polarityGlanceSignalProseLine(
        '급한 부정 신호는 낮다. 스트레스가 쌓이면 다시 올라갈 수 있으니 이번 주 컨디션만 확인한다',
      ),
    ]);
  } else if (priority.length === 0) {
    signalLines = [
      polarityGlanceSignalProseLine(
        '51% 이상은 없다. 부정 말·생각이 스칠 때만 짧게 짚어 보면 충분하다',
      ),
    ];
  } else {
    signalLines = polarityGlanceSignalLines(priority, scaleById);
  }

  let counselLines: string[];
  if (focus.length === 0) {
    counselLines = [
      polaritySelfHelpDaPolish('잘 쓰이던 긍정 장면·작은 실천 하나씩만 짧게 나눠 유지하면 된다'),
    ];
  } else if (priority.length === 0) {
    counselLines = [
      polaritySelfHelpDaPolish(
        '주의 구간 자아는 일상에서 부정 말 한 번만 짧게 묻고, 부담 없으면 깊게 파지 않는다',
      ),
    ];
  } else {
    counselLines = polarityGlanceCounselLines(priority, scaleById);
  }

  return [
    { key: 'overview', label: '현황', lines: overviewLines },
    { key: 'signals', label: '주의 신호', lines: signalLines },
    { key: 'counsel', label: '상담 방향', lines: counselLines },
  ];
}
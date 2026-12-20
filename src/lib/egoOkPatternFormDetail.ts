import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import {
  buildNineStageScaleProfile,
  formatEgogramPlus243LabelChain,
} from '@/lib/egoOkPattern44Match';
import { buildPatternFormTypeOpening } from '@/lib/egoOkPatternStyleLead';
import {
  pickSalientStyleTraits,
  scorePatternStyleTraits,
} from '@/lib/egoOkPatternStyleRules';
import type { EgoOkScaleScore, LifePositionKind } from '@/lib/egoOkScoring';

export type Pattern44FormDetailContext = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  patternCode?: string;
  lifePosition?: { kind: LifePositionKind; summary?: string };
};

/** 44형 한줄이 선택됐을 때만 — 243+·단계·주도 자아·오케이·부정%·뉘앙스 (간결) */
export function buildPattern44FormDetailLines(ctx: Pattern44FormDetailContext): string[] {
  const basicPattern = ctx.basicPattern ?? '';
  if (!buildPatternFormTypeOpening(ctx.egogram, basicPattern)) return [];

  const profile = buildNineStageScaleProfile(ctx.egogram);
  const code = ctx.patternCode?.trim() ?? '';
  const chain = formatEgogramPlus243LabelChain(ctx.egogram);
  const stageNums = EGO_SCALE_PATTERN_ORDER.map((id) => `${id}${profile.stages[id]}`).join('·');

  const lines: string[] = [];
  lines.push(code ? `243+ ${code} (${chain}) · 단계 ${stageNums}` : `243+ ${chain} · 단계 ${stageNums}`);

  const maxRaw = Math.max(...ctx.egogram.map((s) => s.raw));
  const leaders = ctx.egogram.filter((s) => s.raw === maxRaw).map((s) => s.id);
  lines.push(
    leaders.length > 1
      ? `앞서는 자아 ${leaders.join('·')} (동일 ${maxRaw}점)`
      : `앞서는 자아 ${leaders[0]} (${maxRaw}점)`,
  );

  const minRaw = Math.min(...ctx.egogram.map((s) => s.raw));
  const laggards = ctx.egogram.filter((s) => s.raw === minRaw).map((s) => s.id);
  if (minRaw < maxRaw) {
    lines.push(
      laggards.length > 1
        ? `상대적 낮음 ${laggards.join('·')} (${minRaw}점)`
        : `상대적 낮음 ${laggards[0]} (${minRaw}점)`,
    );
  }

  if (ctx.lifePosition) {
    const short = ctx.lifePosition.summary?.trim();
    lines.push(short ? `오케이 ${ctx.lifePosition.kind} — ${short}` : `오케이 인생태도 ${ctx.lifePosition.kind}`);
  }

  const polarityAlerts = buildEgogramPolarityRows(ctx.egogram)
    .filter((r) => r.band !== 'within40')
    .sort((a, b) => b.negativePercent - a.negativePercent);
  if (polarityAlerts.length === 0) {
    lines.push('부정% 전 척도 40% 이하');
  } else {
    const chunk = polarityAlerts
      .slice(0, 3)
      .map((r) => `${r.id} 부정 ${r.negativePercent}%`)
      .join(' · ');
    lines.push(`부정% ${chunk}`);
  }

  const traits = pickSalientStyleTraits(scorePatternStyleTraits(ctx.egogram), 2).map((t) => t.word);
  if (traits.length > 0) {
    lines.push(`연관 뉘앙스 ${traits.join(' · ')}`);
  }

  return lines;
}
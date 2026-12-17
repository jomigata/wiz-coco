'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type {
  EgoOkCompositeColumn,
  EgoOkGender,
  EgoOkReport,
  EgoOkScaleScore,
  EgoScaleId,
  LifePositionKind,
  OkScaleId,
} from '@/lib/egoOkScoring';
import {
  buildLowEgogramEnergyInsight,
  buildOffRangeEgogramComment,
  buildPeakEgogramEnergyInsight,
  EGO_ENERGY_DISPLAY_NAMES,
  formatEgogramEnergyHeadline,
} from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243RecommendedRawRange,
  plus243StageDigitColor,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Pattern243Plus,
  type Plus243ScaleEntry,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import {
  buildInnerMindPairs,
  type InnerMindPair,
} from '@/lib/egoOkInnerMind';
import EgoOkInnerMindPanel from '@/components/tests/egoOk/EgoOkInnerMindPanel';
import { buildPlus243InterpretationSections } from '@/lib/egoOkPlus243Interpretation';
import {
  isDeficitStage,
  isExcessStage,
  isUrgentRaiseStage,
} from '@/lib/egogramManualNineStage';
import { EgoOkSelfHelpTherapyPanel } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import {
  buildOkLifeOverviewBlock,
  OK_BAR_DISPLAY_ORDER,
  OK_BAR_POLE_LABEL,
} from '@/lib/egoOkOkLifePosition';
import { resolveEgogramFormLabel } from '@/lib/egoOkFormPattern';
import EgoOkValiditySection from '@/components/tests/egoOk/EgoOkValiditySection';
import EgoOkPlus243CounselBriefPanel from '@/components/tests/egoOk/EgoOkPlus243CounselBriefPanel';
import { KTAA_GRAPH_ZONES, OK_LABELS, normalizeEgoOkGender } from '@/lib/egoOkScoring';
import { egoOkGenderToLabel } from '@/lib/egoOkTestGender';
import type { ClientInfo } from '@/components/tests/MbtiProClientInfo';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Customized,
  type TooltipProps,
} from 'recharts';
import EgoOkKtaaCompositeChart from '@/components/tests/egoOk/EgoOkKtaaCompositeChart';
import EgoOkCounselorReportTabShell, {
  type CounselorReportTab,
} from '@/components/tests/egoOk/EgoOkCounselorReportTabShell';
import EgoOkReportTabPageHeader from '@/components/tests/egoOk/EgoOkReportTabPageHeader';
import {
  egoOkReportSectionNumber,
  egoOkReportTabMenuLabel,
  formatEgoOkSectionTitle,
  EGO_OK_SCALE_ANALYSIS_TAB,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import EgoOkReportExecutiveSummary from '@/components/tests/egoOk/EgoOkReportExecutiveSummary';
import EgoOkReportScaleBreakdownSection, {
  EgoOkScalePoster,
  EgoOkScaleResultCharts,
  SCALE_COPY_TEXT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import EgoOkReportTwentyDeck from '@/components/tests/egoOk/EgoOkReportTwentyDeck';
import EgoOkReportTraitOverviewSection from '@/components/tests/egoOk/EgoOkReportTraitOverviewSection';
import EgoOkEgogramPolarityPanel from '@/components/tests/egoOk/EgoOkEgogramPolarityPanel';
import {
  ReportInsightBlock,
  type ReportInsightTone,
} from '@/components/tests/egoOk/egoOkReportInsight';
import {
  Pattern243PlusCode,
  Plus243KeyText,
  Plus243StageExponentMark,
} from '@/components/tests/egoOk/Plus243Display';
import { Plus243FocusChart } from '@/components/tests/egoOk/Plus243FocusChart';
import { Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  LABEL_PLUS243_PATTERN,
  LABEL_PLUS243_PATTERN_EVAL,
  pattern243ThreeLevelCode,
} from '@/lib/egogram243Plus';

const THREE_LEVEL_STYLE: Record<string, string> = {
  A: 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40',
  B: 'bg-sky-500/20 text-sky-200 ring-sky-400/40',
  C: 'bg-amber-500/20 text-amber-100 ring-amber-400/40',
};

function ThreeLevelBadge({ level }: { level: string }) {
  return (
    <span
      className={`inline-flex min-w-[2rem] items-center justify-center rounded-md px-2 py-0.5 text-xs font-bold ring-1 ${THREE_LEVEL_STYLE[level] || 'bg-white/10 text-white ring-white/20'}`}
    >
      {level}
    </span>
  );
}

function SectionCard({
  pageTitle,
  title,
  subtitle,
  children,
  compact,
  headerClassName,
}: {
  /** 패널 메인 타이틀 (설정 시 기본 title 헤더 생략) */
  pageTitle?: string;
  title?: ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  /** 탭 패널 안에서는 헤더 여백 축소 */
  compact?: boolean;
  headerClassName?: string;
}) {
  const showLegacyHeader = pageTitle == null && title != null;
  return (
    <section
      className={
        compact
          ? 'mx-auto flex w-full max-w-[753px] flex-col gap-2'
          : 'rounded-2xl border-2 border-white bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-indigo-950/80 p-6 shadow-xl shadow-black/30'
      }
    >
      {pageTitle ? <EgoOkReportTabPageHeader title={pageTitle} compact={compact} /> : null}
      {showLegacyHeader ? (
        <header className={headerClassName ?? (compact ? 'border-b border-white/10 pb-2' : 'mb-5 border-b border-white pb-4')}>
          {typeof title === 'string' ? (
            <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">{title}</h2>
          ) : (
            title
          )}
          {subtitle ? <div className="mt-1 text-xs text-slate-400 sm:text-sm">{subtitle}</div> : null}
        </header>
      ) : subtitle ? (
        <p className="text-xs text-slate-400 sm:text-sm">{subtitle}</p>
      ) : null}
      {children}
    </section>
  );
}

const PLUS243_SCALE_BY_SECTION: Record<string, EgoScaleId> = {
  '1': 'CP',
  '2': 'NP',
  '3': 'A',
  '4': 'FC',
  '5': 'AC',
};

function Plus243ScaleResultTitle({
  scaleId,
  egogram,
  pattern243Plus,
}: {
  scaleId: EgoScaleId;
  egogram: EgoOkScaleScore[];
  pattern243Plus: Pattern243Plus;
}) {
  const scale = egogram.find((s) => s.id === scaleId);
  const entry = pattern243Plus.byScale[scaleId];
  if (!scale || !entry) return null;
  return (
    <span className="block">
      <span className="block text-sm font-semibold leading-relaxed text-slate-100 sm:text-base">
        <span className="mr-2 tabular-nums text-sky-300">01</span>
        검사 결과
      </span>
      <span className="mt-1 block text-sm font-medium leading-relaxed text-slate-200 sm:text-base">
        {LABEL_PLUS243_PATTERN}{' '}
        <span className="font-bold text-sky-300/95">{entry.tier.label}</span>
        <span className="text-slate-500"> · </span>
        <span className="font-bold tabular-nums text-sky-300/95">{entry.tier.stage}단계</span>
        <span className="text-slate-500"> · 합 </span>
        <span className="font-bold tabular-nums text-sky-300/95">{scale.raw}점</span>
      </span>
    </span>
  );
}

const INTERP_TONES: ReportInsightTone[] = ['indigo', 'fuchsia', 'sky', 'violet', 'emerald', 'amber'];

const PLUS243_CHART_FOCUS: Record<string, EgoScaleId | 'peak'> = {
  '1': 'CP',
  '2': 'NP',
  '3': 'A',
  '4': 'FC',
  '5': 'AC',
  '6': 'peak',
};

function plus243ChartFocusIds(key: string, egogram: EgoOkScaleScore[]): EgoScaleId[] {
  const focus = PLUS243_CHART_FOCUS[key];
  if (focus && focus !== 'peak') return [focus];
  if (!egogram.length) return [];
  const peak = Math.max(...egogram.map((s) => s.raw));
  return EGO_SCALE_PATTERN_ORDER.filter((id) => egogram.find((s) => s.id === id)?.raw === peak);
}

/** 긴 해석을 문장 단위로 나눠 읽기 쉽게 둔다. */
function plus243ReadableLines(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((para) => para.split(/(?<=(?:다|요)\.|[.!?])\s+(?!\()/))
    .map((line) => line.trim())
    .filter(Boolean);
}

function plus243DetailHeading(line: string): string {
  if (line.startsWith('최고 사용')) return '최고 사용';
  if (line.startsWith('최저 사용')) return '최저 사용';
  if (line.includes('향하고') || line.includes('기울고')) return '에너지 방향';
  if (/^CP \d/.test(line) || line.startsWith('CP와')) return 'CP·NP';
  if (/^FC \d/.test(line) || line.startsWith('FC와')) return 'FC·AC';
  if (line.startsWith('정리하면')) return '정리';
  if (line.includes('단계 안내')) return '단계 안내';
  if (line.startsWith('A ') || line.includes('성인')) return '성인 자아';
  if (line.includes('주의')) return '주의';
  if (line.includes('권장:') || line.startsWith('권장')) return '권장';
  if (line.includes('유지하는 것이 좋습니다')) return '유지';
  if (line.includes('에너지를 한 단계만 키우거나 낮춰도') || line.includes('한 단계만 올리거나 내려도')) {
    return '에너지 변화';
  }
  if (line.includes('부족') || line.includes('과잉') || line.includes('현재')) return '현재';
  if (line.includes('수 있습니다') || line.includes('마세요') || line.includes('말고')) return '주의';
  if (line.includes('목표') || line.includes('향해')) return '권장';
  return '장점';
}

type Plus243NoteTone = 'positive' | 'negative' | 'general';

function plus243HeadingTone(heading: string, line: string): Plus243NoteTone {
  if (heading === '주의' || line.includes('부족') || line.includes('과잉')) return 'negative';
  if (heading === '유지' || heading === '장점' || heading === '권장' || heading === '에너지 변화') return 'positive';
  return 'general';
}

const PLUS243_HEADING_TONE: Record<Plus243NoteTone, string> = {
  positive: 'text-emerald-200/90',
  negative: 'text-rose-200/90',
  general: 'text-slate-300',
};

function plus243GroupTitle(key: string, heading: string, line: string, mode: 'overview' | 'high' | 'low'): string {
  if (key !== '6') return heading;
  if (mode === 'high' || line.includes('최고 사용 에너지 안내') || line.includes('최고 쪽')) return '최고 사용 에너지 안내';
  if (mode === 'low' || line.includes('최저 사용 에너지 안내') || line.includes('최저 쪽')) return '최저 사용 에너지 안내';
  if (heading === '최고 사용' || heading === '최저 사용' || heading === '에너지 방향') return '사용 에너지';
  if (heading === '정리' || heading === '성인 자아') return '조절 방향';
  return heading;
}

function groupPlus243Notes(key: string, lines: string[]) {
  const groups: Array<{
    title: string;
    tone: Plus243NoteTone;
    items: Array<{ heading: string; line: string; tone: Plus243NoteTone }>;
  }> = [];
  let mode: 'overview' | 'pair-cp' | 'pair-fc' | 'balance' | 'high' | 'low' = 'overview';
  for (const line of lines) {
    if (/^CP \d/.test(line) || line.startsWith('CP와')) mode = 'pair-cp';
    if (/^FC \d/.test(line) || line.startsWith('FC와')) mode = 'pair-fc';
    if (line.includes('정리하면')) mode = 'balance';
    if (line.includes('최고 사용 에너지 안내') || line.includes('최고 쪽')) mode = 'high';
    if (line.includes('최저 사용 에너지 안내') || line.includes('최저 쪽')) mode = 'low';
    if ((line.includes('단계 안내:') || line.includes('사용 에너지 안내:')) && /안내:$/.test(line.trim())) continue;
    const heading =
      mode === 'pair-cp'
        ? 'CP·NP'
        : mode === 'pair-fc'
          ? 'FC·AC'
          : mode === 'balance' && !line.startsWith('정리하면') && !line.startsWith('A ') && !line.startsWith('성인 자아')
            ? '정리'
            : plus243DetailHeading(line);
    const tone = plus243HeadingTone(heading, line);
    const groupMode: 'overview' | 'high' | 'low' =
      mode === 'high' || mode === 'low' ? mode : 'overview';
    const title =
      mode === 'balance' && key === '6' ? '조절 방향' : plus243GroupTitle(key, heading, line, groupMode);
    const last = groups[groups.length - 1];
    const item = { heading, line, tone };
    if (last && last.title === title) last.items.push(item);
    else groups.push({ title, tone: key === '6' ? 'general' : tone, items: [item] });
  }
  return groups.map((group) => ({ ...group, items: mergeConsecutiveNoteItems(group.items) }));
}

function mergeNoteLines(lines: string[]): string {
  const sentences = lines
    .flatMap((line) => line.split(/(?<=[.。])\s+/))
    .map((part) => part.trim().replace(/[.。]$/, ''))
    .filter(Boolean);
  if (sentences.length <= 1) return sentences[0] ? `${sentences[0]}.` : '';
  const compact = sentences.join(' ');
  if (compact.length <= 64) {
    const last = sentences[sentences.length - 1]!;
    const head = sentences.slice(0, -1).join(', ');
    return `${head}, 그리고 ${last}.`;
  }
  const mid = Math.max(1, Math.ceil(sentences.length / 2));
  return `${sentences.slice(0, mid).join(', ')}. ${sentences.slice(mid).join(', ')}.`;
}

function mergeConsecutiveNoteItems(
  items: Array<{ heading: string; line: string; tone: Plus243NoteTone }>,
) {
  const merged: Array<{ heading: string; line: string; tone: Plus243NoteTone }> = [];
  for (const item of items) {
    const last = merged[merged.length - 1];
    if (last && last.heading === item.heading && !last.line.includes('단계 —')) {
      last.line = mergeNoteLines([last.line, item.line]);
      continue;
    }
    merged.push({ ...item });
  }
  return merged;
}

function plus243NormLabel(text: string): string {
  return text.replace(/^\d+\)\s*/, '').replace(/\s+/g, '').replace(/[·:]/g, '');
}

function plus243ShowItemHeading(groupTitle: string, heading: string, line: string): boolean {
  const title = plus243NormLabel(groupTitle);
  const sub = plus243NormLabel(heading);
  if (!sub || sub === title) return false;
  if (plus243NormLabel(line).startsWith(sub)) return false;
  return true;
}

const PLUS243_GUIDANCE_HEADINGS = new Set(['주의', '권장', '유지', '에너지 변화']);

function plus243LineLooksLikeGuidance(line: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/(^|[·\s])권장:/.test(t) || /(^|[·\s])주의:/.test(t)) return true;
  if (/유지하는 것이 좋습니다/.test(t)) return true;
  if (/한 단계만 목표로/.test(t) || /급하게 여러 단계/.test(t)) return true;
  return false;
}

function consolidatePlus243ScaleNotes(
  groups: ReturnType<typeof groupPlus243Notes>,
): { status: string; traits: string } {
  const statusParts: string[] = [];
  const secondBlockParts: string[] = [];
  for (const group of groups) {
    for (const item of group.items) {
      const line = item.line.trim();
      if (!line) continue;
      if (PLUS243_GUIDANCE_HEADINGS.has(item.heading) || item.tone === 'negative') {
        secondBlockParts.push(line);
      } else {
        statusParts.push(line);
      }
    }
  }
  const traitLines = secondBlockParts.filter((line) => !plus243LineLooksLikeGuidance(line));
  return {
    status: mergeNoteLines(statusParts),
    traits: mergeNoteLines(traitLines),
  };
}

function Plus243PatternUnderChart({ plus, compact = false }: { plus: Pattern243Plus; compact?: boolean }) {
  return (
    <Pattern243PlusCode
      plus={plus}
      className={
        compact
          ? 'text-base font-semibold tracking-wide text-white'
          : 'text-lg font-semibold tracking-wide text-white'
      }
      letterClassName={
        compact ? '!text-base font-semibold leading-none' : '!text-lg font-semibold leading-none'
      }
      colorLetterByStage
      exponentOnDarkPanel
      exponentSize={compact ? 'sm' : 'md'}
    />
  );
}

function plus243ScaleBandShortLabel(stage: Plus243Stage): string {
  if (isUrgentRaiseStage(stage)) return '매우 낮음';
  if (isDeficitStage(stage)) return '부족';
  if (isExcessStage(stage)) return '과잉';
  return '권장';
}

function Plus243ScaleStageBadge({
  scaleId,
  egogram,
  compact = false,
}: {
  scaleId: EgoScaleId;
  egogram: EgoOkScaleScore[];
  compact?: boolean;
}) {
  const scale = egogram.find((s) => s.id === scaleId);
  if (!scale) return null;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const badgeText = `${scaleId} ${stage}단계 · ${plus243ScaleBandShortLabel(stage)}`;
  return (
    <p
      className={`text-xs font-semibold leading-snug tracking-wide text-slate-100 ${compact ? '' : 'sm:text-sm'}`}
    >
      <Plus243KeyText text={badgeText} />
    </p>
  );
}

const SCALE_SIDE_TITLE_CLASS: Record<string, string> = {
  '지금 상태': 'text-sky-300',
  특징: 'text-violet-300',
};

function Plus243ScaleSideBlocks({
  scaleId,
  egogram,
  status,
  traits,
  compact = false,
}: {
  scaleId: EgoScaleId;
  egogram: EgoOkScaleScore[];
  status: string;
  traits: string;
  compact?: boolean;
}) {
  const hasStatus = Boolean(status.trim());
  const hasTraits = Boolean(traits.trim());
  if (!hasStatus && !hasTraits) return null;
  const stageBadge = <Plus243ScaleStageBadge scaleId={scaleId} egogram={egogram} compact={compact} />;
  return (
    <div className={`flex min-w-0 w-full flex-1 flex-col ${compact ? 'gap-2' : 'gap-2.5'}`}>
      {hasStatus ? (
        <ScaleGraphSideCard
          compact={compact}
          title="지금 상태"
          titleClassName={SCALE_SIDE_TITLE_CLASS['지금 상태']}
          underTitle={stageBadge}
        >
          <Plus243KeyText text={status} />
        </ScaleGraphSideCard>
      ) : null}
      {hasTraits ? (
        <ScaleGraphSideCard compact={compact} title="특징" titleClassName={SCALE_SIDE_TITLE_CLASS.특징}>
          <Plus243KeyText text={traits} />
        </ScaleGraphSideCard>
      ) : null}
    </div>
  );
}

function splitNoteColumns<T>(items: T[], weightOf: (item: T) => number): T[][] {
  if (items.length < 2) return [items];
  const weights = items.map((item) => Math.max(1, weightOf(item)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let bestIndex = Math.ceil(items.length / 2);
  let bestDiff = Number.POSITIVE_INFINITY;
  let leftWeight = 0;
  for (let index = 1; index < items.length; index += 1) {
    leftWeight += weights[index - 1]!;
    const diff = Math.abs(leftWeight - (total - leftWeight));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = index;
    }
  }
  return [items.slice(0, bestIndex), items.slice(bestIndex)];
}

function InterpretationArticles({
  sectionOrder,
  sections,
  sectionLabels,
  egogram,
  pattern243Plus,
  basicPattern = '',
  layout = 'default',
  compact = false,
}: {
  sectionOrder: readonly string[];
  sections: Record<string, string>;
  sectionLabels: Record<string, string>;
  egogram?: EgoOkScaleScore[];
  pattern243Plus?: Pattern243Plus;
  basicPattern?: string;
  variant?: 'default' | 'pattern-cross';
  /** CP~AC 분석 탭: 그래프 옆 2블록 요약 */
  layout?: 'default' | 'scale-blocks';
  /** 4~10 탭: 종합 해석과 동일한 여백·글자 축소 */
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'grid gap-2' : 'grid gap-3'}>
      {sectionOrder.map((key, index) => {
        const text = sections[key];
        const label = sectionLabels[key] || `섹션 ${key}`;
        if (!text) return null;
        const tone = INTERP_TONES[index % INTERP_TONES.length];
        const focusIds = egogram ? plus243ChartFocusIds(key, egogram) : [];
        const lines = egogram ? plus243ReadableLines(text) : [text];
        const scaleId = PLUS243_SCALE_BY_SECTION[key];
        const lead = key === '6' || scaleId ? null : egogram ? lines[0] : null;
        const details = key === '6' ? lines : egogram ? lines.slice(1) : lines;
        const noteGroups = groupPlus243Notes(key, details.length ? details : lines);
        const chartColumn =
          egogram ? (
            <div
              className={`flex w-[16.75rem] max-w-full shrink-0 flex-col items-center ${compact ? 'gap-1.5' : 'gap-2'}`}
            >
              <Plus243FocusChart egogram={egogram} focusIds={focusIds} uniform={key === '6'} />
              {pattern243Plus ? (
                <Plus243PatternUnderChart plus={pattern243Plus} compact={compact && layout === 'scale-blocks'} />
              ) : null}
            </div>
          ) : null;
        if (layout === 'scale-blocks' && scaleId && egogram) {
          const scaleNotes = consolidatePlus243ScaleNotes(noteGroups);
          return (
            <div
              key={key}
              className={
                compact
                  ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                  : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
              }
            >
              {chartColumn}
              <Plus243ScaleSideBlocks
                scaleId={scaleId}
                egogram={egogram}
                status={scaleNotes.status}
                traits={scaleNotes.traits}
                compact={compact}
              />
            </div>
          );
        }
        const noteTitleColors = ['text-sky-200', 'text-violet-200', 'text-amber-200', 'text-emerald-200', 'text-rose-200', 'text-cyan-200'];
        const noteColumns = splitNoteColumns(noteGroups, (group) =>
          2 + group.items.reduce((sum, item) => sum + Math.max(1, Math.ceil(item.line.length / 36)), 0),
        );
        let noteIndex = 0;
        const noteGrid = (
          <div className="flex flex-col items-start gap-3 md:flex-row">
            {chartColumn}
            <div className="flex min-w-0 w-full flex-1 flex-col gap-3 xl:flex-row xl:items-start">
              {noteColumns.map((column, columnIndex) => (
                <div key={`${key}-col-${columnIndex}`} className="flex min-w-0 flex-1 flex-col gap-3">
                  {column.map((group) => {
                    const groupIndex = noteIndex;
                    noteIndex += 1;
                    return (
                      <section key={`${key}-${group.title}`} className="min-w-0 rounded-xl border border-white/20 bg-slate-950/35 px-3 py-2.5">
                        <h4 className={`text-sm font-semibold leading-relaxed sm:text-base ${key === '6' ? noteTitleColors[groupIndex % noteTitleColors.length] : PLUS243_HEADING_TONE[group.tone]}`}>
                          {key === '6' ? `${groupIndex + 1} ${group.title}` : `${groupIndex + 1}) ${group.title}`}
                        </h4>
                        <ul className="mt-1.5 space-y-1.5">
                          {group.items.map((item, lineIndex) => {
                            const showHeading = plus243ShowItemHeading(group.title, item.heading, item.line);
                            return (
                              <li key={`${key}-${group.title}-${lineIndex}`} className="flex gap-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                                <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-sky-200/80" />
                                <span>
                                  {showHeading ? (
                                    <span className={`font-semibold ${PLUS243_HEADING_TONE[item.tone]}`}>{item.heading}: </span>
                                  ) : null}
                                  <Plus243KeyText text={item.line} />
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
        if (key === '6' && egogram) {
          return (
            <article key={key} className="mx-auto flex w-full max-w-[753px] flex-col">
              <EgoOkPlus243CounselBriefPanel
                variant="compactSummary"
                egogram={egogram}
                basicPattern={basicPattern}
                chart={
                  <div className="flex w-full flex-col items-center gap-2">
                    <Plus243FocusChart egogram={egogram} focusIds={focusIds} uniform />
                    {pattern243Plus ? <Plus243PatternUnderChart plus={pattern243Plus} /> : null}
                  </div>
                }
              />
            </article>
          );
        }
        return (
          <ReportInsightBlock
            key={key}
            tone={tone}
            className="[&>h3]:text-base"
            title={
              scaleId && egogram && pattern243Plus ? (
                <Plus243ScaleResultTitle scaleId={scaleId} egogram={egogram} pattern243Plus={pattern243Plus} />
              ) : (
                <span className="flex items-center gap-2 text-base font-semibold">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-[10px] font-bold">
                    {key}
                  </span>
                  {label}
                </span>
              )
            }
          >
            {lead ? (
              <p className="text-sm font-semibold leading-relaxed text-white">
                <Plus243KeyText text={lead} />
              </p>
            ) : null}
            <div className={lead ? 'mt-2' : undefined}>{noteGrid}</div>
            {layout !== 'scale-blocks' && scaleId && egogram && pattern243Plus ? (
              <div className="mt-4">
                <EgoOkScaleResultCharts scaleId={scaleId} egogram={egogram} pattern243Plus={pattern243Plus} />
              </div>
            ) : null}
          </ReportInsightBlock>
        );
      })}
    </div>
  );
}

const EGO_SCALE_RANK_ORDER: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function pickExtremeEgogramScale(scales: EgoOkScaleScore[], mode: 'max' | 'min'): EgoOkScaleScore {
  return pickTiedEgogramScales(scales, mode)[0];
}

function pickTiedEgogramScales(scales: EgoOkScaleScore[], mode: 'max' | 'min'): EgoOkScaleScore[] {
  if (scales.length === 0) return [];
  const extreme =
    mode === 'max' ? Math.max(...scales.map((s) => s.raw)) : Math.min(...scales.map((s) => s.raw));
  const tied = new Set(scales.filter((s) => s.raw === extreme).map((s) => s.id));
  return EGO_SCALE_RANK_ORDER.flatMap((id) => {
    const scale = scales.find((s) => s.id === id);
    return scale && tied.has(id) ? [scale] : [];
  });
}

function EgogramRadarSummarySubtitle({
  peakScales,
  patternCode,
  pattern243Plus,
  formLabel,
  missing,
}: {
  peakScales: EgoOkScaleScore[];
  patternCode: string;
  pattern243Plus: Pattern243Plus;
  formLabel: string;
  missing: boolean;
}) {
  return (
    <div className="mt-1 space-y-1.5 text-sm">
      <p className="font-medium text-indigo-100">
        최고 사용 에너지 : {peakScales.map((scale) => formatEgogramEnergyHeadline(scale)).join(' · ')}
      </p>
      <p className="text-slate-400">
        243+{' '}
        <Pattern243PlusLead
          plus={pattern243Plus}
          patternCode={patternCode}
          theme="dark"
          exponentSize="md"
          letterClassName="text-base font-bold text-slate-200"
        />
      </p>
      {formLabel && formLabel !== '—' ? <p className="text-slate-300">{formLabel}</p> : null}
      {missing ? <p className="text-amber-200/80">기준 보고서 문장 없음</p> : null}
    </div>
  );
}

function EgogramEnergyDetailCard({
  tone,
  title,
  comment,
  strengths,
  cautions,
  strengthLabel,
  cautionLabel,
}: {
  tone: 'high' | 'low';
  title: string;
  comment: string;
  strengths: string[];
  cautions: string[];
  strengthLabel: string;
  cautionLabel: string;
}) {
  const shell =
    tone === 'high'
      ? 'bg-fuchsia-500/10 ring-fuchsia-400/20'
      : 'bg-sky-500/10 ring-sky-400/20';
  const titleClass = tone === 'high' ? 'text-fuchsia-100' : 'text-sky-100';
  return (
    <article className={`rounded-xl p-4 ring-1 ${shell}`}>
      <h3 className={`text-sm font-semibold ${titleClass}`}>{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{comment}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300/90">{strengthLabel}</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-slate-300">
            {strengths.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-300/90">{cautionLabel}</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-slate-300">
            {cautions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

function EgogramEnergyInsightPanel({
  egogram,
  highScales,
  lowScales,
  offRangeNotes,
}: {
  egogram: EgoOkScaleScore[];
  highScales: EgoOkScaleScore[];
  lowScales: EgoOkScaleScore[];
  offRangeNotes: { id: EgoScaleId; title: string; text: string }[];
}) {
  const sameExtremes =
    highScales.length > 0 &&
    lowScales.length === highScales.length &&
    lowScales.every((scale) => highScales.some((high) => high.id === scale.id));
  const highTitle = sameExtremes ? '최고·최저 사용에너지' : '최고 사용에너지';
  const lowStart = highScales.length;

  return (
    <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
      {highScales.map((scale, index) => {
        const insight = buildPeakEgogramEnergyInsight(scale, egogram);
        return (
          <EgogramEnergyDetailCard
            key={`high-${scale.id}`}
            tone="high"
            title={`${index + 1}. ${highTitle} · ${formatEgogramEnergyHeadline(scale)}`}
            comment={insight.comment}
            strengths={insight.strengths}
            cautions={insight.cautions}
            strengthLabel="장점"
            cautionLabel="주의·단점"
          />
        );
      })}

      {sameExtremes
        ? null
        : lowScales.map((scale, index) => {
            const insight = buildLowEgogramEnergyInsight(scale, egogram);
            return (
              <EgogramEnergyDetailCard
                key={`low-${scale.id}`}
                tone="low"
                title={`${lowStart + index + 1}. 최저 사용에너지 · ${formatEgogramEnergyHeadline(scale)}`}
                comment={insight.comment}
                strengths={insight.strengths}
                cautions={insight.cautions}
                strengthLabel="장점"
                cautionLabel="주의·단점"
              />
            );
          })}

      {offRangeNotes.map((note) => (
        <article key={`off-${note.id}`} className="rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <h3 className="text-sm font-semibold text-slate-100">권장 범위 밖 · {note.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{note.text}</p>
        </article>
      ))}
    </div>
  );
}

type EgogramRadarRow = {
  scale: string;
  score: number;
  fullMark: number;
  /** 오케이 4척도 합(10~50). A는 null — 빨간 꼭짓점 없음 */
  okScore: number | null;
  label: string;
  threeLevel: string;
  positive: number;
  negative: number;
  topTrait: string;
  bottomTrait: string;
};

const EGOGRAM_RADAR_PINK = '#f472b6';
const EGOGRAM_RADAR_OK_RED = '#ef4444';
/** 합계 눈금 0~50. 243+ 플러스 4~6단계(9단계 점수표 24~36점) */
const EGOGRAM_RADAR_SCORE_MAX = 50;
const EGOGRAM_PLUS_BAND_INNER = plus243RecommendedRawRange().min;
const EGOGRAM_PLUS_BAND_OUTER = plus243RecommendedRawRange().max;
const PATTERN_FILL = 'rgba(139, 92, 246, 0.5)';
const PLUS_FILL = 'rgba(250, 204, 21, 0.5)';
const PLUS_FILL_HOT = 'rgba(254, 240, 138, 0.9)';

/** 이고 척도 → 오케이 합계 척도 (KTAA·종합그래프와 동일) */
const EGO_TO_OK_SCORE: Record<EgoScaleId, OkScaleId | null> = {
  CP: 'U-',
  NP: 'U+',
  A: null,
  FC: 'I+',
  AC: 'I-',
};

/** 방사형 꼭짓점 순서(12시부터 시계): A 상단 · FC 우상 · AC 우하 · CP 좌하 · NP 좌상 */
const EGOGRAM_RADAR_AXIS_ORDER = ['A', 'FC', 'AC', 'CP', 'NP'] as const;

function egogramRadarPeakScaleId(rows: EgogramRadarRow[], peakId: EgoScaleId): EgoScaleId {
  if (rows.some((r) => r.scale === peakId)) return peakId;
  const first = rows[0]?.scale;
  if (first === 'CP' || first === 'NP' || first === 'A' || first === 'FC' || first === 'AC') return first;
  return peakId;
}

function resolveEgogramRadarTickRow(
  rows: EgogramRadarRow[],
  payload?: { value?: string | number; index?: number },
  tickIndex?: number,
): EgogramRadarRow | undefined {
  const idx = payload?.index ?? tickIndex;
  if (typeof idx === 'number' && rows[idx]) return rows[idx];
  const raw = payload?.value;
  if (raw == null) return undefined;
  const key = String(raw);
  return rows.find((r) => r.scale === key);
}

function EgogramRadarScaleTick({
  x,
  y,
  payload,
  index: tickIndex,
  rows,
  peakScaleIds,
  textAnchor,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string | number; index?: number };
  index?: number;
  rows: EgogramRadarRow[];
  peakScaleIds: EgoScaleId[];
  textAnchor?: string;
}) {
  if (x == null || y == null) return null;
  const row = resolveEgogramRadarTickRow(rows, payload, tickIndex);
  if (!row) return null;
  const { scale, score } = row;
  const isHighlight = peakScaleIds.includes(scale as EgoScaleId);
  const peakPink = EGOGRAM_RADAR_PINK;
  const titleFill = isHighlight ? peakPink : '#94a3b8';
  const scoreFill = isHighlight ? peakPink : '#64748b';
  const anchor = textAnchor as 'middle' | 'start' | 'end' | 'inherit' | undefined;
  /** 12시 A축 — SVG 상단 clip 방지(그래프 크기는 RadarChart margin·outerRadius로 유지) */
  const isTopAxis = scale === 'A';
  const labelY = isTopAxis ? y + 6 : y;
  const scoreY = isTopAxis ? y + 20 : y + 14;
  const titleBaseline = isTopAxis ? 'hanging' : 'alphabetic';

  return (
    <g style={{ pointerEvents: 'none' }}>
      <text
        x={x}
        y={labelY}
        textAnchor={anchor}
        dominantBaseline={titleBaseline}
        fill={titleFill}
        stroke="none"
        fontSize={12}
        fontWeight={isHighlight ? 800 : 600}
      >
        {scale}
      </text>
      <text
        x={x}
        y={scoreY}
        textAnchor={anchor}
        dominantBaseline={isTopAxis ? 'hanging' : 'alphabetic'}
        fill={scoreFill}
        stroke="none"
        fontSize={10}
        fontWeight={isHighlight ? 800 : 500}
      >
        {score}
      </text>
    </g>
  );
}

function createEgogramOkRadarVertexDot(peakScaleIds: EgoScaleId[]) {
  return function EgogramOkRadarVertexDot(props: { cx?: number; cy?: number; payload?: EgogramRadarRow }) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null || !payload || payload.okScore == null) return null;
  if (peakScaleIds.includes(payload.scale as EgoScaleId)) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5.5}
      fill={EGOGRAM_RADAR_OK_RED}
      stroke="#ffffff"
      strokeWidth={2}
      pointerEvents="none"
    />
  );
  };
}

function egogramRadarTooltipLine(row: EgogramRadarRow): string {
  return `${row.scale} · ${row.label} · 합계 ${row.score}`;
}

function EgogramRadarTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as EgogramRadarRow;
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/90 px-2.5 py-1.5 text-xs shadow-md">
      <p className="font-semibold text-slate-100">{egogramRadarTooltipLine(row)}</p>
    </div>
  );
}

function EgogramFiveScaleRadarChart({
  data,
  peakScaleIds,
  genderLabel,
}: {
  data: EgogramRadarRow[];
  peakScaleIds: EgoScaleId[];
  genderLabel?: string;
}) {
  const resolvedPeakIds = useMemo(() => {
    const present = peakScaleIds.filter((id) => data.some((row) => row.scale === id));
    if (present.length > 0) return present;
    return [egogramRadarPeakScaleId(data, peakScaleIds[0] ?? 'NP')];
  }, [data, peakScaleIds]);
  const gender = normalizeEgoOkGender(genderLabel);
  const [showPlusBand, setShowPlusBand] = useState(false);
  const RecommendedBand = useMemo(
    () => createEgogramRadarBands(data, gender, showPlusBand),
    [data, gender, showPlusBand],
  );
  const genderKo = gender === 'female' ? '여' : '남';
  const patternBands = EGO_SCALE_PATTERN_ORDER.map((id) => {
    const zone = KTAA_GRAPH_ZONES[gender][id];
    return { id, low: zone.redTop, high: zone.whiteTop };
  });
  const OkRadarVertexDot = useMemo(
    () => createEgogramOkRadarVertexDot(resolvedPeakIds),
    [resolvedPeakIds],
  );
  const okRadarData = useMemo(
    () => data.map((row) => ({ ...row, okRadarValue: row.okScore ?? row.score })),
    [data],
  );

  const RadarVertexDot = useMemo(
    () =>
      function EgogramRadarVertexDot(props: { cx?: number; cy?: number; payload?: EgogramRadarRow }) {
        const { cx, cy, payload } = props;
        if (cx == null || cy == null || !payload) return null;
        if (resolvedPeakIds.includes(payload.scale as EgoScaleId)) {
          return (
            <g pointerEvents="none">
              <circle cx={cx} cy={cy} r={9} fill={EGOGRAM_RADAR_PINK} fillOpacity={0.35} />
              <circle cx={cx} cy={cy} r={6.5} fill={EGOGRAM_RADAR_PINK} stroke="#ffffff" strokeWidth={2.5} />
            </g>
          );
        }
        return (
          <circle cx={cx} cy={cy} r={4} fill="#eef2ff" stroke="#818cf8" strokeWidth={2} />
        );
      },
    [resolvedPeakIds],
  );

  const RadarVertexActiveDot = useMemo(
    () =>
      function EgogramRadarVertexActiveDot(props: { cx?: number; cy?: number; payload?: EgogramRadarRow }) {
        const { cx, cy, payload } = props;
        if (cx == null || cy == null || !payload) return null;
        if (resolvedPeakIds.includes(payload.scale as EgoScaleId)) return null;
        return <circle cx={cx} cy={cy} r={6} fill="#ffffff" stroke="#a5b4fc" strokeWidth={2} />;
      },
    [resolvedPeakIds],
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
    <p className="mb-1 shrink-0 text-center text-sm font-semibold tracking-normal text-slate-100">방사형 이고그램 5척도</p>
    <div className="min-h-0 w-full flex-1">
    <ResponsiveContainer
      width="100%"
      height="100%"
      className="[&_.recharts-surface]:overflow-visible [&_.recharts-wrapper]:!overflow-visible"
    >
      <RadarChart
        data={okRadarData}
        outerRadius="84%"
        cx="50%"
        cy="50%"
        margin={{ top: 36, right: 56, bottom: 28, left: 56 }}
      >
        <PolarGrid
          gridType="polygon"
          radialLines={false}
          stroke="#64748b"
          strokeOpacity={0.28}
          strokeWidth={1}
        />
        <PolarRadiusAxis domain={[0, 50]} angle={72} axisLine={false} tick={false} />
        <PolarAngleAxis
          dataKey="scale"
          tick={(tickProps) => (
            <EgogramRadarScaleTick
              x={tickProps.x}
              y={tickProps.y}
              payload={tickProps.payload}
              index={tickProps.index}
              textAnchor={tickProps.textAnchor}
              rows={data}
              peakScaleIds={resolvedPeakIds}
            />
          )}
        />
        <Customized component={RecommendedBand} />
        <Radar
          name="오케이"
          dataKey="okRadarValue"
          stroke="none"
          fill="none"
          isAnimationActive={false}
          dot={<OkRadarVertexDot />}
          activeDot={false}
          legendType="none"
        />
        <Radar
          name="점수"
          dataKey="score"
          stroke="#c7d2fe"
          fill="none"
          strokeWidth={2.5}
          isAnimationActive={false}
          dot={<RadarVertexDot />}
          activeDot={<RadarVertexActiveDot />}
        />
        <Customized component={EgogramRadarCenterMark} />
        <Tooltip content={<EgogramRadarTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
    </div>
    <div className="mt-2 shrink-0 rounded-xl border border-white/15 bg-[#101828]/95 px-3 py-2.5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <span className="text-xs font-semibold tracking-[0.22em] text-slate-200">권장구간</span>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md px-1.5 py-1 text-sm text-slate-100"
          onMouseEnter={() => setShowPlusBand(false)}
          onFocus={() => setShowPlusBand(false)}
        >
          <span
            className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] ring-1 ring-violet-200/80"
            style={{ backgroundColor: PATTERN_FILL }}
            aria-hidden
          />
          <span className="font-medium tracking-wide">243패턴</span>
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md px-1.5 py-1 text-sm text-slate-100"
          onMouseEnter={() => setShowPlusBand(true)}
          onMouseLeave={() => setShowPlusBand(false)}
          onFocus={() => setShowPlusBand(true)}
          onBlur={() => setShowPlusBand(false)}
        >
          <span
            className={`inline-block shrink-0 rounded-[3px] ring-1 ring-yellow-200/80 transition-all duration-200 ${
              showPlusBand ? 'h-5 w-5' : 'h-3.5 w-3.5'
            }`}
            style={{ backgroundColor: showPlusBand ? PLUS_FILL_HOT : PLUS_FILL }}
            aria-hidden
          />
          <span
            className={`font-medium tracking-wide transition-all duration-200 ${
              showPlusBand ? 'text-base font-semibold text-yellow-100' : ''
            }`}
          >
            243+플러스(9단계)
          </span>
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100">{genderKo}</span>
        {showPlusBand ? (
          <span className="rounded-md bg-yellow-300/15 px-3 py-1 text-sm font-semibold tabular-nums text-yellow-50 ring-1 ring-yellow-200/40">
            {EGOGRAM_PLUS_BAND_INNER}–{EGOGRAM_PLUS_BAND_OUTER}
          </span>
        ) : (
          patternBands.map((band) => (
            <span
              key={band.id}
              className="rounded-md bg-violet-400/15 px-2 py-1 text-sm font-medium tabular-nums text-violet-50 ring-1 ring-violet-200/35"
            >
              <span className="mr-1 text-violet-200/80">{band.id}</span>
              {band.low}–{band.high}
            </span>
          ))
        )}
      </div>
    </div>
    </div>
  );
}

function radarPolarPoint(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (-angleDeg * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

function polygonPath(points: { x: number; y: number }[]): string {
  return `${points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} Z`;
}

type RadarAxisGeometry = {
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  scale?: (value: number) => number;
  ticks?: { coordinate?: number }[];
};

function bandRingPath(
  cx: number,
  cy: number,
  angles: number[],
  radiusAt: (score: number) => number,
  innerScores: number[],
  outerScores: number[],
): string {
  const outer = angles.map((angle, index) => radarPolarPoint(cx, cy, radiusAt(outerScores[index] ?? 0), angle));
  const inner = angles
    .map((angle, index) => radarPolarPoint(cx, cy, radiusAt(innerScores[index] ?? 0), angle))
    .reverse();
  return `${polygonPath(outer)} ${polygonPath(inner)}`;
}

/** 243패턴=KTAA 흰 구간(성별별) · 243+ = 4~6단계(24~36점) */
function createEgogramRadarBands(rows: EgogramRadarRow[], gender: EgoOkGender, showPlus: boolean) {
  return function EgogramRadarRecommendedBand(props: {
    angleAxisMap?: Record<string, RadarAxisGeometry>;
    radiusAxisMap?: Record<string, RadarAxisGeometry>;
  }) {
    const angleAxis = props.angleAxisMap ? Object.values(props.angleAxisMap)[0] : undefined;
    const radiusAxis = props.radiusAxisMap ? Object.values(props.radiusAxisMap)[0] : undefined;
    const cx = angleAxis?.cx;
    const cy = angleAxis?.cy;
    const outerRadius = angleAxis?.outerRadius;
    const innerRadius = angleAxis?.innerRadius ?? 0;
    if (cx == null || cy == null || outerRadius == null || outerRadius <= 0 || rows.length === 0) return null;

    const radiusAt = (score: number) => {
      const clamped = Math.min(EGOGRAM_RADAR_SCORE_MAX, Math.max(0, score));
      if (typeof radiusAxis?.scale === 'function') return radiusAxis.scale(clamped);
      return innerRadius + (clamped / EGOGRAM_RADAR_SCORE_MAX) * (outerRadius - innerRadius);
    };

    const tickAngles = angleAxis?.ticks
      ?.map((tick) => tick.coordinate)
      .filter((angle): angle is number => typeof angle === 'number');
    const angles =
      tickAngles && tickAngles.length === rows.length
        ? tickAngles
        : Array.from({ length: rows.length }, (_, index) => 90 - index * (360 / rows.length));

    const zones = KTAA_GRAPH_ZONES[gender];
    const patternInner = rows.map((row) => zones[row.scale as EgoScaleId].redTop);
    const patternOuter = rows.map((row) => zones[row.scale as EgoScaleId].whiteTop);
    const plusInner = rows.map(() => EGOGRAM_PLUS_BAND_INNER);
    const plusOuter = rows.map(() => EGOGRAM_PLUS_BAND_OUTER);
    const patternPath = bandRingPath(cx, cy, angles, radiusAt, patternInner, patternOuter);
    const plusPath = bandRingPath(cx, cy, angles, radiusAt, plusInner, plusOuter);

    if (showPlus) {
      return (
        <path
          d={plusPath}
          fill={PLUS_FILL}
          fillRule="evenodd"
          stroke="rgba(250, 204, 21, 0.95)"
          strokeWidth={1.5}
          pointerEvents="none"
        />
      );
    }

    return (
      <path
        d={patternPath}
        fill={PATTERN_FILL}
        fillRule="evenodd"
        stroke="rgba(167, 139, 250, 0.95)"
        strokeWidth={1.5}
        pointerEvents="none"
      />
    );
  };
}

function EgogramRadarCenterMark(props: { cx?: number; cy?: number }) {
  const { cx, cy } = props;
  if (cx == null || cy == null) return null;
  return (
    <g pointerEvents="none">
      <circle cx={cx} cy={cy} r={3.5} fill="#e0f2fe" stroke="#64748b" strokeOpacity={0.55} strokeWidth={1} />
    </g>
  );
}

function EgogramScaleRow({
  id,
  label,
  raw,
  threeLevel,
  plusStage,
}: {
  id: string;
  label: string;
  raw: number;
  threeLevel: string;
  plusStage: number;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/5">
      <span className="w-8 font-mono text-sm font-bold text-indigo-300">{id}</span>
      <span className="min-w-0 flex-1 text-sm text-slate-200">{label}</span>
      <span className="font-mono text-sm text-white">{raw}</span>
      <ThreeLevelBadge level={threeLevel} />
      <span className="flex min-w-[2rem] items-center justify-center font-mono text-sm font-bold">
        <Plus243StageExponentMark stage={plusStage as Plus243Stage} size="sm" />
      </span>
    </li>
  );
}

type OkBarRow = {
  name: OkScaleId;
  score: number;
  label: string;
};

type OkBarRowExt = OkBarRow & { fill: string; poleTag: string };

const OK_SCORE_AXIS_MAX = 55;

function okScoreToPct(score: number): number {
  return Math.min(100, Math.max(0, (score / OK_SCORE_AXIS_MAX) * 100));
}

/** 오케이 4척도 — 중앙 기준 양극 막대 + 인생태도 사분면 (U/I 축) */
function OkGramLifePositionChart({
  rows,
  kind,
  uAxis,
  iAxis,
}: {
  rows: OkBarRowExt[];
  kind: EgoOkReport['lifePosition']['kind'];
  uAxis: number;
  iAxis: number;
}) {
  const byId = Object.fromEntries(rows.map((r) => [r.name, r]));
  const uMinus = byId['U-']?.score ?? 0;
  const uPlus = byId['U+']?.score ?? 0;
  const iPlus = byId['I+']?.score ?? 0;
  const iMinus = byId['I-']?.score ?? 0;

  const uPos = uAxis >= 0;
  const iPos = iAxis >= 0;
  const shellTone =
    uPos && iPos
      ? 'ring-emerald-400/50 bg-emerald-500/15'
      : !uPos && !iPos
        ? 'ring-rose-400/50 bg-rose-500/15'
        : uPos && !iPos
          ? 'ring-indigo-400/50 bg-indigo-500/15'
          : 'ring-teal-400/50 bg-teal-500/15';

  return (
    <div className="space-y-4">
      <div className={`rounded-xl p-3 ring-1 ${shellTone}`}>
        <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">인생태도</p>
        <p className="mt-1 text-center text-base font-bold text-white">{kind}</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10px]">
          {(
            [
              { q: '타인긍 · 자기부', on: uPos && !iPos },
              { q: '타인긍 · 자기긍', on: uPos && iPos },
              { q: '타인부 · 자기부', on: !uPos && !iPos },
              { q: '타인부 · 자기긍', on: !uPos && iPos },
            ] as const
          ).map((cell) => (
            <div
              key={cell.q}
              className={`rounded-lg px-2 py-2 text-center leading-tight ${
                cell.on ? 'bg-white/15 font-semibold text-white ring-1 ring-white/25' : 'bg-black/20 text-slate-500'
              }`}
            >
              {cell.q}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] tabular-nums text-slate-400">
          이고 축 차이 · 타인(NP−CP) {uAxis >= 0 ? '+' : ''}
          {uAxis} · 자기(FC−AC) {iAxis >= 0 ? '+' : ''}
          {iAxis}
        </p>
      </div>

      <OkDivergingAxisRow
        title="타인(U) 축"
        leftLabel="U− 타인부정"
        rightLabel="U+ 타인긍정"
        leftScore={uMinus}
        rightScore={uPlus}
        leftFill="#818cf8"
        rightFill="#6366f1"
        net={uAxis}
      />
      <OkDivergingAxisRow
        title="자기(I) 축"
        leftLabel="I− 자기부정"
        rightLabel="I+ 자기긍정"
        leftScore={iMinus}
        rightScore={iPlus}
        leftFill="#f43f5e"
        rightFill="#14b8a6"
        net={iAxis}
      />
    </div>
  );
}

function OkDivergingAxisRow({
  title,
  leftLabel,
  rightLabel,
  leftScore,
  rightScore,
  leftFill,
  rightFill,
  net,
}: {
  title: string;
  leftLabel: string;
  rightLabel: string;
  leftScore: number;
  rightScore: number;
  leftFill: string;
  rightFill: string;
  net: number;
}) {
  const leftPct = okScoreToPct(leftScore);
  const rightPct = okScoreToPct(rightScore);
  const netLabel = net >= 0 ? `→ ${rightLabel.split(' ')[1] ?? '긍정'}` : `→ ${leftLabel.split(' ')[1] ?? '부정'}`;

  return (
    <div className="rounded-xl bg-slate-950/40 p-3 ring-1 ring-white/10">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-semibold text-slate-200">{title}</p>
        <p className="text-[10px] text-slate-500">
          {leftScore} vs {rightScore}
          <span className="ml-1 text-indigo-200/90">{netLabel}</span>
        </p>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-end gap-1">
        <div className="flex flex-col items-end gap-1">
          <span className="font-mono text-[10px] tabular-nums text-slate-400">{leftScore}</span>
          <div className="flex h-8 w-full items-center justify-end">
            <div
              className="h-3 rounded-l-full opacity-90"
              style={{ width: `${leftPct}%`, minWidth: leftScore > 0 ? '4px' : 0, backgroundColor: leftFill }}
            />
          </div>
          <span className="text-[9px] text-slate-500">{leftLabel}</span>
        </div>
        <div className="mx-0.5 h-10 w-px shrink-0 bg-gradient-to-b from-transparent via-white/35 to-transparent" aria-hidden />
        <div className="flex flex-col items-start gap-1">
          <span className="font-mono text-[10px] tabular-nums text-slate-400">{rightScore}</span>
          <div className="flex h-8 w-full items-center justify-start">
            <div
              className="h-3 rounded-r-full opacity-90"
              style={{ width: `${rightPct}%`, minWidth: rightScore > 0 ? '4px' : 0, backgroundColor: rightFill }}
            />
          </div>
          <span className="text-[9px] text-slate-500">{rightLabel}</span>
        </div>
      </div>
    </div>
  );
}

export default function EgoOkCounselorReport({
  report,
  clientInfo,
  localTestMode,
  testGender,
  onTestGenderChange,
}: {
  report: EgoOkReport;
  clientInfo: ClientInfo | null;
  localTestMode?: boolean;
  testGender?: EgoOkGender;
  onTestGenderChange?: (gender: EgoOkGender) => void;
}) {
  const chartGender = localTestMode && testGender ? egoOkGenderToLabel(testGender) : clientInfo?.gender;
  const displayGenderLine =
    localTestMode && testGender
      ? egoOkGenderToLabel(testGender)
      : [clientInfo?.gender, clientInfo?.birthYear ? `${clientInfo.birthYear}년` : '']
          .filter(Boolean)
          .join(' · ') || '—';
  const compositeById = Object.fromEntries(report.compositeChart.map((c) => [c.id, c]));

  const egogramById = Object.fromEntries(report.egogram.map((s) => [s.id, s]));
  const okRawById = Object.fromEntries(report.okgram.map((s) => [s.id, s.raw]));
  const radarData: EgogramRadarRow[] = EGOGRAM_RADAR_AXIS_ORDER.flatMap((id) => {
    const s = egogramById[id];
    if (!s) return [];
    const col = compositeById[id];
    const okKey = EGO_TO_OK_SCORE[id];
    const okScore = okKey != null ? (okRawById[okKey] ?? null) : null;
    return [
      {
        scale: s.id,
        score: s.raw,
        fullMark: 50,
        okScore,
        label: s.label,
        threeLevel: s.threeLevel,
        positive: s.positiveRaw,
        negative: s.negativeRaw,
        topTrait: col?.topLabel ?? '—',
        bottomTrait: col?.bottomLabel ?? '—',
      },
    ];
  });

  const peakEgogram = pickExtremeEgogramScale(report.egogram, 'max');
  const peakEgograms = pickTiedEgogramScales(report.egogram, 'max');
  const lowEgograms = pickTiedEgogramScales(report.egogram, 'min');
  const extremeIds = new Set([...peakEgograms, ...lowEgograms].map((scale) => scale.id));
  const offRangeNotes = report.egogram.flatMap((scale) => {
    if (extremeIds.has(scale.id)) return [];
    const text = buildOffRangeEgogramComment(scale, report.egogram);
    return text ? [{ id: scale.id, title: formatEgogramEnergyHeadline(scale), text }] : [];
  });
  const okLifeOverview = buildOkLifeOverviewBlock(
    report.lifePosition.kind,
    report.lifePosition.uAxis,
    report.lifePosition.iAxis,
  );
  const formLabel = resolveEgogramFormLabel(
    report.egogram,
    peakEgogram,
    report.pattern243.basicPattern,
  );

  const OK_BAR_U = '#6366f1';
  const OK_BAR_I = '#0d9488';
  const okById = Object.fromEntries(report.okgram.map((s) => [s.id, s]));
  const okBarData: OkBarRowExt[] = OK_BAR_DISPLAY_ORDER.map((id) => {
    const s = okById[id];
    return {
      name: id,
      score: s?.raw ?? 0,
      label: OK_LABELS[id],
      fill: id.startsWith('U') ? OK_BAR_U : OK_BAR_I,
      poleTag: OK_BAR_POLE_LABEL[id],
    };
  });

  const innerMindPairs = useMemo(
    () => buildInnerMindPairs(report.egogram, report.okgram),
    [report.egogram, report.okgram],
  );
  const plus243Sections = useMemo(
    () => buildPlus243InterpretationSections(report.pattern243Plus, report.egogram, chartGender),
    [report.pattern243Plus, report.egogram, chartGender],
  );
  const plus243SectionOrder = ['6'] as const;
  const plus243ScaleTabs = (
    [
      { id: EGO_OK_SCALE_ANALYSIS_TAB.CP, key: '1', scaleId: 'CP' as const, short: 'CP' },
      { id: EGO_OK_SCALE_ANALYSIS_TAB.NP, key: '2', scaleId: 'NP' as const, short: 'NP' },
      { id: EGO_OK_SCALE_ANALYSIS_TAB.A, key: '3', scaleId: 'A' as const, short: 'A' },
      { id: EGO_OK_SCALE_ANALYSIS_TAB.FC, key: '4', scaleId: 'FC' as const, short: 'FC' },
      { id: EGO_OK_SCALE_ANALYSIS_TAB.AC, key: '5', scaleId: 'AC' as const, short: 'AC' },
    ] as const
  ).map((tab) => ({
    ...tab,
    label: `${tab.scaleId} 자아 분석`,
  }));
  const reportTabs = useMemo((): CounselorReportTab[] => {
    const tabs: CounselorReportTab[] = [
      {
        id: 'cover',
        label: '종합 요약',
        short: '요약',
        description: '타당도~부정성 핵심 개요 · 미니 그래프',
        panel: (
          <div className="mx-auto flex w-full max-w-[753px] flex-col gap-3">
            <EgoOkReportTabPageHeader title="종합 요약" />
            <EgoOkReportExecutiveSummary
            report={report}
            clientInfo={clientInfo}
            displayGenderLine={displayGenderLine}
            chartGender={chartGender}
            localTestMode={localTestMode}
            testGender={testGender}
            onTestGenderChange={onTestGenderChange}
            peakEgograms={peakEgograms}
            lowEgograms={lowEgograms}
            formLabel={formLabel}
            okBarData={okBarData}
            okLifeHeading={okLifeOverview.heading}
            okLifeBullets={okLifeOverview.bullets}
            innerMindPairs={innerMindPairs}
          />
          </div>
        ),
      },
      {
        id: 'deck-20',
        label: '20장 리포트',
        short: '20장',
        description: '결과 10 · 보고 10 · 4막 · 수검자/상담사',
        panel: (
          <div className="mx-auto flex w-full max-w-[753px] flex-col gap-3">
            <EgoOkReportTabPageHeader title="20장 리포트" />
            <EgoOkReportTwentyDeck report={report} clientName={clientInfo?.name} />
          </div>
        ),
      },
      {
        id: 'validity',
        label: '타당도',
        short: '타당도',
        panel: report.validity ? (
          <div className="mx-auto flex w-full max-w-[753px] flex-col gap-3">
            <EgoOkReportTabPageHeader title="타당도" />
            <EgoOkValiditySection validity={report.validity} embedded />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[753px]">
            <EgoOkReportTabPageHeader title="타당도" />
            <p className="mt-3 text-sm text-slate-400">타당도 프로파일 없음</p>
          </div>
        ),
      },
      {
        id: 'ktaa',
        label: '종합 결과 그래프',
        short: 'KTAA',
        description: '이고·오케이 전체 결과 그래프',
        panel: (
          <article className="mx-auto flex w-full max-w-[753px] flex-col gap-3">
            <EgoOkReportTabPageHeader title="종합 결과 그래프" />
            <ReportInsightBlock tone="indigo" compact className="!bg-transparent !p-0 !shadow-none !ring-0">
              <EgoOkKtaaCompositeChart
                columns={report.compositeChart}
                gender={chartGender}
                tone="dark"
                showHeader={false}
                pattern243Plus={report.pattern243Plus}
                pattern243Code={pattern243ThreeLevelCode(report.egogram)}
              />
            </ReportInsightBlock>
          </article>
        ),
      },
      {
        id: 'plus243',
        label: '종합 해석',
        short: '종합',
        description: LABEL_PLUS243_PATTERN_EVAL,
        panel: (
          <div className="mx-auto w-full max-w-[753px]">
            <InterpretationArticles
              sectionOrder={plus243SectionOrder}
              sections={plus243Sections.sections}
              sectionLabels={plus243Sections.sectionLabels}
              egogram={report.egogram}
              pattern243Plus={report.pattern243Plus}
              basicPattern={report.pattern243?.basicPattern ?? ''}
            />
          </div>
        ),
      },
      ...plus243ScaleTabs.map((tab, index) => ({
        id: tab.id,
        label: tab.label,
        short: tab.short,
        description: `${tab.short} 243+ 해석과 이고그램 특징`,
        panel: (
          <SectionCard compact pageTitle={tab.label}>
            <div className="mx-auto w-full max-w-[753px] space-y-2">
              <ReportInsightBlock tone="indigo" compact className="!p-2.5">
                <InterpretationArticles
                  sectionOrder={[tab.key]}
                  sections={plus243Sections.sections}
                  sectionLabels={plus243Sections.sectionLabels}
                  egogram={report.egogram}
                  pattern243Plus={report.pattern243Plus}
                  layout="scale-blocks"
                  compact
                />
              </ReportInsightBlock>
              <EgoOkScalePoster index={index} scaleId={tab.scaleId} report={report} compact />
            </div>
          </SectionCard>
        ),
      })),
      {
        id: 'polarity',
        label: '부정성 분석',
        short: '부정성',
        description: '긍정·부정 % · 자아별 주의·대책',
        panel: (
          <SectionCard compact pageTitle="부정성 분석">
            <EgoOkEgogramPolarityPanel egogram={report.egogram} compactTab />
          </SectionCard>
        ),
      },
      {
        id: 'inner',
        label: '속마음 분석',
        short: '속마음',
        description: '겉(이고)·속(오케이) 차이 · 쌍별 상담 포인트',
        panel: (
          <SectionCard compact pageTitle="속마음 분석">
            <EgoOkInnerMindPanel pairs={innerMindPairs} compactTab />
          </SectionCard>
        ),
      },
      {
        id: 'scale-90',
        label: '이고그램 특징',
        short: '이고',
        description: '이고그램·오케이그램 점수와 해석 요약',
        panel: (
          <SectionCard
            compact
            pageTitle="이고그램 특징"
            subtitle={`243패턴·${LABEL_PLUS243_PATTERN}과 긍·부 비교. 자아별 블록은 4~8 분석 탭 하단에 있습니다.`}
          >
            <EgoOkReportScaleBreakdownSection report={report} embedded />
          </SectionCard>
        ),
      },
      {
        id: 'trait-overview',
        label: '전체적인 성격특성',
        short: '성격',
        description: '243 패턴 · 에너지 · CST 2차원 참고',
        panel: (
          <SectionCard
            compact
            pageTitle="전체적인 성격특성"
            subtitle="이고·오케이·243+를 통합한 성격 윤곽과 척도별 요약"
          >
            <EgoOkReportTraitOverviewSection
              report={report}
              peakEgograms={peakEgograms}
              lowEgograms={lowEgograms}
              formLabel={formLabel}
            />
          </SectionCard>
        ),
      },
      {
        id: 'self-help',
        label: '자율치료 및 대책',
        short: '대책',
        description: '상담사 개입 · 내담자 자율 실천 (9단계 기준)',
        panel: (
          <SectionCard
            compact
            pageTitle="자율치료 및 대책"
            subtitle="243+플러스 9단계 · 상담사용 (자율치료는 설명·과제로 전달)"
          >
            <EgoOkSelfHelpTherapyPanel egogram={report.egogram} />
          </SectionCard>
        ),
      },
      {
        id: 'ok-life',
        label: '오케이그램 · 인생태도',
        short: '오케이',
        panel: (
          <SectionCard
            compact
            pageTitle="오케이그램 · 인생태도"
            subtitle={
              <span>
                인생태도: <strong className="text-indigo-200">{report.lifePosition.kind}</strong> —{' '}
                {report.lifePosition.summary}
              </span>
            }
          >
            <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
              <ReportInsightBlock tone="sky" title="오케이그램 · 인생태도 축">
                <OkGramLifePositionChart
                  rows={okBarData}
                  kind={report.lifePosition.kind}
                  uAxis={report.lifePosition.uAxis}
                  iAxis={report.lifePosition.iAxis}
                />
              </ReportInsightBlock>
              <ReportInsightBlock tone="indigo" title={okLifeOverview.heading}>
                <ul className="list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300">
                  {okLifeOverview.bullets.map((line) => (
                    <li key={line.slice(0, 24)}>{line}</li>
                  ))}
                </ul>
              </ReportInsightBlock>
            </div>
          </SectionCard>
        ),
      },
    ];
    return tabs.map((tab) => {
      const sectionNo = egoOkReportSectionNumber(tab.id);
      const menuLabel = egoOkReportTabMenuLabel(tab.id, tab.label);
      return {
        ...tab,
        sectionNo,
        sectionTitle:
          sectionNo != null ? formatEgoOkSectionTitle(sectionNo, menuLabel) : tab.label,
      };
    });
  }, [
    chartGender,
    clientInfo,
    displayGenderLine,
    formLabel,
    innerMindPairs,
    localTestMode,
    lowEgograms,
    offRangeNotes,
    peakEgograms,
    okBarData,
    okLifeOverview.bullets,
    okLifeOverview.heading,
    onTestGenderChange,
    peakEgogram,
    plus243Sections.sectionLabels,
    plus243Sections.sections,
    radarData,
    report,
    testGender,
  ]);

  return (
    <div className="mx-auto w-full max-w-[min(100%,112rem)] pb-4">
      <EgoOkCounselorReportTabShell tabs={reportTabs} defaultTabId="cover" fixedTopClass="top-[6.25rem]" />

      <p className="relative z-30 mt-2 text-center text-[10px] text-slate-600">
        기준: docs/internal-materials/ego-ok (items-99, norms 2020-04-01, patterns-243-reports)
        미포함
      </p>
    </div>
  );
}

'use client';

import { useState, type ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  buildPlus243CounselBrief,
  counselBriefPatternCard,
  counselEnergyExtremeLines,
  counselEnergyExtremeScaleGroups,
  counselRelativeLowEnergyLabel,
  type CounselBriefAction,
  type CounselScaleRow,
  type CounselTopic,
} from '@/lib/egoOkPlus243CounselBrief';
import { Plus243CounselTopicText, Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  PLUS243_RECOMMENDED_STAGE_MAX,
  PLUS243_RECOMMENDED_STAGE_MIN,
} from '@/lib/egogram243Plus';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { buildEgogramPolarityCounselTopics } from '@/lib/egoOkEgogramPolarity';
import { egoOkValidityJudgmentAccentClass } from '@/lib/egoOkValidityStatusStyle';
import { EGO_OK_REPORT_READABLE_BODY_COMPACT } from '@/components/tests/egoOk/egoOkReportReadable';

/** 타당도 탭 차트·판정과 동일 계열 (#34d399 · #facc15 · #ef4444) */
function meterCellClass(stage: number, index: number): string {
  if (index >= stage) return 'bg-white/10';
  if (stage <= 3) return 'bg-yellow-400';
  if (stage >= 7) return 'bg-red-400';
  return 'bg-emerald-400';
}

function actionClass(action: CounselBriefAction): string {
  if (action === 'raise-urgent' || action === 'lower-urgent') return egoOkValidityJudgmentAccentClass('invalid');
  if (action === 'raise' || action === 'lower') return egoOkValidityJudgmentAccentClass('caution');
  return egoOkValidityJudgmentAccentClass('normal');
}

function bandClass(bandLabel: string): string {
  if (bandLabel === '권장') return egoOkValidityJudgmentAccentClass('normal');
  if (bandLabel === '부족' || bandLabel === '매우 낮음') return egoOkValidityJudgmentAccentClass('caution');
  if (bandLabel === '과잉') return egoOkValidityJudgmentAccentClass('invalid');
  return 'text-slate-200';
}

function StageMeter({ stage }: { stage: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${stage}단계`}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={`h-3 w-1.5 rounded-sm ${meterCellClass(stage, index)}`} />
        ))}
      </span>
      <span
        className={`tabular-nums font-semibold ${egoOkValidityJudgmentAccentClass(
          stage <= 3 ? 'caution' : stage >= 7 ? 'invalid' : 'normal',
        )}`}
      >
        {stage}
      </span>
    </span>
  );
}

function tableCellPad(compact: boolean): string {
  return compact ? 'px-2 py-1' : 'px-3 py-2';
}

function ScaleTable({ rows, compact = false }: { rows: CounselScaleRow[]; compact?: boolean }) {
  const pad = tableCellPad(compact);
  const bodyLead = compact ? 'leading-snug' : 'leading-relaxed';
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className={pad}>자아</th>
            <th className={pad}>9단계</th>
            <th className={pad}>구간</th>
            <th className={pad}>이번 상담</th>
            <th className={pad}>쉽게 읽기</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className={`whitespace-nowrap ${pad} font-semibold text-slate-100`}>
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.name}</span>
              </td>
              <td className={pad}>
                <StageMeter stage={row.stage} />
              </td>
              <td className={`whitespace-nowrap ${pad} font-semibold ${bandClass(row.bandLabel)}`}>
                {row.bandLabel}
              </td>
              <td className={`whitespace-nowrap ${pad} font-semibold ${actionClass(row.action)}`}>
                <Plus243KeyText text={row.actionLabel} />
              </td>
              <td className={`${pad} ${bodyLead}`}>
                <Plus243KeyText text={row.focus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PairsTable({
  rows,
  compact = false,
}: {
  rows: ReturnType<typeof buildPlus243CounselBrief>['pairs'];
  compact?: boolean;
}) {
  const pad = tableCellPad(compact);
  const bodyLead = compact ? 'leading-snug' : 'leading-relaxed';
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className={pad}>관계</th>
            <th className={pad}>현재 단계</th>
            <th className={pad}>쉽게 읽기</th>
            <th className={pad}>상담</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className={`whitespace-nowrap ${pad} font-semibold text-slate-100`}>
                <Plus243KeyText text={row.title} />
              </td>
              <td className={`whitespace-nowrap ${pad} tabular-nums`}>
                <Plus243KeyText text={row.stages} />
              </td>
              <td className={`${pad} ${bodyLead}`}>
                <Plus243KeyText text={row.influence} />
              </td>
              <td className={`${pad} font-medium ${bodyLead}`}>
                <Plus243KeyText text={row.counsel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HeroSideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScaleGraphSideCard title={title} titleClassName="text-indigo-200/90">
      {children}
    </ScaleGraphSideCard>
  );
}

const ENERGY_TIE_META = '(같음)';

function recommendedBandMeta(): string {
  return `(권장구간 ${PLUS243_RECOMMENDED_STAGE_MIN}~${PLUS243_RECOMMENDED_STAGE_MAX}단계)`;
}

/** CP / A — 7단계 · 동일 단계면 뒤에 (같음) */
function formatEnergyCore(rows: CounselScaleRow[]): { text: string; tie: boolean } {
  if (!rows.length) return { text: '—', tie: false };
  const stage = rows[0]!.stage;
  const sameStage = rows.every((row) => row.stage === stage);
  if (rows.length > 1 && sameStage) {
    const ids = rows.map((row) => row.id).join(' / ');
    return { tie: true, text: `${ids} — ${stage}단계` };
  }
  if (rows.length === 1) {
    return { tie: false, text: `${rows[0]!.id} — ${stage}단계` };
  }
  return {
    tie: false,
    text: rows.map((row) => `${row.id} — ${row.stage}단계`).join(' · '),
  };
}

function peakEnergyParts(rows: CounselScaleRow[]): { core: string; meta: string } {
  const core = formatEnergyCore(rows);
  return {
    core: core.text,
    meta: core.tie ? ENERGY_TIE_META : '',
  };
}

function weakEnergyParts(rows: CounselScaleRow[]): { core: string; meta: string } {
  const core = formatEnergyCore(rows);
  const meta = [core.tie ? ENERGY_TIE_META : '', recommendedBandMeta()].filter(Boolean).join(' ');
  return { core: core.text, meta };
}

function EnergyLineMeta({ text }: { text: string }) {
  return <span className="font-normal text-slate-500">{text ? ` ${text}` : null}</span>;
}

function EnergyLineBlock({
  label,
  labelClass,
  core,
  meta,
}: {
  label: string;
  labelClass: string;
  core: string;
  meta: string;
}) {
  return (
    <p className="min-w-0 leading-snug">
      <span className={`font-semibold ${labelClass}`}>{label} </span>
      <Plus243KeyText text={core} />
      <EnergyLineMeta text={meta} />
    </p>
  );
}

function EnergyExtremeSideCard({ scales, compact = false }: { scales: CounselScaleRow[]; compact?: boolean }) {
  const groups = counselEnergyExtremeScaleGroups(scales);
  const { weak: flatWeakNote } = counselEnergyExtremeLines(scales);
  const lowLabels = counselRelativeLowEnergyLabel(
    groups.flatStage != null ? scales : groups.weaks,
  );

  if (groups.flatStage != null) {
    const note = flatWeakNote?.replace(/^[^:]+:\s*/, '') ?? '';
    return (
      <HeroSideCard title={lowLabels.cardTitle}>
        <p className={compact ? BRIEF_COMPACT_BODY : 'text-slate-200'}>
          <span className="font-semibold text-emerald-300">5자아 </span>
          <Plus243KeyText text={`${groups.flatStage}단계`} />
          <EnergyLineMeta text={recommendedBandMeta()} />
          {note ? (
            <>
              <span className="text-slate-500"> · </span>
              <span className="text-slate-300">
                <Plus243KeyText text={note} />
              </span>
            </>
          ) : null}
        </p>
      </HeroSideCard>
    );
  }

  const peak = peakEnergyParts(groups.peaks);
  const weak = weakEnergyParts(groups.weaks);

  return (
    <HeroSideCard title={lowLabels.cardTitle}>
      <div className={`flex flex-col ${compact ? 'gap-1' : 'gap-2'}`}>
        <EnergyLineBlock label="주력" labelClass="text-emerald-300" core={peak.core} meta={peak.meta} />
        <EnergyLineBlock
          label={lowLabels.lineLabel}
          labelClass="text-sky-300"
          core={weak.core}
          meta={weak.meta}
        />
      </div>
    </HeroSideCard>
  );
}

function ChartHeroSummaryColumn({
  patternCard,
  scales,
  compact = false,
}: {
  patternCard: ReturnType<typeof counselBriefPatternCard>;
  scales: CounselScaleRow[];
  compact?: boolean;
}) {
  return (
    <div className={`flex min-w-0 w-full flex-1 flex-col ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
      <HeroSideCard title="이 검사의 윤곽">
        <p className={compact ? BRIEF_COMPACT_BODY : undefined}>
          <Plus243KeyText text={patternCard.situation} />
        </p>
        <p
          className={`border-t border-white/10 text-slate-200 ${compact ? 'mt-1.5 pt-1.5' : 'mt-2 pt-2'} ${compact ? BRIEF_COMPACT_BODY : ''}`}
        >
          <span className="text-[11px] font-semibold tracking-wide text-indigo-200/90">상담 방향</span>
          <span className="mt-1 block">
            <Plus243KeyText text={patternCard.counselFocus} />
          </span>
        </p>
      </HeroSideCard>
      <EnergyExtremeSideCard compact={compact} scales={scales} />
    </div>
  );
}

function counselTopicIsPriority(topic: CounselTopic): boolean {
  const hay = `${topic.label} ${topic.title} ${topic.evidence}`;
  return /매우 낮음|과잉/.test(hay);
}

/** 제목에서 「한 단계 내리기」「의 균형」 등 행동 접미사를 떼어 윗줄 헤드라인만 남김 */
function counselTopicHeadline(title: string): string {
  return (
    title
      .replace(/\s+한 단계 내리기$/, '')
      .replace(/\s+한 단계 올리기$/, '')
      .replace(/\s+먼저 키우기$/, '')
      .replace(/\s+한 단계씩 키우기$/, '')
      .replace(/의 균형$/, '')
      .replace(/로 조율하기$/, '')
      .trim() || title
  );
}

function CounselTopicOrdinalLegend({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-slate-400 ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
      aria-label="주제 번호 배경색 안내"
    >
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-3.5 w-3.5 shrink-0 rounded-sm bg-rose-500/20 ring-1 ring-rose-400/35 sm:h-4 sm:w-4"
          aria-hidden
        />
        주의
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-3.5 w-3.5 shrink-0 rounded-sm bg-white/10 ring-1 ring-white/15 sm:h-4 sm:w-4"
          aria-hidden
        />
        일반
      </span>
    </div>
  );
}

function CounselPointSectionToggle({ allExpanded }: { allExpanded: boolean }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-blue-800/55 bg-blue-950/50 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-blue-100">
      상담포인트
      <span className="text-[11px] leading-none text-rose-400" aria-hidden>
        {allExpanded ? '▲' : '▼'}
      </span>
    </span>
  );
}

function CounselPointLeadBadge() {
  return (
    <span className="mr-1 inline-flex shrink-0 items-center gap-0.5 rounded-md border border-indigo-400/35 bg-indigo-500/10 px-1.5 py-px text-[11px] font-semibold tracking-wide text-indigo-200">
      상담포인트
      <span className="text-[11px] leading-none text-rose-400" aria-hidden>
        →
      </span>
    </span>
  );
}

function TopicCard({
  topic,
  index,
  expanded,
  interactive,
  onHoverTopic,
  onHoverTopicEnd,
  onClickTopic,
  priority: priorityOverride,
  compact = false,
}: {
  topic: CounselTopic;
  index: number;
  expanded: boolean;
  interactive: boolean;
  onHoverTopic: () => void;
  onHoverTopicEnd: () => void;
  onClickTopic: () => void;
  priority?: boolean;
  compact?: boolean;
}) {
  const priority = priorityOverride ?? counselTopicIsPriority(topic);
  const badgeTone = priority ? 'priority' : 'neutral';
  const rowClass = priority ? 'bg-rose-950/15' : '';
  const hasCounsel = Boolean(topic.counsel?.trim());
  const canInteract = interactive && hasCounsel;
  const headline = counselTopicHeadline(topic.title);
  const evidenceLine = topic.evidence?.trim() ?? '';

  return (
    <li
      className={`border-t border-white/10 first:border-t-0 ${rowClass} ${
        canInteract ? 'cursor-pointer hover:bg-white/[0.04]' : ''
      } ${expanded ? 'bg-white/[0.06]' : ''}`}
      onMouseEnter={() => canInteract && onHoverTopic()}
      onMouseLeave={() => canInteract && onHoverTopicEnd()}
      onClick={() => canInteract && onClickTopic()}
      onKeyDown={(event) => {
        if (!canInteract) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClickTopic();
        }
      }}
      role={canInteract ? 'button' : undefined}
      tabIndex={canInteract ? 0 : undefined}
      aria-expanded={canInteract ? expanded : undefined}
    >
      <div
        className={`flex items-start ${compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 sm:gap-3 sm:px-4'}`}
      >
        <EgoOkScaleOrdinalBadge n={index + 1} tone={badgeTone} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={`font-semibold text-slate-100 ${compact ? 'text-sm leading-snug' : 'text-sm sm:text-base'}`}
            >
              <Plus243CounselTopicText variant="title" text={headline} />
            </span>
            {topic.label ? (
              <span
                className={`font-medium tracking-wide text-violet-300/90 ${compact ? 'text-xs leading-snug' : 'text-xs sm:text-sm'}`}
              >
                <Plus243CounselTopicText variant="label" text={topic.label} />
              </span>
            ) : null}
          </div>
          {evidenceLine ? (
            <p
              className={`text-slate-200 ${compact ? 'mt-0.5 text-sm leading-snug' : 'mt-1 text-base leading-snug'} [word-break:keep-all] sm:leading-relaxed`}
            >
              <Plus243CounselTopicText variant="body" text={evidenceLine} />
            </p>
          ) : null}
          {expanded && hasCounsel ? (
            <div
              className={`border-t border-white/10 text-slate-200 ${compact ? 'mt-1.5 pt-1.5' : 'mt-2 pt-2'} text-sm leading-snug [word-break:keep-all] sm:leading-relaxed`}
            >
              <p className={BRIEF_COMPACT_BODY}>
                <CounselPointLeadBadge />
                <Plus243CounselTopicText variant="body" text={topic.counsel} />
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/** 9단계 표 본문과 동일 — 종합 해석 탭 압축용 */
const BRIEF_COMPACT_BODY = EGO_OK_REPORT_READABLE_BODY_COMPACT;
const BRIEF_TOPIC_INTRO = `${BRIEF_COMPACT_BODY} text-slate-200`;

export default function EgoOkPlus243CounselBriefPanel({
  egogram,
  chart,
  basicPattern = '',
  variant = 'full',
  counselAllExpanded: counselAllExpandedProp,
  onCounselAllExpandedChange,
}: {
  egogram: EgoOkScaleScore[];
  chart?: ReactNode;
  /** 43/44 기본 형태명 — 스타일 한줄 요약 가중치에 사용 */
  basicPattern?: string;
  /** 종합 해석 탭: 전 섹션 표시, 여백·글자 축소 */
  variant?: 'full' | 'compactSummary';
  /** 상담 포인트 전체 펼침 — 리포트 탭 전환 후에도 유지하려면 상위에서 제어 */
  counselAllExpanded?: boolean;
  onCounselAllExpandedChange?: (expanded: boolean) => void;
}) {
  const brief = buildPlus243CounselBrief(egogram, basicPattern);
  const polarityTopics = buildEgogramPolarityCounselTopics(egogram);
  const patternCard = counselBriefPatternCard(brief.scales, egogram, basicPattern);

  const compact = variant === 'compactSummary';
  const [allCounselExpandedInternal, setAllCounselExpandedInternal] = useState(false);
  const allCounselExpanded = onCounselAllExpandedChange
    ? (counselAllExpandedProp ?? false)
    : allCounselExpandedInternal;
  const [pinnedTopicKey, setPinnedTopicKey] = useState<string | null>(null);
  const [hoverTopicKey, setHoverTopicKey] = useState<string | null>(null);
  const expandedTopicKey = hoverTopicKey ?? pinnedTopicKey;
  const allTopics = [...brief.topics, ...polarityTopics];
  const hasAnyCounselTopic = allTopics.some((topic) => topic.counsel?.trim());

  const toggleAllCounselExpanded = () => {
    setPinnedTopicKey(null);
    setHoverTopicKey(null);
    const next = !allCounselExpanded;
    if (onCounselAllExpandedChange) onCounselAllExpandedChange(next);
    else setAllCounselExpandedInternal(next);
  };

  function isTopicCounselExpanded(topicKey: string, hasCounsel: boolean): boolean {
    if (!hasCounsel) return false;
    if (allCounselExpanded) return true;
    return expandedTopicKey === topicKey;
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      <ReportInsightBlock compact={compact} tone="indigo" className={compact ? '!p-2.5' : undefined}>
        <div
          className={`flex w-full flex-col items-stretch lg:flex-row lg:items-center ${compact ? 'gap-2 lg:gap-3' : 'gap-4 lg:gap-4'}`}
        >
          {chart ? (
            <div className="mx-auto w-full max-w-[16.75rem] shrink-0 lg:mx-0">{chart}</div>
          ) : null}
          <ChartHeroSummaryColumn compact={compact} patternCard={patternCard} scales={brief.scales} />
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        compact={compact}
        tone="sky"
        className={compact ? '!p-2.5' : undefined}
        title={
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="text-base font-bold tracking-tight sm:text-lg">상담에 꼭 필요한 주제</span>
            <CounselTopicOrdinalLegend compact={compact} />
          </div>
        }
      >
        <div
          className={`flex items-start justify-between gap-3 ${compact ? 'mb-2' : 'mb-3'}`}
        >
          <p className={`min-w-0 flex-1 ${BRIEF_TOPIC_INTRO}`}>
            검사 결과를 바탕으로, 이번 상담에서 우선 다룰 주제와 대화 내용을 정리했습니다.
          </p>
          {hasAnyCounselTopic ? (
            <button
              type="button"
              className="shrink-0 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
              aria-expanded={allCounselExpanded}
              aria-label={allCounselExpanded ? '모든 상담 포인트 닫기' : '모든 상담 포인트 열기'}
              onClick={toggleAllCounselExpanded}
            >
              <CounselPointSectionToggle allExpanded={allCounselExpanded} />
            </button>
          ) : null}
        </div>
        <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {brief.topics.map((topic, index) => {
            const topicKey = `stage-${topic.title}-${topic.label}`;
            const hasCounsel = Boolean(topic.counsel?.trim());
            return (
              <TopicCard
                key={topicKey}
                topic={topic}
                index={index}
                expanded={isTopicCounselExpanded(topicKey, hasCounsel)}
                interactive={!allCounselExpanded}
                onHoverTopic={() => setHoverTopicKey(topicKey)}
                onHoverTopicEnd={() => setHoverTopicKey(null)}
                onClickTopic={() => {
                  setPinnedTopicKey((prev) => (prev === topicKey ? null : topicKey));
                  setHoverTopicKey(null);
                }}
                compact={compact}
              />
            );
          })}
          {polarityTopics.map((topic, index) => {
            const topicKey = `polarity-${topic.label}-${topic.title}`;
            const hasCounsel = Boolean(topic.counsel?.trim());
            return (
              <TopicCard
                key={topicKey}
                topic={topic}
                index={brief.topics.length + index}
                expanded={isTopicCounselExpanded(topicKey, hasCounsel)}
                interactive={!allCounselExpanded}
                onHoverTopic={() => setHoverTopicKey(topicKey)}
                onHoverTopicEnd={() => setHoverTopicKey(null)}
                onClickTopic={() => {
                  setPinnedTopicKey((prev) => (prev === topicKey ? null : topicKey));
                  setHoverTopicKey(null);
                }}
                priority={topic.priority}
                compact={compact}
              />
            );
          })}
        </ol>
      </ReportInsightBlock>

      <ReportInsightBlock
        compact={compact}
        tone="emerald"
        className={compact ? '!p-2.5' : undefined}
        title={<span className="text-base font-bold tracking-tight sm:text-lg">9단계 위치</span>}
      >
        <ScaleTable rows={brief.scales} compact={compact} />
      </ReportInsightBlock>

      <ReportInsightBlock
        compact={compact}
        tone="indigo"
        className={compact ? '!p-2.5' : undefined}
        title={<span className="text-base font-bold tracking-tight sm:text-lg">자아 사이 영향</span>}
      >
        <PairsTable rows={brief.pairs} compact={compact} />
      </ReportInsightBlock>
    </div>
  );
}

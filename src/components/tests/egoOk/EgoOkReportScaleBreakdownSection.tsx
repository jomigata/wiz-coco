'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown, type PersonalityScaleBreakdownRow } from '@/lib/egoOkPersonalityScaleBreakdown';
import { Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  plus243StageDigitColor,
  EGO_SCALE_PATTERN_ORDER,
  type Pattern243Plus,
  type Plus243Letter,
  type Plus243ScaleEntry,
} from '@/lib/egogram243Plus';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  LINKAGE_SCALE_CHIP_COLOR as LINKAGE_PEER_SCALE_COLOR,
  LinkageImpactRichText,
  LinkageImpactStageLead,
} from '@/components/tests/egoOk/egoOkLinkageImpactLead';
import { splitLinkageImpactLead } from '@/lib/egoOkLinkageImpactLead';
import { PolarityShareRich, renderTextWithPolarityShares } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import EgoOkReportScrollRegion from '@/components/tests/egoOk/EgoOkReportScrollRegion';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindPairs,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import { EgoOkScaleCounselPointMetrics } from '@/components/tests/egoOk/EgoOkScaleCounselPointMetrics';
import { ScaleSelfHelpTherapyPosterBody } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import {
  buildEgoScaleOverviewContent,
  linkageCounselOrderMarker,
  buildOkPairTraitBullets,
  egoPolaritySharePercents,
  type EgogramLinkageCounselItem,
  type EgogramLinkageCounselOrderStep,
  type EgogramLinkageRow,
} from '@/lib/egoOkScaleTraitNarrative';
import {
  egoOkReportSectionNumber,
  egoOkScaleSummaryPosterElementId,
  egoOkScaleSummaryTitleElementId,
  EGO_OK_SCALE_ANALYSIS_TAB,
  formatEgoOkSectionTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EGO_OK_REPORT_READABLE_LEADING_COMPACT,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { egoOkReportAccentEgogramToken } from '@/components/tests/egoOk/egoOkReportTextAccent';
import { renderReportTextWithAccentCap } from '@/components/tests/egoOk/egoOkReportAccentRender';

const BAR_OK_POS = '#fdba74';
const BAR_OK_NEG = '#f87171';

const PATTERN_LETTER_CLASS: Record<Plus243Letter, string> = {
  A: 'text-pink-400',
  B: 'text-emerald-400',
  C: 'text-sky-400',
};
function pctOf(raw: number, max: number): number {
  return Math.min(100, Math.max(0, (raw / max) * 100));
}

function pctLabel(pct: number): string {
  const rounded = Math.round(pct * 10) / 10;
  return `${rounded}%`.replace(/\.0%$/, '%');
}

function ScaleTraitsPatternHero({ report }: { report: EgoOkReport }) {
  const { patternCode, pattern243Plus } = report;
  return (
    <ReportInsightBlock
      tone="indigo"
      title={<span className="text-base font-bold tracking-tight sm:text-lg">243+ 종합 유형</span>}
    >
      <Pattern243PlusLead plus={pattern243Plus} patternCode={patternCode} theme="dark" exponentSize="lg" />
    </ReportInsightBlock>
  );
}

function VerticalComparePair({
  leftLabel,
  leftRaw,
  rightLabel,
  rightRaw,
  max,
  leftColor,
  rightColor,
}: {
  leftLabel: string;
  leftRaw: number;
  rightLabel: string;
  rightRaw: number;
  max: number;
  leftColor: string;
  rightColor: string;
}) {
  const leftPct = pctOf(leftRaw, max);
  const rightPct = pctOf(rightRaw, max);
  const chartH = 'h-[6.5rem]';

  return (
    <div className="rounded-xl border border-white/10 bg-black/15 px-4 py-4">
      <div className="flex items-end justify-center gap-8 sm:gap-12">
        {(
          [
            { label: leftLabel, pct: leftPct, color: leftColor },
            { label: rightLabel, pct: rightPct, color: rightColor },
          ] as const
        ).map((col) => (
          <div key={col.label} className="flex flex-col items-center gap-2">
            <span className="rounded-full bg-orange-500/20 px-3 py-0.5 text-sm font-bold tabular-nums text-orange-200 ring-1 ring-orange-400/30">
              {pctLabel(col.pct)}
            </span>
            <div className={`flex ${chartH} w-11 items-end rounded-lg bg-white/[0.08] sm:w-12`}>
              <div
                className="w-full rounded-lg transition-[height] duration-300"
                style={{ height: `${col.pct}%`, background: col.color }}
              />
            </div>
            <span className="text-center text-sm font-semibold text-slate-300">{col.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const LINKAGE_PEER_ID_COLOR = '#8ec5ff';
const LINKAGE_PEER_PAREN_COLOR = '#e8bc55';
const LINKAGE_SELF_ID_COLOR = '#c4b5fd';
const LINKAGE_SELF_PAREN_COLOR = '#6ecf9a';

function LinkageStageLabel({
  id,
  stage,
  role,
}: {
  id: EgoScaleId;
  stage: number;
  role: 'peer' | 'self';
}) {
  const idColor = role === 'peer' ? LINKAGE_PEER_ID_COLOR : LINKAGE_SELF_ID_COLOR;
  const parenColor = role === 'peer' ? LINKAGE_PEER_PAREN_COLOR : LINKAGE_SELF_PAREN_COLOR;
  return (
    <span className="inline-block whitespace-nowrap">
      <span style={{ color: idColor }}>{id}</span>
      <span className="font-bold tabular-nums" style={{ color: parenColor }}>
        ({stage}단계)
      </span>
    </span>
  );
}

/** 1~9단계를 아래부터 채운 작은 막대. 한 칸이 한 단계라 높이 차이가 보이게 한다. */
function LinkageStageMeter({ stage }: { stage: number }) {
  const fill = plus243StageDigitColor(Math.min(9, Math.max(1, stage)) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9);
  return (
    <span className="flex w-5 flex-col-reverse gap-0.5" aria-hidden>
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          className="block h-1.5 w-full rounded-[2px]"
          style={{ background: index < stage ? fill : 'rgba(255,255,255,0.16)' }}
        />
      ))}
    </span>
  );
}

function LinkageStageWithMeter({
  id,
  stage,
  role,
}: {
  id: EgoScaleId;
  stage: number;
  role: 'peer' | 'self';
}) {
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <LinkageStageLabel id={id} stage={stage} role={role} />
      <LinkageStageMeter stage={stage} />
    </span>
  );
}

const LINKAGE_STAGE_GREEN = '#4ade80';

/** 연계 설명에서 주의·관심에 해당하는 표현만 빨간색으로 표시 (긴 구문 우선) */
const LINKAGE_ATTENTION_PHRASES = [
  '과하게 챙기고 거절하지 못하는',
  '협조가 약하고 불안으로 새는',
  '약하고 불안으로 새는',
  '표현이 닫히고 위축되는',
  '위축·표현 폐쇄',
  '닫히고 위축되는',
  '규칙과 책임이 느슨한',
  '냉정하거나 돌봄이 부족한',
  '판단이 즉흥적이고 일관성이 부족한',
  '비판과 통제가 나타나고',
  '비판과 통제가 더 또렷하고',
  '비판과 통제가 경직되고',
  '과보호와 과잉 개입',
  '과보호가 크고',
  '거절하지 못한 채',
  '충동과 자기중심',
  '충동과 무책임',
  '죄책과 자기속박',
  '죄책과 과한 순응',
  '영향을 더 받기 쉽습니다',
  '영향을 받기 쉽습니다',
  '영향도 받기 쉽습니다',
  '영향을 주려 합니다',
  '영향을 주려 하지만',
  '영향을 주려고',
  '영향을 받아',
  '부정적인 특성',
  '부정적인 쪽',
  '과해질 수 있습니다',
  '스며들 수 있습니다',
  '옮겨갈 수 있습니다',
  '바뀌어 있습니다',
  '위축된 상태',
  '위축되어',
  '위축되는',
  '위축',
] as const;

const LINKAGE_ATTENTION_TOKEN = new RegExp(
  `(${LINKAGE_ATTENTION_PHRASES.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'g',
);

const LINKAGE_ATTENTION_SET = new Set<string>(LINKAGE_ATTENTION_PHRASES);

function LinkageBodyText({ text, caution }: { text: string; caution?: boolean }) {
  if (!caution) return <RichEgogramText text={text} />;
  const parts = text.split(LINKAGE_ATTENTION_TOKEN);
  return (
    <>
      {parts.map((part, index) =>
        LINKAGE_ATTENTION_SET.has(part) ? (
          <span key={`${index}-${part}`} className="font-semibold text-red-400">
            {part}
          </span>
        ) : (
          <RichEgogramText key={`${index}-${part}`} text={part} />
        ),
      )}
    </>
  );
}

function LinkageStageTint({
  text,
  lead,
  caution,
}: {
  text: string;
  lead?: boolean;
  caution?: boolean;
}) {
  const parts = text.split(/(\d+단계)/);
  return (
    <span className={lead ? 'font-semibold text-sky-200' : undefined}>
      {parts.map((part, index) =>
        /^\d+단계$/.test(part) ? (
          <span key={`${index}-${part}`} className="font-bold" style={{ color: LINKAGE_STAGE_GREEN }}>
            {part}
          </span>
        ) : lead ? (
          <span key={`${index}-${part}`}>{part}</span>
        ) : (
          <LinkageBodyText key={`${index}-${part}`} text={part} caution={caution} />
        ),
      )}
    </span>
  );
}

/** 「만약에 CP가 6단계로 높아지면,」처럼 앞 절만 살짝 드러내고, 단계는 녹색으로 눈에 띄게 한다.
 *  주의·관심 문장에서는 해당 단어와 ①·② 원숫자를 빨간색으로 표시한다. */
function LinkageShiftSentence({ text, caution }: { text: string; caution?: boolean }) {
  const markerMatch = text.match(/^([①②③④⑤⑥⑦⑧⑨⑩])\s*/);
  const marker = markerMatch?.[1] ?? '';
  const body = marker ? text.slice(markerMatch![0].length) : text;
  const cut = body.indexOf(', ');
  const bodyNodes =
    cut > 0 && cut <= 36 ? (
      <>
        <LinkageStageTint text={body.slice(0, cut + 1)} lead />{' '}
        <LinkageStageTint text={body.slice(cut + 2)} caution={caution} />
      </>
    ) : (
      <LinkageStageTint text={body} caution={caution} />
    );
  return (
    <>
      {marker ? (
        <span className={caution ? 'font-semibold text-red-400' : undefined}>{marker} </span>
      ) : null}
      {bodyNodes}
    </>
  );
}

/** 연계 타이틀 아래 안내 — 본문보다 한 단계 작은 글자 + 핵심 단어 색 */
function LinkageSectionLead() {
  const parts: Array<{ text: string; className?: string }> = [
    { text: '(각 ' },
    { text: '이고(자아)', className: 'font-semibold text-sky-300' },
    { text: '의 ' },
    { text: '에너지', className: 'font-semibold text-amber-300' },
    { text: '는 ' },
    { text: '한가지 일에 집중', className: 'font-semibold text-emerald-300' },
    { text: '하거나 ' },
    { text: '멍한 상태', className: 'font-semibold text-violet-300' },
    { text: '가 유지될때는 ' },
    { text: '일시적으로', className: 'font-semibold text-orange-300' },
    { text: ' ' },
    { text: '에너지의 크기', className: 'font-semibold text-amber-300' },
    { text: '에 ' },
    { text: '변화', className: 'font-semibold text-rose-300' },
    { text: '가 있을 수 있습니다.)' },
  ];
  return (
    <p className="mb-4 ml-5 text-xs leading-relaxed text-slate-400 sm:mb-5 sm:ml-6 sm:text-sm">
      {parts.map((part, index) => (
        <span key={`${index}-${part.text}`} className={part.className}>
          {part.text}
        </span>
      ))}
    </p>
  );
}

function EgogramLinkageTable({
  selfId,
  rows,
}: {
  selfId: EgoScaleId;
  rows: EgogramLinkageRow[];
}) {
  if (rows.length === 0) {
    return <p className="mt-1.5 text-sm leading-relaxed text-slate-400 sm:text-base">이고그램 연계를 표시할 데이터가 없습니다.</p>;
  }
  const selfStage = rows[0]?.selfStage ?? 1;
  return (
    <EgoOkReportScrollRegion
      className="mt-3 rounded-xl border border-white/10 bg-black/15"
      scrollClassName="overflow-x-auto"
      axes="horizontal"
    >
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-sm leading-relaxed text-slate-200 sm:text-base">
        <colgroup>
          <col className="w-[6.5rem]" />
          <col className="w-[7.5rem]" />
          <col />
        </colgroup>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.peerId} className="border-b border-white/10 last:border-0">
              {index === 0 ? (
                <td
                  rowSpan={rows.length}
                  className="border-r border-white/10 bg-white/[0.03] px-2 py-2 text-center align-middle"
                >
                  <LinkageStageWithMeter id={selfId} stage={selfStage} role="self" />
                </td>
              ) : null}
              <td className="px-2 py-1.5 align-middle">
                <span className="inline-flex items-start gap-1.5">
                  <span className="pt-0.5 text-xs font-bold text-slate-400" aria-hidden>
                    +
                  </span>
                  <LinkageStageWithMeter id={row.peerId} stage={row.peerStage} role="peer" />
                </span>
              </td>
              <td className="px-3 py-2 align-top">
                <div className="space-y-2.5">
                  <div className="rounded-lg bg-white/[0.08] px-3 py-2.5 ring-1 ring-white/10">
                    <p className="text-sm font-semibold tracking-wide text-sky-300 sm:text-base">현재</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                      <LinkageBodyText text={row.now} caution={row.nowCaution} />
                    </p>
                  </div>
                  {row.ifSelfRises || row.ifSelfFalls ? (
                    <div
                      className={`grid gap-3 border-t border-white/10 pt-2 md:gap-4 ${
                        row.ifSelfRises && row.ifSelfFalls ? 'md:grid-cols-2' : ''
                      }`}
                    >
                      {row.ifSelfRises ? (
                        <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                          <LinkageShiftSentence text={row.ifSelfRises} caution={row.ifSelfRisesCaution} />
                        </p>
                      ) : null}
                      {row.ifSelfFalls ? (
                        <p
                          className={`text-sm leading-relaxed text-slate-200 sm:text-base ${
                            row.ifSelfRises ? 'md:border-l md:border-white/10 md:pl-4' : ''
                          }`}
                        >
                          <LinkageShiftSentence text={row.ifSelfFalls} caution={row.ifSelfFallsCaution} />
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </EgoOkReportScrollRegion>
  );
}

/** 연계 이고그램·요약·CP~AC 분석 본문 공통 글자 크기 */
export const SCALE_COPY_TEXT = 'text-sm leading-relaxed sm:text-base';

/** 종합 해석·4~10 탭 압축 본문 */
export const SCALE_COPY_TEXT_COMPACT = `text-sm ${EGO_OK_REPORT_READABLE_LEADING_COMPACT}`;

/** 그래프 우측 카드·종합/부정성 탭 — 작은 라벨 + 본문 (HeroSideCard·자아별 부정성과 동일) */
export const SCALE_SIDE_CARD_LABEL = 'text-[11px] font-semibold tracking-wide';
export const SCALE_SIDE_CARD_BODY = EGO_OK_REPORT_READABLE_BODY;

/** 요약 포스터 블록 제목 (특성·상담 포인트 등) */
export const SCALE_BLOCK_TITLE = 'text-sm font-semibold leading-snug sm:text-base';

/** 종합 해석(3번)·4~8 탭 압축 */
export const SCALE_BLOCK_TITLE_COMPACT = 'text-sm font-semibold leading-snug';

/** 요약 포스터 본문 줄 */
export const SCALE_BLOCK_BODY = EGO_OK_REPORT_READABLE_BODY;

export const SCALE_BLOCK_BODY_COMPACT = EGO_OK_REPORT_READABLE_BODY_COMPACT;

/** @deprecated 그래프 우측은 SCALE_SIDE_CARD_LABEL 사용 */
export const SCALE_SUBSECTION_TITLE = `font-semibold ${SCALE_COPY_TEXT} text-slate-300`;

/** 자아별 목록 번호 (부정성 분석·CP~AC 탭 공통) */
export function EgoOkScaleOrdinalBadge({
  n,
  tone = 'neutral',
  compact = false,
}: {
  n: number;
  tone?: 'neutral' | 'caution' | 'priority';
  compact?: boolean;
}) {
  const numberClass =
    tone === 'priority'
      ? 'bg-rose-500/20 text-rose-50 ring-rose-400/35'
      : tone === 'caution'
        ? 'bg-amber-500/15 text-amber-50 ring-amber-400/30'
        : 'bg-white/10 text-slate-100 ring-white/15';
  const sizeClass = compact ? 'h-6 w-6 text-xs' : 'h-7 w-7 text-sm';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-bold ring-1 ${sizeClass} ${numberClass}`}
      aria-label={`${n}번`}
    >
      {n}
    </span>
  );
}

export function ScaleGraphSideCard({
  title,
  titleClassName = 'text-indigo-200/90',
  underTitle,
  children,
  compact = false,
}: {
  title: ReactNode;
  titleClassName?: string;
  underTitle?: ReactNode;
  children: ReactNode;
  compact?: boolean;
}) {
  const pad = compact ? 'px-2.5 py-2' : 'px-3 py-3 sm:px-4 sm:py-3.5';
  const bodyClass = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : SCALE_SIDE_CARD_BODY;
  return (
    <div className={`w-full rounded-lg border border-white/15 bg-slate-950/45 ${pad}`}>
      <p className={`${SCALE_SIDE_CARD_LABEL} ${titleClassName}`}>{title}</p>
      {underTitle ? <div className={compact ? 'mt-1' : 'mt-1.5'}>{underTitle}</div> : null}
      <div className={`text-slate-200 ${compact ? 'mt-1' : 'mt-2'} ${bodyClass}`}>{children}</div>
    </div>
  );
}

function PosterSectionTitle({ no, ko }: { no: string; ko: string }) {
  return (
    <p className={`mb-2 font-semibold text-slate-100 ${SCALE_COPY_TEXT}`}>
      <span className="mr-2 tabular-nums text-sky-300">{no}</span>
      {ko}
    </p>
  );
}

const SCALE_NOTE_TONE = {
  positive: 'text-emerald-200/90',
  negative: 'text-rose-200/90',
  general: 'text-slate-300',
} as const;

function ScaleNoteBlock({
  title,
  tone = 'general',
  embedded = false,
  compact = false,
  flushInner = false,
  children,
}: {
  title: string;
  tone?: keyof typeof SCALE_NOTE_TONE;
  /** 번호 목록 안 — 바깥 카드 테두리 생략 */
  embedded?: boolean;
  compact?: boolean;
  /** 연계·자율치료 등 — 안쪽 회색 테두리 박스 없이 여백만 */
  flushInner?: boolean;
  children: ReactNode;
}) {
  const titleClass = compact ? SCALE_BLOCK_TITLE_COMPACT : SCALE_BLOCK_TITLE;
  const bodyClass = compact ? SCALE_BLOCK_BODY_COMPACT : SCALE_BLOCK_BODY;
  const shell = embedded
    ? 'min-w-0'
    : compact
      ? 'min-w-0 rounded-xl border border-white/20 bg-slate-950/35 px-2.5 py-2'
      : 'min-w-0 rounded-xl border border-white/20 bg-slate-950/35 px-3 py-2.5';
  const embeddedBodyClass = flushInner
    ? compact
      ? `mt-2 space-y-2.5 ${bodyClass}`
      : `mt-2.5 space-y-3 ${bodyClass}`
    : compact
      ? `mt-2 space-y-2 rounded-lg border border-white/10 bg-black/20 px-2.5 py-2.5 ${bodyClass}`
      : `mt-2.5 space-y-2.5 rounded-lg border border-white/10 bg-black/20 px-3 py-3 ${bodyClass}`;
  return (
    <section className={shell}>
      <h4 className={`${titleClass} ${SCALE_NOTE_TONE[tone]}`}>
        <RichEgogramText text={title} />
      </h4>
      <div className={embedded ? embeddedBodyClass : `mt-2 space-y-2.5 ${bodyClass}`}>{children}</div>
    </section>
  );
}

function ScaleNoteLine({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const bodyClass = compact ? SCALE_BLOCK_BODY_COMPACT : SCALE_BLOCK_BODY;
  return (
    <div className={`flex gap-1.5 text-slate-200 ${bodyClass}`}>
      <span
        aria-hidden
        className={`h-1.5 w-1.5 shrink-0 rotate-45 bg-sky-200/80 ${compact ? 'mt-[0.35rem]' : 'mt-[0.55rem]'}`}
      />
      <span>{children}</span>
    </div>
  );
}

function orderLinkageCounselItemsByRecommended(
  items: readonly EgogramLinkageCounselItem[],
  recommendedOrder: readonly EgogramLinkageCounselOrderStep[],
): EgogramLinkageCounselItem[] {
  const rank = Object.fromEntries(recommendedOrder.map((step, index) => [step.peerId, index]));
  return [...items].sort((a, b) => (rank[a.peerId] ?? 999) - (rank[b.peerId] ?? 999));
}

function EgogramLinkageRecommendedOrder({
  steps,
  compact = false,
}: {
  steps: EgogramLinkageCounselOrderStep[];
  compact?: boolean;
}) {
  if (steps.length === 0) return null;
  return (
    <section
      className={`rounded-xl border border-amber-500/30 bg-amber-950/25 ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
    >
      <p
        className={
          compact
            ? 'text-xs font-normal leading-snug text-slate-300'
            : 'text-xs font-normal leading-relaxed text-slate-300 sm:text-sm'
        }
      >
        <span className="text-amber-200/90">추천 상담 순서</span>
        <span className="mx-2 text-slate-500" aria-hidden>
          |
        </span>
        {steps.map((step, index) => (
          <span key={step.peerId}>
            {index > 0 ? (
              <span className="mx-1.5 text-sm font-bold text-amber-400 sm:text-base" aria-hidden>
                →
              </span>
            ) : null}
            <span className="text-amber-300/95">{linkageCounselOrderMarker(index)}</span>
            <span className="ml-1">
              <LinkagePeerEmphasis peerId={step.peerId} />
            </span>
            <span className="text-slate-500"> · </span>
            <span className="text-slate-200">{step.shortTitle}</span>
          </span>
        ))}
      </p>
    </section>
  );
}

/** 연계 카드·추천 순서 공통 — 탭 자아(self)는 생략, 상대 peer만 강조 */
function LinkagePeerEmphasis({
  peerId,
  compact = false,
}: {
  peerId: EgoScaleId;
  compact?: boolean;
}) {
  return (
    <span
      className={compact ? 'text-sm font-bold tracking-wide' : 'text-sm font-bold tracking-wide sm:text-base'}
      style={{ color: LINKAGE_PEER_SCALE_COLOR[peerId] }}
    >
      {peerId}
    </span>
  );
}

function LinkagePeerPairTitle({
  peerId,
  orderIndex,
  compact = false,
}: {
  peerId: EgoScaleId;
  orderIndex: number;
  compact?: boolean;
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug">
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 ${compact ? 'text-[10px]' : 'text-[11px]'} font-semibold uppercase tracking-wide text-slate-400`}
      >
        연계
        <span className="tabular-nums text-amber-300/95" aria-hidden>
          {linkageCounselOrderMarker(orderIndex)}
        </span>
      </span>
      <LinkagePeerEmphasis compact={compact} peerId={peerId} />
      <span className={`font-medium text-slate-400 ${compact ? 'text-xs' : 'text-sm'}`}>
        {EGO_ENERGY_DISPLAY_NAMES[peerId]}
      </span>
    </p>
  );
}

const LINKAGE_PEER_CARD_SHELL: Record<EgoScaleId, string> = {
  CP: 'bg-gradient-to-br from-rose-950/18 to-black/30 ring-1 ring-inset ring-rose-500/15',
  NP: 'bg-gradient-to-br from-emerald-950/14 to-black/30 ring-1 ring-inset ring-emerald-500/15',
  A: 'bg-gradient-to-br from-sky-950/20 to-black/30 ring-1 ring-inset ring-sky-500/15',
  FC: 'bg-gradient-to-br from-amber-950/16 to-black/30 ring-1 ring-inset ring-amber-500/15',
  AC: 'bg-gradient-to-br from-violet-950/18 to-black/30 ring-1 ring-inset ring-violet-500/15',
};

function splitLinkageReadableSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const LINKAGE_BODY_ITEM =
  "flex gap-2 text-sm leading-relaxed text-slate-100/95 [word-break:keep-all] before:mt-2 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:content-['']";

function LinkageReadableSentences({ text }: { text: string }) {
  const sentences = splitLinkageReadableSentences(text);
  if (sentences.length <= 1) {
    return <RichEgogramText text={text} />;
  }
  return (
    <ul className="mt-1.5 space-y-2">
      {sentences.map((sentence) => (
        <li key={sentence.slice(0, 48)} className={`${LINKAGE_BODY_ITEM} before:bg-rose-400/75`}>
          <RichEgogramText text={sentence} />
        </li>
      ))}
    </ul>
  );
}

function LinkageCounselCautionBlock({
  impact,
  peerId,
  compact,
  spacious,
}: {
  impact: string;
  peerId: EgoScaleId;
  compact?: boolean;
  spacious?: boolean;
}) {
  const parsed = splitLinkageImpactLead(impact);
  const pad = spacious ? 'px-3 py-2.5' : compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  const bodyText = spacious ? 'text-[0.9375rem] sm:text-base' : 'text-sm';
  return (
    <div className={`rounded-md border border-rose-400/25 bg-rose-950/20 ${pad}`}>
      <p className="text-[10px] font-bold uppercase tracking-wide text-rose-200/95">주의</p>
      <div className={`${compact && !spacious ? 'mt-1' : 'mt-1.5'} ${bodyText} leading-relaxed text-slate-100/95`}>
        {parsed ? (
          <>
            <LinkageImpactStageLead
              left={parsed.left.id === peerId ? parsed.left : parsed.right}
              right={parsed.left.id === peerId ? parsed.right : parsed.left}
              className="mb-1.5"
            />
            <LinkageReadableSentences text={parsed.body} />
          </>
        ) : (
          <LinkageImpactRichText
            impact={impact}
            peerId={peerId}
            renderBody={(body) => <LinkageReadableSentences text={body} />}
          />
        )}
      </div>
    </div>
  );
}

function LinkageCounselAdviceBlock({
  counsel,
  compact,
  spacious,
}: {
  counsel: string;
  compact?: boolean;
  spacious?: boolean;
}) {
  const pad = spacious ? 'px-3 py-2.5' : compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  const bodyText = spacious ? 'text-[0.9375rem] sm:text-base' : 'text-sm';
  const sentences = splitLinkageReadableSentences(counsel);
  return (
    <div className={`rounded-md border border-amber-400/30 bg-amber-950/15 ${pad}`}>
      <p className="text-[10px] font-bold uppercase tracking-wide text-amber-200/95">조언</p>
      {sentences.length > 1 ? (
        <ul className={`${compact ? 'mt-1' : 'mt-1.5'} space-y-1.5`}>
          {sentences.map((sentence) => (
            <li key={sentence.slice(0, 48)} className={`${LINKAGE_BODY_ITEM} before:bg-amber-400/85`}>
              <RichEgogramText text={sentence} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${compact && !spacious ? 'mt-1' : 'mt-1.5'} ${bodyText} leading-relaxed text-amber-50/95`}>
          <RichEgogramText text={counsel} />
        </p>
      )}
    </div>
  );
}

function EgogramLinkageCounselList({
  selfId,
  items,
  recommendedOrder,
  compact = false,
  spacious = false,
}: {
  selfId: EgoScaleId;
  items: EgogramLinkageCounselItem[];
  recommendedOrder: EgogramLinkageCounselOrderStep[];
  compact?: boolean;
  spacious?: boolean;
}) {
  const orderedItems = orderLinkageCounselItemsByRecommended(items, recommendedOrder);
  const listGap = spacious ? 'space-y-4' : compact ? 'space-y-2' : 'space-y-3';
  const cardPad = spacious ? 'px-4 py-3.5' : compact ? 'px-2.5 py-2' : 'px-3 py-2.5';
  return (
    <div className={listGap}>
      <EgogramLinkageRecommendedOrder compact={compact} steps={recommendedOrder} />
      {orderedItems.map((item, orderIndex) => (
        <article
          key={item.peerId}
          className={`rounded-lg border border-white/[0.08] ${cardPad} ${LINKAGE_PEER_CARD_SHELL[item.peerId]}`}
        >
          <LinkagePeerPairTitle compact={compact} peerId={item.peerId} orderIndex={orderIndex} />
          <div
            className={
              spacious ? 'mt-3 space-y-3' : compact ? 'mt-2 space-y-2' : 'mt-2.5 space-y-2.5'
            }
          >
            <LinkageCounselCautionBlock
              impact={item.impact}
              peerId={item.peerId}
              compact={compact}
              spacious={spacious}
            />
            <LinkageCounselAdviceBlock counsel={item.counsel} compact={compact} spacious={spacious} />
          </div>
        </article>
      ))}
    </div>
  );
}

/** 부정 표기 — 붉은 계열 (가독용으로 선명도 상향) */
const EGO_NEG_COLOR = '#e07d72';
/** 그림 2 범례·라벨 — 도넛 슬라이스보다 한 톤 더 선명 */
const EGO_NEG_LEGEND_COLOR = '#ff6b7a';
/** 긴 패턴을 앞에 두어 분할이 안정적으로 되도록 함 — 색은 egoOkReportTextAccent 규칙만 */
const EGO_SOFT_TOKEN =
  /((?:CP|NP|FC|AC|A)\((?:긍정|부정)\)|주의·개입|주의·비판|함께 살펴|권장 구간|6단계 이하|6단계 방향|4~6단계|\d+~\d+단계|\d+단계|\d+점|긍정·부정|비판·통제|비판·제약|돌봄·격려|위축·반발|배려·돌봄|강점 활용|다소 낮춤|모두 높|중간상태|높은 상태|낮은 상태|필요합니다|상담에서|상태로| 두드러져 | 상대적으로 | — | · |에너지|비판|통제|돌봄|격려|위축|반발|규범|책임|권위|이성|판단|협조|순응|창의|경직|분노|소진|과보호|양면|예:|낮춤|보완|유지|높은|높고|낮은|낮고|함께|(?<![가-힣])주의(?![가-힣·])|(?<![가-힣])강점(?![가-힣])|(?<![가-힣])활용(?![가-힣])|(?<![가-힣])현재(?![가-힣])|(?<![가-힣])먼저(?![가-힣])|(?<![가-힣])살펴(?![가-힣])|(?<![가-힣])확인(?![가-힣])|(?<![가-힣])탐색(?![가-힣])|(?<![A-Za-z])(?:CP|NP|FC|AC|A)(?![A-Za-z(]))/g;

function softTone(token: string): string | undefined {
  return egoOkReportAccentEgogramToken(token);
}

function RichEgogramTextTokens({ text }: { text: string }) {
  if (!text) return null;
  return (
    <>
      {renderReportTextWithAccentCap(text, EGO_SOFT_TOKEN, softTone, { keyPrefix: 'e' })}
    </>
  );
}

function RichEgogramText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {renderTextWithPolarityShares(text, (chunk, key) => (
        <RichEgogramTextTokens key={key} text={chunk} />
      ))}
    </span>
  );
}

const RESULTS_VIS_TITLE =
  'bg-white/[0.03] px-3 py-2.5 text-sm font-bold leading-snug text-slate-100 sm:text-base';
const RESULTS_VIS_RULE = 'mx-3 border-b border-white/15';

function ResultsVisCard({
  title,
  children,
  balance = false,
  marker = '◈',
}: {
  title: string;
  children: ReactNode;
  balance?: boolean;
  /** 「그림 N」 대신 타이틀 앞 장식 기호 */
  marker?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/15">
      <p className={`${RESULTS_VIS_TITLE} flex items-center gap-2`}>
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-sky-500/20 text-xs font-black leading-none text-sky-300"
          aria-hidden
        >
          {marker}
        </span>
        <span>{title}</span>
      </p>
      <div className={RESULTS_VIS_RULE} />
      <div
        className={
          balance
            ? 'flex min-h-[11rem] flex-col justify-center pt-2 pb-3'
            : 'pt-2 pb-3'
        }
      >
        {children}
      </div>
    </div>
  );
}

function CompositionDonut({
  pos,
  neg,
  posPct,
  negPct,
}: {
  pos: number;
  neg: number;
  posPct: number;
  negPct: number;
}) {
  const diffPct = posPct - negPct;
  const diffLabel = `${diffPct > 0 ? '+' : ''}${diffPct}%`;
  return (
    <div className="flex items-center justify-center gap-4 px-2 sm:justify-start">
      <div
        className="relative h-28 w-28 shrink-0 rounded-full"
        style={{ background: `conic-gradient(#38bdf8 0 ${posPct}%, ${EGO_NEG_COLOR} ${posPct}% 100%)` }}
        role="img"
        aria-label={`긍정 ${posPct}%, 부정 ${negPct}%, 차이 ${diffLabel}`}
      >
        <div className="absolute inset-[18%] flex flex-col items-center justify-center rounded-full bg-[#12182e] text-center leading-tight">
          <span className="text-xs font-bold text-sky-300">긍정 {pos}</span>
          <span className="mt-0.5 text-xs font-bold" style={{ color: EGO_NEG_LEGEND_COLOR }}>
            부정 {neg}
          </span>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm leading-relaxed text-slate-200 sm:text-base">
        <li className="flex items-center gap-2 text-slate-200">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
          <PolarityShareRich pole="긍정" pct={posPct} raw={pos} />
        </li>
        <li className="flex items-center gap-2 text-slate-200">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: EGO_NEG_LEGEND_COLOR }} />
          <PolarityShareRich pole="부정" pct={negPct} raw={neg} />
        </li>
        <li className="flex items-center gap-2 font-semibold text-rose-300">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
          차이 {diffLabel}
        </li>
      </ul>
    </div>
  );
}

function StageMarkerChart({ stage }: { stage: number }) {
  return (
    <div className="px-1">
      <div className="relative mx-2 h-24">
        <div className="absolute left-0 right-0 top-8 h-px bg-white/20" />
        <div className="absolute left-[33%] right-[33%] top-8 h-px bg-sky-400/70" />
        <div className="relative flex h-full items-start justify-between">
          {Array.from({ length: 9 }, (_, i) => {
            const n = i + 1;
            const active = n === stage;
            const recommended = n >= 4 && n <= 6;
            return (
              <div key={n} className="flex w-6 flex-col items-center">
                <span className={`mb-1 text-xs font-bold tabular-nums ${active ? 'text-sky-300' : 'text-transparent'}`}>
                  {n}
                </span>
                <span
                  className={`z-10 h-3 w-3 rounded-full ring-2 ${
                    active
                      ? 'bg-sky-400 ring-sky-200'
                      : recommended
                        ? 'bg-sky-500/50 ring-sky-400/40'
                        : 'bg-slate-700 ring-slate-500/40'
                  }`}
                />
                <span className={`mt-2 text-xs tabular-nums ${active ? 'font-bold text-white' : 'text-slate-400'}`}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function EgoOkScaleResultCharts({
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
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-stretch">
      <ResultsVisCard title="243+플러스 총 9단계" balance>
        <StageMarkerChart stage={entry.tier.stage} />
      </ResultsVisCard>
      <ResultsVisCard title="긍정·부정 비교" balance>
        <CompositionDonut
          pos={scale.positiveRaw}
          neg={scale.negativeRaw}
          posPct={posPct}
          negPct={negPct}
        />
      </ResultsVisCard>
    </div>
  );
}

export function EgoOkScalePoster({
  scaleId,
  report,
  anchorRef,
  compact = false,
}: {
  index?: number;
  scaleId: EgoScaleId;
  report: EgoOkReport;
  anchorRef?: (el: HTMLElement | null) => void;
  compact?: boolean;
}) {
  const scale = report.egogram.find((s) => s.id === scaleId)!;
  const entry = report.pattern243Plus.byScale[scaleId];
  const peers = EGO_SCALE_PATTERN_ORDER.filter((id) => id !== scaleId).map((id) => ({
    id,
    stage: report.pattern243Plus.byScale[id].tier.stage,
  }));
  const overview = useMemo(
    () => buildEgoScaleOverviewContent(scaleId, scale, entry, peers, {}, report.egogram),
    [scaleId, scale, entry, peers, report.egogram],
  );
  const polarityRow = useMemo(
    () => buildEgogramPolarityRows(report.egogram).find((row) => row.id === scaleId),
    [report.egogram, scaleId],
  );
  const innerMindRow = useMemo((): InnerMindAnalysisRow | null => {
    if (scaleId === 'A') return null;
    const pairs = buildInnerMindPairs(report.egogram, report.okgram);
    return buildInnerMindAnalysisRows(pairs).find((row) => row.egoId === scaleId) ?? null;
  }, [report.egogram, report.okgram, scaleId]);
  const displayBlocks = overview.blocks;
  const titleText = compact ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;
  const rowPad = compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4';
  const expandedRowPad = compact ? 'gap-2.5 px-0 py-2' : 'gap-3 px-0 py-1 sm:gap-3.5 sm:py-2';
  const overviewBorderedCount = 2;
  const borderedBlocks = displayBlocks.slice(0, overviewBorderedCount);
  const expandedOverviewBlocks = displayBlocks.slice(overviewBorderedCount);
  const posterSpacious = !compact;

  const renderOverviewBlockContent = (block: (typeof displayBlocks)[number]) => (
    <>
      {block.selfHelpPlan ? (
        <ScaleSelfHelpTherapyPosterBody plan={block.selfHelpPlan} spacious={posterSpacious} />
      ) : block.linkageCounsel ? (
        <EgogramLinkageCounselList
          compact={compact}
          spacious={posterSpacious}
          selfId={block.linkageCounsel.selfId}
          items={block.linkageCounsel.items}
          recommendedOrder={block.linkageCounsel.recommendedOrder}
        />
      ) : block.title === '상담 포인트' && polarityRow ? (
        <>
          {block.lines.map((line) => (
            <ScaleNoteLine key={line} compact={compact}>
              <RichEgogramText text={line} />
            </ScaleNoteLine>
          ))}
          <div className={block.lines.length > 0 ? (compact ? 'mt-2' : 'mt-2.5') : undefined}>
            <EgoOkScaleCounselPointMetrics
              scaleId={scaleId}
              scale={scale}
              polarityRow={polarityRow}
              innerMindRow={innerMindRow}
              compact={compact}
            />
          </div>
        </>
      ) : (
        block.lines.map((line) => (
          <ScaleNoteLine key={line} compact={compact}>
            <RichEgogramText text={line} />
          </ScaleNoteLine>
        ))
      )}
    </>
  );

  return (
    <div
      ref={anchorRef}
      id={egoOkScaleSummaryPosterElementId(scaleId)}
      data-ego-ok-scale-summary-poster={scaleId}
    >
      <ReportInsightBlock
        tone="sky"
        compact={compact}
        className={compact ? 'overflow-hidden !p-2.5' : 'overflow-hidden'}
      >
      <div className={compact ? 'grid gap-2' : 'grid gap-5'}>
        <section className={compact ? 'space-y-1.5' : 'space-y-3'}>
          <p
            id={egoOkScaleSummaryTitleElementId(scaleId)}
            className={`${compact ? 'mb-1' : 'mb-2'} font-semibold text-slate-100 ${titleText}`}
          >
            {scaleId} ({EGO_ENERGY_DISPLAY_NAMES[scaleId]}) 요약
          </p>
          <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
            {borderedBlocks.map((block, blockIndex) => (
              <li
                key={`${block.title}-${blockIndex}`}
                className={`flex items-start first:border-t-0 ${rowPad}`}
              >
                <EgoOkScaleOrdinalBadge n={blockIndex + 1} compact={compact} />
                <div className="min-w-0 flex-1">
                  <ScaleNoteBlock
                    title={block.title}
                    tone={block.title.includes('이번 검사') ? 'positive' : 'general'}
                    embedded
                    compact={compact}
                  >
                    {renderOverviewBlockContent(block)}
                  </ScaleNoteBlock>
                </div>
              </li>
            ))}
          </ol>
          {expandedOverviewBlocks.length > 0 ? (
            <div className={compact ? 'mt-3 space-y-3' : 'mt-5 space-y-5 sm:space-y-6'}>
              {expandedOverviewBlocks.map((block, idx) => {
                const blockIndex = overviewBorderedCount + idx;
                const flushInner =
                  block.linkageCounsel != null || block.selfHelpPlan != null;
                return (
                  <div
                    key={`${block.title}-${blockIndex}`}
                    className={`flex items-start ${expandedRowPad}`}
                  >
                    <EgoOkScaleOrdinalBadge n={blockIndex + 1} compact={compact} />
                    <div className="min-w-0 flex-1">
                      <ScaleNoteBlock
                        title={block.title}
                        tone={block.title.includes('이번 검사') ? 'positive' : 'general'}
                        embedded
                        compact={compact}
                        flushInner={flushInner}
                      >
                        {renderOverviewBlockContent(block)}
                      </ScaleNoteBlock>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>
      </div>
      </ReportInsightBlock>
    </div>
  );
}

function OkAxisTraitBlock({
  axisLabel,
  plusId,
  minusId,
  report,
  rows,
}: {
  axisLabel: string;
  plusId: OkScaleId;
  minusId: OkScaleId;
  report: EgoOkReport;
  rows: PersonalityScaleBreakdownRow[];
}) {
  const nav = useEgoOkReportTabNav();
  const plus = report.okgram.find((s) => s.id === plusId)!;
  const minus = report.okgram.find((s) => s.id === minusId)!;
  const plusRow = rows.find((r) => r.scaleType === (plusId === 'U+' ? 'u_plus' : plusId === 'U-' ? 'u_minus' : plusId === 'I+' ? 'i_plus' : 'i_minus'));
  const minusRow = rows.find((r) => r.scaleType === (minusId === 'U+' ? 'u_plus' : minusId === 'U-' ? 'u_minus' : minusId === 'I+' ? 'i_plus' : 'i_minus'));

  const bullets = useMemo(
    () =>
      buildOkPairTraitBullets(
        plus,
        minus,
        plusRow?.itemNos ?? [],
        minusRow?.itemNos ?? [],
        axisLabel,
        report.lifePosition.kind,
      ),
    [plus, minus, plusRow?.itemNos, minusRow?.itemNos, axisLabel, report.lifePosition.kind],
  );
  const tabNo = egoOkReportSectionNumber('ok-life');

  return (
    <ReportInsightBlock
      tone="sky"
      title={<span className="text-base font-bold tracking-tight sm:text-lg">오케이그램 · {axisLabel}</span>}
    >
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-100">양극 비율</p>
        <VerticalComparePair
          leftLabel={plus.label}
          leftRaw={plus.raw}
          rightLabel={minus.label}
          rightRaw={minus.raw}
          max={50}
          leftColor={BAR_OK_POS}
          rightColor={BAR_OK_NEG}
        />
      </div>
      <ul className="mt-3 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-black/15 text-base leading-relaxed text-slate-200 sm:text-[17px]">
        {bullets.map((line) => (
          <li key={line} className="px-3 py-2.5">
            {line}
          </li>
        ))}
      </ul>
      {nav && tabNo != null ? (
        <button
          type="button"
          onClick={() => nav.selectTab('ok-life')}
          className="mt-3 text-sm font-semibold text-sky-300 hover:text-sky-200"
        >
          → {formatEgoOkSectionTitle(tabNo, '오케이그램')} 상세
        </button>
      ) : null}
    </ReportInsightBlock>
  );
}

const EGO_QUICK_NAV_RING: Record<EgoScaleId, string> = {
  CP: 'ring-orange-400/50 hover:bg-orange-500/20 text-orange-100',
  NP: 'ring-emerald-400/50 hover:bg-emerald-500/20 text-emerald-100',
  A: 'ring-sky-400/50 hover:bg-sky-500/20 text-sky-100',
  FC: 'ring-fuchsia-400/50 hover:bg-fuchsia-500/20 text-fuchsia-100',
  AC: 'ring-violet-400/50 hover:bg-violet-500/20 text-violet-100',
};

function EgogramScaleQuickNav({
  report,
  onJump,
}: {
  report: EgoOkReport;
  onJump: (id: EgoScaleId) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <nav
      className="pointer-events-none fixed right-2 top-1/2 z-[60] flex -translate-y-1/2 flex-col gap-1.5 sm:right-3 sm:gap-2"
      aria-label="이고그램 바로가기"
    >
      {EGO_SCALE_PATTERN_ORDER.map((id) => {
        const tier = report.pattern243Plus.byScale[id].tier;
        return (
          <div key={id} className="grid grid-cols-[1.85rem_2.25rem] items-center gap-1.5 sm:grid-cols-[2rem_2.5rem]">
            <span
              className={`text-left font-mono text-xs font-black leading-none sm:text-sm ${PATTERN_LETTER_CLASS[tier.letter]}`}
            >
              {tier.label}
            </span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onJump(id);
              }}
              className={`pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#12182e]/90 text-[10px] font-black tabular-nums shadow-lg ring-1 backdrop-blur-sm transition sm:h-10 sm:w-10 sm:text-[11px] ${EGO_QUICK_NAV_RING[id]}`}
              title={`${id} ${tier.label} — ${EGO_ENERGY_DISPLAY_NAMES[id]}`}
            >
              {id}
            </button>
          </div>
        );
      })}
    </nav>,
    document.body,
  );
}

export default function EgoOkReportScaleBreakdownSection({
  report,
  embedded,
}: {
  report: EgoOkReport;
  embedded?: boolean;
}) {
  const rows = useMemo(() => buildPersonalityScaleBreakdown(report), [report]);
  const tabNav = useEgoOkReportTabNav();

  const jumpToScale = useCallback(
    (id: EgoScaleId) => {
      tabNav?.selectTab(EGO_OK_SCALE_ANALYSIS_TAB[id]);
    },
    [tabNav],
  );

  return (
    <section
      className={`relative flex w-full max-w-none flex-col gap-3 pr-28 ${
        embedded
          ? ''
          : 'rounded-2xl border-2 border-white bg-slate-900/50 p-4 shadow-xl sm:p-6'
      }`}
    >
      <EgogramScaleQuickNav report={report} onJump={jumpToScale} />
      {!embedded ? (
        <header className="border-b border-white/10 pb-3">
          <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">이고그램 특징</h2>
        </header>
      ) : null}

      <ScaleTraitsPatternHero report={report} />

      <div className="grid gap-3 lg:grid-cols-2">
        <OkAxisTraitBlock axisLabel="타인 (U)" plusId="U+" minusId="U-" report={report} rows={rows} />
        <OkAxisTraitBlock axisLabel="자기 (I)" plusId="I+" minusId="I-" report={report} rows={rows} />
      </div>

      <div className="rounded-lg bg-white/5 px-3 py-2.5 text-sm leading-relaxed text-slate-300 ring-1 ring-white/10 sm:text-base">
        <p className="font-semibold text-slate-200">상담 적용</p>
        <p className="mt-1 text-slate-400">
          243+ 권장구간 대비, 긍·부 비율이 높은 이고그램을 상담에서 우선 연결해 주십시오.
        </p>
      </div>
    </section>
  );
}